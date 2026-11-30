// ผลงานของฉัน/บันทึกการอบรม: ตรวจชนิดไฟล์ + บันทึกสาเหตุที่อัปโหลดไม่ผ่าน
import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./notifications.test.mjs";
import { signJWT } from "../src/lib/crypto.js";
import { handleTeacherRecordsRoute, checkFile } from "../src/routes/teacher-records.js";

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
test("checkFile: ชนิดว่างดูจากนามสกุล · PDF มีไบต์นำหน้าได้ · ไฟล์ผิดชนิดไม่ผ่าน", async () => {
  assert.equal((await checkFile(new File([jpeg], "a.JPG", { type: "" }))).mimeType, "image/jpeg");
  assert.equal((await checkFile(new File(["x"], "รูป.heic", { type: "" }))).mimeType, "image/heic");
  assert.equal((await checkFile(new File(["﻿\n%PDF-1.7 ..."], "เกียรติบัตร.pdf", { type: "application/pdf" }))).mimeType, "application/pdf");
  assert.equal((await checkFile(new File(["%PDF-1.4"], "a.pdf", { type: "" }))).mimeType, "application/pdf");
  assert.match((await checkFile(new File(["hello"], "a.pdf", { type: "application/pdf" }))).error, /PDF/);
  assert.match((await checkFile(new File(["x"], "a.docx", { type: "" }))).error, /รับเฉพาะ/);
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
  const bad = new FormData(); bad.append("file", new File(["x"], "ผลงาน.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
  const r = await call(`/api/teacher-records/works/${id}/files`, "POST", bad);
  assert.equal(r.status, 400); assert.match(r.data.error, /รับเฉพาะ/);
  const log = env.raw.prepare("SELECT details FROM audit_logs WHERE action='works_file_reject' ORDER BY id DESC").get();
  assert.ok(log, "บันทึกสาเหตุ"); assert.match(log.details, /รับเฉพาะ/); assert(!log.details.includes("ผลงาน.docx"), "ไม่เก็บชื่อไฟล์");
  const list = (await call("/api/teacher-records/works?view=mine", "GET")).data;
  assert.equal(list.records.find((x) => x.id === id).files.length, 1);
});
