// ยืม-คืนสื่อ (ธุรการและพัสดุ, docs/media-loans.md) — ทะเบียนสื่อเป็นชิ้น + ภาพ/PDF ตัวอย่าง + ระเบียนยืม-คืนด้วย QR
// ขั้นตอน (คำสั่งผู้ใช้ 24 ธ.ค. 2569): ครูกดขอยืมในระบบ → ผู้ดูแลสแกน QR กดให้ยืม → ผู้ดูแลสแกนอีกครั้งกดรับคืน
// สิทธิ์: บุคลากรทุกคนดูสื่อ/ขอยืม/เห็นรายการของตน · ผู้รับผิดชอบสื่อ (ตั้งค่าผู้อนุมัติ) + superadmin จัดการทั้งหมด · ผู้บริหารดูระเบียนทั้งหมด
import qrcode from "qrcode-generator";
import { getCurrentUser, isAdmin, jsonResponse } from "../lib/auth.js";
import { parseDate } from "./student-tracking.js";

export const MEDIA_ROLES = { media_officer: "ผู้รับผิดชอบงานยืม-คืนสื่อ" };
export const MEDIA_CATEGORIES = ["สื่อการสอน", "บัตรคำ/บัตรภาพ", "หนังสือ/นิทาน", "เกม/ของเล่นเสริมทักษะ", "อุปกรณ์วิทยาศาสตร์", "อุปกรณ์กีฬา", "ดนตรี/ศิลปะ", "อุปกรณ์โสต/ไอที", "อื่น ๆ"];
export const LOAN_DAYS = 7;
const OVERDUE_REPEAT_DAYS = 3;
const FOLDER_NAME = "สื่อยืม-คืน";
const MAX_FILES = 5, FILE_MAX = 20 * 1024 * 1024;
const FILE_TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", pdf: "application/pdf" };
const DEFAULT_ORIGIN = "https://office.banpadengschool.ac.th";

const ready = new WeakSet();
export async function ensureMediaSchema(env) {
  if (ready.has(env.DB)) return;
  for (const sql of [
    `CREATE TABLE IF NOT EXISTS media_loan_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL, category TEXT NOT NULL, description TEXT, location TEXT,
      quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0), created_by INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      deleted_at TEXT, deleted_by INTEGER, delete_reason TEXT)`,
    `CREATE TABLE IF NOT EXISTS media_loan_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT, item_id INTEGER NOT NULL REFERENCES media_loan_items(id),
      drive_file_id TEXT NOT NULL, file_name TEXT, mime_type TEXT, file_size INTEGER, created_by INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), deleted_at TEXT, deleted_by INTEGER)`,
    "CREATE INDEX IF NOT EXISTS idx_media_loan_files_item ON media_loan_files(item_id)",
    `CREATE TABLE IF NOT EXISTS media_loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT, item_id INTEGER NOT NULL REFERENCES media_loan_items(id),
      borrower_id INTEGER NOT NULL REFERENCES users(id), quantity INTEGER NOT NULL CHECK (quantity > 0),
      due_date TEXT NOT NULL, purpose TEXT,
      status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','borrowed','returned','rejected','cancelled')),
      requested_at TEXT NOT NULL DEFAULT (datetime('now')), borrowed_at TEXT, lent_by INTEGER,
      returned_at TEXT, received_by INTEGER, return_note TEXT, closed_at TEXT, closed_by INTEGER, close_reason TEXT)`,
    "CREATE INDEX IF NOT EXISTS idx_media_loans_item ON media_loans(item_id, status)",
    "CREATE INDEX IF NOT EXISTS idx_media_loans_borrower ON media_loans(borrower_id, status)",
    "CREATE INDEX IF NOT EXISTS idx_media_loans_due ON media_loans(status, due_date)",
    `CREATE TABLE IF NOT EXISTS media_loan_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT, loan_id INTEGER NOT NULL REFERENCES media_loans(id),
      user_id INTEGER NOT NULL REFERENCES users(id), kind TEXT NOT NULL, message TEXT NOT NULL,
      actor_id INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    "CREATE INDEX IF NOT EXISTS idx_media_loan_notifications_user ON media_loan_notifications(user_id, created_at)",
    "CREATE INDEX IF NOT EXISTS idx_media_loan_notifications_loan ON media_loan_notifications(loan_id, kind, created_at)",
    "CREATE TABLE IF NOT EXISTS media_loan_state (key TEXT PRIMARY KEY, value TEXT)",
  ]) await env.DB.prepare(sql).run();
  ready.add(env.DB);
}

const clean = (v, max = 300) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max) || null;
const today = (now = Date.now()) => new Date(now + 7 * 3600e3).toISOString().slice(0, 10);
const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
const thDate = (d) => { const [y, m, day] = d.split("-").map(Number); return `${day}/${m}/${y + 543}`; };
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fail = (error, status = 400) => jsonResponse({ error }, status);
const wholeNumber = (v, max = 9999) => { const n = Number(v); return Number.isInteger(n) && n > 0 && n <= max ? n : null; };
const newCode = () => [...crypto.getRandomValues(new Uint8Array(10))].map((b) => "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[b % 32]).join("");

async function officerId(env) {
  try {
    const row = await env.DB.prepare(`SELECT a.user_id FROM budget_role_assignments a JOIN users u ON u.id = a.user_id
      WHERE a.role_key = 'media_officer' AND a.department = '' AND u.status = 'active' AND u.deleted_at IS NULL`).first();
    return row ? Number(row.user_id) : null;
  } catch { return null; }
}
export async function canManageMedia(env, user) {
  return user?.role === "superadmin" || (!!user && await officerId(env) === Number(user.id));
}
async function audit(env, user, action, id, details) {
  await env.DB.prepare("INSERT INTO audit_logs (user_id, action, resource, resource_id, details) VALUES (?,?,?,?,?)")
    .bind(user.id, action, "media_loans", id ?? null, JSON.stringify(details || {})).run().catch(() => {});
}
async function notify(env, loanId, users, kind, message, actorId = null) {
  const list = [...new Set(users.map(Number))].filter((id) => id && id !== Number(actorId || 0));
  if (!list.length) return 0;
  try {
    await env.DB.batch(list.map((uid) => env.DB.prepare("INSERT INTO media_loan_notifications (loan_id, user_id, kind, message, actor_id) VALUES (?,?,?,?,?)").bind(loanId, uid, kind, message, actorId)));
    return list.length;
  } catch (e) { console.error("media loan notify", e?.message); return 0; }
}
// ผู้รับคำขอยืม: ผู้รับผิดชอบสื่อ (ยังไม่กำหนด = superadmin)
async function managers(env) {
  const id = await officerId(env);
  if (id) return [id];
  const { results } = await env.DB.prepare("SELECT id FROM users WHERE role = 'superadmin' AND status = 'active' AND deleted_at IS NULL").all();
  return results.map((u) => u.id);
}

const ITEM_SELECT = `SELECT i.id, i.code, i.name, i.category, i.description, i.location, i.quantity, i.created_at,
  COALESCE((SELECT SUM(l.quantity) FROM media_loans l WHERE l.item_id = i.id AND l.status = 'borrowed'), 0) AS borrowed,
  COALESCE((SELECT SUM(l.quantity) FROM media_loans l WHERE l.item_id = i.id AND l.status = 'requested'), 0) AS requested
  FROM media_loan_items i WHERE i.deleted_at IS NULL`;
const LOAN_SELECT = `SELECT l.*, i.name AS item_name, i.code AS item_code, b.full_name AS borrower_name, g.full_name AS lent_by_name, r.full_name AS received_by_name
  FROM media_loans l JOIN media_loan_items i ON i.id = l.item_id JOIN users b ON b.id = l.borrower_id
  LEFT JOIN users g ON g.id = l.lent_by LEFT JOIN users r ON r.id = l.received_by`;

async function overview(env, user, manage) {
  const all = manage || isAdmin(user), own = all ? "" : " AND l.borrower_id = ?", bind = all ? [] : [user.id];
  const [items, files, active, history] = await Promise.all([
    env.DB.prepare(`${ITEM_SELECT} ORDER BY i.name`).all(),
    env.DB.prepare("SELECT f.id, f.item_id, f.file_name, f.mime_type FROM media_loan_files f JOIN media_loan_items i ON i.id = f.item_id WHERE f.deleted_at IS NULL AND i.deleted_at IS NULL ORDER BY f.id").all(),
    env.DB.prepare(`${LOAN_SELECT} WHERE l.status IN ('requested','borrowed')${own} ORDER BY l.due_date, l.id`).bind(...bind).all(),
    env.DB.prepare(`${LOAN_SELECT} WHERE l.status IN ('returned','rejected','cancelled')${own} ORDER BY COALESCE(l.returned_at, l.closed_at) DESC, l.id DESC LIMIT 300`).bind(...bind).all(),
  ]);
  const byItem = new Map();
  for (const { item_id, ...f } of files.results) { if (!byItem.has(item_id)) byItem.set(item_id, []); byItem.get(item_id).push(f); }
  return jsonResponse({
    items: items.results.map((i) => ({ ...i, available: Math.max(0, i.quantity - i.borrowed - i.requested), files: byItem.get(i.id) || [] })),
    active: active.results, history: history.results, can_manage: manage, view_all: all, user_id: Number(user.id),
    categories: MEDIA_CATEGORIES, today: today(), loan_days: LOAN_DAYS, max_files: MAX_FILES,
  }, 200, { "Cache-Control": "private, no-store" });
}

function itemFields(get) {
  const name = clean(get("name"), 200), category = clean(get("category"), 100), quantity = wholeNumber(get("quantity"));
  if (!name) return { error: "กรุณาระบุชื่อสื่อ" };
  if (!MEDIA_CATEGORIES.includes(category)) return { error: "กรุณาเลือกหมวดสื่อ" };
  if (!quantity) return { error: "จำนวนต้องเป็นจำนวนเต็มตั้งแต่ 1" };
  return { fields: { name, category, quantity, description: String(get("description") ?? "").trim().slice(0, 2000) || null, location: clean(get("location"), 200) } };
}
function pickFiles(form, existing = 0) {
  const files = form.getAll("files").filter((f) => f && typeof f !== "string" && f.size);
  if (files.length + existing > MAX_FILES) return { error: `สื่อ 1 รายการแนบได้ไม่เกิน ${MAX_FILES} ไฟล์` };
  const out = [];
  for (const file of files) {
    const mime = FILE_TYPES[(/\.([a-z0-9]{1,5})$/i.exec(file.name || "")?.[1] || "").toLowerCase()];
    if (!mime) return { error: `ไม่รองรับไฟล์ "${file.name}" (รับภาพ JPG PNG WebP GIF และ PDF)` };
    if (file.size > FILE_MAX) return { error: `ไฟล์ "${file.name}" ใหญ่เกิน 20 MB` };
    out.push({ file, mime });
  }
  return { files: out };
}

// ---------- Google Drive: <โฟลเดอร์ระบบ>/สื่อยืม-คืน ----------
async function driveFolder(env, drive, token) {
  const saved = await env.DB.prepare("SELECT value FROM media_loan_state WHERE key = 'folder'").first();
  if (saved?.value) return saved.value;
  const root = String(env.GOOGLE_DRIVE_FOLDER_ID || "").trim();
  if (!root) throw new Error("ยังไม่ได้ตั้งค่าโฟลเดอร์ Google Drive ของระบบ");
  const query = encodeURIComponent(`'${root}' in parents and name = '${FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  let id = (await (await drive.request(token, `/files?q=${query}&pageSize=1&fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true`)).json()).files?.[0]?.id;
  if (!id) id = (await (await drive.request(token, "/files?fields=id&supportsAllDrives=true", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: FOLDER_NAME, mimeType: "application/vnd.google-apps.folder", parents: [root] }),
  })).json()).id;
  if (!id) throw new Error("สร้างโฟลเดอร์ใน Google Drive ไม่สำเร็จ");
  await env.DB.prepare("INSERT OR REPLACE INTO media_loan_state (key, value) VALUES ('folder', ?)").bind(id).run();
  return id;
}
async function saveFiles(env, drive, user, item, files) {
  if (!files.length) return;
  const driveError = drive.ready(env);
  if (driveError) throw new Error(driveError);
  const token = await drive.token(env), folder = await driveFolder(env, drive, token);
  for (const { file, mime } of files) {
    const original = String(file.name).replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ").trim().slice(-120), boundary = `ml_${crypto.randomUUID()}`;
    const body = new Blob([
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: `${item.code} ${original}`, mimeType: mime, parents: [folder] })}\r\n`,
      `--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`, new Uint8Array(await file.arrayBuffer()), `\r\n--${boundary}--`]);
    const up = await (await drive.request(token, "/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id", { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${boundary}` }, body })).json();
    if (!up?.id) throw new Error("อัปโหลดไฟล์ไป Google Drive ไม่สำเร็จ");
    await env.DB.prepare("INSERT INTO media_loan_files (item_id, drive_file_id, file_name, mime_type, file_size, created_by) VALUES (?,?,?,?,?,?)").bind(item.id, up.id, original, mime, file.size, user.id).run();
  }
}
async function handleFile(env, drive, user, manage, id, method) {
  const row = await env.DB.prepare("SELECT f.* FROM media_loan_files f JOIN media_loan_items i ON i.id = f.item_id WHERE f.id = ? AND f.deleted_at IS NULL AND i.deleted_at IS NULL").bind(id).first();
  if (!row) return fail("ไม่พบไฟล์", 404);
  if (method === "DELETE") {
    if (!manage) return fail("เฉพาะผู้รับผิดชอบสื่อและแอดมิน", 403);
    await env.DB.prepare("UPDATE media_loan_files SET deleted_at = datetime('now'), deleted_by = ? WHERE id = ?").bind(user.id, id).run();
    await audit(env, user, "file_delete", row.item_id, { file_id: id });
    if (!drive.ready(env)) await drive.token(env).then((token) => drive.request(token, `/files/${encodeURIComponent(row.drive_file_id)}?supportsAllDrives=true`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trashed: true }) })).catch(() => {});
    return jsonResponse({ ok: true });
  }
  if (method !== "GET") return fail("ไม่รองรับคำขอนี้", 405);
  try {
    const driveError = drive.ready(env);
    if (driveError) return fail(driveError, 503);
    const res = await drive.request(await drive.token(env), `/files/${encodeURIComponent(row.drive_file_id)}?alt=media&supportsAllDrives=true`);
    return new Response(res.body, { headers: { "Content-Type": row.mime_type, "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(row.file_name || "file")}`, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" } });
  } catch (e) { return fail(`เปิดไฟล์จาก Google Drive ไม่สำเร็จ: ${String(e?.message).slice(0, 150)}`, 502); }
}

// ---------- ทะเบียนสื่อ ----------
async function handleItems(request, env, drive, user, manage, id, sub, method) {
  if (!id) {
    if (method !== "POST") return fail("ไม่รองรับคำขอนี้", 405);
    if (!manage) return fail("เฉพาะผู้รับผิดชอบสื่อและแอดมิน", 403);
    const form = await request.formData().catch(() => null);
    if (!form) return fail("ข้อมูลไม่ถูกต้อง");
    const { fields: f, error } = itemFields((k) => form.get(k)); if (error) return fail(error);
    const picked = pickFiles(form); if (picked.error) return fail(picked.error);
    const code = newCode();
    const r = await env.DB.prepare("INSERT INTO media_loan_items (code, name, category, description, location, quantity, created_by) VALUES (?,?,?,?,?,?,?)").bind(code, f.name, f.category, f.description, f.location, f.quantity, user.id).run();
    const itemId = Number(r.meta.last_row_id);
    await audit(env, user, "item_create", itemId, { name: f.name, quantity: f.quantity });
    try { await saveFiles(env, drive, user, { id: itemId, code }, picked.files); }
    catch (e) { return jsonResponse({ ok: true, id: itemId, warning: `เพิ่มสื่อแล้ว แต่อัปโหลดไฟล์ไม่สำเร็จ: ${e.message}` }, 201); }
    return jsonResponse({ ok: true, id: itemId }, 201);
  }
  const item = await env.DB.prepare(`${ITEM_SELECT} AND i.id = ?`).bind(id).first();
  if (!item) return fail("ไม่พบสื่อ", 404);
  if (sub === "request" && method === "POST") return requestLoan(request, env, user, item);
  if (!manage) return fail("เฉพาะผู้รับผิดชอบสื่อและแอดมิน", 403);
  if (sub === "files" && method === "POST") {
    const form = await request.formData().catch(() => null);
    if (!form) return fail("ข้อมูลไม่ถูกต้อง");
    const have = await env.DB.prepare("SELECT COUNT(*) n FROM media_loan_files WHERE item_id = ? AND deleted_at IS NULL").bind(id).first();
    const picked = pickFiles(form, Number(have.n)); if (picked.error) return fail(picked.error);
    if (!picked.files.length) return fail("กรุณาเลือกไฟล์");
    try { await saveFiles(env, drive, user, item, picked.files); } catch (e) { return fail(e.message, 502); }
    await audit(env, user, "file_add", id, { files: picked.files.length });
    return jsonResponse({ ok: true }, 201);
  }
  if (sub) return fail("ไม่รองรับคำขอนี้", 405);
  const body = await request.json().catch(() => ({}));
  if (method === "PATCH") {
    const { fields: f, error } = itemFields((k) => body[k]); if (error) return fail(error);
    // จำนวนใหม่ต้องไม่น้อยกว่าที่ถูกยืม/จองอยู่ (ตรวจในคำสั่งเดียวกับการบันทึก)
    const r = await env.DB.prepare(`UPDATE media_loan_items SET name=?, category=?, description=?, location=?, quantity=?, updated_at=datetime('now')
      WHERE id=? AND deleted_at IS NULL AND ? >= COALESCE((SELECT SUM(quantity) FROM media_loans WHERE item_id=? AND status IN ('requested','borrowed')),0)`)
      .bind(f.name, f.category, f.description, f.location, f.quantity, id, f.quantity, id).run();
    if (!r.meta.changes) return fail("จำนวนน้อยกว่าที่ถูกยืมหรือขอยืมอยู่", 409);
    await audit(env, user, "item_update", id, { name: f.name, quantity: f.quantity });
    return jsonResponse({ ok: true });
  }
  if (method === "DELETE") {
    const reason = clean(body.reason); if (!reason) return fail("กรุณาระบุเหตุผลที่ลบ");
    const r = await env.DB.prepare(`UPDATE media_loan_items SET deleted_at=datetime('now'), deleted_by=?, delete_reason=? WHERE id=? AND deleted_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM media_loans WHERE item_id=? AND status IN ('requested','borrowed'))`).bind(user.id, reason, id, id).run();
    if (!r.meta.changes) return fail("ลบไม่ได้ มีรายการขอยืมหรือยังไม่คืน", 409);
    await audit(env, user, "item_delete", id, { reason });
    return jsonResponse({ ok: true });
  }
  return fail("ไม่รองรับคำขอนี้", 405);
}

// ---------- ยืม-คืน ----------
async function requestLoan(request, env, user, item) {
  const body = await request.json().catch(() => ({})), quantity = wholeNumber(body.quantity ?? 1), day = today();
  const due = body.due_date ? parseDate(body.due_date) : addDays(day, LOAN_DAYS);
  if (!quantity) return fail("จำนวนที่ยืมไม่ถูกต้อง");
  if (!due || due < day) return fail("วันกำหนดคืนต้องไม่ก่อนวันนี้");
  // กันยืมเกินจำนวน: ตรวจของคงเหลือในคำสั่งเดียวกับการบันทึก
  const r = await env.DB.prepare(`INSERT INTO media_loans (item_id, borrower_id, quantity, due_date, purpose)
    SELECT i.id, ?, ?, ?, ? FROM media_loan_items i WHERE i.id = ? AND i.deleted_at IS NULL
      AND i.quantity - COALESCE((SELECT SUM(quantity) FROM media_loans WHERE item_id = i.id AND status IN ('requested','borrowed')),0) >= ?`)
    .bind(user.id, quantity, due, clean(body.purpose), item.id, quantity).run();
  if (!r.meta.changes) return fail("สื่อเหลือไม่พอ มีผู้ยืมหรือขอยืมอยู่", 409);
  const id = Number(r.meta.last_row_id);
  await audit(env, user, "loan_request", id, { item_id: item.id, quantity, due });
  await notify(env, id, await managers(env), "request", `${user.full_name || "ครู"} ขอยืม ${item.name} ${quantity} ชิ้น · กำหนดคืน ${thDate(due)}`, user.id);
  return jsonResponse({ ok: true, id }, 201);
}
const LOAN_ACTIONS = {
  lend: { from: "requested", sql: "status='borrowed', borrowed_at=datetime('now'), lent_by=?", text: (l) => `รับ ${l.item_name} ${l.quantity} ชิ้นแล้ว · กำหนดคืน ${thDate(l.due_date)}` },
  return: { from: "borrowed", sql: "status='returned', returned_at=datetime('now'), received_by=?, return_note=?", text: (l) => `คืน ${l.item_name} ${l.quantity} ชิ้นเรียบร้อยแล้ว` },
  reject: { from: "requested", sql: "status='rejected', closed_at=datetime('now'), closed_by=?, close_reason=?", text: (l, note) => `ไม่อนุมัติคำขอยืม ${l.item_name} · ${note}` },
  cancel: { from: "requested", sql: "status='cancelled', closed_at=datetime('now'), closed_by=?" },
};
async function updateLoan(request, env, user, manage, id) {
  const body = await request.json().catch(() => ({})), action = LOAN_ACTIONS[body.action];
  if (!Object.hasOwn(LOAN_ACTIONS, String(body.action))) return fail("คำสั่งไม่ถูกต้อง");
  const loan = await env.DB.prepare(`${LOAN_SELECT} WHERE l.id = ?`).bind(id).first();
  const own = Number(loan?.borrower_id) === Number(user.id);
  if (!loan || (!manage && !own && !isAdmin(user))) return fail("ไม่พบรายการยืม", 404);
  if (body.action === "cancel" ? !own : !manage) return fail(body.action === "cancel" ? "ยกเลิกได้เฉพาะผู้ขอยืม" : "เฉพาะผู้รับผิดชอบสื่อและแอดมิน", 403);
  const note = clean(body.note);
  if (body.action === "reject" && !note) return fail("กรุณาระบุเหตุผล");
  const values = [user.id, ...(["return", "reject"].includes(body.action) ? [note] : [])];
  // เปลี่ยนได้เฉพาะจากสถานะที่ถูกต้อง: สแกน/กดซ้ำจะไม่บันทึกทับวันเดิม
  const r = await env.DB.prepare(`UPDATE media_loans SET ${action.sql} WHERE id = ? AND status = ?`).bind(...values, id, action.from).run();
  if (!r.meta.changes) return fail("รายการนี้ถูกดำเนินการไปแล้ว", 409);
  await audit(env, user, `loan_${body.action}`, id, { item_id: loan.item_id, note });
  if (action.text) await notify(env, id, [loan.borrower_id], body.action, action.text(loan, note), user.id);
  return jsonResponse({ ok: true });
}

// ---------- ป้าย QR ----------
export function qrTarget(env, code) {
  let origin = DEFAULT_ORIGIN;
  try { const u = new URL(String(env.OFFICE_ORIGIN || "")); if (u.protocol === "https:") origin = u.origin; } catch { /* ใช้ค่าเริ่มต้น */ }
  return `${origin}/media-loans.html?code=${code}`;
}
async function labels(env, url) {
  const ids = [...new Set((url.searchParams.get("ids") || "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 200);
  const { results } = await env.DB.prepare("SELECT id, code, name, category, location FROM media_loan_items WHERE deleted_at IS NULL ORDER BY name").all();
  const items = ids.length ? results.filter((i) => ids.includes(i.id)) : results;
  const cards = items.map((i) => {
    const qr = qrcode(0, "M"); qr.addData(qrTarget(env, i.code)); qr.make();
    return `<article>${qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true })}<b>${esc(i.name)}</b><small>${esc([i.category, i.location].filter(Boolean).join(" · "))}</small><small>รหัส ${esc(i.code)}</small></article>`;
  }).join("");
  return new Response(`<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ป้าย QR ยืม-คืนสื่อ</title>
<style>@page{size:A4;margin:10mm}body{font-family:"TH Sarabun New",Sarabun,system-ui,sans-serif;margin:12px;color:#111;background:#fff}.bar{text-align:right;margin-bottom:12px}.bar button{min-height:44px;padding:8px 20px;border:0;border-radius:12px;background:#1A70CD;color:#fff;font:inherit;font-weight:600}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}article{border:1px dashed #999;border-radius:8px;padding:8px;text-align:center;break-inside:avoid;display:grid;gap:2px;justify-items:center}article svg{width:130px;height:130px}b{font-size:15px;overflow-wrap:anywhere}small{font-size:12px;color:#444}@media print{.bar{display:none}body{margin:0}main{grid-template-columns:repeat(4,1fr)}}</style>
<script src="/js/doc-back.js" defer></script></head><body><div class="bar"><button type="button" onclick="print()">พิมพ์ป้าย QR</button></div><main>${cards || "ยังไม่มีสื่อ"}</main></body></html>`,
  { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" } });
}

// เตือนผู้ยืม: วันครบกำหนดคืน และเกินกำหนดทุก 3 วันจนกว่าจะคืน · ทำวันละครั้งหลัง 08:00 น.
export async function mediaLoanReminders(env, now = Date.now()) {
  if (new Date(now + 7 * 3600e3).getUTCHours() < 8) return 0;
  if (!await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='media_loan_state'").first()) return 0;
  const day = today(now);
  const claimed = await env.DB.prepare("INSERT INTO media_loan_state (key, value) VALUES ('due_run', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE value <> excluded.value").bind(day).run();
  if (!claimed.meta.changes) return 0;
  const { results } = await env.DB.prepare("SELECT l.id, l.borrower_id, l.quantity, l.due_date, i.name FROM media_loans l JOIN media_loan_items i ON i.id = l.item_id WHERE l.status = 'borrowed' AND l.due_date <= ? LIMIT 500").bind(day).all();
  let sent = 0;
  for (const l of results) {
    const late = Math.round((Date.parse(day) - Date.parse(l.due_date)) / 864e5);
    if (late % OVERDUE_REPEAT_DAYS) continue;
    sent += await notify(env, l.id, [l.borrower_id], "due", late ? `เกินกำหนดคืน ${l.name} ${l.quantity} ชิ้น มา ${late} วัน โปรดนำมาคืน` : `ครบกำหนดคืน ${l.name} ${l.quantity} ชิ้น วันนี้`);
  }
  return sent;
}
// จุดแดงเมนู: ผู้ดูแล = คำขอรอให้ยืม · ผู้ยืม = เกินกำหนดคืน
export async function mediaLoanPending(env, user) {
  try {
    const manage = await canManageMedia(env, user);
    const row = await env.DB.prepare(`SELECT COUNT(*) n FROM media_loans WHERE (?=1 AND status='requested') OR (borrower_id=? AND status='borrowed' AND due_date < ?)`).bind(manage ? 1 : 0, user.id, today()).first();
    return Number(row?.n || 0);
  } catch (e) { if (/no such table/i.test(String(e?.message))) return 0; throw e; }
}

export async function handleMediaLoansRoute(request, env, pathname, method, drive) {
  if (pathname !== "/api/media-loans" && !pathname.startsWith("/api/media-loans/")) return null;
  const user = await getCurrentUser(request, env);
  if (!user?.role) return fail("กรุณาเข้าสู่ระบบ", 401);
  if (user.role === "viewer") return fail("บัญชีผู้ชมภายนอกใช้ส่วนนี้ไม่ได้", 403);
  await ensureMediaSchema(env);
  const manage = await canManageMedia(env, user), sub = pathname.slice("/api/media-loans".length).replace(/^\//, "");
  if (!sub && method === "GET") return overview(env, user, manage);
  if (sub === "labels" && method === "GET") return manage ? labels(env, new URL(request.url)) : fail("เฉพาะผู้รับผิดชอบสื่อและแอดมิน", 403);
  let m;
  if ((m = sub.match(/^files\/(\d+)$/))) return handleFile(env, drive, user, manage, Number(m[1]), method);
  if ((m = sub.match(/^items(?:\/(\d+)(?:\/(request|files))?)?$/))) return handleItems(request, env, drive, user, manage, Number(m[1]) || null, m[2], method);
  if ((m = sub.match(/^loans\/(\d+)$/)) && method === "PATCH") return updateLoan(request, env, user, manage, Number(m[1]));
  return fail("ไม่พบเส้นทาง", 404);
}
