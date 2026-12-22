import assert from "node:assert/strict";
import { test } from "node:test";
import { readAnswers, report, stats, openState } from "../src/survey/model.js";
import { setup } from "./survey-helpers.mjs";
const realFetch = globalThis.fetch;
function resend(reply) { const calls = []; globalThis.fetch = async (u, o) => { calls.push({ u, body: JSON.parse(o.body), key: o.headers["Idempotency-Key"] }); return reply(calls.length); }; return calls; }
const ok = () => Response.json({ id: "x" });
test.afterEach(() => { globalThis.fetch = realFetch; });

test("สถิติ: S.D. ตัวอย่าง และแปลผลตามเกณฑ์", () => {
  assert.deepEqual(stats([5, 4, 3]), { n: 3, mean: 4, sd: 1, level: "มาก" });
  assert.equal(stats([5, 5, 5, 4, 4, 4]).level, "มาก"); // 4.50
  assert.equal(stats([]).mean, null);
  const r = report([{ id: "s", type: "section", text: "ก" }, { id: "a", type: "rating", text: "x" }], [{ a: 5 }, { a: 3 }, {}]);
  assert.equal(r.items[0].stats.mean, 4); assert.equal(r.items[1].n, 2);
});
test("เวลาเปิด–ปิดเป็นเวลาไทย และคำตอบแปลกปลอมไม่ถูกนับ", () => {
  const f = { status: "open", settings: { opens_at: "2026-12-22T08:00", closes_at: "2026-12-22T16:00" } };
  assert.equal(openState(f, Date.parse("2026-12-22T00:59:00Z")), "early");
  assert.equal(openState(f, Date.parse("2026-12-22T01:01:00Z")), "open");
  assert.equal(openState(f, Date.parse("2026-12-22T09:01:00Z")), "closed");
  assert.throws(() => readAnswers([{ id: "a", type: "rating", text: "x", required: true }], { a: 9 }), /ยังไม่ได้ตอบ/);
});
const sat = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [`q${i}`, 5]));

test("ตอบแล้วส่งเกียรติบัตรแนบ PDF ครั้งเดียว ตอบซ้ำไม่ได้ ส่งใหม่ใช้คีย์ใหม่", async () => {
  const s = await setup(), k = await s.login(1), f = await s.make(k, "satisfaction"), calls = resend(ok);
  const body = { audience: "public", name: "สมชาย <b>ใจดี", email: "A@x.co", answers: sat };
  const r = await s.call(`/api/survey/f/${f.slug}`, "POST", body); assert.equal(r.data.cert, "issued");
  await s.settle(); await s.queue();
  assert.equal(calls.length, 1); assert.deepEqual(calls[0].body.to, ["a@x.co"]);
  assert.equal(Buffer.from(calls[0].body.attachments[0].content, "base64").subarray(0, 5).toString(), "%PDF-");
  assert.ok(!calls[0].body.html.includes("<b>ใจดี")); assert.equal(s.cert().mail_status, "sent");
  assert.equal((await s.call(`/api/survey/f/${f.slug}`, "POST", body)).status, 409);
  await s.call(`/api/survey/forms/${f.id}/certs`, "POST", { action: "resend", ids: [s.cert().id] }, k); await s.settle();
  assert.equal(calls.length, 2); assert.notEqual(calls[0].key, calls[1].key);
});
test("ครบโควตา/429/อีเมลผิด จัดการถูกต้อง", async () => {
  const s = await setup(), k = await s.login(1), f = await s.make(k, "satisfaction");
  const send = async (e) => { await s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "public", name: "ชื่อ", email: e, answers: sat }); await s.settle(); return s.cert(); };
  resend(() => Response.json({ name: "rate_limit_exceeded" }, { status: 429 }));
  let c = await send("a@x.co"); assert.equal(c.mail_status, "queued"); assert.equal(c.attempts, 0);
  resend(() => Response.json({ name: "validation_error" }, { status: 422 }));
  assert.equal((await send("b@x.co")).mail_status, "failed");
  s.env.SURVEY_MAIL_DAILY_LIMIT = "0"; const calls = resend(ok);
  c = await send("c@x.co"); assert.equal(c.mail_status, "queued"); assert.equal(calls.length, 0);
  assert.equal(c.next_at % 86400, 300); assert.ok(c.next_at > Date.now() / 1000);
});
test("เกณฑ์คะแนน: ไม่ผ่านไม่ได้ใบ ทำใหม่จนผ่านแล้วได้ใบเดียว และไม่ส่งเฉลยให้ผู้ตอบ", async () => {
  const s = await setup(), k = await s.login(1), f = await s.make(k, "quiz"); resend(ok);
  const go = (a) => s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "public", name: "ชื่อ", email: "a@x.co", answers: { q1: a } });
  let r = await go(2); assert.equal(r.data.passed, false); assert.equal(r.data.cert, undefined);
  r = await go(0); assert.equal(r.data.passed, true); assert.equal(r.data.cert, "issued");
  assert.equal((await go(0)).status, 409);
  assert.ok(!("correct" in (await s.call(`/api/survey/f/${f.slug}`)).data.questions[0]));
});
test("รออนุมัติ: ยังเปิดใบไม่ได้จนอนุมัติ และครูอื่นอนุมัติไม่ได้ เลขที่ไม่ซ้ำ", async () => {
  const s = await setup(), k = await s.login(1), k2 = await s.login(2), f = await s.make(k, "satisfaction", { issue: "approval" }); resend(ok);
  for (const e of ["a@x.co", "b@x.co"]) assert.equal((await s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "public", name: "ชื่อ", email: e, answers: sat })).data.cert, "pending");
  const token = s.cert().token; assert.equal((await s.call(`/c/${token}`)).status, 404);
  assert.equal((await s.call(`/api/survey/forms/${f.id}/certs`, "POST", { action: "approve", ids: [1, 2] }, k2)).status, 403);
  assert.equal((await s.call(`/api/survey/forms/${f.id}/certs`, "POST", { action: "approve", ids: [1, 2] }, k)).data.done, 2);
  assert.equal((await s.call(`/api/survey/forms/${f.id}/certs`, "POST", { action: "approve", ids: [1, 2] }, k)).data.done, 0);
  await s.settle(); assert.equal((await s.call(`/c/${token}`)).status, 200); assert.equal(s.cert().n, 2);
});
test("นักเรียนต้องยืนยันเลขประจำตัว · รายชื่อไม่ส่งเลขออกไป · ออกจาก portal แล้วใช้ต่อไม่ได้", async () => {
  const s = await setup(), k = await s.login(1), f = await s.make(k, "satisfaction", { audiences: ["student"] }); resend(ok);
  const list = await s.call(`/api/survey/f/${f.slug}/students?g=${encodeURIComponent("ป.6")}&c=1`); assert.deepEqual(list.data.students, [{ id: 5, name: "เด็กหญิงผึ้ง ดี" }]);
  const go = (c) => s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "student", student_id: 5, student_code: c, answers: sat });
  assert.equal((await go("0000")).status, 400); assert.equal((await go("1234")).data.cert, "issued");
  assert.equal((await s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "public", name: "ชื่อ", email: "a@x.co", answers: sat })).status, 400);
  const full = (await s.call(`/api/survey/forms/${f.id}`, "GET", null, k)).data;
  assert.equal((await s.call(`/api/survey/forms/${f.id}`, "PUT", { ...full, questions: full.questions.slice(1) }, k)).status, 409);
  s.env.DB.raw.exec("UPDATE auth_sessions SET revoked_at='x' WHERE id='s1'");
  assert.equal((await s.call("/api/survey/me", "GET", null, k)).status, 401);
});
test("ผู้ชมภายนอกและผู้ไม่ล็อกอินเข้าส่วนครูไม่ได้ · ข้ามโดเมนไม่ได้ · เมนูอยู่ในระบบสนับสนุน", async () => {
  const s = await setup();
  assert.equal((await s.call("/api/survey/me", "GET", null, await s.login(3))).status, 401);
  assert.equal((await s.call("/api/survey/forms")).status, 401);
  const { handleSurveyRoute } = await import("../src/survey/routes.js");
  assert.equal((await handleSurveyRoute(new Request("https://system.banpadengschool.ac.th/api/survey/forms", { method: "POST", headers: { origin: "https://evil.example" }, body: "{}" }), s.env, {}, "/api/survey/forms", "POST")).status, 403);
  assert.equal(await handleSurveyRoute(new Request("https://x/forms/a.pdf"), s.env, {}, "/forms/a.pdf", "GET"), null);
  const { readFileSync } = await import("node:fs"), dash = readFileSync(new URL("../public/dashboard.html", import.meta.url), "utf8");
  const at = dash.indexOf('data-page="survey"'); assert.ok(at > dash.indexOf('nav-label">ระบบสนับสนุน') && at < dash.indexOf("บริหารระบบ</div>"));
});
