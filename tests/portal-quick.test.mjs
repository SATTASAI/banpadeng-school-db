// ปุ่มลัดครูบน portal: ดูตารางสอนของฉัน (แผ่นเลื่อนขึ้น) · อัพโหลดสื่อ/แผนฯ (เข้า teachingmedia เปิดฟอร์มทันที)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

test("portal มีปุ่มลัด 3 ปุ่มใต้การ์ดงานวันนี้ และซ่อนจากผู้ชมภายนอก", () => {
  const portal = read("../public/portal.html");
  assert.ok(portal.indexOf('id="quick"') > portal.indexOf('id="today"'), "อยู่ใต้การ์ดงานวันนี้");
  for (const label of ["ดูตารางสอนของฉัน", "อัพโหลดสื่อการสอน", "อัพโหลดแผนการสอน"]) assert.ok(portal.includes(label), label);
  assert.match(portal, /<nav class="quick" id="quick" hidden/);
  assert.match(portal, /u\.role!=='viewer'\)\{loadToday\(\);\$\('quick'\)\.hidden=false\}/);
});

test("ตารางสอนของฉันเปิดเป็นแผ่นใน portal ใช้ข้อมูลตารางที่เผยแพร่", () => {
  const portal = read("../public/portal.html");
  assert.match(portal, /id="ttSheet"/);
  assert.ok(portal.includes("'/api/timetable/my-schedule'"));
  assert.ok(portal.includes("'/js/timetable-pdf.js'"));
});

test("อัพโหลดสื่อ/แผนฯ ส่ง to ที่อนุญาตผ่าน SSO และหน้า login", () => {
  const portal = read("../public/portal.html");
  assert.match(portal, /data-tm="upload"/);
  assert.match(portal, /data-tm="planupload"/);
  const sso = read("../src/routes/teachingmedia-sso.js");
  assert.match(sso, /const TM_TO = \['plans', 'upload', 'planupload'\]/);
  const login = read("../public/login.html");
  assert.ok(login.includes("['plans','upload','planupload'].includes(next.searchParams.get('to'))"));
});

test("ไอคอนปุ่มลัดไม่ใช้คลาส tt (ชนกับตาราง .tt ที่กว้าง 620px)", () => {
  const portal = read("../public/portal.html");
  assert.ok(!portal.includes('class="qi tt"') && portal.includes('class="qi qt"'));
});
