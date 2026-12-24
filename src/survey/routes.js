import qrcode from "qrcode-generator";
import { getCurrentUser } from "../lib/auth.js";
import { certPdf, certValues } from "./cert.js";
import { allow, ensureSchema } from "./db.js";
import { esc, fail, hex, HttpError, json, now, sha256, text, thaiDate, thaiYear } from "./lib.js";
import { mailOn, ORIGIN, parseForm, runQueue, sendCert } from "./mail.js";
import { AUDIENCES, CATEGORIES, checkReady, cleanCert, cleanQuestions, cleanSettings, openState, readAnswers, readPerson, report, signature } from "./model.js";
import { archiveCertificates, handleMyCertificates, renewMyCertificate } from "./mycerts.js";
import { directorSign, hasSign, snapshotSign } from "./sign.js";
import { TEMPLATES } from "./templates.js";
import { xlsx } from "./xlsx.js";

const STUDENT = "s.id, s.student_code, s.grade_level, s.classroom, CASE WHEN COALESCE(s.first_name,'') <> '' THEN COALESCE(s.name_prefix,'') || s.first_name || ' ' || COALESCE(s.last_name,'') ELSE s.full_name END AS name";
const AUD_TH = { public: "บุคคลทั่วไป", staff: "ครู/บุคลากร", student: "นักเรียน" };
const MAIL_TH = { none: "-", queued: "รอส่ง", sending: "กำลังส่ง", sent: "ส่งแล้ว", failed: "ส่งไม่สำเร็จ" };
const CERT_TH = { pending: "รออนุมัติ", issued: "ออกแล้ว", rejected: "ไม่อนุมัติ" };

async function readJson(request, max = 400_000) {
  const raw = await request.text();
  if (raw.length > max) fail(413, "ข้อมูลใหญ่เกินไป");
  try { const v = JSON.parse(raw); if (v && typeof v === "object") return v; } catch { /* ตกไปแจ้งด้านล่าง */ }
  return fail(400, "รูปแบบข้อมูลไม่ถูกต้อง");
}
const pdfResponse = (bytes, name = "certificate.pdf") => new Response(bytes, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${name}"`, "Cache-Control": "private, no-store" } });

async function getForm(env, id) {
  return parseForm(await env.SURVEY_DB.prepare("SELECT * FROM forms WHERE id = ? AND deleted_at IS NULL").bind(id).first()) || fail(404, "ไม่พบแบบฟอร์ม");
}
const canEdit = (user, form) => user.admin || form.owner_id === user.id;
const canRead = (user, form) => user.reports || canEdit(user, form);

// ออกเลขที่ + เข้าคิวอีเมล · D1 เขียนทีละคำสั่ง เลขจึงไม่ซ้ำ (UNIQUE(form_id,n) กันไว้อีกชั้น)
async function issue(env, form, certId) {
  const t = now();
  return env.SURVEY_DB.prepare(`UPDATE certificates SET status = 'issued', issued_at = ?1,
      n = (SELECT COALESCE(MAX(c.n), 0) + 1 FROM certificates c WHERE c.form_id = ?2),
      serial = ?3 || printf('%03d', (SELECT COALESCE(MAX(c.n), 0) + 1 FROM certificates c WHERE c.form_id = ?2)) || '/' || ?4,
      mail_status = CASE WHEN ?6 = 1 AND COALESCE(email, '') <> '' THEN 'queued' ELSE 'none' END, next_at = 0
    WHERE id = ?5 AND status <> 'issued' RETURNING *`)
    .bind(t, form.id, form.settings.serial_prefix ? `${form.settings.serial_prefix} ` : "", String(thaiYear(t)), certId, Number(mailOn(env))).first();
}

/* ---------- ผู้ตอบ ---------- */
async function publicForm(env, slug) {
  return parseForm(await env.SURVEY_DB.prepare("SELECT * FROM forms WHERE slug = ? AND deleted_at IS NULL").bind(slug).first()) || fail(404, "ไม่พบแบบฟอร์มนี้");
}
async function showForm(env, form, user) {
  const state = openState(form);
  const base = { title: form.title, description: form.description, state, opens_at: form.settings.opens_at };
  if (state !== "open") return json(base);
  let rooms;
  if (form.settings.audiences.includes("student")) {
    rooms = (await env.DB.prepare("SELECT DISTINCT grade_level AS g, classroom AS c FROM students WHERE status = 'enrolled' AND grade_level IS NOT NULL ORDER BY CASE WHEN grade_level LIKE 'อ%' THEN 0 ELSE 1 END, grade_level, classroom").all()).results;
  }
  return json({ ...base, audiences: form.settings.audiences, issue: form.settings.issue, mail: mailOn(env), pass: form.settings.pass, verify_student: form.settings.verify_student, rooms,
    user: user && { name: user.name, email: user.email, answered: !!await env.SURVEY_DB.prepare("SELECT 1 AS x FROM responses WHERE form_id = ? AND respondent_key = ?").bind(form.id, `u:${user.id}`).first() },
    trial: !!user?.admin,
    questions: form.questions.map(({ correct, points, ...q }) => q) });
}
const archive = (env, ctx, drive) => ctx.waitUntil(archiveCertificates(env, drive).catch((e) => console.error("my certificates", e?.message)));
async function submit(request, env, ctx, form, user, drive) {
  if (openState(form) !== "open") fail(403, "แบบฟอร์มนี้ปิดรับคำตอบแล้ว");
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  // ทั้งโรงเรียนอาจออกเน็ตด้วย IP เดียว จึงตั้งเพดานไว้สูง
  if (!await allow(env, `submit:${await sha256(ip)}`, 1000, 3600)) fail(429, "มีการส่งจากเครือข่ายนี้มากเกินไป กรุณาลองใหม่ภายหลัง");
  const body = await readJson(request);
  if (body.trial === true && !user?.admin) fail(403, "โหมดทดลองใช้ได้เฉพาะผู้ดูแลระบบ");
  const audience = AUDIENCES.includes(body.audience) && form.settings.audiences.includes(body.audience) ? body.audience : fail(400, "กรุณาเลือกประเภทผู้ตอบ");
  const wantsCert = form.settings.issue !== "none", needMail = wantsCert && mailOn(env);
  let key, person, classroom = null;
  if (audience === "staff") {
    if (!user) fail(401, "กรุณาเข้าสู่ระบบครูก่อน");
    person = readPerson({ name: body.name || user.name, email: body.email || user.email }, needMail);
    key = `u:${user.id}`;
  } else if (audience === "student") {
    const id = Number(body.student_id);
    if (!Number.isInteger(id)) fail(400, "กรุณาเลือกชื่อนักเรียน");
    const s = await env.DB.prepare(`SELECT ${STUDENT} FROM students s WHERE s.id = ? AND s.status = 'enrolled'`).bind(id).first() || fail(400, "ไม่พบชื่อนักเรียน");
    if (form.settings.verify_student) {
      if (!await allow(env, `code:${id}:${await sha256(ip)}`, 10, 3600)) fail(429, "กรอกเลขประจำตัวผิดหลายครั้ง กรุณารอ 1 ชั่วโมง");
      if (text(body.student_code, 20) !== String(s.student_code)) fail(400, "เลขประจำตัวนักเรียนไม่ตรงกับชื่อ");
    }
    person = readPerson({ name: s.name, email: body.email }, false);
    key = `s:${s.id}`; classroom = `${s.grade_level}/${s.classroom}`;
  } else {
    person = readPerson(body, needMail);
    key = person.email ? `e:${person.email}` : wantsCert ? `n:${person.name}` : `r:${hex(12)}`; // ไม่มีอีเมล: ชื่อเดียวกันรับเกียรติบัตรได้ใบเดียวต่อฟอร์ม
  }
  const { answers, score, max } = readAnswers(form.questions, body.answers);
  const passed = max ? (score / max) * 100 >= form.settings.pass : null;
  const t = now();
  const canRetry = form.settings.issue === "score" && form.settings.retake;
  if (body.trial === true) { // โหมดทดลอง: ตรวจเหมือนส่งจริงทุกอย่าง แต่ไม่บันทึกคำตอบ ไม่กินเลขที่ ไม่เก็บเข้าบัญชี/Drive
    const gets = wantsCert && !(form.settings.issue === "score" && !passed);
    if (body.pdf === true) {
      if (!gets) fail(400, "คำตอบนี้ไม่ได้รับเกียรติบัตร");
      return pdfResponse(await certPdf(env, form.cert, certValues(form, { name: person.name, serial: "ทดลอง", issued_at: t }, { score, max_score: max, classroom }), `${ORIGIN}/survey/check`), "trial.pdf");
    }
    return json({ ok: true, trial: true, score, max, passed: form.settings.issue === "score" ? passed : null, retake: canRetry && !passed, cert: gets ? (form.settings.issue === "approval" ? "pending" : "issued") : undefined });
  }
  // นับคนละ 1 คำตอบเสมอ · ครูที่ล็อกอิน (ยืนยันตัวตนแล้ว) ทำซ้ำได้ คำตอบใหม่แทนของเดิม
  // แบบทดสอบ: ยังไม่ผ่านทำใหม่ได้ตามที่ฟอร์มตั้งไว้ · เคยผ่านแล้วแทนได้เฉพาะเมื่อครั้งใหม่ผ่านด้วย
  const own = !!user && (audience === "staff" || (audience === "public" && !!person.email && person.email === String(user.email).toLowerCase())), scoreMode = form.settings.issue === "score";
  const row = await env.SURVEY_DB.prepare(`INSERT INTO responses (form_id, respondent_key, audience, name, email, classroom, answers, score, max_score, passed, created_at)
    VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11)
    ON CONFLICT(form_id, respondent_key) DO UPDATE SET name = excluded.name, email = excluded.email, answers = excluded.answers, score = excluded.score,
      max_score = excluded.max_score, passed = excluded.passed, created_at = excluded.created_at
      WHERE (?12 = 1 AND responses.passed = 0) OR (?13 = 1 AND (?14 = 0 OR (responses.passed = 1 AND excluded.passed = 1))) RETURNING id`)
    .bind(form.id, key, audience, person.name, person.email || null, classroom, JSON.stringify(answers), score, max, passed == null ? null : Number(passed), t, Number(canRetry), Number(own), Number(scoreMode)).first();
  if (!row && own) fail(409, passed ? "ฟอร์มนี้ไม่อนุญาตให้ทำใหม่" : "ครั้งนี้คะแนนไม่ผ่านเกณฑ์ ระบบจึงเก็บผลเดิมของคุณไว้");
  if (!row) fail(409, "ตอบแบบฟอร์มนี้ไปแล้ว หากต้องการเกียรติบัตรอีกครั้ง ค้นหาได้ที่หน้าตรวจสอบเกียรติบัตร");
  const out = { ok: true, score, max, passed: form.settings.issue === "score" ? passed : null, retake: canRetry && !passed, email: person.email };
  if (wantsCert && !(form.settings.issue === "score" && !passed)) {
    // ทำซ้ำ: ใช้เกียรติบัตรใบเดิม เลขที่เดิม และนำกลับเข้าบัญชีแม้เคยลบไปแล้ว
    const old = await env.SURVEY_DB.prepare("UPDATE certificates SET name = ?, status = CASE WHEN status = 'rejected' THEN 'pending' ELSE status END WHERE response_id = ? RETURNING id, status, token").bind(person.name, row.id).first();
    if (old?.status === "issued") {
      ctx.waitUntil(renewMyCertificate(env, drive, old.id).catch((e) => console.error("my certificate renew", e?.message)));
      return json({ ...out, again: true, cert: "issued", token: old.token });
    }
    const token = old?.token || hex(16);
    const cert = old || await env.SURVEY_DB.prepare("INSERT INTO certificates (form_id, response_id, token, name, email) VALUES (?, ?, ?, ?, ?) RETURNING id")
      .bind(form.id, row.id, token, person.name, person.email || null).first();
    out.cert = "pending";
    if (form.settings.issue !== "approval") {
      const c = await issue(env, form, cert.id);
      out.cert = "issued"; out.token = token;
      if (c && audience !== "student") archive(env, ctx, drive);
      if (c?.mail_status === "queued") ctx.waitUntil(sendCert(env, cert.id));
    }
  }
  return json(out);
}

/* ---------- ตรวจสอบเกียรติบัตร ---------- */
const findCert = (env, token) => env.SURVEY_DB.prepare("SELECT c.*, r.score, r.max_score, r.classroom FROM certificates c JOIN responses r ON r.id = c.response_id WHERE c.token = ? AND c.status = 'issued'").bind(token).first();
const formOf = async (env, id) => parseForm(await env.SURVEY_DB.prepare("SELECT * FROM forms WHERE id = ?").bind(id).first());
async function certPage(env, token) {
  const c = await findCert(env, token);
  const form = c && await formOf(env, c.form_id);
  const inner = c ? `<p class="ok">✓ เกียรติบัตรนี้ออกโดยโรงเรียนบ้านป่าเด็งจริง</p><h1>${esc(c.name)}</h1>
<dl><dt>กิจกรรม</dt><dd>${esc(form.title)}</dd><dt>เลขที่</dt><dd>${esc(c.serial)}</dd><dt>วันที่ออก</dt><dd>${thaiDate(c.issued_at)}</dd></dl>
<a class="btn" href="/c/${token}.pdf" target="_blank" rel="noopener">ดาวน์โหลด PDF</a>`
    : `<h1>ไม่พบเกียรติบัตรนี้</h1><p>ลิงก์อาจไม่ครบ หรือไม่ได้ออกโดยระบบของโรงเรียน</p><a class="btn" href="/survey/check">ค้นหาเกียรติบัตร</a>`;
  return new Response(`<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ตรวจสอบเกียรติบัตร</title><link rel="stylesheet" href="/survey/style.css"></head><body><main class="narrow card cert-page">${inner}</main></body></html>`,
    { status: c ? 200 : 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

/* ---------- ครู ---------- */
async function reportData(env, form) {
  const { results } = await env.SURVEY_DB.prepare("SELECT answers, audience, score, max_score, passed FROM responses WHERE form_id = ? LIMIT 10000").bind(form.id).all();
  const scored = results.filter((r) => r.max_score);
  return { count: results.length, audiences: Object.entries(AUD_TH).map(([k, v]) => ({ name: v, n: results.filter((r) => r.audience === k).length })).filter((a) => a.n),
    quiz: scored.length ? { mean: Math.round((scored.reduce((a, r) => a + r.score, 0) / scored.length) * 100) / 100, max: scored[0].max_score, passed: scored.filter((r) => r.passed).length, n: scored.length } : null,
    ...report(form.questions, results.map((r) => JSON.parse(r.answers))) };
}
const people = async (env, id) => (await env.SURVEY_DB.prepare(`SELECT r.id, r.name, r.audience, r.classroom, r.email, r.score, r.max_score, r.created_at, c.id AS cert_id, c.status, c.serial, c.token, c.mail_status, c.mail_error
  FROM responses r LEFT JOIN certificates c ON c.response_id = r.id WHERE r.form_id = ? ORDER BY r.id DESC LIMIT 10000`).bind(id).all()).results;

async function exportXlsx(env, form) {
  const rep = await reportData(env, form), list = await people(env, form.id);
  const sum = [[form.title], [`ผู้ตอบ ${rep.count} คน`], [], ["รายการ", "ค่าเฉลี่ย", "S.D.", "ระดับ", "5", "4", "3", "2", "1"]];
  for (const i of rep.items) {
    if (i.type === "section") sum.push([i.text, i.stats?.mean, i.stats?.sd, i.stats?.level]);
    else if (i.type === "rating") sum.push([i.text, i.mean, i.sd, i.level, ...i.counts]);
  }
  if (rep.overall.n) sum.push(["ภาพรวม", rep.overall.mean, rep.overall.sd, rep.overall.level]);
  for (const i of rep.items) {
    if (i.options) { sum.push([], [i.text, "จำนวน"]); i.options.forEach((o) => sum.push([o.text, o.n])); }
    if (i.texts?.length) { sum.push([], [i.text]); i.texts.forEach((v) => sum.push([v])); }
  }
  const qs = form.questions.filter((q) => q.type !== "section");
  // แผ่นคำตอบไม่มีชื่อและสลับลำดับ เพื่อไม่ให้จับคู่กับรายชื่อได้
  const raw = (await env.SURVEY_DB.prepare("SELECT answers FROM responses WHERE form_id = ? ORDER BY RANDOM() LIMIT 10000").bind(form.id).all()).results.map((r) => JSON.parse(r.answers));
  const cell = (q, v) => (v == null ? "" : q.type === "choice" ? q.options[v] : q.type === "multi" ? v.map((k) => q.options[k]).join(", ") : v);
  return xlsx([
    { name: "สรุปผล", rows: sum, widths: [60, 11, 9, 14, 7, 7, 7, 7, 7], bold: [0, 3] },
    { name: "คำตอบ (ไม่ระบุชื่อ)", rows: [qs.map((q) => q.text), ...raw.map((a) => qs.map((q) => cell(q, a[q.id])))], widths: qs.map(() => 26) },
    { name: "รายชื่อ", rows: [["ชื่อ–สกุล", "ประเภท", "ห้อง", "อีเมล", "คะแนน", "เต็ม", "เกียรติบัตร", "เลขที่", ...(mailOn(env) ? ["อีเมลเกียรติบัตร"] : [])], ...list.map((p) => [p.name, AUD_TH[p.audience], p.classroom, p.email, p.score, p.max_score, CERT_TH[p.status] || "-", p.serial, ...(mailOn(env) ? [p.cert_id ? MAIL_TH[p.mail_status] : "-"] : [])])], widths: [32, 16, 10, 30, 9, 9, 14, 20, 18] },
  ]);
}
async function saveForm(request, env, form, user) {
  const body = await readJson(request);
  const next = { ...form, title: text(body.title, 200) || fail(400, "กรุณาตั้งชื่อแบบฟอร์ม"), description: text(body.description, 3000),
    questions: cleanQuestions(body.questions), settings: cleanSettings(body.settings), cert: cleanCert(body.cert, form.cert.bg || null),
    status: ["draft", "open", "closed"].includes(body.status) ? body.status : form.status };
  if (next.status === "open") checkReady(next);
  const locked = !!await env.SURVEY_DB.prepare("SELECT 1 AS x FROM responses WHERE form_id = ? LIMIT 1").bind(form.id).first();
  if (signature(next.questions) !== signature(form.questions) && locked)
    fail(409, "มีผู้ตอบแล้ว เพิ่ม ลบ สลับข้อ หรือแก้เฉลยไม่ได้ (แก้ถ้อยคำได้) หากต้องการเปลี่ยนให้คัดลอกเป็นฟอร์มใหม่");
  // มีผู้ตอบแล้วใช้ลายเซ็นชุดเดิม · ยังไม่มีผู้ตอบดึงลายเซ็นปัจจุบันของ ผอ. ใหม่ทุกครั้ง
  if (hasSign(next.cert)) next.cert.sign = locked && form.cert.sign ? form.cert.sign : await snapshotSign(env);
  if (next.cert.sign && !form.cert.sign) await env.DB.prepare("INSERT INTO audit_logs(user_id,action,resource,resource_id,details) VALUES(?,'use','director_signature',?,?)")
    .bind(user.id, form.id, JSON.stringify({ source: "survey_certificate", form: next.title, director: next.cert.sign.name })).run();
  const t = now();
  await env.SURVEY_DB.prepare("UPDATE forms SET title=?, description=?, status=?, questions=?, settings=?, cert=?, updated_at=? WHERE id=?")
    .bind(next.title, next.description, next.status, JSON.stringify(next.questions), JSON.stringify(next.settings), JSON.stringify(next.cert), t, form.id).run();
  return json({ ok: true });
}
async function uploadBg(request, env, form) {
  const buf = new Uint8Array(await request.arrayBuffer());
  if (buf.length > 5_000_000) fail(413, "ภาพใหญ่เกิน 5 MB");
  const type = buf[0] === 0xff && buf[1] === 0xd8 ? "image/jpeg" : buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 ? "image/png" : fail(400, "ใช้ได้เฉพาะภาพ JPG หรือ PNG");
  const key = `bg/${hex(16)}.${type === "image/png" ? "png" : "jpg"}`;
  await env.SURVEY_FILES.put(key, buf, { httpMetadata: { contentType: type } });
  // แก้เฉพาะพื้นหลัง ไม่ทับช่องข้อความที่อาจบันทึกอยู่พร้อมกัน
  await env.SURVEY_DB.prepare("UPDATE forms SET cert = json_set(cert, '$.bg', json(?)), updated_at = ? WHERE id = ?").bind(JSON.stringify({ key, type }), now(), form.id).run();
  return json({ bg: { key, type } });
}
async function certAction(request, env, ctx, form, drive) {
  const { action, ids } = await readJson(request);
  if (!["approve", "reject", "resend"].includes(action) || !Array.isArray(ids) || !ids.length || ids.length > 500 || !ids.every(Number.isInteger)) fail(400, "คำสั่งไม่ถูกต้อง");
  if (action === "resend" && !mailOn(env)) fail(400, "ปิดการส่งอีเมลเกียรติบัตรแล้ว");
  if (action === "approve" && !form.cert.bg) fail(400, "ยังไม่ได้อัปโหลดพื้นหลังเกียรติบัตร");
  let done = 0;
  for (const id of ids) {
    let r;
    if (action === "approve") r = await env.SURVEY_DB.prepare("SELECT id FROM certificates WHERE id = ? AND form_id = ? AND status <> 'issued'").bind(id, form.id).first() && await issue(env, form, id);
    else if (action === "reject") r = await env.SURVEY_DB.prepare("UPDATE certificates SET status = 'rejected' WHERE id = ? AND form_id = ? AND status = 'pending' RETURNING id").bind(id, form.id).first();
    else r = await env.SURVEY_DB.prepare("UPDATE certificates SET mail_status = 'queued', next_at = 0, attempts = 0, sends = sends + 1, mail_error = NULL WHERE id = ? AND form_id = ? AND status = 'issued' AND COALESCE(email,'') <> '' AND mail_status IN ('sent','failed') RETURNING id").bind(id, form.id).first();
    if (r) done++;
  }
  if (action === "approve" && done) archive(env, ctx, drive);
  if (action !== "reject" && done) ctx.waitUntil(runQueue(env));
  return json({ done });
}
async function staffApi(request, env, ctx, url, path, method, user, drive) {
  if (path === "/api/survey/me") return json({ user, origin: ORIGIN, mail_on: mailOn(env), mail: !!env.RESEND_API_KEY, categories: CATEGORIES, templates: TEMPLATES.map(({ key, name }) => ({ key, name })) });
  if (path === "/api/survey/forms" && method === "GET") {
    const { results } = await env.SURVEY_DB.prepare(`SELECT f.id, f.slug, f.title, f.status, f.settings, f.owner_id, f.owner_name, f.updated_at,
      (SELECT COUNT(*) FROM responses r WHERE r.form_id = f.id) AS responses,
      (SELECT COUNT(*) FROM certificates c WHERE c.form_id = f.id AND c.status = 'pending') AS pending
      FROM forms f WHERE f.deleted_at IS NULL ORDER BY f.id DESC LIMIT 500`).all();
    return json({ forms: results.map(({ settings, ...f }) => ({ ...f, state: openState({ status: f.status, settings: JSON.parse(settings) }), issue: JSON.parse(settings).issue, mine: f.owner_id === user.id, can_edit: canEdit(user, f), can_read: canRead(user, f) })) });
  }
  if (path === "/api/survey/forms" && method === "POST") {
    const body = await readJson(request);
    let src;
    if (body.copy_of) { const f = await getForm(env, Number(body.copy_of)); src = { title: `${f.title} (สำเนา)`.slice(0, 200), description: f.description, questions: f.questions, settings: { ...f.settings, opens_at: "", closes_at: "", event_date: "" }, cert: f.cert }; }
    else src = TEMPLATES.find((x) => x.key === body.template) || TEMPLATES[0];
    const t = now();
    const row = await env.SURVEY_DB.prepare("INSERT INTO forms (slug, title, description, questions, settings, cert, owner_id, owner_name, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?) RETURNING id")
      .bind(hex(5), src.title, src.description || "", JSON.stringify(cleanQuestions(src.questions)), JSON.stringify(cleanSettings(src.settings)), JSON.stringify(cleanCert(src.cert, src.cert.bg || null)), user.id, user.name, t, t).first();
    return json({ id: row.id });
  }
  const m = /^\/api\/survey\/forms\/(\d+)(?:\/(bg|preview|report|people|certs|export\.xlsx|qr\.svg))?$/.exec(path);
  if (!m) fail(404, "ไม่พบรายการ");
  const form = await getForm(env, Number(m[1])), sub = m[2];
  if (method === "GET" ? !canRead(user, form) : !canEdit(user, form)) fail(403, "แก้ไขหรือดูผลได้เฉพาะเจ้าของแบบฟอร์มและผู้ดูแล");
  if (!sub && method === "GET") return json({ ...form, director: await directorSign(env).then((s) => s && { name: s.name, ratio: s.ratio }).catch((e) => { console.error("director signature", e?.message); return null; }), url: `${ORIGIN}/f/${form.slug}`, can_edit: canEdit(user, form), locked: !!await env.SURVEY_DB.prepare("SELECT 1 AS x FROM responses WHERE form_id = ? LIMIT 1").bind(form.id).first() });
  if (!sub && method === "PUT") return saveForm(request, env, form, user);
  // ลบแบบซ่อน: เกียรติบัตรที่ออกไปแล้วยังตรวจสอบได้
  if (!sub && method === "DELETE") { await env.SURVEY_DB.prepare("UPDATE forms SET deleted_at = ?, status = 'closed' WHERE id = ?").bind(now(), form.id).run(); return json({ ok: true }); }
  if (sub === "bg" && method === "PUT") return uploadBg(request, env, form);
  if (sub === "bg" && method === "GET") {
    const obj = form.cert.bg && await env.SURVEY_FILES.get(form.cert.bg.key);
    return obj ? new Response(obj.body, { headers: { "Content-Type": form.cert.bg.type, "Cache-Control": "private, max-age=3600" } }) : fail(404, "ไม่มีพื้นหลัง");
  }
  if (sub === "preview" && method === "POST") {
    const body = await readJson(request);
    const spec = cleanCert(body.cert, form.cert.bg || null);
    if (hasSign(spec)) spec.sign = await snapshotSign(env);
    const values = certValues({ ...form, cert: spec, title: text(body.title, 200) || form.title, settings: cleanSettings(body.settings) }, { name: "เด็กชายปิ่นเพชร น้ำใจกว้างขวาง", serial: `${text(body.settings?.serial_prefix, 40)} 001/${thaiYear(now())}`.trim(), issued_at: now() }, { score: 9, max_score: 10, classroom: "ป.6/1" });
    return pdfResponse(await certPdf(env, spec, values, `${ORIGIN}/survey/check`, !body.live), "preview.pdf");
  }
  if (sub === "report" && method === "GET") return json({ title: form.title, event_date: form.settings.event_date && thaiDate(form.settings.event_date), ...await reportData(env, form) });
  if (sub === "people" && method === "GET") return json({ people: await people(env, form.id) });
  if (sub === "certs" && method === "POST") return certAction(request, env, ctx, form, drive);
  if (sub === "export.xlsx" && method === "GET") return new Response(await exportXlsx(env, form), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="report-${form.id}.xlsx"`, "Cache-Control": "no-store" } });
  if (sub === "qr.svg" && method === "GET") {
    const qr = qrcode(0, "M"); qr.addData(`${ORIGIN}/f/${form.slug}`); qr.make();
    return new Response(qr.createSvgTag({ cellSize: 10, margin: 40, scalable: false }), { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" } });
  }
  return fail(405, "ไม่รองรับคำสั่งนี้");
}

// บัญชีเดียวกับระบบโรงเรียน · ผู้ชมภายนอกและบัญชีที่ยังไม่กำหนดสิทธิ์ใช้ไม่ได้
async function staffUser(request, env) {
  const u = await getCurrentUser(request, env);
  if (!u || !["teacher", "executive", "staff", "superadmin"].includes(u.role)) return null;
  return { id: u.id, email: u.email, name: u.full_name, role: u.role, admin: u.role === "superadmin", reports: ["superadmin", "executive"].includes(u.role) };
}
async function route(request, env, ctx, url, path, method, drive) {
  if (/^\/f\/[a-z0-9]{6,40}$/.test(path)) return env.ASSETS.fetch(new Request(new URL("/survey/fill", url.origin)));
  if (!["GET", "HEAD"].includes(method) && request.headers.get("origin") !== url.origin) fail(403, "ที่มาคำขอไม่ถูกต้อง");
  if (!env.SURVEY_DB) fail(503, "ระบบแบบประเมินยังไม่เปิดในสภาพแวดล้อมนี้");
  await ensureSchema(env);
  if (path.startsWith("/api/my-certificates")) return handleMyCertificates(request, env, url, path, method, drive);
  let m = /^\/c\/([0-9a-f]{32})(\.pdf)?$/.exec(path);
  if (m && !m[2]) return certPage(env, m[1]);
  if (m) {
    const c = await findCert(env, m[1]) || fail(404, "ไม่พบเกียรติบัตร");
    const form = await formOf(env, c.form_id);
    return pdfResponse(await certPdf(env, form.cert, certValues(form, c, c), `${ORIGIN}/c/${c.token}`));
  }
  if (!path.startsWith("/api/")) return certPage(env, "");
  if (path === "/api/survey/check" && method === "POST") {
    if (!await allow(env, `check:${await sha256(request.headers.get("CF-Connecting-IP") || "")}`, 300, 3600)) fail(429, "ค้นหาบ่อยเกินไป กรุณาลองใหม่ภายหลัง");
    const q = text((await readJson(request)).q, 120).replace(/\s+/g, " ");
    if (q.length < 3) fail(400, "กรุณากรอกชื่อ–สกุลเต็ม หรือเลขที่เกียรติบัตร");
    const { results } = await env.SURVEY_DB.prepare(`SELECT c.name, c.serial, c.token, c.issued_at, f.title FROM certificates c JOIN forms f ON f.id = c.form_id
      WHERE c.status = 'issued' AND (c.name = ?1 OR c.serial = ?1) ORDER BY c.id DESC LIMIT 30`).bind(q).all();
    return json({ results: results.map((r) => ({ ...r, issued_at: thaiDate(r.issued_at) })) });
  }
  m = /^\/api\/survey\/f\/([a-z0-9]{6,40})(\/students)?$/.exec(path);
  const user = await staffUser(request, env);
  if (m) {
    const form = await publicForm(env, m[1]);
    if (m[2]) {
      if (openState(form) !== "open" || !form.settings.audiences.includes("student")) fail(403, "แบบฟอร์มนี้ไม่เปิดให้นักเรียนตอบ");
      const { results } = await env.DB.prepare(`SELECT ${STUDENT} FROM students s WHERE s.status = 'enrolled' AND s.grade_level = ? AND s.classroom = ? ORDER BY s.student_code LIMIT 80`)
        .bind(url.searchParams.get("g") || "", url.searchParams.get("c") || "").all();
      return json({ students: results.map(({ id, name }) => ({ id, name })) }); // ไม่ส่งเลขประจำตัวออกไป
    }
    return method === "POST" ? submit(request, env, ctx, form, user, drive) : showForm(env, form, user);
  }
  if (!user) fail(401, "กรุณาเข้าสู่ระบบ");
  return staffApi(request, env, ctx, url, path, method, user, drive);
}

// เส้นทาง: /f/<ลิงก์> หน้าตอบ · /c/<รหัส>[.pdf] เกียรติบัตร · /api/survey/*
export async function handleSurveyRoute(request, env, ctx, path, method, drive = null) {
  if (!path.startsWith("/f/") && !path.startsWith("/c/") && !path.startsWith("/api/survey/") && !/^\/api\/my-certificates(\/|$)/.test(path)) return null;
  try { return await route(request, env, ctx, new URL(request.url), path, method, drive); }
  catch (e) {
    if (!(e instanceof HttpError)) console.error("survey request failed", e?.stack || e);
    return json({ error: e instanceof HttpError ? e.message : "ระบบขัดข้อง กรุณาลองใหม่" }, e instanceof HttpError ? e.status : 500);
  }
}
// cron ของ system: ส่งเกียรติบัตรที่ค้างในคิว
export async function surveyMailQueue(env, drive = null) {
  if (!env.SURVEY_DB) return;
  await ensureSchema(env);
  await Promise.all([runQueue(env), archiveCertificates(env, drive).catch((e) => console.error("my certificates", e?.message))]);
}
