// แจ้งเตือนกิจกรรม/วันหยุดประจำสัปดาห์ — ทุกวันอาทิตย์ 18:00 (เวลาไทย) ส่งรายการของสัปดาห์ถัดไป (จ.–อา.)
// ข้อมูล: gr_holidays ของระบบผลการเรียน (อ่านอย่างเดียว) · ผู้รับ: อุปกรณ์บทบาทครูทั้งหมดใน school-notify
// สัปดาห์ที่ไม่มีรายการไม่ส่ง · กันส่งซ้ำด้วยตาราง weekly_calendar_push (1 แถว/สัปดาห์)
const DEFAULT_NOTIFY_ORIGIN = "https://notify.banpadengschool.ac.th";
const SEND_HOUR = 18;
const DAY = 86400000;
const WD = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
const MONTH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

const bkk = (ms) => new Date(ms + 7 * 3600000); // อ่านด้วย getUTC* = เวลาไทย
const iso = (d) => d.toISOString().slice(0, 10);
const thaiDate = (s) => { const d = new Date(`${s}T00:00:00Z`); return `${d.getUTCDate()} ${MONTH[d.getUTCMonth()]}`; };
const weekday = (s) => WD[new Date(`${s}T00:00:00Z`).getUTCDay()];

// วันอาทิตย์หลัง 18:00 → สัปดาห์ถัดไป { from: จันทร์, to: อาทิตย์ } · เวลาอื่น → null
export function dueWeek(nowMs = Date.now()) {
  const t = bkk(nowMs);
  if (t.getUTCDay() !== 0 || t.getUTCHours() < SEND_HOUR) return null;
  const mon = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()) + DAY);
  return { from: iso(mon), to: iso(new Date(mon.getTime() + 6 * DAY)) };
}

// รวมวันติดกันที่ชื่อ/ประเภทเดียวกันเป็นช่วงเดียว
export function weekMessage(rows, week) {
  const seen = new Set(), items = [];
  for (const r of [...rows].sort((a, b) => a.holiday_date.localeCompare(b.holiday_date))) {
    const kind = r.kind === "activity" ? "activity" : "holiday", k = `${r.holiday_date}|${r.name}|${kind}`;
    if (seen.has(k)) continue; seen.add(k);
    const last = items.findLast((x) => x.name === r.name && x.kind === kind);
    if (last && Date.parse(`${r.holiday_date}T00:00:00Z`) - Date.parse(`${last.to}T00:00:00Z`) === DAY) last.to = r.holiday_date;
    else items.push({ name: r.name, kind, from: r.holiday_date, to: r.holiday_date });
  }
  if (!items.length) return null;
  const when = (x) => x.from === x.to ? `${weekday(x.from)} ${thaiDate(x.from)}` : `${weekday(x.from)}–${weekday(x.to)} ${thaiDate(x.from)}–${thaiDate(x.to)}`;
  const lines = items.map((x) => `• ${when(x)} ${x.name}${x.kind === "holiday" ? " (วันหยุด)" : ""}`);
  let body = lines.join("\n");
  if (body.length > 1000) body = body.slice(0, 999) + "…";
  return { title: `กิจกรรมสัปดาห์นี้ ${thaiDate(week.from)}–${thaiDate(week.to)}`, body };
}

export async function weeklyCalendarPush(env, nowMs = Date.now()) {
  const week = dueWeek(nowMs);
  if (!week || !env.NOTIFY_API_KEY) return { skipped: "not-due" };
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS weekly_calendar_push (week_start TEXT PRIMARY KEY, status TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
  const claim = await env.DB.prepare("INSERT OR IGNORE INTO weekly_calendar_push (week_start, status) VALUES (?, 'sending')").bind(week.from).run();
  if (!claim.meta?.changes) return { skipped: "done" };
  try {
    const { results } = await env.DB.prepare(
      "SELECT holiday_date, name, COALESCE(kind, 'holiday') AS kind FROM gr_holidays WHERE holiday_date BETWEEN ? AND ? ORDER BY holiday_date LIMIT 50"
    ).bind(week.from, week.to).all();
    const msg = weekMessage(results || [], week);
    if (!msg) {
      await env.DB.prepare("UPDATE weekly_calendar_push SET status = 'empty' WHERE week_start = ?").bind(week.from).run();
      return { skipped: "empty" };
    }
    const origin = (env.NOTIFY_ORIGIN || DEFAULT_NOTIFY_ORIGIN).replace(/\/$/, "");
    const res = await fetch(origin + "/api/notifications", {
      method: "POST", signal: AbortSignal.timeout(10000),
      headers: { authorization: `Bearer ${env.NOTIFY_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ ...msg, roles: ["teacher"], source: `system-weekly:${week.from}` }),
    });
    if (!res.ok) throw new Error(`school-notify HTTP ${res.status}`);
    await env.DB.prepare("UPDATE weekly_calendar_push SET status = 'sent' WHERE week_start = ?").bind(week.from).run();
    return { sent: true };
  } catch (error) {
    // ปล่อยให้รอบ cron ถัดไป (ภายในคืนวันอาทิตย์) ลองใหม่
    await env.DB.prepare("DELETE FROM weekly_calendar_push WHERE week_start = ? AND status = 'sending'").bind(week.from).run();
    throw error;
  }
}
