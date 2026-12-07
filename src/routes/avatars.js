// รูปโปรไฟล์บัญชีผู้ใช้ — ใส่ที่ portal ครั้งเดียว แสดงแทนตัวอักษรย่อ (portal + ระบบบริหารโรงเรียน)
// เก็บไฟล์ใน R2 FILES (avatars/<user_id>-<เวลา>.<ชนิด>) · รายการใน user_avatars (ไม่แตะตาราง users ที่ระบบอื่นอ่าน)
// เปลี่ยน/ลบได้เฉพาะเจ้าของบัญชี (ห้ามระหว่างดูในมุมมองบุคคลอื่น) · ดูรูปได้เฉพาะผู้ที่ล็อกอินแล้ว
import { getCurrentUser, jsonResponse } from "../lib/auth.js";

export const AVATAR_MAX_BYTES = 300 * 1024;
const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

let ready = false;
async function ensureAvatarTable(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_avatars (
    user_id INTEGER PRIMARY KEY, object_key TEXT NOT NULL, content_type TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`).run();
  ready = true;
}

// ลิงก์รูปของผู้ใช้ (มีเลขเวอร์ชันกันแคชรูปเก่า) · ไม่มีรูป = null
export async function avatarUrl(env, userId) {
  if (!userId) return null;
  try {
    await ensureAvatarTable(env);
    const row = await env.DB.prepare("SELECT object_key FROM user_avatars WHERE user_id = ?").bind(Number(userId)).first();
    if (!row) return null;
    const v = String(row.object_key).split("-").pop().split(".")[0];
    return `/api/avatar/${Number(userId)}?v=${encodeURIComponent(v)}`;
  } catch {
    return null;
  }
}

// ตรวจไบต์ต้นไฟล์ให้ตรงชนิดที่ส่งมา
function matchesType(bytes, type) {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (type === "image/webp") return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  return false;
}

async function handleGet(request, env, id) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  await ensureAvatarTable(env);
  const row = await env.DB.prepare("SELECT object_key, content_type FROM user_avatars WHERE user_id = ?").bind(id).first();
  const object = row && env.FILES ? await env.FILES.get(row.object_key) : null;
  if (!object) return jsonResponse({ error: "ไม่พบรูปโปรไฟล์" }, 404);
  return new Response(object.body, {
    headers: { "Content-Type": row.content_type, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" },
  });
}

async function ownerOnly(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user) return { error: jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401) };
  if (user.impersonator) return { error: jsonResponse({ error: "เปลี่ยนรูปโปรไฟล์ได้เฉพาะเจ้าของบัญชี" }, 403) };
  if (!env.FILES) return { error: jsonResponse({ error: "ยังไม่ได้ตั้งค่าที่เก็บไฟล์" }, 503) };
  await ensureAvatarTable(env);
  return { user };
}

async function handlePut(request, env) {
  const { user, error } = await ownerOnly(request, env);
  if (error) return error;
  const type = String(request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
  if (!TYPES[type]) return jsonResponse({ error: "รองรับเฉพาะรูป JPG, PNG หรือ WebP" }, 415);
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > AVATAR_MAX_BYTES) return jsonResponse({ error: "รูปใหญ่เกินไป" }, 413);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (!bytes.length || bytes.length > AVATAR_MAX_BYTES) return jsonResponse({ error: bytes.length ? "รูปใหญ่เกินไป" : "ไม่พบไฟล์รูป" }, bytes.length ? 413 : 400);
  if (!matchesType(bytes, type)) return jsonResponse({ error: "ไฟล์ไม่ใช่รูปภาพที่รองรับ" }, 415);
  const old = await env.DB.prepare("SELECT object_key FROM user_avatars WHERE user_id = ?").bind(user.id).first();
  const key = `avatars/${user.id}-${Date.now()}.${TYPES[type]}`;
  await env.FILES.put(key, bytes, { httpMetadata: { contentType: type }, customMetadata: { uploadedBy: String(user.id), kind: "avatar" } });
  await env.DB.prepare(`INSERT INTO user_avatars (user_id, object_key, content_type, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(user_id) DO UPDATE SET object_key = excluded.object_key, content_type = excluded.content_type, updated_at = excluded.updated_at`)
    .bind(user.id, key, type).run();
  if (old && old.object_key !== key) await env.FILES.delete(old.object_key).catch(() => {});
  return jsonResponse({ ok: true, avatar: await avatarUrl(env, user.id) });
}

async function handleDelete(request, env) {
  const { user, error } = await ownerOnly(request, env);
  if (error) return error;
  const old = await env.DB.prepare("DELETE FROM user_avatars WHERE user_id = ? RETURNING object_key").bind(user.id).first();
  if (old) await env.FILES.delete(old.object_key).catch(() => {});
  return jsonResponse({ ok: true, avatar: null });
}

export async function handleAvatarRoute(request, env, pathname, method) {
  const m = pathname.match(/^\/api\/avatar\/(\d{1,10})$/);
  if (m && method === "GET") return handleGet(request, env, Number(m[1]));
  if (pathname === "/api/me/avatar") {
    if (method === "PUT") return handlePut(request, env);
    if (method === "DELETE") return handleDelete(request, env);
    return jsonResponse({ error: "Method not allowed" }, 405);
  }
  return null;
}
