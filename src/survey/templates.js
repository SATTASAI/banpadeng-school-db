const r = (id, text) => ({ id, type: "rating", text, required: true });
const cert = {
  bg: null, thai_digits: true, fields: [
    { type: "text", text: "{ชื่อ}", x: 0.5, y: 0.46, w: 0.8, size: 40, font: "Sarabun", bold: true, color: "#1a1a1a", align: "center" },
    { type: "text", text: "เลขที่ {เลขที่}", x: 0.81, y: 0.08, w: 0.26, size: 14, font: "Sarabun", bold: false, color: "#1a1a1a", align: "right" },
    { type: "text", text: "ให้ไว้ ณ วันที่ {วันที่}", x: 0.5, y: 0.7, w: 0.6, size: 18, font: "Sarabun", bold: false, color: "#1a1a1a", align: "center" },
    { type: "qr", x: 0.07, y: 0.9, size: 56 },
  ],
};
export const TEMPLATES = [
  { key: "blank", name: "ฟอร์มเปล่า", title: "แบบฟอร์มใหม่", description: "", questions: [], settings: { audiences: ["public"], issue: "none" }, cert },
  { key: "satisfaction", name: "ความพึงพอใจกิจกรรม", title: "แบบประเมินความพึงพอใจ กิจกรรม...", description: "โปรดให้คะแนนตามความพึงพอใจของท่าน ผลประเมินสรุปในภาพรวมโดยไม่ระบุชื่อ",
    questions: [
      { id: "s1", type: "section", text: "ด้านการจัดกิจกรรม" }, r("q1", "กิจกรรมตรงตามวัตถุประสงค์"), r("q2", "ขั้นตอนการจัดกิจกรรมเป็นระบบ"), r("q3", "ระยะเวลาเหมาะสม"),
      { id: "s2", type: "section", text: "ด้านวิทยากร/ผู้ดำเนินกิจกรรม" }, r("q4", "ถ่ายทอดความรู้ได้ชัดเจน"), r("q5", "เปิดโอกาสให้มีส่วนร่วม"),
      { id: "s3", type: "section", text: "ด้านสถานที่และสื่ออุปกรณ์" }, r("q6", "สถานที่เหมาะสม"), r("q7", "สื่อและอุปกรณ์เพียงพอ"),
      { id: "s4", type: "section", text: "ด้านการนำไปใช้" }, r("q8", "นำความรู้ไปใช้ประโยชน์ได้"), r("q9", "ความพึงพอใจต่อกิจกรรมในภาพรวม"),
      { id: "q10", type: "long", text: "ข้อเสนอแนะ", required: false },
    ], settings: { audiences: ["public"], issue: "instant" }, cert },
  { key: "quiz", name: "แบบทดสอบ (มีเกณฑ์ผ่าน)", title: "แบบทดสอบ เรื่อง...", description: "",
    questions: [{ id: "q1", type: "choice", text: "คำถามข้อที่ 1", required: true, options: ["ตัวเลือก 1", "ตัวเลือก 2", "ตัวเลือก 3", "ตัวเลือก 4"], correct: 0, points: 1 }],
    settings: { audiences: ["public"], issue: "score", pass: 80 }, cert },
];
