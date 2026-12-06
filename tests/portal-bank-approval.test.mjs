import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { signJWT } from "../src/lib/crypto.js";
import { handlePortalRoute } from "../src/routes/portal.js";

const secret = "portal-bank-approval-test";

function d1(db) {
  function prepare(sql) {
    let args = [];
    return {
      bind(...values) { args = values; return this; },
      async first() { return db.prepare(sql).get(...args) || null; },
      async all() { return { results: db.prepare(sql).all(...args) }; },
      async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
    };
  }
  return {
    prepare,
    async batch(items) {
      db.exec("BEGIN");
      try { const out = []; for (const i of items) out.push(await i.run()); db.exec("COMMIT"); return out; }
      catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  };
}

function fixture() {
  const sys = new DatabaseSync(":memory:");
  sys.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT,full_name TEXT,role TEXT,status TEXT,created_at TEXT);
    INSERT INTO users VALUES (1,'admin@x','ผู้ดูแล','superadmin','active','2026-01-01'),
      (2,'new@x','ครูใหม่','teacher','active','2026-01-01'),(3,'old@x','ครูเดิม','teacher','active','2026-01-01');`);
  const bank = new DatabaseSync(":memory:");
  bank.exec(`CREATE TABLE users(id TEXT PRIMARY KEY,username TEXT NOT NULL UNIQUE,password_hash TEXT NOT NULL,display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'TELLER',active INTEGER NOT NULL DEFAULT 1,classroom TEXT,created_at INTEGER NOT NULL,last_login_at INTEGER);
    CREATE TABLE user_permissions(user_id TEXT NOT NULL,permission TEXT NOT NULL,granted INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(user_id,permission));
    CREATE TABLE settings(setting_key TEXT PRIMARY KEY,setting_value TEXT);
    CREATE TABLE audit_log(id TEXT PRIMARY KEY,user_id TEXT,action TEXT,entity_type TEXT,entity_id TEXT,detail_json TEXT,created_at INTEGER);
    INSERT INTO users VALUES ('USR-OLD','old@x','x','ครูเดิม','TEACHER',1,'',1,NULL);`);
  return { JWT_SECRET: secret, DB: d1(sys), BANK_DB: d1(bank), bank };
}

async function call(env, userId, path, method = "GET", body) {
  const token = await signJWT({ sub: userId }, secret);
  const request = new Request(`https://system.banpadengschool.ac.th${path}`, {
    method, headers: { Cookie: `bpd_session=${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const res = await handlePortalRoute(request, env, new URL(request.url).pathname, method, {});
  const type = res.headers.get("content-type") || "";
  return { status: res.status, location: res.headers.get("location"), body: type.includes("json") ? await res.json() : await res.text() };
}

test("every teacher sees the bank icon; first visit without a bank account waits for superadmin approval", async () => {
  const env = fixture();
  const apps = await call(env, 2, "/api/portal/apps");
  assert.equal(apps.body.apps.bank, true);

  const first = await call(env, 2, "/api/bank-sso");
  assert.equal(first.status, 200);
  assert.match(first.body, /รอผู้ดูแลระบบอนุมัติ/);
  assert.equal(env.bank.prepare("SELECT COUNT(*) n FROM users").get().n, 1, "no bank user before approval");

  const adminApps = await call(env, 1, "/api/portal/apps");
  assert.equal(adminApps.body.bank_requests, 1);
  const list = await call(env, 1, "/api/portal/bank-links");
  assert.deepEqual(list.body.requests.map((r) => [r.system_user_id, r.status]), [[2, "PENDING"]]);

  assert.equal((await call(env, 2, "/api/portal/bank-links", "POST", { action: "approve", system_user_id: 2 })).status, 403);
  const ok = await call(env, 1, "/api/portal/bank-links", "POST", { action: "approve", system_user_id: 2 });
  assert.equal(ok.status, 200);
  const created = env.bank.prepare("SELECT * FROM users WHERE id = ?").get(ok.body.bank_user_id);
  assert.equal(created.role, "VIEWER");
  assert.equal(created.username, "new@x");
  const perms = env.bank.prepare("SELECT permission FROM user_permissions WHERE user_id = ? AND granted = 1 ORDER BY permission").all(created.id).map((r) => r.permission);
  assert.deepEqual(perms, ["CAN_VIEW_ALL_STUDENTS", "CAN_VIEW_TRANSACTIONS"]);

  const after = await call(env, 2, "/api/bank-sso");
  assert.equal(after.status, 302);
  assert.match(after.location, /^https:\/\/bank\.banpadengschool\.ac\.th\/sso\?code=/);
  assert.equal((await call(env, 1, "/api/portal/apps")).body.bank_requests, 0);
});

test("existing bank users still link by email and rejected requests are told so", async () => {
  const env = fixture();
  assert.equal((await call(env, 3, "/api/bank-sso")).status, 302);
  await call(env, 2, "/api/bank-sso");
  assert.equal((await call(env, 1, "/api/portal/bank-links", "POST", { action: "reject", system_user_id: 2 })).status, 200);
  const again = await call(env, 2, "/api/bank-sso");
  assert.equal(again.status, 403);
  assert.match(again.body, /ไม่ได้รับอนุมัติ/);
});
