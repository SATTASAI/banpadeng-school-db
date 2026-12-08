// portal: popup รีวิวระบบ (ดาว 1–5 + ข้อความไม่บังคับ) · ไว้ทีหลัง = ซ่อนถึงวันถัดไป · แอดมินดูสรุป
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { signJWT } from "../src/lib/crypto.js";
import { handlePortalRoute } from "../src/routes/portal.js";

const secret = "portal-review-test";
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
  return { prepare, async batch(items) { const out = []; for (const i of items) out.push(await i.run()); return out; } };
}
function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT,full_name TEXT,role TEXT,status TEXT,created_at TEXT);
    INSERT INTO users VALUES (1,'a@x','ผู้ดูแล','superadmin','active','2026-01-01'),(2,'t@x','ครูหนึ่ง','teacher','active','2026-01-01'),
      (3,'u@x','ครูสอง','teacher','active','2026-01-01'),(4,'v@x','ผู้ชม','viewer','active','2026-01-01');`);
  return { JWT_SECRET: secret, DB: d1(db), db };
}
async function call(env, userId, path, method = "GET", body) {
  const token = await signJWT({ sub: userId }, secret);
  const request = new Request(`https://system.banpadengschool.ac.th${path}`, {
    method, headers: { Cookie: `bpd_session=${token}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined,
  });
  const res = await handlePortalRoute(request, env, new URL(request.url).pathname, method, {});
  return { status: res.status, body: await res.json() };
}

test("popup ขึ้นครั้งแรก · ไว้ทีหลังซ่อนถึงวันถัดไป · ส่งแล้วไม่ขึ้นอีก", async () => {
  const env = fixture();
  assert.equal((await call(env, 2, "/api/portal/apps")).body.review_prompt, true);
  assert.equal((await call(env, 2, "/api/portal/review", "POST", { later: true })).status, 200);
  assert.equal((await call(env, 2, "/api/portal/apps")).body.review_prompt, false, "วันเดียวกันไม่ขึ้น");
  env.db.prepare("UPDATE portal_reviews SET snoozed_until = '2000-01-01' WHERE user_id = 2").run();
  assert.equal((await call(env, 2, "/api/portal/apps")).body.review_prompt, true, "วันถัดไปขึ้นอีก");

  assert.equal((await call(env, 2, "/api/portal/review", "POST", { rating: 0 })).status, 400);
  assert.equal((await call(env, 2, "/api/portal/review", "POST", { rating: 6 })).status, 400);
  assert.equal((await call(env, 2, "/api/portal/review", "POST", { rating: 4, comment: "x".repeat(1001) })).status, 400);
  assert.equal((await call(env, 2, "/api/portal/review", "POST", { rating: 4, comment: "  ใช้ง่าย  " })).status, 201);
  assert.equal((await call(env, 2, "/api/portal/apps")).body.review_prompt, false);
  await call(env, 2, "/api/portal/review", "POST", { later: true });
  assert.equal(env.db.prepare("SELECT rating FROM portal_reviews WHERE user_id = 2").get().rating, 4, "ไว้ทีหลังไม่ลบรีวิวที่ส่งแล้ว");
  env.db.prepare("UPDATE portal_reviews SET snoozed_until = '2000-01-01' WHERE user_id = 2").run();
  assert.equal((await call(env, 2, "/api/portal/apps")).body.review_prompt, false);
});

test("ผู้ชมภายนอกไม่ขึ้น popup และรีวิวไม่ได้", async () => {
  const env = fixture();
  assert.equal((await call(env, 4, "/api/portal/apps")).body.review_prompt, false);
  assert.equal((await call(env, 4, "/api/portal/review", "POST", { rating: 5 })).status, 403);
});

test("แอดมินดูสรุปดาวเฉลี่ย + รายการ · ครูดูไม่ได้", async () => {
  const env = fixture();
  await call(env, 2, "/api/portal/review", "POST", { rating: 5, comment: "ดีมาก" });
  await call(env, 3, "/api/portal/review", "POST", { rating: 2 });
  await call(env, 1, "/api/portal/review", "POST", { later: true });
  assert.equal((await call(env, 2, "/api/portal/reviews")).status, 403);
  const r = await call(env, 1, "/api/portal/reviews");
  assert.equal(r.status, 200);
  assert.equal(r.body.count, 2);
  assert.equal(r.body.average, 3.5);
  assert.deepEqual(r.body.stars, [0, 1, 0, 0, 1]);
  assert.deepEqual(r.body.items.map((i) => i.full_name).sort(), ["ครูสอง", "ครูหนึ่ง"]);
  assert.equal((await call(env, 1, "/api/portal/apps")).body.review_admin, true);
  assert.equal((await call(env, 2, "/api/portal/apps")).body.review_admin, false);
});

test("หน้า portal มี popup ปุ่มไว้ทีหลัง และลิงก์ผลรีวิวสำหรับแอดมิน", () => {
  const html = readFileSync(new URL("../public/portal.html", import.meta.url), "utf8");
  assert.match(html, /id="reviewLater"/);
  assert.match(html, /review_prompt/);
  assert.match(html, /portal-reviews\.html/);
  const page = readFileSync(new URL("../public/portal-reviews.html", import.meta.url), "utf8");
  assert.match(page, /\/api\/portal\/reviews/);
});
