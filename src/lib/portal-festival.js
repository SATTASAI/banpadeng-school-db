// ธีมเทศกาลของหน้า portal — เปลี่ยนสีพื้นหลัง/สีเน้น + ของตกแต่งเคลื่อนไหวอัตโนมัติตามวันที่ (เวลาไทย)
// วันจันทรคติไทยคำนวณจาก thai-holidays.js · ตรุษจีนจากตารางที่ตรวจแล้ว (ปีที่ไม่มีในตาราง = ไม่แสดงธีมตรุษจีน)
// ช่วงที่ซ้อนกัน: รายการที่อยู่ก่อนในลำดับชนะ (คำสั่งผู้ใช้ 7 ธ.ค. 2569)
import { buddhistHolidays, lunarDate } from "./thai-holidays.js";
import { CHINESE_FESTIVALS } from "../data/chinese-festivals.js";

export const FESTIVALS = {
  newyear: "เทศกาลปีใหม่",
  children: "วันเด็กแห่งชาติ",
  teacher: "วันครู",
  cny: "เทศกาลตรุษจีน",
  makha: "วันมาฆบูชา",
  songkran: "เทศกาลสงกรานต์",
  visakha: "วันวิสาขบูชา",
  asalha: "วันอาสาฬหบูชา · วันเข้าพรรษา",
  mother: "วันแม่แห่งชาติ",
  loykrathong: "วันลอยกระทง",
  father: "วันพ่อแห่งชาติ",
  christmas: "เทศกาลคริสต์มาส",
};

const shift = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export function bangkokToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function loyKrathong(year) {
  try {
    for (let d = `${year}-10-15`; d <= `${year}-12-15`; d = shift(d, 1)) {
      const l = lunarDate(d);
      if (l.day === 15 && l.month === 12) return d;
    }
  } catch { /* ปีนอกช่วงที่คำนวณได้ */ }
  return null;
}

// ช่วงวันของแต่ละเทศกาลในปี ค.ศ. year → [[key, from, to], ...] ตามลำดับความสำคัญ
export function festivalRanges(year) {
  const y = String(year);
  const out = [];
  // วันเด็ก = เสาร์ที่สองของเดือนมกราคม
  const jan1 = new Date(Date.UTC(year, 0, 1)).getUTCDay();
  const children = `${y}-01-${String(8 + (6 - jan1 + 7) % 7).padStart(2, "0")}`;
  out.push(["children", shift(children, -2), children]);
  out.push(["teacher", `${y}-01-14`, `${y}-01-16`]);
  out.push(["newyear", `${year - 1}-12-28`, `${y}-01-03`], ["newyear", `${y}-12-28`, `${year + 1}-01-03`]);
  const cny = CHINESE_FESTIVALS[year]?.newYear;
  if (cny) out.push(["cny", shift(`${y}-${cny}`, -2), shift(`${y}-${cny}`, 2)]);
  let b = {};
  try { b = buddhistHolidays(year); } catch { /* ปีนอกช่วงที่คำนวณได้ */ }
  if (b.makha) out.push(["makha", shift(b.makha, -1), b.makha]);
  if (b.visakha) out.push(["visakha", shift(b.visakha, -1), b.visakha]);
  if (b.asalha) out.push(["asalha", shift(b.asalha, -1), b.lent || b.asalha]);
  out.push(["songkran", `${y}-04-10`, `${y}-04-16`]);
  out.push(["mother", `${y}-08-08`, `${y}-08-12`]);
  const loy = loyKrathong(year);
  if (loy) out.push(["loykrathong", shift(loy, -2), loy]);
  out.push(["father", `${y}-12-01`, `${y}-12-05`]);
  out.push(["christmas", `${y}-12-20`, `${y}-12-27`]);
  return out;
}

// เทศกาลของวันที่ iso (YYYY-MM-DD เวลาไทย) → { key, name } หรือ null
export function festivalOn(iso) {
  const year = Number(iso.slice(0, 4));
  for (const [key, from, to] of festivalRanges(year)) {
    if (iso >= from && iso <= to) return { key, name: FESTIVALS[key] };
  }
  return null;
}
