import assert from "node:assert/strict";
import { test } from "node:test";
import { readAnswers, report, stats, openState } from "../src/survey/model.js";
import { fakeDrive, setup } from "./survey-helpers.mjs";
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
  const at = dash.indexOf('data-page="survey"'); assert.ok(at > dash.indexOf('nav-label">โครงการและประเมินผล') && at < dash.indexOf("บริหารระบบ</div>"));
});
test("ลายเซ็น ผอ.: ครูใช้ได้ทันที บันทึกผู้ใช้ และใบเดิมไม่เปลี่ยนเมื่อเปลี่ยน ผอ.", async () => {
  const s = await setup(), k = await s.login(1), f = await s.make(k, "satisfaction"), url = `/api/survey/forms/${f.id}`; resend(ok);
  const load = async () => (await s.call(url, "GET", null, k)).data;
  const put = (x) => s.call(url, "PUT", x, k), withSign = (x) => ({ ...x, cert: { ...x.cert, fields: [...x.cert.fields, { type: "sign", x: 0.5, y: 0.8, size: 130 }] } });
  let cur = await load(); assert.equal(cur.director, null); assert.equal((await put(withSign(cur))).status, 400);
  const raw = s.env.DB.raw;
  raw.exec(`INSERT INTO users(id,email,full_name,role,status,session_version) VALUES(9,'d@x.co','ผอ เดิม','executive','active',1);
    INSERT INTO personnel_records(id,full_name,normalized_name,position,status) VALUES(90,'นายผอ เดิม','นายผอ เดิม','ผู้อำนวยการโรงเรียน','active'); INSERT INTO personnel_accounts(personnel_id,user_id) VALUES(90,9);`);
  raw.prepare("INSERT INTO teacher_signatures(user_id,data_url,locked) VALUES(9,?,1)").run(`data:image/png;base64,${s.png.toString("base64")}`);
  cur = await load(); assert.deepEqual(cur.director, { name: "นายผอ เดิม", ratio: 1 });
  assert.equal((await put(withSign(cur))).status, 200); await put(await load());
  const logs = raw.prepare("SELECT user_id,resource_id FROM audit_logs WHERE resource='director_signature'").all();
  assert.equal(logs.length, 1); assert.equal(logs[0].user_id, 1);
  assert.equal((await s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "public", name: "ชื่อ", email: "a@x.co", answers: sat })).data.cert, "issued");
  await s.settle(); assert.equal(s.cert().mail_status, "sent");
  raw.exec("UPDATE personnel_records SET full_name='นางคนใหม่' WHERE id=90");
  cur = await load(); await put(cur); assert.equal((await load()).cert.sign.name, "นายผอ เดิม");
  const { data: c } = await s.call("/api/survey/forms", "POST", { copy_of: f.id }, k);
  const copy = (await s.call(`/api/survey/forms/${c.id}`, "GET", null, k)).data; assert.equal(copy.cert.sign, null);
  await s.call(`/api/survey/forms/${c.id}`, "PUT", { ...copy, status: "open" }, k);
  assert.equal((await s.call(`/api/survey/forms/${c.id}`, "GET", null, k)).data.cert.sign.name, "นางคนใหม่");
  s.files.delete((await load()).cert.sign.key); assert.equal((await s.call(`/c/${s.cert().token}.pdf`)).status, 500);
});
test("ฟอนต์ทุกแบบมีไฟล์ครบ พร้อมสัญญาอนุญาต และฟอนต์น้ำหนักเดียวไม่ถูกตั้งเป็นตัวหนา", async () => {
  const { existsSync } = await import("node:fs"), { FONTS, hasBold } = await import("../public/survey/fonts.js"), { cleanCert } = await import("../src/survey/model.js");
  const has = (n) => existsSync(new URL(`../public/survey/fonts/${n}`, import.meta.url));
  assert.equal(new Set(FONTS).size, FONTS.length);
  for (const id of FONTS) { assert.ok(has(`${id}-Regular.ttf`), id); assert.equal(has(`${id}-Bold.ttf`), hasBold(id), id); assert.ok(has(`${id}-OFL.txt`) || has(`${id.toLowerCase()}-OFL.txt`), `license ${id}`); }
  const f = (font) => cleanCert({ fields: [{ type: "text", text: "x", font, bold: true }] }).fields[0];
  assert.equal(f("Itim").bold, false); assert.equal(f("Kanit").bold, true); assert.equal(f("../x").font, "Sarabun");
});
test("ระยะบรรทัด/ช่องไฟ: ฟอร์มเดิมได้ค่าเริ่มต้น และจำกัดช่วงค่า", async () => {
  const { cleanCert } = await import("../src/survey/model.js"), f = (x) => { const { lh, ls } = cleanCert({ fields: [{ type: "text", text: "x", ...x }] }).fields[0]; return [lh, ls]; };
  assert.deepEqual(f({}), [1.5, 0]); assert.deepEqual(f({ lh: 2, ls: 0.05 }), [2, 0.05]); assert.deepEqual(f({ lh: 99, ls: -9 }), [4, -0.1]); assert.deepEqual(f({ lh: "x", ls: null }), [1.5, 0]);
});
test("เกียรติบัตรของฉัน: เก็บอัตโนมัติลง Drive ตามชื่อครู เห็นเฉพาะเจ้าของ Drive ล่มแล้วส่งต่อ ลบแล้วไม่กลับมา", async () => {
  const drive = fakeDrive(), s = await setup(drive), k = await s.login(1), k2 = await s.login(2), A = "/api/my-certificates"; resend(ok);
  const f = await s.make(k, "satisfaction", { audiences: ["public", "staff"], category: "อบรม/สัมมนา", event_date: "2026-12-20" });
  const go = (b, c) => s.call(`/api/survey/f/${f.slug}`, "POST", { answers: sat, ...b }, c), mine = async (c) => (await s.call(A, "GET", null, c)).data.certificates;
  drive.down = true; await go({ audience: "staff" }, k); await s.settle();
  let [c] = await mine(k); assert.equal(c.in_drive, false); assert.equal(c.category, "อบรม/สัมมนา"); assert.equal(c.issued_on, "2026-12-20");
  assert.equal((await s.call(`${A}/${c.id}/file`, "GET", null, k)).headers.get("content-type"), "application/pdf"); // เปิดได้แม้ยังไม่เข้า Drive
  drive.down = false; s.env.SURVEY_DB.raw.exec("UPDATE my_certificates SET next_at = 0"); await s.queue(); await s.queue();
  [c] = await mine(k); assert.equal(c.in_drive, true); assert.equal(drive.uploads, 1);
  assert.ok([...drive.items.keys()].some((id) => /^เกียรติบัตร\/ครูหนึ่ง\/2026-12-20 .*\.pdf$/.test(drive.path(id))));
  // ตอบผ่านลิงก์ด้วยอีเมลบัญชีครูสอง → เข้าบัญชีครูสอง · อีเมลอื่นไม่เข้าใคร
  await go({ audience: "public", name: "ครูสอง", email: "B@x.co" }); await go({ audience: "public", name: "คนนอก", email: "z@x.co" }); await s.settle();
  assert.equal((await mine(k2)).length, 1); assert.equal((await mine(k)).length, 1); assert.equal(s.env.SURVEY_DB.raw.prepare("SELECT COUNT(*) n FROM cert_filed").get().n, 3);
  for (const [m, x] of [["GET", "/file"], ["GET", "/thumb"], ["PUT", ""], ["DELETE", ""]]) assert.equal((await s.call(`${A}/${c.id}${x}`, m, m === "PUT" ? { title: "x", issued_on: "2026-01-01" } : null, k2)).status, 404);
  assert.equal((await s.call(A)).status, 401); assert.equal((await s.call(A, "GET", null, await s.login(3))).status, 401);
  assert.equal((await s.call(`${A}/${c.id}`, "DELETE", null, k)).status, 200); await s.queue(); assert.equal((await mine(k)).length, 0);
  assert.equal([...drive.items.values()].filter((x) => x.trashed).length, 1);
});
test("เกียรติบัตรของฉัน: อัปโหลดเอง หมวดใหม่ ตรวจชนิดไฟล์ และสร้างโฟลเดอร์ใหม่เมื่อของเดิมหาย", async () => {
  const drive = fakeDrive(), s = await setup(drive), k = await s.login(1), A = "/api/my-certificates";
  const up = (d, bytes = new Uint8Array(s.png)) => s.call(A, "POST", bytes, k, { "X-Cert-Meta": encodeURIComponent(JSON.stringify(d)) }), d = { title: "อบรม/AI", category: "คอมพิวเตอร์", issued_on: "2026-11-01", issuer: "สพฐ." };
  assert.equal((await up(d, new Uint8Array(Buffer.from("<html>")))).status, 400); assert.equal((await up({ ...d, title: "" })).status, 400); assert.equal((await up({ ...d, issued_on: "x" })).status, 400);
  const { data: { certificate: c } } = await up(d); assert.equal(c.mime, "image/png"); assert.equal(c.auto, false);
  assert.ok((await s.call(A, "GET", null, k)).data.categories.includes("คอมพิวเตอร์"));
  assert.deepEqual(Buffer.from(await (await s.call(`${A}/${c.id}/file`, "GET", null, k)).data.arrayBuffer()).subarray(0, 4), s.png.subarray(0, 4));
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 1]); assert.equal((await s.call(`${A}/${c.id}/thumb`, "PUT", new Uint8Array(s.png), k)).status, 400); assert.equal((await s.call(`${A}/${c.id}/thumb`, "PUT", jpg, k)).status, 200);
  for (const [id] of [...drive.items]) drive.items.delete(id);
  assert.equal((await up({ ...d, title: "ใบสอง" })).status, 200); assert.equal([...drive.items.values()].filter((x) => x.name === "ครูหนึ่ง").length, 1);
});
test("แยกยศ ผอ. ออกจากชื่อ คำนำหน้าทั่วไปอยู่กับชื่อ", async () => {
  const { splitRank } = await import("../public/survey/director.js"), { certValues } = await import("../src/survey/cert.js");
  for (const x of ["ว่าที่ร้อยตรีหญิง จิราพร สุขวงศ์", "ว่าที่ร้อยตรีหญิงจิราพร สุขวงศ์"]) assert.deepEqual(splitRank(x), { rank: "ว่าที่ร้อยตรีหญิง", name: "จิราพร สุขวงศ์" });
  assert.deepEqual(splitRank("ว่าที่ร.ต.หญิงจิราพร สุขวงศ์"), { rank: "ว่าที่ร้อยตรีหญิง", name: "จิราพร สุขวงศ์" }); assert.deepEqual(splitRank("ว่าที่ ร.ต.สมชาย ดี"), { rank: "ว่าที่ร้อยตรี", name: "สมชาย ดี" }); assert.deepEqual(splitRank("พันเอก สมชาย ดี"), { rank: "พันเอก", name: "สมชาย ดี" });
  for (const x of ["นายสมชาย ดี", "นางสาวพันธ์ทิพย์ ดี", "จิราพร สุขวงศ์", ""]) assert.deepEqual(splitRank(x), { rank: "", name: x });
  assert.equal(certValues({ title: "t", settings: { event_date: "2026-12-24" }, cert: { sign: { name: "ว่าที่ร้อยตรีหญิง จิราพร สุขวงศ์" } } }, { name: "x" }).director, "จิราพร สุขวงศ์");
});
test("ปิดส่งอีเมล: ไม่เรียก Resend ใบค้างถูกยกเลิก ไม่บังคับอีเมล และชื่อเดิมไม่ได้ใบซ้ำ", async () => {
  const s = await setup(), k = await s.login(1), f = await s.make(k, "satisfaction"), calls = resend(() => Response.json({}, { status: 403 }));
  const go = (b) => s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "public", answers: sat, ...b });
  await go({ name: "ค้างคิว", email: "a@x.co" }); await s.settle(); assert.equal(s.cert().mail_status, "queued"); assert.equal(calls.length, 1);
  delete s.env.SURVEY_MAIL; await s.queue(); assert.equal(s.cert().mail_status, "none");
  const r = await go({ name: "สมชาย  ใจดี" }); assert.equal(r.data.cert, "issued"); await s.settle(); await s.queue();
  assert.equal(s.cert().mail_status, "none"); assert.equal(calls.length, 1);
  assert.equal((await go({ name: "สมชาย ใจดี" })).status, 409); assert.equal((await go({ name: "สมหญิง ใจดี" })).data.cert, "issued");
  assert.equal((await s.call(`/api/survey/forms/${f.id}/certs`, "POST", { action: "resend", ids: [1] }, k)).status, 400);
});
test("โหมดทดลอง: แอดมินส่งซ้ำได้โดยไม่บันทึก ไม่ใช้เลขที่ คนอื่นใช้ไม่ได้", async () => {
  const s = await setup(), ad = await s.login(4), k = await s.login(1), f = await s.make(ad, "satisfaction", { audiences: ["public", "staff"] }); resend(ok);
  const U = `/api/survey/f/${f.slug}`, go = (b, c) => s.call(U, "POST", { audience: "staff", answers: sat, ...b }, c), n = (t) => s.env.SURVEY_DB.raw.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;
  assert.deepEqual((await s.call(U, "GET", null, ad)).data.trial, true); assert.equal((await s.call(U, "GET", null, k)).data.trial, false);
  for (let i = 0; i < 3; i++) { const { data } = await go({ trial: true }, ad); assert.equal(data.trial, true); assert.equal(data.cert, "issued"); assert.equal(data.token, undefined); }
  const pdf = await go({ trial: true, pdf: true }, ad); assert.equal(pdf.headers.get("content-type"), "application/pdf");
  assert.equal((await go({ trial: true, answers: {} }, ad)).status, 400); assert.equal(n("responses") + n("certificates"), 0);
  assert.equal((await go({ trial: true }, k)).status, 403); assert.equal((await go({ trial: true, audience: "public", name: "คนนอก" })).status, 403);
  assert.equal((await go({}, ad)).data.cert, "issued"); await s.settle(); assert.equal(s.cert().n, 1); assert.equal((await s.call(U, "GET", null, ad)).data.user.answered, true); assert.equal((await go({ trial: true }, ad)).data.ok, true); assert.equal(n("responses"), 1);
});
test("ลบเกียรติบัตรแล้วทำแบบประเมินซ้ำได้: แทนคำตอบเดิม เลขที่เดิม ใบกลับเข้าบัญชีและ Drive", async () => {
  const drive = fakeDrive(), s = await setup(drive), k = await s.login(1), k2 = await s.login(2), f = await s.make(k, "satisfaction", { audiences: ["public", "staff"] }), A = "/api/my-certificates"; resend(ok);
  const go = (b, c) => s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "staff", answers: sat, ...b }, c), mine = async () => (await s.call(A, "GET", null, k)).data.certificates, live = () => [...drive.items.values()].filter((x) => !x.trashed && /pdf$/.test(x.name)).length;
  const one = await go({}, k); await s.settle(); await s.call(`${A}/${(await mine())[0].id}`, "DELETE", null, k); assert.equal((await mine()).length, 0); assert.equal(live(), 0);
  const two = await go({ name: "ชื่อใหม่", answers: { ...sat, q1: 3 } }, k); assert.equal(two.status, 200); assert.equal(two.data.token, one.data.token); await s.settle();
  assert.equal((await mine()).length, 1); assert.equal((await mine())[0].in_drive, true); assert.equal(live(), 1); assert.equal(s.cert().n, 1); assert.equal(s.cert().name, "ชื่อใหม่");
  await go({}, k); await s.settle(); assert.equal(live(), 1); assert.equal((await mine()).length, 1); // ทำซ้ำโดยไม่ได้ลบ ไม่มีไฟล์ซ้ำ
  const rep = (await s.call(`/api/survey/forms/${f.id}/report`, "GET", null, k)).data; assert.equal(rep.count, 1);
  // คนไม่ล็อกอินหรือครูคนอื่นเขียนทับคำตอบด้วยอีเมล/ชื่อเดิมไม่ได้
  const pub = { audience: "public", name: "ครูสอง", email: "b@x.co" }; assert.equal((await go(pub, k2)).status, 200); assert.equal((await go(pub)).status, 409); assert.equal((await go(pub, k)).status, 409); assert.equal((await go(pub, k2)).status, 200); await s.settle();
});
test("ทำแบบทดสอบซ้ำ: เคยผ่านแล้วครั้งใหม่ไม่ผ่าน เก็บผลเดิม · ปิดการทำใหม่ยังมีผลกับคนที่ไม่ผ่าน", async () => {
  const s = await setup(), k = await s.login(1); resend(ok);
  const run = async (retake) => { const f = await s.make(k, "quiz", { audiences: ["staff"], retake }); return (a) => s.call(`/api/survey/f/${f.slug}`, "POST", { audience: "staff", answers: { q1: a } }, k); };
  let go = await run(true); assert.equal((await go(0)).data.passed, true); assert.equal((await go(1)).status, 409); assert.equal((await go(0)).status, 200);
  go = await run(false); assert.equal((await go(1)).data.passed, false); assert.equal((await go(0)).status, 409); await s.settle();
});
