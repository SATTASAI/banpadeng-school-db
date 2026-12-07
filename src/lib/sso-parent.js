// session เดียวกับ portal: ทุกครั้งที่ออกรหัส SSO ไประบบอื่น บันทึก parent_sid = id ของ session portal (auth_sessions)
// ลง sso_code_parents (ตารางของ system ในฐานกลาง) · ระบบปลายทางลบแถวตอนแลกรหัส แล้วผูก session ของตัวเองกับ parent_sid
// และตรวจทุกคำขอว่า session portal ยังไม่ถูกยกเลิก → ออกจากระบบที่ portal = ออกทุกระบบ
const ready = new WeakMap();
export function ensureSsoParentTable(env) {
  let p = ready.get(env.DB);
  if (!p) {
    p = env.DB.prepare(`CREATE TABLE IF NOT EXISTS sso_code_parents (
      code_hash TEXT PRIMARY KEY, parent_sid TEXT NOT NULL, expires_at INTEGER NOT NULL)`).run()
      .catch((e) => { ready.delete(env.DB); throw e; });
    ready.set(env.DB, p);
  }
  return p;
}

// id session portal ของผู้ใช้ปัจจุบัน (โหมดมุมมองบุคคลอื่นใช้ session เดียวกัน)
export function portalSid(current) {
  return current?.session_id || current?.impersonator?.session_id || null;
}

// คำสั่งสำหรับ batch: ล้างแถวหมดอายุ + ผูกรหัสกับ session portal (อายุเท่ารหัส 60 วินาที) · ไม่มี sid = ไม่ผูก (ปลายทางปฏิเสธ)
export function parentStatements(env, codeHash, sid, nowSeconds) {
  const out = [env.DB.prepare("DELETE FROM sso_code_parents WHERE expires_at < ?").bind(nowSeconds)];
  if (sid) out.push(env.DB.prepare("INSERT INTO sso_code_parents (code_hash, parent_sid, expires_at) VALUES (?, ?, ?)").bind(codeHash, String(sid), nowSeconds + 60));
  return out;
}
