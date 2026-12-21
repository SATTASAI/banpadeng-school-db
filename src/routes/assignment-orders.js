// คำสั่งมอบหมายปฏิบัติงาน (ระบบสนับสนุน) — ครูสร้างคำสั่งแต่งตั้งตามแบบฟอร์มคำสั่งของโรงเรียน
// เนื้อหา: หัวคำสั่ง เรื่อง ย่อหน้าเหตุผล/วัตถุประสงค์ หัวข้องาน (คณะกรรมการ…) → กลุ่มย่อย (เช่น ฐานที่ ๑) → รายชื่อ + ตำแหน่ง + หน้าที่ในคณะ
// ขั้นตอน (ผู้ใช้กำหนด 19 ธ.ค. 2569): ร่าง → ส่ง = ประกาศทันที (status 'acknowledged' = "ประกาศแล้ว") แจ้งทุกคนที่มีชื่อ (กระดิ่ง + มือถือ)
//   ไม่ต้องรอ ผอ. รับทราบแล้ว · ส่งต้องมีเลขที่คำสั่ง + วันที่ประกาศ + ฝ่าย + โครงการ
//   แก้แล้วส่งใหม่ = แจ้ง "แก้ไข" เฉพาะคนที่ถูกเพิ่ม/ย้ายงาน/เปลี่ยนหน้าที่ในคณะ/นำชื่อออก (เทียบกับรายชื่อที่แจ้งครั้งก่อน notified_snapshot)
// คำสั่งเก่าที่ค้างสถานะ pending_deputy/pending_director ยังให้ ผอ. รับทราบได้
// สิทธิ์: ครู/บุคลากรทุกคนสร้างได้ · เห็นเฉพาะคำสั่งที่ตนสร้าง (+ แอดมิน, รอง ผอ./ผอ. ขณะรอตนรับทราบ) · แก้ไข/ยกเลิกได้เฉพาะผู้สร้างและแอดมิน (isAdmin)
// แก้หลังส่งแล้ว = เริ่มรับทราบใหม่จาก รอง ผอ. · ลบ (ซ่อน) ได้เฉพาะแอดมิน (superadmin + admin ตาม isAdmin)
// คลังคำสั่ง (ผู้ใช้กำหนด 19 ธ.ค. 2569): ส่งต้องเลือกฝ่าย + โครงการของฝ่ายนั้น · คำสั่งที่ ผอ. รับทราบแล้วเก็บไว้ใต้โครงการในหน้าฝ่าย
//   แยกปีการศึกษาตามวันที่ประกาศ · ดูได้ = ผู้เข้าหน้าฝ่ายได้ (canAccessDepartment) + ผู้รับผิดชอบโครงการ + แอดมิน
// คำสั่งของฉัน: ผู้มีชื่อในคำสั่งดูคำสั่งที่ ผอ. รับทราบแล้วได้ (หน้าบัญชีของฉัน + ไอคอน portal)
// หมวดหมู่คำสั่ง (ผู้ใช้กำหนด 19 ธ.ค. 2569): รายการหมวดคงที่ แอดมินจัดการ (เพิ่ม/เปลี่ยนชื่อ/เรียง/ซ่อน) · ผู้สร้างเลือกได้ (ไม่บังคับ)
//   กรองตามหมวดได้ที่รายการของผู้สร้าง คำสั่งของฉัน และคลังคำสั่งในหน้าฝ่าย · ทำสำเนาคำสั่ง (duplicate) ทำในหน้าเว็บ ล้างเลขที่/วันที่/โครงการ
// จุดแดง: คำสั่งที่ได้รับมอบหมาย/แก้ไขงานของตน (แจ้งเตือน assigned/edited) ที่ยังไม่ได้เปิดดู — หายเมื่อเปิดดูคำสั่งนั้น (assignment_order_seen)
//   แสดงที่เมนูแดชบอร์ด (/api/pending-work key 'orders') + ไอคอน "คำสั่งของฉัน" บน portal
// เมนู "รับทราบคำสั่ง" (ฝ่ายบริหาร, ผู้ใช้กำหนด 19 ธ.ค. 2569): ผอ. + รอง ผอ. + แอดมิน ดูคำสั่งที่ประกาศแล้วทั้งหมด และกดรับทราบได้
//   (เพื่อทราบเท่านั้น ไม่ขวางการประกาศ · assignment_order_exec_acks) · คำสั่งที่ตนสร้างเองไม่ต้องรับทราบ · จุดแดงคำสั่งที่ยังไม่รับทราบ (pending-work 'orders-exec')
// รอง ผอ.ฝ่าย = ตั้งค่าผู้อนุมัติ (budget_role_assignments role_key='deputy_director') ณ เวลาที่รับทราบ · ผอ. = บุคลากรตำแหน่งผู้อำนวยการ (executives)
import { getCurrentUser, isAdmin, jsonResponse } from "../lib/auth.js";
import { executives, isDirector } from "../lib/leave-data.js";
import { canAccessDepartment } from "../lib/department-access.js";

const headers = { "Cache-Control": "private, no-store" };
const json = (data, status = 200) => jsonResponse(data, status, headers);
const fail = (error, status = 400) => json({ error }, status);
const text = (v, max = 500) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+$/g, "").replace(/^\s+/, "").slice(0, max) : "");
const validDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || "") && !Number.isNaN(Date.parse(v + "T00:00:00Z"));
const thaiToday = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

export const ORDER_DEPARTMENTS = { academic: "ฝ่ายวิชาการ", early_childhood: "ฝ่ายปฐมวัย", budget: "ฝ่ายงบประมาณ", personnel: "ฝ่ายบุคคล", general: "ฝ่ายบริหารทั่วไป" };
export const ORDER_STATUS = { draft: "ร่าง", pending_deputy: "รอ รอง ผอ. รับทราบ", pending_director: "รอ ผอ. รับทราบ", acknowledged: "ประกาศแล้ว", cancelled: "ยกเลิก" };
export const ROLE_CHOICES = ["ประธานกรรมการ", "ประธาน/กรรมการ", "รองประธานกรรมการ", "กรรมการ", "กรรมการ/เลขานุการ", "กรรมการ/ผู้ช่วยเลขานุการ", "ที่ปรึกษา"];
const LIMITS = { sections: 80, groups: 40, members: 300, total: 4000 };

const ready = new WeakSet();
export async function ensureAssignmentOrders(env) {
  if (ready.has(env.DB)) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS assignment_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL, department TEXT NOT NULL,
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending_deputy','pending_director','acknowledged','cancelled')),
      created_by INTEGER NOT NULL REFERENCES users(id),
      submitted_at TEXT,
      deputy_by INTEGER REFERENCES users(id), deputy_at TEXT,
      director_by INTEGER REFERENCES users(id), director_at TEXT,
      cancelled_by INTEGER REFERENCES users(id), cancelled_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_assignment_orders_status ON assignment_orders(status, updated_at)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS assignment_order_members (
      order_id INTEGER NOT NULL REFERENCES assignment_orders(id) ON DELETE CASCADE,
      personnel_id INTEGER NOT NULL, sections TEXT,
      PRIMARY KEY (order_id, personnel_id))`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_assignment_order_members_person ON assignment_order_members(personnel_id)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS assignment_order_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES assignment_orders(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL, kind TEXT NOT NULL, message TEXT NOT NULL, actor_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), read_at TEXT)`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_assignment_order_notifications_user ON assignment_order_notifications(user_id, created_at)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS assignment_order_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, sort_order INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    // หมวดเริ่มต้น (ใส่ครั้งเดียวเมื่อยังไม่มีหมวดเลย · ซ่อนหมวด = active 0 ไม่ลบแถว ตารางจึงไม่ว่างอีก)
    env.DB.prepare(`INSERT INTO assignment_order_categories (name, sort_order)
      SELECT name, so FROM (SELECT 'กิจกรรม/โครงการ' AS name, 1 AS so UNION ALL SELECT 'คณะกรรมการ', 2 UNION ALL SELECT 'เวร', 3 UNION ALL SELECT 'วิชาการ', 4 UNION ALL SELECT 'อื่น ๆ', 5)
      WHERE NOT EXISTS (SELECT 1 FROM assignment_order_categories)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS assignment_order_exec_acks (
      order_id INTEGER NOT NULL REFERENCES assignment_orders(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL, acked_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (order_id, user_id))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS assignment_order_seen (
      order_id INTEGER NOT NULL REFERENCES assignment_orders(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL, seen_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (order_id, user_id))`),
  ]);
  // ลบคำสั่ง = ซ่อนจากทุกคน (soft delete) เก็บแถวไว้เป็นประวัติ
  for (const col of ["deleted_by INTEGER REFERENCES users(id)", "deleted_at TEXT", "project_id INTEGER", "notified_snapshot TEXT", "category_id INTEGER"]) {
    try { await env.DB.prepare(`ALTER TABLE assignment_orders ADD COLUMN ${col}`).run(); }
    catch (e) { if (!String(e?.message || e).toLowerCase().includes("duplicate column")) throw e; }
  }
  ready.add(env.DB);
}

// ---------- บุคลากร: ชื่อ ตำแหน่งตามแบบคำสั่ง และลำดับขั้น ----------
const digitsTh = (v) => String(v ?? "").replace(/\d/g, (d) => "๐๑๒๓๔๕๖๗๘๙"[d]);
const compact = (v) => String(v || "").replace(/\s+/g, "");
// ตำแหน่งในช่องกลางของคำสั่ง (รูปแบบตามคำสั่งของโรงเรียน 2569): ผอ./รอง ผอ. เต็มชื่อโรงเรียน · ข้าราชการครูตามวิทยฐานะ "ครู คศ.๑–๕"
// ตำแหน่งที่ขึ้นต้นด้วย "ครู" แต่ไม่ใช่ข้าราชการครู (ครูผู้ช่วย ครูอัตราจ้าง ครูพิเศษสอน ครูพี่เลี้ยง ครูธุรการ) และอื่น ๆ ตามตำแหน่งในทะเบียน
export function orderPosition(p) {
  const pos = compact(p.position), all = compact(`${p.position || ""} ${p.academic_rank || ""}`);
  if (/รองผู้อำนวยการ|รองผอ/.test(pos)) return "รองผู้อำนวยการโรงเรียนบ้านป่าเด็ง";
  if (/ผู้อำนวยการ/.test(pos)) return "ผู้อำนวยการโรงเรียนบ้านป่าเด็ง";
  if (/พิเศษสอน/.test(all)) return "ครูพิเศษสอน";
  if (/อัตราจ้าง/.test(all)) return /ครู/.test(all) || p.personnel_type === "contractor" ? "ครูอัตราจ้าง" : String(p.position || "").trim();
  if (/ครูผู้ช่วย/.test(all)) return "ครูผู้ช่วย";
  // ข้าราชการครู: ตำแหน่ง "ครู" (วิทยฐานะอยู่ใน academic_rank) หรือ "ครู" + วิทยฐานะ/คศ. ในช่องตำแหน่ง
  const civil = pos === "ครู" || /^ครู(คศ|ค\.ศ|ชำนาญการ|เชี่ยวชาญ)/.test(pos) || (!pos && p.personnel_type === "teacher");
  if (!civil) return String(p.position || "").trim();
  const ks = all.replace(/ค\.ศ/g, "คศ").match(/คศ\.?([0-9๐-๙])/);
  if (ks) return "ครู คศ." + digitsTh(ks[1]);
  if (/เชี่ยวชาญพิเศษ/.test(all)) return "ครู คศ.๕";
  if (/เชี่ยวชาญ/.test(all)) return "ครู คศ.๔";
  if (/ชำนาญการพิเศษ/.test(all)) return "ครู คศ.๓";
  if (/ชำนาญการ/.test(all)) return "ครู คศ.๒";
  return "ครู คศ.๑";
}

// ชื่อตามแบบคำสั่ง: คำนำหน้าติดชื่อ ("นาง สาว" ในทะเบียนบางแถวมีช่องว่าง) · ช่องว่างซ้ำเหลือช่องเดียว
export const orderName = (v) => String(v || "").replace(/\s+/g, " ").trim()
  .replace(/^(นางสาว|นาย|นาง|ว่าที่\s?ร\.\s?ต\.\s?(?:หญิง)?|ว่าที่ร้อยตรี(?:หญิง)?|ดร\.|เด็กชาย|เด็กหญิง)\s+/, (m, p) => p.replace(/\s+/g, ""));
async function personnelList(env) {
  const { results } = await env.DB.prepare(`SELECT p.id, p.prefix, p.full_name, p.position, p.academic_rank, p.personnel_type,
      COALESCE((SELECT a.user_id FROM personnel_accounts a WHERE a.personnel_id = p.id LIMIT 1), p.user_id) AS user_id
    FROM personnel_records p WHERE p.status = 'active' AND COALESCE(p.employment_status, 'working') = 'working'
    ORDER BY p.full_name LIMIT 1000`).all().catch(() => ({ results: [] }));
  return results.map((p) => {
    const raw = String(p.full_name || "").trim(), prefix = String(p.prefix || "").trim();
    // เติมคำนำหน้าเฉพาะเมื่อชื่อในทะเบียนยังไม่มีคำนำหน้า (บางแถว prefix "ว่าที่ร.ต." แต่ชื่อขึ้นต้น "ว่าที่ร้อยตรี" อยู่แล้ว)
    const hasTitle = /^(นาย|นาง|ว่าที่|ดร\.|เด็กชาย|เด็กหญิง|พระ|ร\.ต\.|จ\.ส\.)/.test(raw);
    const name = orderName(prefix && !hasTitle && !raw.startsWith(prefix) ? prefix + raw : raw);
    return { id: Number(p.id), name, position: p.position || "", academic_rank: p.academic_rank || "",
      personnel_type: p.personnel_type || "", order_position: orderPosition(p), user_id: p.user_id ? Number(p.user_id) : null };
  });
}

async function deputyOf(env, department) {
  const row = await env.DB.prepare(`SELECT a.user_id, u.full_name FROM budget_role_assignments a JOIN users u ON u.id = a.user_id
    WHERE a.role_key = 'deputy_director' AND a.department = ? AND u.status = 'active' AND u.deleted_at IS NULL`).bind(department).first().catch(() => null);
  return row ? { user_id: Number(row.user_id), name: row.full_name } : null;
}
async function deputies(env) {
  const { results } = await env.DB.prepare(`SELECT a.department, a.user_id, u.full_name FROM budget_role_assignments a JOIN users u ON u.id = a.user_id
    WHERE a.role_key = 'deputy_director' AND u.status = 'active' AND u.deleted_at IS NULL`).all().catch(() => ({ results: [] }));
  return Object.fromEntries(results.map((r) => [r.department, { user_id: Number(r.user_id), name: r.full_name }]));
}
async function directorInfo(env) {
  const people = (await executives(env).catch(() => [])).filter(isDirector);
  const one = people[0];
  return one ? { user_ids: one.user_ids.map(Number), name: String(one.full_name || "").trim(), position: "ผู้อำนวยการโรงเรียนบ้านป่าเด็ง" } : { user_ids: [], name: "", position: "ผู้อำนวยการโรงเรียนบ้านป่าเด็ง" };
}

// ---------- ตรวจและทำความสะอาดเนื้อหาคำสั่ง ----------
export function normalizeContent(body, personnelById) {
  const sections = Array.isArray(body.sections) ? body.sections.slice(0, LIMITS.sections) : [];
  let total = 0;
  const content = {
    heading: text(body.heading, 200) || "คำสั่งแต่งตั้งโรงเรียนบ้านป่าเด็ง",
    number: text(body.number, 60),
    title: text(body.title, 300),
    department: text(body.department, 30),
    project_id: Number.isInteger(Number(body.project_id)) && Number(body.project_id) > 0 ? Number(body.project_id) : null,
    category_id: Number.isInteger(Number(body.category_id)) && Number(body.category_id) > 0 ? Number(body.category_id) : null,
    preamble: text(body.preamble, 4000),
    purpose: text(body.purpose, 3000),
    closing: text(body.closing, 3000),
    effective: text(body.effective, 300),
    announce_label: text(body.announce_label, 60) || "ประกาศ ณ วันที่",
    announce_date: validDate(body.announce_date) ? body.announce_date : "",
    signer_name: text(body.signer_name, 200),
    signer_position: text(body.signer_position, 200),
    sections: sections.map((s) => ({
      title: text(s?.title, 300),
      duty: text(s?.duty, 3000),
      groups: (Array.isArray(s?.groups) ? s.groups.slice(0, LIMITS.groups) : []).map((g) => ({
        title: text(g?.title, 300),
        members: (Array.isArray(g?.members) ? g.members.slice(0, LIMITS.members) : []).map((m) => {
          const id = Number(m?.personnel_id), person = Number.isInteger(id) ? personnelById.get(id) : null;
          return { personnel_id: person ? person.id : null, name: text(m?.name, 200) || person?.name || "", position: text(m?.position, 200), role: text(m?.role, 100) };
        }).filter((m) => m.name && ++total <= LIMITS.total),
      })),
    })),
  };
  if (total > LIMITS.total) throw Object.assign(new Error(`รายชื่อในคำสั่งเกิน ${LIMITS.total} รายการ`), { status: 400 });
  return content;
}
function validateForSubmit(c) {
  if (!c.title) return "กรุณากรอกชื่อเรื่องของคำสั่ง";
  if (!c.number) return "กรุณากรอกเลขที่คำสั่ง";
  if (!c.announce_date) return "กรุณาเลือกวันที่ประกาศ";
  if (!c.department) return "กรุณาเลือกฝ่ายของคำสั่ง";
  if (!ORDER_DEPARTMENTS[c.department]) return "ฝ่ายของคำสั่งไม่ถูกต้อง";
  if (!c.project_id) return "กรุณาเลือกโครงการของคำสั่ง";
  if (!c.sections.length) return "กรุณาเพิ่มหัวข้องานอย่างน้อย 1 หัวข้อ";
  const empty = c.sections.findIndex((s) => !s.title);
  if (empty >= 0) return `หัวข้องานที่ ${empty + 1} ยังไม่มีชื่อ`;
  const noMember = c.sections.findIndex((s) => !s.groups.some((g) => g.members.length));
  if (noMember >= 0) return `หัวข้องาน "${c.sections[noMember].title}" ยังไม่มีรายชื่อผู้รับผิดชอบ`;
  return null;
}
// ผู้ได้รับมอบหมาย (เฉพาะที่จับคู่บุคลากรได้) → personnel_id: [ชื่อหัวข้องาน]
function assignees(c) {
  const map = new Map();
  for (const s of c.sections) for (const g of s.groups) for (const m of g.members) if (m.personnel_id) {
    if (!map.has(m.personnel_id)) map.set(m.personnel_id, []);
    const label = s.title + (g.title ? ` (${g.title})` : "");
    if (!map.get(m.personnel_id).includes(label)) map.get(m.personnel_id).push(label);
  }
  return map;
}

// รายชื่อที่แจ้งแล้ว: personnel_id → ["หัวข้องาน (กลุ่ม)|หน้าที่ในคณะ", …] ใช้หาคนที่ต้องแจ้ง "แก้ไข" ตอนส่งซ้ำ
export function assignmentSnapshot(c) {
  const map = {};
  for (const s of c.sections || []) for (const g of s.groups || []) for (const m of g.members || []) if (m.personnel_id) {
    const key = (s.title + (g.title ? ` (${g.title})` : "")) + "|" + (m.role || "");
    (map[m.personnel_id] ||= []).includes(key) || map[m.personnel_id].push(key);
  }
  for (const k of Object.keys(map)) map[k].sort();
  return map;
}
// เทียบรายชื่อครั้งก่อนกับครั้งนี้ → { added, changed, removed } (personnel_id)
export function snapshotDiff(before, after) {
  const added = [], changed = [], removed = [];
  for (const [pid, list] of Object.entries(after)) {
    if (!before[pid]) added.push(Number(pid));
    else if (before[pid].join("\n") !== list.join("\n")) changed.push(Number(pid));
  }
  for (const pid of Object.keys(before)) if (!after[pid]) removed.push(Number(pid));
  return { added, changed, removed };
}

// ---------- สิทธิ์ ----------
const isStaff = (user) => !!user && !!user.role && user.role !== "viewer";
async function rights(env, user, row, ctx) {
  const deputy = row.department ? (ctx.deputies ? ctx.deputies[row.department] || null : await deputyOf(env, row.department)) : null;
  const director = ctx.director || await directorInfo(env);
  const own = Number(row.created_by) === Number(user.id), admin = isAdmin(user);
  const isDir = director.user_ids.includes(Number(user.id));
  const assigned = !!ctx.assigned?.has(Number(row.id));
  // เห็นเฉพาะคำสั่งที่ตนสร้าง (ผู้มีชื่อในคำสั่งเห็นเมื่อประกาศแล้ว หรือคำสั่งขั้นตอนเดิมที่รอ ผอ./รอง ผอ. รับทราบ · คลังฝ่าย/โครงการเห็นเมื่อรับทราบแล้ว) · แอดมินเห็นทั้งหมด (แก้ไข/ดูแลได้)
  // รอง ผอ.ฝ่าย / ผอ. เห็นเฉพาะคำสั่งที่รอตนรับทราบอยู่
  const waiting = row.status === "pending_director" || row.status === "pending_deputy";
  // หน้ารายการคำสั่ง (listOnly) ยังแสดงเฉพาะคำสั่งที่ตนสร้าง — ผู้มีชื่อดูได้ที่ "คำสั่งของฉัน"
  const view = own || admin || (waiting && isDir) || (!ctx.listOnly && ((row.status === "acknowledged" && (assigned || !!ctx.archive || !!ctx.exec)) || (waiting && assigned)));
  return {
    view,
    edit: (own || admin) && row.status !== "cancelled",
    cancel: (own || admin) && row.status !== "cancelled",
    remove: admin,
    acknowledge: waiting && isDir,
    deputy, assigned,
  };
}
// personnel_id → user_id (บัญชีที่ผูกกับบุคลากร)
async function personnelUsers(env, ids) {
  const list = [...new Set(ids.map(Number).filter(Boolean))], map = new Map();
  if (!list.length) return map;
  const { results } = await env.DB.prepare(`SELECT p.id, COALESCE((SELECT a.user_id FROM personnel_accounts a WHERE a.personnel_id = p.id LIMIT 1), p.user_id) AS user_id
    FROM personnel_records p WHERE p.id IN (${list.map(() => "?").join(",")})`).bind(...list).all();
  for (const r of results) if (r.user_id) map.set(Number(r.id), Number(r.user_id));
  return map;
}
async function myPersonnelIds(env, user) {
  const { results } = await env.DB.prepare(`SELECT personnel_id AS id FROM personnel_accounts WHERE user_id = ?
    UNION SELECT id FROM personnel_records WHERE user_id = ?`).bind(user.id, user.id).all().catch(() => ({ results: [] }));
  return results.map((r) => Number(r.id));
}
async function assignedOrderIds(env, user) {
  const ids = await myPersonnelIds(env, user);
  if (!ids.length) return new Set();
  const { results } = await env.DB.prepare(`SELECT DISTINCT order_id FROM assignment_order_members WHERE personnel_id IN (${ids.map(() => "?").join(",")})`).bind(...ids).all();
  return new Set(results.map((r) => Number(r.order_id)));
}

// ---------- แจ้งเตือน (กระดิ่ง + มือถือผ่าน feed กลาง) ----------
function notifyStatements(env, orderId, userIds, kind, message, actorId) {
  const ids = [...new Set(userIds.map(Number).filter((id) => id && id !== Number(actorId || 0)))];
  return ids.map((uid) => env.DB.prepare("INSERT INTO assignment_order_notifications (order_id, user_id, kind, message, actor_id) VALUES (?,?,?,?,?)").bind(orderId, uid, kind, message, actorId || null));
}
// superadmin ได้รับข้อความทุกขั้นตอน (ส่งคำสั่ง + ผอ. รับทราบ) — ผู้ใช้กำหนด 19 ธ.ค. 2569
async function superadminIds(env) {
  const { results } = await env.DB.prepare("SELECT id FROM users WHERE role = 'superadmin' AND status = 'active' AND deleted_at IS NULL LIMIT 20").all().catch(() => ({ results: [] }));
  return results.map((r) => Number(r.id));
}
async function activeUserIds(env, ids) {
  const list = [...new Set(ids.map(Number).filter(Boolean))];
  if (!list.length) return [];
  const { results } = await env.DB.prepare(`SELECT id FROM users WHERE id IN (${list.map(() => "?").join(",")}) AND status = 'active' AND deleted_at IS NULL
    AND role IS NOT NULL AND role NOT IN ('','viewer')`).bind(...list).all();
  return results.map((r) => Number(r.id));
}

// ---------- API ----------
function rowOut(row, r, extra = {}) {
  return { id: row.id, title: row.title, department: row.department, department_label: ORDER_DEPARTMENTS[row.department] || "", status: row.status, status_label: ORDER_STATUS[row.status],
    created_by: row.created_by, creator_name: row.creator_name || "", created_at: row.created_at, updated_at: row.updated_at, submitted_at: row.submitted_at,
    deputy_at: row.deputy_at, deputy_name: row.deputy_name || "", director_at: row.director_at, director_name: row.director_name || "",
    project_id: row.project_id ? Number(row.project_id) : null, project_name: row.project_name || "",
    category_id: row.category_id ? Number(row.category_id) : null, category_name: row.category_name || "", category_sort: Number(row.category_sort || 0),
    can_edit: r.edit, can_cancel: r.cancel, can_delete: r.remove, can_acknowledge: r.acknowledge, assigned: r.assigned, current_deputy: r.deputy?.name || "", ...extra };
}
const SELECT = `SELECT o.*, c.full_name AS creator_name, d.full_name AS deputy_name, x.full_name AS director_name, pj.name AS project_name, cat.name AS category_name, cat.sort_order AS category_sort,
  (SELECT COUNT(*) FROM assignment_order_members m WHERE m.order_id = o.id) AS member_count
  FROM assignment_orders o LEFT JOIN users c ON c.id = o.created_by LEFT JOIN users d ON d.id = o.deputy_by LEFT JOIN users x ON x.id = o.director_by LEFT JOIN projects pj ON pj.id = o.project_id
  LEFT JOIN assignment_order_categories cat ON cat.id = o.category_id`;

async function meta(env, user) {
  const [personnel, deps, director, categories] = await Promise.all([personnelList(env), deputies(env), directorInfo(env), categoryList(env, false)]);
  return { personnel: personnel.map(({ user_id, ...p }) => p), roles: ROLE_CHOICES, categories, can_manage_categories: isAdmin(user),
    departments: Object.entries(ORDER_DEPARTMENTS).map(([key, label]) => ({ key, label, deputy: deps[key]?.name || null })),
    director: { name: director.name, position: director.position } };
}

// คลังส่วนงานจากคำสั่งเดิม (ใช้ร่วมกันทุกคน): คำสั่งของตนเองทุกสถานะยกเว้นยกเลิก + ของผู้อื่นที่ส่งแล้ว (ไม่เอาร่าง/ยกเลิกของผู้อื่น)
// ส่วนงานซ้ำ (ชื่อ + รายชื่อ + หน้าที่ในคณะเหมือนกัน) แสดงครั้งเดียว ใช้ฉบับล่าสุด · ตำแหน่งปรับตามทะเบียนบุคลากรปัจจุบัน
export function collectSections(rows, personnelById, limit = 300) {
  const seen = new Set(), out = [];
  for (const row of rows) {
    let c;
    try { c = JSON.parse(row.content); } catch { continue; }
    for (const s of c.sections || []) {
      const title = String(s.title || "").trim();
      const groups = (s.groups || []).map((g) => ({ title: String(g.title || ""), members: (g.members || []).filter((m) => m && m.name).map((m) => {
        const p = m.personnel_id ? personnelById.get(Number(m.personnel_id)) : null;
        return p ? { personnel_id: p.id, name: p.name, position: p.order_position, role: m.role || "" } : { personnel_id: null, name: m.name, position: m.position || "", role: m.role || "" };
      }) })).filter((g) => g.title || g.members.length);
      const count = groups.reduce((t, g) => t + g.members.length, 0);
      if (!title || !count) continue;
      const key = title.replace(/\s+/g, " ") + "|" + groups.map((g) => g.title + ":" + g.members.map((m) => (m.personnel_id || m.name) + "/" + m.role).join(",")).join(";");
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ title, duty: String(s.duty || ""), groups, member_count: count, order_id: row.id, order_title: row.title, updated_at: row.updated_at });
      if (out.length >= limit) return out;
    }
  }
  return out;
}
async function sectionLibrary(env, user) {
  const { results } = await env.DB.prepare(`SELECT id, title, content, updated_at FROM assignment_orders
    WHERE deleted_at IS NULL AND status <> 'cancelled' AND (created_by = ? OR status <> 'draft') ORDER BY updated_at DESC, id DESC LIMIT 200`).bind(user.id).all();
  const personnel = await personnelList(env);
  return json({ sections: collectSections(results, new Map(personnel.map((p) => [p.id, p]))) });
}

async function list(env, user) {
  const [ctxDeps, director, assigned] = await Promise.all([deputies(env), directorInfo(env), assignedOrderIds(env, user)]);
  const { results } = await env.DB.prepare(`${SELECT} WHERE o.deleted_at IS NULL ORDER BY o.updated_at DESC, o.id DESC LIMIT 500`).all();
  const orders = [];
  for (const row of results) {
    const r = await rights(env, user, row, { deputies: ctxDeps, director, assigned, listOnly: true });
    if (r.view) orders.push(rowOut(row, r, { member_count: Number(row.member_count || 0) }));
  }
  return json({ orders, can_create: true, can_manage_categories: isAdmin(user) });
}

async function detail(env, user, id) {
  const row = await env.DB.prepare(`${SELECT} WHERE o.id = ? AND o.deleted_at IS NULL`).bind(id).first();
  if (!row) return fail("ไม่พบคำสั่งนี้", 404);
  const archive = row.status === "acknowledged" && await archiveAccess(env, user, row.department, row.project_id);
  const exec = row.status === "acknowledged" && await isOrderExecutive(env, user);
  const r = await rights(env, user, row, { assigned: await assignedOrderIds(env, user), archive, exec });
  if (!r.view) return fail("ไม่มีสิทธิ์ดูคำสั่งนี้", 403);
  // ผู้บริหารที่รับทราบแล้ว (แสดงให้ทุกคนที่ดูคำสั่งได้)
  const { results: acks } = await env.DB.prepare(`SELECT k.user_id, k.acked_at, u.full_name FROM assignment_order_exec_acks k LEFT JOIN users u ON u.id = k.user_id
    WHERE k.order_id = ? ORDER BY k.acked_at`).bind(id).all();
  const mineAck = acks.find((k) => Number(k.user_id) === Number(user.id));
  let content = {};
  try { content = JSON.parse(row.content); } catch { content = {}; }
  const unseen = r.assigned && row.status === "acknowledged" && (await unseenOrderIds(env, user)).has(Number(row.id));
  return json({ order: rowOut(row, r, { content, unseen, exec,
    exec_acks: acks.map((k) => ({ name: k.full_name || "", at: k.acked_at })), exec_acked_at: mineAck?.acked_at || null,
    can_exec_ack: exec && !mineAck && Number(row.created_by) !== Number(user.id), member_count: Number(row.member_count || 0), academic_year: await academicYearOf(env, content.announce_date || row.director_at || row.submitted_at) }) });
}

// ---------- คลังคำสั่งตามฝ่าย/โครงการ และคำสั่งของฉัน ----------
async function archiveAccess(env, user, department, projectId) {
  if (isAdmin(user)) return true;
  if (department && ORDER_DEPARTMENTS[department] && await canAccessDepartment(env, user, department)) return true;
  if (!projectId) return false;
  return !!(await env.DB.prepare("SELECT 1 FROM project_owners WHERE project_id = ? AND user_id = ?").bind(projectId, user.id).first().catch(() => null));
}
// ปีการศึกษา (พ.ศ.) ของวันที่ประกาศ: ตามช่วงปีการศึกษาในระบบ · ไม่พบ = 16 พ.ค. เป็นวันเริ่มปีการศึกษา
export function fallbackAcademicYear(date) {
  const d = String(date || "").slice(0, 10);
  if (!validDate(d)) return null;
  const [y, m, day] = d.split("-").map(Number);
  return (m > 5 || (m === 5 && day >= 16) ? y : y - 1) + 543;
}
async function academicYears(env) {
  const { results } = await env.DB.prepare("SELECT year_be, start_date, end_date FROM academic_years ORDER BY start_date").all().catch(() => ({ results: [] }));
  return results;
}
function yearFrom(years, date) {
  const d = String(date || "").slice(0, 10);
  const hit = years.find((y) => y.start_date && y.end_date && y.start_date <= d && d <= y.end_date);
  return hit ? Number(hit.year_be) : fallbackAcademicYear(d);
}
async function academicYearOf(env, date) { return yearFrom(await academicYears(env), date); }
function archiveItem(row, years, extra = {}) {
  let c = {};
  try { c = JSON.parse(row.content); } catch { c = {}; }
  const date = c.announce_date || String(row.director_at || row.submitted_at || "").slice(0, 10);
  return { id: row.id, title: row.title, number: c.number || "", announce_date: date, academic_year: yearFrom(years, date),
    department: row.department, department_label: ORDER_DEPARTMENTS[row.department] || "", project_id: row.project_id ? Number(row.project_id) : null,
    project_name: row.project_name || "", category_id: row.category_id ? Number(row.category_id) : null, category_name: row.category_name || "",
    category_sort: Number(row.category_sort || 0), director_at: row.director_at, member_count: Number(row.member_count || 0), ...extra };
}
const byNewest = (a, b) => String(b.announce_date).localeCompare(String(a.announce_date)) || b.id - a.id;

// โครงการของฝ่ายสำหรับเลือกตอนสร้างคำสั่ง (ชื่อ + ปีงบ เท่านั้น)
async function projectChoices(env, department) {
  if (!ORDER_DEPARTMENTS[department]) return fail("ฝ่ายไม่ถูกต้อง");
  const { results } = await env.DB.prepare(`SELECT id, name, fiscal_year, status FROM projects
    WHERE COALESCE(management_area, department) = ? AND status <> 'cancelled' ORDER BY fiscal_year DESC, name LIMIT 500`).bind(department).all();
  return json({ projects: results.map((p) => ({ id: Number(p.id), name: p.name, fiscal_year: p.fiscal_year || null, status: p.status })) });
}
// คลังคำสั่งของฝ่าย: คำสั่งที่ ผอ. รับทราบแล้ว · คนนอกฝ่ายเห็นเฉพาะของโครงการที่ตนรับผิดชอบ
async function departmentArchive(env, user, department) {
  if (!ORDER_DEPARTMENTS[department]) return fail("ฝ่ายไม่ถูกต้อง");
  const all = isAdmin(user) || await canAccessDepartment(env, user, department);
  const { results } = await env.DB.prepare(`${SELECT} WHERE o.deleted_at IS NULL AND o.status = 'acknowledged' AND o.department = ?
    ${all ? "" : "AND o.project_id IN (SELECT project_id FROM project_owners WHERE user_id = ?)"} ORDER BY COALESCE(o.director_at, o.submitted_at) DESC LIMIT 1000`)
    .bind(...(all ? [department] : [department, user.id])).all();
  const years = await academicYears(env);
  return json({ orders: results.map((r) => archiveItem(r, years)).sort(byNewest) });
}
// คำสั่งของฉัน: คำสั่งที่ ผอ. รับทราบแล้วและมีชื่อของผู้ใช้ (จับคู่บุคลากร)
async function myOrders(env, user) {
  const ids = await myPersonnelIds(env, user);
  if (!ids.length) return json({ orders: [] });
  const unseen = await unseenOrderIds(env, user);
  // ตรา APPROVED บนการ์ด: ผอ. กดรับทราบในเมนูรับทราบคำสั่งแล้ว หรือคำสั่งขั้นตอนเดิมที่ ผอ. รับทราบแล้ว (director_at) — ผู้ใช้กำหนด 21 ธ.ค. 2569
  const dirIds = (await directorInfo(env)).user_ids;
  const approved = new Set(dirIds.length ? (await env.DB.prepare(`SELECT DISTINCT order_id FROM assignment_order_exec_acks WHERE user_id IN (${dirIds.map(() => "?").join(",")})`)
    .bind(...dirIds).all().catch(() => ({ results: [] }))).results.map((r) => Number(r.order_id)) : []);
  const { results } = await env.DB.prepare(`${SELECT.replace("SELECT o.*,", "SELECT o.*, mine.my_sections,")} JOIN (SELECT order_id, GROUP_CONCAT(sections, '|') AS my_sections FROM assignment_order_members
      WHERE personnel_id IN (${ids.map(() => "?").join(",")}) GROUP BY order_id) mine ON mine.order_id = o.id
    WHERE o.deleted_at IS NULL AND o.status IN ('acknowledged','pending_director','pending_deputy') ORDER BY COALESCE(o.director_at, o.submitted_at) DESC LIMIT 500`).bind(...ids).all();
  const years = await academicYears(env);
  return json({ orders: results.map((r) => {
    const secs = [];
    for (const part of String(r.my_sections || "").split("|")) { try { for (const s of JSON.parse(part || "[]")) if (!secs.includes(s)) secs.push(s); } catch { /* ข้าม */ } }
    // คำสั่งที่ส่งตามขั้นตอนเดิม (รอ ผอ./รอง ผอ. รับทราบ) ยังไม่ประกาศ → แสดงพร้อมป้าย "รอประกาศ" (ผู้ใช้กำหนด 21 ธ.ค. 2569)
    return archiveItem(r, years, { my_sections: secs, unseen: unseen.has(Number(r.id)), waiting: r.status !== "acknowledged", submitted_at: r.submitted_at,
      director_approved: r.status === "acknowledged" && (approved.has(Number(r.id)) || !!r.director_at) });
  }).sort(byNewest) });
}

async function save(env, user, request, id) {
  let body;
  try { body = await request.json(); } catch { return fail("ข้อมูลไม่ถูกต้อง"); }
  const personnel = await personnelList(env), byId = new Map(personnel.map((p) => [p.id, p]));
  let content;
  try { content = normalizeContent(body || {}, byId); } catch (e) { return fail(e.message, e.status || 400); }
  const submit = body?.submit === true;
  if (!content.title) return fail("กรุณากรอกชื่อเรื่องของคำสั่ง");
  if (content.department && !ORDER_DEPARTMENTS[content.department]) return fail("ฝ่ายไม่ถูกต้อง");
  let row = null;
  if (id) {
    row = await env.DB.prepare("SELECT * FROM assignment_orders WHERE id = ? AND deleted_at IS NULL").bind(id).first();
    if (!row) return fail("ไม่พบคำสั่งนี้", 404);
    const r = await rights(env, user, row, {});
    if (!r.edit) return fail("แก้ไขได้เฉพาะผู้สร้างคำสั่งและแอดมิน", 403);
  }
  // แจ้งเตือนเฉพาะตอนผู้สร้างกด "ส่ง" (submit) เท่านั้น — ผู้ใช้กำหนด 19 ธ.ค. 2569
  // บันทึกร่าง = ไม่แจ้งใคร · คำสั่งที่ส่งแล้วถ้าบันทึกเป็นร่าง จะกลับเป็นร่าง (ล้างการรับทราบ) จนกว่าจะกดส่งใหม่
  const restart = submit;
  const backToDraft = !submit && row && row.status !== "draft";
  if (restart) {
    const problem = validateForSubmit(content);
    if (problem) return fail(problem);
  }
  if (content.project_id) {
    const project = await env.DB.prepare("SELECT COALESCE(management_area, department) AS dept FROM projects WHERE id = ?").bind(content.project_id).first();
    if (!project) return fail("ไม่พบโครงการที่เลือก");
    if (content.department && project.dept !== content.department) return fail("โครงการที่เลือกไม่อยู่ในฝ่ายของคำสั่ง");
  }
  if (content.category_id) {
    const cat = await env.DB.prepare("SELECT active FROM assignment_order_categories WHERE id = ?").bind(content.category_id).first();
    // หมวดที่ถูกซ่อนภายหลัง: คำสั่งเดิมที่อยู่ในหมวดนั้นอยู่แล้วบันทึกต่อได้ · เลือกใหม่ไม่ได้
    if (!cat || (!Number(cat.active) && Number(row?.category_id || 0) !== content.category_id)) return fail("ไม่พบหมวดหมู่ที่เลือก");
  }
  const status = restart ? "acknowledged" : "draft";
  const people = assignees(content), json_ = JSON.stringify(content);
  let orderId = id;
  if (id) {
    await env.DB.prepare(`UPDATE assignment_orders SET title = ?, department = ?, project_id = ?, category_id = ?, content = ?, status = ?,
      submitted_at = CASE WHEN ? = 'acknowledged' THEN datetime('now') ELSE submitted_at END,
      deputy_by = NULL, deputy_at = NULL, director_by = NULL, director_at = NULL,
      updated_at = datetime('now') WHERE id = ?`).bind(content.title, content.department || "", content.project_id, content.category_id, json_, status, status, id).run();
  } else {
    const created = await env.DB.prepare(`INSERT INTO assignment_orders (title, department, project_id, category_id, content, status, created_by, submitted_at)
      VALUES (?,?,?,?,?,?,?, CASE WHEN ? = 'acknowledged' THEN datetime('now') END) RETURNING id`).bind(content.title, content.department || "", content.project_id, content.category_id, json_, status, user.id, status).first();
    orderId = Number(created.id);
  }
  const statements = [env.DB.prepare("DELETE FROM assignment_order_members WHERE order_id = ?").bind(orderId),
    ...[...people].map(([pid, secs]) => env.DB.prepare("INSERT INTO assignment_order_members (order_id, personnel_id, sections) VALUES (?,?,?)").bind(orderId, pid, JSON.stringify(secs)))];
  let notified = 0;
  if (restart) {
    // ส่ง = ประกาศ: ครั้งแรกแจ้งทุกคนที่มีชื่อ · ส่งซ้ำแจ้ง "แก้ไข" เฉพาะคนที่ถูกเพิ่ม/ย้าย/เปลี่ยนหน้าที่/นำชื่อออก
    let before = null;
    try { before = row?.notified_snapshot ? JSON.parse(row.notified_snapshot) : null; } catch { before = null; }
    const after = assignmentSnapshot(content);
    statements.push(env.DB.prepare("UPDATE assignment_orders SET notified_snapshot = ? WHERE id = ?").bind(JSON.stringify(after), orderId));
    const diff = before ? snapshotDiff(before, after) : { added: Object.keys(after).map(Number), changed: [], removed: [] };
    const targets = [...diff.added, ...diff.changed, ...diff.removed];
    const users = await personnelUsers(env, targets);
    const active = new Set(await activeUserIds(env, [...users.values()]));
    const where = (pid) => { const secs = [...new Set((after[pid] || []).map((k) => k.split("|")[0]))]; return secs.slice(0, 2).join(", ") + (secs.length > 2 ? ` และอีก ${secs.length - 2} งาน` : ""); };
    const no = content.number ? ` ที่ ${content.number}` : "";
    const send = (pid, kind, message) => { const uid = users.get(pid); if (uid && active.has(uid)) { statements.push(...notifyStatements(env, orderId, [uid], kind, message, user.id)); notified++; } };
    for (const pid of diff.added) send(pid, "assigned", before
      ? `คำสั่ง${no} แก้ไข: ท่านได้รับมอบหมายเพิ่ม เรื่อง ${content.title}${where(pid) ? " · " + where(pid) : ""}`
      : `ท่านได้รับมอบหมายตามคำสั่ง${no} เรื่อง ${content.title}${where(pid) ? " · " + where(pid) : ""}`);
    for (const pid of diff.changed) send(pid, "edited", `คำสั่ง${no} แก้ไข: งาน/หน้าที่ของท่านเปลี่ยน เรื่อง ${content.title}${where(pid) ? " · " + where(pid) : ""}`);
    for (const pid of diff.removed) send(pid, "removed", `คำสั่ง${no} แก้ไข: ชื่อของท่านถูกนำออกจากคำสั่ง เรื่อง ${content.title}`);
    // ผู้สร้างได้รับแจ้งด้วยเฉพาะตอนประกาศครั้งแรก (แม้เป็นคนกดส่งเอง) · แก้ไขภายหลังไม่แจ้งผู้สร้าง — ผู้ใช้กำหนด 20 ธ.ค. 2569
    const creatorId = Number(row?.created_by || user.id);
    if (!before && (await activeUserIds(env, [creatorId])).length) {
      const mine = [...users.entries()].find(([, uid]) => uid === creatorId);
      const already = creatorId !== Number(user.id) && mine; // ไม่ใช่ผู้กดส่งและมีชื่อ = ได้ข้อความ "ได้รับมอบหมาย" ไปแล้วด้านบน
      if (!already) {
        const msg = mine ? `ท่านได้รับมอบหมายตามคำสั่ง${no} เรื่อง ${content.title}${where(mine[0]) ? " · " + where(mine[0]) : ""}`
          : `ประกาศคำสั่ง${no} ของท่านแล้ว เรื่อง ${content.title}`;
        statements.push(env.DB.prepare("INSERT INTO assignment_order_notifications (order_id, user_id, kind, message, actor_id) VALUES (?,?,?,?,?)")
          .bind(orderId, creatorId, mine ? "assigned" : "done", msg, user.id));
      }
    }
    const [director, admins] = await Promise.all([directorInfo(env), superadminIds(env)]);
    const told = new Set([...users.values()].filter((u) => active.has(u)));
    statements.push(...notifyStatements(env, orderId, [...new Set([...director.user_ids, ...admins])].filter((a) => !told.has(a)), "watch",
      `${before ? "แก้ไขคำสั่ง" : "ประกาศคำสั่ง"}${no} เรื่อง ${content.title} · โดย ${user.full_name || ""}`.trim(), user.id));
  }
  await env.DB.batch(statements);
  return json({ id: orderId, status, notified }, id ? 200 : 201);
}

async function acknowledge(env, user, id) {
  const row = await env.DB.prepare("SELECT * FROM assignment_orders WHERE id = ? AND deleted_at IS NULL").bind(id).first();
  if (!row) return fail("ไม่พบคำสั่งนี้", 404);
  const director = await directorInfo(env);
  const r = await rights(env, user, row, { director });
  if (!r.acknowledge) return fail(row.status === "pending_director" || row.status === "pending_deputy" ? "รอผู้อำนวยการรับทราบ" : "คำสั่งนี้ไม่ได้อยู่ในขั้นรอรับทราบ", 403);
  let content = {};
  try { content = JSON.parse(row.content); } catch { content = {}; }
  // ผอ. รับทราบ: ยังไม่ได้ระบุวันที่ประกาศ = ใช้วันที่รับทราบ
  if (!content.announce_date) content.announce_date = thaiToday();
  const changed = await env.DB.prepare("UPDATE assignment_orders SET status = 'acknowledged', director_by = ?, director_at = datetime('now'), content = ?, notified_snapshot = ?, updated_at = datetime('now') WHERE id = ? AND status IN ('pending_director','pending_deputy')").bind(user.id, JSON.stringify(content), JSON.stringify(assignmentSnapshot(content)), id).run();
  if (!changed.meta?.changes) return fail("สถานะคำสั่งเปลี่ยนแล้ว กรุณารีเฟรช", 409);
  const { results } = await env.DB.prepare(`SELECT m.personnel_id, m.sections, COALESCE((SELECT a.user_id FROM personnel_accounts a WHERE a.personnel_id = m.personnel_id LIMIT 1), p.user_id) AS user_id
    FROM assignment_order_members m JOIN personnel_records p ON p.id = m.personnel_id WHERE m.order_id = ?`).bind(id).all();
  const active = new Set(await activeUserIds(env, [...results.map((m) => m.user_id), row.created_by]));
  const statements = [];
  for (const m of results) {
    if (!active.has(Number(m.user_id))) continue;
    let secs = [];
    try { secs = JSON.parse(m.sections || "[]"); } catch { secs = []; }
    const where = secs.slice(0, 2).join(", ") + (secs.length > 2 ? ` และอีก ${secs.length - 2} งาน` : "");
    statements.push(...notifyStatements(env, id, [m.user_id], "assigned", `ท่านได้รับมอบหมายตามคำสั่ง เรื่อง ${row.title}${where ? " · " + where : ""}`, user.id));
  }
  if (active.has(Number(row.created_by)) && !results.some((m) => Number(m.user_id) === Number(row.created_by)))
    statements.push(...notifyStatements(env, id, [row.created_by], "done", `ผู้อำนวยการรับทราบคำสั่งแล้ว · เรื่อง ${row.title}`, user.id));
  const told = new Set([...results.map((m) => Number(m.user_id)), Number(row.created_by)]);
  statements.push(...notifyStatements(env, id, (await superadminIds(env)).filter((a) => !told.has(a)), "watch", `ผู้อำนวยการรับทราบคำสั่งแล้ว · เรื่อง ${row.title}`, user.id));
  if (statements.length) await env.DB.batch(statements);
  return json({ ok: true, status: "acknowledged", notified: statements.length });
}

async function cancel(env, user, id) {
  const row = await env.DB.prepare("SELECT * FROM assignment_orders WHERE id = ? AND deleted_at IS NULL").bind(id).first();
  if (!row) return fail("ไม่พบคำสั่งนี้", 404);
  const r = await rights(env, user, row, {});
  if (!r.cancel) return fail("ยกเลิกได้เฉพาะผู้สร้างคำสั่งและแอดมิน", 403);
  await env.DB.prepare("UPDATE assignment_orders SET status = 'cancelled', cancelled_by = ?, cancelled_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").bind(user.id, id).run();
  return json({ ok: true });
}

// ลบคำสั่ง: เฉพาะแอดมิน (isAdmin) ผู้สร้างที่ไม่ใช่แอดมินลบไม่ได้ · ทุกสถานะ · ซ่อนจากรายการ/ดู/คลังส่วนงาน และลบแจ้งเตือนของคำสั่งนี้ (แถวคำสั่งยังอยู่เป็นประวัติ)
async function remove(env, user, id) {
  const row = await env.DB.prepare("SELECT * FROM assignment_orders WHERE id = ? AND deleted_at IS NULL").bind(id).first();
  if (!row) return fail("ไม่พบคำสั่งนี้", 404);
  const r = await rights(env, user, row, {});
  if (!r.remove) return fail("ลบคำสั่งได้เฉพาะซุปเปอร์แอดมินและแอดมิน", 403);
  await env.DB.batch([
    env.DB.prepare("UPDATE assignment_orders SET deleted_by = ?, deleted_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND deleted_at IS NULL").bind(user.id, id),
    env.DB.prepare("DELETE FROM assignment_order_notifications WHERE order_id = ?").bind(id),
  ]);
  return json({ ok: true });
}

// ---------- หมวดหมู่คำสั่ง (แอดมินจัดการ) ----------
async function categoryList(env, all) {
  const { results } = await env.DB.prepare(`SELECT c.id, c.name, c.sort_order, c.active,
      (SELECT COUNT(*) FROM assignment_orders o WHERE o.category_id = c.id AND o.deleted_at IS NULL) AS order_count
    FROM assignment_order_categories c ${all ? "" : "WHERE c.active = 1"} ORDER BY c.sort_order, c.id`).all();
  return results.map((c) => ({ id: Number(c.id), name: c.name, sort_order: Number(c.sort_order), active: !!Number(c.active), order_count: Number(c.order_count || 0) }));
}
async function saveCategory(env, user, request, id) {
  if (!isAdmin(user)) return fail("จัดการหมวดหมู่ได้เฉพาะแอดมิน", 403);
  let body;
  try { body = await request.json(); } catch { return fail("ข้อมูลไม่ถูกต้อง"); }
  const name = text(body?.name, 80).replace(/\s+/g, " ");
  try {
    if (!id) {
      if (!name) return fail("กรุณากรอกชื่อหมวดหมู่");
      const max = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS n FROM assignment_order_categories").first();
      await env.DB.prepare("INSERT INTO assignment_order_categories (name, sort_order) VALUES (?, ?)").bind(name, Number(max?.n || 0) + 1).run();
    } else {
      const row = await env.DB.prepare("SELECT * FROM assignment_order_categories WHERE id = ?").bind(id).first();
      if (!row) return fail("ไม่พบหมวดหมู่นี้", 404);
      if (body?.name !== undefined && !name) return fail("กรุณากรอกชื่อหมวดหมู่");
      const sort = Number.isInteger(body?.sort_order) ? body.sort_order : Number(row.sort_order);
      const active = typeof body?.active === "boolean" ? (body.active ? 1 : 0) : Number(row.active);
      await env.DB.prepare("UPDATE assignment_order_categories SET name = ?, sort_order = ?, active = ? WHERE id = ?").bind(name || row.name, sort, active, id).run();
    }
  } catch (e) {
    if (/unique/i.test(String(e?.message || e))) return fail("มีหมวดหมู่ชื่อนี้แล้ว");
    throw e;
  }
  return json({ categories: await categoryList(env, true) });
}

// ---------- จุดแดง: คำสั่งที่ได้รับมอบหมาย/แก้ไขงานของตนที่ยังไม่ได้เปิดดู ----------
// ผู้ใช้ยังมีชื่อในคำสั่งที่ประกาศแล้ว และมีแจ้งเตือน assigned/edited ถึงตนที่ใหม่กว่าครั้งล่าสุดที่เปิดดู (bind user id 3 ครั้ง)
export const UNSEEN_ORDERS_SQL = `SELECT DISTINCT o.id FROM assignment_orders o
  JOIN assignment_order_members m ON m.order_id = o.id
    AND m.personnel_id IN (SELECT personnel_id FROM personnel_accounts WHERE user_id = ? UNION SELECT id FROM personnel_records WHERE user_id = ?)
  WHERE o.deleted_at IS NULL AND o.status = 'acknowledged'
    AND EXISTS (SELECT 1 FROM assignment_order_notifications n WHERE n.order_id = o.id AND n.user_id = ? AND n.kind IN ('assigned','edited')
      AND n.created_at > COALESCE((SELECT s.seen_at FROM assignment_order_seen s WHERE s.order_id = o.id AND s.user_id = n.user_id), ''))`;
async function unseenOrderIds(env, user) {
  const uid = Number(user.id);
  const { results } = await env.DB.prepare(UNSEEN_ORDERS_SQL).bind(uid, uid, uid).all()
    .catch(() => ({ results: [] }));
  return new Set(results.map((r) => Number(r.id)));
}
export async function unseenOrderCount(env, user) {
  try {
    const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM (${UNSEEN_ORDERS_SQL})`).bind(user.id, user.id, user.id).first();
    return Number(row?.n || 0);
  } catch (e) {
    if (/no such (table|column)/i.test(String(e?.message || e))) return 0;
    throw e;
  }
}
async function markSeen(env, user, id) {
  const assigned = await assignedOrderIds(env, user);
  if (!assigned.has(id)) return json({ ok: true, unseen: 0 });
  await env.DB.prepare(`INSERT INTO assignment_order_seen (order_id, user_id, seen_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT (order_id, user_id) DO UPDATE SET seen_at = excluded.seen_at`).bind(id, user.id).run();
  return json({ ok: true, unseen: await unseenOrderCount(env, user) });
}

// ---------- รับทราบคำสั่ง (ฝ่ายบริหาร): ผอ. + รอง ผอ. + แอดมิน ----------
export async function isOrderExecutive(env, user) {
  if (!user?.id) return false;
  if (isAdmin(user)) return true;
  const uid = Number(user.id);
  const [people, deps] = await Promise.all([executives(env).catch(() => []), deputies(env)]);
  return people.some((p) => p.user_ids.map(Number).includes(uid)) || Object.values(deps).some((d) => d.user_id === uid);
}
// คำสั่งที่ประกาศแล้วที่ผู้บริหารคนนี้ยังไม่รับทราบ (ไม่นับคำสั่งที่ตนสร้าง)
const EXEC_UNACKED_SQL = `SELECT COUNT(*) AS n FROM assignment_orders o WHERE o.deleted_at IS NULL AND o.status = 'acknowledged' AND o.created_by <> ?
  AND NOT EXISTS (SELECT 1 FROM assignment_order_exec_acks k WHERE k.order_id = o.id AND k.user_id = ?)`;
export async function execUnackedCount(env, user) {
  if (!await isOrderExecutive(env, user)) return 0;
  try { return Number((await env.DB.prepare(EXEC_UNACKED_SQL).bind(user.id, user.id).first())?.n || 0); }
  catch (e) { if (/no such (table|column)/i.test(String(e?.message || e))) return 0; throw e; }
}
async function executiveOrders(env, user) {
  if (!await isOrderExecutive(env, user)) return fail("เมนูนี้สำหรับ ผอ. รอง ผอ. และแอดมิน", 403);
  const { results } = await env.DB.prepare(`${SELECT.replace("SELECT o.*,", "SELECT o.*, k.acked_at AS my_ack,")} LEFT JOIN assignment_order_exec_acks k ON k.order_id = o.id AND k.user_id = ?
    WHERE o.deleted_at IS NULL AND o.status = 'acknowledged' ORDER BY COALESCE(o.director_at, o.submitted_at) DESC LIMIT 1000`).bind(user.id).all();
  const years = await academicYears(env);
  return json({ orders: results.map((r) => archiveItem(r, years, { creator_name: r.creator_name || "", submitted_at: r.submitted_at,
    own: Number(r.created_by) === Number(user.id), acked_at: r.my_ack || null })).sort(byNewest) });
}
async function execAck(env, user, id) {
  if (!await isOrderExecutive(env, user)) return fail("รับทราบได้เฉพาะ ผอ. รอง ผอ. และแอดมิน", 403);
  const row = await env.DB.prepare("SELECT status, created_by FROM assignment_orders WHERE id = ? AND deleted_at IS NULL").bind(id).first();
  if (!row) return fail("ไม่พบคำสั่งนี้", 404);
  if (row.status !== "acknowledged") return fail("รับทราบได้เฉพาะคำสั่งที่ประกาศแล้ว");
  await env.DB.prepare("INSERT OR IGNORE INTO assignment_order_exec_acks (order_id, user_id) VALUES (?, ?)").bind(id, user.id).run();
  return json({ ok: true, remaining: await execUnackedCount(env, user) });
}

export async function handleAssignmentOrdersRoute(request, env, pathname, method) {
  if (!pathname.startsWith("/api/assignment-orders")) return null;
  const user = await getCurrentUser(request, env);
  if (!user) return fail("กรุณาเข้าสู่ระบบ", 401);
  if (!isStaff(user)) return fail("ไม่มีสิทธิ์ใช้งานคำสั่งมอบหมายงาน", 403);
  await ensureAssignmentOrders(env);
  if (pathname === "/api/assignment-orders/meta" && method === "GET") return json(await meta(env, user));
  if (pathname === "/api/assignment-orders/categories" && method === "GET") return json({ categories: await categoryList(env, isAdmin(user)) });
  if (pathname === "/api/assignment-orders/categories" && method === "POST") return saveCategory(env, user, request, null);
  const cm = pathname.match(/^\/api\/assignment-orders\/categories\/(\d+)$/);
  if (cm && method === "PUT") return saveCategory(env, user, request, Number(cm[1]));
  if (pathname === "/api/assignment-orders/sections" && method === "GET") return sectionLibrary(env, user);
  if (pathname === "/api/assignment-orders/projects" && method === "GET") return projectChoices(env, new URL(request.url).searchParams.get("department") || "");
  if (pathname === "/api/assignment-orders/archive" && method === "GET") return departmentArchive(env, user, new URL(request.url).searchParams.get("department") || "");
  if (pathname === "/api/assignment-orders/mine" && method === "GET") return myOrders(env, user);
  if (pathname === "/api/assignment-orders/executive" && method === "GET") return executiveOrders(env, user);
  if (pathname === "/api/assignment-orders/permissions" && method === "GET") return json({ executive: await isOrderExecutive(env, user) });
  if (pathname === "/api/assignment-orders" && method === "GET") return list(env, user);
  if (pathname === "/api/assignment-orders" && method === "POST") return save(env, user, request, null);
  const m = pathname.match(/^\/api\/assignment-orders\/(\d+)(?:\/(acknowledge|cancel|seen|exec-ack))?$/);
  if (!m) return fail("ไม่พบ API", 404);
  const id = Number(m[1]);
  if (!m[2] && method === "GET") return detail(env, user, id);
  if (!m[2] && method === "PUT") return save(env, user, request, id);
  if (!m[2] && method === "DELETE") return remove(env, user, id);
  if (m[2] === "acknowledge" && method === "POST") return acknowledge(env, user, id);
  if (m[2] === "cancel" && method === "POST") return cancel(env, user, id);
  if (m[2] === "seen" && method === "POST") return markSeen(env, user, id);
  if (m[2] === "exec-ack" && method === "POST") return execAck(env, user, id);
  return fail("ไม่รองรับคำขอนี้", 405);
}
