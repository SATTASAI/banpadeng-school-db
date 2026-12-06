import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { dueWeek, weekMessage, weeklyCalendarPush } from "../src/lib/weekly-calendar-push.js";

const at = (s) => Date.parse(s); // เวลาไทยใส่ +07:00

test("ส่งเฉพาะวันอาทิตย์ตั้งแต่ 18:00 เวลาไทย และครอบคลุม จ.–อา. ถัดไป", () => {
  assert.equal(dueWeek(at("2026-12-06T17:59:00+07:00")), null);
  assert.deepEqual(dueWeek(at("2026-12-06T18:00:00+07:00")), { from: "2026-12-07", to: "2026-12-13" });
  assert.deepEqual(dueWeek(at("2026-12-06T23:58:00+07:00")), { from: "2026-12-07", to: "2026-12-13" });
  assert.equal(dueWeek(at("2026-12-07T18:00:00+07:00")), null);
});

test("รวมวันติดกันชื่อเดียวกัน และแยกวันหยุด/กิจกรรม", () => {
  const m = weekMessage([
    { holiday_date: "2026-12-23", name: "เข้าค่ายลูกเสือสามัญ", kind: "activity" },
    { holiday_date: "2026-12-22", name: "เข้าค่ายลูกเสือสามัญ", kind: "activity" },
    { holiday_date: "2026-12-24", name: "เข้าค่ายลูกเสือสามัญ", kind: "activity" },
    { holiday_date: "2026-12-25", name: "เข้าค่ายลูกเสือสำรอง", kind: "activity" },
    { holiday_date: "2026-12-26", name: "วันหยุดทดสอบ", kind: "holiday" },
  ], { from: "2026-12-21", to: "2026-12-27" });
  assert.equal(m.title, "กิจกรรมสัปดาห์นี้ 21 ธ.ค.–27 ธ.ค.");
  assert.equal(m.body, "• อ.–พฤ. 22 ธ.ค.–24 ธ.ค. เข้าค่ายลูกเสือสามัญ\n• ศ. 25 ธ.ค. เข้าค่ายลูกเสือสำรอง\n• ส. 26 ธ.ค. วันหยุดทดสอบ (วันหยุด)");
  assert.equal(weekMessage([], { from: "2026-12-21", to: "2026-12-27" }), null);
});

function env() {
  const sql = new DatabaseSync(":memory:");
  sql.exec(`CREATE TABLE gr_holidays (academic_year_id INTEGER, holiday_date TEXT, name TEXT, kind TEXT);
    INSERT INTO gr_holidays VALUES (1,'2026-12-07','วันหยุดชดเชยวันพ่อแห่งชาติ','holiday'),(1,'2026-12-10','วันรัฐธรรมนูญ','holiday'),(1,'2026-12-22','นอกสัปดาห์','activity');`);
  const prep = (q, a = []) => ({ bind: (...v) => prep(q, v), run: async () => ({ meta: { changes: sql.prepare(q).run(...a).changes } }), all: async () => ({ results: sql.prepare(q).all(...a) }) });
  return { sql, env: { NOTIFY_API_KEY: "k", DB: { prepare: (q) => prep(q) } } };
}

test("ส่งครั้งเดียวต่อสัปดาห์ ถึงบทบาทครู · ล้มเหลวแล้วลองใหม่ได้ · สัปดาห์ว่างไม่ส่ง", async () => {
  const { sql, env: e } = env(); const calls = []; const orig = globalThis.fetch;
  let ok = false;
  globalThis.fetch = async (url, init) => { calls.push({ url, body: JSON.parse(init.body) }); return new Response("{}", { status: ok ? 201 : 500 }); };
  try {
    const t = at("2026-12-06T18:01:00+07:00");
    await assert.rejects(weeklyCalendarPush(e, t));
    ok = true;
    assert.deepEqual(await weeklyCalendarPush(e, t), { sent: true });
    assert.deepEqual(await weeklyCalendarPush(e, t + 120000), { skipped: "done" });
    assert.equal(calls.length, 2);
    assert.match(calls[1].url, /\/api\/notifications$/);
    assert.deepEqual(calls[1].body.roles, ["teacher"]);
    assert.equal(calls[1].body.body, "• จ. 7 ธ.ค. วันหยุดชดเชยวันพ่อแห่งชาติ (วันหยุด)\n• พฤ. 10 ธ.ค. วันรัฐธรรมนูญ (วันหยุด)");
    sql.exec("DELETE FROM gr_holidays");
    assert.deepEqual(await weeklyCalendarPush(e, at("2026-12-13T18:00:00+07:00")), { skipped: "empty" });
    assert.equal(calls.length, 2);
    assert.deepEqual(await weeklyCalendarPush(e, at("2026-12-14T18:00:00+07:00")), { skipped: "not-due" });
  } finally { globalThis.fetch = orig; sql.close(); }
});
