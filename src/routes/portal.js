// Portal โรงเรียน (system.banpadengschool.ac.th): ล็อกอินครั้งเดียวที่นี่ แล้วเปิดทุกระบบจากไอคอนโดยไม่ต้องล็อกอินซ้ำ
// - ระบบบริหารโรงเรียนเดิมย้ายไปซับโดเมนใหม่ (env.OFFICE_ORIGIN เช่น https://office.banpadengschool.ac.th) — Worker เดียวกัน
//   เข้าด้วยรหัสใช้ครั้งเดียว (/api/office-sso → OFFICE/sso) · ยังไม่ตั้ง OFFICE_ORIGIN = ใช้โดเมนเดิมเหมือนก่อน
// - ธนาคารโรงเรียน: จับคู่บัญชี system ↔ ผู้ใช้ธนาคาร (อีเมลตรงกันจับคู่อัตโนมัติ ที่เหลือ superadmin จับคู่เอง)
//   แล้วออกรหัสใช้ครั้งเดียวลงฐานธนาคาร (/api/bank-sso → bank /sso)
import { getCurrentUser, jsonResponse } from "../lib/auth.js";
import { ssoLoginRedirect } from "./grades-sso.js";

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

async function handleBankSso(request, env) {
  const current = await getCurrentUser(request, env);
  const user = current?.impersonator || current;
  if (!user) return ssoLoginRedirect(request);
  if (user.role === "viewer") return page("บัญชีผู้ชมภายนอกใช้ระบบธนาคารไม่ได้", 403);
  if (!env.BANK_DB) return page("ยังไม่ได้เชื่อมฐานข้อมูลธนาคาร", 503);
  const bankUser = await resolveBankUser(env, user, { link: true });
  if (!bankUser) return page("บัญชีของคุณยังไม่ได้รับสิทธิ์ใช้ระบบธนาคาร หรือยังไม่ได้จับคู่บัญชี กรุณาติดต่อผู้ดูแลระบบ", 403);
  const code = newCode();
  const now = Date.now();
  await env.BANK_DB.batch([
    env.BANK_DB.prepare("DELETE FROM portal_bank_sso_codes WHERE expires_at < ?").bind(now),
    env.BANK_DB.prepare("INSERT INTO portal_bank_sso_codes (code_hash, bank_user_id, expires_at) VALUES (?, ?, ?)").bind(await sha256Hex(code), bankUser.id, now + 60_000),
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
  let bank = false;
  if (!viewer) bank = !!(await resolveBankUser(env, real).catch(() => null));
  return jsonResponse({
    user: { id: user.id, full_name: user.full_name, role: user.role, superadmin: real.role === "superadmin" },
    apps: { office: true, grades: !viewer, publicservice: !viewer, activity: !viewer, teachingmedia: !viewer, announcement: !viewer, bank },
  });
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
    return jsonResponse({ bank_users: bankUsers, system_users: systemUsers });
  }
  if (method === "POST") {
    let body = {};
    try { body = await request.json(); } catch { /* */ }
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
  // ระบบบริหารโรงเรียนเดิมใช้ลิงก์ใหม่: เปิดหน้าแรกเดิมที่ portal → ส่งไป office (ล็อกอินต่อให้เอง)
  if (pathname === "/dashboard.html" && method === "GET" && office && url.origin !== office) {
    return redirect(`/api/office-sso?to=${encodeURIComponent("/dashboard.html" + url.search)}`);
  }
  if (pathname === "/sso" && method === "GET") return handleOfficeExchange(request, env, url, deps);
  if (pathname === "/api/office-sso" && method === "GET") return handleOfficeSso(request, env, url);
  if (pathname === "/api/bank-sso" && method === "GET") return handleBankSso(request, env);
  if (pathname === "/api/portal/apps" && method === "GET") return handleApps(request, env);
  if (pathname === "/api/portal/bank-links") return handleBankLinks(request, env, method);
  return null;
}
