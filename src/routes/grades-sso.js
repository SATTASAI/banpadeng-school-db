// เปิดระบบรายงานผลการเรียน (grades.banpadengschool.ac.th) จาก system โดยไม่ต้องล็อกอินซ้ำ
// system ออกรหัสใช้ครั้งเดียว (อายุ 60 วินาที) เก็บใน D1 ที่ใช้ร่วมกัน → grades /sso แลกเป็น session ของตัวเอง
// ยังไม่ล็อกอิน system → ไปหน้าเข้าสู่ระบบของ system แล้วกลับมาที่นี่ (ล็อกอินครั้งเดียวใช้ได้ทุกระบบ)
import { getCurrentUser } from "../lib/auth.js";
import { ensureSsoParentTable, parentStatements, portalSid } from "../lib/sso-parent.js";

const GRADES_ORIGIN = "https://grades.banpadengschool.ac.th";

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function handleGradesSsoRoute(request, env, pathname, method) {
  if (pathname !== "/api/grades-sso" || method !== "GET") return null;
  const current = await getCurrentUser(request, env);
  const user = current?.impersonator || current; // โหมดมุมมองบุคคลอื่น → ใช้บัญชีจริงของผู้ดูแล
  if (!user) return ssoLoginRedirect(request);
  // ผู้ชมภายนอกเข้าดูรายงานภาพรวมผ่าน portal ได้ (ระบบผลการเรียนไม่มีหน้าล็อกอินของตัวเองแล้ว · จำกัดสิทธิ์ที่ grades)
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS grades_sso_codes (
    code_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, session_version INTEGER NOT NULL,
    expires_at INTEGER NOT NULL)`).run();
  const code = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const now = Math.floor(Date.now() / 1000);
  const codeHash = await sha256Hex(code);
  await ensureSsoParentTable(env);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM grades_sso_codes WHERE expires_at < ?").bind(now),
    env.DB.prepare("INSERT INTO grades_sso_codes (code_hash, user_id, session_version, expires_at) VALUES (?, ?, ?, ?)")
      .bind(codeHash, user.id, Number(user.session_version ?? 1), now + 60),
    ...parentStatements(env, codeHash, portalSid(current), now),
  ]);
  return new Response(null, { status: 302, headers: { Location: `${GRADES_ORIGIN}/sso?code=${code}`, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

// ยังไม่ได้ล็อกอิน system: ส่งไปหน้าเข้าสู่ระบบ แล้วให้หน้า login พากลับมาที่เส้นทาง SSO เดิม
export function ssoLoginRedirect(request) {
  const url = new URL(request.url);
  const next = url.pathname + (url.searchParams.get("to") === "plans" ? "?to=plans" : "");
  return new Response(null, { status: 302, headers: { Location: `/login.html?next=${encodeURIComponent(next)}`, "Cache-Control": "no-store" } });
}
