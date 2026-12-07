// session เดียวกับ portal: รหัส SSO ทุกระบบผูก session portal (sso_code_parents) · School Notify เข้าผ่าน portal เฉพาะแอดมิน
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { signJWT } from "../src/lib/crypto.js";
import { handlePortalRoute } from "../src/routes/portal.js";
import { handleGradesSsoRoute } from "../src/routes/grades-sso.js";

const secret = "portal-sso-parent-test";
function d1(db) {
  const prepare = (sql) => { let args = []; return {
    bind(...v) { args = v; return this; },
    async first() { return db.prepare(sql).get(...args) || null; },
    async all() { return { results: db.prepare(sql).all(...args) }; },
    async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; } }; };
  return { prepare, async batch(items) { const out = []; for (const i of items) out.push(await i.run()); return out; } };
}
function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT,full_name TEXT,role TEXT,status TEXT,created_at TEXT,session_version INTEGER DEFAULT 1);
    INSERT INTO users(id,email,full_name,role,status,created_at) VALUES (1,'admin@x','ผู้ดูแล','superadmin','active','2026-01-01'),(2,'t@x','ครู','teacher','active','2026-01-01');
    CREATE TABLE auth_sessions (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, app TEXT, device_hash TEXT, device_label TEXT, user_agent TEXT, ip_address TEXT, country TEXT,
      created_at TEXT DEFAULT (datetime('now')), last_seen_at TEXT DEFAULT (datetime('now')), revoked_at TEXT, revoked_reason TEXT);
    INSERT INTO auth_sessions (id, user_id, app) VALUES ('sid-admin', 1, 'system'), ('sid-teacher', 2, 'system');`);
  return { db, env: { JWT_SECRET: secret, DB: d1(db) } };
}
async function req(path, userId, sid) {
  const token = await signJWT({ sub: userId, sv: 1, sid }, secret);
  return new Request(`https://system.banpadengschool.ac.th${path}`, { headers: { Cookie: `bpd_session=${token}` } });
}
const parentOf = (db, location) => {
  const code = new URL(location).searchParams.get("code");
  return db.prepare("SELECT parent_sid FROM sso_code_parents WHERE code_hash = ?").get(createHash("sha256").update(code).digest("hex"))?.parent_sid;
};

test("SSO ไประบบอื่นผูกรหัสกับ session portal", async () => {
  const { db, env } = fixture();
  const r = await handleGradesSsoRoute(await req("/api/grades-sso", 2, "sid-teacher"), env, "/api/grades-sso", "GET");
  assert.equal(r.status, 302);
  assert.match(r.headers.get("Location"), /^https:\/\/grades\.banpadengschool\.ac\.th\/sso\?code=[0-9a-f]{64}$/);
  assert.equal(parentOf(db, r.headers.get("Location")), "sid-teacher");
});

test("School Notify: เฉพาะแอดมิน · รหัสในฐานกลางผูก session portal", async () => {
  const { db, env } = fixture();
  const ok = await handlePortalRoute(await req("/api/notify-sso", 1, "sid-admin"), env, "/api/notify-sso", "GET", {});
  assert.equal(ok.status, 302);
  const loc = ok.headers.get("Location");
  assert.match(loc, /^https:\/\/notify\.banpadengschool\.ac\.th\/sso\?code=[0-9a-f]{64}$/);
  assert.equal(parentOf(db, loc), "sid-admin");
  assert.equal(db.prepare("SELECT COUNT(*) n FROM notify_sso_codes WHERE user_id = 1").get().n, 1);
  const teacher = await handlePortalRoute(await req("/api/notify-sso", 2, "sid-teacher"), env, "/api/notify-sso", "GET", {});
  assert.equal(teacher.status, 403);
});

test("หน้าออกจากระบบกลาง: ยกเลิก session portal แล้วไปหน้า login (ออกจากกรอบแอปได้)", () => {
  const html = readFileSync(new URL("../public/logout.html", import.meta.url), "utf8");
  assert.match(html, /fetch\('\/api\/auth\/logout',\{method:'POST'/);
  assert.match(html, /window\.top\.location\.origin===location\.origin/);
  assert.match(html, /location\.replace\('\/login\.html'\)/);
});
