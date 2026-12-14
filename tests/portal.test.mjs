import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { handlePortalRoute, safeOfficePath, officeOrigin } from "../src/routes/portal.js";

const OFFICE = "https://office.banpadengschool.ac.th";
const SYS = "https://system.banpadengschool.ac.th";
const run = (url, env = {}, method = "GET") => handlePortalRoute(new Request(url, { method }), env, new URL(url).pathname, method, {});

test("หน้าแรก: portal ที่ system · ระบบบริหารโรงเรียนที่ office", async () => {
  assert.equal((await run(`${SYS}/`, { OFFICE_ORIGIN: OFFICE })).headers.get("Location"), "/portal.html");
  assert.equal((await run(`${OFFICE}/`, { OFFICE_ORIGIN: OFFICE })).headers.get("Location"), "/dashboard.html");
  assert.equal((await run(`${SYS}/`, {})).headers.get("Location"), "/portal.html");
});

test("หน้าแรกเดิมเปิดได้ทั้งสองโดเมน (แอปบน iPhone ใช้โดเมน portal ต่อได้)", async () => {
  assert.equal(await run(`${SYS}/dashboard.html?x=1`, { OFFICE_ORIGIN: OFFICE }), null);
  assert.equal(await run(`${SYS}/dashboard.html`, {}), null);
  assert.equal(await run(`${OFFICE}/dashboard.html`, { OFFICE_ORIGIN: OFFICE }), null);
});

test("office-sso: ยังไม่เปิดโดเมนใหม่ = เปิดหน้าเดิมบนโดเมนเดิม", async () => {
  assert.equal((await run(`${SYS}/api/office-sso?to=/leave.html`, {})).headers.get("Location"), "/leave.html");
});

test("ปลายทางหลังเข้า office รับเฉพาะ path ภายใน", () => {
  assert.equal(safeOfficePath("/leave.html?request=3"), "/leave.html?request=3");
  for (const bad of ["https://evil.example", "//evil.example", "/\\evil", "", null]) assert.equal(safeOfficePath(bad), "/dashboard.html");
  assert.equal(officeOrigin({ OFFICE_ORIGIN: "http://office.x" }), "");
  assert.equal(officeOrigin({ OFFICE_ORIGIN: OFFICE + "/" }), OFFICE);
});

test("แลกรหัส office ผิดรูปแบบ → กลับไปล็อกอินที่ portal", async () => {
  const r = await run(`${OFFICE}/sso?code=xyz&to=/leave.html`, { OFFICE_ORIGIN: OFFICE });
  assert.match(r.headers.get("Location"), /^https:\/\/system\.banpadengschool\.ac\.th\/login\.html\?next=%2Fapi%2Foffice-sso/);
  assert.equal(r.headers.get("Set-Cookie"), null);
});

test("หน้า login: ปลายทางปกติ = portal · รับ next ของธนาคาร/office · office ส่งไปล็อกอินที่ portal", () => {
  const login = readFileSync(new URL("../public/login.html", import.meta.url), "utf8");
  assert.match(login, /user\.role \? "\/portal\.html"/);
  assert.ok(login.includes("'/api/bank-sso'"));
  assert.ok(login.includes("'/api/notify-sso'"));
  assert.ok(login.includes("next.pathname==='/api/office-sso'"));
  assert.match(login, /indexOf\('office\.'\)/);
  const portal = readFileSync(new URL("../public/portal.html", import.meta.url), "utf8");
  for (const u of ["/api/office-sso", "/api/grades-sso", "/api/publicservice-sso", "/api/activity-sso", "/api/bank-sso", "/api/notify-sso"]) assert.ok(portal.includes(`'${u}'`), u);
  assert.match(portal, /app\.key==='office'&&standalone\?'\/dashboard\.html'/);
  const apps = portal.slice(portal.indexOf("var APPS=["), portal.indexOf("var DOCK="));
  assert.ok(!apps.includes("teachingmedia") && !portal.includes("school-announcement"), "ไม่มีไอคอนสื่อการสอน/ประกาศข่าวใน portal");
});

test("แอปบน iPhone: ระบบที่ฝังได้เปิดเต็มจอในกรอบของ portal · portal ที่ถูกโหลดในกรอบปิดกรอบกลับหน้าหลัก", () => {
  const portal = readFileSync(new URL("../public/portal.html", import.meta.url), "utf8");
  assert.match(portal, /var FRAMED=\{grades:1,publicservice:1,activity:1,bank:1,notify:1\}/);
  assert.match(portal, /window\.parent\.__portalCloseApp/);
  assert.match(portal, /id="frameView"/);
  assert.match(portal, /id="frameEdge"/); // ปัดจากขอบซ้ายกลับหน้าหลัก
  assert.ok(!portal.includes("frameHome"), "ไม่มีปุ่มกลับหน้าหลัก");
});


test("CSP ของ portal อนุญาตกรอบไปยังระบบที่เปิดเต็มจอในแอป (ไม่งั้นกรอบขาว)", async () => {
  const { CONTENT_SECURITY_POLICY } = await import("../src/lib/auth-sessions.js");
  const frameSrc = CONTENT_SECURITY_POLICY.split(";").map((x) => x.trim()).find((x) => x.startsWith("frame-src"));
  for (const o of ["grades", "publicservice", "activity", "bank"]) assert.ok(frameSrc.includes(`https://${o}.banpadengschool.ac.th`), o);
});

test("งานของฉันวันนี้: การ์ดใน portal ใช้แผนฯ ที่ยังไม่ส่ง + แจ้งเตือนที่ยังไม่อ่าน", () => {
  const portal = readFileSync(new URL("../public/portal.html", import.meta.url), "utf8");
  assert.match(portal, /id="today"/);
  assert.ok(portal.includes("'/api/portal/today'") && portal.includes("'/api/notifications'"));
  assert.ok(portal.includes("'/api/notifications/read'"), "แตะแจ้งเตือน = อ่านแล้ว");
  assert.ok(portal.includes("'/api/teachingmedia-sso?to=plans'"), "แตะแผนฯ ไปหน้าส่งแผนใน teachingmedia");
  assert.match(portal, /u\.role&&u\.role!=='viewer'\)\{loadToday\(\)/);
});

test("portal: การ์ดงานของฉันวันนี้เป็น drop down (เริ่มพับ) · จุดแดงที่โปรไฟล์เมื่อมีคำขอธนาคารรออนุมัติ", () => {
  const portal = readFileSync(new URL("../public/portal.html", import.meta.url), "utf8");
  assert.match(portal, /id="todayToggle"[^>]*aria-expanded="false"/);
  assert.ok(portal.includes('<div class="today-body"><div id="todayList"></div></div>'));
  assert.ok(portal.includes("#today.open .today-body{grid-template-rows:1fr}"));
  assert.ok(portal.includes("$('avatarBtn').classList.add('alert')") && portal.includes(".avatar.alert::after"));
});

test("portal บน PC: แบบเดสก์ท็อป (จอ ≥1024px + เมาส์) แถบบน · วิดเจ็ตขวาบน · Dock · ⌘K ค้นหา · สไตล์การ์ดงานใช้ id ไม่ชนช่องวันนี้ของปฏิทิน", () => {
  const portal = readFileSync(new URL("../public/portal.html", import.meta.url), "utf8");
  const css = portal.slice(portal.indexOf("<style>"), portal.indexOf("</style>"));
  assert.ok(css.includes("@media (min-width:1024px) and (hover:hover) and (pointer:fine)"));
  assert.ok(!/\.today(?![-\w])/.test(css), "ไม่มี .today ลอยๆ ที่ไปโดน .cal-day.today ของปฏิทิน");
  assert.ok(css.lastIndexOf("@media (min-width:1024px)") > css.indexOf("#today{margin-top:18px"), "กฎจอ PC อยู่หลังกฎพื้นฐาน");
  assert.ok(portal.includes("(e.metaKey||e.ctrlKey)&&(e.key==='k'||e.key==='K')"));
});
