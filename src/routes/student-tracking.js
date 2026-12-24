// ติดตามนักเรียน (ระบบสนับสนุน) — ติดตามนักเรียนที่ขาดเรียนนาน/ติดต่อไม่ได้
// เคส: สาเหตุ วันที่เริ่มขาด สถานะ ผู้ปกครองที่ติดต่อ+เบอร์ หมายเหตุ · บันทึกการติดตามแต่ละครั้ง (วันที่ วิธี ผล) แนบภาพ/ไฟล์ได้
// ลบเคส/บันทึก = soft delete พร้อมเหตุผล · ลบไฟล์ = ลงถังขยะ Drive
// บันทึกการติดตามพร้อม "สาเหตุที่พบ" (found_cause) = เคสเป็น "ติดตามเสร็จสิ้น" อัตโนมัติ เก็บเข้าทะเบียน (คำสั่งผู้ใช้ 24 ธ.ค. 2569)
// สิทธิ์ (คำสั่งผู้ใช้ 30 พ.ย. 2569): บุคลากรทุกคนที่ล็อกอินดูได้ (ยกเว้น viewer)
//   เปิด/แก้/ลบ = ครูประจำชั้น (เฉพาะนักเรียนห้องตน) + ผู้บริหาร (executive) + superadmin
// แจ้งเตือน (กระดิ่ง + มือถือผ่าน school-notify): เปิดเคส บันทึกการติดตาม เปลี่ยนสถานะ → ผู้บริหาร + superadmin + ครูประจำชั้น (ยกเว้นผู้ทำรายการ)
//   เคสค้างไม่มีการติดตามเกิน 7 วัน → เตือนครูประจำชั้น (cron วันละครั้ง) · ข้อความไม่ใส่ชื่อนักเรียน บอกแค่ห้อง (คำสั่งผู้ใช้ 30 พ.ย. 2569)
// ไฟล์เก็บใน Google Drive ของระบบ: GOOGLE_DRIVE_FOLDER_ID / ติดตามนักเรียน / <ชั้น>-<ห้อง> / <เลขประจำตัว> <ชื่อ>
import { getCurrentUser, isAdmin, jsonResponse } from "../lib/auth.js";
import { homeroomRooms, roomKey } from "../lib/student-access.js";

export const TRACKING_REASONS = ["ขาดเรียนนาน", "ติดต่อไม่ได้", "ขาดเรียนนานและติดต่อไม่ได้", "อื่น ๆ"];
export const TRACKING_STATUSES = { tracking: "กำลังติดตาม", contacted: "ติดต่อได้แล้ว", completed: "ติดตามเสร็จสิ้น", returned: "กลับมาเรียนแล้ว", transferred: "ย้ายโรงเรียน", dropped: "ออกกลางคัน", closed: "ปิดเคส" };
export const TRACKING_METHODS = ["โทรศัพท์", "เยี่ยมบ้าน", "LINE/ข้อความ", "ผ่านผู้นำชุมชน/อสม.", "ผ่านเพื่อน/ญาติ", "อื่น ๆ"];
const OPEN = ["tracking", "contacted"];
const NEED_CAUSE = "ติดตามเสร็จสิ้นได้เมื่อบันทึกการติดตามพร้อมสาเหตุที่พบ";
const FOLDER_NAME = "ติดตามนักเรียน";
const MAX_FILES = 5, FILE_MAX = 20 * 1024 * 1024;
const FILE_TYPES = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif", gif: "image/gif",
  pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt: "text/plain", mp4: "video/mp4", mov: "video/quicktime", m4a: "audio/mp4", mp3: "audio/mpeg",
};

const ready = new WeakSet();
export async function ensureTrackingSchema(env) {
  if (ready.has(env.DB)) return;
  for (const sql of [
    `CREATE TABLE IF NOT EXISTS student_tracking_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      grade_level TEXT, classroom TEXT,
      reason TEXT NOT NULL, absent_since TEXT, status TEXT NOT NULL DEFAULT 'tracking',
      contact_name TEXT, contact_relation TEXT, contact_phone TEXT, notes TEXT,
      created_by INTEGER, updated_by INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    "CREATE INDEX IF NOT EXISTS idx_student_tracking_student ON student_tracking_cases(student_id, status)",
    `CREATE TABLE IF NOT EXISTS student_tracking_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_id INTEGER NOT NULL REFERENCES student_tracking_cases(id) ON DELETE CASCADE,
      log_date TEXT NOT NULL, method TEXT NOT NULL, result TEXT,
      created_by INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    "CREATE INDEX IF NOT EXISTS idx_student_tracking_logs_case ON student_tracking_logs(case_id, log_date)",
    `CREATE TABLE IF NOT EXISTS student_tracking_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_id INTEGER NOT NULL REFERENCES student_tracking_cases(id) ON DELETE CASCADE,
      log_id INTEGER REFERENCES student_tracking_logs(id) ON DELETE SET NULL,
      drive_file_id TEXT NOT NULL, file_name TEXT, mime_type TEXT, file_size INTEGER,
      created_by INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    "CREATE INDEX IF NOT EXISTS idx_student_tracking_files_case ON student_tracking_files(case_id)",
    "CREATE TABLE IF NOT EXISTS student_tracking_folders (key TEXT PRIMARY KEY, folder_id TEXT NOT NULL)",
    `CREATE TABLE IF NOT EXISTS student_tracking_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_id INTEGER NOT NULL REFERENCES student_tracking_cases(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id), kind TEXT NOT NULL, message TEXT NOT NULL,
      actor_id INTEGER, read_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`,
    "CREATE INDEX IF NOT EXISTS idx_student_tracking_notifications_user ON student_tracking_notifications(user_id, created_at)",
    "CREATE INDEX IF NOT EXISTS idx_student_tracking_notifications_case ON student_tracking_notifications(case_id, kind, created_at)",
    "CREATE TABLE IF NOT EXISTS student_tracking_state (key TEXT PRIMARY KEY, value TEXT)",
  ]) await env.DB.prepare(sql).run();
  // ลบแบบ soft delete พร้อมเหตุผล (กติกา AGENTS.md) — เพิ่มคอลัมน์แบบตรวจก่อน รันซ้ำได้
  for (const table of ["student_tracking_cases", "student_tracking_logs", "student_tracking_files"]) {
    const { results } = await env.DB.prepare(`PRAGMA table_info(${table})`).all();
    const have = new Set(results.map((c) => c.name));
    for (const [col, type] of [["deleted_at", "TEXT"], ["deleted_by", "INTEGER"], ["delete_reason", "TEXT"]])
      if (!have.has(col)) await env.DB.prepare(`ALTER TABLE ${table} ADD COLUMN ${col} ${type}`).run();
  }
  const { results: logCols } = await env.DB.prepare("PRAGMA table_info(student_tracking_logs)").all();
  if (!logCols.some((c) => c.name === "found_cause")) await env.DB.prepare("ALTER TABLE student_tracking_logs ADD COLUMN found_cause TEXT").run();
  ready.add(env.DB);
}

async function access(env, user) {
  const all = isAdmin(user);
  return { view: !!user?.role && user.role !== "viewer", all, rooms: all ? new Set() : await homeroomRooms(env, user.id) };
}
const canEditRoom = (acc, grade, room) => acc.all || acc.rooms.has(roomKey(grade, room));

const clean = (v, max = 500) => { const s = String(v ?? "").replace(/\s+/g, " ").trim(); return s ? s.slice(0, max) : null; };
const cleanLong = (v, max = 4000) => { const s = String(v ?? "").replace(/\r\n/g, "\n").trim(); return s ? s.slice(0, max) : null; };
export function parseDate(v) {
  const s = String(v ?? "").trim();
  if (!s) return null;
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s), y, mo, d;
  if (m) [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  else return undefined;
  if (y > 2400) y -= 543;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return undefined;
  return dt.toISOString().slice(0, 10);
}
const bangkokToday = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);

async function audit(env, user, action, id, details) {
  await env.DB.prepare("INSERT INTO audit_logs (user_id, action, resource, resource_id, details) VALUES (?,?,?,?,?)")
    .bind(user.id, action, "student_tracking", id ?? null, JSON.stringify(details || {})).run().catch(() => {});
}

function caseFields(body, { partial = false } = {}) {
  const out = {};
  if (!partial || "reason" in body) { const r = clean(body.reason, 100); if (!r) return { error: "กรุณาระบุสาเหตุ" }; out.reason = r; }
  if (!partial || "absent_since" in body) { const d = parseDate(body.absent_since); if (d === undefined) return { error: "วันที่เริ่มขาดไม่ถูกต้อง" }; if (d && d > bangkokToday()) return { error: "วันที่เริ่มขาดต้องไม่เกินวันนี้" }; out.absent_since = d; }
  if (!partial || "status" in body) { const st = String(body.status || "tracking"); if (!TRACKING_STATUSES[st]) return { error: "สถานะไม่ถูกต้อง" }; out.status = st; }
  for (const k of ["contact_name", "contact_relation", "contact_phone"]) if (!partial || k in body) out[k] = clean(body[k], k === "contact_phone" ? 60 : 200);
  if (!partial || "notes" in body) out.notes = cleanLong(body.notes);
  return { fields: out };
}

const CASE_SELECT = `SELECT c.*, s.student_code, s.full_name, s.grade_level AS student_grade, s.classroom AS student_room, s.status AS student_status,
  cu.full_name AS created_by_name, uu.full_name AS updated_by_name,
  (SELECT COUNT(*) FROM student_tracking_logs l WHERE l.case_id = c.id AND l.deleted_at IS NULL) AS logs_count,
  (SELECT MAX(l.log_date) FROM student_tracking_logs l WHERE l.case_id = c.id AND l.deleted_at IS NULL) AS last_log_date,
  (SELECT l.found_cause FROM student_tracking_logs l WHERE l.case_id = c.id AND l.deleted_at IS NULL AND l.found_cause IS NOT NULL ORDER BY l.log_date DESC, l.id DESC LIMIT 1) AS found_cause,
  (SELECT COUNT(*) FROM student_tracking_files f WHERE f.case_id = c.id AND f.deleted_at IS NULL) AS files_count
  FROM student_tracking_cases c JOIN students s ON s.id = c.student_id
  LEFT JOIN users cu ON cu.id = c.created_by LEFT JOIN users uu ON uu.id = c.updated_by`;
const caseOut = (acc, r) => ({ ...r, can_edit: canEditRoom(acc, r.student_grade, r.student_room) || canEditRoom(acc, r.grade_level, r.classroom) });
const caseRow = (env, id) => env.DB.prepare(`${CASE_SELECT} WHERE c.id = ? AND c.deleted_at IS NULL`).bind(id).first();

async function listCases(env, acc) {
  const { results } = await env.DB.prepare(`${CASE_SELECT} WHERE c.deleted_at IS NULL ORDER BY CASE WHEN c.status IN ('tracking','contacted') THEN 0 ELSE 1 END, c.absent_since IS NULL, c.absent_since, c.id DESC`).all();
  return results.map((r) => caseOut(acc, r));
}

// นักเรียนที่ผู้ใช้เปิดเคสได้ (ครูประจำชั้น = ห้องตน) พร้อมผู้ปกครองจากทะเบียน (ไว้กรอกผู้ติดต่ออัตโนมัติ)
async function candidates(env, acc) {
  const { results } = await env.DB.prepare("SELECT id, student_code, full_name, grade_level, classroom FROM students WHERE COALESCE(status,'enrolled') = 'enrolled' ORDER BY grade_level, classroom, student_code").all();
  const list = results.filter((s) => canEditRoom(acc, s.grade_level, s.classroom));
  const guardians = new Map();
  const ids = list.map((s) => s.id);
  for (let i = 0; i < ids.length; i += 90) {
    const chunk = ids.slice(i, i + 90);
    const { results: g } = await env.DB.prepare(`SELECT student_id, full_name, relationship, phone, is_emergency_contact FROM guardians WHERE student_id IN (${chunk.map(() => "?").join(",")}) ORDER BY is_emergency_contact DESC, id`)
      .bind(...chunk).all().catch(() => ({ results: [] }));
    for (const x of g) { if (!guardians.has(x.student_id)) guardians.set(x.student_id, []); guardians.get(x.student_id).push({ full_name: x.full_name, relationship: x.relationship, phone: x.phone }); }
  }
  return list.map((s) => ({ ...s, guardians: guardians.get(s.id) || [] }));
}

// ---------- แจ้งเตือน ----------
const roomLabel = (row) => `${row.grade_level || row.student_grade || "ไม่ระบุชั้น"}${(row.classroom || row.student_room) ? `/${row.classroom || row.student_room}` : ""}`;
// ครูประจำชั้นของห้อง: gr_homerooms ปีที่เปิดใช้ + learner_class_assignments ภาคปัจจุบัน (เหมือน homeroomRooms)
export async function homeroomTeachers(env, grade, room) {
  const ids = new Set(), g = String(grade ?? "").trim(), r = String(room ?? "").trim();
  const { results: tables } = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('gr_homerooms','learner_class_assignments')").all().catch(() => ({ results: [] }));
  const have = new Set(tables.map((t) => t.name));
  if (have.has("gr_homerooms")) {
    const { results } = await env.DB.prepare(`SELECT h.user_id FROM gr_homerooms h JOIN academic_years y ON y.id = h.academic_year_id
      WHERE y.status = 'active' AND TRIM(h.grade_level) = ? AND TRIM(COALESCE(h.classroom,'')) = ?`).bind(g, r).all().catch(() => ({ results: [] }));
    for (const x of results) ids.add(Number(x.user_id));
  }
  if (have.has("learner_class_assignments")) {
    const { results } = await env.DB.prepare(`SELECT a.teacher_user_id AS user_id FROM learner_class_assignments a JOIN academic_terms t ON t.id = a.academic_term_id
      WHERE t.status = 'active' AND TRIM(a.grade_level) = ? AND TRIM(COALESCE(a.classroom,'')) = ?`).bind(g, r).all().catch(() => ({ results: [] }));
    for (const x of results) ids.add(Number(x.user_id));
  }
  ids.delete(0);
  return [...ids];
}
async function recipients(env, row, { leaders = true } = {}) {
  const ids = new Set(await homeroomTeachers(env, row.student_grade ?? row.grade_level, row.student_room ?? row.classroom));
  if (leaders) {
    const { results } = await env.DB.prepare("SELECT id FROM users WHERE role IN ('executive','superadmin') AND COALESCE(status,'active') = 'active' AND deleted_at IS NULL").all();
    for (const u of results) ids.add(Number(u.id));
  }
  if (!ids.size) return [];
  const list = [...ids];
  const { results } = await env.DB.prepare(`SELECT id FROM users WHERE id IN (${list.map(() => "?").join(",")}) AND role IS NOT NULL AND role NOT IN ('','viewer') AND COALESCE(status,'active') = 'active' AND deleted_at IS NULL`).bind(...list).all();
  return results.map((u) => Number(u.id));
}
async function notify(env, row, kind, message, actorId, opts) {
  try {
    const users = (await recipients(env, row, opts)).filter((id) => id !== Number(actorId || 0));
    if (!users.length) return 0;
    await env.DB.batch(users.map((uid) => env.DB.prepare("INSERT INTO student_tracking_notifications (case_id, user_id, kind, message, actor_id) VALUES (?,?,?,?,?)").bind(row.id, uid, kind, message, actorId || null)));
    return users.length;
  } catch (e) { console.error("student tracking notify", e?.message); return 0; }
}

// เตือนเคสค้าง: เคสที่ยังติดตาม ไม่มีบันทึกการติดตาม (หรือเปิดเคสแล้วไม่มีบันทึก) เกิน 7 วัน → ครูประจำชั้น · ทำวันละครั้งหลัง 08:00 น.
export const STALE_DAYS = 7;
export async function trackingReminders(env, now = Date.now()) {
  const bkk = new Date(now + 7 * 3600e3), today = bkk.toISOString().slice(0, 10);
  if (bkk.getUTCHours() < 8) return 0;
  const exists = await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='student_tracking_cases'").first();
  if (!exists) return 0;
  await ensureTrackingSchema(env);
  const last = await env.DB.prepare("SELECT value FROM student_tracking_state WHERE key = 'stale_run'").first();
  if (last?.value === today) return 0;
  await env.DB.prepare("INSERT INTO student_tracking_state (key, value) VALUES ('stale_run', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(today).run();
  const cutoff = new Date(Date.parse(today) - STALE_DAYS * 864e5).toISOString().slice(0, 10);
  const { results } = await env.DB.prepare(`SELECT c.id, c.grade_level, c.classroom, s.grade_level AS student_grade, s.classroom AS student_room,
      COALESCE((SELECT MAX(l.log_date) FROM student_tracking_logs l WHERE l.case_id = c.id AND l.deleted_at IS NULL), date(c.created_at, '+7 hours')) AS last_activity
    FROM student_tracking_cases c JOIN students s ON s.id = c.student_id
    WHERE c.deleted_at IS NULL AND c.status IN ('tracking','contacted') LIMIT 500`).all();
  let sent = 0;
  for (const row of results) {
    if (!row.last_activity || row.last_activity > cutoff) continue;
    const recent = await env.DB.prepare("SELECT 1 FROM student_tracking_notifications WHERE case_id = ? AND kind = 'stale' AND created_at >= datetime('now', ?) LIMIT 1").bind(row.id, `-${STALE_DAYS} days`).first();
    if (recent) continue;
    const days = Math.round((Date.parse(today) - Date.parse(row.last_activity)) / 864e5);
    sent += await notify(env, row, "stale", `นักเรียน ${roomLabel(row)} · ไม่มีการติดตามมา ${days} วัน โปรดติดตามต่อ`, null, { leaders: false });
  }
  return sent;
}

async function createCase(request, env, user, acc) {
  const body = await request.json().catch(() => ({}));
  const student = await env.DB.prepare("SELECT id, student_code, full_name, grade_level, classroom FROM students WHERE id = ?").bind(Number(body.student_id) || 0).first();
  if (!student) return jsonResponse({ error: "ไม่พบนักเรียน" }, 404);
  if (!canEditRoom(acc, student.grade_level, student.classroom)) return jsonResponse({ error: "เปิดเคสได้เฉพาะครูประจำชั้นของนักเรียน ผู้บริหาร และผู้ดูแลระบบ" }, 403);
  const { fields, error } = caseFields(body);
  if (error) return jsonResponse({ error }, 400);
  if (fields.status === "completed") return jsonResponse({ error: NEED_CAUSE }, 400);
  const dup = await env.DB.prepare(`SELECT id FROM student_tracking_cases WHERE student_id = ? AND deleted_at IS NULL AND status IN (${OPEN.map(() => "?").join(",")}) LIMIT 1`).bind(student.id, ...OPEN).first();
  if (dup && OPEN.includes(fields.status)) return jsonResponse({ error: "นักเรียนคนนี้มีเคสที่ยังติดตามอยู่แล้ว", case_id: dup.id }, 409);
  const r = await env.DB.prepare(`INSERT INTO student_tracking_cases (student_id, grade_level, classroom, reason, absent_since, status, contact_name, contact_relation, contact_phone, notes, created_by, updated_by)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`).bind(student.id, student.grade_level, student.classroom, fields.reason, fields.absent_since, fields.status,
    fields.contact_name, fields.contact_relation, fields.contact_phone, fields.notes, user.id, user.id).run();
  const id = Number(r.meta.last_row_id);
  await audit(env, user, "create", id, { student_id: student.id, reason: fields.reason, status: fields.status });
  await notify(env, { id, grade_level: student.grade_level, classroom: student.classroom }, "create", `เปิดเคสติดตามนักเรียน ${roomLabel(student)} · ${fields.reason}`, user.id);
  return jsonResponse({ ok: true, id }, 201);
}

async function updateCase(request, env, user, row) {
  const body = await request.json().catch(() => ({}));
  const { fields, error } = caseFields(body, { partial: true });
  if (error) return jsonResponse({ error }, 400);
  const keys = Object.keys(fields);
  if (!keys.length) return jsonResponse({ error: "ไม่มีข้อมูลที่แก้ไข" }, 400);
  if (fields.status === "completed" && row.status !== "completed" && !row.found_cause) return jsonResponse({ error: NEED_CAUSE }, 400);
  if (fields.status && OPEN.includes(fields.status) && !OPEN.includes(row.status)) {
    const dup = await env.DB.prepare(`SELECT id FROM student_tracking_cases WHERE student_id = ? AND id <> ? AND deleted_at IS NULL AND status IN (${OPEN.map(() => "?").join(",")}) LIMIT 1`).bind(row.student_id, row.id, ...OPEN).first();
    if (dup) return jsonResponse({ error: "นักเรียนคนนี้มีเคสอื่นที่ยังติดตามอยู่", case_id: dup.id }, 409);
  }
  await env.DB.prepare(`UPDATE student_tracking_cases SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_by = ?, updated_at = datetime('now') WHERE id = ?`)
    .bind(...keys.map((k) => fields[k]), user.id, row.id).run();
  await audit(env, user, "update", row.id, { fields: keys, status: fields.status });
  if (fields.status && fields.status !== row.status) await notify(env, row, "status", `นักเรียน ${roomLabel(row)} · สถานะ: ${TRACKING_STATUSES[fields.status]}`, user.id);
  return jsonResponse({ ok: true });
}

// ---------- Google Drive ----------
const safeName = (s) => String(s || "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "ไฟล์";
const q = (v) => String(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
async function folderIn(env, drive, token, parentId, name) {
  const key = `${parentId}/${name}`;
  const saved = await env.DB.prepare("SELECT folder_id FROM student_tracking_folders WHERE key = ?").bind(key).first();
  if (saved) return saved.folder_id;
  const query = encodeURIComponent(`'${q(parentId)}' in parents and name = '${q(name)}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  const found = await (await drive.request(token, `/files?q=${query}&pageSize=1&fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true`)).json();
  let id = found.files?.[0]?.id;
  if (!id) id = (await (await drive.request(token, "/files?fields=id&supportsAllDrives=true", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder", parents: [parentId] }),
  })).json()).id;
  if (!id) throw new Error("สร้างโฟลเดอร์ใน Google Drive ไม่สำเร็จ");
  await env.DB.prepare("INSERT OR REPLACE INTO student_tracking_folders (key, folder_id) VALUES (?, ?)").bind(key, id).run();
  return id;
}
async function studentFolder(env, drive, token, row) {
  const root = String(env.STUDENT_TRACKING_PARENT_ID || env.GOOGLE_DRIVE_FOLDER_ID || "").trim();
  if (!root) throw new Error("ยังไม่ได้ตั้งค่าโฟลเดอร์ Google Drive ของระบบ (GOOGLE_DRIVE_FOLDER_ID)");
  let id = await folderIn(env, drive, token, root, FOLDER_NAME);
  id = await folderIn(env, drive, token, id, safeName(`${row.grade_level || row.student_grade || "ไม่ระบุชั้น"}${(row.classroom || row.student_room) ? `-${row.classroom || row.student_room}` : ""}`));
  return folderIn(env, drive, token, id, safeName(`${row.student_code || ""} ${row.full_name || ""}`));
}
export function checkFile(file) {
  if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function" || !file.size) return { error: "ไฟล์ว่างหรือไม่สมบูรณ์" };
  if (file.size > FILE_MAX) return { error: `ไฟล์ "${file.name}" ใหญ่เกิน 20 MB` };
  const ext = (/\.([a-z0-9]{1,5})$/i.exec(String(file.name || ""))?.[1] || "").toLowerCase();
  const mime = FILE_TYPES[ext];
  if (!mime) return { error: `ไม่รองรับไฟล์ "${file.name}" (รับภาพ PDF Word Excel PowerPoint วิดีโอ เสียง)` };
  return { ext, mime };
}
async function uploadFile(drive, token, folderId, name, mimeType, bytes) {
  const boundary = `st_${crypto.randomUUID()}`;
  const body = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name, mimeType, parents: [folderId] })}\r\n`,
    `--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`, bytes, `\r\n--${boundary}--`,
  ]);
  const res = await (await drive.request(token, "/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,name,size", {
    method: "POST", headers: { "Content-Type": `multipart/related; boundary=${boundary}` }, body,
  })).json();
  if (!res?.id) throw new Error("อัปโหลดไฟล์ไป Google Drive ไม่สำเร็จ");
  return res;
}
const trashFile = (drive, token, id) => drive.request(token, `/files/${encodeURIComponent(id)}?supportsAllDrives=true`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trashed: true }) });

function pickFiles(form) {
  const files = (form?.getAll("files") || []).filter((f) => f && typeof f !== "string" && f.size);
  if (files.length > MAX_FILES) return { error: `แนบได้ครั้งละไม่เกิน ${MAX_FILES} ไฟล์` };
  const checked = [];
  for (const f of files) { const c = checkFile(f); if (c.error) return { error: c.error }; checked.push({ file: f, ...c }); }
  return { files: checked };
}
async function saveFiles(env, drive, user, row, files, logId = null) {
  if (!files.length) return [];
  const driveError = drive.ready(env);
  if (driveError) throw Object.assign(new Error(driveError), { status: 503 });
  const token = await drive.token(env);
  const folder = await studentFolder(env, drive, token, row);
  const ids = [];
  for (const f of files) {
    const base = safeName(String(f.file.name).replace(/\.[^.]+$/, ""));
    const name = `${base}.${f.ext}`;
    const up = await uploadFile(drive, token, folder, name, f.mime, new Uint8Array(await f.file.arrayBuffer()));
    const r = await env.DB.prepare("INSERT INTO student_tracking_files (case_id, log_id, drive_file_id, file_name, mime_type, file_size, created_by) VALUES (?,?,?,?,?,?,?)")
      .bind(row.id, logId, up.id, name, f.mime, f.file.size, user.id).run();
    ids.push(Number(r.meta.last_row_id));
  }
  return ids;
}

async function caseDetail(env, acc, row) {
  const [{ results: logs }, { results: files }] = await Promise.all([
    env.DB.prepare(`SELECT l.*, u.full_name AS created_by_name FROM student_tracking_logs l LEFT JOIN users u ON u.id = l.created_by WHERE l.case_id = ? AND l.deleted_at IS NULL ORDER BY l.log_date DESC, l.id DESC`).bind(row.id).all(),
    env.DB.prepare(`SELECT f.id, f.log_id, f.file_name, f.mime_type, f.file_size, f.created_at, u.full_name AS created_by_name FROM student_tracking_files f LEFT JOIN users u ON u.id = f.created_by WHERE f.case_id = ? AND f.deleted_at IS NULL ORDER BY f.id`).bind(row.id).all(),
  ]);
  return { case: caseOut(acc, row), logs, files };
}

async function addLog(request, env, user, drive, row) {
  const form = await request.formData().catch(() => null);
  if (!form) return jsonResponse({ error: "ข้อมูลไม่ถูกต้อง" }, 400);
  const date = parseDate(form.get("log_date")) || null;
  if (!date) return jsonResponse({ error: "กรุณาระบุวันที่ติดตาม" }, 400);
  if (date > bangkokToday()) return jsonResponse({ error: "วันที่ติดตามต้องไม่เกินวันนี้" }, 400);
  const method = clean(form.get("method"), 100);
  if (!method) return jsonResponse({ error: "กรุณาระบุวิธีติดตาม" }, 400);
  // รู้สาเหตุแล้ว = เสร็จสิ้นอัตโนมัติ เว้นแต่เลือกผลสุดท้ายอื่นไว้ (กลับมาเรียน/ย้าย/ออกกลางคัน/ปิดเคส)
  const cause = clean(form.get("found_cause"), 500);
  let status = String(form.get("status") || "");
  if (!TRACKING_STATUSES[status]) status = row.status;
  if (cause && OPEN.includes(status)) status = "completed";
  if (status === "completed" && row.status !== "completed" && !cause && !row.found_cause) return jsonResponse({ error: "กรุณาระบุสาเหตุที่พบ" }, 400);
  const changed = status !== row.status;
  const picked = pickFiles(form);
  if (picked.error) return jsonResponse({ error: picked.error }, 400);
  if (picked.files.length) { const e = drive.ready(env); if (e) return jsonResponse({ error: e }, 503); }
  const r = await env.DB.prepare("INSERT INTO student_tracking_logs (case_id, log_date, method, result, found_cause, created_by) VALUES (?,?,?,?,?,?)")
    .bind(row.id, date, method, cleanLong(form.get("result")), cause, user.id).run();
  const logId = Number(r.meta.last_row_id);
  if (changed) await env.DB.prepare("UPDATE student_tracking_cases SET status = ?, updated_by = ?, updated_at = datetime('now') WHERE id = ?").bind(status, user.id, row.id).run();
  else await env.DB.prepare("UPDATE student_tracking_cases SET updated_by = ?, updated_at = datetime('now') WHERE id = ?").bind(user.id, row.id).run();
  await audit(env, user, "log_create", row.id, { log_id: logId, method, date, status: changed ? status : undefined });
  await notify(env, row, "log", `บันทึกการติดตามนักเรียน ${roomLabel(row)} · ${method}${changed ? ` · สถานะ: ${TRACKING_STATUSES[status]}` : ""}`, user.id);
  try { await saveFiles(env, drive, user, row, picked.files, logId); }
  catch (e) { await audit(env, user, "file_error", row.id, { error: e.message }); return jsonResponse({ ok: true, id: logId, warning: `บันทึกการติดตามแล้ว แต่อัปโหลดไฟล์ไม่สำเร็จ: ${e.message}` }, 201); }
  return jsonResponse({ ok: true, id: logId }, 201);
}

async function updateLog(request, env, user, row, logId) {
  const log = await env.DB.prepare("SELECT * FROM student_tracking_logs WHERE id = ? AND case_id = ? AND deleted_at IS NULL").bind(logId, row.id).first();
  if (!log) return jsonResponse({ error: "ไม่พบบันทึกการติดตาม" }, 404);
  const body = await request.json().catch(() => ({}));
  const date = "log_date" in body ? parseDate(body.log_date) : log.log_date;
  if (!date) return jsonResponse({ error: "วันที่ติดตามไม่ถูกต้อง" }, 400);
  if (date > bangkokToday()) return jsonResponse({ error: "วันที่ติดตามต้องไม่เกินวันนี้" }, 400);
  const method = "method" in body ? clean(body.method, 100) : log.method;
  if (!method) return jsonResponse({ error: "กรุณาระบุวิธีติดตาม" }, 400);
  const result = "result" in body ? cleanLong(body.result) : log.result;
  await env.DB.prepare("UPDATE student_tracking_logs SET log_date = ?, method = ?, result = ?, updated_at = datetime('now') WHERE id = ?").bind(date, method, result, logId).run();
  await audit(env, user, "log_update", row.id, { log_id: logId });
  return jsonResponse({ ok: true });
}

async function trashAll(env, drive, rows) {
  if (!rows.length || drive.ready(env)) return;
  const token = await drive.token(env);
  for (const f of rows) await trashFile(drive, token, f.drive_file_id).catch(() => {});
}
// ลบ = soft delete พร้อมเหตุผล (ไฟล์ใน Drive เก็บไว้ตามเดิม กู้คืนได้จากฐาน)
async function deleteReason(request) {
  const body = await request.json().catch(() => ({}));
  return clean(body.reason, 300);
}
async function deleteLog(request, env, user, row, logId) {
  const log = await env.DB.prepare("SELECT id FROM student_tracking_logs WHERE id = ? AND case_id = ? AND deleted_at IS NULL").bind(logId, row.id).first();
  if (!log) return jsonResponse({ error: "ไม่พบบันทึกการติดตาม" }, 404);
  const reason = await deleteReason(request);
  if (!reason) return jsonResponse({ error: "กรุณาระบุเหตุผลที่ลบ" }, 400);
  await env.DB.batch([
    env.DB.prepare("UPDATE student_tracking_files SET deleted_at = datetime('now'), deleted_by = ?, delete_reason = ? WHERE log_id = ? AND deleted_at IS NULL").bind(user.id, reason, logId),
    env.DB.prepare("UPDATE student_tracking_logs SET deleted_at = datetime('now'), deleted_by = ?, delete_reason = ? WHERE id = ?").bind(user.id, reason, logId),
  ]);
  await audit(env, user, "log_delete", row.id, { log_id: logId, reason });
  return jsonResponse({ ok: true });
}
async function deleteCase(request, env, user, row) {
  const reason = await deleteReason(request);
  if (!reason) return jsonResponse({ error: "กรุณาระบุเหตุผลที่ลบ" }, 400);
  await env.DB.prepare("UPDATE student_tracking_cases SET deleted_at = datetime('now'), deleted_by = ?, delete_reason = ?, updated_by = ?, updated_at = datetime('now') WHERE id = ?").bind(user.id, reason, user.id, row.id).run();
  await audit(env, user, "delete", row.id, { student_id: row.student_id, reason });
  return jsonResponse({ ok: true });
}

async function fileRow(env, fid) {
  return env.DB.prepare("SELECT f.*, c.grade_level, c.classroom, s.grade_level AS student_grade, s.classroom AS student_room FROM student_tracking_files f JOIN student_tracking_cases c ON c.id = f.case_id JOIN students s ON s.id = c.student_id WHERE f.id = ? AND f.deleted_at IS NULL AND c.deleted_at IS NULL").bind(fid).first();
}
async function serveFile(env, drive, row, url) {
  const driveError = drive.ready(env);
  if (driveError) return jsonResponse({ error: driveError }, 503);
  const res = await drive.request(await drive.token(env), `/files/${encodeURIComponent(row.drive_file_id)}?alt=media&supportsAllDrives=true`);
  if (!res.ok) return jsonResponse({ error: "ไม่พบไฟล์ใน Google Drive" }, 502);
  const inline = !url.searchParams.has("download") && /^(image|video|audio)\/|^application\/pdf$/.test(row.mime_type || "");
  return new Response(res.body, { headers: {
    "Content-Type": row.mime_type || "application/octet-stream",
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(row.file_name || "file")}`,
    "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff",
  } });
}

export async function handleStudentTrackingRoute(request, env, pathname, method, drive) {
  if (!pathname.startsWith("/api/student-tracking")) return null;
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const acc = await access(env, user);
  if (pathname === "/api/student-tracking/permissions" && method === "GET") return jsonResponse({ view: acc.view, create: acc.view && (acc.all || acc.rooms.size > 0) });
  if (!acc.view) return jsonResponse({ error: "บัญชีผู้ชมภายนอกดูข้อมูลส่วนนี้ไม่ได้" }, 403);
  await ensureTrackingSchema(env);
  const sub = pathname.replace(/^\/api\/student-tracking\/?/, "");
  const canCreate = acc.all || acc.rooms.size > 0;
  if (!sub && method === "GET") {
    return jsonResponse({ cases: await listCases(env, acc), can_create: canCreate, statuses: TRACKING_STATUSES, reasons: TRACKING_REASONS, methods: TRACKING_METHODS, today: bangkokToday(), max_files: MAX_FILES },
      200, { "Cache-Control": "private, no-store" });
  }
  if (sub === "students" && method === "GET") {
    if (!canCreate) return jsonResponse({ error: "เปิดเคสได้เฉพาะครูประจำชั้น ผู้บริหาร และผู้ดูแลระบบ" }, 403);
    return jsonResponse({ students: await candidates(env, acc) }, 200, { "Cache-Control": "private, no-store" });
  }
  if (!sub && method === "POST") {
    if (!canCreate) return jsonResponse({ error: "เปิดเคสได้เฉพาะครูประจำชั้น ผู้บริหาร และผู้ดูแลระบบ" }, 403);
    return createCase(request, env, user, acc);
  }
  const file = sub.match(/^files\/(\d+)$/);
  if (file) {
    const row = await fileRow(env, Number(file[1]));
    if (!row) return jsonResponse({ error: "ไม่พบไฟล์" }, 404);
    if (method === "GET") {
      try { return await serveFile(env, drive, row, new URL(request.url)); } catch (e) { return jsonResponse({ error: `เปิดไฟล์จาก Google Drive ไม่สำเร็จ: ${String(e.message).slice(0, 150)}` }, 502); }
    }
    if (method === "DELETE") {
      if (!(canEditRoom(acc, row.student_grade, row.student_room) || canEditRoom(acc, row.grade_level, row.classroom))) return jsonResponse({ error: "แก้ไขได้เฉพาะครูประจำชั้น ผู้บริหาร และผู้ดูแลระบบ" }, 403);
      // ไฟล์: ทำเครื่องหมายลบในฐาน + ย้ายลงถังขยะ Drive (กู้คืนได้ 30 วัน)
      await env.DB.prepare("UPDATE student_tracking_files SET deleted_at = datetime('now'), deleted_by = ? WHERE id = ?").bind(user.id, row.id).run();
      await trashAll(env, drive, [row]);
      await audit(env, user, "file_delete", row.case_id, { file_id: row.id });
      return jsonResponse({ ok: true });
    }
    return jsonResponse({ error: "ไม่รองรับคำขอนี้" }, 405);
  }
  const m = sub.match(/^(\d+)(?:\/(logs|files)(?:\/(\d+))?)?$/);
  if (!m) return jsonResponse({ error: "ไม่พบเส้นทาง" }, 404);
  const row = await caseRow(env, Number(m[1]));
  if (!row) return jsonResponse({ error: "ไม่พบเคสติดตาม" }, 404);
  if (!m[2] && method === "GET") return jsonResponse(await caseDetail(env, acc, row), 200, { "Cache-Control": "private, no-store" });
  if (!caseOut(acc, row).can_edit) return jsonResponse({ error: "แก้ไขได้เฉพาะครูประจำชั้นของนักเรียน ผู้บริหาร และผู้ดูแลระบบ" }, 403);
  if (!m[2] && method === "PATCH") return updateCase(request, env, user, row);
  if (!m[2] && method === "DELETE") return deleteCase(request, env, user, row);
  if (m[2] === "logs" && !m[3] && method === "POST") return addLog(request, env, user, drive, row);
  if (m[2] === "logs" && m[3] && method === "PATCH") return updateLog(request, env, user, row, Number(m[3]));
  if (m[2] === "logs" && m[3] && method === "DELETE") return deleteLog(request, env, user, row, Number(m[3]));
  if (m[2] === "files" && !m[3] && method === "POST") {
    const form = await request.formData().catch(() => null);
    const picked = pickFiles(form);
    if (picked.error) return jsonResponse({ error: picked.error }, 400);
    if (!picked.files.length) return jsonResponse({ error: "กรุณาเลือกไฟล์" }, 400);
    const logId = Number(form.get("log_id")) || null;
    if (logId && !(await env.DB.prepare("SELECT 1 FROM student_tracking_logs WHERE id = ? AND case_id = ? AND deleted_at IS NULL").bind(logId, row.id).first())) return jsonResponse({ error: "ไม่พบบันทึกการติดตาม" }, 404);
    try {
      const ids = await saveFiles(env, drive, user, row, picked.files, logId);
      await audit(env, user, "file_add", row.id, { files: ids.length });
      return jsonResponse({ ok: true, ids }, 201);
    } catch (e) { return jsonResponse({ error: e.message }, e.status || 502); }
  }
  return jsonResponse({ error: "ไม่รองรับคำขอนี้" }, 405);
}
