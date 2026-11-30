# ติดตามนักเรียน (ระบบสนับสนุน)

เมนู ระบบสนับสนุน → **ติดตามนักเรียน** (`/student-tracking.html`) ใช้ติดตามนักเรียนที่ขาดเรียนนานหรือติดต่อไม่ได้

## ข้อมูล

- เคส (`student_tracking_cases`): นักเรียน (เก็บชั้น/ห้องตอนเปิดเคส) สาเหตุ วันที่เริ่มขาด สถานะ ผู้ปกครองที่ติดต่อ + ความเกี่ยวข้อง + เบอร์โทร หมายเหตุ
- สถานะ: กำลังติดตาม · ติดต่อได้แล้ว · กลับมาเรียนแล้ว · ย้ายโรงเรียน · ออกกลางคัน · ปิดเคส — นักเรียน 1 คนมีเคสที่ยังติดตาม (กำลังติดตาม/ติดต่อได้แล้ว) ได้ครั้งละ 1 เคส (ซ้ำตอบ 409)
- บันทึกการติดตาม (`student_tracking_logs`): วันที่ วิธี (โทรศัพท์ เยี่ยมบ้าน LINE ผ่านผู้นำชุมชน ฯลฯ) ผล เปลี่ยนสถานะเคสพร้อมกันได้
- ไฟล์ (`student_tracking_files`): แนบกับบันทึกการติดตามหรือกับเคส ครั้งละ ≤ 5 ไฟล์ ไฟล์ละ ≤ 20 MB รับภาพ PDF Word Excel PowerPoint วิดีโอ เสียง
- เปิดเคสใหม่: ผู้ปกครองจากทะเบียนนักเรียน (`guardians`) กรอกให้อัตโนมัติ แก้ได้

## Google Drive

- `GOOGLE_DRIVE_FOLDER_ID` (หรือ `STUDENT_TRACKING_PARENT_ID`) / `ติดตามนักเรียน` / `<ชั้น>-<ห้อง>` / `<เลขประจำตัว> <ชื่อ>` — จำ id โฟลเดอร์ใน `student_tracking_folders`
- เปิดไฟล์ผ่าน `GET /api/student-tracking/files/:id` (ภาพ/PDF แสดงในหน้า, `?download=1` ดาวน์โหลด)

## สิทธิ์ (คำสั่งผู้ใช้ 30 พ.ย. 2569)

- ดู: บุคลากรทุกคนที่ล็อกอิน (ยกเว้นบัญชี viewer)
- เปิด/แก้/ลบ: ครูประจำชั้นของนักเรียน (`gr_homerooms` ปีที่เปิดใช้ / `learner_class_assignments` ภาคปัจจุบัน) + ผู้บริหาร (`executive`) + `superadmin`
- ลบเคส/บันทึก = soft delete พร้อมเหตุผล (`deleted_at`, `deleted_by`, `delete_reason`) ไฟล์ใน Drive คงอยู่ · ลบไฟล์ = ย้ายลงถังขยะ Drive (กู้ได้ 30 วัน)
- ทุกการเปลี่ยนแปลงบันทึก `audit_logs` (resource = `student_tracking`) โดยไม่เก็บชื่อนักเรียน/เบอร์ผู้ปกครอง

## แจ้งเตือน (school-notify)

- เข้ากระดิ่งและมือถือ (Web Push ผ่าน school-notify, หมวด "ติดตามนักเรียน" ปิดได้ที่บัญชีของฉัน) ไม่ส่ง LINE · ธีมสีส้มในกระดิ่ง · กดแล้วเปิดเคส (`/student-tracking.html?case=<id>`)
- เปิดเคสใหม่ · บันทึกการติดตามใหม่ · เปลี่ยนสถานะเคส → ผู้บริหาร (`executive`) + `superadmin` + ครูประจำชั้นของนักเรียน ยกเว้นผู้ทำรายการ
- เคสที่ยังติดตามและไม่มีบันทึกการติดตามเกิน 7 วัน → เตือนครูประจำชั้น (cron วันละครั้งหลัง 08:00 น., เตือนซ้ำทุก 7 วันจนกว่าจะมีการติดตาม)
- ข้อความไม่ใส่ชื่อนักเรียน บอกเฉพาะห้อง (แสดงบนหน้าจอล็อกได้) · ตาราง `student_tracking_notifications`, `student_tracking_state`

## API

`GET /api/student-tracking/permissions` · `GET|POST /api/student-tracking` · `GET /api/student-tracking/students` (นักเรียนที่เปิดเคสได้) · `GET|PATCH|DELETE /api/student-tracking/:id` · `POST /api/student-tracking/:id/logs` (multipart) · `PATCH|DELETE /api/student-tracking/:id/logs/:logId` · `POST /api/student-tracking/:id/files` (multipart) · `GET|DELETE /api/student-tracking/files/:fileId`
