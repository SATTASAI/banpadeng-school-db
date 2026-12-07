# Portal โรงเรียน + ล็อกอินครั้งเดียว

- **portal**: `https://system.banpadengschool.ac.th` — ครูล็อกอินที่นี่ครั้งเดียว หลังล็อกอินมาที่ `/portal.html`
  แสดงไอคอนเฉพาะระบบที่บัญชีใช้ได้ (ไม่มีสื่อการสอน/ประกาศข่าว · School Notify เฉพาะแอดมิน) (`GET /api/portal/apps`; ประเมิน PA ใช้ `/api/evaluation/permissions`) กดแล้วไอคอนขยายกลางจอแล้วเปิดระบบ
- **งานของฉันวันนี้** (การ์ดใต้วิดเจ็ต, `GET /api/portal/today` + `/api/notifications` เดิม): แผนการสอน: ครูส่งแค่ 1 วิชาจากที่สอน — มีไฟล์ใน `tm_lesson_plans` ของภาคเรียนปัจจุบันอย่างน้อย 1 ไฟล์ = ไม่มีงานค้าง · ยังไม่มี = งานค้าง 1 รายการ แสดงวิชาที่สอน (ข้อมูลกลางจากฝ่ายวัดผล) ให้เลือกส่ง → แตะไป teachingmedia `to=plans` · แจ้งเตือนที่ยังไม่อ่านของกระดิ่ง (2 รายการล่าสุด, แตะ = อ่านแล้วเปิดหน้าใน office) · ผู้ชมภายนอกไม่เห็นการ์ด
- **ปฏิทิน + สภาพอากาศ**: แตะการ์ดปฏิทิน = แผ่นปฏิทินวันหยุด (`public/js/work-calendar.js` ชุดเดียวกับ office, `/api/work-calendar`) · การ์ดสวัสดี: `navigator.geolocation` → `GET /api/portal/weather?lat=&lon=` (ปัด 1 ทศนิยม ไม่เก็บพิกัด) ไม่อนุญาต/ไม่มีพิกัด = ที่ตั้งโรงเรียน (`SCHOOL_LOCATION` ต.ป่าเด็ง โดยประมาณ) · ข้อมูล Open-Meteo แคช 15 นาที
- **ธีมเทศกาล** (`src/lib/portal-festival.js`): `/api/portal/apps` ส่ง `festival` ({key,name} หรือ null) ตามวันที่เวลาไทย → `body.fest-<key>` เปลี่ยนสีพื้นหลัง (`--bg0..3`) + สีเน้น (`--red`) และ canvas `#festFx` (z-index ใต้เนื้อหา, หยุดเมื่อ reduced-motion/เปิดระบบเต็มจอ/สลับแอป) · ช่วงวัน: ปีใหม่ 28 ธ.ค.–3 ม.ค. · วันเด็ก 2 วันก่อน–วันจริง · วันครู 14–16 ม.ค. · ตรุษจีน ±2 วัน (ตาราง `chinese-festivals.js`) · มาฆะ/วิสาขะ วันก่อน–วันจริง · อาสาฬหะ วันก่อน–เข้าพรรษา · สงกรานต์ 10–16 เม.ย. · วันแม่ 8–12 ส.ค. · ลอยกระทง 2 วันก่อน–วันจริง · วันพ่อ 1–5 ธ.ค. · คริสต์มาส 20–27 ธ.ค. · ดูล่วงหน้า `?festival=<key>`
- **รูปโปรไฟล์** (`src/routes/avatars.js`): เมนูบัญชี → ใส่/เปลี่ยน/ลบรูปโปรไฟล์ (เจ้าของบัญชีเท่านั้น ไม่ได้ระหว่าง view-as) · หน้าเว็บย่อเป็น JPEG จัตุรัส 256px · `PUT /api/me/avatar` (JPG/PNG/WebP ≤ 300KB ตรวจไบต์ต้นไฟล์) · `DELETE /api/me/avatar` · `GET /api/avatar/:id?v=` (ต้องล็อกอิน) · เก็บ R2 `avatars/<id>-<เวลา>.jpg` + ตาราง `user_avatars` · ลิงก์ส่งใน `/api/portal/apps` (`user.avatar`) และ `/api/auth/me` (`avatar_url`) → portal + แถบบน/ปุ่มบัญชีมือถือของระบบบริหาร
- **ระบบบริหารโรงเรียนเดิม**: ลิงก์ใหม่ตาม var `OFFICE_ORIGIN` (เช่น `https://office.banpadengschool.ac.th`) — Worker เดียวกัน
  - ไม่ตั้ง `OFFICE_ORIGIN` = ใช้โดเมนเดิม (ไอคอนพาไป `/dashboard.html`)
  - ตั้งแล้ว: ไอคอน → `/api/office-sso` → `office/sso?code=` (รหัสใช้ครั้งเดียว 60 วินาที `office_sso_codes`) → ตั้ง session ของโดเมน office
  - แอปที่ติดตั้งบน iPhone (PWA) เปิด `/dashboard.html` ในโดเมน portal แทน (iOS เปิดลิงก์ต่างโดเมนเป็นหน้าต่าง Safari ซ้อน) — grades/publicservice/activity/ธนาคาร เปิดเต็มจอในกรอบของ portal แทน (ระบบเหล่านั้นอนุญาตให้ portal ฝังด้วย `frame-ancestors`) ปัดจากขอบซ้ายไปขวาเพื่อกลับหน้าหลัก (ไม่มีปุ่ม) · Notify/ประเมิน PA ยังเปิดเป็นหน้าต่างซ้อน
  - หน้า `login.html` บนโดเมน office ส่งไปล็อกอินที่ portal แล้วกลับหน้าเดิม
- **ระบบอื่น**: grades / publicservice / activity / teachingmedia ใช้ `/api/<ระบบ>-sso` เดิม
- **session เดียวกับ portal (7 ธ.ค. 2569)**: grades / publicservice / activity / teachingmedia / ธนาคาร / notify ไม่มีหน้าล็อกอินของตัวเอง (API ล็อกอิน/passkey ของระบบนั้นตอบ 410 หรือ 403)
  - ออกรหัส SSO ทุกครั้งบันทึก `sso_code_parents(code_hash, parent_sid, expires_at)` = id ของ `auth_sessions` portal (`src/lib/sso-parent.js`)
  - ปลายทางลบแถวตอนแลกรหัส (`takeParentSid`) ผูก session ของตัวเองกับ parent_sid (JWT `psid` / ธนาคาร `portal_session_links` / notify `notify_portal_sessions`) แล้วตรวจ `auth_sessions.revoked_at` ทุกคำขอ (แคช 15 วินาที)
  - ไม่มี parent_sid หรือ session portal ถูกยกเลิก = ใช้ไม่ได้ → ระบบเด้งไปขอ session ใหม่จาก portal (ครั้งเดียวต่อแท็บ)
  - ออกจากระบบในระบบอื่น → `/logout.html` (POST `/api/auth/logout` แล้วไป `/login.html` ที่หน้าต่างหลัก) = ออกทุกระบบ
- **School Notify** (`/api/notify-sso`, เฉพาะ `isAdmin`): รหัสใน `notify_sso_codes` ของฐานกลาง → `notify/sso?code=` (notify มี binding `REGISTRY_DB`)
- **ธนาคาร** (`/api/bank-sso`): จับคู่บัญชี system ↔ ผู้ใช้ธนาคารใน BANK_DB `portal_bank_links`
  - อีเมล system ตรงกับชื่อผู้ใช้ธนาคารหรืออีเมลกู้รหัส (ต้องเจอคนเดียว) = จับคู่อัตโนมัติเมื่อกดเข้าครั้งแรก
  - ที่เหลือ superadmin จับคู่ที่ `/bank-links.html` · สิทธิ์ในธนาคารยังเป็นของเดิม
  - ครูทุกคนเห็นไอคอน · ยังไม่มีบัญชีธนาคาร = กดครั้งแรกบันทึกคำขอใน BANK_DB `portal_bank_requests` (PENDING) แล้วขึ้นหน้ารออนุมัติ · superadmin อนุมัติ/ไม่อนุมัติที่ `/bank-links.html` (จำนวนคำขอค้างแสดงที่เมนูโปรไฟล์ portal) · อนุมัติ = สร้างผู้ใช้ธนาคาร role `VIEWER` (CAN_VIEW_ALL_STUDENTS + CAN_VIEW_TRANSACTIONS, รหัสผ่านใช้ไม่ได้) + จับคู่ method `approved` · ไม่อนุมัติ = หน้าแจ้งว่าไม่ได้รับอนุมัติ (อนุมัติภายหลังได้)
  - ออกรหัสลง `portal_bank_sso_codes` → `bank/sso?code=` ธนาคารปิดล็อกอินรหัสผ่านของตัวเองแล้ว

## เปิดใช้โดเมน office

1. Cloudflare → Workers → `banpadeng-school-db` → Settings → Domains & Routes → Add Custom domain `office.banpadengschool.ac.th`
2. Settings → Variables → เพิ่ม `OFFICE_ORIGIN` = `https://office.banpadengschool.ac.th` แล้ว Deploy
