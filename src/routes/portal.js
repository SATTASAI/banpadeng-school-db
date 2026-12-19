// Portal โรงเรียน (system.banpadengschool.ac.th): ล็อกอินครั้งเดียวที่นี่ แล้วเปิดทุกระบบจากไอคอนโดยไม่ต้องล็อกอินซ้ำ
// - ระบบบริหารโรงเรียนเดิมย้ายไปซับโดเมนใหม่ (env.OFFICE_ORIGIN เช่น https://office.banpadengschool.ac.th) — Worker เดียวกัน
//   เข้าด้วยรหัสใช้ครั้งเดียว (/api/office-sso → OFFICE/sso) · ยังไม่ตั้ง OFFICE_ORIGIN = ใช้โดเมนเดิมเหมือนก่อน
// - ธนาคารโรงเรียน: จับคู่บัญชี system ↔ ผู้ใช้ธนาคาร (อีเมลตรงกันจับคู่อัตโนมัติ ที่เหลือ superadmin จับคู่เอง)
//   แล้วออกรหัสใช้ครั้งเดียวลงฐานธนาคาร (/api/bank-sso → bank /sso)
//   ครูที่ยังไม่มีบัญชีธนาคาร: กดครั้งแรก = ส่งคำขอ → superadmin อนุมัติที่ /bank-links.html → ได้ role VIEWER (ดูบัญชีอย่างเดียว)
import { getCurrentUser, jsonResponse, isAdmin } from "../lib/auth.js";
import { ssoLoginRedirect } from "./grades-sso.js";
import { missingLessonPlansFor } from "./lesson-plans.js";
import { avatarUrl } from "./avatars.js";
import { effectsEnabled, effectsCookie } from "./effects.js";
import { festivalOn, bangkokToday } from "../lib/portal-festival.js";
import { mayUseTransfers } from "../lib/transfer-access.js";
import { unseenOrderCount } from "./assignment-orders.js";
import { ensureSsoParentTable, parentStatements, portalSid } from "../lib/sso-parent.js";

export const BANK_ORIGIN = "https://bank.banpadengschool.ac.th";
const SYSTEM_PORTAL = "https://system.banpadengschool.ac.th";
const RECOVERY_PREFIX = "PASSWORD_RECOVERY_EMAIL:";

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const newCode = () => [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
const noStore = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
const redirect = (location, extra = {}) => new Response(null, { status: 302, headers: { ...noStore, ...extra, Location: location } });
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const page = (message, status = 200) => new Response(`<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Portal โรงเรียนบ้านป่าเด็ง</title></head><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#eef3fb;color:#1c2c40;text-align:center;padding:20px"><div><p>${esc(message)}</p><p><a href="/portal.html" style="color:#1D5F9E;font-weight:700">กลับหน้า portal</a></p></div></body></html>`, { status, headers: { ...noStore, "Content-Type": "text/html; charset=utf-8" } });

// ปลายทางหลังเข้า office: รับเฉพาะ path ภายในเว็บ (กัน open redirect)
export function safeOfficePath(value) {
  const to = String(value || "");
  if (!to.startsWith("/") || to.startsWith("//") || to.includes("\\") || to.length > 500) return "/dashboard.html";
  return to;
}

export function officeOrigin(env) {
  try { const u = new URL(String(env.OFFICE_ORIGIN || "")); return u.protocol === "https:" ? u.origin : ""; } catch { return ""; }
}

// ---------- ธนาคาร: จับคู่บัญชี ----------
async function ensureBankPortalTables(env) {
  await env.BANK_DB.batch([
    env.BANK_DB.prepare(`CREATE TABLE IF NOT EXISTS portal_bank_links (
      system_user_id INTEGER PRIMARY KEY, bank_user_id TEXT NOT NULL UNIQUE, method TEXT NOT NULL,
      linked_by INTEGER, created_at INTEGER NOT NULL)`),
    env.BANK_DB.prepare(`CREATE TABLE IF NOT EXISTS portal_bank_requests (
      system_user_id INTEGER PRIMARY KEY, full_name TEXT, email TEXT, status TEXT NOT NULL DEFAULT 'PENDING',
      requested_at INTEGER NOT NULL, decided_at INTEGER, decided_by INTEGER)`),
    env.BANK_DB.prepare(`CREATE TABLE IF NOT EXISTS portal_bank_sso_codes (
      code_hash TEXT PRIMARY KEY, bank_user_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`),
  ]);
}

// คืนผู้ใช้ธนาคารที่ใช้งานอยู่ของบัญชี system นี้ · ยังไม่จับคู่ = หาจากอีเมล (ชื่อผู้ใช้ธนาคารหรืออีเมลกู้รหัส) ต้องเจอคนเดียวเท่านั้น
export async function resolveBankUser(env, user, { link = false } = {}) {
  if (!env.BANK_DB || !user?.id) return null;
  await ensureBankPortalTables(env);
  const linked = await env.BANK_DB.prepare(`SELECT u.id, u.active FROM portal_bank_links l JOIN users u ON u.id = l.bank_user_id
    WHERE l.system_user_id = ?`).bind(user.id).first();
  if (linked) return linked.active ? { id: linked.id } : null;
  const email = String(user.email || "").trim().toLowerCase();
  if (!email) return null;
  const { results = [] } = await env.BANK_DB.prepare(`SELECT u.id FROM users u
    WHERE u.active = 1 AND u.id NOT IN (SELECT bank_user_id FROM portal_bank_links)
      AND (lower(u.username) = ? OR EXISTS (SELECT 1 FROM settings s WHERE s.setting_key = ? || u.id AND lower(trim(s.setting_value)) = ?))
    LIMIT 2`).bind(email, RECOVERY_PREFIX, email).all();
  if (results.length !== 1) return null;
  if (link) {
    await env.BANK_DB.prepare("INSERT OR IGNORE INTO portal_bank_links (system_user_id, bank_user_id, method, linked_by, created_at) VALUES (?, ?, 'email', NULL, ?)")
      .bind(user.id, results[0].id, Date.now()).run();
  }
  return { id: results[0].id };
}

// ยังไม่มีบัญชีธนาคาร: เข้าครั้งแรกส่งคำขอให้ superadmin อนุมัติ (อนุมัติแล้วได้ role VIEWER = ดูบัญชีอย่างเดียว)
async function bankAccessPending(env, user) {
  const linked = await env.BANK_DB.prepare("SELECT 1 AS x FROM portal_bank_links WHERE system_user_id = ?").bind(user.id).first();
  if (linked) return page("บัญชีธนาคารของคุณถูกปิดใช้งาน กรุณาติดต่อผู้ดูแลระบบ", 403);
  const req = await env.BANK_DB.prepare("SELECT status FROM portal_bank_requests WHERE system_user_id = ?").bind(user.id).first();
  if (req?.status === "REJECTED") return page("คำขอใช้ระบบธนาคารของคุณไม่ได้รับอนุมัติ กรุณาติดต่อผู้ดูแลระบบ", 403);
  if (!req || req.status !== "PENDING") {
    await env.BANK_DB.prepare(`INSERT INTO portal_bank_requests (system_user_id, full_name, email, status, requested_at)
      VALUES (?, ?, ?, 'PENDING', ?) ON CONFLICT(system_user_id) DO UPDATE SET status = 'PENDING', full_name = excluded.full_name,
      email = excluded.email, requested_at = excluded.requested_at, decided_at = NULL, decided_by = NULL`)
      .bind(user.id, user.full_name || "", user.email || "", Date.now()).run();
  }
  return page("ส่งคำขอใช้ระบบธนาคารแล้ว รอผู้ดูแลระบบอนุมัติสิทธิ์ก่อนจึงจะเข้าใช้งานได้");
}

export const BANK_VIEWER_PERMISSIONS = ["CAN_VIEW_ALL_STUDENTS", "CAN_VIEW_TRANSACTIONS"];

async function decideBankRequest(env, admin, systemUserId, action) {
  const req = await env.BANK_DB.prepare("SELECT status FROM portal_bank_requests WHERE system_user_id = ?").bind(systemUserId).first();
  if (!req) return jsonResponse({ error: "ไม่พบคำขอ" }, 404);
  const now = Date.now();
  const mark = (status) => env.BANK_DB.prepare("UPDATE portal_bank_requests SET status = ?, decided_at = ?, decided_by = ? WHERE system_user_id = ?")
    .bind(status, now, admin.id, systemUserId);
  if (action === "reject") { await mark("REJECTED").run(); return jsonResponse({ ok: true }); }
  const sys = await env.DB.prepare("SELECT id, full_name, email FROM users WHERE id = ? AND status = 'active'").bind(systemUserId).first();
  if (!sys) return jsonResponse({ error: "ไม่พบบัญชี system หรือถูกปิดใช้งาน" }, 404);
  const linked = await env.BANK_DB.prepare("SELECT 1 AS x FROM portal_bank_links WHERE system_user_id = ?").bind(systemUserId).first();
  if (linked) { await mark("APPROVED").run(); return jsonResponse({ ok: true }); }
  const email = String(sys.email || "").trim().toLowerCase();
  let username = email && email.length <= 50 && !/\s/.test(email) ? email : "";
  if (username && await env.BANK_DB.prepare("SELECT 1 AS x FROM users WHERE lower(username) = ?").bind(username).first()) username = "";
  if (!username) username = `portal-${systemUserId}`;
  const bankId = `USR-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
  await env.BANK_DB.batch([
    // รหัสผ่านใช้ไม่ได้ ('!' ไม่ใช่รูปแบบ salt:hash) — เข้าได้ทาง portal เท่านั้น
    env.BANK_DB.prepare(`INSERT INTO users (id, username, password_hash, display_name, role, active, classroom, created_at)
      VALUES (?, ?, '!portal-sso', ?, 'VIEWER', 1, '', ?)`).bind(bankId, username, String(sys.full_name || username).slice(0, 100), now),
    ...BANK_VIEWER_PERMISSIONS.map((p) => env.BANK_DB.prepare("INSERT INTO user_permissions (user_id, permission, granted) VALUES (?, ?, 1)").bind(bankId, p)),
    env.BANK_DB.prepare("INSERT INTO portal_bank_links (system_user_id, bank_user_id, method, linked_by, created_at) VALUES (?, ?, 'approved', ?, ?)")
      .bind(systemUserId, bankId, admin.id, now),
    mark("APPROVED"),
    env.BANK_DB.prepare(`INSERT INTO audit_log (id, user_id, action, entity_type, entity_id, detail_json, created_at)
      VALUES (?, NULL, 'PORTAL_APPROVE_USER', 'USER', ?, ?, ?)`)
      .bind(`AUD-${crypto.randomUUID()}`, bankId, JSON.stringify({ system_user_id: systemUserId, approved_by: admin.id, role: "VIEWER" }), now),
  ]);
  return jsonResponse({ ok: true, bank_user_id: bankId });
}

// ---------- School Notify (เฉพาะแอดมิน): รหัสใช้ครั้งเดียวในฐานกลาง notify_sso_codes → notify /sso ----------
const NOTIFY_ORIGIN_DEFAULT = "https://notify.banpadengschool.ac.th";
async function handleNotifySso(request, env) {
  const current = await getCurrentUser(request, env);
  const user = current?.impersonator || current;
  if (!user) return ssoLoginRedirect(request);
  if (!isAdmin(user)) return page("School Notify ใช้ได้เฉพาะผู้ดูแลระบบ", 403);
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS notify_sso_codes (
    code_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, session_version INTEGER NOT NULL,
    expires_at INTEGER NOT NULL)`).run();
  await ensureSsoParentTable(env);
  const code = newCode();
  const codeHash = await sha256Hex(code);
  const now = Math.floor(Date.now() / 1000);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM notify_sso_codes WHERE expires_at < ?").bind(now),
    env.DB.prepare("INSERT INTO notify_sso_codes (code_hash, user_id, session_version, expires_at) VALUES (?, ?, ?, ?)")
      .bind(codeHash, user.id, Number(user.session_version ?? 1), now + 60),
    ...parentStatements(env, codeHash, portalSid(current), now),
  ]);
  return redirect(`${NOTIFY_ORIGIN_DEFAULT}/sso?code=${code}`, { "Referrer-Policy": "no-referrer" });
}

async function handleBankSso(request, env) {
  const current = await getCurrentUser(request, env);
  const user = current?.impersonator || current;
  if (!user) return ssoLoginRedirect(request);
  if (user.role === "viewer") return page("บัญชีผู้ชมภายนอกใช้ระบบธนาคารไม่ได้", 403);
  if (!env.BANK_DB) return page("ยังไม่ได้เชื่อมฐานข้อมูลธนาคาร", 503);
  const bankUser = await resolveBankUser(env, user, { link: true });
  if (!bankUser) return bankAccessPending(env, user);
  const code = newCode();
  const codeHash = await sha256Hex(code);
  const now = Date.now();
  // ผูกรหัสกับ session portal ในฐานกลาง ก่อนเขียนรหัสลงฐานธนาคาร (ธนาคารตรวจ session portal ผ่าน REGISTRY_DB)
  await ensureSsoParentTable(env);
  await env.DB.batch(parentStatements(env, codeHash, portalSid(current), Math.floor(now / 1000)));
  await env.BANK_DB.batch([
    env.BANK_DB.prepare("DELETE FROM portal_bank_sso_codes WHERE expires_at < ?").bind(now),
    env.BANK_DB.prepare("INSERT INTO portal_bank_sso_codes (code_hash, bank_user_id, expires_at) VALUES (?, ?, ?)").bind(codeHash, bankUser.id, now + 60_000),
  ]);
  return redirect(`${BANK_ORIGIN}/sso?code=${code}`);
}

// ---------- ระบบบริหารโรงเรียน (office) ----------
async function ensureOfficeTable(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS office_sso_codes (
    code_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, session_version INTEGER NOT NULL, expires_at INTEGER NOT NULL)`).run();
}

async function handleOfficeSso(request, env, url) {
  const to = safeOfficePath(url.searchParams.get("to"));
  const office = officeOrigin(env);
  if (!office || url.origin === office) return redirect(to); // ยังไม่เปิดโดเมนใหม่ / อยู่ที่ office แล้ว
  const current = await getCurrentUser(request, env);
  const user = current?.impersonator || current;
  if (!user) return redirect(`/login.html?next=${encodeURIComponent(`/api/office-sso?to=${encodeURIComponent(to)}`)}`);
  await ensureOfficeTable(env);
  const code = newCode();
  const now = Math.floor(Date.now() / 1000);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM office_sso_codes WHERE expires_at < ?").bind(now),
    env.DB.prepare("INSERT INTO office_sso_codes (code_hash, user_id, session_version, expires_at) VALUES (?, ?, ?, ?)")
      .bind(await sha256Hex(code), user.id, Number(user.session_version ?? 1), now + 60),
  ]);
  return redirect(`${office}/sso?code=${code}&to=${encodeURIComponent(to)}`);
}

async function handleOfficeExchange(request, env, url, deps) {
  const to = safeOfficePath(url.searchParams.get("to"));
  const code = String(url.searchParams.get("code") || "");
  const back = () => redirect(`${SYSTEM_PORTAL}/login.html?next=${encodeURIComponent(`/api/office-sso?to=${encodeURIComponent(to)}`)}`);
  if (!/^[0-9a-f]{64}$/.test(code)) return back();
  await ensureOfficeTable(env);
  const row = await env.DB.prepare("DELETE FROM office_sso_codes WHERE code_hash = ? AND expires_at >= ? RETURNING user_id, session_version")
    .bind(await sha256Hex(code), Math.floor(Date.now() / 1000)).first();
  if (!row) return back();
  const user = await env.DB.prepare("SELECT id, status, session_version FROM users WHERE id = ?").bind(row.user_id).first();
  if (!user || user.status !== "active" || Number(row.session_version) !== Number(user.session_version ?? 1)) return back();
  const session = await deps.createSession(env, user.id, request, "system");
  const token = await deps.signJWT({ sub: user.id, sv: Number(user.session_version || 1), sid: session.sid }, env.JWT_SECRET);
  return redirect(to, { "Set-Cookie": deps.buildSessionCookie(token) });
}

// ---------- ไอคอนที่ผู้ใช้เห็น ----------
async function handleApps(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const real = user.impersonator || user;
  const viewer = user.role === "viewer";
  // ครูทุกคนเห็นไอคอนธนาคาร · ยังไม่มีบัญชีธนาคาร = กดแล้วส่งคำขอรออนุมัติ (/api/bank-sso)
  const superadmin = real.role === "superadmin";
  let bankRequests = 0;
  if (superadmin && env.BANK_DB) {
    bankRequests = await ensureBankPortalTables(env)
      .then(() => env.BANK_DB.prepare("SELECT COUNT(*) AS n FROM portal_bank_requests WHERE status = 'PENDING'").first())
      .then((r) => Number(r?.n || 0)).catch(() => 0);
  }
  const effects = await effectsEnabled(env, real.id); // โหมด effect ของเจ้าของบัญชีจริง (ค่าเริ่มต้นปิด)
  return jsonResponse({
    user: { id: user.id, full_name: user.full_name, role: user.role, superadmin, avatar: await avatarUrl(env, user.id), own: !user.impersonator, effects },
    bank_requests: bankRequests,
    orders_unseen: viewer ? 0 : await unseenOrderCount(env, user).catch(() => 0), // จุดแดงไอคอน คำสั่งของฉัน
    // ทะเบียนย้ายเข้า–ออก (/dmcreport/): superadmin + ผู้ได้รับมอบสิทธิ์ (student_transfer_access) — กติกาเดียวกับ API ทะเบียนย้าย
    apps: { office: true, grades: true, publicservice: !viewer, activity: !viewer, bank: !viewer, orders: !viewer, notify: isAdmin(real), transfers: await mayUseTransfers(env, user).catch(() => false) },
    festival: festivalOn(bangkokToday()), // ธีมเทศกาลของวันนี้ (เวลาไทย) หรือ null
    review_prompt: await reviewPrompt(env, user).catch(() => false), // ขึ้น popup รีวิวระบบไหม
    review_admin: isAdmin(user), // เมนู "ผลรีวิวระบบ"
  }, 200, { "Set-Cookie": effectsCookie(request, effects) });
}

// ---------- รีวิวการใช้งานระบบ (popup ใน portal) ----------
// ขึ้นครั้งแรกที่เข้า portal จนกว่าจะส่งรีวิว (คนละ 1 รีวิว) · "ไว้ทีหลัง" = ซ่อนถึงวันถัดไป (เวลาไทย)
// ผู้ชมภายนอก/โหมดดูในสิทธิ์ผู้อื่นไม่ขึ้น · แอดมินดูสรุปที่ /portal-reviews.html
export const REVIEW_COMMENT_MAX = 1000;
const reviewReady = new WeakSet();
async function ensureReviewTable(env) {
  if (reviewReady.has(env.DB)) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS portal_reviews (
    user_id INTEGER PRIMARY KEY,
    rating INTEGER,
    comment TEXT,
    snoozed_until TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
  reviewReady.add(env.DB);
}

async function reviewPrompt(env, user) {
  if (user.impersonator || !user.role || user.role === "viewer") return false;
  await ensureReviewTable(env);
  const row = await env.DB.prepare("SELECT rating, snoozed_until FROM portal_reviews WHERE user_id = ?").bind(user.id).first();
  if (!row) return true;
  if (row.rating) return false;
  return !row.snoozed_until || row.snoozed_until < bangkokToday();
}

async function handleReview(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (user.impersonator) return jsonResponse({ error: "โหมดดูในสิทธิ์ผู้อื่นรีวิวไม่ได้" }, 403);
  if (!user.role || user.role === "viewer") return jsonResponse({ error: "บัญชีนี้รีวิวไม่ได้" }, 403);
  let body = {};
  try { body = await request.json(); } catch { /* */ }
  await ensureReviewTable(env);
  if (body.later) {
    await env.DB.prepare(`INSERT INTO portal_reviews (user_id, snoozed_until) VALUES (?, ?)
      ON CONFLICT(user_id) DO UPDATE SET snoozed_until = excluded.snoozed_until, updated_at = datetime('now')
      WHERE portal_reviews.rating IS NULL`).bind(user.id, bangkokToday()).run();
    return jsonResponse({ ok: true });
  }
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return jsonResponse({ error: "กรุณาให้ดาว 1–5 ดวง" }, 400);
  const comment = String(body.comment ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim();
  if (comment.length > REVIEW_COMMENT_MAX) return jsonResponse({ error: `ข้อความไม่เกิน ${REVIEW_COMMENT_MAX} ตัวอักษร` }, 400);
  await env.DB.prepare(`INSERT INTO portal_reviews (user_id, rating, comment, snoozed_until) VALUES (?, ?, ?, NULL)
    ON CONFLICT(user_id) DO UPDATE SET rating = excluded.rating, comment = excluded.comment, snoozed_until = NULL, updated_at = datetime('now')`)
    .bind(user.id, rating, comment || null).run();
  return jsonResponse({ ok: true }, 201);
}

async function handleReviewList(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!isAdmin(user)) return jsonResponse({ error: "เฉพาะผู้ดูแลระบบ" }, 403);
  await ensureReviewTable(env);
  const s = await env.DB.prepare(`SELECT COUNT(*) AS n, AVG(rating) AS avg,
    SUM(rating = 1) AS s1, SUM(rating = 2) AS s2, SUM(rating = 3) AS s3, SUM(rating = 4) AS s4, SUM(rating = 5) AS s5
    FROM portal_reviews WHERE rating IS NOT NULL`).first();
  const { results: items = [] } = await env.DB.prepare(`SELECT r.rating, r.comment, r.updated_at, u.full_name
    FROM portal_reviews r LEFT JOIN users u ON u.id = r.user_id WHERE r.rating IS NOT NULL ORDER BY r.updated_at DESC LIMIT 1000`).all();
  const count = Number(s?.n || 0);
  return jsonResponse({
    count, average: count ? Math.round(Number(s.avg) * 100) / 100 : 0,
    stars: [1, 2, 3, 4, 5].map((k) => Number(s?.["s" + k] || 0)),
    items,
  }, 200, { "Cache-Control": "no-store" });
}

// ---------- งานของฉันวันนี้ (การ์ดใน portal) ----------
// แผนการสอนที่ยังไม่ส่งในภาคเรียนปัจจุบัน · แจ้งเตือนที่ยังไม่อ่าน หน้าเว็บดึงจาก /api/notifications เดิม
async function handleToday(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!user.role || user.role === "viewer") return jsonResponse({ lesson_plans: null }, 200, { "Cache-Control": "no-store" });
  const plans = await missingLessonPlansFor(env, user).catch(() => null);
  return jsonResponse({ lesson_plans: plans }, 200, { "Cache-Control": "no-store" });
}

// ---------- สภาพอากาศ (การ์ดสวัสดีใน portal) ----------
// พิกัดจากเครื่องผู้ใช้ (ปัดเป็นทศนิยม 1 ตำแหน่ง ≈ 11 กม. ไม่เก็บ/ไม่ log) · ไม่อนุญาตตำแหน่ง = ที่ตั้งโรงเรียน (ต.ป่าเด็ง อ.แก่งกระจาน โดยประมาณ)
// ข้อมูลจาก Open-Meteo (ไม่ต้องใช้คีย์) แคชที่ Cloudflare 15 นาทีต่อพิกัด
export const SCHOOL_LOCATION = { lat: 12.9, lon: 99.5 };
const WEATHER = [
  [[0], "ท้องฟ้าแจ่มใส", "sun"], [[1, 2], "มีเมฆบางส่วน", "partly"], [[3], "เมฆมาก", "cloud"], [[45, 48], "มีหมอก", "fog"],
  [[51, 53, 55, 56, 57], "ฝนปรอย", "drizzle"], [[61, 63, 66, 80, 81], "ฝนตก", "rain"], [[65, 67, 82], "ฝนตกหนัก", "rain"],
  [[71, 73, 75, 77, 85, 86], "หิมะ", "snow"], [[95, 96, 99], "พายุฝนฟ้าคะนอง", "storm"],
];
export function describeWeather(code) {
  const hit = WEATHER.find(([codes]) => codes.includes(Number(code)));
  return hit ? { text: hit[1], kind: hit[2] } : { text: "", kind: "cloud" };
}

async function handleWeather(request, env, url) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  let lat = Number(url.searchParams.get("lat")), lon = Number(url.searchParams.get("lon"));
  const device = url.searchParams.has("lat") && url.searchParams.has("lon") && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  if (!device) ({ lat, lon } = SCHOOL_LOCATION);
  lat = Math.round(lat * 10) / 10; lon = Math.round(lon * 10) / 10;
  const api = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=Asia%2FBangkok`;
  try {
    const res = await fetch(api, { cf: { cacheTtl: 900, cacheEverything: true } });
    if (!res.ok) throw new Error(String(res.status));
    const cur = (await res.json())?.current;
    if (!cur || !Number.isFinite(Number(cur.temperature_2m))) throw new Error("no data");
    const { text, kind } = describeWeather(cur.weather_code);
    return jsonResponse({ temperature: Math.round(Number(cur.temperature_2m)), code: Number(cur.weather_code), is_day: !!cur.is_day, text, kind, source: device ? "device" : "school" },
      200, { "Cache-Control": "private, max-age=600" });
  } catch {
    return jsonResponse({ error: "โหลดสภาพอากาศไม่สำเร็จ" }, 502, { "Cache-Control": "no-store" });
  }
}

// ---------- superadmin: จับคู่บัญชีธนาคาร ----------
async function handleBankLinks(request, env, method) {
  const current = await getCurrentUser(request, env);
  const user = current?.impersonator ? null : current;
  if (!user || user.role !== "superadmin") return jsonResponse({ error: "เฉพาะผู้ดูแลระบบสูงสุด" }, 403);
  if (!env.BANK_DB) return jsonResponse({ error: "ยังไม่ได้เชื่อมฐานข้อมูลธนาคาร" }, 503);
  await ensureBankPortalTables(env);
  if (method === "GET") {
    const { results: bankUsers = [] } = await env.BANK_DB.prepare(`SELECT u.id, u.username, u.display_name, u.role, u.active,
      l.system_user_id, l.method FROM users u LEFT JOIN portal_bank_links l ON l.bank_user_id = u.id ORDER BY u.active DESC, u.display_name LIMIT 500`).all();
    const { results: systemUsers = [] } = await env.DB.prepare(`SELECT id, full_name, email FROM users
      WHERE status = 'active' AND role IS NOT NULL AND role <> 'viewer' ORDER BY full_name LIMIT 1000`).all();
    const { results: requests = [] } = await env.BANK_DB.prepare(`SELECT system_user_id, full_name, email, status, requested_at
      FROM portal_bank_requests WHERE status IN ('PENDING', 'REJECTED') ORDER BY status, requested_at LIMIT 500`).all();
    return jsonResponse({ bank_users: bankUsers, system_users: systemUsers, requests });
  }
  if (method === "POST") {
    let body = {};
    try { body = await request.json(); } catch { /* */ }
    if (body.action === "approve" || body.action === "reject") {
      const id = Number(body.system_user_id);
      if (!Number.isInteger(id)) return jsonResponse({ error: "บัญชี system ไม่ถูกต้อง" }, 400);
      return decideBankRequest(env, user, id, body.action);
    }
    const bankUserId = String(body.bank_user_id || "");
    const systemUserId = body.system_user_id == null || body.system_user_id === "" ? null : Number(body.system_user_id);
    const bankUser = await env.BANK_DB.prepare("SELECT id FROM users WHERE id = ?").bind(bankUserId).first();
    if (!bankUser) return jsonResponse({ error: "ไม่พบผู้ใช้ธนาคาร" }, 404);
    if (systemUserId === null) {
      await env.BANK_DB.prepare("DELETE FROM portal_bank_links WHERE bank_user_id = ?").bind(bankUserId).run();
      return jsonResponse({ ok: true });
    }
    if (!Number.isInteger(systemUserId)) return jsonResponse({ error: "บัญชี system ไม่ถูกต้อง" }, 400);
    const sys = await env.DB.prepare("SELECT id FROM users WHERE id = ? AND status = 'active'").bind(systemUserId).first();
    if (!sys) return jsonResponse({ error: "ไม่พบบัญชี system" }, 404);
    // หนึ่งบัญชี system ↔ หนึ่งผู้ใช้ธนาคาร
    await env.BANK_DB.batch([
      env.BANK_DB.prepare("DELETE FROM portal_bank_links WHERE bank_user_id = ? OR system_user_id = ?").bind(bankUserId, systemUserId),
      env.BANK_DB.prepare("INSERT INTO portal_bank_links (system_user_id, bank_user_id, method, linked_by, created_at) VALUES (?, ?, 'admin', ?, ?)").bind(systemUserId, bankUserId, user.id, Date.now()),
    ]);
    return jsonResponse({ ok: true });
  }
  return jsonResponse({ error: "ไม่รองรับ" }, 405);
}

export async function handlePortalRoute(request, env, pathname, method, deps) {
  const url = new URL(request.url);
  const office = officeOrigin(env);
  if ((pathname === "/" || pathname === "/index.html") && method === "GET") {
    return redirect(office && url.origin === office ? "/dashboard.html" : "/portal.html");
  }
  // ไม่บังคับย้าย /dashboard.html ของโดเมน portal ไป office: แอปที่ติดตั้งบน iPhone (PWA) ออกนอกโดเมนตัวเองไม่ได้
  // (iOS เปิดเป็นหน้าต่าง Safari ซ้อน) จึงให้เปิดระบบบริหารโรงเรียนในโดเมนเดิมเมื่ออยู่ในแอป — ดู public/portal.html
  if (pathname === "/sso" && method === "GET") return handleOfficeExchange(request, env, url, deps);
  if (pathname === "/api/office-sso" && method === "GET") return handleOfficeSso(request, env, url);
  if (pathname === "/api/bank-sso" && method === "GET") return handleBankSso(request, env);
  if (pathname === "/api/notify-sso" && method === "GET") return handleNotifySso(request, env);
  if (pathname === "/api/portal/apps" && method === "GET") return handleApps(request, env);
  if (pathname === "/api/portal/today" && method === "GET") return handleToday(request, env);
  if (pathname === "/api/portal/weather" && method === "GET") return handleWeather(request, env, url);
  if (pathname === "/api/portal/bank-links") return handleBankLinks(request, env, method);
  if (pathname === "/api/portal/review" && method === "POST") return handleReview(request, env);
  if (pathname === "/api/portal/reviews" && method === "GET") return handleReviewList(request, env);
  return null;
}
