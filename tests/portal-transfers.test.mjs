// portal: ไอคอนทะเบียนย้ายเข้า–ออก (/dmcreport/) เห็นเฉพาะ superadmin + ผู้ได้รับมอบสิทธิ์ทะเบียนย้าย
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fixture, call } from "./notifications.test.mjs";

test("portal: ไอคอนทะเบียนย้ายเข้า–ออกเห็นเฉพาะ superadmin และผู้ได้รับมอบสิทธิ์ทะเบียนย้าย", async () => {
  const env = await fixture();
  const apps = async (id) => (await (await call(env, "/api/portal/apps", "GET", undefined, id)).json()).apps.transfers;
  assert.equal(await apps(1), true, "superadmin");
  assert.equal(await apps(2), false, "ครูที่ยังไม่ได้รับสิทธิ์");
  env.raw.exec("CREATE TABLE IF NOT EXISTS student_transfer_access(user_id INTEGER PRIMARY KEY, granted_by INTEGER NOT NULL, granted_at TEXT NOT NULL DEFAULT (datetime('now'))); INSERT INTO student_transfer_access(user_id,granted_by) VALUES(2,1);");
  assert.equal(await apps(2), true, "ผู้รับผิดชอบที่ได้รับสิทธิ์");
  const portal = readFileSync(new URL("../public/portal.html", import.meta.url), "utf8");
  assert.ok(portal.includes("{key:'transfers',name:'ทะเบียนย้ายเข้า–ออก'") && portal.includes("url:'/dmcreport/'") && portal.includes("transfers:'M"));
});
