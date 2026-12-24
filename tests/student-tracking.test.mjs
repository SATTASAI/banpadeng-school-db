// ติดตามนักเรียน (ระบบสนับสนุน): ทุกคนดู · ครูประจำชั้น/ผู้บริหาร/แอดมินแก้ · ไฟล์เก็บ Google Drive · ลบแบบ soft delete
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { signJWT } from "../src/lib/crypto.js";
import { handleStudentTrackingRoute, parseDate } from "../src/routes/student-tracking.js";
import { fixture, call } from "./notifications.test.mjs";

const secret = "tracking-test";
function environment() {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT,full_name TEXT,role TEXT,status TEXT,created_at TEXT,deleted_at TEXT);
    CREATE TABLE academic_years(id INTEGER PRIMARY KEY,year_be INTEGER,status TEXT);
    CREATE TABLE gr_homerooms(academic_year_id INTEGER,grade_level TEXT,classroom TEXT,user_id INTEGER);
    CREATE TABLE students(id INTEGER PRIMARY KEY,student_code TEXT UNIQUE,full_name TEXT,grade_level TEXT,classroom TEXT,status TEXT);
    CREATE TABLE guardians(id INTEGER PRIMARY KEY,student_id INTEGER,full_name TEXT,relationship TEXT,phone TEXT,is_emergency_contact INTEGER DEFAULT 0);
    CREATE TABLE audit_logs(id INTEGER PRIMARY KEY,user_id INTEGER,action TEXT,resource TEXT,resource_id INTEGER,details TEXT,ip_address TEXT);
    INSERT INTO users VALUES (1,'h@x','ครูประจำชั้น','teacher','active','',NULL),(2,'t@x','ครูทั่วไป','teacher','active','',NULL),(3,'e@x','ผอ.','executive','active','',NULL),
      (4,'s@x','แอดมิน','superadmin','active','',NULL),(5,'v@x','ผู้ชม','viewer','active','',NULL);
    INSERT INTO academic_years VALUES (5,2569,'active');
    INSERT INTO gr_homerooms VALUES (5,'ป.4','2',1);
    INSERT INTO students VALUES (10,'0010','เด็กชายหนึ่ง ดี','ป.4','2','enrolled'),(12,'0012','เด็กชายสาม ดี','ป.5','1','enrolled');
    INSERT INTO guardians VALUES (1,10,'นางแม่ ดี','มารดา','0812345678',1);`);
  const wrap = (sql) => { let values = []; const stmt = db.prepare(sql);
    return { bind(...a) { values = a; return this; }, async first() { return stmt.get(...values) || null; }, async all() { return { results: stmt.all(...values) }; },
      async run() { const r = stmt.run(...values); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; }, _sync() { stmt.run(...values); } }; };
  return { db, JWT_SECRET: secret, GOOGLE_DRIVE_FOLDER_ID: "root", DB: { prepare: wrap, async batch(list) { db.exec("BEGIN"); try { list.forEach((s) => s._sync()); db.exec("COMMIT"); } catch (e) { db.exec("ROLLBACK"); throw e; } } } };
}
function fakeDrive() {
  const calls = [], folders = [];
  return { calls, folders, ready: () => "", token: async () => "t",
    async request(token, path, options = {}) {
      calls.push(`${options.method || "GET"} ${path}`);
      if (path.startsWith("/files?q=")) return Response.json({ files: [] });
      if (path.startsWith("/files?fields=id")) { const b = JSON.parse(options.body); folders.push(b.name); return Response.json({ id: `folder-${folders.length}` }); }
      if (path.startsWith("/upload/")) return Response.json({ id: `file-${calls.length}`, name: "x", size: "3" });
      if (path.includes("alt=media")) return new Response("BYTES");
      return Response.json({});
    } };
}
async function api(env, drive, userId, path, method = "GET", body) {
  const token = await signJWT({ sub: userId }, secret);
  const isForm = body instanceof FormData;
  const request = new Request(`https://school.example${path}`, { method, headers: { Cookie: `bpd_session=${token}`, ...(isForm ? {} : { "Content-Type": "application/json" }) }, body: body ? (isForm ? body : JSON.stringify(body)) : undefined });
  const res = await handleStudentTrackingRoute(request, env, new URL(request.url).pathname, method, drive);
  const type = res.headers.get("Content-Type") || "";
  return { status: res.status, data: type.includes("json") ? await res.json() : await res.text(), headers: res.headers };
}

test("parseDate accepts ISO and Thai dd/mm/พ.ศ.", () => {
  assert.equal(parseDate("2026-11-02"), "2026-11-02"); assert.equal(parseDate("2/11/2569"), "2026-11-02");
  assert.equal(parseDate("31/02/2569"), undefined); assert.equal(parseDate(""), null);
});

test("ทุกคนดูได้ · ครูประจำชั้นเปิด/แก้เฉพาะห้องตน · ครูทั่วไปและ viewer แก้ไม่ได้", async () => {
  const env = environment(), drive = fakeDrive();
  assert.deepEqual((await api(env, drive, 1, "/api/student-tracking/permissions")).data, { view: true, create: true });
  assert.deepEqual((await api(env, drive, 2, "/api/student-tracking/permissions")).data, { view: true, create: false });
  assert.equal((await api(env, drive, 5, "/api/student-tracking")).status, 403, "viewer ดูไม่ได้");
  const cand = (await api(env, drive, 1, "/api/student-tracking/students")).data.students;
  assert.deepEqual(cand.map((s) => s.id), [10], "ครูประจำชั้นเลือกได้เฉพาะห้องตน");
  assert.equal(cand[0].guardians[0].phone, "0812345678");
  assert.equal((await api(env, drive, 1, "/api/student-tracking", "POST", { student_id: 12, reason: "ขาดเรียนนาน" })).status, 403, "ห้องอื่นเปิดไม่ได้");
  assert.equal((await api(env, drive, 2, "/api/student-tracking", "POST", { student_id: 10, reason: "ขาดเรียนนาน" })).status, 403);
  const created = await api(env, drive, 1, "/api/student-tracking", "POST", { student_id: 10, reason: "ติดต่อไม่ได้", absent_since: "1/11/2569", contact_name: "นางแม่ ดี", contact_phone: "0812345678" });
  assert.equal(created.status, 201);
  const id = created.data.id;
  assert.equal((await api(env, drive, 1, "/api/student-tracking", "POST", { student_id: 10, reason: "ซ้ำ" })).status, 409, "เคสเปิดซ้ำไม่ได้");
  const list = (await api(env, drive, 2, "/api/student-tracking")).data;
  assert.equal(list.cases.length, 1); assert.equal(list.cases[0].absent_since, "2026-11-01"); assert.equal(list.cases[0].can_edit, false);
  assert.equal((await api(env, drive, 2, `/api/student-tracking/${id}`)).data.case.contact_phone, "0812345678", "ครูทุกคนดูรายละเอียดได้");
  assert.equal((await api(env, drive, 2, `/api/student-tracking/${id}`, "PATCH", { status: "returned" })).status, 403);
  assert.equal((await api(env, drive, 3, `/api/student-tracking/${id}`, "PATCH", { status: "contacted", notes: "โทรติดแล้ว" })).status, 200, "ผู้บริหารแก้ได้");
  assert.equal((await api(env, drive, 4, `/api/student-tracking`, "POST", { student_id: 12, reason: "ขาดเรียนนาน" })).status, 201, "แอดมินเปิดเคสได้ทุกห้อง");
  assert.equal((await api(env, drive, 1, `/api/student-tracking/${id}`, "PATCH", { absent_since: "2099-01-01" })).status, 400, "วันที่ในอนาคตไม่ได้");
});

test("บันทึกการติดตามแนบภาพ/ไฟล์ลง Drive โฟลเดอร์ ติดตามนักเรียน/ห้อง/นักเรียน · ลบ = soft delete พร้อมเหตุผล", async () => {
  const env = environment(), drive = fakeDrive();
  const id = (await api(env, drive, 1, "/api/student-tracking", "POST", { student_id: 10, reason: "ขาดเรียนนาน" })).data.id;
  const fd = new FormData();
  fd.set("log_date", "2026-11-03"); fd.set("method", "เยี่ยมบ้าน"); fd.set("result", "พบผู้ปกครอง"); fd.set("status", "contacted");
  fd.append("files", new File([new Uint8Array([0xff, 0xd8, 0xff])], "บ้าน.jpg", { type: "image/jpeg" }));
  fd.append("files", new File(["%PDF"], "บันทึก.pdf", { type: "application/pdf" }));
  const log = await api(env, drive, 1, `/api/student-tracking/${id}/logs`, "POST", fd);
  assert.equal(log.status, 201); assert.equal(log.data.warning, undefined);
  assert.deepEqual(drive.folders, ["ติดตามนักเรียน", "ป.4-2", "0010 เด็กชายหนึ่ง ดี"]);
  let d = (await api(env, drive, 2, `/api/student-tracking/${id}`)).data;
  assert.equal(d.case.status, "contacted"); assert.equal(d.logs.length, 1); assert.equal(d.files.length, 2);
  assert(d.files.every((f) => f.log_id === log.data.id));
  const img = d.files.find((f) => f.mime_type === "image/jpeg");
  const view = await api(env, drive, 2, `/api/student-tracking/files/${img.id}`);
  assert.equal(view.data, "BYTES"); assert.match(view.headers.get("Content-Disposition"), /^inline/);
  const bad = new FormData(); bad.append("files", new File(["x"], "virus.exe"));
  assert.equal((await api(env, drive, 1, `/api/student-tracking/${id}/files`, "POST", bad)).status, 400, "ไม่รับไฟล์ที่ไม่รองรับ");
  assert.equal((await api(env, drive, 2, `/api/student-tracking/files/${img.id}`, "DELETE")).status, 403);
  assert.equal((await api(env, drive, 1, `/api/student-tracking/files/${img.id}`, "DELETE")).status, 200);
  assert(drive.calls.some((c) => c.startsWith("PATCH /files/")), "ไฟล์ย้ายลงถังขยะ Drive");
  assert.equal((await api(env, drive, 1, `/api/student-tracking/${id}/logs/${log.data.id}`, "DELETE", {})).status, 400, "ต้องระบุเหตุผล");
  assert.equal((await api(env, drive, 1, `/api/student-tracking/${id}/logs/${log.data.id}`, "DELETE", { reason: "บันทึกผิดเคส" })).status, 200);
  d = (await api(env, drive, 1, `/api/student-tracking/${id}`)).data;
  assert.equal(d.logs.length, 0); assert.equal(d.files.length, 0);
  assert.equal(env.db.prepare("SELECT delete_reason FROM student_tracking_logs").get().delete_reason, "บันทึกผิดเคส", "ข้อมูลยังอยู่ในฐาน");
  assert.equal((await api(env, drive, 1, `/api/student-tracking/${id}`, "DELETE", { reason: "เปิดผิดคน" })).status, 200);
  assert.equal((await api(env, drive, 1, "/api/student-tracking")).data.cases.length, 0);
  assert.equal(env.db.prepare("SELECT COUNT(*) n FROM student_tracking_cases WHERE deleted_at IS NOT NULL").get().n, 1);
  assert.equal((await api(env, drive, 1, "/api/student-tracking", "POST", { student_id: 10, reason: "ขาดเรียนนาน" })).status, 201, "เคสที่ลบไม่กันเปิดใหม่");
  const audits = env.db.prepare("SELECT details FROM audit_logs").all().map((r) => r.details).join(" ");
  assert(!audits.includes("เด็กชายหนึ่ง") && !audits.includes("0812345678"), "audit ไม่เก็บชื่อนักเรียน/เบอร์ผู้ปกครอง");
});

test("แจ้งเตือน: เปิดเคส/บันทึกติดตาม/เปลี่ยนสถานะ → ผู้บริหาร แอดมิน ครูประจำชั้น (ไม่ส่งหาผู้ทำ) · ไม่มีชื่อนักเรียน · เตือนเคสค้าง 7 วัน", async () => {
  const env = environment(), drive = fakeDrive();
  const sent = () => env.db.prepare("SELECT user_id, kind, message FROM student_tracking_notifications ORDER BY id").all();
  const id = (await api(env, drive, 1, "/api/student-tracking", "POST", { student_id: 10, reason: "ติดต่อไม่ได้" })).data.id;
  let n = sent();
  assert.deepEqual(n.map((x) => x.user_id).sort(), [3, 4], "ผู้บริหาร+แอดมิน ไม่รวมครูประจำชั้นที่เปิดเอง ไม่รวมครูทั่วไป/viewer");
  assert.equal(n[0].message, "เปิดเคสติดตามนักเรียน ป.4/2 · ติดต่อไม่ได้");
  const fd = new FormData(); fd.set("log_date", "2026-11-03"); fd.set("method", "โทรศัพท์"); fd.set("status", "contacted");
  await api(env, drive, 3, `/api/student-tracking/${id}/logs`, "POST", fd);
  n = sent().filter((x) => x.kind === "log");
  assert.deepEqual(n.map((x) => x.user_id).sort(), [1, 4], "ผู้บริหารทำเอง → แจ้งครูประจำชั้น+แอดมิน");
  assert.match(n[0].message, /โทรศัพท์ · สถานะ: ติดต่อได้แล้ว/);
  await api(env, drive, 4, `/api/student-tracking/${id}`, "PATCH", { status: "returned" });
  assert.deepEqual(sent().filter((x) => x.kind === "status").map((x) => x.user_id).sort(), [1, 3]);
  await api(env, drive, 4, `/api/student-tracking/${id}`, "PATCH", { notes: "แก้หมายเหตุ" });
  assert.equal(sent().filter((x) => x.kind === "status").length, 2, "แก้ข้อมูลอื่นไม่แจ้ง");
  assert(!sent().some((x) => x.message.includes("เด็กชาย")), "ไม่มีชื่อนักเรียนในแจ้งเตือน");

  // เคสค้าง: เปิดเคสใหม่ (ห้อง ป.5/1 ไม่มีครูประจำชั้น) และเคส ป.4/2 ที่ไม่มีบันทึกเกิน 7 วัน
  const { trackingReminders } = await import("../src/routes/student-tracking.js");
  const stale = (await api(env, drive, 4, "/api/student-tracking", "POST", { student_id: 10, reason: "ขาดเรียนนาน" })).data.id;
  const morning = Date.parse("2026-11-30T02:00:00Z"); // 09:00 น.
  env.db.prepare("UPDATE student_tracking_cases SET created_at = '2026-11-18 01:00:00' WHERE id = ?").run(stale);
  assert.equal(await trackingReminders(env, Date.parse("2026-11-29T22:00:00Z")), 0, "ก่อน 08:00 ไม่ส่ง");
  assert.equal(await trackingReminders(env, morning), 1);
  const r = sent().filter((x) => x.kind === "stale");
  assert.deepEqual(r.map((x) => x.user_id), [1], "เตือนเฉพาะครูประจำชั้น");
  assert.equal(r[0].message, "นักเรียน ป.4/2 · ไม่มีการติดตามมา 12 วัน โปรดติดตามต่อ");
  assert.equal(await trackingReminders(env, morning + 3600e3), 0, "วันละครั้ง");
  env.db.prepare("UPDATE student_tracking_state SET value = '2026-11-29'").run();
  assert.equal(await trackingReminders(env, morning), 0, "เตือนแล้วภายใน 7 วันไม่ส่งซ้ำ");
});

test("กระดิ่งแสดงแจ้งเตือนติดตามนักเรียน และมีหมวดปิดได้บนมือถือ", async () => {
  const { ensureTrackingSchema } = await import("../src/routes/student-tracking.js");
  const { PUSH_CATEGORIES } = await import("../src/lib/push-feed.js");
  const env = await fixture();
  await ensureTrackingSchema(env);
  env.raw.exec("INSERT INTO students(id,student_code,full_name,grade_level,classroom,status) VALUES (900,'T900','ทดสอบ','ป.4','2','enrolled')");
  env.raw.exec("INSERT INTO student_tracking_cases(id,student_id,reason) VALUES (77,900,'ติดต่อไม่ได้')");
  env.raw.exec("INSERT INTO student_tracking_notifications(case_id,user_id,kind,message,actor_id) VALUES (77,1,'create','เปิดเคสติดตามนักเรียน ป.4/2 · ติดต่อไม่ได้',2)");
  const d = await (await call(env, "/api/notifications")).json();
  const item = d.notifications.find((x) => x.message_key.startsWith("tracking:"));
  assert.ok(item, "แสดงในกระดิ่ง");
  assert.equal(item.url, "/student-tracking.html?case=77"); assert.match(item.title, /ติดตามนักเรียน/);
  assert(PUSH_CATEGORIES.some((c) => c.key === "tracking" && c.prefixes.includes("tracking:")));
});

test("บันทึกติดตามพร้อมสาเหตุที่พบ → ติดตามเสร็จสิ้นอัตโนมัติ เก็บประวัติ ไม่เตือนค้าง และเปิดเคสใหม่ได้", async () => {
  const env = environment(), drive = fakeDrive();
  const id = (await api(env, drive, 1, "/api/student-tracking", "POST", { student_id: 10, reason: "ขาดเรียนนาน" })).data.id;
  const log = (fields) => { const fd = new FormData(); for (const [k, v] of Object.entries({ log_date: "2026-11-03", method: "โทรศัพท์", ...fields })) fd.set(k, v); return api(env, drive, 1, `/api/student-tracking/${id}/logs`, "POST", fd); };
  const get = async () => (await api(env, drive, 1, `/api/student-tracking/${id}`)).data;
  await log({ result: "ไม่มีผู้รับสาย" });
  assert.equal((await get()).case.status, "tracking", "ยังไม่รู้สาเหตุ = ติดตามต่อ");
  assert.equal((await log({ status: "completed" })).status, 400, "เสร็จสิ้นต้องมีสาเหตุ");
  assert.equal((await api(env, drive, 1, `/api/student-tracking/${id}`, "PATCH", { status: "completed" })).status, 400);
  assert.equal((await api(env, drive, 4, "/api/student-tracking", "POST", { student_id: 12, reason: "x", status: "completed" })).status, 400);
  assert.equal((await log({ found_cause: "ป่วย", status: "contacted" })).status, 201);
  const d = await get();
  assert.equal(d.case.status, "completed"); assert.equal(d.case.found_cause, "ป่วย"); assert.equal(d.logs.length, 2, "ประวัติอยู่ครบ");
  assert.match(env.db.prepare("SELECT message FROM student_tracking_notifications ORDER BY id DESC").get().message, /สถานะ: ติดตามเสร็จสิ้น/);
  assert.equal((await api(env, drive, 1, `/api/student-tracking/${id}`, "PATCH", { status: "completed", notes: "แก้" })).status, 200);
  assert.equal((await api(env, drive, 1, "/api/student-tracking", "POST", { student_id: 10, reason: "ขาดอีกครั้ง" })).status, 201, "เคสที่เสร็จแล้วไม่กันเปิดใหม่");
  await log({ found_cause: "ย้ายตามผู้ปกครอง", status: "transferred" });
  assert.equal((await get()).case.status, "transferred", "เลือกผลสุดท้ายไว้ = ใช้ตามที่เลือก");
});
