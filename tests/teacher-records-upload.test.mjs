// ผลงานของฉัน/บันทึกการอบรม: รับไฟล์ทุกชนิด ≤ 30 MB · ไฟล์ไม่ปลอดภัยดาวน์โหลดเท่านั้น · บันทึกสาเหตุที่อัปโหลดไม่ผ่าน
import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./notifications.test.mjs";
import { signJWT } from "../src/lib/crypto.js";
import { handleTeacherRecordsRoute, checkFile } from "../src/routes/teacher-records.js";

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
test("checkFile: รับไฟล์ทุกชนิด ไม่เกิน 30 MB · ชนิดว่างดูจากนามสกุล", async () => {
  assert.equal((await checkFile(new File([jpeg], "a.JPG", { type: "" }))).mimeType, "image/jpeg");
  assert.equal((await checkFile(new File(["x"], "รูป.heic", { type: "" }))).mimeType, "image/heic");
  assert.equal((await checkFile(new File(["x"], "ผลงาน.docx", { type: "" }))).mimeType, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  assert.equal((await checkFile(new File(["x"], "สไลด์.pptx", { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }))).mimeType, "application/vnd.openxmlformats-officedocument.presentationml.presentation");
  assert.equal((await checkFile(new File(["x"], "ไม่มีนามสกุล", { type: "" }))).mimeType, "application/octet-stream");
  assert.equal((await checkFile(new File(["x"], "a.pdf", { type: "application/pdf" }))).mimeType, "application/pdf");
  assert.match((await checkFile(new File([new Uint8Array(30 * 1024 * 1024 + 1)], "big.mp4", { type: "video/mp4" }))).error, /30 MB/);
  assert.match((await checkFile(new File([], "empty.txt"))).error, /ว่าง/);
});

test("อัปโหลดไฟล์ผลงานของตนได้ · ไม่ผ่านบันทึกสาเหตุใน audit", async () => {
  const env = await fixture();
  const u = env.raw.prepare("SELECT id FROM users WHERE role='teacher' LIMIT 1").get().id;
  const drive = { ready: () => "", token: async () => "t", async request(t, p) {
    if (p.startsWith("/files?q=")) return Response.json({ files: [] });
    if (p.startsWith("/files?fields=id")) return Response.json({ id: "folder" });
    if (p.startsWith("/upload/")) return Response.json({ id: "drive-file" });
    return Response.json({}); } };
  const call = async (path, method, body) => {
    const token = await signJWT({ sub: u }, env.JWT_SECRET), form = body instanceof FormData;
    const req = new Request(`https://x${path}`, { method, headers: { Cookie: `bpd_session=${token}`, ...(form ? {} : { "Content-Type": "application/json" }) }, body: body ? (form ? body : JSON.stringify(body)) : undefined });
    const r = await handleTeacherRecordsRoute(req, env, new URL(req.url).pathname, method, drive);
    return { status: r.status, data: await r.json() };
  };
  const id = (await call("/api/teacher-records/works", "POST", { title: "ครูดีเด่น", category: "รางวัล" })).data.id;
  const ok = new FormData(); ok.append("file", new File([jpeg], "รางวัล.jpg", { type: "" }));
  assert.equal((await call(`/api/teacher-records/works/${id}/files`, "POST", ok)).status, 200);
  const doc = new FormData(); doc.append("file", new File(["PK"], "ผลงาน.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
  assert.equal((await call(`/api/teacher-records/works/${id}/files`, "POST", doc)).status, 200, "Word อัปได้");
  const html = new FormData(); html.append("file", new File(["<script>alert(1)</script>"], "x.html", { type: "text/html" }));
  assert.equal((await call(`/api/teacher-records/works/${id}/files`, "POST", html)).status, 200);
  const big = new FormData(); big.append("file", new File([new Uint8Array(30 * 1024 * 1024 + 1)], "big.mov", { type: "video/quicktime" }));
  const r = await call(`/api/teacher-records/works/${id}/files`, "POST", big);
  assert.equal(r.status, 400); assert.match(r.data.error, /30 MB/);
  const log = env.raw.prepare("SELECT details FROM audit_logs WHERE action='works_file_reject' ORDER BY id DESC").get();
  assert.ok(log, "บันทึกสาเหตุ"); assert.match(log.details, /30 MB/); assert(!log.details.includes("big.mov"), "ไม่เก็บชื่อไฟล์");
  // ไฟล์ที่ไม่ปลอดภัยเปิดในเบราว์เซอร์ = ดาวน์โหลดเท่านั้น
  const files = env.raw.prepare("SELECT id, mime_type FROM teacher_record_files WHERE record_id = ? ORDER BY id").all(id);
  assert.equal(files.length, 3);
  const token = await signJWT({ sub: u }, env.JWT_SECRET);
  const serve = async (fid) => handleTeacherRecordsRoute(new Request(`https://x/api/teacher-records/files/${fid}`, { headers: { Cookie: `bpd_session=${token}` } }), env, `/api/teacher-records/files/${fid}`, "GET", drive);
  const h = await serve(files[2].id);
  assert.match(h.headers.get("Content-Disposition"), /^attachment/); assert.equal(h.headers.get("Content-Type"), "application/octet-stream");
  assert.match((await serve(files[0].id)).headers.get("Content-Disposition"), /^inline/, "ภาพเปิดดูได้");
  const list = (await call("/api/teacher-records/works?view=mine", "GET")).data;
  assert.equal(list.records.find((x) => x.id === id).files.length, 3);
});
