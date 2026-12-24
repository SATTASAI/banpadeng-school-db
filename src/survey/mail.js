// คิวส่งเกียรติบัตรทางอีเมล (Resend) — ส่งทันทีหลังตอบ และ cron ของ system (ทุก 2 นาที) เก็บที่ค้าง
import { certPdf, certValues } from "./cert.js";
import { esc, now, text } from "./lib.js";
// ปิดการส่งอีเมลเกียรติบัตร (24 ธ.ค. 2569) ผู้ตอบดาวน์โหลดเอง · เปิดใหม่ได้ด้วย var SURVEY_MAIL="on"
export const mailOn = (env) => env.SURVEY_MAIL === "on";
export const ORIGIN = "https://system.banpadengschool.ac.th";
const nextUtcDay = (t) => (Math.floor(t / 86400) + 1) * 86400 + 300;
export const parseForm = (row) => row && { ...row, questions: JSON.parse(row.questions), settings: JSON.parse(row.settings), cert: JSON.parse(row.cert) };
function b64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
export function mailContent(form, cert, values) {
  const link = `${ORIGIN}/c/${cert.token}`;
  const body = form.settings.mail_body || "ขอขอบคุณที่ร่วมกิจกรรมและตอบแบบประเมิน โรงเรียนบ้านป่าเด็งขอมอบเกียรติบัตรฉบับนี้ให้ท่าน (ไฟล์แนบ)";
  return {
    subject: text((form.settings.mail_subject || `เกียรติบัตร: ${form.title}`).replace(/\s+/g, " "), 200),
    text: `เรียน ${cert.name}\n\n${body}\n\nกิจกรรม: ${form.title}\nเลขที่: ${values.serial}\nดาวน์โหลดหรือตรวจสอบ: ${link}\n\nโรงเรียนบ้านป่าเด็ง`,
    html: `<div style="font-family:Sarabun,Tahoma,sans-serif;font-size:16px;line-height:1.7;color:#222;max-width:560px">
<p>เรียน ${esc(cert.name)}</p><p>${esc(body).replace(/\n/g, "<br>")}</p>
<p>กิจกรรม: <b>${esc(form.title)}</b><br>เลขที่: ${esc(values.serial)}</p>
<p><a href="${link}">ดาวน์โหลดหรือตรวจสอบเกียรติบัตร</a></p><p>โรงเรียนบ้านป่าเด็ง</p></div>`,
  };
}
async function later(env, id, seconds, error, countAttempt = false) {
  await env.SURVEY_DB.prepare(`UPDATE certificates SET mail_status = 'queued', next_at = ?, mail_error = ?, locked_at = NULL, attempts = attempts - ? WHERE id = ?`)
    .bind(seconds, error, countAttempt ? 0 : 1, id).run();
}
export async function sendCert(env, id) {
  if (!mailOn(env)) return "off";
  const t = now();
  const cert = await env.SURVEY_DB.prepare(`UPDATE certificates SET mail_status = 'sending', locked_at = ?1, attempts = attempts + 1
    WHERE id = ?2 AND mail_status = 'queued' AND next_at <= ?1 AND status = 'issued' RETURNING *`).bind(t, id).first();
  if (!cert) return "skip";
  if (!env.RESEND_API_KEY) { await later(env, id, t + 600, "ยังไม่ได้ตั้งค่า RESEND_API_KEY"); return "stop"; }
  // นับรวมฉบับที่กำลังส่ง เพื่อไม่ให้เกินโควตาเมื่อส่งพร้อมกันหลายคน
  const used = await env.SURVEY_DB.prepare("SELECT (SELECT COUNT(*) FROM certificates WHERE sent_at >= ?) + (SELECT COUNT(*) FROM certificates WHERE mail_status = 'sending') AS n")
    .bind(Math.floor(t / 86400) * 86400).first();
  if (used.n > Number(env.SURVEY_MAIL_DAILY_LIMIT || 90)) { await later(env, id, nextUtcDay(t), "ครบโควตาอีเมลวันนี้ จะส่งต่อพรุ่งนี้หลัง 07:05 น."); return "stop"; }
  try {
    const form = parseForm(await env.SURVEY_DB.prepare("SELECT * FROM forms WHERE id = ?").bind(cert.form_id).first());
    const resp = await env.SURVEY_DB.prepare("SELECT score, max_score, classroom FROM responses WHERE id = ?").bind(cert.response_id).first();
    const values = certValues(form, cert, resp);
    const pdf = await certPdf(env, form.cert, values, `${ORIGIN}/c/${cert.token}`);
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `cert-${cert.token}-${cert.sends}` },
      body: JSON.stringify({ from: (env.SURVEY_MAIL_FROM || "โรงเรียนบ้านป่าเด็ง <certificate@banpadengschool.ac.th>"), to: [cert.email], ...mailContent(form, cert, values), attachments: [{ filename: "certificate.pdf", content: b64(pdf) }] }),
      signal: AbortSignal.timeout(20000),
    });
    if (res.ok) {
      await env.SURVEY_DB.prepare("UPDATE certificates SET mail_status = 'sent', sent_at = ?, mail_error = NULL, locked_at = NULL WHERE id = ?").bind(now(), id).run();
      return "sent";
    }
    const err = await res.json().catch(() => ({}));
    if (res.status === 429) {
      const quota = /quota/.test(err.name || "");
      await later(env, id, quota ? nextUtcDay(t) : t + 30, quota ? "ครบโควตาอีเมล จะส่งต่ออัตโนมัติ" : "รอคิวส่ง");
      return quota ? "stop" : "wait";
    }
    if (res.status === 401 || res.status === 403) { await later(env, id, t + 1800, "Resend ปฏิเสธคีย์หรือโดเมนผู้ส่ง"); return "stop"; }
    if (res.status >= 400 && res.status < 500 && res.status !== 409) {
      await env.SURVEY_DB.prepare("UPDATE certificates SET mail_status = 'failed', mail_error = ?, locked_at = NULL WHERE id = ?").bind(`ส่งไม่ได้ (${res.status}) ตรวจอีเมลผู้รับ`, id).run();
      return "failed";
    }
    throw new Error(`resend ${res.status}`);
  } catch (e) {
    console.error("cert mail", id, e?.message);
    if (cert.attempts >= 6) await env.SURVEY_DB.prepare("UPDATE certificates SET mail_status = 'failed', mail_error = 'ส่งไม่สำเร็จหลายครั้ง', locked_at = NULL WHERE id = ?").bind(id).run();
    else await later(env, id, t + 60 * 2 ** cert.attempts, "ส่งไม่สำเร็จ จะลองใหม่", true);
    return "retry";
  }
}
export async function runQueue(env) {
  const t = now();
  if (t % 3600 < 120) await env.SURVEY_DB.prepare("DELETE FROM rates WHERE expires_at < ?").bind(t).run();
  if (!mailOn(env)) { // ใบที่ค้างคิวไว้ก่อนปิด ไม่ต้องส่งแล้ว
    await env.SURVEY_DB.prepare("UPDATE certificates SET mail_status = 'none', mail_error = NULL, locked_at = NULL WHERE mail_status IN ('queued', 'sending', 'failed')").run();
    return;
  }
  await env.SURVEY_DB.prepare("UPDATE certificates SET mail_status = 'queued', next_at = 0 WHERE mail_status = 'sending' AND locked_at < ?").bind(t - 300).run();
  const { results } = await env.SURVEY_DB.prepare("SELECT id FROM certificates WHERE mail_status = 'queued' AND next_at <= ? ORDER BY next_at, id LIMIT 20").bind(t).all();
  for (const r of results) if (await sendCert(env, r.id) === "stop") break;
}
