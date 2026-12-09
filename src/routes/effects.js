// โหมด effect ของบัญชี (เปิด = ใช้ effect · ปิด = ใช้งานทั่วไปไม่มี effect) — ตอนนี้คุมประตูมิติหลุมดำ (PC)
// ค่าเริ่มต้น = ปิด · เก็บผูกบัญชีใน user_effect_prefs (ไม่แตะตาราง users ที่ระบบอื่นอ่าน)
// ส่งค่าให้ทุกระบบผ่านคุกกี้ bpd_fx (domain=banpadengschool.ac.th, ไม่ใช่ข้อมูลลับ) ที่ portal-warp.js อ่าน
// ตั้งได้ที่เมนูบัญชีใน portal และบัญชีของฉัน (office) · ระหว่างดูในมุมมองบุคคลอื่นใช้ค่าของเจ้าของจริงและแก้ไม่ได้
import { getCurrentUser, jsonResponse } from "../lib/auth.js";

export const EFFECTS_COOKIE = "bpd_fx";

let ready = false;
async function ensureTable(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_effect_prefs (
    user_id INTEGER PRIMARY KEY, enabled INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`).run();
  ready = true;
}

// เปิด effect ไหม (ไม่มีแถว/อ่านไม่ได้ = ปิด)
export async function effectsEnabled(env, userId) {
  if (!userId) return false;
  try {
    await ensureTable(env);
    const row = await env.DB.prepare("SELECT enabled FROM user_effect_prefs WHERE user_id = ?").bind(Number(userId)).first();
    return Number(row?.enabled) === 1;
  } catch {
    return false;
  }
}

// คุกกี้ใช้ร่วมทุกระบบในโดเมนโรงเรียน (โดเมนอื่น เช่น staging/localhost = เฉพาะโฮสต์นั้น)
export function effectsCookie(request, enabled) {
  const { hostname, protocol } = new URL(request.url);
  const shared = hostname === "banpadengschool.ac.th" || hostname.endsWith(".banpadengschool.ac.th");
  return `${EFFECTS_COOKIE}=${enabled ? 1 : 0}; Path=/; Max-Age=31536000; SameSite=Lax`
    + (shared ? "; Domain=banpadengschool.ac.th" : "") + (protocol === "https:" ? "; Secure" : "");
}

// ใส่คุกกี้ effect ลงคำตอบ (ใช้กับ /api/auth/me และ /api/portal/apps ให้คุกกี้ตรงกับค่าในบัญชีทุกเครื่อง)
export async function withEffectsCookie(request, env, response, user) {
  if (!user || !response || response.status >= 400) return response;
  const owner = user.impersonator || user;
  const res = new Response(response.body, response);
  res.headers.append("Set-Cookie", effectsCookie(request, await effectsEnabled(env, owner.id)));
  return res;
}

export async function handleEffectsRoute(request, env, pathname, method) {
  if (pathname !== "/api/me/effects") return null;
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const owner = user.impersonator || user;
  if (method === "GET") {
    const enabled = await effectsEnabled(env, owner.id);
    return jsonResponse({ enabled, editable: !user.impersonator }, 200, { "Set-Cookie": effectsCookie(request, enabled) });
  }
  if (method !== "PUT") return jsonResponse({ error: "Method not allowed" }, 405);
  if (user.impersonator) return jsonResponse({ error: "ตั้งค่า effect ได้เฉพาะเจ้าของบัญชี" }, 403);
  const body = await request.json().catch(() => null);
  if (!body || typeof body.enabled !== "boolean") return jsonResponse({ error: "ข้อมูลไม่ถูกต้อง" }, 400);
  await ensureTable(env);
  await env.DB.prepare(`INSERT INTO user_effect_prefs (user_id, enabled, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(user_id) DO UPDATE SET enabled = excluded.enabled, updated_at = excluded.updated_at`)
    .bind(user.id, body.enabled ? 1 : 0).run();
  return jsonResponse({ ok: true, enabled: body.enabled }, 200, { "Set-Cookie": effectsCookie(request, body.enabled) });
}
