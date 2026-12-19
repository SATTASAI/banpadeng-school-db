// คำสั่งมอบหมายปฏิบัติงาน (ระบบสนับสนุน) — ครูสร้างคำสั่งแต่งตั้งตามแบบฟอร์มคำสั่งของโรงเรียน
// เนื้อหา: หัวคำสั่ง เรื่อง ย่อหน้าเหตุผล/วัตถุประสงค์ หัวข้องาน (คณะกรรมการ…) → กลุ่มย่อย (เช่น ฐานที่ ๑) → รายชื่อ + ตำแหน่ง + หน้าที่ในคณะ
// ขั้นตอน: ร่าง → ส่ง → ผอ.รับทราบ → แจ้งผู้ได้รับมอบหมายทุกคน (กระดิ่ง + มือถือ) · ไม่ผ่าน รอง ผอ. แล้ว (ผู้ใช้กำหนด 19 ธ.ค. 2569)
// คำสั่งเก่าที่ค้างสถานะ pending_deputy ให้ ผอ. รับทราบได้ทันที
// สิทธิ์: ครู/บุคลากรทุกคนสร้างได้ · เห็นเฉพาะคำสั่งที่ตนสร้าง (+ แอดมิน, รอง ผอ./ผอ. ขณะรอตนรับทราบ) · แก้ไข/ยกเลิกได้เฉพาะผู้สร้างและแอดมิน (isAdmin)
// แก้หลังส่งแล้ว = เริ่มรับทราบใหม่จาก รอง ผอ. · ลบ (ซ่อน) ได้เฉพาะแอดมิน (superadmin + admin ตาม isAdmin)
// รอง ผอ.ฝ่าย = ตั้งค่าผู้อนุมัติ (budget_role_assignments role_key='deputy_director') ณ เวลาที่รับทราบ · ผอ. = บุคลากรตำแหน่งผู้อำนวยการ (executives)
import { getCurrentUser, isAdmin, jsonResponse } from "../lib/auth.js";
import { executives, isDirector } from "../lib/leave-data.js";

const headers = { "Cache-Control": "private, no-store" };
const json = (data, status = 200) => jsonResponse(data, status, headers);
const fail = (error, status = 400) => json({ error }, status);
const text = (v, max = 500) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+$/g, "").replace(/^\s+/, "").slice(0, max) : "");
const validDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || "") && !Number.isNaN(Date.parse(v + "T00:00:00Z"));
const thaiToday = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

export const ORDER_DEPARTMENTS = { academic: "ฝ่ายวิชาการ", early_childhood: "ฝ่ายปฐมวัย", budget: "ฝ่ายงบประมาณ", personnel: "ฝ่ายบุคคล", general: "ฝ่ายบริหารทั่วไป" };
export const ORDER_STATUS = { draft: "ร่าง", pending_deputy: "รอ รอง ผอ. รับทราบ", pending_director: "รอ ผอ. รับทราบ", acknowledged: "ผอ. รับทราบแล้ว", cancelled: "ยกเลิก" };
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
  ]);
  // ลบคำสั่ง = ซ่อนจากทุกคน (soft delete) เก็บแถวไว้เป็นประวัติ
  for (const col of ["deleted_by INTEGER REFERENCES users(id)", "deleted_at TEXT"]) {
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
  if (c.department && !ORDER_DEPARTMENTS[c.department]) return "ฝ่ายของคำสั่งไม่ถูกต้อง";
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

// ---------- สิทธิ์ ----------
const isStaff = (user) => !!user && !!user.role && user.role !== "viewer";
async function rights(env, user, row, ctx) {
  const deputy = row.department ? (ctx.deputies ? ctx.deputies[row.department] || null : await deputyOf(env, row.department)) : null;
  const director = ctx.director || await directorInfo(env);
  const own = Number(row.created_by) === Number(user.id), admin = isAdmin(user);
  const isDir = director.user_ids.includes(Number(user.id));
  const assigned = !!ctx.assigned?.has(Number(row.id));
  // เห็นเฉพาะคำสั่งที่ตนสร้าง (ผู้มีชื่อในคำสั่งก็ไม่เห็นคำสั่งของคนอื่น) · แอดมินเห็นทั้งหมด (แก้ไข/ดูแลได้)
  // รอง ผอ.ฝ่าย / ผอ. เห็นเฉพาะคำสั่งที่รอตนรับทราบอยู่
  const waiting = row.status === "pending_director" || row.status === "pending_deputy";
  const view = own || admin || (waiting && isDir);
  return {
    view,
    edit: (own || admin) && row.status !== "cancelled",
    cancel: (own || admin) && row.status !== "cancelled",
    remove: admin,
    acknowledge: waiting && isDir,
    deputy, assigned,
  };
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
    can_edit: r.edit, can_cancel: r.cancel, can_delete: r.remove, can_acknowledge: r.acknowledge, assigned: r.assigned, current_deputy: r.deputy?.name || "", ...extra };
}
const SELECT = `SELECT o.*, c.full_name AS creator_name, d.full_name AS deputy_name, x.full_name AS director_name,
  (SELECT COUNT(*) FROM assignment_order_members m WHERE m.order_id = o.id) AS member_count
  FROM assignment_orders o LEFT JOIN users c ON c.id = o.created_by LEFT JOIN users d ON d.id = o.deputy_by LEFT JOIN users x ON x.id = o.director_by`;

async function meta(env) {
  const [personnel, deps, director] = await Promise.all([personnelList(env), deputies(env), directorInfo(env)]);
  return { personnel: personnel.map(({ user_id, ...p }) => p), roles: ROLE_CHOICES,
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
    const r = await rights(env, user, row, { deputies: ctxDeps, director, assigned });
    if (r.view) orders.push(rowOut(row, r, { member_count: Number(row.member_count || 0) }));
  }
  return json({ orders, can_create: true });
}

async function detail(env, user, id) {
  const row = await env.DB.prepare(`${SELECT} WHERE o.id = ? AND o.deleted_at IS NULL`).bind(id).first();
  if (!row) return fail("ไม่พบคำสั่งนี้", 404);
  const r = await rights(env, user, row, { assigned: await assignedOrderIds(env, user) });
  if (!r.view) return fail("ไม่มีสิทธิ์ดูคำสั่งนี้", 403);
  let content = {};
  try { content = JSON.parse(row.content); } catch { content = {}; }
  return json({ order: rowOut(row, r, { content, member_count: Number(row.member_count || 0) }) });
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
  const status = restart ? "pending_director" : "draft";
  const people = assignees(content), json_ = JSON.stringify(content);
  let orderId = id;
  if (id) {
    await env.DB.prepare(`UPDATE assignment_orders SET title = ?, department = ?, content = ?, status = ?,
      submitted_at = CASE WHEN ? = 'pending_director' THEN datetime('now') ELSE submitted_at END,
      deputy_by = CASE WHEN ? = 'pending_director' THEN NULL ELSE deputy_by END, deputy_at = CASE WHEN ? = 'pending_director' THEN NULL ELSE deputy_at END,
      director_by = CASE WHEN ? = 'pending_director' OR ? = 1 THEN NULL ELSE director_by END, director_at = CASE WHEN ? = 'pending_director' OR ? = 1 THEN NULL ELSE director_at END,
      updated_at = datetime('now') WHERE id = ?`).bind(content.title, content.department || "", json_, status, status, status, status, status, backToDraft ? 1 : 0, status, backToDraft ? 1 : 0, id).run();
  } else {
    const created = await env.DB.prepare(`INSERT INTO assignment_orders (title, department, content, status, created_by, submitted_at)
      VALUES (?,?,?,?,?, CASE WHEN ? = 'pending_director' THEN datetime('now') END) RETURNING id`).bind(content.title, content.department || "", json_, status, user.id, status).first();
    orderId = Number(created.id);
  }
  const statements = [env.DB.prepare("DELETE FROM assignment_order_members WHERE order_id = ?").bind(orderId),
    ...[...people].map(([pid, secs]) => env.DB.prepare("INSERT INTO assignment_order_members (order_id, personnel_id, sections) VALUES (?,?,?)").bind(orderId, pid, JSON.stringify(secs)))];
  if (restart) {
    const [director, admins] = await Promise.all([directorInfo(env), superadminIds(env)]);
    statements.push(...notifyStatements(env, orderId, director.user_ids, "director", `รอผู้อำนวยการรับทราบ · เรื่อง ${content.title}`, user.id));
    statements.push(...notifyStatements(env, orderId, admins.filter((a) => !director.user_ids.includes(a)), "watch",
      `ส่งคำสั่งแล้ว รอผู้อำนวยการรับทราบ · เรื่อง ${content.title} · โดย ${user.full_name || ""}`.trim(), user.id));
  }
  await env.DB.batch(statements);
  return json({ id: orderId, status }, id ? 200 : 201);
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
  const changed = await env.DB.prepare("UPDATE assignment_orders SET status = 'acknowledged', director_by = ?, director_at = datetime('now'), content = ?, updated_at = datetime('now') WHERE id = ? AND status IN ('pending_director','pending_deputy')").bind(user.id, JSON.stringify(content), id).run();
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

export async function handleAssignmentOrdersRoute(request, env, pathname, method) {
  if (!pathname.startsWith("/api/assignment-orders")) return null;
  const user = await getCurrentUser(request, env);
  if (!user) return fail("กรุณาเข้าสู่ระบบ", 401);
  if (!isStaff(user)) return fail("ไม่มีสิทธิ์ใช้งานคำสั่งมอบหมายงาน", 403);
  await ensureAssignmentOrders(env);
  if (pathname === "/api/assignment-orders/meta" && method === "GET") return json(await meta(env));
  if (pathname === "/api/assignment-orders/sections" && method === "GET") return sectionLibrary(env, user);
  if (pathname === "/api/assignment-orders" && method === "GET") return list(env, user);
  if (pathname === "/api/assignment-orders" && method === "POST") return save(env, user, request, null);
  const m = pathname.match(/^\/api\/assignment-orders\/(\d+)(?:\/(acknowledge|cancel))?$/);
  if (!m) return fail("ไม่พบ API", 404);
  const id = Number(m[1]);
  if (!m[2] && method === "GET") return detail(env, user, id);
  if (!m[2] && method === "PUT") return save(env, user, request, id);
  if (!m[2] && method === "DELETE") return remove(env, user, id);
  if (m[2] === "acknowledge" && method === "POST") return acknowledge(env, user, id);
  if (m[2] === "cancel" && method === "POST") return cancel(env, user, id);
  return fail("ไม่รองรับคำขอนี้", 405);
}
