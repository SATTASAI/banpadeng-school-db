// ลายเซ็น ผอ. จากคลังกลาง (teacher_signatures) — ครูทุกคนใส่ในเกียรติบัตรได้ ตามที่โรงเรียนกำหนด
// เก็บสำเนาไว้กับฟอร์มตอนบันทึก: เปลี่ยน ผอ./ลายเซ็นภายหลัง เกียรติบัตรเดิมไม่เปลี่ยนตาม
import { executives, isDirector } from "../lib/leave-data.js";
import { ensureSignatures, signatureFor } from "../lib/signatures.js";
import { fail, sha256 } from "./lib.js";

export const hasSign = (cert) => cert.fields.some((f) => f.type === "sign");
export async function directorSign(env) {
  await ensureSignatures(env); // มีตารางบุคลากร+ลายเซ็นครบก่อนอ่าน
  const list = (await executives(env)).filter(isDirector);
  if (list.length !== 1) return null; // ไม่มีหรือมีมากกว่าหนึ่งคน = ไม่เดา
  for (const id of list[0].user_ids) {
    const s = await signatureFor(env, id);
    if (!s?.data_url) continue;
    const bytes = Uint8Array.from(atob(s.data_url.split(",")[1]), (c) => c.charCodeAt(0)), v = new DataView(bytes.buffer);
    return { name: list[0].full_name, ratio: v.getUint32(16) / v.getUint32(20), data: s.data_url, bytes };
  }
  return null;
}
export async function snapshotSign(env) {
  const s = await directorSign(env) || fail(400, "ยังไม่มีลายเซ็น ผอ. ในระบบ แจ้งผู้ดูแลให้อัปโหลดที่หน้าตั้งค่าผู้อนุมัติ");
  const key = `sign/${await sha256(s.data)}.png`;
  await env.SURVEY_FILES.put(key, s.bytes, { httpMetadata: { contentType: "image/png" } });
  return { key, name: s.name };
}
