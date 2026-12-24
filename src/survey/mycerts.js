// เกียรติบัตรของฉัน (หน้าบัญชีของฉัน): เห็นเฉพาะเจ้าของ · ไฟล์อยู่ใน Google Drive "เกียรติบัตร/<ชื่อครู>"
// ใบจากระบบแบบประเมินเก็บให้อัตโนมัติ (fileCertificates → pushToDrive) ใบจากที่อื่นครูอัปโหลดเอง
import { getCurrentUser } from "../lib/auth.js";
import { certPdf, certValues } from "./cert.js";
import { allow } from "./db.js";
import { fail, json, now, text } from "./lib.js";
import { ORIGIN, parseForm } from "./mail.js";
import { CATEGORIES } from "./model.js";

const ROLES = "('teacher','executive','staff','superadmin')";
const FOLDER = "application/vnd.google-apps.folder", ROOT = "เกียรติบัตร";
const isoDate = (epoch) => new Date((epoch + 7 * 3600) * 1000).toISOString().slice(0, 10);
const driveName = (s, max = 120) => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) || "ไม่ระบุชื่อ";
const quote = (v) => String(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
const gone = (e) => /ตอบกลับ 404/.test(String(e?.message));

/* ---------- เก็บเข้าบัญชีครูอัตโนมัติ ---------- */
// cert_filed กันไม่ให้ตรวจซ้ำ และใบที่เจ้าของลบแล้วไม่กลับมาอีก
export async function fileCertificates(env) {
  const { results } = await env.SURVEY_DB.prepare(`SELECT c.id, c.issued_at, r.respondent_key AS k, f.title, f.settings FROM certificates c
    JOIN responses r ON r.id = c.response_id JOIN forms f ON f.id = c.form_id
    WHERE c.status = 'issued' AND NOT EXISTS (SELECT 1 FROM cert_filed x WHERE x.certificate_id = c.id) ORDER BY c.id LIMIT 50`).all();
  for (const c of results) {
    const [kind, ...rest] = c.k.split(":"), value = rest.join(":");
    // u: ครูล็อกอินตอบ · e: ตอบผ่านลิงก์ด้วยอีเมลเดียวกับบัญชีครู
    const user = kind === "u" ? { id: Number(value) } : kind === "e"
      ? await env.DB.prepare(`SELECT id FROM users WHERE LOWER(email) = ? AND status = 'active' AND deleted_at IS NULL AND role IN ${ROLES} LIMIT 1`).bind(value).first() : null;
    const settings = JSON.parse(c.settings);
    await env.SURVEY_DB.batch([
      ...(user ? [env.SURVEY_DB.prepare(`INSERT OR IGNORE INTO my_certificates (user_id, certificate_id, title, category, issued_on, issuer, mime, drive_status, created_at)
        VALUES (?, ?, ?, ?, ?, 'โรงเรียนบ้านป่าเด็ง', 'application/pdf', 'queued', ?)`).bind(user.id, c.id, c.title, settings.category || CATEGORIES[1], settings.event_date || isoDate(c.issued_at), now())] : []),
      env.SURVEY_DB.prepare("INSERT OR IGNORE INTO cert_filed (certificate_id) VALUES (?)").bind(c.id),
    ]);
  }
}
async function surveyPdf(env, certId) {
  const c = await env.SURVEY_DB.prepare("SELECT c.*, r.score, r.max_score, r.classroom FROM certificates c JOIN responses r ON r.id = c.response_id WHERE c.id = ?").bind(certId).first();
  const form = parseForm(await env.SURVEY_DB.prepare("SELECT * FROM forms WHERE id = ?").bind(c.form_id).first());
  return certPdf(env, form.cert, certValues(form, c, c), `${ORIGIN}/c/${c.token}`);
}

/* ---------- Google Drive ---------- */
async function findFolder(drive, token, parent, name) {
  const q = encodeURIComponent(`'${quote(parent)}' in parents and name = '${quote(name)}' and mimeType = '${FOLDER}' and trashed = false`);
  const found = await drive.request(token, `/files?q=${q}&pageSize=1&fields=files(id)`).then((r) => r.json());
  if (found.files?.[0]?.id) return found.files[0].id;
  return (await drive.request(token, "/files?fields=id", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, mimeType: FOLDER, parents: [parent] }) }).then((r) => r.json())).id;
}
// จำรหัสโฟลเดอร์ไว้ ครูเปลี่ยนชื่อภายหลังยังใช้โฟลเดอร์เดิม · ชื่อซ้ำกันต่อท้ายด้วยรหัสบัญชี
async function teacherFolder(env, drive, token, userId, fresh = false) {
  const saved = !fresh && await env.SURVEY_DB.prepare("SELECT folder_id FROM cert_folders WHERE user_id = ?").bind(userId).first();
  if (saved) return saved.folder_id;
  const u = await env.DB.prepare("SELECT full_name, (SELECT COUNT(*) FROM users o WHERE o.full_name = users.full_name AND o.deleted_at IS NULL) AS same FROM users WHERE id = ?").bind(userId).first();
  const root = await findFolder(drive, token, String(env.GOOGLE_DRIVE_FOLDER_ID), ROOT);
  const id = await findFolder(drive, token, root, driveName(u?.full_name || `บัญชี ${userId}`) + (u?.same > 1 ? ` (${userId})` : ""));
  await env.SURVEY_DB.prepare("INSERT INTO cert_folders (user_id, folder_id) VALUES (?1, ?2) ON CONFLICT(user_id) DO UPDATE SET folder_id = ?2").bind(userId, id).run();
  return id;
}
async function upload(env, drive, userId, name, mime, bytes, key) {
  const token = await drive.token(env);
  const send = async (parent) => {
    const b = `cert_${crypto.randomUUID()}`, meta = JSON.stringify({ name, mimeType: mime, parents: [parent], appProperties: { mycert: String(key) } });
    const body = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: ${mime}\r\n\r\n`, bytes, `\r\n--${b}--`]);
    const f = await drive.request(token, "/upload/drive/v3/files?uploadType=multipart&fields=id", { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${b}` }, body }).then((r) => r.json());
    if (!f?.id) throw new Error("Google Drive ไม่คืนรหัสไฟล์");
    return f.id;
  };
  try { return await send(await teacherFolder(env, drive, token, userId)); }
  catch (e) { if (!gone(e)) throw e; return send(await teacherFolder(env, drive, token, userId, true)); } // โฟลเดอร์เดิมถูกลบ → สร้างใหม่
}
const fileName = (r, ext) => `${r.issued_on} ${driveName(r.title, 100)}.${ext}`;
export async function pushToDrive(env, drive) {
  if (!drive || drive.ready(env)) return;
  const t = now();
  await env.SURVEY_DB.prepare("UPDATE my_certificates SET drive_status = 'queued' WHERE drive_status = 'saving' AND locked_at < ?").bind(t - 300).run();
  const { results } = await env.SURVEY_DB.prepare("SELECT id FROM my_certificates WHERE drive_status = 'queued' AND next_at <= ? AND deleted_at IS NULL ORDER BY next_at, id LIMIT 10").bind(t).all();
  for (const { id } of results) {
    const r = await env.SURVEY_DB.prepare("UPDATE my_certificates SET drive_status = 'saving', locked_at = ?, attempts = attempts + 1 WHERE id = ? AND drive_status = 'queued' RETURNING *").bind(t, id).first();
    if (!r) continue;
    try {
      let fileId;
      if (r.attempts > 1) { // รอบก่อนอาจอัปโหลดสำเร็จแล้วแต่บันทึกไม่ทัน
        const q = encodeURIComponent(`appProperties has { key='mycert' and value='c${r.certificate_id}' } and trashed = false`);
        fileId = (await drive.request(await drive.token(env), `/files?q=${q}&pageSize=1&fields=files(id)`).then((x) => x.json())).files?.[0]?.id;
      }
      fileId ||= await upload(env, drive, r.user_id, fileName(r, "pdf"), "application/pdf", await surveyPdf(env, r.certificate_id), `c${r.certificate_id}`);
      await env.SURVEY_DB.prepare("UPDATE my_certificates SET drive_status = 'done', drive_file_id = ?, locked_at = NULL WHERE id = ?").bind(fileId, id).run();
    } catch (e) {
      console.error("my certificate drive", id, e?.message);
      await env.SURVEY_DB.prepare("UPDATE my_certificates SET drive_status = 'queued', next_at = ?, locked_at = NULL WHERE id = ?").bind(t + Math.min(86400, 60 * 2 ** r.attempts), id).run();
    }
  }
}
async function trash(env, drive, fileId) { // ถังขยะของ Drive กู้คืนได้ 30 วัน ไม่ลบถาวร
  if (!fileId || !drive || drive.ready(env)) return;
  await drive.token(env).then((t) => drive.request(t, `/files/${encodeURIComponent(fileId)}?fields=id`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: '{"trashed":true}' })).catch((e) => console.error("my certificate trash", fileId, e?.message));
}
// ครูทำแบบประเมินซ้ำ: นำใบกลับเข้าบัญชี (ถ้าเคยลบ) และสร้างไฟล์ใน Drive ใหม่ตามข้อมูลล่าสุด
export async function renewMyCertificate(env, drive, certId) {
  const old = await env.SURVEY_DB.prepare("SELECT id, drive_file_id, deleted_at FROM my_certificates WHERE certificate_id = ?").bind(certId).first();
  if (old) {
    await env.SURVEY_DB.prepare("UPDATE my_certificates SET deleted_at = NULL, drive_file_id = NULL, drive_status = 'queued', attempts = 0, next_at = 0, locked_at = NULL, has_thumb = 0 WHERE id = ?").bind(old.id).run();
    await env.SURVEY_FILES.delete?.(`mycert/${old.id}.jpg`);
    if (!old.deleted_at) await trash(env, drive, old.drive_file_id);
  }
  await archiveCertificates(env, drive);
}
export async function archiveCertificates(env, drive) { await fileCertificates(env); await pushToDrive(env, drive); }

/* ---------- API ---------- */
const kindOf = (b) => (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 ? ["application/pdf", "pdf"] : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? ["image/jpeg", "jpg"]
  : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? ["image/png", "png"] : null);
function details(x) {
  const title = text(x.title, 200) || fail(400, "กรุณากรอกชื่อเกียรติบัตร"), on = String(x.issued_on || "");
  if (!/^\d{4}-\d\d-\d\d$/.test(on) || Number.isNaN(Date.parse(on))) fail(400, "กรุณาเลือกวันที่ได้รับ");
  return { title, issued_on: on, category: text(x.category, 60).replace(/\s+/g, " ") || "อื่น ๆ", issuer: text(x.issuer, 200) };
}
// รายละเอียดมากับ header (ไม่ใส่ใน URL จึงไม่ติดอยู่ใน log)
function uploadMeta(request) { try { return JSON.parse(decodeURIComponent(request.headers.get("X-Cert-Meta") || "")) || {}; } catch { return fail(400, "รายละเอียดเกียรติบัตรไม่ถูกต้อง"); } }
const show = (r) => ({ id: r.id, title: r.title, category: r.category, issued_on: r.issued_on, issuer: r.issuer, mime: r.mime, auto: r.certificate_id != null, in_drive: r.drive_status === "done", thumb: !!r.has_thumb });

export async function handleMyCertificates(request, env, url, path, method, drive) {
  const user = await getCurrentUser(request, env);
  if (!user?.role || user.role === "viewer") fail(401, "กรุณาเข้าสู่ระบบ");
  if (user.impersonator) fail(403, "เกียรติบัตรดูได้เฉพาะเจ้าของบัญชี");
  const base = "/api/my-certificates", db = env.SURVEY_DB;
  if (path === base && method === "GET") {
    const { results } = await db.prepare("SELECT * FROM my_certificates WHERE user_id = ? AND deleted_at IS NULL ORDER BY issued_on DESC, id DESC LIMIT 1000").bind(user.id).all();
    return json({ certificates: results.map(show), categories: [...new Set([...CATEGORIES, ...results.map((r) => r.category)])] });
  }
  if (path === base && method === "POST") {
    if (!drive || drive.ready(env)) fail(503, "ยังไม่ได้ตั้งค่า Google Drive");
    if (!await allow(env, `mycert:${user.id}`, 100, 3600)) fail(429, "อัปโหลดบ่อยเกินไป กรุณาลองใหม่ภายหลัง");
    const d = details(uploadMeta(request)), bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.length > 10_000_000) fail(413, "ไฟล์ใหญ่เกิน 10 MB");
    const [mime, ext] = kindOf(bytes) || fail(400, "ใช้ได้เฉพาะไฟล์ PDF, JPG หรือ PNG");
    let fileId;
    try { fileId = await upload(env, drive, user.id, fileName(d, ext), mime, bytes, `u${user.id}`); }
    catch (e) { console.error("my certificate upload", e?.message); fail(502, "บันทึกไฟล์ลง Google Drive ไม่สำเร็จ กรุณาลองใหม่"); }
    const row = await db.prepare("INSERT INTO my_certificates (user_id, title, category, issued_on, issuer, mime, drive_file_id, drive_status, created_at) VALUES (?,?,?,?,?,?,?,'done',?) RETURNING *")
      .bind(user.id, d.title, d.category, d.issued_on, d.issuer, mime, fileId, now()).first();
    return json({ certificate: show(row) });
  }
  const m = /^\/api\/my-certificates\/(\d+)(?:\/(file|thumb))?$/.exec(path) || fail(404, "ไม่พบรายการ");
  const row = await db.prepare("SELECT * FROM my_certificates WHERE id = ? AND user_id = ? AND deleted_at IS NULL").bind(Number(m[1]), user.id).first() || fail(404, "ไม่พบเกียรติบัตร");
  const thumbKey = `mycert/${row.id}.jpg`;
  if (m[2] === "file" && method === "GET") {
    const headers = { "Content-Type": row.mime, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(fileName(row, row.mime === "application/pdf" ? "pdf" : row.mime === "image/png" ? "png" : "jpg"))}` };
    if (row.drive_file_id) {
      try { return new Response((await drive.request(await drive.token(env), `/files/${encodeURIComponent(row.drive_file_id)}?alt=media`)).body, { headers }); }
      catch (e) { console.error("my certificate read", row.id, e?.message); if (!row.certificate_id) fail(gone(e) ? 404 : 502, gone(e) ? "ไม่พบไฟล์นี้ใน Google Drive" : "เปิดไฟล์จาก Google Drive ไม่สำเร็จ กรุณาลองใหม่"); }
    }
    return new Response(await surveyPdf(env, row.certificate_id), { headers }); // ยังไม่เข้า Drive หรือไฟล์หาย → สร้างจากระบบ
  }
  if (m[2] === "thumb" && method === "GET") {
    const obj = await env.SURVEY_FILES.get(thumbKey) || fail(404, "ยังไม่มีภาพตัวอย่าง");
    return new Response(obj.body ?? await obj.arrayBuffer(), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" } });
  }
  if (m[2] === "thumb" && method === "PUT") { // หน้าเว็บย่อภาพครั้งแรกแล้วเก็บไว้ ครั้งต่อไปไม่ต้องโหลดไฟล์เต็ม
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.length > 300_000 || kindOf(bytes)?.[1] !== "jpg") fail(400, "ภาพตัวอย่างไม่ถูกต้อง");
    await env.SURVEY_FILES.put(thumbKey, bytes, { httpMetadata: { contentType: "image/jpeg" } });
    await db.prepare("UPDATE my_certificates SET has_thumb = 1 WHERE id = ?").bind(row.id).run();
    return json({ ok: true });
  }
  if (!m[2] && method === "PUT") {
    const d = details(await request.json().catch(() => ({})));
    return json({ certificate: show(await db.prepare("UPDATE my_certificates SET title=?, category=?, issued_on=?, issuer=? WHERE id=? RETURNING *").bind(d.title, d.category, d.issued_on, d.issuer, row.id).first()) });
  }
  if (!m[2] && method === "DELETE") {
    await db.prepare("UPDATE my_certificates SET deleted_at = ? WHERE id = ?").bind(now(), row.id).run();
    await trash(env, drive, row.drive_file_id);
    await env.SURVEY_FILES.delete?.(thumbKey);
    return json({ ok: true });
  }
  return fail(405, "ไม่รองรับคำสั่งนี้");
}
