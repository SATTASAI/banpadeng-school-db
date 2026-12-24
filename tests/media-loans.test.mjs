// ยืม-คืนสื่อ: ครูขอยืม → ผู้ดูแลให้ยืม → รับคืน · กันยืมเกินจำนวน · สิทธิ์ · แจ้งเตือน/กำหนดคืน · ป้าย QR
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { signJWT } from "../src/lib/crypto.js";
import { handleMediaLoansRoute, mediaLoanReminders, qrTarget } from "../src/routes/media-loans.js";
import { pendingWorkFor } from "../src/routes/pending-work.js";
import { fixture, call } from "./notifications.test.mjs";

const day = (n = 0) => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const drive = () => { const calls = []; return { calls, ready: () => "", token: async () => "t", async request(_t, path, options = {}) {
  calls.push(`${options.method || "GET"} ${path}`);
  if (path.startsWith("/files?q=")) return Response.json({ files: [] });
  if (path.includes("alt=media")) return new Response("BYTES");
  return Response.json({ id: `d${calls.length}` });
} }; };
async function setup() {
  const env = await fixture(); env.GOOGLE_DRIVE_FOLDER_ID = "root"; env.OFFICE_ORIGIN = "https://office.test";
  env.raw.exec("PRAGMA ignore_check_constraints=1;INSERT INTO users(id,email,password_hash,password_salt,full_name,role) VALUES (4,'d@test','x','x','ผอ.','executive'),(5,'v@test','x','x','ผู้ชม','viewer'),(6,'m@test','x','x','ครูสื่อ','teacher');PRAGMA ignore_check_constraints=0");
  assert.equal((await call(env, "/api/budget/roles", "PUT", { role_key: "media_officer", department: "", user_id: 6 })).status, 200, "ตั้งผู้รับผิดชอบสื่อได้");
  const d = drive();
  const api = async (user, path = "", method = "GET", body) => {
    const form = body instanceof FormData, token = await signJWT({ sub: user }, env.JWT_SECRET);
    const req = new Request(`https://school.test/api/media-loans${path}`, { method, headers: { Cookie: `bpd_session=${token}`, ...(form ? {} : { "Content-Type": "application/json" }) }, body: body ? (form ? body : JSON.stringify(body)) : undefined });
    const res = await handleMediaLoansRoute(req, env, new URL(req.url).pathname, method, d);
    return { status: res.status, headers: res.headers, data: (res.headers.get("Content-Type") || "").includes("json") ? await res.json() : await res.text() };
  };
  return { env, d, api };
}
const itemForm = (extra = {}, files = []) => { const fd = new FormData(); for (const [k, v] of Object.entries({ name: "บัตรคำ ก-ฮ", category: "บัตรคำ/บัตรภาพ", quantity: "2", ...extra })) fd.set(k, v); files.forEach((f) => fd.append("files", f)); return fd; };
const jpg = () => new File(["x"], "ภาพ.jpg", { type: "image/jpeg" });

test("ทะเบียนสื่อ: ผู้รับผิดชอบ/superadmin จัดการได้ ครูและผู้บริหารไม่ได้ · ไฟล์ตัวอย่างลง Drive", async () => {
  const { env, d, api } = await setup();
  assert.equal((await api(5)).status, 403);
  for (const user of [2, 4]) assert.equal((await api(user, "/items", "POST", itemForm())).status, 403);
  assert.equal((await api(6, "/items", "POST", itemForm({ quantity: "0" }))).status, 400);
  assert.equal((await api(6, "/items", "POST", itemForm({}, [new File(["x"], "a.exe")]))).status, 400);
  const id = (await api(6, "/items", "POST", itemForm({}, [jpg()]))).data.id;
  assert.equal((await api(1, "/items", "POST", itemForm({ name: "ลูกโลก" }))).status, 201);
  const seen = (await api(2)).data;
  assert.equal(seen.can_manage, false); assert.equal(seen.items.length, 2);
  const item = seen.items.find((i) => i.id === id);
  assert.equal(item.available, 2); assert.equal(item.files.length, 1);
  assert.equal((await api(2, `/files/${item.files[0].id}`)).data, "BYTES", "ครูดูตัวอย่างได้");
  assert.equal((await api(6, `/items/${id}/files`, "POST", itemForm({}, Array.from({ length: 5 }, jpg)))).status, 400, "รวมไม่เกิน 5 ไฟล์");
  assert.equal((await api(2, `/files/${item.files[0].id}`, "DELETE")).status, 403);
  assert.equal((await api(6, `/files/${item.files[0].id}`, "DELETE")).status, 200);
  assert(d.calls.some((c) => c.startsWith("PATCH /files/")));
  assert.equal((await api(2, "/labels")).status, 403);
  const html = (await api(6, `/labels?ids=${id}`)).data;
  assert.match(html, /<svg/); assert.match(html, /บัตรคำ/); assert.doesNotMatch(html, /ลูกโลก/);
  assert.equal(qrTarget(env, item.code), `https://office.test/media-loans.html?code=${item.code}`);
});

test("ขอยืม → ให้ยืม → รับคืน: ครูกดเองไม่ได้ กดซ้ำไม่ทับ ยืมเกินจำนวนไม่ได้ เห็นเฉพาะของตน", async () => {
  const { env, api } = await setup();
  const id = (await api(6, "/items", "POST", itemForm())).data.id;
  assert.equal((await api(2, `/items/${id}/request`, "POST", { quantity: 3 })).status, 409);
  assert.equal((await api(2, `/items/${id}/request`, "POST", { due_date: day(-1) })).status, 400);
  const loan = (await api(2, `/items/${id}/request`, "POST", { quantity: 2 })).data.id;
  assert.equal((await api(3, `/items/${id}/request`, "POST", {})).status, 409, "คำขอกันของไว้");
  let mine = (await api(2)).data;
  assert.equal(mine.active[0].due_date, day(7), "กำหนดคืนเริ่มต้น 7 วัน"); assert.equal(mine.items[0].available, 0);
  assert.equal((await api(3)).data.active.length, 0, "ครูอื่นไม่เห็น"); assert.equal((await api(4)).data.active.length, 1, "ผู้บริหารเห็น");
  for (const user of [2, 4]) assert.equal((await api(user, `/loans/${loan}`, "PATCH", { action: "lend" })).status, 403);
  assert.equal((await api(3, `/loans/${loan}`, "PATCH", { action: "lend" })).status, 404);
  assert.equal((await api(6, `/loans/${loan}`, "PATCH", { action: "return" })).status, 409, "ยังไม่ได้ให้ยืม");
  assert.equal((await api(6, `/loans/${loan}`, "PATCH", { action: "constructor" })).status, 400);
  assert.equal((await api(6, `/loans/${loan}`, "PATCH", { action: "lend" })).status, 200);
  assert.equal((await api(6, `/loans/${loan}`, "PATCH", { action: "lend" })).status, 409);
  assert.equal((await api(2, `/loans/${loan}`, "PATCH", { action: "cancel" })).status, 409, "รับของแล้วยกเลิกไม่ได้");
  assert.equal((await api(6, `/items/${id}`, "PATCH", { name: "x", category: "อื่น ๆ", quantity: 1 })).status, 409);
  assert.equal((await api(6, `/items/${id}`, "DELETE", { reason: "หาย" })).status, 409);
  assert.equal((await api(6, `/loans/${loan}`, "PATCH", { action: "return", note: "ครบ" })).status, 200);
  mine = (await api(2)).data;
  assert.equal(mine.active.length, 0); assert.equal(mine.items[0].available, 2);
  const h = mine.history[0]; assert(h.borrowed_at && h.returned_at); assert.equal(h.received_by_name, "ครูสื่อ"); assert.equal(h.return_note, "ครบ");
  const second = (await api(3, `/items/${id}/request`, "POST", {})).data.id;
  assert.equal((await api(6, `/loans/${second}`, "PATCH", { action: "reject" })).status, 400);
  assert.equal((await api(3, `/loans/${second}`, "PATCH", { action: "cancel" })).status, 200);
  assert.equal((await api(6, `/items/${id}`, "DELETE", { reason: "ชำรุด" })).status, 200);
  assert.equal((await api(2)).data.history.length, 1, "ลบสื่อแล้วประวัติยังอยู่");
  assert(env.raw.prepare("SELECT COUNT(*) n FROM audit_logs WHERE resource='media_loans'").get().n >= 6);
});

test("แจ้งเตือนเข้ากระดิ่ง จุดแดง และเตือนครบ/เกินกำหนดคืนไม่ซ้ำในวันเดียว", async () => {
  const { env, api } = await setup();
  const id = (await api(6, "/items", "POST", itemForm())).data.id, loan = (await api(2, `/items/${id}/request`, "POST", {})).data.id;
  const bell = async (user) => (await (await call(env, "/api/notifications", "GET", undefined, user)).json()).notifications.filter((n) => n.message_key.startsWith("media:"));
  const dot = async (user, role) => (await pendingWorkFor(env, { id: user, role })).find((p) => p.key === "media-loans")?.count || 0;
  const asked = await bell(6); assert.equal(asked.length, 1); assert.match(asked[0].message, /ครู ก ขอยืม บัตรคำ/); assert.equal(asked[0].url, "/media-loans.html?view=all");
  assert.equal((await bell(3)).length, 0); assert.equal(await dot(6, "teacher"), 1); assert.equal(await dot(2, "teacher"), 0);
  await api(6, `/loans/${loan}`, "PATCH", { action: "lend" });
  assert.equal((await bell(2)).length, 1); assert.equal(await dot(6, "teacher"), 0);
  const at = (n, hour) => Date.parse(`${day(n)}T${String(hour).padStart(2, "0")}:30:00+07:00`);
  assert.equal(await mediaLoanReminders(env, at(7, 7)), 0, "ก่อน 08:00 ไม่ส่ง");
  assert.equal(await mediaLoanReminders(env, at(6, 9)), 0, "ยังไม่ถึงกำหนด");
  assert.equal(await mediaLoanReminders(env, at(7, 9)), 1); assert.equal(await mediaLoanReminders(env, at(7, 10)), 0, "วันละครั้ง");
  assert.equal(await mediaLoanReminders(env, at(8, 9)), 0); assert.equal(await mediaLoanReminders(env, at(10, 9)), 1, "เกินกำหนดทุก 3 วัน");
  env.raw.exec(`UPDATE media_loans SET due_date='${day(-1)}'`); assert.equal(await dot(2, "teacher"), 1);
  await api(6, `/loans/${loan}`, "PATCH", { action: "return" });
  assert.equal(await mediaLoanReminders(env, at(13, 9)), 0, "คืนแล้วไม่เตือน");
});

test("เมนูอยู่ในหมวดธุรการและพัสดุ และกล้องเปิดเฉพาะโดเมนตนเอง", async () => {
  const support = readFileSync("public/dashboard.html", "utf8").split("ธุรการและพัสดุ</div>")[1].split("โครงการและประเมินผล</div>")[0];
  assert(support.includes('data-page="media-loans"'));
  const { SECURITY_HEADERS } = await import("../src/lib/auth-sessions.js");
  assert.match(SECURITY_HEADERS["Permissions-Policy"], /camera=\(self\), microphone=\(\)/);
});
