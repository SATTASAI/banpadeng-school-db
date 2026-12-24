// สร้าง PDF เกียรติบัตร: จัดเรียงอักษรไทยด้วย fontkit (GSUB/GPOS) แล้ววาดเป็นเส้น — วรรณยุกต์ไม่ลอย/ไม่ทับ
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";
import qrcode from "qrcode-generator";
import { RANK_GAP, rankStyle, splitRank } from "../../public/survey/director.js";
import { fail, thaiDate, thaiDigits } from "./lib.js";
const fonts = new Map();
async function font(env, name, bold) {
  const file = `${name}-${bold ? "Bold" : "Regular"}.ttf`;
  if (!fonts.has(file)) {
    const res = await env.ASSETS.fetch(new Request(`https://assets.local/survey/fonts/${file}`));
    if (!res.ok) throw new Error(`font ${file} ${res.status}`);
    fonts.set(file, fontkit.create(new Uint8Array(await res.arrayBuffer())));
  }
  return fonts.get(file);
}
export function fillText(tpl, v, digits) {
  const map = { "{ชื่อ}": v.name, "{เลขที่}": v.serial, "{วันที่}": v.date, "{กิจกรรม}": v.title, "{คะแนน}": v.score, "{ร้อยละ}": v.percent, "{ห้อง}": v.classroom, "{ผอ.}": v.director };
  const out = tpl.replace(/\{[^{}]+\}/g, (k) => (k in map ? String(map[k] ?? "") : k));
  return digits ? thaiDigits(out) : out;
}
export function certValues(form, cert, resp) {
  return { name: cert.name, serial: cert.serial || "", title: form.title, classroom: resp?.classroom || "", director: splitRank(form.cert.sign?.name).name,
    date: thaiDate(form.settings.event_date || cert.issued_at),
    score: resp?.max_score ? `${resp.score}/${resp.max_score}` : "", percent: resp?.max_score ? String(Math.round((resp.score / resp.max_score) * 100)) : "" };
}
// "น้ำ": แยกสระอำเป็นนิคหิต+อา โดยให้วรรณยุกต์อยู่เหนือนิคหิต (บางฟอนต์ไม่มีกฎนี้ในตัว วรรณยุกต์จึงซ้อนทับ)
const shapeAm = (s) => s.replace(/([\u0e48-\u0e4b]?)\u0e33/g, "\u0e4d$1\u0e32");
function drawLine(page, f, str, { left, width, center, size, color, align, ls = 0 }) {
  const run = f.layout(shapeAm(str));
  // เพิ่มช่องไฟก่อนตัวอักษรที่กินที่เท่านั้น สระบน/ล่างและวรรณยุกต์จึงไม่หลุดจากพยัญชนะ
  const gap = run.positions.map((p, i) => (i && p.xAdvance > 0 ? ls : 0));
  const adv = run.positions.reduce((a, p, i) => a + p.xAdvance / f.unitsPerEm + gap[i], 0);
  if (adv * size > width) size = width / adv; // ชื่อยาวเกินกรอบ → ย่อให้พอดี
  const k = size / f.unitsPerEm;
  const total = adv * size;
  let x = align === "left" ? left : align === "right" ? left + width - total : left + (width - total) / 2;
  const base = center - ((f.ascent + f.descent) / 2) * k;
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i];
    x += gap[i] * size;
    const d = g.path.toSVG();
    // drawSvgPath กลับแกน y ให้ (SVG ลงล่าง) จึงกลับพิกัดของฟอนต์ก่อน
    if (d) page.drawSvgPath(g.path.scale(1, -1).toSVG(), { x: x + p.xOffset * k, y: base + p.yOffset * k, scale: k, color });
    x += p.xAdvance * k;
  });
}
const hexColor = (c) => rgb(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));

// drawBg=false: ตัวอย่างสด — หน้าเว็บวางพื้นหลังเอง ไฟล์จึงเล็กและเร็ว
export async function certPdf(env, spec, values, verifyUrl, drawBg = true) {
  if (!spec.bg) fail(400, "ยังไม่ได้อัปโหลดพื้นหลังเกียรติบัตร");
  const obj = await env.SURVEY_FILES.get(spec.bg.key);
  if (!obj) fail(404, "ไม่พบไฟล์พื้นหลังเกียรติบัตร");
  const bytes = new Uint8Array(await obj.arrayBuffer());
  const pdf = await PDFDocument.create();
  const holder = drawBg ? pdf : await PDFDocument.create();
  const img = spec.bg.type === "image/png" ? await holder.embedPng(bytes) : await holder.embedJpg(bytes);
  const long = 842, ratio = img.width / img.height; // ด้านยาว = A4
  const W = ratio >= 1 ? long : long * ratio, H = ratio >= 1 ? long / ratio : long;
  const page = pdf.addPage([W, H]);
  if (drawBg) page.drawImage(img, { x: 0, y: 0, width: W, height: H });
  for (const f of spec.fields) {
    const cx = f.x * W, cy = H - f.y * H;
    if (f.type === "qr") {
      const qr = qrcode(0, "M"); qr.addData(verifyUrl); qr.make();
      const n = qr.getModuleCount(), m = f.size / (n + 4), x0 = cx - f.size / 2, y0 = cy + f.size / 2;
      page.drawRectangle({ x: x0, y: y0 - f.size, width: f.size, height: f.size, color: rgb(1, 1, 1) });
      let d = "";
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`;
      page.drawSvgPath(d, { x: x0, y: y0, scale: m, color: rgb(0, 0, 0) });
      continue;
    }
    if (f.type === "sign") {
      const file = spec.sign && await env.SURVEY_FILES.get(spec.sign.key);
      if (!file) fail(500, "ไม่พบลายเซ็น ผอ. ของแบบฟอร์มนี้"); // ไม่ออกใบที่ลายเซ็นหาย
      const pic = await pdf.embedPng(new Uint8Array(await file.arrayBuffer())), h = f.size * pic.height / pic.width;
      page.drawImage(pic, { x: cx - f.size / 2, y: cy - h / 2, width: f.size, height: h });
      const { rank } = splitRank(spec.sign.name), st = rankStyle(spec.fields), right = cx - f.size / 2 - RANK_GAP;
      if (rank && right > 0) drawLine(page, await font(env, st.font, st.bold), rank, { left: 0, width: right, center: cy, size: st.size, color: hexColor(st.color), align: "right", ls: st.ls ?? 0 });
      continue;
    }
    const lines = fillText(f.text, values, spec.thai_digits).split("\n"), lh = f.size * (f.lh ?? 1.5);
    const face = await font(env, f.font, f.bold);
    lines.forEach((line, i) => {
      if (line.trim()) drawLine(page, face, line, { left: cx - (f.w * W) / 2, width: f.w * W, center: cy + ((lines.length - 1) / 2 - i) * lh, size: f.size, color: hexColor(f.color), align: f.align, ls: f.ls ?? 0 });
    });
  }
  pdf.setTitle(`${values.title} - ${values.name}`);
  pdf.setProducer("โรงเรียนบ้านป่าเด็ง");
  return pdf.save();
}
