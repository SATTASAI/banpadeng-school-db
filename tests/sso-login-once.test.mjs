import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ssoLoginRedirect, handleGradesSsoRoute } from "../src/routes/grades-sso.js";

test("ยังไม่ล็อกอิน system → ไปหน้า login แล้วกลับมาที่เส้นทาง SSO เดิม", () => {
  const r = ssoLoginRedirect(new Request("https://system.banpadengschool.ac.th/api/grades-sso"));
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("Location"), "/login.html?next=%2Fapi%2Fgrades-sso");
  const tm = ssoLoginRedirect(new Request("https://system.banpadengschool.ac.th/api/teachingmedia-sso?to=plans&x=1"));
  assert.equal(tm.headers.get("Location"), "/login.html?next=%2Fapi%2Fteachingmedia-sso%3Fto%3Dplans");
});

test("grades-sso ตอบเฉพาะ GET /api/grades-sso", async () => {
  assert.equal(await handleGradesSsoRoute(new Request("https://x/api/other"), {}, "/api/other", "GET"), null);
  assert.equal(await handleGradesSsoRoute(new Request("https://x/api/grades-sso", { method: "POST" }), {}, "/api/grades-sso", "POST"), null);
});

test("SSO ทุกระบบส่งผู้ที่ยังไม่ล็อกอินไปหน้า login (ไม่ใช่หน้าแรกของระบบปลายทาง)", () => {
  for (const f of ["activity-sso", "teachingmedia-sso", "publicservice-sso", "grades-sso", "forms-sso"]) {
    const src = readFileSync(new URL(`../src/routes/${f}.js`, import.meta.url), "utf8");
    assert.match(src, /if \(!user\) return ssoLoginRedirect\(request\)/, f);
  }
});

test("หน้า login รับ next เฉพาะเส้นทาง SSO ที่กำหนด และหน้าแรกมีหน้ารวมระบบ", () => {
  const login = readFileSync(new URL("../public/login.html", import.meta.url), "utf8");
  for (const p of ["/api/grades-sso", "/api/publicservice-sso", "/api/activity-sso", "/api/teachingmedia-sso", "/api/forms-sso"]) assert.ok(login.includes(`'${p}'`), p);
  const dash = readFileSync(new URL("../public/dashboard.html", import.meta.url), "utf8");
  assert.doesNotMatch(dash, /id="appHub"/); // การ์ดระบบย้ายไปหน้า portal แล้ว
  // ปุ่มระบบแยก 4 ปุ่ม (ผลการเรียน/ภาพกิจกรรม/ธนาคาร/ศิลปหัตถกรรม) เอาออกจากเมนูข้างแล้ว — เปิดจากหน้า portal แทน
  assert.doesNotMatch(dash, /class="nav-(grades|activity|bank|handicraft)"/);
});
