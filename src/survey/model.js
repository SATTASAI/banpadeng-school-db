// ตรวจ/ทำความสะอาดนิยามฟอร์ม คำตอบ การให้คะแนน และสถิติ (ไม่แตะฐานข้อมูล — ทดสอบได้ตรง ๆ)
import { FONTS, hasBold } from "../../public/survey/fonts.js";
import { fail, isEmail, text } from "./lib.js";
export const TYPES = ["section", "rating", "choice", "multi", "short", "long"];
export const AUDIENCES = ["public", "staff", "student"];
// หมวดมาตรฐานของเกียรติบัตรในบัญชีครู (ครูเพิ่มหมวดเองได้)
export const CATEGORIES = ["อบรม/สัมมนา", "กิจกรรมโรงเรียน", "การแข่งขัน", "รางวัล/ผลงาน", "อื่น ๆ"];
export const ISSUE = ["none", "instant", "score", "approval"];
const fontOf = (f) => (FONTS.includes(f.font) ? f.font : "Sarabun");
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };

export function cleanQuestions(list) {
  if (!Array.isArray(list) || list.length > 150) fail(400, "จำนวนข้อไม่ถูกต้อง (ไม่เกิน 150 ข้อ)");
  const seen = new Set();
  return list.map((q) => {
    const id = String(q?.id || "");
    if (!/^[a-z0-9]{1,20}$/.test(id) || seen.has(id)) fail(400, "รหัสข้อไม่ถูกต้อง");
    seen.add(id);
    if (!TYPES.includes(q.type)) fail(400, "ชนิดคำถามไม่ถูกต้อง");
    const out = { id, type: q.type, text: text(q.text, 1000) };
    if (q.type === "section") return out;
    out.required = !!q.required;
    if (q.type === "choice" || q.type === "multi") {
      out.options = (Array.isArray(q.options) ? q.options : []).slice(0, 30).map((o) => text(o, 300));
      if (q.type === "choice" && Number.isInteger(q.correct) && q.correct >= 0 && q.correct < out.options.length) {
        out.correct = q.correct;
        out.points = num(q.points, 0.5, 100, 1);
      }
    }
    return out;
  });
}
const dt = (v) => (/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v || "") ? v : "");
export function cleanSettings(s = {}) {
  const audiences = AUDIENCES.filter((a) => (s.audiences || []).includes(a));
  return {
    audiences: audiences.length ? audiences : ["public"],
    issue: ISSUE.includes(s.issue) ? s.issue : "none",
    pass: Math.round(num(s.pass, 1, 100, 80)),
    retake: s.retake !== false,
    verify_student: s.verify_student !== false,
    opens_at: dt(s.opens_at), closes_at: dt(s.closes_at),
    event_date: /^\d{4}-\d\d-\d\d$/.test(s.event_date || "") ? s.event_date : "",
    serial_prefix: text(s.serial_prefix, 40),
    category: CATEGORIES.includes(s.category) ? s.category : CATEGORIES[1],
    mail_subject: text(s.mail_subject, 200), mail_body: text(s.mail_body, 2000),
  };
}
export function cleanCert(c = {}, keepBg = null, keepSign = null) {
  const fields = (Array.isArray(c.fields) ? c.fields : []).slice(0, 30).map((f) => {
    const base = { type: ["qr", "sign"].includes(f.type) ? f.type : "text", x: num(f.x, 0, 1, 0.5), y: num(f.y, 0, 1, 0.5) };
    if (base.type === "qr") return { ...base, size: num(f.size, 30, 300, 60) };
    if (base.type === "sign") return { ...base, size: num(f.size, 30, 400, 130) };
    return { ...base, text: text(f.text, 500), w: num(f.w, 0.05, 1, 0.8), size: num(f.size, 6, 150, 24),
      lh: num(f.lh ?? 1.5, 0.7, 4, 1.5), ls: num(f.ls ?? 0, -0.1, 1, 0), // ระยะบรรทัด (เท่าของขนาดอักษร) · ช่องไฟ (สัดส่วนของขนาดอักษร)
      font: fontOf(f), bold: !!f.bold && hasBold(fontOf(f)),
      color: /^#[0-9a-f]{6}$/i.test(f.color || "") ? f.color : "#1a1a1a", align: ["left", "center", "right"].includes(f.align) ? f.align : "center" };
  });
  return { bg: keepBg, sign: keepSign, thai_digits: !!c.thai_digits, fields };
}
// โครงข้อสอบที่ห้ามเปลี่ยนเมื่อมีผู้ตอบแล้ว (แก้ถ้อยคำได้)
export const signature = (qs) => JSON.stringify(qs.map((q) => [q.id, q.type, q.options?.length ?? 0, q.correct ?? null, q.points ?? null]));

// เวลาเปิด/ปิดกรอกเป็นเวลาไทย
const bkk = (v) => Date.parse(`${v}:00+07:00`);
export function openState(form, ms = Date.now()) {
  if (form.status !== "open") return form.status === "closed" ? "closed" : "draft";
  if (form.settings.opens_at && ms < bkk(form.settings.opens_at)) return "early";
  if (form.settings.closes_at && ms > bkk(form.settings.closes_at)) return "closed";
  return "open";
}
export function checkReady(form) {
  const qs = form.questions.filter((q) => q.type !== "section");
  if (!qs.length) fail(400, "ยังไม่มีคำถาม");
  for (const q of qs) {
    if (!q.text) fail(400, "มีข้อที่ยังไม่ได้พิมพ์คำถาม");
    if (q.options && (q.options.length < 2 || q.options.some((o) => !o))) fail(400, `ตัวเลือกไม่ครบ: ${q.text}`);
  }
  if (form.settings.issue !== "none") {
    if (!form.cert.bg) fail(400, "ยังไม่ได้อัปโหลดพื้นหลังเกียรติบัตร");
    if (!form.cert.fields.some((f) => f.type === "text" && f.text.includes("{ชื่อ}"))) fail(400, "เกียรติบัตรยังไม่มีช่อง {ชื่อ}");
  }
  if (form.settings.issue === "score" && !qs.some((q) => q.correct != null)) fail(400, "ออกเกียรติบัตรตามคะแนน ต้องมีข้อที่ตั้งเฉลยอย่างน้อย 1 ข้อ");
}
export function readAnswers(questions, raw) {
  const out = {};
  let score = 0, max = 0;
  for (const q of questions) {
    if (q.type === "section") continue;
    const v = raw?.[q.id];
    let a = null;
    if (q.type === "rating" && Number.isInteger(v) && v >= 1 && v <= 5) a = v;
    else if (q.type === "choice" && Number.isInteger(v) && v >= 0 && v < q.options.length) a = v;
    else if (q.type === "multi" && Array.isArray(v)) {
      const picked = [...new Set(v)].filter((i) => Number.isInteger(i) && i >= 0 && i < q.options.length);
      a = picked.length ? picked : null;
    } else if (q.type === "short" || q.type === "long") a = text(v, q.type === "short" ? 300 : 3000) || null;
    if (a == null && q.required) fail(400, `ยังไม่ได้ตอบ: ${q.text}`);
    if (a != null) out[q.id] = a;
    if (q.correct != null) { max += q.points; if (a === q.correct) score += q.points; }
  }
  return { answers: out, score: max ? score : null, max: max || null };
}
export function readPerson(body, needEmail) {
  const name = text(body.name, 120).replace(/\s+/g, " ");
  const email = text(body.email, 254).toLowerCase();
  if (name.length < 2) fail(400, "กรุณากรอกชื่อ–สกุล");
  if (needEmail && !email) fail(400, "กรุณากรอกอีเมลสำหรับรับเกียรติบัตร");
  if (email && !isEmail(email)) fail(400, "อีเมลไม่ถูกต้อง");
  return { name, email };
}

export const LEVELS = [[4.51, "มากที่สุด"], [3.51, "มาก"], [2.51, "ปานกลาง"], [1.51, "น้อย"], [0, "น้อยที่สุด"]];
export function stats(values) {
  const n = values.length;
  if (!n) return { n: 0, mean: null, sd: null, level: "-" };
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const sd = n > 1 ? Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0;
  const shown = Math.round((mean + 1e-9) * 100) / 100; // แปลผลจากค่าที่แสดง 2 ตำแหน่ง
  return { n, mean: shown, sd: Math.round((sd + 1e-9) * 100) / 100, level: LEVELS.find(([lo]) => shown >= lo)[1] };
}
export function report(questions, answers) {
  const all = [];
  let section = null;
  const items = questions.map((q) => {
    if (q.type === "section") { section = { type: "section", text: q.text, values: [] }; return section; }
    const vals = answers.map((a) => a[q.id]).filter((v) => v != null);
    const item = { id: q.id, type: q.type, text: q.text, n: vals.length };
    if (q.type === "rating") {
      all.push(...vals); section?.values.push(...vals);
      return { ...item, ...stats(vals), counts: [5, 4, 3, 2, 1].map((s) => vals.filter((v) => v === s).length) };
    }
    if (q.options) return { ...item, correct: q.correct ?? null, options: q.options.map((o, i) => ({ text: o, n: vals.filter((v) => (q.type === "multi" ? v.includes(i) : v === i)).length })) };
    return { ...item, texts: [...vals].sort((a, b) => String(a).localeCompare(String(b), "th")) };
  }).map((i) => (i.type === "section" ? { type: "section", text: i.text, ...(i.values.length ? { stats: stats(i.values) } : {}) } : i));
  return { overall: stats(all), items };
}
