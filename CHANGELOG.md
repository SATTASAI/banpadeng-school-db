# SYSTEM — Weekly Patch Update

ระบบจัดการงานและข้อมูลโรงเรียนบ้านป่าเด็ง

สรุปตั้งแต่ PR #1 ถึง #170 ณ 8 พฤศจิกายน 2569 จากรีโป [SATTASAI/banpadeng-school-db](https://github.com/SATTASAI/banpadeng-school-db)

## การอัปเดตรายครั้ง — เริ่ม 8 พฤศจิกายน 2569

**แพทช์ล่าสุด: 1.12.1**

ตั้งแต่เริ่มใช้กติกานี้ ทุกชุดการแก้ไขที่เสร็จและ merge หรือ push เข้าสาขาหลักต้องเพิ่มเลขแพทช์ทันที
งานเล็กและกลางเพิ่มเลขส่วนที่สาม ส่วนงานใหญ่เพิ่มเลขส่วนที่สองและเริ่มเลขย่อยใหม่
ยังสรุปรวมทุกแพทช์รายสัปดาห์จันทร์–อาทิตย์ตามเวลาไทย โดยเก็บประวัติฐาน 1.0 ด้านล่างไว้ตามเดิม

### Patch 1.12.1 — 25 ธันวาคม 2569

- **ขนาด:** เล็ก (system `dashboard`)
- รวม 4 หมวดกลับไปเป็นหมวดย่อยใต้หัวข้อ "ระบบสนับสนุน" เปิดได้ทีละหมวดย่อย หมวดย่อยของหน้าที่ใช้อยู่กางไว้ให้

### Patch 1.12.0 — 24 ธันวาคม 2569

- **ขนาด:** ใหญ่ (system `media-loans`)
- เมนูใหม่ ธุรการและพัสดุ → ยืม-คืนสื่อ: ทะเบียนสื่อพร้อมภาพ/PDF ตัวอย่าง ครูกดขอยืม ผู้ดูแลสแกน QR บันทึกยืมและรับคืน พิมพ์ป้าย QR ระเบียนยืม-คืน กำหนดคืน 7 วันและแจ้งเตือน
- เพิ่มตำแหน่ง "ผู้รับผิดชอบงานยืม-คืนสื่อ" ในตั้งค่าผู้อนุมัติ และเปิดให้หน้าเว็บของระบบใช้กล้องเพื่อสแกน QR

### Patch 1.11.10 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (system `dashboard`)
- เมนู "ระบบสนับสนุน" (18 เมนู) แยกเป็น 4 หมวด: ดูแลนักเรียน · งานครูและพัฒนาวิชาชีพ · ธุรการและพัสดุ · โครงการและประเมินผล ลิงก์และสิทธิ์การเห็นเมนูคงเดิม

### Patch 1.11.9 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (system `student-tracking`)
- ติดตามนักเรียน: บันทึกการติดตามพร้อมสาเหตุที่พบแล้ว เคสเป็น "ติดตามเสร็จสิ้น" อัตโนมัติ ย้ายไปทะเบียนเคสที่เสร็จสิ้นแล้วใต้รายการ กดกางดูประวัติได้

### Patch 1.11.8 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (system `leave`)
- หน้าการลา/อนุมัติการลา: การ์ดใบลาทุกใบหุบไว้ก่อน แสดงชื่อ ประเภท วันที่ สถานะ กดเพื่อกางดูรายละเอียดและปุ่ม ใบที่ยังรออนุมัติมีจุดแดง

### Patch 1.11.7 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (bpdactivity [#33](https://github.com/SATTASAI/bpdactivity/pull/33))
- เว็บภาพกิจกรรม: หน้าดูภาพใหญ่กดค้างแล้วขึ้นเมนูของเครื่อง iPhone บันทึกเข้ารูปภาพได้โดยไม่ผ่านแผ่นแชร์ หน้าอัลบั้มยังขึ้นตัวเลือกดาวน์โหลดเหมือนเดิม

### Patch 1.11.6 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (bpdactivity [#32](https://github.com/SATTASAI/bpdactivity/pull/32))
- เว็บภาพกิจกรรม: กดภาพค้างแล้วขึ้นตัวเลือก ดาวน์โหลดภาพนี้ / เลือกหลายภาพ / ดาวน์โหลดทั้งอัลบั้ม แทนการโหลดทันที

### Patch 1.11.5 — 24 ธันวาคม 2569

- **ขนาด:** กลาง (bpdactivity [#31](https://github.com/SATTASAI/bpdactivity/pull/31))
- เว็บภาพกิจกรรม: ทุกคนที่ดูอัลบั้มได้เลือกหลายภาพแล้วดาวน์โหลดภาพต้นฉบับได้ iPhone บันทึกลงแอปรูปภาพผ่านแผ่นแชร์โดยไม่เปิดหน้า Safari คอมพิวเตอร์/Android ลงทีละไฟล์อัตโนมัติ
- บนมือถือกดภาพค้างเพื่อบันทึกภาพต้นฉบับได้ ทั้งหน้าอัลบั้มและหน้าดูภาพใหญ่

### Patch 1.11.4 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (system `survey`)
- ครูที่ล็อกอินทำแบบประเมินซ้ำได้ คำตอบใหม่แทนของเดิม (ยังนับคนละ 1 คำตอบ) เกียรติบัตรใช้เลขที่เดิม
- แก้ปัญหาลบเกียรติบัตรออกจากบัญชีแล้วทำแบบประเมินใหม่ไม่ได้: ทำซ้ำแล้วใบกลับเข้าบัญชีและ Google Drive

### Patch 1.11.3 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (system `survey`)
- แอดมินทดลองส่งแบบประเมินซ้ำได้ไม่จำกัดด้วย "โหมดทดลอง" ในหน้าตอบ พร้อมดูเกียรติบัตรตัวอย่าง โดยไม่กระทบผลสรุปและเลขที่เกียรติบัตร

### Patch 1.11.2 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (system `survey`)
- เลิกส่งเกียรติบัตรทางอีเมล ผู้ตอบดาวน์โหลดได้ทันที ค้นหาภายหลัง หรือดูในหน้าบัญชีของฉัน (ครู) · ยกเลิกใบที่ค้างคิวส่ง · หน้าตอบไม่บังคับอีเมลแล้ว

### Patch 1.11.1 — 24 ธันวาคม 2569

- **ขนาด:** เล็ก (system `survey`)
- เกียรติบัตร: ยศของ ผอ. อยู่บรรทัดเดียวกับลายเซ็น ส่วนในวงเล็บใต้ลายเซ็นเหลือเฉพาะชื่อ–สกุล มีผลกับทุกแบบฟอร์มที่ใส่ลายเซ็น

### Patch 1.11.0 — 23 ธันวาคม 2569

- **ขนาด:** ใหญ่ (system `survey` + หน้าบัญชีของฉัน)
- หน้าบัญชีของฉันมี "เกียรติบัตรของฉัน": เก็บใบจากแบบประเมินให้อัตโนมัติ (ครูล็อกอินตอบ หรือตอบด้วยอีเมลเดียวกับบัญชี) เพิ่มใบจากที่อื่นได้ แสดงภาพตัวอย่าง แยกหมวดหมู่และเพิ่มหมวดเองได้ ในระบบเห็นเฉพาะเจ้าของ
- ไฟล์เก็บใน Google Drive โฟลเดอร์ เกียรติบัตร แยกโฟลเดอร์ตามชื่อครู · ลบแล้วไฟล์ไปอยู่ถังขยะของ Drive
- แบบฟอร์มตั้งหมวดหมู่ของเกียรติบัตรได้ในแท็บตั้งค่า

### Patch 1.10.4 — 23 ธันวาคม 2569

- **ขนาด:** เล็ก (system `survey`)
- เกียรติบัตร: เพิ่ม–ลดระยะบรรทัดและช่องไฟระหว่างตัวอักษรได้ในแต่ละช่องข้อความ (กดค้างเพื่อเปลี่ยนต่อเนื่อง แตะตัวเลขเพื่อคืนค่าเดิม) เกียรติบัตรเดิมไม่เปลี่ยน
- ตัวอย่างเกียรติบัตรแบบเรียลไทม์: แสดงใบจริงจากตัวสร้าง PDF (รวมลายเซ็นและ QR) เปลี่ยนตามทันทีโดยไม่ต้องบันทึก จอกว้างเห็นคู่กับหน้าแก้ไข จอมือถือสลับมุมมองได้

### Patch 1.10.3 — 23 ธันวาคม 2569

- **ขนาด:** เล็ก (system `survey`)
- เกียรติบัตรเลือกฟอนต์ไทยได้ 25 แบบ (เดิม 3) แบ่ง 6 สไตล์: ทางการ มีเชิงคลาสสิก ทันสมัย อ่อนช้อย ลายมือน่ารัก หัวเรื่องเด่น พร้อมตัวอย่างข้อความจริงก่อนเลือก
- แก้วรรณยุกต์ซ้อนนิคหิตในคำอย่าง "น้ำ" ของฟอนต์ที่ไม่มีกฎจัดเรียงในตัว

### Patch 1.10.2 — 23 ธันวาคม 2569

- **ขนาด:** เล็ก (system `survey`)
- เกียรติบัตรใส่ลายเซ็นอิเล็กทรอนิกส์ของ ผอ. ได้จากปุ่ม "เพิ่มลายเซ็น ผอ." ใช้ภาพจากคลังลายเซ็นเดิม พร้อมชื่อและตำแหน่ง ครูทุกคนใช้ได้ทันที และบันทึกใน audit log ว่าใครใส่ในฟอร์มใด
- ฟอร์มที่มีผู้ตอบแล้วใช้ลายเซ็นชุดเดิม แม้เปลี่ยน ผอ. ภายหลัง
- หน้าคำถาม: เพิ่มข้อใต้หัวข้อได้ทันที กด Enter เพิ่มข้อถัดไป วางหลายบรรทัดแยกเป็นหลายข้อ เปลี่ยนชนิดคำถามและทำซ้ำได้ในการ์ด

### Patch 1.10.1 — 23 ธันวาคม 2569

- **ขนาด:** เล็ก (bpdactivity [PR #30](https://github.com/SATTASAI/bpdactivity/pull/30))
- ดูภาพขนาดจริงในเว็บภาพกิจกรรม: ปัดได้เฉพาะเปลี่ยนภาพซ้าย-ขวา ไม่ย้อนกลับหน้าแรก ออกด้วยปุ่มกากบาท

### Patch 1.10.0 — 22 ธันวาคม 2569

- **ขนาด:** ใหญ่ (system — ระบบใหม่ `src/survey`)
- เมนู "แบบประเมินและเกียรติบัตร" ในระบบสนับสนุน: ครูทุกคนสร้างแบบประเมิน/แบบทดสอบ คัดลอกของเดิม และวางช่องบนพื้นหลังเกียรติบัตรได้เอง ไม่ต้องเขียนโค้ดต่อกิจกรรม
- ผู้ตอบเข้าทางลิงก์/QR (`/f/…`), ล็อกอินครู หรือเลือกชื่อนักเรียน · ออกเกียรติบัตรทันที/เมื่อผ่านเกณฑ์/หลังอนุมัติ แล้วส่งอีเมลอัตโนมัติ
- สรุปค่าเฉลี่ย S.D. ระดับ ส่งออก Excel/PDF · หน้าค้นหาและตรวจสอบเกียรติบัตร (`/survey/check`, `/c/…`)

### Patch 1.9.9 — 21 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- ตรา APPROVED/PENDING บนการ์ดคำสั่งของฉันเปลี่ยนเป็นไฟล์ภาพที่ผู้ใช้ส่งมา (`public/images/stamp-approved.webp`, `stamp-pending.webp`)

### Patch 1.9.8 — 21 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- การ์ดในหน้าคำสั่งของฉันที่ ผอ. ยังไม่รับทราบ ติดตรา "รอรับทราบ" สีส้ม (วาดเอง แบบเดียวกับตรา APPROVED)

### Patch 1.9.7 — 21 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- การ์ดในหน้าคำสั่งของฉันติดตรา APPROVED (วาดใหม่ ไม่ใช้ภาพสต็อก) เมื่อ ผอ. กดรับทราบในเมนูรับทราบคำสั่ง หรือคำสั่งขั้นตอนเดิมที่ ผอ. รับทราบแล้ว

### Patch 1.9.6 — 21 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- คำสั่งของฉันแสดงคำสั่งที่ส่งตามขั้นตอนเดิมแล้วยังรอ ผอ./รอง ผอ. รับทราบด้วย พร้อมป้าย "รอประกาศ" ผู้มีชื่อเปิดดูได้ (คลังฝ่ายและจุดแดงยังนับเฉพาะคำสั่งที่ประกาศแล้ว)

### Patch 1.9.5 — 20 ธันวาคม 2569

- **ขนาด:** เล็ก (system — จัดสอนแทน)
- ครูที่ไม่อยู่บ่อย (ลาจริง/ลาอนุโลม/ไปราชการ) ในภาคเรียนนี้มีอัตราถูกเสนอให้สอนแทนมากขึ้น (ทุก 10 คาบที่มีคนสอนแทนให้ = เร็วขึ้น 1 เท่า สูงสุด 3 เท่า) ไม่ต้องชดใช้จนครบ ไม่แสดงตัวเลข

### Patch 1.9.4 — 20 ธันวาคม 2569

- **ขนาด:** เล็ก (system — คำสั่งมอบหมายงาน)
- ผู้สร้างคำสั่งได้รับแจ้งเตือนด้วยตอนประกาศครั้งแรก (แม้เป็นคนกดส่งเอง: มีชื่อในคำสั่ง = "ได้รับมอบหมาย", ไม่มีชื่อ = "ประกาศคำสั่งของท่านแล้ว") · แก้ไขแล้วส่งใหม่ไม่แจ้งผู้สร้าง

### Patch 1.9.3 — 20 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- หน้าคำสั่งของฉันมีปุ่ม "‹ กลับหน้าสร้างคำสั่ง"

### Patch 1.9.2 — 19 ธันวาคม 2569

- **ขนาด:** กลาง (system `assignment-orders`, เมนูฝ่ายบริหาร, งานค้าง)
- เมนู "รับทราบคำสั่ง" ในฝ่ายบริหาร (ผอ. รอง ผอ. แอดมิน): ดูคำสั่งที่ประกาศแล้วทุกฝ่าย กรองยังไม่รับทราบ/รับทราบแล้ว/หมวด และกดรับทราบได้ (เพื่อทราบ ไม่ขวางการประกาศ) · ผู้สร้างเห็นว่าผู้บริหารคนใดรับทราบแล้ว
- จุดแดงที่เมนูเมื่อมีคำสั่งที่ยังไม่รับทราบ (ไม่นับคำสั่งที่ตนสร้าง)

### Patch 1.9.1 — 19 ธันวาคม 2569

- **ขนาด:** กลาง (system `assignment-orders`, แดชบอร์ด, หน้าฝ่าย, portal, งานค้าง)
- เมนูแดชบอร์ด "คำสั่งมอบหมายงาน" เปลี่ยนชื่อเป็น "สร้างคำสั่งปฏิบัติงาน"
- ทำสำเนาคำสั่ง: สร้างร่างใหม่จากคำสั่งเดิม ล้างเลขที่ วันที่ประกาศ และโครงการ เก็บรายชื่อ (ตำแหน่งตามทะเบียนล่าสุด) ใช้แก้เล็กน้อยในปีถัดไป
- หมวดหมู่คำสั่ง: แอดมินจัดการรายการหมวด ผู้สร้างเลือกหมวด กรองตามหมวดได้ที่รายการของผู้สร้าง คำสั่งของฉัน และคลังคำสั่งในหน้าฝ่าย
- จุดแดงที่เมนูแดชบอร์ดและไอคอน "คำสั่งของฉัน" บน portal เมื่อมีคำสั่งที่ได้รับมอบหมาย/แก้ไขงานที่ยังไม่ได้เปิดดู หายเมื่อเปิดดูคำสั่งนั้น

### Patch 1.9.0 — 19 ธันวาคม 2569

- **ขนาด:** ใหญ่ (system `assignment-orders`, หน้าฝ่าย, บัญชีของฉัน, portal)
- คำสั่งมอบหมายงาน: กดส่ง = ประกาศทันที แจ้งทุกคนที่มีชื่อโดยไม่ต้องรอ ผอ. รับทราบ · แก้แล้วส่งใหม่แจ้ง "แก้ไข" เฉพาะคนที่ถูกเพิ่ม ย้ายงาน เปลี่ยนหน้าที่ หรือนำชื่อออก
- บังคับกรอกเลขที่คำสั่ง วันที่ประกาศ ฝ่าย และโครงการของฝ่ายก่อนส่ง
- คำสั่งที่ประกาศแล้วเก็บใต้โครงการในหน้าฝ่าย (ปุ่ม "คำสั่ง" บนการ์ดโครงการ) แยกปีการศึกษาตามวันที่ประกาศ
- "คำสั่งของฉัน": ผู้มีชื่อดูคำสั่งของตนแยกปีการศึกษา — ปุ่มที่หน้าบัญชีของฉัน + ไอคอนบน portal

### Patch 1.8.11 — 19 ธันวาคม 2569

- **ขนาด:** เล็ก (system — คำสั่งมอบหมายงาน)
- แจ้งเตือนเฉพาะตอนผู้สร้างกด "ส่ง" · บันทึกร่าง (รวมคำสั่งที่ส่งแล้ว) ไม่แจ้งใคร — คำสั่งที่ส่งแล้วถ้าบันทึกร่างจะกลับเป็นร่างจนกว่าจะกดส่งใหม่ · กันกดส่งซ้ำระหว่างรอผล

### Patch 1.8.10 — 19 ธันวาคม 2569

- **ขนาด:** เล็ก (system — คำสั่งมอบหมายงาน)
- superadmin ได้รับแจ้งเตือนทุกขั้นตอนของคำสั่งมอบหมายงาน: ตอนส่งคำสั่ง และตอน ผอ. รับทราบ (ไม่ซ้ำกับที่ได้รับในฐานะ ผอ./ผู้สร้าง/ผู้มีรายชื่อ)

### Patch 1.8.9 — 19 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- คำสั่งมอบหมายงาน: ลบคำสั่งได้เฉพาะซุปเปอร์แอดมินและแอดมิน (`isAdmin`) ทุกสถานะ · ผู้สร้างที่ไม่ใช่แอดมินลบไม่ได้แล้ว (ยังแก้ไข/ยกเลิกได้ตามเดิม)
- PR: [banpadeng-school-db#369](https://github.com/SATTASAI/banpadeng-school-db/pull/369)

### Patch 1.8.8 — 19 ธันวาคม 2569

- **ขนาด:** เล็ก (system — คำสั่งมอบหมายงาน)
- ส่งคำสั่งแล้วแจ้ง ผอ. ให้รับทราบทันที ไม่ต้องรอ รอง ผอ. รับทราบ · ฝ่ายของคำสั่งไม่บังคับ · คำสั่งเก่าที่ค้างรอ รอง ผอ. ให้ ผอ. รับทราบได้เลย · ผู้มีรายชื่อได้รับแจ้งหลัง ผอ. รับทราบเหมือนเดิม

### Patch 1.8.7 — 19 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- คำสั่งมอบหมายงาน: ชื่อในรายชื่อไม่เติมคำนำหน้าซ้ำเมื่อชื่อในทะเบียนมีคำนำหน้าอยู่แล้ว (เดิมขึ้น "ว่าที่ร.ต.ว่าที่ร้อยตรี…") · อัพเดทตำแหน่ง/วิทยฐานะบุคลากร 20 คนในฐานจริงตามคำสั่งค่ายลูกเสือ-เนตรนารี 2569 และปรับตำแหน่งในคำสั่งที่มีอยู่ให้ตรงทะเบียน (งานข้อมูล ไม่ใช่โค้ด)
- PR: [banpadeng-school-db#367](https://github.com/SATTASAI/banpadeng-school-db/pull/367)

### Patch 1.8.6 — 19 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- คำสั่งมอบหมายงาน: ตำแหน่งข้าราชการครูแสดงแบบ "ครู คศ.๓" ตามคำสั่งโรงเรียนฉบับล่าสุด · ตำแหน่งที่ขึ้นต้นด้วย "ครู" แต่ไม่ใช่ข้าราชการครู (ครูพี่เลี้ยง ครูธุรการ) และนักการภารโรงแสดงตามทะเบียน ไม่ถูกแปลงเป็น คศ.๑ · เรียงครูพี่เลี้ยงต่อจากครูพิเศษสอน
- PR: [banpadeng-school-db#366](https://github.com/SATTASAI/banpadeng-school-db/pull/366)

### Patch 1.8.5 — 19 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-order-export.js`)
- คำสั่งมอบหมายงาน: ปุ่ม "เรียงตามลำดับขั้น" เรียงตาม คศ. ถูกต้อง (คศ.๕ → คศ.๑) โดยอ่านจากตำแหน่งที่แสดงในคำสั่ง ไม่ให้ประเภท/ตำแหน่งในทะเบียนบุคลากรที่ไม่ตรงมาแซง · รองรับ "ค.ศ." · ลำดับอื่นคงเดิม (ประธานบนสุด เลขานุการล่างสุด)
- PR: [banpadeng-school-db#365](https://github.com/SATTASAI/banpadeng-school-db/pull/365)

### Patch 1.8.4 — 18 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders.html` + `public/js/spellcheck.js` + `public/assets/thai-words.txt` สำเนาจากระบบเกรด)
- คำสั่งมอบหมายงาน: ก่อนส่งให้ รอง ผอ. รับทราบ ตรวจคำที่อาจสะกดผิดทุกช่องข้อความ (ยกเว้นชื่อคน) แสดงสรุปพร้อมคำแนะนำและปุ่ม "ใช้คำนี้" · เลือกกลับไปแก้หรือส่งต่อได้เสมอ ไม่ขัดขวางการส่ง
- PR: [banpadeng-school-db#364](https://github.com/SATTASAI/banpadeng-school-db/pull/364)

### Patch 1.8.3 — 18 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders`)
- คำสั่งมอบหมายงาน: ผู้สร้างและ superadmin ลบคำสั่งได้ทุกสถานะ (ซ่อนจากทุกคน เก็บแถวไว้เป็นประวัติ ลบแจ้งเตือนของคำสั่งนั้น) · ครูเห็นเฉพาะคำสั่งที่ตนสร้าง (แอดมินเห็นทั้งหมด รอง ผอ./ผอ. เห็นที่รอตนรับทราบ ผู้มีชื่อในคำสั่งได้รับแจ้งเตือนแต่ไม่เห็นคำสั่ง)
- PR: [banpadeng-school-db#363](https://github.com/SATTASAI/banpadeng-school-db/pull/363)

### Patch 1.8.2 — 18 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders` + API `/api/assignment-orders/sections`)
- คำสั่งมอบหมายงาน: ปุ่ม "ส่วนงานที่มีอยู่" เลือกหัวข้องานจากคำสั่งเดิม (เช่น คณะกรรมการฝ่ายอำนวยการ) ได้หลายหัวข้อ ระบบเติมชื่อหัวข้อ หน้าที่ กลุ่มย่อย และรายชื่อพร้อมหน้าที่ในคณะให้อัตโนมัติ (ตำแหน่งตามทะเบียนล่าสุด) · ใช้ร่วมกันทุกคน ไม่ดึงร่าง/คำสั่งยกเลิกของผู้อื่น · ส่วนงานซ้ำแสดงครั้งเดียว
- PR: [banpadeng-school-db#362](https://github.com/SATTASAI/banpadeng-school-db/pull/362)

### Patch 1.8.1 — 18 ธันวาคม 2569

- **ขนาด:** เล็ก (system `assignment-orders.html` + `ROLE_CHOICES`)
- คำสั่งมอบหมายงาน: ปุ่ม "เรียงตามลำดับขั้น" ย้ายไปแถบเครื่องมือด้านบนนอกเอกสาร กดครั้งเดียวเรียงรายชื่อทุกกลุ่มทั้งเอกสาร · หน้าที่ในคณะเป็นช่องตัวเลือก เพิ่ม "ประธานกรรมการ" · PC แบ่งจอ ซ้ายกรอกข้อมูล ขวาเอกสารจริงอัปเดตทันที · มือถือแท็บสลับ แก้ไข/ตัวอย่าง ปุ่มและแถวรายชื่อใหญ่ขึ้น
- PR: [banpadeng-school-db#361](https://github.com/SATTASAI/banpadeng-school-db/pull/361)

### Patch 1.8.0 — 18 ธันวาคม 2569

- **ขนาด:** ใหญ่ (system — โมดูลใหม่ `assignment-orders`)
- ระบบสนับสนุน → คำสั่งมอบหมายงาน: ครูทุกคนสร้างคำสั่งแต่งตั้งตามแบบฟอร์มคำสั่งของโรงเรียน เพิ่มหัวข้องาน/กลุ่มย่อย ใส่รายชื่อด้วยการพิมพ์หรือเลือก (ดึงชื่อ-ตำแหน่งจากทะเบียนบุคลากร) เรียงตามลำดับขั้นหรือลากจัดเอง · ส่ง รอง ผอ.ฝ่ายและ ผอ. รับทราบตามลำดับ แล้วแจ้งผู้ได้รับมอบหมายทางกระดิ่ง + มือถือ · แก้ไขได้เฉพาะผู้สร้างและแอดมิน · ส่งออก Word/PDF เลขไทย ฟอนต์ TH SarabunIT๙
- PR: [banpadeng-school-db#360](https://github.com/SATTASAI/banpadeng-school-db/pull/360)

### Patch 1.7.38 — 15 ธันวาคม 2569

- **ขนาด:** เล็ก (ธนาคาร `cloudflare/src/transactions.js` + หน้าฝาก/ถอนใน `index.html`)
- กันฝาก/ถอนซ้ำเมื่อเน็ตหลุด: หน้าเว็บส่ง `requestId` และใช้รหัสเดิมเมื่อกดซ้ำบัญชีเดิมหลังขึ้นบันทึกไม่สำเร็จ · เซิร์ฟเวอร์ใช้ `audit_log.id` (primary key) กันบันทึกซ้ำ ไม่แก้ schema · คำขอซ้ำคืนรายการเดิมและแจ้งว่าไม่ได้บันทึกซ้ำ
- PR: [school-bank-appsscript#45](https://github.com/SATTASAI/school-bank-appsscript/pull/45) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.37 — 14 ธันวาคม 2569

- **ขนาด:** เล็ก (system `portal.html`)
- แก้ไอคอนปุ่ม "ดูตารางสอนของฉัน" ยืดเป็นแถบยาวเต็มจอ: คลาสไอคอน `tt` ชนกับคลาสตาราง `.tt` → เปลี่ยนเป็น `qt`
- PR: [banpadeng-school-db#358](https://github.com/SATTASAI/banpadeng-school-db/pull/358)

### Patch 1.7.36 — 14 ธันวาคม 2569

- **ขนาด:** เล็ก (system `portal.html` + `teachingmedia-sso.js` + `login.html` · teaching-media SSO + `app.js`)
- หน้า portal มีแถวปุ่มลัดใต้การ์ด "งานของฉันวันนี้" (ครู/บุคลากรทุกคน ยกเว้นผู้ชมภายนอก): ดูตารางสอนของฉัน (แผ่นเลื่อนขึ้นใน portal เลือกภาคเรียน + ดาวน์โหลด PDF) · อัพโหลดสื่อการสอน / อัพโหลดแผนการสอน (เข้า teachingmedia แล้วเปิดฟอร์มอัพโหลดทันที ผ่าน SSO `to=upload` / `to=planupload`)
- PR: [banpadeng-school-db#357](https://github.com/SATTASAI/banpadeng-school-db/pull/357) · [teaching-media#25](https://github.com/SATTASAI/teaching-media/pull/25)

### Patch 1.7.35 — 14 ธันวาคม 2569

- **ขนาด:** เล็ก (ทุกระบบ — `portal-warp.js` + `WARP_SKIP` ใน `src/index.js`)
- แก้ต้นเหตุหลุมดำ 2 อัน: Cloudflare เสิร์ฟ `/portal.html` เป็น `/portal` (ไม่มีนามสกุล) ทำให้หน้า portal (และหน้าล็อกอิน) ถูกใส่หลุมดำของตัวเอง ซ้อนทับระบบที่เปิดในกรอบของแอป · รายการหน้าที่ไม่แสดงทั้งฝั่ง worker และสคริปต์รับทั้งแบบมี/ไม่มี `.html`
- PR: [students-report#79](https://github.com/SATTASAI/students-report/pull/79) · [publicservice#57](https://github.com/SATTASAI/publicservice/pull/57) · [bpdactivity#29](https://github.com/SATTASAI/bpdactivity/pull/29) · [school-notify#39](https://github.com/SATTASAI/school-notify/pull/39) · [teaching-media#24](https://github.com/SATTASAI/teaching-media/pull/24) · [evaluatesystem#22](https://github.com/SATTASAI/evaluatesystem/pull/22) · [school-bank-appsscript#44](https://github.com/SATTASAI/school-bank-appsscript/pull/44) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.34 — 14 ธันวาคม 2569

- **ขนาด:** เล็ก (ทุกระบบ — `portal-warp.js` + `portal.html`)
- แก้หลุมดำขึ้นซ้อน 2 อัน (กดได้ทั้งคู่): กันสคริปต์ทำงานซ้ำในหน้าเดียวกัน · ในกรอบแสดงเฉพาะกรอบแอปของ portal (`iframe name="bpdPortalApp"`) แทนการเช็กโดเมนแม่ — กรอบอื่น เช่น แชท notify ในระบบบริหาร ไม่แสดงอีก
- PR: [students-report#78](https://github.com/SATTASAI/students-report/pull/78) · [publicservice#56](https://github.com/SATTASAI/publicservice/pull/56) · [bpdactivity#28](https://github.com/SATTASAI/bpdactivity/pull/28) · [school-notify#38](https://github.com/SATTASAI/school-notify/pull/38) · [teaching-media#23](https://github.com/SATTASAI/teaching-media/pull/23) · [evaluatesystem#21](https://github.com/SATTASAI/evaluatesystem/pull/21) · [school-bank-appsscript#43](https://github.com/SATTASAI/school-bank-appsscript/pull/43) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.33 — 14 ธันวาคม 2569

- **ขนาด:** เล็ก (ทุกระบบ — `portal-warp.js`)
- แก้หลุมดำขึ้นซ้อน 2 อันบน iPhone: ย่อด้วยการตั้งขนาดจริงแทน `scale` + `will-change:transform`/`translate3d` ให้ปุ่มเป็นชั้นเดียว (Safari ทิ้งภาพเก่าของชั้นที่หมุนอยู่เมื่อปุ่มย้ายตาม safe-area) · เว้นแถบเมนูล่างเป็น 84px
- PR: [students-report#77](https://github.com/SATTASAI/students-report/pull/77) · [publicservice#55](https://github.com/SATTASAI/publicservice/pull/55) · [bpdactivity#27](https://github.com/SATTASAI/bpdactivity/pull/27) · [school-notify#37](https://github.com/SATTASAI/school-notify/pull/37) · [teaching-media#22](https://github.com/SATTASAI/teaching-media/pull/22) · [evaluatesystem#20](https://github.com/SATTASAI/evaluatesystem/pull/20) · [school-bank-appsscript#42](https://github.com/SATTASAI/school-bank-appsscript/pull/42) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.32 — 14 ธันวาคม 2569

- **ขนาด:** กลาง (ทุกระบบ — `portal-warp.js`)
- ประตูมิติบนมือถือ: ตามโหมด effect เหมือน PC (เปิด = หลุมดำ · ปิด = ปุ่มไอคอนบ้าน) · ลากได้ · กดค้างเล่นเกม (แตะเพื่อบังคับหลุมดำ)
- ขนาดเล็กลง (72%) เริ่มซ้ายล่างเหนือแถบเมนูล่าง กัน safe-area ของ iPhone · ไม่ใช้เลนส์บิดภาพบนมือถือ (ชิ้นที่ถูกดูดสูงสุด 40)
- แสดงทั้งเบราว์เซอร์และแอปที่ติดตั้ง · ในกรอบของ portal กดแล้วโหลด portal → portal ปิดกรอบเอง · กรอบอื่นไม่แสดง
- PR: [students-report#76](https://github.com/SATTASAI/students-report/pull/76) · [publicservice#54](https://github.com/SATTASAI/publicservice/pull/54) · [bpdactivity#26](https://github.com/SATTASAI/bpdactivity/pull/26) · [school-notify#36](https://github.com/SATTASAI/school-notify/pull/36) · [teaching-media#21](https://github.com/SATTASAI/teaching-media/pull/21) · [evaluatesystem#19](https://github.com/SATTASAI/evaluatesystem/pull/19) · [school-bank-appsscript#41](https://github.com/SATTASAI/school-bank-appsscript/pull/41) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.31 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (system — แจ้งเตือนมือถือ)
- แจ้งเตือนมือถือ/ห้องข้อความ School Notify กลับมาแสดงรายละเอียดเต็ม (ข้อความ วันที่ลา เหตุผล) ไม่ต้องกด "ดูรายละเอียด" — ย้อนการแก้ของ 1.5.16 (#301) ตามที่ผู้ใช้สั่ง

### Patch 1.7.30 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (School Notify — หน้าแอดมิน)
- หน้าภาพรวมและประวัติการส่งกลับเป็นแบบเดิม: การ์ดสถิติ กิจกรรมล่าสุด และแถวเต็มพร้อมปุ่ม "รายละเอียด" (ย้อน #19) ([school-notify#35](https://github.com/SATTASAI/school-notify/pull/35))

### Patch 1.7.29 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (เว็บหลักโรงเรียน banpadengschool.ac.th)
- การ์ดประชาสัมพันธ์สลับกันขึ้นการ์ดใหญ่ทุก 6 วินาที
- PR: [banpadeng-school-public#15](https://github.com/SATTASAI/banpadeng-school-public/pull/15)

### Patch 1.7.28 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (เว็บหลักโรงเรียน banpadengschool.ac.th)
- การ์ดตรวจสอบผลการเรียนเพิ่มหมายเหตุ "ข้อมูลที่ปรากฏยังไม่ใช่ข้อมูลจริง"
- PR: [banpadeng-school-public#14](https://github.com/SATTASAI/banpadeng-school-public/pull/14)

### Patch 1.7.27 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (เว็บหลักโรงเรียน banpadengschool.ac.th)
- หน้าผู้ปกครอง การ์ดตรวจสอบผลการเรียนมีป้าย "อยู่ในช่วงทดสอบ"
- PR: [banpadeng-school-public#13](https://github.com/SATTASAI/banpadeng-school-public/pull/13)

### Patch 1.7.26 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (เว็บหลักโรงเรียน banpadengschool.ac.th)
- ข่าวศึกป่าเด็ง ใส่รายชื่อคู่ชกมวยทั้งหมดในเนื้อหาข่าว
- PR: [banpadeng-school-public#12](https://github.com/SATTASAI/banpadeng-school-public/pull/12)

### Patch 1.7.25 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (เว็บหลักโรงเรียน banpadengschool.ac.th)
- ลิงก์และปุ่มไม่มีเส้นใต้ตอนชี้ เปลี่ยนเป็นลอยขึ้นเล็กน้อย
- PR: [banpadeng-school-public#11](https://github.com/SATTASAI/banpadeng-school-public/pull/11)

### Patch 1.7.24 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (เว็บหลักโรงเรียน banpadengschool.ac.th)
- คลิกข่าวประชาสัมพันธ์เปิดป๊อปอัปเห็นภาพและเนื้อหาข่าว แทนการเปิดภาพเต็มจอ
- PR: [banpadeng-school-public#10](https://github.com/SATTASAI/banpadeng-school-public/pull/10)

### Patch 1.7.23 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (เว็บหลักโรงเรียน banpadengschool.ac.th)
- เพิ่มประกาศงานวันเด็ก 2570 จำนวน 5 รายการในประชาสัมพันธ์ · โปสเตอร์แสดงเต็มภาพไม่ถูกครอป
- PR: [banpadeng-school-public#9](https://github.com/SATTASAI/banpadeng-school-public/pull/9)

### Patch 1.7.22 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (เว็บหลักโรงเรียน banpadengschool.ac.th)
- ลดขนาดการ์ดทุกส่วน แบนเนอร์สไลด์ (520→420px) และส่วนติดต่อโรงเรียนลงอีก
- PR: [banpadeng-school-public#8](https://github.com/SATTASAI/banpadeng-school-public/pull/8)

### Patch 1.7.21 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (ระบบฝ่ายปกครอง — หน้าผู้ปกครอง)
- ช่องวันเกิดเปลี่ยนเป็นเลือก วัน / เดือน / ปี พ.ศ. (กันพิมพ์สลับเดือนกับวัน) · ข้อความวันเกิดผิดชัดขึ้น
- PR: [publicservice#53](https://github.com/SATTASAI/publicservice/pull/53)

### Patch 1.7.20 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (ระบบฝ่ายปกครอง — หน้าผู้ปกครอง)
- เลขบัตร + วันเกิดตรงแต่เป็นนักเรียนอนุบาล → แจ้ง "ใช้กับนักเรียนชั้น ป.1–ป.6 เท่านั้น" และไม่นับเป็นการกรอกผิด (เดิมขึ้นว่าข้อมูลไม่ถูกต้อง) · ข้อความไม่พบข้อมูลแนะนำให้ตรวจให้ตรงกับทะเบียน
- PR: [publicservice#52](https://github.com/SATTASAI/publicservice/pull/52)

### Patch 1.7.19 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (หน้าเว็บโรงเรียน)
- ลดขนาดการ์ดและส่วนต่าง ๆ ให้พอดี: banner สไลด์, กล่องต้อนรับ, บริการออนไลน์, ข่าว, อัลบั้มกิจกรรม, ติดต่อ และการ์ดหน้าผู้ปกครอง/ผลการเรียน (PC และมือถือ)
- PR: [banpadeng-school-public#7](https://github.com/SATTASAI/banpadeng-school-public/pull/7)

### Patch 1.7.18 — 9 ธันวาคม 2569

- **ขนาด:** กลาง (ระบบฝ่ายปกครอง + หน้าเว็บโรงเรียน)
- หน้าผู้ปกครองตรวจคะแนนพฤติกรรม `publicservice.banpadengschool.ac.th/parent.html` ไม่ต้องล็อกอิน: เลขบัตร ปชช. นักเรียน 13 หลัก + วันเกิด วว/ดด/ปปปป (พ.ศ./ค.ศ.) → คะแนนคงเหลือ + รายการหัก/เพิ่มของภาคปัจจุบัน ข้อมูลล่าสุดทุกครั้ง ไม่แสดงชื่อครู · ผิด 5 ครั้ง/15 นาที/IP ล็อก 15 นาที (ตารางใหม่ `ps_parent_throttles`) + Turnstile · API `POST /api/parent/behavior`
- หน้าเว็บโรงเรียน banpadengschool.ac.th (รีโปใหม่ `banpadeng-school-public` — เชื่อมด้วยลิงก์บริการ portal/ผลการเรียน/ธนาคาร/ฝ่ายปกครอง): ปุ่ม "เข้าสู่ Portal", `/grades.html` เลือกหน้าครู หรือ ผู้ปกครอง/นักเรียน, `/parent.html` รวมลิงก์ บัญชีธนาคาร · ผลการเรียน · คะแนนพฤติกรรม
- PR: [publicservice#51](https://github.com/SATTASAI/publicservice/pull/51) · [banpadeng-school-public#6](https://github.com/SATTASAI/banpadeng-school-public/pull/6)

### Patch 1.7.17 — 9 ธันวาคม 2569

- **ขนาด:** เล็ก (ทุกระบบ — `portal-warp.js`)
- ปิดโหมด effect แล้วยังมีปุ่มกลับ portal: ปุ่มกลมไอคอนบ้านมุมซ้ายล่าง (PC) กดแล้วไป portal ทันที ไม่วาร์ป ลากไม่ได้ ไม่มีมินิเกม
- เปิด/ปิด effect แล้วหลุมดำ/ปุ่มบ้านสลับทันทีไม่ต้องรีเฟรช: หน้าเดียวกันผ่าน event `bpd-effects` · แท็บ/หน้าต่างอื่นตรวจคุกกี้ `bpd_fx` ทุก 1.5 วินาที + ตอนกลับมาที่หน้า
- PR: [students-report#74](https://github.com/SATTASAI/students-report/pull/74) · [publicservice#50](https://github.com/SATTASAI/publicservice/pull/50) · [bpdactivity#25](https://github.com/SATTASAI/bpdactivity/pull/25) · [school-notify#34](https://github.com/SATTASAI/school-notify/pull/34) · [teaching-media#20](https://github.com/SATTASAI/teaching-media/pull/20) · [evaluatesystem#18](https://github.com/SATTASAI/evaluatesystem/pull/18) · [school-bank-appsscript#40](https://github.com/SATTASAI/school-bank-appsscript/pull/40) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.16 — 9 ธันวาคม 2569

- **ขนาด:** กลาง (ทุกระบบ — `portal-warp.js`)
- ตั้งค่า **โหมด effect** ผูกบัญชี (ทุกเครื่อง): เปิด = ใช้ effect ในระบบ · ปิด = ใช้งานทั่วไปไม่มี effect · **ค่าเริ่มต้นปิด** · ตอนนี้คุมประตูมิติหลุมดำ (PC) ในทุกระบบ
- สวิตช์อยู่ที่เมนูบัญชีใน portal และการ์ด "โหมด effect" ในบัญชีของฉัน (office) · ระหว่างดูในมุมมองบุคคลอื่นแก้ไม่ได้
- เก็บใน `user_effect_prefs` (สร้างอัตโนมัติ) · API `GET/PUT /api/me/effects` · เซิร์ฟเวอร์ตั้งคุกกี้ `bpd_fx` (domain=banpadengschool.ac.th) ทุกครั้งที่โหลด portal / `/api/auth/me` ให้ตรงกับค่าในบัญชี → `portal-warp.js` ทุกระบบอ่านคุกกี้นี้ ไม่มีคุกกี้ = ไม่แสดง
- PR: [students-report#73](https://github.com/SATTASAI/students-report/pull/73) · [publicservice#49](https://github.com/SATTASAI/publicservice/pull/49) · [bpdactivity#24](https://github.com/SATTASAI/bpdactivity/pull/24) · [school-notify#33](https://github.com/SATTASAI/school-notify/pull/33) · [teaching-media#19](https://github.com/SATTASAI/teaching-media/pull/19) · [evaluatesystem#17](https://github.com/SATTASAI/evaluatesystem/pull/17) · [school-bank-appsscript#39](https://github.com/SATTASAI/school-bank-appsscript/pull/39) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.15 — 9 ธันวาคม 2569

- **ขนาด:** กลาง (portal)
- popup รีวิวการใช้งานระบบ + ให้ดาว 1–5 ในหน้า portal: ขึ้นตั้งแต่เข้า portal ครั้งแรกจนกว่าจะส่ง (คนละ 1 รีวิว) · ความเห็นไม่บังคับ (ไม่เกิน 1,000 ตัวอักษร) · ปุ่ม "ไว้ทีหลัง" ซ่อนถึงวันถัดไป (เวลาไทย, เซิร์ฟเวอร์จำ) · ผู้ชมภายนอก/โหมดดูแทนไม่ขึ้น
- แอดมินดูค่าเฉลี่ยดาว การกระจายดาว และความเห็นที่ `/portal-reviews.html` (เมนู "ผลรีวิวระบบ") · ตาราง `portal_reviews` สร้างอัตโนมัติ · API `POST /api/portal/review`, `GET /api/portal/reviews`

### Patch 1.7.14 — 8 ธันวาคม 2569

- **ขนาด:** กลาง (ทุกระบบ — `portal-warp.js`)
- วาร์ปละเอียดขึ้น: องค์ประกอบบนจอ (การ์ด ปุ่ม รูป หัวข้อ ข้อความ ฯลฯ สูงสุด 90 ชิ้น ไม่รวม inline) แยกออกทีละชิ้น ชิ้นที่ใกล้หลุมดำถูกดูดก่อน แต่ละชิ้นยืดเป็นเส้นตามแนวดึง หมุนวน สว่างขึ้นแล้วหายเข้าหลุมดำ (Web Animations) · พื้นหลังของหน้าบิดเบี้ยวรอบหลุมดำ (เลนส์ความโน้มถ่วง — SVG `feDisplacementMap` จาก map ที่วาดด้วย canvas) แล้วหดหมุนตาม · ยาวเท่าเดิม ~0.7 วินาที · กลับด้วย Back แล้วคืนหน้าเดิม
- PR: [students-report#72](https://github.com/SATTASAI/students-report/pull/72) · [publicservice#48](https://github.com/SATTASAI/publicservice/pull/48) · [bpdactivity#23](https://github.com/SATTASAI/bpdactivity/pull/23) · [school-notify#32](https://github.com/SATTASAI/school-notify/pull/32) · [teaching-media#18](https://github.com/SATTASAI/teaching-media/pull/18) · [evaluatesystem#16](https://github.com/SATTASAI/evaluatesystem/pull/16) · [school-bank-appsscript#38](https://github.com/SATTASAI/school-bank-appsscript/pull/38) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.13 — 8 ธันวาคม 2569

- **ขนาด:** กลาง (ธนาคาร — `cloudflare/wrangler.jsonc`)
- แก้หลุมดำไม่ขึ้นในหน้าธนาคาร: `run_worker_first` มีแค่ `/api/*` หน้า `/` จึงถูกเสิร์ฟจากไฟล์ static ตรง ๆ ไม่ผ่าน worker → HTMLRewriter ไม่ได้ใส่ `portal-warp.js` (รวมถึง `portal-boot.css` ของแพทช์ 1.7.1 ที่ซ่อนหน้าล็อกอินเดิม) · เพิ่ม `/` และ `/index.html` ใน `run_worker_first` + เทสต์ ([school-bank-appsscript#37](https://github.com/SATTASAI/school-bank-appsscript/pull/37)) · merge เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.12 — 8 ธันวาคม 2569

- **ขนาด:** เล็ก (ทุกระบบ — `portal-warp.js`)
- มินิเกมหลุมดำกินดาว แสงสมจริงขึ้น: ดาวฤกษ์ใช้แสงแบบบวกค่า (โคโรนา + แกนขาว + แฉกแสงจางปลาย) · ดาวลาวาเรืองส้ม · ชั้นบรรยากาศเรืองบนโลก/ดาวน้ำแข็ง · ด้านที่หันเข้าหาหลุมดำได้แสงสะท้อนสีฟ้าจากจานก๊าซเมื่ออยู่ใกล้ · หลุมดำมีแสงเรืองรอบ ขอบฟ้าเหตุการณ์ดำนุ่ม · ขอบจอมืดลงเล็กน้อย · ไม่หมุนดาวเคราะห์เพื่อให้ทิศแสงคงที่
- ลบเส้นขอบแดง/ส้มทั้งหมด (ขอบแดงของที่ใหญ่กว่า, ขอบส้มของหลุมดำ) → ของที่กินไม่ได้เรืองแสงสีแดงกระพริบแทน
- PR: [students-report#71](https://github.com/SATTASAI/students-report/pull/71) · [publicservice#47](https://github.com/SATTASAI/publicservice/pull/47) · [bpdactivity#22](https://github.com/SATTASAI/bpdactivity/pull/22) · [school-notify#31](https://github.com/SATTASAI/school-notify/pull/31) · [teaching-media#17](https://github.com/SATTASAI/teaching-media/pull/17) · [evaluatesystem#15](https://github.com/SATTASAI/evaluatesystem/pull/15) · [school-bank-appsscript#36](https://github.com/SATTASAI/school-bank-appsscript/pull/36) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.11 — 8 ธันวาคม 2569

- **ขนาด:** เล็ก (ทุกระบบ — `portal-warp.js`)
- มินิเกมหลุมดำกินดาว: ลบการ์ดแนะนำ/ปุ่มเริ่ม กดปุ่มหลุมดำค้างแล้วเข้าเกมทันที (การ์ดจบเกม "เล่นอีกครั้ง/ปิด" ยังอยู่)
- PR: [students-report#70](https://github.com/SATTASAI/students-report/pull/70) · [publicservice#46](https://github.com/SATTASAI/publicservice/pull/46) · [bpdactivity#21](https://github.com/SATTASAI/bpdactivity/pull/21) · [school-notify#30](https://github.com/SATTASAI/school-notify/pull/30) · [teaching-media#16](https://github.com/SATTASAI/teaching-media/pull/16) · [evaluatesystem#14](https://github.com/SATTASAI/evaluatesystem/pull/14) · [school-bank-appsscript#35](https://github.com/SATTASAI/school-bank-appsscript/pull/35) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.10 — 8 ธันวาคม 2569

- **ขนาด:** กลาง (ทุกระบบ — system, grades, publicservice, activity, notify, teachingmedia, evaluate, ธนาคาร)
- มินิเกมหลุมดำกินดาว ภาพสมจริง: ฉากหลังอวกาศ (เนบิวลา/ดาราจักร ขยับตามหลุมดำเล็กน้อย) + ดาวเคราะห์ 7 แบบสร้างด้วย AI (Magnific) — โลก ดาวพฤหัส ดาวน้ำแข็ง ดาวลาวา ดวงจันทร์ ดาวมีวงแหวน อุกกาบาต (หมุน) · ดาวฤกษ์มีแฉกแสง · ของที่ถูกกินหมุนวนหดเข้าหลุมดำ · ของที่ใหญ่กว่าขอบแดงชัดขึ้น
- ภาพเก็บที่ `public/img/warp-game/*.webp` (รวม ~80KB) ระบบอื่นโหลดจาก `https://system.banpadengschool.ac.th/img/warp-game/` เฉพาะตอนเปิดเกม · ยังโหลดไม่เสร็จ = วาดแบบเรียบง่ายแทน
- PR: [students-report#69](https://github.com/SATTASAI/students-report/pull/69) · [publicservice#45](https://github.com/SATTASAI/publicservice/pull/45) · [bpdactivity#20](https://github.com/SATTASAI/bpdactivity/pull/20) · [school-notify#29](https://github.com/SATTASAI/school-notify/pull/29) · [teaching-media#15](https://github.com/SATTASAI/teaching-media/pull/15) · [evaluatesystem#13](https://github.com/SATTASAI/evaluatesystem/pull/13) · [school-bank-appsscript#34](https://github.com/SATTASAI/school-bank-appsscript/pull/34) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.9 — 8 ธันวาคม 2569

- **ขนาด:** กลาง (ทุกระบบ — system, grades, publicservice, activity, notify, teachingmedia, evaluate, ธนาคาร)
- มินิเกม "หลุมดำกินดาว" (เฉพาะ PC): กดปุ่มหลุมดำค้าง ~0.7 วินาทีโดยไม่ขยับ → เปิดเกมเต็มจอ · เมาส์บังคับหลุมดำ กินดาว/ดาวเคราะห์ที่เล็กกว่าเพื่อโต (ของเล็กถูกแรงโน้มถ่วงดูดเข้าหา) หลบของที่ใหญ่กว่า (ขอบแดง) · รอบละ 60 วินาที โตจนคับจอแล้วซูมออกขึ้นระดับ · Esc/× ปิด · ไม่เก็บคะแนน · คลิกปกติยังวาร์ป ลากยังย้ายได้
- PR: [students-report#68](https://github.com/SATTASAI/students-report/pull/68) · [publicservice#44](https://github.com/SATTASAI/publicservice/pull/44) · [bpdactivity#19](https://github.com/SATTASAI/bpdactivity/pull/19) · [school-notify#28](https://github.com/SATTASAI/school-notify/pull/28) · [teaching-media#14](https://github.com/SATTASAI/teaching-media/pull/14) · [evaluatesystem#12](https://github.com/SATTASAI/evaluatesystem/pull/12) · [school-bank-appsscript#33](https://github.com/SATTASAI/school-bank-appsscript/pull/33) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.8 — 8 ธันวาคม 2569

- **ขนาด:** กลาง (ทุกระบบ — system, grades, publicservice, activity, notify, teachingmedia, evaluate, ธนาคาร)
- ประตูมิติลากวางได้: ลากหลุมดำไปวางตรงไหนก็ได้ (ขยับ ≥ 5px = ลาก ไม่วาร์ป) · จำตำแหน่งเป็นสัดส่วนจอในคุกกี้ `bpd_warp_pos` โดเมน `banpadengschool.ac.th` ใช้ตำแหน่งเดียวกันทุกระบบ · วาร์ปออกจากตำแหน่งที่วางไว้
- หน้าตาหลุมดำแบบภาพตัวอย่างของผู้ใช้: ภาพจานก๊าซสีน้ำเงินหมุนวน (สร้างด้วย AI ผ่าน Magnific, ฝังเป็น WebP ~11KB ในสคริปต์) หมุนในระนาบเอียง + ขอบฟ้าเหตุการณ์ดำ วงแหวนส้มทอง จุดแสงวาบ ดาวระยิบ · ม่านวาร์ปโทนน้ำเงิน
- PR (3 รอบ: ลากวาง → โทนน้ำเงิน → ภาพจริง): [students-report#65](https://github.com/SATTASAI/students-report/pull/65) · [publicservice#41](https://github.com/SATTASAI/publicservice/pull/41) · [bpdactivity#16](https://github.com/SATTASAI/bpdactivity/pull/16) · [school-notify#25](https://github.com/SATTASAI/school-notify/pull/25) · [teaching-media#11](https://github.com/SATTASAI/teaching-media/pull/11) · [evaluatesystem#9](https://github.com/SATTASAI/evaluatesystem/pull/9) · [school-bank-appsscript#30](https://github.com/SATTASAI/school-bank-appsscript/pull/30) · [students-report#66](https://github.com/SATTASAI/students-report/pull/66) · [publicservice#42](https://github.com/SATTASAI/publicservice/pull/42) · [bpdactivity#17](https://github.com/SATTASAI/bpdactivity/pull/17) · [school-notify#26](https://github.com/SATTASAI/school-notify/pull/26) · [teaching-media#12](https://github.com/SATTASAI/teaching-media/pull/12) · [evaluatesystem#10](https://github.com/SATTASAI/evaluatesystem/pull/10) · [school-bank-appsscript#31](https://github.com/SATTASAI/school-bank-appsscript/pull/31) · [students-report#67](https://github.com/SATTASAI/students-report/pull/67) · [publicservice#43](https://github.com/SATTASAI/publicservice/pull/43) · [bpdactivity#18](https://github.com/SATTASAI/bpdactivity/pull/18) · [school-notify#27](https://github.com/SATTASAI/school-notify/pull/27) · [teaching-media#13](https://github.com/SATTASAI/teaching-media/pull/13) · [evaluatesystem#11](https://github.com/SATTASAI/evaluatesystem/pull/11) · [school-bank-appsscript#32](https://github.com/SATTASAI/school-bank-appsscript/pull/32) · ธนาคาร merge main เข้า `migration/cloudflare-ui-parity` แล้ว

### Patch 1.7.7 — 8 ธันวาคม 2569

- **ขนาด:** กลาง (ทุกระบบ — system, grades, publicservice, activity, notify, teachingmedia, evaluate, ธนาคาร)
- ประตูมิติกลับ portal (เฉพาะ PC: จอ ≥ 1024px + เมาส์): ปุ่มหลุมดำมุมซ้ายล่าง ชี้แล้วขึ้น "กลับสู่ portal" กดแล้วหน้าเว็บถูกดูดหมุนเข้าหลุมดำ (วาร์ป ~0.7 วินาที) แล้วไปหน้า portal · ไม่แสดงในกรอบ (iframe), แอปที่ติดตั้ง, ตอนพิมพ์, หน้า portal/ล็อกอิน/ฟอร์มสาธารณะ · ลดการเคลื่อนไหว = ไปทันที
- สคริปต์ `portal-warp.js` สำเนาเดียวกันทุกรีโป (ต้นฉบับ `public/js/portal-warp.js`, Shadow DOM ไม่ชนสไตล์เดิม) · system ใส่ให้ทุกหน้า HTML ผ่าน HTMLRewriter (`withPortalWarp`) รวมทะเบียนย้าย `/dmcreport/` · ธนาคารใส่ผ่าน HTMLRewriter ของ worker ธนาคาร · ระบบอื่นใส่ `<script src="/portal-warp.js" defer>` ในหน้าหลัก
- PR: [students-report#64](https://github.com/SATTASAI/students-report/pull/64) · [publicservice#40](https://github.com/SATTASAI/publicservice/pull/40) · [bpdactivity#15](https://github.com/SATTASAI/bpdactivity/pull/15) · [school-notify#24](https://github.com/SATTASAI/school-notify/pull/24) · [teaching-media#10](https://github.com/SATTASAI/teaching-media/pull/10) · [evaluatesystem#8](https://github.com/SATTASAI/evaluatesystem/pull/8) · [school-bank-appsscript#29](https://github.com/SATTASAI/school-bank-appsscript/pull/29)

### Patch 1.7.6 — 8 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- หน้า portal บน PC (จอกว้าง ≥ 1024px + เมาส์) แบบเดสก์ท็อป macOS: แถบบนบาง (ตรา + ชื่อโรงเรียน + ค้นหากลาง + โปรไฟล์) · ไอคอนระบบใหญ่กลางพื้นที่ · วิดเจ็ตปฏิทิน/สภาพอากาศ/งานของฉันวันนี้ที่มุมขวาบน · Dock ด้านล่างขยายเมื่อชี้พร้อมป้ายชื่อ · ปฏิทินวันหยุดเป็นหน้าต่างกลางจอ · ⌘K/Ctrl+K เปิดค้นหา · เปิดระบบในแท็บเดิม · มือถือคงเดิม
- แก้สไตล์การ์ดงานของฉันวันนี้ให้ผูกกับ `#today` (เดิม `.today` ไปโดนช่องวันนี้ของปฏิทินวันหยุด)

### Patch 1.7.5 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- ไอคอน "ย้ายเข้า–ออก" ในหน้า portal เปิดทะเบียนย้ายเข้า–ออก (`/dmcreport/`) · เห็นเฉพาะ superadmin และผู้รับผิดชอบที่ได้รับมอบสิทธิ์ทะเบียนย้าย (`student_transfer_access`, กติกาเดียวกับ API ทะเบียนย้าย) · `/api/portal/apps` → `apps.transfers`

### Patch 1.7.4 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- สัญลักษณ์เทศกาลเปลี่ยนจากภาพวาด SVG เป็นภาพ 3D (สร้างด้วย AI ผ่าน Magnific แล้วตัดพื้นหลังเอง) `public/img/festival/<key>.webp` 256px โปร่งใส ไฟล์ละ ~8–13 KB · ขยายเป็น 104px · ขันน้ำสงกรานต์เป็นขันทองเหลือง

### Patch 1.7.3 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- สัญลักษณ์ประจำเทศกาลที่มุมขวาล่างเหนือแถบไอคอน ลอยขยับเบาๆ แตะแล้วขึ้นคำอวยพร 3.5 วินาที: ปีใหม่ = กล่องของขวัญ+พลุ · วันเด็ก = ลูกโป่ง · วันครู = พานไหว้ครู · ตรุษจีน = โคมแดง · วันพระใหญ่ = ดอกบัว+เทียน · สงกรานต์ = ขันน้ำ · วันแม่ = ดอกมะลิ · ลอยกระทง = กระทง · วันพ่อ = ดอกพุทธรักษา · คริสต์มาส = ต้นคริสต์มาส (ภาพวาด SVG ในหน้า ไม่โหลดไฟล์เพิ่ม)

### Patch 1.7.2 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- ธีมเทศกาลหน้า portal อัตโนมัติตามวันที่ (เวลาไทย): เปลี่ยนสีพื้นหลัง/สีเน้น + ของตกแต่งเคลื่อนไหวเบาๆ ใต้เนื้อหา และชื่อเทศกาลใต้การ์ดปฏิทิน
- เทศกาล: ปีใหม่ วันเด็ก วันครู ตรุษจีน มาฆบูชา สงกรานต์ วิสาขบูชา อาสาฬหบูชา/เข้าพรรษา วันแม่ ลอยกระทง วันพ่อ คริสต์มาส (วันจันทรคติคำนวณจาก `thai-holidays.js`, ตรุษจีนจากตารางที่ตรวจแล้ว) · `src/lib/portal-festival.js`, `/api/portal/apps` → `festival`
- ผู้ใช้ที่ตั้ง "ลดการเคลื่อนไหว" ได้แค่สี ไม่มีของตกแต่งเคลื่อนไหว · หยุดวาดเมื่อเปิดระบบเต็มจอ/สลับแอป · ดูธีมล่วงหน้า `/portal.html?festival=songkran`

### Patch 1.7.1 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (school-bank-appsscript — ธนาคาร)
- เข้าธนาคารผ่าน portal ไม่มีหน้าล็อกอินแว๊บอีก: worker ธนาคารใส่ `/portal-boot.css` ใน `<head>` ซ่อนหน้าล็อกอินเดิมตั้งแต่ก่อนวาดหน้า (ธนาคารเข้าผ่าน portal เท่านั้น) · [school-bank-appsscript#28](https://github.com/SATTASAI/school-bank-appsscript/pull/28)

### Patch 1.7.0 — 7 ธันวาคม 2569

- **ขนาด:** ใหญ่ (system, students-report, publicservice, bpdactivity, teaching-media, school-bank-appsscript, school-notify — ล็อกอินครั้งเดียว)
- ตัดหน้าล็อกอินของผลการเรียน ฝ่ายปกครอง ภาพกิจกรรม สื่อการสอน ธนาคาร และ School Notify: เข้าผ่าน portal เท่านั้น (ล็อกอินรหัสผ่าน/passkey ของแต่ละระบบ, ทางเข้าฉุกเฉินธนาคาร และรหัสผ่านแอดมิน notify ปิดแล้ว) · ยังไม่มี session = เด้งไปขอจาก portal อัตโนมัติ
- session เดียวกับ portal: รหัส SSO ทุกระบบผูก session portal (`sso_code_parents`) ระบบปลายทางตรวจ `auth_sessions` ทุกคำขอ → ออกจาก portal/ยกเลิกอุปกรณ์ = ออกทุกระบบ · กดออกจากระบบในระบบใดก็ไป `/logout.html` ออกทุกระบบ
- School Notify เข้าผ่าน `/api/notify-sso` เฉพาะผู้ดูแลระบบ (notify เพิ่ม D1 binding `REGISTRY_DB`) · ผู้ชมภายนอกเห็นไอคอนผลการเรียนใน portal (เดิมล็อกอินที่หน้าเกรด)

### Patch 1.6.18 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- แอป portal บน iPhone เปิด School Notify เต็มจอในแอป (เหมือนผลการเรียน/ฝ่ายปกครอง/ภาพกิจกรรม/ธนาคาร) ไม่เด้งเป็นหน้า Safari ซ้อนอีก · กรอบที่ฝังระบบอนุญาต passkey (`publickey-credentials-get/create`) ให้ล็อกอิน Face ID ในกรอบได้

### Patch 1.6.17 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (students-report, publicservice, bpdactivity, school-bank-appsscript, school-notify — UI มือถือ)
- แถบล่าง (bottom bar) 5 ระบบเป็นมาตรฐานเดียวกัน: แคปซูลมนโปร่งแสงลอยจากพื้น สูง 56px อยู่ต่ำลงใกล้ขอบจอพอดีนิ้ว (`max(8px, safe-area − 14px)`) ไอคอน 22px + ข้อความ แท็บที่เลือกมีพื้นมนสีอ่อน
- ระบบเกรดเพิ่มข้อความใต้ไอคอน (ปุ่มโปรไฟล์ = "เมนู") · ภาพกิจกรรมและ School Notify เปลี่ยนจากแถบเต็มกว้างติดขอบเป็นแบบลอย · ธนาคารเปลี่ยนแท็บที่เลือกจากกล่องไล่สีเป็นพื้นมนสีอ่อน

### Patch 1.6.16 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- แผ่นปฏิทินวันหยุดใน portal ปัดลงเพื่อปิดได้ (ลากตามนิ้วเมื่อเนื้อหาอยู่บนสุดหรือจับที่หัวแผ่น · ลากเกิน 110px หรือปัดเร็ว = ปิด)

### Patch 1.6.15 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- งานของฉันวันนี้: ครูส่งแผนการสอนแค่ 1 วิชาจากที่สอน — ส่งแล้วอย่างน้อย 1 ไฟล์ในภาคเรียนปัจจุบัน = ไม่มีงานค้าง · ยังไม่ส่ง = งานค้าง 1 รายการ "ยังไม่ได้ส่งแผนการสอน" พร้อมวิชาที่เลือกส่งได้

### Patch 1.6.14 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- แตะการ์ดปฏิทินใน portal = แผ่นปฏิทินวันหยุดเลื่อนขึ้นมา (ข้อมูลเดียวกับปฏิทินปฏิบัติงานใน office จาก `/api/work-calendar`, ผู้ชมภายนอกกดไม่ได้)
- การ์ดสวัสดีแสดงสภาพอากาศจริง (ไอคอน อุณหภูมิ คำอธิบาย) ตามตำแหน่งเครื่อง (ขออนุญาตก่อน) ไม่อนุญาต = ที่ตั้งโรงเรียน · API ใหม่ `GET /api/portal/weather` (Open-Meteo, ปัดพิกัด 1 ทศนิยม, แคช 15 นาที) · Permissions-Policy เปลี่ยนเป็น `geolocation=(self)`

### Patch 1.6.13 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- การ์ด "งานของฉันวันนี้" เป็น drop down: เริ่มพับไว้ หัวการ์ดแสดงจำนวนงานค้างรวม แตะแล้วรายการเลื่อนลงมา แตะอีกครั้งพับเก็บ
- จุดแดงที่ปุ่มโปรไฟล์เมื่อมีคำขอใช้ระบบธนาคารรออนุมัติ (เฉพาะ superadmin)

### Patch 1.6.12 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- ไอคอนแอป portal ใหม่: ตราโรงเรียนบนกระเบื้องสีขาวเซรามิก (พื้นขาวล้วนในตราเปลี่ยนเป็นสีเซรามิกของกระเบื้อง) (`public/icons/apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) · iPhone ที่ติดตั้งแอปไว้แล้วต้องลบแล้วเพิ่มลงหน้าจอโฮมใหม่จึงจะเห็นไอคอนใหม่

### Patch 1.6.11 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — ระบบ office บนมือถือ)
- ยกเลิกการปัดจากขอบซ้ายเพื่อเปิดแถบเมนู (ชนกับการปัดขอบซ้ายเพื่อกลับ portal) — เปิดเมนูด้วยปุ่มเท่านั้น · ปัดซ้ายเพื่อปิดเมนูยังใช้ได้ (`public/js/drawer-swipe.js`)

### Patch 1.6.10 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal/บัญชีผู้ใช้)
- รูปโปรไฟล์แทนตัวอักษรย่อ: ใส่/เปลี่ยน/ลบที่เมนูบัญชีใน portal (เจ้าของบัญชีเท่านั้น ย่อเป็นรูปจัตุรัส 256px ก่อนอัปโหลด) แสดงที่ portal และระบบบริหารโรงเรียน (แถบบน + ปุ่มบัญชีบนมือถือ)
- เก็บไฟล์ใน R2 `avatars/` + ตารางใหม่ `user_avatars` · API `PUT/DELETE /api/me/avatar`, `GET /api/avatar/:id` (ต้องล็อกอิน) · ระบบอื่นยังไม่แสดงรูป

### Patch 1.6.9 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- การ์ด "งานของฉันวันนี้" ในหน้า portal (ใต้วิดเจ็ต): แผนการสอนที่ยังไม่ส่งในภาคเรียนปัจจุบัน (วิชาที่ฝ่ายวัดผลกำหนดให้ครูคนนั้น แต่ยังไม่มีไฟล์ใน teachingmedia — แตะแล้วไปหน้าส่งแผน) และแจ้งเตือนที่ยังไม่อ่านจากกระดิ่งระบบบริหาร (แสดง 2 รายการล่าสุด แตะ = อ่านแล้วเปิดหน้านั้น) · ไม่มีงานค้าง = "วันนี้ไม่มีงานค้าง"
- API ใหม่ `GET /api/portal/today`

### Patch 1.6.8 — 7 ธันวาคม 2569

- **ขนาด:** เล็ก (system + school-bank-appsscript — portal/ธนาคาร)
- ครูทุกคนเห็นไอคอนธนาคารใน portal · ยังไม่มีบัญชีธนาคาร = กดครั้งแรกส่งคำขอและขึ้นหน้า "รอผู้ดูแลระบบอนุมัติ"
- superadmin อนุมัติ/ไม่อนุมัติที่หน้า "บัญชีธนาคารของครู" (`/bank-links.html`) มีตัวเลขคำขอค้างที่เมนูโปรไฟล์ · อนุมัติแล้วสร้างผู้ใช้ธนาคาร role ใหม่ `VIEWER` "ผู้ใช้งาน (ดูอย่างเดียว)" เห็นเฉพาะหน้าบัญชีสมาชิก ดูได้ทุกบัญชี
- PR: system (ลิงก์ตอน merge), [school-bank-appsscript](https://github.com/SATTASAI/school-bank-appsscript/pulls)

### Patch 1.6.7 — 6 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- เปิดระบบในแอป portal: เอาแถบปุ่ม "‹ หน้าหลัก" ออก ใช้ปัดจากขอบซ้ายไปขวาเพื่อกลับหน้าหลักแทน (ระบบเต็มจอจริง)

### Patch 1.6.6 — 6 ธันวาคม 2569

- **ขนาด:** เล็ก (system — แก้ด่วน)
- แก้กรอบเปิดระบบในแอป portal ขาวโพลน: CSP `frame-src` ของ system ยังไม่อนุญาตโดเมน grades/publicservice/activity/bank

### Patch 1.6.5 — 6 ธันวาคม 2569

- **ขนาด:** กลาง (หลายรีโป — portal)
- แอป portal บน iPhone: ผลการเรียน ฝ่ายปกครอง ภาพกิจกรรม ธนาคาร เปิดเต็มจอในแอป (ไม่เด้งเป็นหน้าต่าง Safari) มีปุ่ม "‹ หน้าหลัก" กลับ portal
- ระบบเหล่านั้นอนุญาตให้ฝังหน้าเว็บได้เฉพาะ portal (`frame-ancestors`)
- PR: banpadeng-school-db · students-report · publicservice · bpdactivity · school-bank-appsscript

### Patch 1.6.4 — 6 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal UI)
- หน้า portal แบบหน้าโฮม iOS (Clear สว่าง): วิดเจ็ตปฏิทิน + คำทัก, ไอคอนชุดใหม่สัญลักษณ์ทึบไล่เฉดน้ำเงินครามบนกระจกใส, Dock ระบบที่ใช้บ่อย, ปุ่มค้นหาระบบ · ตราโรงเรียนพื้นหลังโปร่งใส ขนาดพอดี (`/img/crest.png`)

### Patch 1.6.3 — 6 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal UI)
- ปรับหน้า portal ให้พรีเมียม: ส่วนหัวน้ำเงินครามพร้อมวันที่และคำทักตามเวลา, แผ่นไอคอนสีโทนเดียวกัน, รูปโปรไฟล์ตัวย่อชื่อ กดแล้วมีเมนูบัญชี (ออกจากระบบ/จับคู่บัญชีธนาคาร) · มือถือเรียง 3 คอลัมน์

### Patch 1.6.2 — 6 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- แอปที่ติดตั้งบน iPhone: กดไอคอนระบบบริหารโรงเรียนแล้วเปิดในแอปต่อ (โดเมนเดิม) ไม่เด้งเป็นหน้าต่าง Safari ซ้อน · เลิกบังคับย้าย /dashboard.html ของโดเมน portal ไป office

### Patch 1.6.1 — 6 ธันวาคม 2569

- **ขนาด:** เล็ก (system — portal)
- เอาไอคอนสื่อการสอนและประกาศข่าวออกจาก portal · บัญชีแอดมิน (superadmin/ผู้บริหาร) มีไอคอน School Notify (notify.banpadengschool.ac.th/admin)

### Patch 1.6.0 — 6 ธันวาคม 2569

- **ขนาด:** ใหญ่ (หลายรีโป — Portal โรงเรียน)
- system.banpadengschool.ac.th เป็น portal: ล็อกอินครั้งเดียว แล้วเห็นไอคอนระบบที่ตัวเองมีสิทธิ์ กดแล้วไอคอนขยายกลางจอพาไประบบนั้นโดยไม่ต้องล็อกอินซ้ำ
- ระบบบริหารโรงเรียนเดิมใช้ลิงก์ใหม่ office.banpadengschool.ac.th (เปิดใช้ด้วย `OFFICE_ORIGIN` ดู `docs/portal.md`) · เอาการ์ดรวมระบบออกจากหน้าแรกเดิม
- ธนาคารโรงเรียนเข้าผ่าน portal ด้วยบัญชีเดียวกัน: อีเมลตรงกันจับคู่อัตโนมัติ ที่เหลือ superadmin จับคู่ที่หน้า "จับคู่บัญชีธนาคาร" · ปิดล็อกอินรหัสผ่านของธนาคาร
- PR: banpadeng-school-db · school-bank-appsscript

### Patch 1.5.18 — 6 ธันวาคม 2569

- **ขนาด:** กลาง (หลายรีโป — หน้ารวมระบบ + ล็อกอินครั้งเดียว)
- หน้าแรก system มีการ์ด "ระบบทั้งหมด" เปิดทุกระบบของโรงเรียนได้จากที่เดียว (ผลการเรียน ฝ่ายปกครอง ภาพกิจกรรม สื่อการสอน ธนาคาร ประเมิน PA ประกาศข่าว ศิลปหัตถกรรม)
- ล็อกอิน system ครั้งเดียวใช้ได้กับ grades, publicservice, activity, teachingmedia: เปิดระบบเหล่านี้ตรงๆ จะเช็ก session ที่ system ก่อน ยังไม่ล็อกอินจะไปหน้าเข้าสู่ระบบของ system แล้วกลับมาเอง · เพิ่ม SSO เข้า grades (`/api/grades-sso`, รหัสใช้ครั้งเดียว 60 วินาที)
- PR: [banpadeng-school-db #303](https://github.com/SATTASAI/banpadeng-school-db/pull/303) · [students-report #62](https://github.com/SATTASAI/students-report/pull/62) · [publicservice #38](https://github.com/SATTASAI/publicservice/pull/38) · [teaching-media #9](https://github.com/SATTASAI/teaching-media/pull/9) · [bpdactivity #13](https://github.com/SATTASAI/bpdactivity/pull/13)

### Patch 1.5.17 — 6 ธันวาคม 2569

- **ขนาด:** เล็ก (system — แจ้งเตือน)
- ทุกวันอาทิตย์ 18:00 แจ้งเตือนมือถือครู/บุคลากร สรุปวันกิจกรรมและวันหยุดของสัปดาห์ถัดไปจากปฏิทินระบบผลการเรียน (สัปดาห์ว่างไม่ส่ง)

### Patch 1.5.16 — 5 ธันวาคม 2569

- **ขนาด:** เล็ก (ความปลอดภัย)
- แจ้งเตือนมือถือ (Web Push) ส่งเฉพาะหัวข้อ ไม่ใส่ข้อความ รายละเอียดใบลา (วันที่/เหตุผล) หรือชื่อนักเรียน — เนื้อหาแสดงเป็น "แตะเพื่อดูรายละเอียด" แล้วอ่านเต็มในระบบหลังล็อกอิน (กล่องแจ้งเตือนเก็บข้อความครบเหมือนเดิม) · เตรียมรับยุคควอนตัม เพราะการเข้ารหัส Web Push ใช้ ECC ที่อาจถูกถอดได้ในอนาคต

### Patch 1.5.15 — 1 ธันวาคม 2569

- **ขนาด:** เล็ก (publicservice — ฟีเจอร์)
- หน้าตั้งค่า: ผู้ดูแลระบบแก้ไขข้อพฤติกรรมที่ตัดคะแนนได้ (ชื่อข้อ คะแนน หมวด) ผ่านปุ่ม แก้ไข — ประวัติที่บันทึกแล้วคงชื่อเดิม · เพิ่มข้อชื่อซ้ำจะแจ้งให้ใช้ปุ่มแก้ไขแทน ([publicservice#37](https://github.com/SATTASAI/publicservice/pull/37))

### Patch 1.5.14 — 1 ธันวาคม 2569

- **ขนาด:** กลาง
- ถอด LINE ออกจากระบบทั้งหมด ใช้แจ้งเตือนมือถือ (Web Push ผ่าน school-notify) แทน: ลบ webhook, การส่ง LINE ทุกระบบ (รวมแจ้งซ่อม), หน้าตั้งค่า LINE, การเชื่อม LINE ส่วนตัวในหน้าบัญชี, ข้อความ LINE ของใบลา, หน้า leave-view และลิงก์รูปแจ้งซ่อมสาธารณะ · หน้าสถานะระบบแสดงการ์ดแจ้งเตือนมือถือแทน LINE · ข้อความในหน้าเว็บเปลี่ยนเป็น "แจ้งเตือนมือถือ"
- ตาราง `line_*` ในฐานข้อมูลเก็บไว้ตามเดิม (ไม่ลบตาราง) แต่ไม่ใช้งานแล้ว

### Patch 1.5.13 — 30 พฤศจิกายน 2569

- **ขนาด:** กลาง
- กันสิทธิ์ฝ่ายงานฝั่งเซิร์ฟเวอร์: คนนอกฝ่ายเปิดลิงก์ตรงหน้าโครงการฝ่าย / บุคลากรในฝ่าย / ศูนย์ปฏิบัติงานของฝ่าย / ภาพรวมงานบุคคล / อาคารสถานที่ ไม่ได้ (กลับหน้าแรก) และเรียก API ของฝ่ายไม่ได้ (403) — สมาชิกฝ่าย ผอ./รอง ผอ. admin superadmin เข้าได้ตามเดิม · ผู้รับผิดชอบโครงการ/รายการงานนอกฝ่ายเห็นเฉพาะของตน
- เพิ่มระบบทดสอบ (staging): สาขา `staging` → Worker `banpadeng-school-db-staging` + D1 แยก ที่ system-staging.banpadengschool.ac.th ไม่มี cron/แจ้งเตือน (`docs/staging.md`)

### Patch 1.5.12 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- ย้ายจุดเก็บข้อเสนอแนะ + สรุป PDF/DOCX จากบัญชีของฉันไปไว้ที่หน้า "ข้อเสนอแนะ (ไม่ระบุชื่อ)" ในระบบสนับสนุน (`public/feedback.html`)
- ส่วนเก็บ/ค้นหา/ช่วงวันที่/พิมพ์ เห็นเฉพาะแอดมิน · ฟอร์มส่งข้อเสนอแนะยังใช้ได้ทุกคน · บัญชีของฉันไม่มีการ์ดข้อเสนอแนะแล้ว

### Patch 1.5.11 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- บัญชีของฉัน (เฉพาะแอดมิน): การ์ด "ข้อเสนอแนะที่ได้รับ (ไม่ระบุชื่อ)" เป็นจุดเก็บข้อเสนอแนะทั้งหมด — จำนวนรวม ค้นหา เลือกช่วงวันที่ (ค่าเริ่ม = ทั้งหมด) เลื่อนดูรายการในการ์ด
- สรุปเป็นตาราง PDF / DOCX (ลำดับ · วันที่ได้รับ · ข้อเสนอแนะ) ตามช่วงวันที่ที่เลือก ฟอนต์ TH Sarabun PSK หัวตารางซ้ำทุกหน้า
- `GET /api/feedback?from=&to=` / `?all=1` คืนทุกรายการในช่วงวันที่ไทย (สูงสุด 5000) · ไม่มีการเก็บชื่อผู้ส่งเพิ่ม

### Patch 1.5.10 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก · banpadeng-school-db + school-notify ([school-notify#22](https://github.com/SATTASAI/school-notify/pull/22))
- มือถือ → ข้อความ (แอดมิน): ย้ายสวิตช์ ข้อความ | ข้อเสนอแนะ ไปไว้ใต้ชื่อห้องแชท · หน้าที่เลือกใช้โทนสีเดียวกับห้องแชท หน้าที่ไม่ได้เลือกสีเข้มขึ้น · จุดแดงที่มุมเหมือนเดิม
- หน้าข้อเสนอแนะแสดงต่อจากหัวห้องแชท โทนเดียวกับห้องแชท

### Patch 1.5.9 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- มือถือ → ข้อความ (เฉพาะแอดมิน): แบ่ง 2 หน้า กดสลับได้ ซ้าย = ข้อความ (แชทโรงเรียน) ขวา = ข้อเสนอแนะ (ไม่ระบุชื่อ) · มีข้อความหรือข้อเสนอแนะใหม่ = จุดแดงที่มุมปุ่มหน้านั้น และที่ปุ่มข้อความในแถบล่าง · เปิดหน้าข้อเสนอแนะแล้วจุดแดงหาย
- API `GET /api/feedback/unread`, `POST /api/feedback/seen` (แอดมินเท่านั้น) · ตาราง `anonymous_feedback_seen` เก็บเฉพาะ id ล่าสุดที่แอดมินแต่ละคนเห็น ไม่ผูกกับผู้ส่ง
- ครูทั่วไปเห็นหน้าข้อความเหมือนเดิม

### Patch 1.5.8 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- ผลงานของฉัน และบันทึกการอบรม: อัปโหลดไฟล์ได้ทุกชนิด (Word, PowerPoint, Excel, วิดีโอ, เสียง, zip ฯลฯ) ไฟล์ละไม่เกิน 30 MB (เดิมรับเฉพาะภาพ ≤ 10 MB และ PDF ≤ 30 MB)
- เปิดดูในเบราว์เซอร์ได้เฉพาะภาพ PDF วิดีโอ และเสียง ชนิดอื่นดาวน์โหลดเท่านั้น (กันไฟล์ HTML/สคริปต์ทำงานในระบบ) · ไอคอนตามชนิดไฟล์

### Patch 1.5.7 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- บัญชีของฉัน → ผลงานของฉัน / บันทึกการอบรม: แก้บั๊กกดแนบไฟล์แล้วไฟล์ไม่ขึ้นและไม่มีข้อความ — เดิมหน้าโหลดรายการใหม่แล้วลบข้อความสาเหตุทิ้งทันที ตอนนี้แสดงสาเหตุค้างไว้ทั้งบนหน้าและในหน้าต่างรายการ · เลือกไฟล์เดิมซ้ำได้
- ตรวจชนิดไฟล์จากนามสกุลเมื่อเบราว์เซอร์ไม่ส่งชนิดมา (เช่น HEIC/PDF จากแอปไฟล์บน iPhone) · PDF ที่มีไบต์นำหน้าหัวไฟล์รับได้
- ไฟล์ที่อัปโหลดไม่ผ่านบันทึกสาเหตุ ชนิด และขนาดใน audit_logs (ไม่เก็บชื่อไฟล์) ไว้ตรวจต่อ
- test: `tests/teacher-records-upload.test.mjs`

### Patch 1.5.6 — 30 พฤศจิกายน 2569

- **ขนาด:** กลาง · รีโป [bpdsupervisor PR #6](https://github.com/SATTASAI/bpdsupervisor/pull/6)
- ระบบนิเทศ ติดตาม: แยก UI PC กับมือถือ — PC (≥1024px) ใช้ sidebar ซ้ายแบบ system และหน้าตัวชี้วัด 2 คอลัมน์ (รายการข้อ / รายละเอียด) · มือถือคงแถบล่างลอย สลับอัตโนมัติตามขนาดจอ

### Patch 1.5.5 — 30 พฤศจิกายน 2569

- **ขนาด:** กลาง · รีโป [bpdsupervisor PR #5](https://github.com/SATTASAI/bpdsupervisor/pull/5)
- ระบบนิเทศ ติดตาม: ครูอัปโหลดหลักฐานอย่างเดียว (ตัดการประเมินตนเอง) ศน. เท่านั้นที่ประเมิน ปฏิบัติ/ไม่ปฏิบัติ · แถบล่างลอยแคปซูลแบบ system เมนูเป็น drop down · แบบพิมพ์มีแบบฟอร์มเปล่าพร้อมรายชื่อหลักฐาน · เพิ่มสีไล่เฉด

### Patch 1.5.4 — 30 พฤศจิกายน 2569

- **ขนาด:** กลาง · รีโป [bpdsupervisor PR #4](https://github.com/SATTASAI/bpdsupervisor/pull/4)
- ระบบนิเทศ ติดตาม: โหมดมุมมองบุคคลอื่น (view as) สำหรับ superadmin — ดูเป็นครู/บุคลากร หรือ ศน. ดูได้อย่างเดียว 60 นาที แถบสีน้ำตาลแนวเดียวกับ system · เข้าจากเมนู system ยังเป็นบัญชีตัวเอง

### Patch 1.5.3 — 30 พฤศจิกายน 2569

- **ขนาด:** กลาง · รีโป [bpdsupervisor PR #3](https://github.com/SATTASAI/bpdsupervisor/pull/3)
- ระบบนิเทศ ติดตาม: ปรับ UX/UI สำหรับมือถือ ธีมเดียวกับระบบหลัก + โหมดมืดตามเครื่อง · ตัวชี้วัดเปิดเต็มจอทีละข้อ มีปุ่มก่อนหน้า/ถัดไป · ตัวกรองข้อ · ถ่ายรูปหลักฐานจากกล้อง · ติดตั้งเป็นแอป (PWA)

### Patch 1.5.2 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก · รีโป banpadeng-school-db + [bpdsupervisor PR #2](https://github.com/SATTASAI/bpdsupervisor/pull/2)
- เมนู ฝ่ายบริหาร › นิเทศ ติดตามจากเขต เข้าระบบนิเทศได้โดยไม่ต้องล็อกอินซ้ำ: system ออกรหัสใช้ครั้งเดียว 60 วินาที (`/api/bpdsupervisor-sso`, ตาราง `sv_sso_codes`) → bpdsupervisor `/sso` แลกเป็น session

### Patch 1.5.1 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- เมนูฝ่ายบริหาร: เพิ่ม "นิเทศ ติดตามจากเขต" ลิงก์ไประบบ bpdsupervisor.banpadengschool.ac.th (เปิดแท็บใหม่) · test `tests/navigation-catalog.test.mjs`

### Patch 1.5 — 30 พฤศจิกายน 2569

- **ขนาด:** ใหญ่ (ระบบใหม่) · รีโป [SATTASAI/bpdsupervisor](https://github.com/SATTASAI/bpdsupervisor) [PR #1](https://github.com/SATTASAI/bpdsupervisor/pull/1)
- ระบบนิเทศ ติดตามการเตรียมความพร้อมในการจัดการเรียนการสอน (bpdsupervisor.banpadengschool.ac.th): บุคลากรอัปโหลดหลักฐาน (ไฟล์/ภาพ/คลิป/ลิงก์ ใน Google Drive) และประเมินตนเองรายตัวชี้วัด · ศน. ใช้บัญชีที่แอดมินสร้าง ประเมิน ปฏิบัติ/ไม่ปฏิบัติ พร้อมข้อค้นพบ/ข้อเสนอแนะ · แบบพิมพ์ตามแบบฟอร์มเขต
- ตัวชี้วัดชุดแรก 26 ข้อจากแบบนิเทศ 2/2569 สพป.เพชรบุรี เขต 2
- นำรีโปเข้าขอบเขตแพทช์กลาง: หลักฐานการเชื่อม = ใช้ D1 `banpadeng_school_db` ร่วม (ตาราง `sv_*`) และล็อกอินด้วยบัญชี `users` ของ system

### Patch 1.4.68 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- ติดตามนักเรียน: แจ้งเตือนผ่านกระดิ่ง + มือถือ (school-notify) เมื่อเปิดเคสใหม่ มีบันทึกการติดตาม หรือเปลี่ยนสถานะ → ผู้บริหาร แอดมิน และครูประจำชั้นของนักเรียน (ยกเว้นผู้ทำรายการ) ไม่ส่ง LINE
- เคสที่ไม่มีการติดตามเกิน 7 วัน เตือนครูประจำชั้นวันละครั้งหลัง 08:00 น. (ซ้ำทุก 7 วัน)
- ข้อความไม่ใส่ชื่อนักเรียน บอกเฉพาะห้อง · แจ้งเตือนในกระดิ่งเป็นธีมสีส้ม · หมวด "ติดตามนักเรียน" ปิดแจ้งเตือนมือถือได้ที่บัญชีของฉัน

### Patch 1.4.67 — 30 พฤศจิกายน 2569

- **ขนาด:** กลาง
- ระบบสนับสนุน → **ติดตามนักเรียน** (เมนูใหม่): ติดตามนักเรียนที่ขาดเรียนนาน/ติดต่อไม่ได้ เปิดเคส (สาเหตุ วันที่เริ่มขาด สถานะ ผู้ปกครองที่ติดต่อ+เบอร์ หมายเหตุ) และบันทึกการติดตามแต่ละครั้ง (วันที่ วิธี ผล) แนบภาพ/ไฟล์
- ภาพและไฟล์เก็บใน Google Drive ของระบบ: ติดตามนักเรียน / ชั้น-ห้อง / นักเรียน · ตาราง `student_tracking_cases`, `student_tracking_logs`, `student_tracking_files`, `student_tracking_folders`
- สิทธิ์: บุคลากรทุกคนดู · เปิด/แก้/ลบได้เฉพาะครูประจำชั้นของนักเรียน ผู้บริหาร และ superadmin · ลบเคส/บันทึกแบบ soft delete พร้อมเหตุผล
- test: `tests/student-tracking.test.mjs` · เอกสาร `docs/student-tracking.md`

### Patch 1.4.66 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- แผนการจัดการเรียนการสอน: ไฟล์จากโฟลเดอร์ Drive "แผนการสอน" ถือเป็นงานย้อนหลังทั้งหมด ปี 2569 แสดงเป็น "2569 ภาคเรียนที่ 1/2 (ย้อนหลังจาก Drive)" แยกภาคตามชื่อโฟลเดอร์ ไม่รวมเข้าภาคเรียนจริงแล้ว (ยกเลิกการรวมของ 1.4.62)
- ภาคเรียนจริง (เช่น 2/2569) แสดงเฉพาะไฟล์ที่ครูอัพผ่าน teachingmedia ตามเดิม
- ไฟล์ปี 2569 ที่ชื่อโฟลเดอร์/ไฟล์ไม่ระบุภาค (480 ไฟล์ เช่น อนุบาล, แผนแยกเป็นบทที่/หน่วยที่) นับเป็นภาคเรียนที่ 1 · ปี 2568 ยังแสดงทั้งสองภาคเหมือนเดิม

### Patch 1.4.65 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- แผนการจัดการเรียนการสอน: หน้าเปิดช้าเพราะทุกครั้งที่เปิดปี 2569 ระบบรออ่านโฟลเดอร์ Drive "แผนการสอน" ใหม่ทั้งหมด (ยังไม่เคยดึงสำเร็จ) → เปลี่ยนเป็นดึงเบื้องหลัง หน้าแสดงทันทีจากรายการที่มี พร้อมแจ้ง "กำลังดึงรายการจาก Drive เบื้องหลัง" · เว้น 5 นาทีก่อนลองดึงใหม่ · ปุ่ม "ซิงค์จาก Drive" ทำงานเหมือนเดิม

### Patch 1.4.64 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- แผนการสอนจาก Drive: โฟลเดอร์ "นางสาวราชาวดี สังข์ทอง" จับคู่กับบัญชี "นางสาวจรรยาภรณ์ สังข์ทอง" (ครูเปลี่ยนชื่อ) ผ่านรายการ `NAME_CHANGES`

### Patch 1.4.63 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- แผนการสอนจาก Drive: จับคู่โฟลเดอร์ครูกับบัญชีได้มากขึ้น — ตัดคำเกินในชื่อโฟลเดอร์ ("แผนการสอน…", "ป.2", "(การงานป6)", "แผนคณิต ป6"), ชื่อสะกดต่างเล็กน้อย และโฟลเดอร์ที่มีแค่ชื่อต้น (ตรงคนเดียว) · จับคู่ตอนแสดงผลด้วย ไม่ต้องซิงค์ใหม่

### Patch 1.4.62 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- แผนการจัดการเรียนการสอน ปี 2569: รวมไฟล์แผนที่ครูอัพไว้ในโฟลเดอร์ Drive "แผนการสอน" (กลุ่มสาระ / ปีการศึกษา 2569 / ครู / เทอม) เข้ากับไฟล์ที่อัพผ่าน teachingmedia ในภาคเรียนจริง (วิชาจาก Drive มีป้าย "(Drive)") · `LESSON_PLAN_ARCHIVE_YEARS` ค่าเริ่มต้น `2568,2569`
- ซิงค์อัตโนมัติจนกว่าจะสำเร็จ และบันทึกสาเหตุที่ซิงค์ไม่สำเร็จใน `lesson_plan_archive_state.error` · ปุ่มซิงค์ใช้ได้กับภาคเรียนจริงของปีนั้นด้วย

### Patch 1.4.61 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- ฝ่ายวิชาการ → E-book วิชาการ: เปลี่ยนโฟลเดอร์ Google Drive ต้นทางเป็น "ปีการศึกษา 2569" (`1UxDkLNSE3G4TLhxVGGQbUgosvP7JvTsm`) แทนโฟลเดอร์ "26-28สค" เดิม (ไฟล์ในโฟลเดอร์เดิมไม่ถูกแก้)

### Patch 1.4.61 — 30 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- แผนการสอนย้อนหลัง: เมื่อมองไม่เห็นโฟลเดอร์ "แผนการสอน" ระบบบอกสาเหตุชัดเจน — บัญชี Drive ของระบบได้สิทธิ์แบบ drive.file (ต้องขอ refresh token ใหม่สิทธิ์เต็ม) หรือบัญชีนั้นยังไม่ได้รับแชร์โฟลเดอร์ (บอกอีเมลบัญชีที่ต้องแชร์)

### Patch 1.4.60 — 30 พฤศจิกายน 2569

- **ขนาด:** กลาง
- ฝ่ายวิชาการ → แผนการจัดการเรียนการสอน: ดึงแผนการสอนปีการศึกษา 2568 จากโฟลเดอร์ Google Drive "แผนการสอน" (กลุ่มสาระ / ปีการศึกษา 2568 / ครู / ภาค / หน่วย) เข้าระบบเป็นรายการไฟล์ (ไฟล์อยู่ที่ Drive เดิม) ตาราง `lesson_plan_archive_files`, `lesson_plan_archive_state`
- ตัวเลือกภาคเรียนมี "2568 ภาคเรียนที่ 1/2 (ย้อนหลังจาก Drive)" แสดงแบบเดิม ครู → กลุ่มสาระ → หน่วย → ไฟล์ ดู/ดาวน์โหลดได้ (Google Docs ดาวน์โหลดเป็น Office ดูเป็น PDF) · ภาค/หน่วยอ่านจากชื่อโฟลเดอร์/ไฟล์ (เลขไทยได้) ไม่ระบุภาค = แสดงทั้งสองภาค
- ครูจับคู่บัญชีตามชื่อ (ตัดคำนำหน้า) ไม่ตรงแสดงตามชื่อโฟลเดอร์ · ซิงค์อัตโนมัติครั้งแรกที่เปิด + ปุ่ม "ซิงค์จาก Drive" (superadmin/หัวหน้าฝ่ายวิชาการ)
- test: `tests/lesson-plan-archive.test.mjs`

### Patch 1.4.59 — 29 พฤศจิกายน 2569

- **ขนาด:** กลาง
- E-book วิชาการ: ปุ่ม **สร้าง e-book** — อัปโหลด PDF/Word (1 ไฟล์ หรือ PDF+Word ของเล่มเดียวกัน รวมไม่เกิน 80 MB) ตั้งชื่อเล่ม เลือกหมวดเดิมหรือสร้างหมวดใหม่ ระบบเก็บลงโฟลเดอร์ Drive ของ E-book (อัปโหลดแบบ resumable รองรับไฟล์ใหญ่)
- ปุ่มแก้ไขบนปก: แก้ชื่อเล่ม / ย้ายหมวด / ลบ (ย้ายลงถังขยะ Google Drive กู้คืนได้ 30 วัน) · บันทึก audit_logs
- สิทธิ์สร้าง/แก้/ลบ: สมาชิกฝ่ายวิชาการทุกคน + superadmin (ผู้บริหารดูได้อย่างเดียว)
- test: `tests/ebooks.test.mjs`

### Patch 1.4.58 — 29 พฤศจิกายน 2569

- **ขนาด:** กลาง
- มือถือ: หน้าเอกสาร/ไฟล์ที่เปิดทับแอพแล้วกลับไม่ได้ — เพิ่มปุ่ม "‹ กลับ" มุมบนซ้าย + ปัดจากขอบซ้ายไปขวาเพื่อกลับ (`public/js/doc-back.js`, ซ่อนตอนพิมพ์) ในแบบนิเทศ, บันทึกความดี, บันทึกข้อความขออนุมัติ, เอกสารเบิกจ่าย/ใบสำคัญจ่าย/รายงานการเงิน, เอกสารพัสดุ
- ไฟล์แนบ PDF/รูป (`/api/...` ที่เปิดแท็บใหม่) บนจอสัมผัสเปิดผ่านหน้าดูไฟล์ใหม่ `/doc-view.html` (แสดง PDF/รูป + ดาวน์โหลด + กลับได้) · จอคอมเปิดแบบเดิม
- test: `tests/doc-back.test.mjs`

### Patch 1.4.57 — 29 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- นิเทศ: แบบนิเทศรายคน/รวมแบบนิเทศทั้งหมด (PDF และ Word) ขึ้นหน้าใหม่ทุกคน ไม่ให้ข้อมูล 2 คนอยู่หน้าเดียวกัน — เปลี่ยนตัวขึ้นหน้าใหม่จาก div เปล่า (Safari/iPhone และ Word ข้ามได้) เป็นบล็อกหน้าที่มีเนื้อหา `.pg` และใส่ตัวขึ้นหน้าใหม่ของ Word ระหว่างหน้า
- test: `tests/supervision-print-pages.test.mjs`

### Patch 1.4.56 — 29 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- E-book วิชาการ: พลิกหน้าแบบกระดาษโค้งงอ (ขอบนอกนำ สันตาม) มีแสงเงาบนกระดาษและเงาตกบนหน้าถัดไป · เสียงพลิกกระดาษ (สังเคราะห์ในเครื่อง มีปุ่มปิดเสียง) · ความหนาปึกกระดาษซ้าย/ขวาตามหน้าที่อ่านไป
- ปรับหน้าตาเป็นธีม Glass สว่าง โทนน้ำเงิน-ม่วง ทั้งชั้นหนังสือและหน้าอ่าน · ปกออกแบบสีตามหมวด
- เมนูฝ่ายวิชาการ: เอา "หลักสูตรและแผนสอน" ออก ให้ "E-book วิชาการ" ขึ้นแทนที่ตำแหน่งเดิม

### Patch 1.4.55 — 29 พฤศจิกายน 2569

- **ขนาด:** กลาง
- ฝ่ายวิชาการ → เมนูใหม่ **E-book วิชาการ** (`/ebooks.html`): ซิงค์อัตโนมัติจากโฟลเดอร์ Google Drive ของฝ่ายวิชาการ (โฟลเดอร์ย่อย = หมวด) อ่านได้ 2 แบบ **พลิกหน้า** และ **เลื่อนอ่าน** ดาวน์โหลดได้ทั้ง PDF และ Word
- ไฟล์ PDF/Word ชื่อเดียวกัน = เล่มเดียว · Word ที่ไม่มี PDF แปลงเป็น PDF ครั้งแรกที่เปิด เก็บไว้ใน Drive ของระบบ (`E-book ฝ่ายวิชาการ`) แปลงใหม่เมื่อไฟล์ต้นฉบับถูกแก้ · ไม่แก้ไฟล์ในโฟลเดอร์ต้นทาง
- สิทธิ์: สมาชิกฝ่ายวิชาการ ผู้บริหาร และ superadmin (ซ่อนเมนู + API ตอบ 403 คนอื่น) · อ่าน/ดาวน์โหลดอย่างเดียว
- API `src/routes/ebooks.js` · ตาราง `ebook_pdf_cache` · test `tests/ebooks.test.mjs` · เอกสาร `docs/ebooks.md`

### Patch 1.4.54 — 28 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- คำขอเบิกจ่ายโครงการ: เมื่อ ผอ. อนุมัติ ส่งเอกสารให้**หัวหน้าเจ้าหน้าที่พัสดุ**ทางกระดิ่ง + Web Push (audience ใหม่ `notice_procurement` ลิงก์เปิดบันทึกข้อความ ไม่ส่ง LINE) · ไม่เพิ่มขั้นตอนใน flow
- ข้อมูลจริง (ตามคำสั่ง): หัวหน้าเจ้าหน้าที่พัสดุ = นายวิภูสิต ตู้ประดับ, เจ้าหน้าที่พัสดุ = ครูสุภาพร หวานใจ คนเดียว (เอาเจ้าหน้าที่พัสดุคนที่ 2 ออก)
- test เพิ่มใน `tests/project-signoffs.test.mjs` · แก้ `tests/personnel-center.test.mjs` ให้ผ่านในวันเสาร์-อาทิตย์ (ลาวันนี้นับ 0 วันหยุด) · เอกสาร `docs/project-disbursement-workflow.md`

### Patch 1.4.53 — 27 พฤศจิกายน 2569

- **ขนาด:** กลาง · **รีโป:** school-bank-appsscript ([#24](https://github.com/SATTASAI/school-bank-appsscript/pull/24))
- ระบบธนาคาร: หน้าใหม่ **รออนุมัติ** รวมคำขอถอนเกินวงเงิน สมัครผู้ใช้ใหม่ และคำขอกู้
- ถอนเกินวงเงิน: ออกหนังสือแจ้งผู้ปกครองก่อน แล้วกดอนุมัติที่หน้ารออนุมัติ ตัดเงินทันทีไม่ต้องเข้าเมนูถอนเงิน · เมนูถอนเงินปกติถอนเกินวงเงินไม่ได้แล้ว · ไม่อนุมัติต้องระบุเหตุผล

### Patch 1.4.52 — 27 พฤศจิกายน 2569

- **ขนาด:** กลาง · **รีโป:** students-report ([#61](https://github.com/SATTASAI/students-report/pull/61))
- ระบบเกรด โครงสร้างรายวิชา: ไม่แยกหน่วยการเรียนรู้แล้ว — กรอกตัวชี้วัด + คะแนนเต็มรายภาคในตารางเดียว (เลือกจากคลัง/วางจาก Excel) ชั่วโมงเรียนและภาระงานกรอกรายภาค
- รายวิชาเก่าที่มีหน่วย เก็บข้อมูลหน่วยเดิมไว้ไม่แสดง · ปพ.5 หน้าโครงสร้างรายวิชาพิมพ์รายตัวชี้วัดแยกภาค

### Patch 1.4.51 — 27 พฤศจิกายน 2569

- **ขนาด:** เล็ก · **รีโป:** students-report ([#60](https://github.com/SATTASAI/students-report/pull/60))
- ระบบเกรดบน PC: ทุกตาราง (สมุดคะแนน, มาเรียน, บันทึกประจำวัน, กิจกรรม, โครงสร้างรายวิชา, รายชื่อ) พอดีจอ ไม่ต้องเลื่อนซ้ายขวา — ข้อความยาวตัดเป็น … เอาเมาส์ชี้แล้วขึ้นข้อความเต็ม
- แถบแท็บในหน้า (เช่น ครูประจำชั้น) บน PC ขึ้นบรรทัดใหม่แทนการเลื่อน · มือถือและแบบพิมพ์ไม่เปลี่ยน

### Patch 1.4.50 — 26 พฤศจิกายน 2569

- **ขนาด:** กลาง · **รีโป:** banpadeng-school-db + students-report ([#59](https://github.com/SATTASAI/students-report/pull/59))
- จับคู่นักเรียนจากไฟล์แบบหลายช่อง (ไม่จับจากเลขบัตร/ชื่อ/เลขประจำตัวช่องเดียว): อัตโนมัติเมื่อตรง ≥ 3 ช่อง ไม่มีช่องขัดกัน และมีเลขประจำตัว/เลขบัตร/ชื่อตรง
- ระบบเกรด นำเข้ารายชื่อ (Excel/DMC): แถวที่ไม่ตรงพอไม่ถูกนำเข้า เก็บรอผู้ดูแลระบบตรวจที่เมนู "ข้อมูลนักเรียนไม่ตรง" (เป็นคนเดิม/คนใหม่/ไม่นำเข้า)
- system: แจ้งเตือน superadmin ที่กระดิ่ง (ไม่แสดงชื่อนักเรียน) และจุดงานค้าง ลิงก์ไปหน้าตรวจของระบบเกรด · นำเข้าฐานการเรียนรู้แสดงช่องที่ตรง/ไม่ตรงก่อนเลือก

### Patch 1.4.49 — 26 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- ศูนย์นำเข้าข้อมูล: แบบฟอร์มใหม่ **ฐานการเรียนรู้นักเรียน** นำเข้าผลการจัดฐานจาก Excel เป็นข้อมูลรายปี (เช่น 2569) จับคู่ชื่อกับทะเบียนนักเรียน ชื่อไม่ตรงเสนอชื่อใกล้เคียงในห้องเดียวกันให้เลือกก่อนบันทึก
- ข้อมูลที่นำเข้าถูกล็อกไว้ไม่ให้จัดอัตโนมัติทับ และใช้เป็นประวัติกติกาห้ามซ้ำฐานเดิมจนจบ ป.6

### Patch 1.4.48 — 26 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- ฐานการเรียนรู้ (หน้าจัดฐาน + หน้าดูรายชื่อ) ใช้บนมือถือสะดวกขึ้น: ตารางสรุปฐานเป็นการ์ดแตะกางดูรายละเอียด, รายชื่อ/ตั้งค่าฐานเป็นการ์ดรายคน/รายฐาน, ปุ่มและช่องค้นหาเต็มความกว้าง, แท็บ 2×2
- หน้าจัดฐาน: รายชื่อแสดงทีละ 60 คน พร้อมปุ่ม "แสดงเพิ่ม"

### Patch 1.4.47 — 26 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- จัดฐานการเรียนรู้: นักเรียนห้ามซ้ำฐานเดิมจนจบ ป.6 — จัดอัตโนมัติทุกวิธีข้ามฐานที่เคยอยู่ จัดเองรายคนห้ามเด็ดขาด (ซ่อนฐานที่เคยอยู่ + แสดง "เคยอยู่: …")
- ลบวิธีจัด "ฐานเดิม" (ขัดกับกติกาใหม่) · ฐานที่คัดลอกข้ามปีจำฐานต้นทางไว้ (`lineage_id`) เปลี่ยนชื่อก็ยังนับเป็นฐานเดิม

### Patch 1.4.46 — 26 พฤศจิกายน 2569

- **ขนาด:** กลาง
- เมนูใหม่ **ระบบสนับสนุน → ฐานการเรียนรู้** (`/learning-base-list.html`): ครูและบุคลากรทุกคนดูรายชื่อนักเรียนแยกฐาน/แยกห้อง และค้นหาทั้งโรงเรียน
- พิมพ์ PDF และ Excel (.xlsx) ได้ทั้งหน้าดูรายชื่อและหน้าจัดฐาน: รายชื่อแยกฐาน, รายชื่อแยกห้อง, สรุปจำนวน (แยกชั้นและเพศ)
- API `GET /api/learning-bases` เปิดให้ครูทุกคนอ่าน (ยกเว้นผู้ชมภายนอก) แก้ไขยังเฉพาะฝ่ายบริหารทั่วไป + admin

### Patch 1.4.45 — 26 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- จัดฐานการเรียนรู้: ชื่อวิธีจัดสั้นลง (คละเท่ากัน / สุ่ม / ตามชั้น / ยกห้อง / ฐานเดิม) คำอธิบายย้ายไปไว้ที่ปุ่ม ! (ชี้หรือแตะเพื่อดู)

### Patch 1.4.44 — 26 พฤศจิกายน 2569

- **ขนาด:** กลาง
- เมนูใหม่ **ฝ่ายทั่วไป → จัดฐานการเรียนรู้** (`/learning-bases.html`): จัดนักเรียน ป.1–6 จากทะเบียนกลางเข้าฐานการเรียนรู้รายปีการศึกษา อัตโนมัติ 5 วิธี (คละชั้น/ห้อง/เพศ, สุ่มเท่ากัน, ชั้นเดียวกันฐานเดียวกัน, ทั้งห้องฐานเดียว, คงฐานปีก่อน) ดูตัวอย่างก่อนบันทึก และเปลี่ยนรายคนได้
- ชื่อฐานตั้งต้น 18 ฐานตามไฟล์ปี 2569 แก้ชื่อ จำนวนรับ และชั้นที่รับได้ · แก้ไขได้เฉพาะฝ่ายบริหารทั่วไป + admin
- ตารางใหม่ `learning_bases`, `learning_base_members` (เฉพาะ system ไม่แสดงบน grades) · เอกสาร `docs/learning-bases.md` · test `tests/learning-bases.test.mjs`

### Patch 1.4.43 — 26 พฤศจิกายน 2569

- **ขนาด:** เล็ก (bpdactivity — แจ้งเตือน)
- แจ้งเตือน School Notify ครั้งเดียวเมื่อสร้างอัลบั้มใหม่ เลิกแจ้งเตือนการอัปโหลดภาพ และไม่ส่งคิวอัปโหลดที่ค้างอยู่ (แก้ข้อความซ้ำหลายรอบหลังตั้ง `NOTIFY_API_KEY`) ([bpdactivity#11](https://github.com/SATTASAI/bpdactivity/pull/11))

### Patch 1.4.42 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- pop-up อัพเดทฟีเจอร์ใหม่ขึ้นทุกครั้งที่เปิดแอพ (ครั้งเดียวต่อรอบการใช้งาน จำด้วย sessionStorage ไม่ขึ้นซ้ำทุกหน้า) · ปุ่ม "รับทราบ" ปิดเฉพาะรอบนี้ · ปุ่มใหม่ "ไม่แสดงจนกว่าจะมีอัพเดทใหม่" ซ่อนข่าวชุดนี้ถาวรบนเครื่อง จะขึ้นอีกเมื่อมีข่าวใหม่

### Patch 1.4.41 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- pop-up อัพเดทฟีเจอร์ใหม่รวมข่าวที่ยังไม่ได้อ่านไว้ใน pop-up เดียว ครั้งละไม่เกิน 3 เรื่อง แต่ละเรื่องเป็นหัวข้อสั้น + 1 ประโยค (เลิกใช้รายการย่อยและข้อความหมายเหตุยาว) · ย่อข่าวระบบเบิกจ่ายให้สั้นลง (ยังพักไว้)
- บันทึกกติกาการเขียนข่าวใน `AGENTS.md` · test ตรวจความยาวหัวข้อ/ข้อความ

### Patch 1.4.40 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- พักข่าว "ระบบเบิกจ่ายงบประมาณโครงการ ใช้งานได้แล้ว (ช่วงทดลอง)" ใน pop-up อัพเดทฟีเจอร์ใหม่ไว้ก่อน (`paused: true`) · กลไก pop-up ยังทำงานตามเดิม ข่าวใหม่ที่ไม่ได้พักจะแสดงตามปกติ

### Patch 1.4.39 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- pop-up **อัพเดทฟีเจอร์ใหม่** (`public/js/whats-new.js`, โหลดผ่าน `api.js`): ขึ้นทุกหน้าหลังล็อกอินสำหรับบุคลากรทุกคน (ยกเว้นผู้ชมภายนอก) ครั้งเดียวต่อเครื่องจนกด "รับทราบ" (จำใน localStorage) · แจ้งข่าวอย่างเดียว ไม่มีปุ่มพาไปหน้าอื่น
- ข่าวล่าสุด: ระบบเบิกจ่ายงบประมาณโครงการใช้งานได้แล้ว (ช่วงทดลอง) · เพิ่มข่าวใหม่ได้ที่ต้นรายการ `UPDATES` · test `tests/whats-new.test.mjs`

### Patch 1.4.38 — 25 พฤศจิกายน 2569

- **ขนาด:** กลาง (หน้าใหม่)
- หน้า **ติดตามเอกสารเบิกจ่าย** (`/disbursement-tracking.html`, ระบบสนับสนุน → ขอเบิกจ่ายและจัดซื้อจัดจ้าง): แถบขั้นตอนของแต่ละคำขอ (ส่งคำขอ → 6 ขั้นลงนาม → เบิกจ่าย) แสดงผู้ลงนามและวันเวลา ขั้นที่รออยู่ ผู้ที่ต้องพิจารณา และรอมากี่วัน · กรองกำลังดำเนินการ/เสร็จสิ้น/ส่งกลับ-ไม่อนุมัติ และค้นหา
- สิทธิ์เห็น: ผอ., รอง ผอ. ทุกฝ่าย (ตามตั้งค่าผู้อนุมัติ) และผู้ดูแลระบบเห็นทุกคำขอ · ผู้ขอเห็นเฉพาะคำขอที่ตัวเองสร้างหรือโครงการที่รับผิดชอบ · API `GET /api/project-documents/tracking` · ผู้มีสิทธิ์ติดตามเปิดบันทึกข้อความได้

### Patch 1.4.37 — 25 พฤศจิกายน 2569

- **ขนาด:** กลาง (แก้บั๊ก)
- เวลาไทยทั้งระบบ: หน้าเว็บทุกหน้าที่ใช้ `api.js` แสดงวันเวลาเป็นเขตเวลา Asia/Bangkok เสมอ แม้เครื่องผู้ใช้ตั้งเขตเวลาอื่น (ค่าเริ่มต้นของ `toLocale*String` และ `Intl.DateTimeFormat`) · หน้า Passkey แสดงเวลาไทย
- "วันนี้" ฝั่งหน้าเว็บที่ยังใช้วันที่ UTC (ช่วง 00:00–07:00 ได้วันก่อนหน้า) เปลี่ยนเป็นวันที่ไทย: งบประมาณ, ศูนย์งาน (เกินกำหนด/วันเริ่ม), บุคลากร (ใบประกอบใกล้หมดอายุ), นิเทศ, ชื่อไฟล์ส่งออกนักเรียน/สำรองข้อมูล
- เอกสารพิมพ์ฝั่งเซิร์ฟเวอร์ (แบบขอใช้งบเดิม, เอกสารจัดซื้อจัดจ้าง): วันที่ลงนาม/อนุมัติ/ตรวจรับใช้วันที่ไทย (เดิมเป็นวันที่ UTC หรือขึ้น Invalid Date) ผ่าน `src/lib/thai-time.js` · test `tests/thai-time.test.mjs`

### Patch 1.4.36 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก
- บันทึกข้อความขออนุมัติใช้เงิน: โครงการฝ่ายบริหารงานงบประมาณและฝ่ายบริหารทั่วไป ช่อง "เจ้าหน้าที่การเงิน" ใช้ผู้รับผิดชอบฝ่ายการเงิน (ปัจจุบันนายนิธิ เรืองสุขอุดม) ฝ่ายอื่นใช้เจ้าหน้าที่การเงิน 1 ตามเดิม · ลงนามแล้วใช้ชื่อผู้ลงนามจริง

### Patch 1.4.35 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก (แก้บั๊ก)
- บันทึกข้อความขออนุมัติใช้เงิน: ช่อง "เจ้าหน้าที่การเงิน" ก่อนลงนามใช้ชื่อเจ้าหน้าที่การเงิน 1 → 2 ก่อนผู้รับผิดชอบฝ่ายการเงิน (เดิมขึ้นชื่อรอง ผอ.ฝ่ายงบประมาณ) หลังลงนามยังใช้ชื่อผู้ที่ลงนามจริง
- ข้อมูล: รอง ผอ.ผู้ดูแลฝ่ายปฐมวัยใน ตั้งค่าผู้อนุมัติ เปลี่ยนเป็นนางสาววริศรา นวมนิ่ม และย้ายขั้นของคำขอ #33 พร้อมแจ้งเตือน

### Patch 1.4.34 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก (แก้บั๊ก)
- คำขอเบิกจ่าย: เปลี่ยนหัวหน้าฝ่าย/รอง ผอ. ใน ตั้งค่าผู้อนุมัติ แล้ว ขั้นที่ยังไม่ลงนามของคำขอที่รออยู่ย้ายไปผู้อนุมัติคนใหม่ทันที (เดิมค้างที่คนเดิมตามวันที่ส่ง) ขั้นที่ถึงคิวแล้วแจ้งคนใหม่ทันที ไม่ย้ายให้ผู้ขอเอง ไม่แตะขั้นที่ลงนาม/ข้ามแล้ว
- แก้คำขอ #33 (ปฐมวัย) ที่ค้างหัวหน้าฝ่ายคนเดิม · test ใน `tests/project-signoffs.test.mjs`

### Patch 1.4.33 — 25 พฤศจิกายน 2569

- **ขนาด:** กลาง (ปรับการแจ้งเตือน)
- คำขอเบิกจ่ายโครงการ: ตอนส่งคำขอ แจ้งทุกคนในลำดับอนุมัติให้ทราบทันที (หัวหน้าฝ่าย รอง ผอ.ฝ่าย เจ้าหน้าที่การเงิน หัวหน้าฝ่ายงบประมาณ รอง ผอ.ฝ่ายงบประมาณ ผอ. และผู้รับผิดชอบร่วม) และแจ้งซ้ำเมื่อถึงคิวของแต่ละคนตามเดิมจนถึง ผอ.
- ผู้รับผิดชอบโครงการ (ผู้ยื่นและผู้รับผิดชอบร่วม) ได้รับแจ้งทุกขั้นที่ผ่าน เมื่อถูกส่งกลับ/ไม่อนุมัติ และเมื่อ ผอ. อนุมัติ
- แจ้งเพื่อทราบใหม่ส่งทางกระดิ่ง + Web Push เท่านั้น (audience `notice`/`notice_finance` ไม่ส่ง LINE) การแจ้งเมื่อถึงคิวยังส่งช่องทางเดิม · test ใน `tests/project-signoffs.test.mjs`

### Patch 1.4.32 — 25 พฤศจิกายน 2569

- **ขนาด:** กลาง (ฟีเจอร์ใหม่)
- นิเทศการสอน: ผู้นิเทศ (ผอ. รอง ผอ. กรรมการนิเทศ) อัปโหลดภาพการนิเทศเป็นหลักฐานได้ 2 ภาพต่อการนิเทศ เก็บใน Google Drive โฟลเดอร์ "ภาพการนิเทศ" ครูที่ถูกนิเทศเห็นภาพในผลการนิเทศ และภาพแสดงท้ายแบบนิเทศที่พิมพ์ (PDF/Word)
- ตาราง `supervision_visit_photos` (สร้างอัตโนมัติ) · API `/api/supervision/visit-photos/…` · ถอนการรับ/ยกเลิกนัดลบภาพใน Drive · test ใน `tests/supervision.test.mjs`

### Patch 1.4.31 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก (แก้บั๊ก)
- แก้ 12 หน้าแสดงผลไม่มีสไตล์ (เช่น นิเทศการสอน, ลงทะเบียนนิเทศ, ตารางสอน, ครูสอนแทน, ธนาคารโรงเรียน): แพทช์ไอคอนใหม่ (#243) ลบลิงก์ไอคอนทั้งบรรทัด ทำให้ `<title>`, stylesheet และสคริปต์หัวหน้าเว็บที่อยู่บรรทัดเดียวกันหายไปด้วย — คืนค่าทั้งหมดโดยเอาออกเฉพาะลิงก์ `icon.svg`
- เพิ่ม test `tests/html-heads.test.mjs` กันหัวหน้าเว็บหายอีก

### Patch 1.4.30 — 25 พฤศจิกายน 2569

- **ขนาด:** เล็ก (ระบบธนาคาร — เอกสาร)
- AGENTS.md ของ school-bank-appsscript อัปเดตสถานะเป็นใช้งานจริง คำสั่งตรวจ และขั้นตอน deploy ([school-bank-appsscript#21](https://github.com/SATTASAI/school-bank-appsscript/pull/21))

### Patch 1.4.29 — 25 พฤศจิกายน 2569

- **ขนาด:** กลาง (ไอคอนแอปทุกระบบ + ระบบธนาคาร)
- ไอคอนแอปชุดใหม่ (โลโก้โรงเรียน + ตัวย่อระบบ) ทั้ง 7 ระบบ: รายงานผลการเรียน ([students-report#58](https://github.com/SATTASAI/students-report/pull/58)), ศิลปหัตถกรรม ([handicraftandart#33](https://github.com/SATTASAI/handicraftandart/pull/33)), ฝ่ายปกครอง ([publicservice#36](https://github.com/SATTASAI/publicservice/pull/36)), SCHOOL SYSTEM ([banpadeng-school-db#243](https://github.com/SATTASAI/banpadeng-school-db/pull/243)), แจ้งเตือน ([school-notify#21](https://github.com/SATTASAI/school-notify/pull/21)), ภาพกิจกรรม ([bpdactivity#8](https://github.com/SATTASAI/bpdactivity/pull/8), [#9](https://github.com/SATTASAI/bpdactivity/pull/9)), ธนาคาร ([school-bank-appsscript#18](https://github.com/SATTASAI/school-bank-appsscript/pull/18), [#19](https://github.com/SATTASAI/school-bank-appsscript/pull/19))
- ระบบธนาคาร: รวมซอร์ส Worker ตัวที่ใช้งานจริงเข้า main ของ school-bank-appsscript ([#17](https://github.com/SATTASAI/school-bank-appsscript/pull/17)) และเขียน README ใหม่ (สถานะจริง, ขั้นตอน deploy ผ่าน branch `migration/cloudflare-ui-parity`) ([#20](https://github.com/SATTASAI/school-bank-appsscript/pull/20))

### Patch 1.4.28 — 24 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — ฟีเจอร์)
- หน้าภาพรวม: ค้นหาข้อพฤติกรรมแล้วหักคะแนนได้เลย — กดข้อ → เลือกนักเรียนทั้งโรงเรียน (ค้นชื่อ เลขประจำตัว หรือห้อง เลือกได้หลายคนต่างห้อง) → หน้าต่างตัดคะแนนเดิมล็อกข้อไว้ กติกาเดิมครบ ([publicservice#35](https://github.com/SATTASAI/publicservice/pull/35))

### Patch 1.4.27 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (สอนแทน)
- คำสั่งสอนแทน (PDF/Word): ส่วนท้ายตั้งแต่ "ทั้งนี้ ตั้งแต่วันที่…" ถึงลายเซ็นและตำแหน่ง ผอ. อยู่หน้าเดียวกันเสมอ ถ้าหน้าแรกไม่พอจะขึ้นหน้าใหม่ทั้งท่อน ไม่ให้ลายเซ็นแยกหน้า

### Patch 1.4.26 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (สอนแทน)
- คำสั่งสอนแทน (PDF/Word) แยกตารางตามครูที่ไม่อยู่ มีหัวข้อ "ครูที่ไม่อยู่ … จำนวน … คาบ" ตัดคอลัมน์ครูที่ไม่อยู่ออก ย้ายครูสอนแทนไว้คอลัมน์แรก และรวมคาบของครูสอนแทนคนเดียวกันเป็นกลุ่ม (ชื่อแสดงครั้งเดียวแบบผสานเซลล์) เรียงตามคาบแรก

### Patch 1.4.25 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — การใช้งาน)
- เลื่อนลงเพื่อปิดทุกหน้าต่าง: ลากจากส่วนหัวได้เสมอ และจากเนื้อหาเมื่อเลื่อนอยู่บนสุด (ยกเว้นกล่องรายการ/ช่องพิมพ์) · ล็อกทิศ · ดึงขึ้นมีแรงต้านแล้วเด้งกลับ · ฉากหลังจางตามนิ้ว · สั่นเบา ๆ ตอนถึงจุดปิด (Android) ([publicservice#34](https://github.com/SATTASAI/publicservice/pull/34))

### Patch 1.4.24 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — แก้บั๊ก)
- หน้าบันทึกความดี/ตัดคะแนน: ที่จับด้านบนกลับเป็นขีดเล็ก (เดิมเป็นแถบเทาใหญ่) · ยังไม่เลือกประเภทความดีไม่แสดงคะแนน 0 · ขอบล่างกล่องรายการจางเฉพาะเมื่อเลื่อนต่อได้ · ช่องวันที่ชิดซ้าย ([publicservice#33](https://github.com/SATTASAI/publicservice/pull/33))

### Patch 1.4.23 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — ฟีเจอร์)
- หน้าภาพรวม: เพิ่มหัวข้อ "วันนี้" แสดงรายการนักเรียนที่ถูกหักคะแนน ตักเตือน และเพิ่มคะแนนวันนี้ทั้งโรงเรียน รวมรายการเดียวมีป้ายสีบอกประเภท พร้อมเรื่อง เวลา ผู้บันทึก กดแล้วเปิดประวัตินักเรียน ([publicservice#32](https://github.com/SATTASAI/publicservice/pull/32))

### Patch 1.4.22 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — แจ้งเตือน)
- ตัดคะแนน/ตักเตือนนักเรียน → แจ้งเตือนมือถือผ่าน School Notify ทันที ถึงครูฝ่ายปกครองและครูประจำชั้นของห้อง (ไม่รวมผู้บันทึก บันทึกหลายคนรวมเป็นข้อความเดียว ยกเลิกไม่แจ้ง) ([publicservice#31](https://github.com/SATTASAI/publicservice/pull/31))

### Patch 1.4.21 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — หน้าตา)
- หน้าตัดคะแนน: พื้นที่ข้อพฤติกรรมเป็นกล่องสีธีมแยกจากส่วนอื่น ข้อที่เลือกเป็นสีเข้ม ขอบล่างจางบอกว่าเลื่อนต่อได้ ปัดเลื่อนในกล่องลื่นขึ้นไม่ลากหน้าต่างตาม ([publicservice#30](https://github.com/SATTASAI/publicservice/pull/30))

### Patch 1.4.20 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — หน้าตา)
- กดการ์ดนักเรียน/ห้องเรียนแล้วสีการ์ดเปลี่ยนขณะกด (สีอ่อนของธีมประจำวัน) รองรับ iPhone ([publicservice#29](https://github.com/SATTASAI/publicservice/pull/29))

### Patch 1.4.19 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — หน้าตา)
- ล็อกไม่ให้เลื่อนซ้าย–ขวาทุกหน้าและทุกหน้าต่าง (รวมหน้าตัดคะแนน) ปรับช่องวันที่/เวลา ข้อความยาว และคอลัมน์ให้พอดีจอมือถือ ([publicservice#28](https://github.com/SATTASAI/publicservice/pull/28))

### Patch 1.4.18 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — แก้บั๊ก)
- หน้าตัดคะแนน: เปิดแล้วไม่โฟกัสช่องค้นหาข้อพฤติกรรมอัตโนมัติ คีย์บอร์ดไม่เด้งขึ้นเอง ([publicservice#27](https://github.com/SATTASAI/publicservice/pull/27))

### Patch 1.4.17 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (publicservice — แก้บั๊ก)
- หน้าตัดคะแนน: แตะ/เลื่อนรายการข้อพฤติกรรมแล้ว sheet ปิดเองเด้งกลับหน้าแรก — เปลี่ยนให้ลากปิดได้เฉพาะที่จับด้านบน (ลากเกิน 10px) และปิดคีย์บอร์ดหลังเลือกข้อพฤติกรรม ([publicservice#26](https://github.com/SATTASAI/publicservice/pull/26))

### Patch 1.4.16 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (ใบลา)
- เหตุผลการลาและที่อยู่ที่ติดต่อได้ระหว่างลาห้ามใช้ตัวย่อ (ข้อความลงใบลาอัตโนมัติ): ตรวจทั้งหน้าเว็บและเซิร์ฟเวอร์ แสดงตัวย่อที่พบและปุ่มคำเต็มที่แนะนำ เช่น รพ./ร.พ. → โรงพยาบาล, สพป.พบ.2 → สำนักงานเขตพื้นที่การศึกษาประถมศึกษาเพชรบุรี เขต 2, ต.ค. → ตุลาคม (`public/js/thai-abbreviations.js`)
- บันทึกย้อนหลังงานที่ยังไม่ได้ลงเลขแพทช์: ลาเกินเกณฑ์ได้พร้อมป๊อบอัพยืนยัน แจ้งเตือนหัวหน้าฝ่ายบุคลากร/รอง ผอ./ผอ. และทำเครื่องหมายลาเกินเกณฑ์ในทะเบียน สถิติ และใบลา ([#225](https://github.com/SATTASAI/banpadeng-school-db/pull/225), [#226](https://github.com/SATTASAI/banpadeng-school-db/pull/226)); กันกดบันทึกการเจอเงินซ้ำ ([#224](https://github.com/SATTASAI/banpadeng-school-db/pull/224))

### Patch 1.4.15 — 23 พฤศจิกายน 2569

- **ขนาด:** เล็ก (เครื่องมือพัฒนา)
- เพิ่ม Codex subagents ใน `.codex/agents/` สำหรับตรวจโค้ด รันเทสต์ และตรวจผลกระทบต่อ D1, SSO และบริการที่เชื่อมกับ system พร้อมตัวอย่างคำสั่งใน `AGENTS.md`
- Commit [ba1ac87](https://github.com/SATTASAI/banpadeng-school-db/commit/ba1ac872b06c3a5120302227f111d2a61d4f7bb7)

### Patch 1.4.14 — 22 พฤศจิกายน 2569

- **ขนาด:** เล็ก (การใช้งาน)
- ปัดจากขอบซ้ายไปขวาเพื่อเปิดเมนูมือถือ และปัดซ้ายเพื่อปิด เมนูเลื่อนตามนิ้วแบบเรียลไทม์ ปล่อยแล้วเปิด/ปิดตามระยะและความเร็วการปัด ใช้ได้ทั้งหน้าหลักและหน้าที่เปิดในพื้นที่ทำงาน (`public/js/drawer-swipe.js`)
- เมนูเลื่อนเข้า/ออกด้วยเส้นโค้งแบบ iOS และฉากหลังค่อยๆ จางเข้า/ออก

### Patch 1.4.13 — 22 พฤศจิกายน 2569

- **ขนาด:** เล็ก (การใช้งาน)
- ดึงลงเพื่อรีเฟรชบนจอสัมผัสทุกหน้า (`public/js/pull-refresh.js` โหลดผ่าน `api.js` และหน้าที่ไม่มี api.js): เริ่มเมื่อเลื่อนอยู่บนสุด ดึงเกินเกณฑ์แล้วปล่อยเพื่อโหลดหน้านั้นใหม่ หน้าที่เปิดในพื้นที่ทำงานรีเฟรชเฉพาะหน้านั้น ไม่ทำงานในช่องพิมพ์ หน้าต่างป๊อปอัป เมนู หรือแชทบนมือถือ

### Patch 1.4.12 — 22 พฤศจิกายน 2569

- **ขนาด:** เล็ก (หน้าตา)
- แดชบอร์ดแท็บภาพรวมจัดใหม่ให้อ่านง่าย: "สิ่งที่ต้องทำ" อยู่บนสุดแสดงเฉพาะรายการค้าง กดแล้วไปหน้านั้น · การ์ดการมาเรียน/งบ/บุคลากรถัดมา · ปฏิทินปฏิบัติงานและทะเบียนย้ายเข้า–ย้ายออกพับเก็บได้ · ตัวเลขสรุปกระชับขึ้นและเลื่อนแนวนอนบนมือถือ

### Patch 1.4.11 — 22 พฤศจิกายน 2569

- **ขนาด:** กลาง (ฟีเจอร์ใหม่)
- เพิ่มเมนู "ข้อเสนอแนะ (ไม่ระบุชื่อ)" ในเมนูซ้าย หมวดระบบสนับสนุน: ทุกบัญชีส่งข้อความได้ แอดมินเท่านั้นที่อ่านได้ และได้รับแจ้งเตือนในกระดิ่งเมื่อมีรายการใหม่
- ไม่เก็บผู้ส่ง (ไม่มี user id/IP) เวลาปัดเป็นรายชั่วโมง กันสแปมวันละ 5 ครั้งด้วยโควตาแบบ HMAC ที่ย้อนกลับเป็นตัวบุคคลไม่ได้
- ตารางใหม่ `anonymous_feedback`, `anonymous_feedback_quota` (สร้างอัตโนมัติ) · API `/api/feedback` · test `tests/feedback.test.mjs`

### Patch 1.4.10 — 22 พฤศจิกายน 2569

- **ขนาด:** เล็ก (หน้าตา/การใช้งาน)
- **รีโปที่แก้ไข:** ระบบโรงเรียน (PR นี้), [School Notify #20](https://github.com/SATTASAI/school-notify/pull/20)
- School Notify ดึงลงเพื่อรีเฟรชทุกหน้า: หน้าแอดมินโหลดข้อมูลใหม่ กล่องข้อความแอดมิน/ผู้ใช้โหลดรายชื่อห้องและข้อความใหม่ หน้า setup โหลดหน้าใหม่ ไม่ทำงานขณะคีย์บอร์ดเปิดหรือมีหน้าต่างซ้อน

### Patch 1.4.9 — 22 พฤศจิกายน 2569

- **ขนาด:** กลาง (หน้าตา/การใช้งาน, บันทึกย้อนหลัง)
- **รีโปที่แก้ไข:** [School Notify #12](https://github.com/SATTASAI/school-notify/pull/12), [#13](https://github.com/SATTASAI/school-notify/pull/13), [#14](https://github.com/SATTASAI/school-notify/pull/14), [#15](https://github.com/SATTASAI/school-notify/pull/15) (20 พ.ย.) และ [#19](https://github.com/SATTASAI/school-notify/pull/19) (22 พ.ย.)
- บันทึกย้อนหลังชุดที่ merge โดยยังไม่ได้ออกเลขแพทช์: แก้ฟอร์มสร้างแจ้งเตือนเหลื่อมเมื่อคีย์บอร์ดเปิด, ปรับ UX มือถือ (ตัวกรองแบบชิป, ข้อความยาวย่อ/ขยาย, ปุ่มสร้างลอย, ปัดสลับแท็บ), ซ่อนปุ่มสร้างลอยในหน้าล็อกอิน/จอคอม, ธีมพรีเมียมแบบ iOS พร้อมโหมดมืดตามเครื่อง
- หน้าภาพรวมแอดมินเป็นแถบตัวเลขสรุป + ส่วน "ต้องดูแล" + รายการล่าสุดแบบกระชับ; หน้าประวัติจัดกลุ่มตามวัน (เวลาไทย) แถวกระชับพร้อมแถบส่งถึง/อ่านแล้ว แตะทั้งแถวเพื่อดูรายละเอียด

### Patch 1.4.8 — 22 พฤศจิกายน 2569

- **ขนาด:** เล็ก (แก้บั๊ก)
- **รีโปที่แก้ไข:** ระบบโรงเรียน (PR นี้), [School Notify #18](https://github.com/SATTASAI/school-notify/pull/18)
- ห้องข้อความมือถือยังหายเมื่อแตะพิมพ์: ห้องข้อความแจ้งระบบเมื่อแตะ/ออกจากช่องพิมพ์ ระบบจัดแผงแชทใหม่ระหว่างคีย์บอร์ดเลื่อน กันความสูงยุบเหลือ 0 และซ่อนหน้าหลักด้านหลังขณะพิมพ์

### Patch 1.4.7 — 22 พฤศจิกายน 2569

- **ขนาด:** เล็ก (แก้บั๊ก)
- แก้ห้องข้อความบนมือถือหายเมื่อแตะช่องพิมพ์: ขณะคีย์บอร์ดเปิด ซ่อนแถบล่าง และให้ห้องข้อความเต็มพื้นที่เหนือคีย์บอร์ด

### Patch 1.4.6 — 22 พฤศจิกายน 2569

- **ขนาด:** เล็ก (หน้าตา)
- **รีโปที่แก้ไข:** [School Notify #17](https://github.com/SATTASAI/school-notify/pull/17)
- ห้องข้อความโรงเรียนปรับเป็นสไตล์ iOS Messages: header กลางจอ, ฟองข้อความจัดกลุ่มพร้อมเวลาเฉพาะท้ายกลุ่ม, ปุ่มในข้อความเป็นแถว action list, ตัวคั่นวันที่แบบ "วันนี้ 07:07" และช่องพิมพ์แคปซูลบาง

### Patch 1.4.5 — 22 พฤศจิกายน 2569

- **ขนาด:** เล็ก (เอกสาร)
- **รีโปที่แก้ไข:** [ระบบโรงเรียน #227](https://github.com/SATTASAI/banpadeng-school-db/pull/227), [students-report #56](https://github.com/SATTASAI/students-report/pull/56), [publicservice #25](https://github.com/SATTASAI/publicservice/pull/25), [bpdactivity #7](https://github.com/SATTASAI/bpdactivity/pull/7), [teaching-media #8](https://github.com/SATTASAI/teaching-media/pull/8), [evaluatesystem #7](https://github.com/SATTASAI/evaluatesystem/pull/7), [school-cooperative #15](https://github.com/SATTASAI/school-cooperative/pull/15), [School Notify #16](https://github.com/SATTASAI/school-notify/pull/16), [school-announcement #11](https://github.com/SATTASAI/school-announcement/pull/11), [bpd_timetable #6](https://github.com/SATTASAI/bpd_timetable/pull/6), [school-bank-appsscript #15](https://github.com/SATTASAI/school-bank-appsscript/pull/15)
- เพิ่ม `AGENTS.md` มาตรฐานในทุกรีโประบบโรงเรียน: คำสั่ง test/dev, โครงสร้างไฟล์, ตารางที่เขียนได้ในฐานกลาง, business rules, ความปลอดภัย/secrets, จุดห้ามแตะ, ระบบที่เชื่อมกัน, deploy, กติกาแพทช์กลาง และ checklist ก่อน merge
- ชุดเดียวกันเพิ่มในรีโปที่ไม่เชื่อมระบบนี้ (บันทึกอ้างอิง ไม่นับในขอบเขต): [banpadeng-school-banksaving #4](https://github.com/SATTASAI/banpadeng-school-banksaving/pull/4), [watbot-db #21](https://github.com/watbot0022-lang/watbot-db/pull/21), [bpd-document-converter #1](https://github.com/SATTASAI/bpd-document-converter/pull/1), [banpadeng-school-public #1](https://github.com/SATTASAI/banpadeng-school-public/pull/1)

### Patch 1.4.4 — 18 พฤศจิกายน 2569

- **ขนาด:** เล็ก (แก้บั๊กศูนย์นำเข้าข้อมูล)
- เติม comma หลัง template `support` เพื่อให้ JavaScript ทั้งบล็อก parse ผ่าน และเริ่มหน้าศูนย์นำเข้าข้อมูลได้
- แยก URL เมนูย่อยบันทึกความดีเป็น `?tab=good` เพื่อไม่ซ้ำปลายทางเมนูหลัก
- ตรึงวันออกใบสั่งใน procurement fixture ให้สัมพันธ์กับวันส่งมอบที่กำหนดไว้ เพื่อให้การทดสอบไม่ขึ้นกับวันที่รัน
- เพิ่ม regression test ที่ compile inline scripts ของ `public/import-center.html` โดยไม่เรียก API หรือเปลี่ยนข้อมูล

### Patch 1.4.3 — 10 พฤศจิกายน 2569

- **ขนาด:** กลาง (แจ้งเตือนอัลบั้มกิจกรรมใหม่)
- **รีโปที่แก้ไข:** [bpdactivity #5](https://github.com/SATTASAI/bpdactivity/pull/5), [School Notify #10](https://github.com/SATTASAI/school-notify/pull/10) และ [ระบบโรงเรียน #182](https://github.com/SATTASAI/banpadeng-school-db/pull/182)
- อัลบั้มที่สร้างผ่านเว็บแจ้งไปยังบัญชีครูที่มีสิทธิ์ดู พร้อมลิงก์เปิดอัลบั้มและหน้าเว็บภาพกิจกรรม อัลบั้มส่วนตัวแจ้งเฉพาะเจ้าของที่เป็นครู
- การแตะแบนเนอร์เปิดตรงอัลบั้มทั้งจาก School Notify และจากเว็บแอประบบโรงเรียน ระบบเก็บคิวไว้ลองส่งใหม่เมื่อขัดข้อง

### Patch 1.4.2 — 10 พฤศจิกายน 2569

- **ขนาด:** กลาง (เชื่อมแจ้งเตือนกับคำขอลาและหน้าพิจารณา)
- **รีโปที่แก้ไข:** [ระบบโรงเรียน #180](https://github.com/SATTASAI/banpadeng-school-db/pull/180) และ [School Notify #9](https://github.com/SATTASAI/school-notify/pull/9)
- แจ้งเตือนใบลาเปิดตรงคำขอของผู้ยื่น หรือเปิดหน้าพิจารณาใบที่แจ้งสำหรับผู้รับผิดชอบ พร้อมคงเลขคำขอและหน้าเดิมหลังเข้าสู่ระบบ
- แจ้งเตือนหลายเรื่องเปิดรายการที่มีลิงก์แยกแต่ละงาน ประวัติใบลาที่ใช้ลิงก์ชั่วคราวเปิดผ่านกล่องแจ้งเตือนของระบบได้
- ใช้สิทธิ์การดู รับทราบ และอนุมัติเดิมของระบบใบลา

### Patch 1.3.5 — 9 พฤศจิกายน 2569

- **ขนาด:** กลาง (เพิ่มการเผยแพร่ภาพกิจกรรมไป Facebook แบบเลือกภาพ)
- **รีโปที่แก้ไข:** `SATTASAI/bpdactivity` และบันทึกแพทช์ใน `SATTASAI/banpadeng-school-db`
- เพิ่มสวิตช์ Facebook รายชุดอัปโหลด ค่าเริ่มต้นปิด พร้อมช่องติ๊กภาพ ตัวนับ เลือกทั้งหมด/ล้างที่เลือก และคำบรรยาย
- หลังอัปโหลดครบ ส่งเฉพาะภาพที่เลือกขึ้นเพจจริง แบ่งโพสต์ละ 10 ภาพและแจ้งจำนวนโพสต์ก่อนยืนยัน
- ตรวจสิทธิ์เจ้าของ/ผู้ดูแลและอัลบั้มสาธารณะซ้ำ เก็บคิวและล็อกใน D1 พร้อมสถานะและลิงก์โพสต์
- ไม่ส่งโพสต์ซ้ำอัตโนมัติเมื่อผลไม่แน่ชัด และไม่เผย Page token ให้เบราว์เซอร์
- ต้องตั้ง `FACEBOOK_PAGE_ID` และ secret `FACEBOOK_PAGE_ACCESS_TOKEN` ก่อนใช้จริง ไม่มีการส่งภาพย้อนหลังเมื่อเชื่อมต่อ
- ทดสอบ Facebook/Drive จำลอง รวม API และการเลือกภาพ ไม่ได้เผยแพร่โพสต์จริงจากชุดทดสอบ

### Patch 1.3.4 — 9 พฤศจิกายน 2569

- **ขนาด:** กลาง (แก้การโหลดข้อมูลและการกลับเข้าเว็บแอปบนมือถือ)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`
- จำกัดเวลาคำขออ่าน 15 วินาทีและลองใหม่ได้หนึ่งครั้งเมื่อเครือข่ายขัดข้อง; การบันทึกไม่ส่งซ้ำอัตโนมัติ
- ยกเลิกคำขออ่านที่ค้างเมื่อกลับจากเบื้องหลัง พร้อมคืนสถานะกำลังโหลดและเชื่อมต่อใหม่ โดยไม่ยกเลิกการบันทึกที่กำลังทำงาน
- เข้าแดชบอร์ดโดยตรงจากหน้าเริ่มต้น ตรวจบัญชีครั้งเดียว และไม่รอสิทธิ์งานย้ายก่อนแสดงหน้า
- แสดงข้อมูลหลักก่อนสถิติสอนแทน/การมาเรียน/ย้าย แยกโหลดสถิติ และรวมคำสั่งอ่านหลัก 11 จุดเป็น D1 batch
- ตรวจ revision/แจ้งเตือนทุก 30 วินาที และคำขอยอดโครงการทุก 60 วินาที พร้อมรีเฟรชตามเหตุการณ์บันทึกและกลับเข้าแอป
- ทดสอบ timeout รวมการอ่าน response body, การยกเลิก/กลับเข้าแอป, ไม่บันทึกซ้ำ, การโหลดข้อมูลแยกส่วน และสิทธิ์เมนู

### Patch 1.3.3 — 9 พฤศจิกายน 2569

- **ขนาด:** เล็ก (ปรับรูปแบบปุ่มหน้าจัดสอนแทน)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`
- ปรับการ์ดเลือกประเภทและปุ่มกลับเป็นพื้นขาวไล่เฉดอ่อน ขอบบาง เงานุ่ม และไฮไลต์ด้านบนให้ดูนูน
- ใช้สีน้ำเงิน/ส้ม/ม่วงเป็นแถบเล็ก ลูกศร และพื้นไอคอน พร้อมยุบตัวเมื่อกดและ focus สำหรับคีย์บอร์ด
- รองรับ reduced motion และคงตารางมือถือเดิม

### Patch 1.3.2 — 9 พฤศจิกายน 2569

- **ขนาด:** เล็ก (สี ปุ่มนำทาง และตารางมือถือหน้าจัดสอนแทน)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`
- แยกสีจากใบลาเป็นน้ำเงิน ไม่มีใบลาเป็นส้ม และกรณีพิเศษเป็นม่วง โดยใช้สีต่อเนื่องที่การ์ดประเภท หัวหน้าฟอร์ม และการ์ดกลับ
- เปลี่ยนลิงก์กลับเป็นการ์ดพื้นสีเข้มพร้อมลูกศรและข้อความชัดเจน เต็มความกว้างบนมือถือ รองรับ focus ของคีย์บอร์ดและ reduced motion
- คงชื่อประเภทเพื่อให้แยกได้โดยไม่ต้องอาศัยสีอย่างเดียว
- มือถือแสดงทุกตารางในหน้านี้เป็นการ์ดรายการพร้อมป้ายชื่อช่อง ทั้งคำสั่งประจำวันและจัดหลายคนพร้อมกัน ช่องเลือกครูและข้อความยาวอยู่ในความกว้างหน้าจอ ส่วนคอมพิวเตอร์และเอกสารพิมพ์คงเป็นตาราง

### Patch 1.3.1 — 9 พฤศจิกายน 2569

- **ขนาด:** กลาง (จัดหมวดผู้อนุมัติ/ผู้รับผิดชอบและสิทธิ์โครงการ พร้อมแจ้งส่งต่องาน)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`
- แยกหน้าตั้งค่าเป็น 3 หมวดหุบ–ขยาย ใช้ทะเบียนโครงการจริงทุกฝ่ายทุกปี เลือกบัญชีผู้รับผิดชอบหลายคนและแก้ไข/ลบโดยแอดมินหรือผู้บริหาร
- ครูเห็นเฉพาะโครงการตนเองในฝ่าย ภาพรวม ค้นหา งบประมาณ และไฟล์ โดยแยกสิทธิ์คิวเอกสารของผู้ตรวจ/การเงิน/พัสดุออกจากทะเบียน
- ตรวจบัญชีและบันทึกเปลี่ยนผู้รับผิดชอบแบบ atomic พร้อม audit; รักษาแบบร่าง ป้องกันเปลี่ยนปีหลังมีเอกสาร และกันลบโครงการมีภาระผูกพัน/ประวัติพัสดุ
- ส่งต่อจากการเงินถึงพัสดุพร้อมลิงก์งาน เพิ่มแจ้งผู้ตรวจปัจจุบันเมื่อแนบหลักฐานสำเร็จ ป้องกัน event/audit/แจ้งเตือนซ้ำของคำสั่งพัสดุที่ชนกัน
- แบ่งอ่านรายการหลายปีเพื่อไม่เกิน parameter limit ของ D1; ตรวจ 120 โครงการเพิ่มเติมแล้ว
- npm test ผ่าน 448/449; เหลือข้อผิดพลาดเดิมเมนูบันทึกความดีซ้ำใน navigation-catalog; DOM ตั้งค่าและ Wrangler dry-run ผ่าน; Chromium ติดข้อจำกัด socket จึงยังไม่ยืนยันภาพ/Push บนอุปกรณ์จริง
- รายงานบั๊กและลำดับส่งต่องาน: [docs/project-settings-review.md](docs/project-settings-review.md)

### Patch 1.3 — 9 พฤศจิกายน 2569

- **ขนาด:** ใหญ่ (เพิ่มกระบวนการจัดสอนแทนกรณีพิเศษและอนุบาลไม่มีตารางสอน)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`
- หน้าจัดสอนแทนเป็น 3 การ์ด: จากใบลา / ไม่มีใบลา / กรณีพิเศษ แต่ละการ์ดเข้าสู่แบบฟอร์มร่วมตามประเภท และยังใช้คำสั่ง Word/PDF/พิมพ์แบบเดิม
- กรณีพิเศษระบุเรื่อง รายชื่อผู้ไม่ว่าง เลือกหลายคาบติดกันและมอบหมายครูคนเดียวได้ เตือนคาบชน/ใบลา/ไม่ว่าง พร้อมให้ยืนยันก่อนบันทึก ข้อมูลไม่ผูกใบลา
- ครูอนุบาลที่ไม่มีตารางสอนใช้ได้ทั้ง 3 หมวด ผู้จัดระบุ อ.1–อ.3 ห้อง และคาบ 1–6 ตามเวลาเรียนที่ตั้งไว้ คาบเป็นของวันที่เลือก ไม่เปลี่ยนตารางเผยแพร่
- ใช้ตารางสอนแทนเดิมเพื่อรักษาสถิติ การแจ้งเตือน การเปลี่ยนครู/ยกเลิก และส่งออกคำสั่งร่วมกัน เก็บเรื่องกรณีพิเศษแยกจากเหตุในใบลา
- ย้าย schema ภายใน transaction โดยรักษา ID ข้อมูลเดิมและลำดับ ID สำหรับการแจ้งเตือน หมวดปกติยังห้ามคาบชน หมวดพิเศษยอมให้ผู้จัดยืนยันคาบชน
- การทดสอบเฉพาะงาน 22 รายการ รวมการย้ายข้อมูล และการทดสอบขั้นตอนฟอร์มผ่าน DOM ผ่าน; ชุดรวมมีข้อผิดพลาดเดิมเรื่อง URL เมนูซ้ำใน navigation-catalog ซึ่งไม่ได้แก้ในชุดนี้
- การตรวจภาพผ่าน Chromium ในสภาพแวดล้อมนี้ติดข้อจำกัด socket (Operation not permitted) จึงยังไม่ได้ยืนยันภาพบนเบราว์เซอร์จริง

### Patch 1.2.5 — 8 พฤศจิกายน 2569

- **ขนาด:** เล็ก (แก้ UI และปุ่มงานที่ตกหล่นในห้องข้อความ System)
- **รีโปที่แก้ไข:** `SATTASAI/school-notify`, `SATTASAI/banpadeng-school-db`
- ใช้ `room-ui.css` ไฟล์เดียวท้าย CSS ทั้งห้องแอดมินและผู้ใช้ ให้การ์ด ฟอนต์ ปุ่มลิงก์ ช่องพิมพ์ และ feedback ใช้รูปแบบเดียวกัน พร้อมเคลื่อนไหวเฉพาะข้อความใหม่และรองรับ reduced motion
- แสดง actions และ URL ของประกาศในห้องผู้ใช้/iframe ด้วย กรอง URL ที่ไม่ปลอดภัยและตัดลิงก์ซ้ำ โดยผลการส่งรายเครื่องยังเฉพาะแอดมินและกรณีใบประกอบคงลิงก์ คุรุสภา เดียว
- อนุญาตการเปิดแท็บจากลิงก์งานที่ผู้ใช้แตะใน iframe โดยไม่ให้เปลี่ยนหน้าระบบหลัก; คง bottom bar และจัดฝั่งข้อความตามผู้ส่งจริง
- ตรวจการเปลี่ยน title/URL/actions ของข้อความเดิมขณะ polling ด้วย เพื่อไม่ให้ปุ่มเดิมค้าง
- Notify npm test และ Wrangler dry-run ผ่าน; System mobile sheet/bridge/unread proxy ผ่าน การตรวจภาพในเบราว์เซอร์ยังติดนโยบายเปิดไฟล์ทดสอบ จึงไม่อ้างว่าตรงกันทุกพิกเซลหรือผ่าน iPhone จริง

### Patch 1.2.4 — 8 พฤศจิกายน 2569

- **ขนาด:** เล็ก (ห้องข้อความร่วม Notify / System และการรับ UI ล่าสุด)
- **รีโปที่แก้ไข:** `SATTASAI/school-notify`; `banpadeng-school-db` บันทึกแนวทางและแพทช์กลาง
- ปรับฟอนต์ระบบ ขนาดข้อความ ปุ่มสัมผัส สีข้อความ และ feedback/หน้าตั้งค่าของห้องข้อความผู้ใช้ร่วมกันทั้ง Notify และแผงใน System โดยคง bottom bar ของ System
- ใช้ release ID ของ Cloudflare ตรวจ UI ใหม่ทุก 60 วินาทีและเมื่อกลับมาใช้งาน พร้อมป้องกัน HTML/CSS/JS ค้างแคช รอจนไม่มีร่าง/การส่ง/หน้าตั้งค่าและอ่านถึงท้ายห้องจึงรีโหลด
- ระบุแหล่ง UI เดียวใน README เพื่อไม่ให้คัดลอกหน้าข้อความแยกเวอร์ชัน การปรับหน้าแอดมินยังแยกจากหน้าผู้ใช้ตามหน้าที่
- ตรวจ Notify ครบทุกชุดและ Wrangler dry-run ผ่าน; System mobile panel/bridge/unread proxy ผ่าน การตรวจภาพด้วย Chromium และ Wrangler local ถูกจำกัดด้วย sandbox socket จึงยังไม่ยืนยันภาพบนอุปกรณ์จริง

### Patch 1.2.3 — 8 พฤศจิกายน 2569

- **ขนาด:** เล็ก (ปรับความลื่นและหน้าตาแอดมิน Notify)
- **รีโปที่แก้ไข:** `SATTASAI/school-notify`; `banpadeng-school-db` บันทึกแพทช์กลาง
- ปรับฟอนต์ระบบและขนาดตัวอักษร ใช้ SVG ชุดเดียว เพิ่ม feedback ตอนแตะ ตัวชี้ bottom bar เคลื่อนตามแท็บ และ animation สั้นเมื่อเปลี่ยนหน้า/เปิดรายละเอียด พร้อม reduced motion
- จำตำแหน่งเลื่อนแยกแท็บ คงแบบร่าง ลดการโหลดประวัติซ้ำและการวาดห้องแชทเดิมขณะ polling ไม่เล่น animation ข้อความเก่าซ้ำ และรวม keyboard viewport updates ผ่าน animation frame
- เพิ่ม cross-document View Transitions เฉพาะเบราว์เซอร์รองรับ พร้อม fallback เดิม และปรับมือถือเป็นพื้นที่เลื่อนภายใน console
- Notify npm test ผ่านทุกชุด รวม animation cancellation/dialog lifecycle, reduced motion, scroll/draft retention, stable room DOM และ viewport coalescing; Wrangler dry-run ผ่าน ยังไม่ได้วัด FPS/ทดสอบ movement บน iPhone จริง
- Notify: [PR #6](https://github.com/SATTASAI/school-notify/pull/6) · System: [PR #173](https://github.com/SATTASAI/banpadeng-school-db/pull/173)

### Patch 1.2.2 — 8 พฤศจิกายน 2569

- **ขนาด:** เล็ก (ปรับ UX/UI แอดมิน Notify ตามอุปกรณ์)
- **รีโปที่แก้ไข:** `SATTASAI/school-notify`; `banpadeng-school-db` บันทึกแพทช์กลาง
- มือถือย้ายเมนูหลักเป็น bottom bar 5 เมนูร่วมกันทั้งหน้าจัดการและกล่องแชท พร้อมเมนูปัจจุบันและจำนวนห้องที่ยังไม่อ่าน รองรับ safe area และปรับพื้นที่ตาม visual viewport ขณะคีย์บอร์ดเปิด
- ปรับฟอร์ม ปุ่ม การ์ดประวัติ ผู้รับ และหน้ารายละเอียดให้เหมาะกับมือถือ โดยสลับแท็บใน console แล้วคงแบบร่าง; แตะข้อความซ้ำเพื่อกลับไปรายชื่อห้อง
- PC คง sidebar และจัดความกว้างพื้นที่ทำงาน/รายการห้อง/ข้อความตามจอ เปิดแท็บตรงด้วย `/admin?view=...` ได้
- ทดสอบ Notify ครบทุกชุดและ Wrangler dry-run ผ่าน รวม navigation state, deep link, draft retention, logout และแชท; ยังไม่ได้ทดสอบภาพและคีย์บอร์ดบน iPhone จริง
- Notify: [PR #5](https://github.com/SATTASAI/school-notify/pull/5) · System: [PR #172](https://github.com/SATTASAI/banpadeng-school-db/pull/172)

### Patch 1.2.1 — 8 พฤศจิกายน 2569

- **ขนาด:** กลาง (ปรับขั้นตอนแอดมิน Notify และการเริ่มรับแจ้งเตือน)
- **รีโปที่แก้ไข:** `SATTASAI/school-notify`, `SATTASAI/banpadeng-school-db`
- ปรับหน้าศูนย์แอดมิน Notify: ภาพรวมอุปกรณ์/งานรอ/แชทที่ยังไม่อ่าน สร้างข้อความพร้อมตัวอย่างและยืนยันก่อนส่ง ตั้งเวลาประเทศไทย ประวัติค้นหา/กรอง/แบ่งหน้า รายละเอียดผลส่งรายเครื่อง/HTTP status และเลือกผู้รับจากอุปกรณ์
- กล่องข้อความแอดมินเพิ่มตัวกรองยังไม่อ่าน/บทบาท ค้นหาในข้อความที่โหลดแล้ว ข้อมูลบัญชีและจุดอ่าน ลิงก์ผลการส่ง และป้องกันส่งก่อนเลือกห้อง
- ผู้เชื่อม Notify ใหม่ได้รับเฉพาะข้อความต้อนรับรายอุปกรณ์ ไม่ส่งคิวหรือข้อความค้างย้อนหลัง รวมใบประกอบวิชาชีพและแจ้งย้ายเดิม และไม่เพิ่มอุปกรณ์ใหม่เข้าไปในคิวข้อความเก่า
- รักษา Passkey/รหัสผ่านเดิม ไม่คืน endpoint หรือคีย์ Push ในรายงาน; ผลส่งสำเร็จหมายถึงบริการ Push รับ ไม่ใช่เปิดอ่าน
- ตรวจ Notify ด้วย npm test/SQLite/DOM และ Wrangler dry-run ผ่าน; System targeted tests 15/15 ผ่าน ชุดรวม 435/437 ผ่าน ติดข้อผิดพลาดเดิม navigation-catalog และ personnel-center; ยังไม่ทดสอบบน iPhone จริงและไม่ส่งข้อความทดสอบถึงผู้ใช้จริง
- Notify: [PR #4](https://github.com/SATTASAI/school-notify/pull/4) · System: [PR #171](https://github.com/SATTASAI/banpadeng-school-db/pull/171)

### Patch 1.2 — 8 พฤศจิกายน 2569

- **ขนาด:** ใหญ่ (เพิ่ม Passkey สำหรับบัญชีโรงเรียนและระบบแยกที่เกี่ยวข้อง)
- **รีโปที่แก้ไข:** `banpadeng-school-db`, `students-report`, `teaching-media`, `bpdactivity`, `publicservice`, `school-notify`, `banpadeng-school-banksaving` ของ SATTASAI
- เพิ่ม Face ID / ลายนิ้วมือ / PIN ผ่าน WebAuthn และหน้าจัดการ Passkey โดยคงทางเข้ารหัสผ่านเดิมและสิทธิ์ทุกระบบ
- บัญชีโรงเรียนลงทะเบียนครั้งเดียวแล้วใช้ร่วมกันในห้าเว็บ; ประเมินและทะเบียนย้ายใช้ผ่านทางเข้า system เดิม ส่วนแอดมิน Notify และธนาคารลงทะเบียนตามบัญชีแยก
- Notify ออก opaque session อายุ 12 ชั่วโมงเมื่อเข้าโดย Passkey ใช้กับ inbox ได้และเพิกถอนตอน logout; เปลี่ยน ADMIN_PASSWORD จะยกเลิก Passkey/session เดิม โดย API_KEY integration ยังใช้ได้ตามเดิม
- ตรวจลายเซ็นด้วย SimpleWebAuthn, challenge ใช้ครั้งเดียว/อายุ 5 นาที/ผูกเบราว์เซอร์และ exact origin, บังคับ user verification, ป้องกัน replay และตรวจสถานะบัญชีบนเซิร์ฟเวอร์
- ทดสอบ WebAuthn และ adapter system/Notify/bank รวม browser client ผ่าน; build dry-run ผ่าน 7 รีโป ชุดทดสอบเดิมของสื่อ/ภาพกิจกรรม/Notify ผ่าน ส่วนชุด system และ grades มีข้อผิดพลาดเดิมอย่างละ 2 รายการที่ตรวจซ้ำบนฐานก่อนแก้แล้ว
- ยังต้องตรวจ Face ID บน iPhone จริงหลัง deploy; ไม่มีการแก้บัญชีหรือย้ายข้อมูลธนาคาร Apps Script
- คู่มือและขอบเขต: [docs/passkeys.md](docs/passkeys.md)

### Patch 1.1.5 — 8 พฤศจิกายน 2569

- **ขนาด:** เล็ก (ปรับหน้าติดตามแผนการจัดการเรียนการสอนบนมือถือ)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`
- มือถือแสดงรายการเป็นการ์ดรายครู พร้อมจำนวนวิชา หน่วย ไฟล์ วันที่ล่าสุด และสถานะ โดยไม่บังคับตารางกว้างเกินจอ คอมพิวเตอร์คงตารางเดิม
- เปลี่ยนดูแผนฯ เป็นปุ่มการ์ด และจัดไฟล์แต่ละรายการเป็นการ์ดพร้อมปุ่มดู/ดาวน์โหลด รองรับชื่อไฟล์ยาว
- คงการค้นหา ตัวกรอง ภาคเรียน และสิทธิ์ดูข้อมูลเดิม เพิ่มสถานะเปิด/ปิดสำหรับเครื่องมือช่วยการเข้าถึง
- ตรวจสอบ: ชุดทดสอบแผนฯ ผ่าน 4 รายการ และตรวจการ render/เปิดแผน/ลิงก์/ค้นหา/ตัวกรองด้วยข้อมูลจำลองผ่าน; ยังไม่ได้ยืนยันภาพหน้าจอจริง เนื่องจาก Chromium เปิดไม่ได้ (socket permission)

### Patch 1.1.4 — 8 พฤศจิกายน 2569

- **ขนาด:** กลาง (ต่อการแจ้งย้ายเบื้องต้นเข้าคำร้องให้เจ้าหน้าที่ทำงานต่อ)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`, `SATTASAI/dmcreport`
- กด “ตรวจสอบแล้ว” แล้วสร้างคำร้องสถานะ “รอตรวจสอบ” และเปิดคำร้องนั้นทันที พร้อมชื่อ ประเภทย้าย โรงเรียนปลายทาง และข้อมูลติดต่อจากหลักฐานผู้ปกครอง
- เก็บหลักฐานต้นฉบับและผู้ตรวจสอบครั้งแรก เชื่อมหนึ่งคำร้องต่อหนึ่งหลักฐาน กันกดซ้ำ/ตรวจพร้อมกัน และทำรายการในธุรกรรมเดียว หากสร้างคำร้องไม่สำเร็จจะไม่ล้างสถานะรอตรวจสอบ
- เจ้าหน้าที่แก้ไข/เติมข้อมูลคำร้องและแนบเอกสารต่อได้ ไม่สร้างข้อมูลเลขประจำตัว ระดับชั้น วันที่ย้าย หรือเหตุผลแทนผู้แจ้ง และยังไม่อนุมัติจนกว่าจะครบตามเงื่อนไข
- ปรับดัชนีป้องกันคำร้องซ้ำให้รองรับคำร้องที่ยังไม่มีเลขประจำตัว แต่ยังกันรายการซ้ำเมื่อเติมเลขประจำตัวแล้ว การแก้ข้อมูลคำร้องต้องตรวจเอกสารอีกครั้ง
- รายการที่ตรวจสอบไว้ก่อนแพทช์นี้มีปุ่มสร้างคำร้องเพื่อดำเนินการต่อ โดยไม่เปลี่ยนผู้ตรวจและวันเวลาครั้งแรก
- ตรวจสอบ: ชุด API ที่เกี่ยวข้อง 31 ข้อผ่าน, frontend build และ Sites/นำเข้าข้อมูลผ่าน; ทดสอบ React กับ Worker จริงผ่าน DOM ตั้งแต่รับแจ้ง ตรวจสอบ สร้างคำร้อง เติมข้อมูล และเปิดคำร้องเดิมซ้ำ (เบราว์เซอร์จริงยังติดข้อจำกัด socket ของ runtime)
- อ้างอิง: [frontend commit](https://github.com/SATTASAI/dmcreport/commit/acf4c038280ab7fd8d87ea7d0b3164c8366efd9f), [ขั้นตอนหลังตรวจสอบ](docs/student-transfers.md#ทำคำร้องต่อหลังตรวจสอบแจ้งย้าย)

### Patch 1.1.3 — 8 พฤศจิกายน 2569

- **ขนาด:** เล็ก (แก้ลิงก์หน้างานในข้อความแจ้งย้าย)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`, `SATTASAI/school-notify`
- เพิ่มลิงก์ “ตรวจสอบแจ้งย้าย” ในเนื้อความที่ส่ง School Notify และกล่องข้อความของระบบ กดแล้วเปิด `/dmcreport/?view=notices` โดยตรง
- คงลิงก์ในข้อความเมื่อรวมหลายงานเป็นแจ้งเตือนเดียว และใช้ URL หน้างานสำหรับแจ้งย้ายรายการเดียว
- หน้าแชทผู้รับแสดงลิงก์แจ้งย้ายที่กดได้ รวมแชทฝังในระบบโรงเรียน โดยยังตรวจปลายทางที่อนุญาตและแสดง HTML เป็นข้อความ
- ยืนยัน `school-notify` ในขอบเขตแพทช์กลาง: ระบบหลักส่ง `/api/notifications` ผ่าน `NOTIFY_ORIGIN` และ `NOTIFY_API_KEY` และผู้รับเปิดแชทผ่านการผูกบัญชีโรงเรียน
- ตรวจสอบ: ชุดทดสอบการส่งแจ้งย้าย/ใบประกอบวิชาชีพผ่าน และ `npm test` ของ School Notify ผ่าน รวมการแสดงลิงก์ในแชทผู้รับและแชทฝัง
- อ้างอิง: [School Notify commit](https://github.com/SATTASAI/school-notify/commit/ed68286af2af248722981796293b40d09f365c81), [เส้นทางหน้างาน](docs/student-transfers.md#แจ้งงานใหม่ผ่าน-school-notify)

### Patch 1.1.2 — 8 พฤศจิกายน 2569

- **ขนาด:** กลาง (แจ้งงานย้ายใหม่ผ่าน School Notify)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`, `SATTASAI/dmcreport`
- เมื่อผู้ปกครองแจ้งย้ายเข้า–ออกเบื้องต้น ส่งผ่าน School Notify ให้ผู้มีสิทธิ์ทะเบียนย้ายทุกคน รวม superadmin ที่บัญชียังใช้งานอยู่และผูกอุปกรณ์รับแจ้งไว้
- ข้อความระบุชื่อนักเรียนและประเภทย้าย พร้อมปุ่ม “ตรวจสอบแจ้งย้าย” เปิดหน้าแจ้งย้ายโดยตรง ไม่ใส่เบอร์โทรและที่อยู่ในข้อความแจ้งเตือน
- ใช้ message key ต่อรายการ/ผู้รับ กันส่งซ้ำเมื่อส่งแบบฟอร์มซ้ำหรือ cron ทำงาน และใช้ระบบลองใหม่เมื่อส่งล้มเหลวชั่วคราว
- การอ่านกระดิ่งไม่ยกเลิกการส่ง School Notify และไม่ถือว่าตรวจสอบแล้ว หยุดแจ้งงานเมื่อเจ้าหน้าที่ตรวจสอบหรือผู้รับถูกถอนสิทธิ์
- เพิ่มหมวดตั้งค่าการแจ้งเตือน “แจ้งย้ายนักเรียน” ใช้ช่องทาง School Notify เดิม
- ตรวจสอบ: ชุดทดสอบแจ้งย้าย สิทธิ์ผู้รับ ส่งซ้ำ ส่งล้มเหลว/ลองใหม่ ระบบแจ้งเตือนกลาง LINE และใบประกอบวิชาชีพผ่าน พร้อม frontend build และ Sites checks
- อ้างอิง: [frontend commit](https://github.com/SATTASAI/dmcreport/commit/dc44caf822eac3110b723e34cd6b883ffb773484), [รายละเอียดการส่ง](docs/student-transfers.md#แจ้งงานใหม่ผ่าน-school-notify)

### Patch 1.1.1 — 8 พฤศจิกายน 2569

- **ขนาด:** กลาง (เชื่อมหลักฐานผู้ปกครองเข้าหน้าทะเบียนย้าย)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`, `SATTASAI/dmcreport`
- เพิ่มหน้า “แจ้งย้าย” ในทะเบียนย้าย แสดงข้อมูลที่ผู้ปกครองส่ง พร้อมจุดแดงที่เมนูและรายการรอตรวจสอบ
- จุดแดงคงอยู่จนเจ้าหน้าที่กด “ตรวจสอบแล้ว” บันทึกผู้ตรวจและวันที่ครั้งแรก เปิดอ่านอย่างเดียวไม่เปลี่ยนสถานะ
- นับรายการรอตรวจสอบทุกหน้า เรียงรายการที่ยังไม่ตรวจสอบก่อน และอัปเดตทุก 30 วินาที/เมื่อกลับเข้าหน้าต่าง
- ใช้สิทธิ์ทะเบียนย้ายเดิม ไม่สร้างคำร้องหรือเปลี่ยนข้อมูลทะเบียนนักเรียนอัตโนมัติ
- ยืนยัน `dmcreport` อยู่ในขอบเขตแพทช์กลาง: เรียก API `/api/student-transfers` ด้วย session โรงเรียน และ build เสิร์ฟจาก `public/dmcreport/`
- ตรวจสอบ: API ทะเบียน/แจ้งย้าย 15 ข้อ, frontend build, Sites 4 ข้อ และนำเข้าข้อมูล 3 ข้อผ่าน; browser preview ถูกจำกัดโดย runtime (`socket() Operation not permitted`, `uv_interface_addresses`)
- อ้างอิง: [frontend commit](https://github.com/SATTASAI/dmcreport/commit/31bd06bef5cc62cf17b3f30ddba2ab9fe9855d8a), [รายละเอียดเส้นทางและการตรวจสอบ](docs/student-transfers.md#หน้าแจ้งย้ายในทะเบียนย้าย)

### Patch 1.1 — 8 พฤศจิกายน 2569

- **ขนาด:** ใหญ่ (เพิ่มการแจ้งย้ายเบื้องต้นสำหรับผู้ปกครอง)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`
- เพิ่มหน้าสาธารณะให้ผู้ปกครองแจ้งชื่อ ประเภทย้าย โรงเรียนปลายทาง เบอร์ติดต่อ และที่อยู่ พร้อมเลขรับแจ้ง วันเวลา และหลักฐานพิมพ์ได้
- เก็บหลักฐานแยกจากทะเบียนหลัก ครูกรอกข้อมูลทะเบียนและเอกสารภายหลัง ไม่สร้างหรืออนุมัติคำร้องอัตโนมัติ
- เพิ่มหน้าครูดูหลักฐานและรับทราบด้วยสิทธิ์ทะเบียนย้ายเดิม พร้อม QR Code พิมพ์/ดาวน์โหลดและทางเข้าจาก dashboard
- ตรวจข้อมูล จำกัดการส่ง กันส่งซ้ำ และปิดการอ่านข้อมูลผู้แจ้งจากช่องทางสาธารณะ
- อ้างอิง: [รายละเอียดระบบและเส้นทางใช้งาน](docs/student-transfers.md#หลักฐานแจ้งย้ายเบื้องต้นจากผู้ปกครอง)

### Patch 1.0.2 — 8 พฤศจิกายน 2569

- **ขนาด:** เล็ก (เอกสาร)
- **รีโปที่แก้ไข:** `SATTASAI/banpadeng-school-db`
- กำหนดเลขแพทช์กลางร่วมกันสำหรับรีโปหลักและทุกรีโปที่ยืนยันว่าเชื่อมกับระบบ รวมรีโปที่เชื่อมเพิ่มในอนาคต
- ให้นับทุกชุดการแก้ไขในรีโปที่อยู่ในขอบเขต ทั้งงานเล็ก กลาง ใหญ่ และเอกสาร โดยระบุชื่อรีโปและ PR/commit ในแพทช์กลาง
- งานชุดเดียวที่แก้หลายรีโปใช้หนึ่งแพทช์ งานแยกชุดเพิ่มเลขต่อเนื่องจาก CHANGELOG กลาง และใช้ขนาดสูงสุดของชุดงาน
- เริ่มกติกาข้ามรีโปจากการกำหนดขอบเขตครั้งนี้ ประวัติย้อนหลังเดิมยังเป็นประวัติเฉพาะรีโปหลัก
- อ้างอิง: [กติกาแพทช์กลางใน README](https://github.com/SATTASAI/banpadeng-school-db/commit/0fd6d51556712c7491fe29afeda0348250f6ca56)

### Patch 1.0.1 — 8 พฤศจิกายน 2569

- **ขนาด:** เล็ก (เอกสาร)
- ปรับ README ให้ทุกชุดการแก้ไขนับเป็นแพทช์ รวมงานเล็ก กลาง ใหญ่ และเอกสาร
- กำหนดงานเล็ก/กลางเป็น 1.0.1, 1.0.2 และงานใหญ่เป็น 1.1, 1.2; หลัง 1.1 งานเล็ก/กลางเป็น 1.1.1
- กำหนดให้บันทึกเมื่อเสร็จแต่ละชุดงาน รองรับทั้ง PR และ push โดยตรง และออกเลขใหม่เมื่อแก้เพิ่มเติมหรือย้อนแพทช์ที่ปิดแล้ว
- คงการสรุปรายสัปดาห์และประวัติย้อนหลังเดิม โดยไม่รื้อเลขแพทช์ที่สรุปไว้แล้ว
- อ้างอิง: [แก้กติกาใน README](https://github.com/SATTASAI/banpadeng-school-db/commit/012ba296d0551fa3936562999f5685ef5e343418)

## ประวัติย้อนหลัง — ขอบเขตและวิธีนับ

- ครอบคลุม **169 PR ที่ merge แล้ว** เริ่ม 19 กันยายน 2569 ถึง 8 พฤศจิกายน 2569; ไม่รวม PR #17 ที่ยังเปิดอยู่
- แบ่งสัปดาห์จันทร์–อาทิตย์ตามวันที่ merge เวลาไทย ไม่ใช้วันที่สร้าง PR
- กำหนด Patch 1.0 เริ่มวันที่ 2 พฤศจิกายน 2569 (สัปดาห์ 2–8 พฤศจิกายน) และใช้ Patch 0.1–0.7 สำหรับสัปดาห์ก่อนหน้า ตามรูปแบบเลขเวอร์ชันสำหรับบันทึกอัปเดตนี้
- งานใหญ่ที่มีผลลัพธ์ต่อผู้ใช้อย่างเดียวกันนับ 1 รายการ รวม PR แก้ย่อย/ปรับหน้า/แก้ซ้ำที่เกี่ยวข้องในสัปดาห์นั้นไว้ด้วยกัน งานคนละส่วนใน PR เดียวอาจอ้างอิงได้หลายรายการ
- หากมีการทดลอง ย้อนกลับ หรือเปลี่ยนขั้นตอนในสัปดาห์เดียวกัน จะบอกผลสุดท้ายของสัปดาห์ ไม่บวกเป็นฟีเจอร์ซ้ำ
- รวม **58 รายการอัปเดต** ใน 8 สัปดาห์ โดยมี 1 สัปดาห์ที่ไม่พบ PR merge
- PR #1 เป็นการเพิ่มหน้าสถานะให้ระบบที่มีอยู่แล้ว จึงไม่ใช่หลักฐานว่าเป็นวันเริ่มพัฒนาระบบทั้งหมด สรุปนี้เริ่มตามขอบเขต PR #1 ที่กำหนด
- อ้างอิงสถานะ ชื่อ และคำอธิบาย PR; การ merge ไม่ใช่หลักฐานยืนยันว่าเปิดใช้จริงบน production ทุกฟีเจอร์ และไม่รวม commit ที่เข้าโดยตรงโดยไม่ผ่าน PR

## ภาพรวมรายสัปดาห์

| Patch | ช่วงเวลา พ.ศ. 2569 | PR ที่ merge | รายการอัปเดต |
|---|---|---:|---:|
| 0.1 | 14–20 กันยายน 2569 | 15 | 7 |
| 0.2 | 21–27 กันยายน 2569 | 1 | 1 |
| 0.3 | 28 กันยายน–4 ตุลาคม 2569 | 0 | 0 |
| 0.4 | 5–11 ตุลาคม 2569 | 3 | 1 |
| 0.5 | 12–18 ตุลาคม 2569 | 16 | 3 |
| 0.6 | 19–25 ตุลาคม 2569 | 14 | 11 |
| 0.7 | 26 ตุลาคม–1 พฤศจิกายน 2569 | 45 | 17 |
| 1.0 | 2–8 พฤศจิกายน 2569 | 75 | 18 |

## Patch 0.1 — 14–20 กันยายน 2569

**7 รายการอัปเดต · 15 PR**

1. **เพิ่มหน้าสถานะระบบ** — ผู้ดูแลตรวจสถานะฐานข้อมูล D1, Google Drive, R2 และ LINE พร้อมระดับเตือนการใช้งานสำหรับข้อมูลที่ตรวจได้จริง  
   อ้างอิง: [#1](https://github.com/SATTASAI/banpadeng-school-db/pull/1)

2. **สำรองและตรวจสอบฐานข้อมูล** — ส่งออกฐานข้อมูล D1 เป็น SQL แก้ข้อผิดพลาดระหว่างส่งออก แสดงสาเหตุที่ปลอดภัย และเพิ่มเครื่องมือตรวจความสมบูรณ์/ทดลองกู้คืนในฐานข้อมูลแยก  
   อ้างอิง: [#2](https://github.com/SATTASAI/banpadeng-school-db/pull/2), [#3](https://github.com/SATTASAI/banpadeng-school-db/pull/3), [#4](https://github.com/SATTASAI/banpadeng-school-db/pull/4), [#5](https://github.com/SATTASAI/banpadeng-school-db/pull/5), [#6](https://github.com/SATTASAI/banpadeng-school-db/pull/6)

3. **ตรวจสอบไฟล์แนบ** — ตรวจไฟล์ที่ลงทะเบียนไว้กับ Google Drive เพื่อค้นหาไฟล์หาย เข้าไม่ได้ อยู่ในถังขยะ หรือขนาดไม่ตรง  
   อ้างอิง: [#7](https://github.com/SATTASAI/banpadeng-school-db/pull/7)

4. **ตรวจสอบเวอร์ชันที่นำขึ้นใช้งาน** — เพิ่มรายงาน deployment ของ Cloudflare Worker ใน GitHub Actions พร้อมที่มาและเวลาของเวอร์ชัน  
   อ้างอิง: [#8](https://github.com/SATTASAI/banpadeng-school-db/pull/8), [#9](https://github.com/SATTASAI/banpadeng-school-db/pull/9)

5. **สำรองไฟล์ Google Drive** — ดาวน์โหลดไฟล์ที่ระบบลงทะเบียนไว้พร้อมรายการไฟล์ ตรวจขนาดและค่าแฮช และเพิ่มขั้นตอนทดลองกู้คืนแบบออฟไลน์  
   อ้างอิง: [#10](https://github.com/SATTASAI/banpadeng-school-db/pull/10)

6. **ลดการเปิดเผยข้อมูลส่วนบุคคล** — จำกัดข้อมูลที่ส่งในรายการนักเรียนและบุคลากร โดยอ่านรายละเอียดเพิ่มเติมเมื่อเปิดรายบุคคล  
   อ้างอิง: [#11](https://github.com/SATTASAI/banpadeng-school-db/pull/11)

7. **เพิ่มงานวิเคราะห์ผู้เรียนรายบุคคล** — บันทึกตามนักเรียน ภาคเรียน และผู้เขียน กรองระดับชั้น/ห้อง มอบหมายครูผู้รับผิดชอบ และพิมพ์ A4 รายคนหรือทั้งห้อง พร้อมฟอนต์ TH SarabunPSK  
   อ้างอิง: [#12](https://github.com/SATTASAI/banpadeng-school-db/pull/12), [#13](https://github.com/SATTASAI/banpadeng-school-db/pull/13), [#14](https://github.com/SATTASAI/banpadeng-school-db/pull/14), [#15](https://github.com/SATTASAI/banpadeng-school-db/pull/15)


## Patch 0.2 — 21–27 กันยายน 2569

**1 รายการอัปเดต · 1 PR**

1. **เชื่อมข้อมูลหลักกับ BPD Timetable** — เพิ่ม API อ่านปีการศึกษา ภาคเรียน ห้อง ครู รายวิชา และภาระสอน โดยมีระบบโรงเรียนเป็นแหล่งข้อมูลหลักและจำกัดการเข้าถึงด้วยโทเคน  
   อ้างอิง: [#16](https://github.com/SATTASAI/banpadeng-school-db/pull/16)


## Patch 0.3 — 28 กันยายน–4 ตุลาคม 2569

**0 รายการอัปเดต · 0 PR**

ไม่พบ PR ที่ merge ในสัปดาห์นี้ จึงไม่มีรายการอัปเดตที่ยืนยันได้จากประวัติ PR

## Patch 0.4 — 5–11 ตุลาคม 2569

**1 รายการอัปเดต · 3 PR**

1. **เพิ่มระบบจัดตารางสอนอัตโนมัติ** — กำหนดภาระสอน คาบไม่ว่าง และคาบล็อก ตรวจครู/ห้องชน รองรับนำเข้าและส่งออก Excel ตรวจภาระสอนก่อนจัด คาบกิจกรรมและคาบคู่ แสดงตารางครู เก็บเป็นร่างก่อนเผยแพร่ และแก้หน้าโหลดค้างพร้อมปุ่มลองใหม่  
   อ้างอิง: [#18](https://github.com/SATTASAI/banpadeng-school-db/pull/18), [#19](https://github.com/SATTASAI/banpadeng-school-db/pull/19), [#20](https://github.com/SATTASAI/banpadeng-school-db/pull/20)


## Patch 0.5 — 12–18 ตุลาคม 2569

**3 รายการอัปเดต · 16 PR**

1. **เพิ่มและเชื่อมระบบประเมิน PA/ครูผู้ช่วย** — เริ่มระบบประเมิน แล้วแยกไป evaluatesystem เชื่อมบัญชีโรงเรียนโดยไม่ต้องยืนยันซ้ำ แก้ปัญหาการส่งต่อเข้าสู่ระบบ จำกัดคะแนนที่กรรมการภายนอกมองเห็น และแสดงผลที่เผยแพร่แล้วพร้อม PDF ในฝ่ายบุคคล  
   อ้างอิง: [#21](https://github.com/SATTASAI/banpadeng-school-db/pull/21), [#22](https://github.com/SATTASAI/banpadeng-school-db/pull/22), [#23](https://github.com/SATTASAI/banpadeng-school-db/pull/23), [#24](https://github.com/SATTASAI/banpadeng-school-db/pull/24), [#25](https://github.com/SATTASAI/banpadeng-school-db/pull/25), [#26](https://github.com/SATTASAI/banpadeng-school-db/pull/26), [#27](https://github.com/SATTASAI/banpadeng-school-db/pull/27), [#28](https://github.com/SATTASAI/banpadeng-school-db/pull/28)

2. **ปรับการส่ง LINE แจ้งใบลา** — แจ้งผู้รับผิดชอบและรอง ผอ. ที่กำหนด ใช้บัญชี LINE ที่จับคู่ไว้เดิม ลดการส่งซ้ำ ลองส่งใหม่ และเพิ่มสถานะตรวจสอบการส่ง แก้คำสั่งฐานข้อมูลที่ทำให้กระดิ่งและ LINE ส่งไม่ได้  
   อ้างอิง: [#29](https://github.com/SATTASAI/banpadeng-school-db/pull/29), [#30](https://github.com/SATTASAI/banpadeng-school-db/pull/30), [#31](https://github.com/SATTASAI/banpadeng-school-db/pull/31), [#32](https://github.com/SATTASAI/banpadeng-school-db/pull/32), [#33](https://github.com/SATTASAI/banpadeng-school-db/pull/33), [#34](https://github.com/SATTASAI/banpadeng-school-db/pull/34), [#35](https://github.com/SATTASAI/banpadeng-school-db/pull/35)

3. **เพิ่มแม่แบบข้อความและลิงก์ดูใบลา** — ตั้งข้อความ LINE พร้อมตัวอย่าง และลิงก์เฉพาะผู้รับสำหรับอ่านรายละเอียดใบลาโดยไม่ต้องล็อกอิน มีวันหมดอายุและตรวจสิทธิ์ผู้รับ  
   อ้างอิง: [#36](https://github.com/SATTASAI/banpadeng-school-db/pull/36)


## Patch 0.6 — 19–25 ตุลาคม 2569

**11 รายการอัปเดต · 14 PR**

1. **ปรับสิทธิ์และข้อมูลในแม่แบบแจ้งใบลา** — ให้เฉพาะ superadmin แก้แม่แบบ และเพิ่มตัวแปรเหตุผล วันที่ลา และเบอร์ติดต่อครู  
   อ้างอิง: [#37](https://github.com/SATTASAI/banpadeng-school-db/pull/37), [#38](https://github.com/SATTASAI/banpadeng-school-db/pull/38), [#39](https://github.com/SATTASAI/banpadeng-school-db/pull/39)

2. **เพิ่มระบบลงทะเบียนและประเมินนิเทศ** — ครูจองคาบและติดตามผล ผู้ประเมินรับงาน/ให้คะแนน ย้ายงานนิเทศไปฝ่ายวิชาการ เพิ่มหน้าสรุปสำหรับฝ่ายบริหารและส่งออก CSV พร้อมแก้ตารางจองและข้อผิดพลาดสิทธิ์ผู้ประเมิน  
   อ้างอิง: [#40](https://github.com/SATTASAI/banpadeng-school-db/pull/40), [#44](https://github.com/SATTASAI/banpadeng-school-db/pull/44), [#45](https://github.com/SATTASAI/banpadeng-school-db/pull/45), [#50](https://github.com/SATTASAI/banpadeng-school-db/pull/50)

3. **เพิ่มความปลอดภัยบัญชี** — จัดการอุปกรณ์ที่ล็อกอิน ออกจากระบบรายเครื่อง แจ้งกิจกรรมบัญชีผิดปกติ เพิ่ม Turnstile และ security headers  
   อ้างอิง: [#41](https://github.com/SATTASAI/banpadeng-school-db/pull/41)

4. **เพิ่มบัญชีผู้ชมภายนอก** — เข้าดูแบบอ่านอย่างเดียว ซ่อนข้อมูลส่วนบุคคล และกำหนดวันหมดอายุ  
   อ้างอิง: [#42](https://github.com/SATTASAI/banpadeng-school-db/pull/42)

5. **เพิ่มความทนทานของ LINE OA** — แก้จุดบกพร่องในกระบวนการส่งแจ้งเตือน รวมการป้องกันส่งซ้ำที่ปรับร่วมกับงานระบบอื่น  
   อ้างอิง: [#43](https://github.com/SATTASAI/banpadeng-school-db/pull/43), [#47](https://github.com/SATTASAI/banpadeng-school-db/pull/47)

6. **เพิ่มเจ้าหน้าที่การเงินสำรอง** — กำหนดเจ้าหน้าที่การเงินได้ 2 ตำแหน่ง ทำหน้าที่แทนกัน และส่งต่อให้คนอื่นเมื่อผู้รับผิดชอบเป็นผู้ยื่นเอง  
   อ้างอิง: [#46](https://github.com/SATTASAI/banpadeng-school-db/pull/46)

7. **เพิ่มสถิติวันลาและการสอนแทน** — ดูสถิติแยกช่วงเวลา ส่งออก/พิมพ์ได้ ใช้สถิติสอนแทนช่วยเรียงครูที่รับภาระน้อยก่อน  
   อ้างอิง: [#47](https://github.com/SATTASAI/banpadeng-school-db/pull/47)

8. **จัดระเบียบงานซ่อมและเบิกจ่าย** — ย้ายแจ้งซ่อมเข้าระบบสนับสนุน แยกหน้าขอเบิกจ่าย/จัดซื้อจัดจ้างกับงานบันทึกของฝ่ายงบประมาณ เพิ่มทะเบียนรับเรื่องรวมและการกรองตามขั้นดำเนินงาน  
   อ้างอิง: [#47](https://github.com/SATTASAI/banpadeng-school-db/pull/47)

9. **เพิ่มโหมดดูในมุมมองบัญชีอื่น** — superadmin ตรวจเมนูและสิทธิ์ของบัญชีเป้าหมายแบบอ่านอย่างเดียว มีเวลาหมดอายุและบันทึกการใช้งาน และย้ายเมนูจัดสอนแทนไปฝ่ายบุคคล  
   อ้างอิง: [#48](https://github.com/SATTASAI/banpadeng-school-db/pull/48)

10. **ปรับการใช้งานโครงการต่อเนื่อง** — ผูกปีงบประมาณเริ่มต้นกับปีการศึกษาปัจจุบัน เพื่อให้งานโครงการและเบิกจ่ายต่อเนื่องในภาคเรียนที่ 2 โดยยังเลือกปีอื่นได้  
   อ้างอิง: [#48](https://github.com/SATTASAI/banpadeng-school-db/pull/48)

11. **ปรับแดชบอร์ดและเชื่อมสถิติมาเรียน** — แบ่งหน้าตามแท็บ ลดความยาวหน้า และใช้ข้อมูลการมาเรียนจาก grades พร้อมสถานะข้อมูลที่ยังไม่ครบ  
   อ้างอิง: [#49](https://github.com/SATTASAI/banpadeng-school-db/pull/49)


## Patch 0.7 — 26 ตุลาคม–1 พฤศจิกายน 2569

**17 รายการอัปเดต · 45 PR**

1. **ปรับหน้าตารางและเมนูฝ่ายงาน** — จัดชื่อบุคคลในตารางให้อ่านง่าย และแสดงเมนูฝ่ายตามสังกัด/สิทธิ์ รวมฝ่ายปฐมวัย  
   อ้างอิง: [#51](https://github.com/SATTASAI/banpadeng-school-db/pull/51), [#79](https://github.com/SATTASAI/banpadeng-school-db/pull/79)

2. **เพิ่มปฏิทินปฏิบัติงานและปรับภาพรวม** — รวมตัวเลขสำคัญเป็นแผงเดียว วางปฏิทินด้านบน ดึงวันหยุดจาก grades และแสดงวันกิจกรรมสีเขียวโดยนับเป็นวันเรียน  
   อ้างอิง: [#52](https://github.com/SATTASAI/banpadeng-school-db/pull/52), [#54](https://github.com/SATTASAI/banpadeng-school-db/pull/54), [#55](https://github.com/SATTASAI/banpadeng-school-db/pull/55), [#56](https://github.com/SATTASAI/banpadeng-school-db/pull/56)

3. **ปรับนโยบายการใช้งาน** — อัปเดต Privacy Policy และ Terms of Service ให้ครอบคลุมระบบและผู้ให้บริการที่ใช้จริง  
   อ้างอิง: [#53](https://github.com/SATTASAI/banpadeng-school-db/pull/53)

4. **ปรับข้อมูลส่วนตัวและการเชื่อมระเบียนบุคลากร** — แก้ข้อมูลส่วนตัว/วิทยฐานะจากบัญชีของฉัน รวมระเบียนครูเดิมกับบัญชีสมัครใหม่เมื่อจับคู่ได้แน่นอน และให้แก้ชื่อในทะเบียนบุคลากรโดยไม่เปลี่ยนชื่อบัญชีผู้ใช้  
   อ้างอิง: [#57](https://github.com/SATTASAI/banpadeng-school-db/pull/57), [#70](https://github.com/SATTASAI/banpadeng-school-db/pull/70), [#88](https://github.com/SATTASAI/banpadeng-school-db/pull/88), [#89](https://github.com/SATTASAI/banpadeng-school-db/pull/89)

5. **ปรับระบบนิเทศและเอกสาร** — จำกัดคาบละ 3 คำขอ จัดการวันหยุด/วันกิจกรรมและการยกเลิก เพิ่มปฏิทินนัด รวมแบบประเมินการสอนและห้องเรียนเป็น 10 ข้อ ปรับเมนูงานนิเทศภายใน และส่งออก Word/PDF  
   อ้างอิง: [#58](https://github.com/SATTASAI/banpadeng-school-db/pull/58), [#59](https://github.com/SATTASAI/banpadeng-school-db/pull/59), [#60](https://github.com/SATTASAI/banpadeng-school-db/pull/60), [#61](https://github.com/SATTASAI/banpadeng-school-db/pull/61), [#62](https://github.com/SATTASAI/banpadeng-school-db/pull/62), [#63](https://github.com/SATTASAI/banpadeng-school-db/pull/63), [#64](https://github.com/SATTASAI/banpadeng-school-db/pull/64), [#67](https://github.com/SATTASAI/banpadeng-school-db/pull/67), [#71](https://github.com/SATTASAI/banpadeng-school-db/pull/71)

6. **เพิ่มจุดแจ้งเตือนในเมนู** — แสดงจุดแดงตามเมนูที่มีแจ้งเตือนยังไม่อ่าน และล้างสถานะเมื่อเปิดหน้าที่เกี่ยวข้อง  
   อ้างอิง: [#65](https://github.com/SATTASAI/banpadeng-school-db/pull/65)

7. **ป้องกันการส่งคำขอซ้ำ** — จำกัดการส่งข้อมูลเดิมและการส่ง–ยกเลิกถี่ผิดปกติ รวมงานเบิกจ่าย  
   อ้างอิง: [#66](https://github.com/SATTASAI/banpadeng-school-db/pull/66)

8. **จำกัดสิทธิ์ดูสถิติวันลา** — ครูทั่วไปดูเฉพาะของตนเอง ผู้รับผิดชอบฝ่ายบุคคล ผู้บริหาร และ superadmin ดูตามสิทธิ์  
   อ้างอิง: [#68](https://github.com/SATTASAI/banpadeng-school-db/pull/68)

9. **เพิ่มขั้นลงนามโครงการและเจ้าหน้าที่พัสดุสำรอง** — เพิ่มเจ้าหน้าที่พัสดุคนที่ 2 และบันทึกขออนุมัติโครงการ/ใช้เงินพร้อมขั้นลงนาม 6 ขั้นและแบบพิมพ์โรงเรียน  
   อ้างอิง: [#69](https://github.com/SATTASAI/banpadeng-school-db/pull/69), [#72](https://github.com/SATTASAI/banpadeng-school-db/pull/72)

10. **เพิ่มการจัดการอาคารและห้อง** — เพิ่ม แก้ไข เปิดหรือปิดใช้งานรายการสถานที่จากหน้าทะเบียน  
   อ้างอิง: [#73](https://github.com/SATTASAI/banpadeng-school-db/pull/73)

11. **ปรับป่าเด็งโมเดลเป็นแบบรายงาน** — กรอกแบบฟอร์มพร้อมรูปสูงสุด 4 ภาพ ส่งออก Word/PDF รายฉบับหรือรวมเล่ม เพิ่มลายเซ็นพื้นใสและแก้การตัดพื้นหลัง  
   อ้างอิง: [#74](https://github.com/SATTASAI/banpadeng-school-db/pull/74), [#75](https://github.com/SATTASAI/banpadeng-school-db/pull/75), [#76](https://github.com/SATTASAI/banpadeng-school-db/pull/76)

12. **เพิ่มแฟ้มเอกสารโครงการ** — ปรับการ์ดให้เห็นยอดคงเหลือ และจัดการเอกสารใน Google Drive แยกปี ฝ่าย และโครงการ ย้อนหลัง 4 ปี  
   อ้างอิง: [#77](https://github.com/SATTASAI/banpadeng-school-db/pull/77)

13. **ปรับเครื่องมือล้างข้อมูลทดสอบ** — ตรวจตารางที่เพิ่มใหม่อัตโนมัติและจัดการตารางลูกที่เกี่ยวข้อง  
   อ้างอิง: [#78](https://github.com/SATTASAI/banpadeng-school-db/pull/78)

14. **ขยายระบบจัดสอนแทน** — จัดได้แม้ไม่มีใบลา เปลี่ยน/ยกเลิกครูพร้อมประวัติและแจ้งเตือน เพิ่มคาบสอนแทนของฉัน เสนอครูอัตโนมัติตามช่วงชั้นและภาระงาน และปรับตามตารางสอนที่เผยแพร่ใหม่  
   อ้างอิง: [#80](https://github.com/SATTASAI/banpadeng-school-db/pull/80), [#81](https://github.com/SATTASAI/banpadeng-school-db/pull/81)

15. **เพิ่มระบบประกันอุบัติเหตุ** — กรอกข้อมูลรายคน/รายห้องจากทะเบียนนักเรียน สรุปยอด พิมพ์ Word/PDF และจำกัดการแก้ไขของครูประจำชั้นตามห้องและปีการศึกษา  
   อ้างอิง: [#82](https://github.com/SATTASAI/banpadeng-school-db/pull/82), [#83](https://github.com/SATTASAI/banpadeng-school-db/pull/83), [#84](https://github.com/SATTASAI/banpadeng-school-db/pull/84), [#85](https://github.com/SATTASAI/banpadeng-school-db/pull/85)

16. **เชื่อมบริการสื่อ แผนการสอน และธนาคาร** — เพิ่มปุ่มอัปโหลดสื่อผ่านบัญชีโรงเรียนโดยไม่ล็อกอินซ้ำ เมนูธนาคาร และหน้าติดตามการส่งแผนสำหรับผู้มีสิทธิ์  
   อ้างอิง: [#86](https://github.com/SATTASAI/banpadeng-school-db/pull/86), [#87](https://github.com/SATTASAI/banpadeng-school-db/pull/87), [#90](https://github.com/SATTASAI/banpadeng-school-db/pull/90)

17. **ปรับการดูและพิมพ์ตารางสอน** — แยกตารางรวมกับตารางของฉัน กำหนดสิทธิ์ดู ส่งออก PDF รายตาราง/รวม เพิ่มเวลาคาบและพักกลางวัน และแก้ข้อความทับกัน  
   อ้างอิง: [#91](https://github.com/SATTASAI/banpadeng-school-db/pull/91), [#92](https://github.com/SATTASAI/banpadeng-school-db/pull/92), [#93](https://github.com/SATTASAI/banpadeng-school-db/pull/93), [#94](https://github.com/SATTASAI/banpadeng-school-db/pull/94), [#95](https://github.com/SATTASAI/banpadeng-school-db/pull/95)


## Patch 1.0 — 2–8 พฤศจิกายน 2569

**18 รายการอัปเดต · 75 PR**

1. **ปรับกติกาและการนับวันลา** — แยกลาจริง/ลาอนุโลมและโควตารายภาคเรียน ปรับวันลาเป็นวันทำงาน โดยลาคลอดนับวันปฏิทิน ลาป่วย/ลาคลอดไม่จำกัดจำนวนครั้ง ตรวจโควตาจากใบอนุมัติ ตรึงยอดวันลา และแก้สถิติให้ตรงช่วงเวลา  
   อ้างอิง: [#96](https://github.com/SATTASAI/banpadeng-school-db/pull/96), [#101](https://github.com/SATTASAI/banpadeng-school-db/pull/101), [#103](https://github.com/SATTASAI/banpadeng-school-db/pull/103), [#104](https://github.com/SATTASAI/banpadeng-school-db/pull/104)

2. **ปรับการอนุมัติและมอบสิทธิ์ใบลา** — เพิ่มหน้าอนุมัติสำหรับฝ่ายบริหาร ผอ. มอบ/ถอนสิทธิ์รองเป็นรายคน แสดงประวัติเดิม ป้องกันอนุมัติของตนเอง และสรุปขั้นตอนสุดท้ายให้ฝ่ายบุคคลรับทราบก่อนผู้มีสิทธิ์อนุมัติ พร้อมรองรับกรณี ผอ. และหัวหน้าฝ่ายบุคคลเป็นผู้ลา ครูฝ่ายบุคคลดูคำร้องได้แบบอ่านอย่างเดียว  
   อ้างอิง: [#97](https://github.com/SATTASAI/banpadeng-school-db/pull/97), [#98](https://github.com/SATTASAI/banpadeng-school-db/pull/98), [#99](https://github.com/SATTASAI/banpadeng-school-db/pull/99), [#100](https://github.com/SATTASAI/banpadeng-school-db/pull/100), [#103](https://github.com/SATTASAI/banpadeng-school-db/pull/103), [#119](https://github.com/SATTASAI/banpadeng-school-db/pull/119)

3. **ปรับเอกสารใบลา ลายเซ็น และการเก็บสำเนา** — เพิ่มลายเซ็นพื้นใส ปรับ Word/PDF ตามแบบโรงเรียนให้พอดี A4 แก้ดาวน์โหลด PDF และอนุมัติไม่สำเร็จเพราะขนาดลายเซ็น เก็บ PDF ที่พิจารณาแล้วลง Drive และส่งลิงก์ผู้อนุมัติไปยังใบลาโดยตรง  
   อ้างอิง: [#102](https://github.com/SATTASAI/banpadeng-school-db/pull/102), [#111](https://github.com/SATTASAI/banpadeng-school-db/pull/111), [#112](https://github.com/SATTASAI/banpadeng-school-db/pull/112), [#115](https://github.com/SATTASAI/banpadeng-school-db/pull/115), [#123](https://github.com/SATTASAI/banpadeng-school-db/pull/123), [#124](https://github.com/SATTASAI/banpadeng-school-db/pull/124), [#125](https://github.com/SATTASAI/banpadeng-school-db/pull/125)

4. **เพิ่มทางเข้าระบบศิลปหัตถกรรมและรายงานพฤติกรรม** — เพิ่มเมนูการแข่งขัน และเชื่อมรายงานพฤติกรรมด้วยบัญชีโรงเรียนโดยไม่ต้องล็อกอินซ้ำ  
   อ้างอิง: [#105](https://github.com/SATTASAI/banpadeng-school-db/pull/105), [#116](https://github.com/SATTASAI/banpadeng-school-db/pull/116)

5. **ปรับทะเบียนบุคลากรและสิทธิ์นำเข้า** — ส่งออก Excel โดยเลือกฟิลด์ เรียงตำแหน่ง/วิทยฐานะ เพิ่มบทบาทบุคลากรทางการศึกษา ให้ superadmin แก้ชื่อทะเบียนได้ และปรับสิทธิ์/รูปแบบนำเข้า โดยงานประกันเปิดให้ครูผู้รับผิดชอบนำเข้าได้  
   อ้างอิง: [#106](https://github.com/SATTASAI/banpadeng-school-db/pull/106), [#107](https://github.com/SATTASAI/banpadeng-school-db/pull/107), [#108](https://github.com/SATTASAI/banpadeng-school-db/pull/108), [#109](https://github.com/SATTASAI/banpadeng-school-db/pull/109), [#122](https://github.com/SATTASAI/banpadeng-school-db/pull/122), [#127](https://github.com/SATTASAI/banpadeng-school-db/pull/127), [#128](https://github.com/SATTASAI/banpadeng-school-db/pull/128)

6. **ปรับประสบการณ์ใช้งานบนมือถือ** — เพิ่มไอคอน Home Screen และ manifest แถบเมนูล่าง ปุ่มบัญชี/View as เมนูย่อย การ์ดและตารางที่พอดีจอ แก้แผงแจ้งเตือน ลิงก์ และการเลื่อนล้นจอ รวมการจัดช่องตั้งค่าแจ้งเตือน  
   อ้างอิง: [#110](https://github.com/SATTASAI/banpadeng-school-db/pull/110), [#137](https://github.com/SATTASAI/banpadeng-school-db/pull/137), [#138](https://github.com/SATTASAI/banpadeng-school-db/pull/138), [#139](https://github.com/SATTASAI/banpadeng-school-db/pull/139), [#140](https://github.com/SATTASAI/banpadeng-school-db/pull/140), [#144](https://github.com/SATTASAI/banpadeng-school-db/pull/144), [#145](https://github.com/SATTASAI/banpadeng-school-db/pull/145), [#146](https://github.com/SATTASAI/banpadeng-school-db/pull/146), [#147](https://github.com/SATTASAI/banpadeng-school-db/pull/147), [#148](https://github.com/SATTASAI/banpadeng-school-db/pull/148), [#149](https://github.com/SATTASAI/banpadeng-school-db/pull/149), [#150](https://github.com/SATTASAI/banpadeng-school-db/pull/150), [#153](https://github.com/SATTASAI/banpadeng-school-db/pull/153), [#154](https://github.com/SATTASAI/banpadeng-school-db/pull/154), [#168](https://github.com/SATTASAI/banpadeng-school-db/pull/168)

7. **เพิ่มแท็บครูว่าง** — ดูจำนวนครูที่ไม่มีคาบสอนตามวันและคาบ แล้วเปิดรายชื่อจากช่องตาราง  
   อ้างอิง: [#113](https://github.com/SATTASAI/banpadeng-school-db/pull/113)

8. **ปรับป่าเด็งโมเดลและลายเซ็นผู้อนุมัติ** — กำหนดส่ง 2 ครั้งต่อวิชาและห้องในแต่ละภาคเรียน แยกความครบถ้วนรายครั้ง และให้ superadmin ตั้ง/ล็อกลายเซ็นผู้อนุมัติ รวมลายเซ็นเอกสารนิเทศ  
   อ้างอิง: [#114](https://github.com/SATTASAI/banpadeng-school-db/pull/114)

9. **แก้และขยายงานย้ายนักเรียน** — แก้ชื่อที่มีช่องว่างทำให้บันทึกย้ายไม่ได้ เพิ่มค้นหารายชื่อโรงเรียน สพฐ. และเก็บรหัสสถานศึกษา 10 หลัก  
   อ้างอิง: [#117](https://github.com/SATTASAI/banpadeng-school-db/pull/117), [#118](https://github.com/SATTASAI/banpadeng-school-db/pull/118)

10. **เพิ่มการจัดสอนแทนทั้งวันและปรับคำสั่ง** — เสนอครูหลายคนทุกคาบในครั้งเดียว ตรวจชนก่อนบันทึกทั้งชุด กระจายภาระและใช้ครูต่างช่วงชั้นเมื่อจำเป็น ปรับคำสั่ง Word/PDF ให้มีเหตุจากใบลา ข้อความอ้างอิง ลายเซ็น ผอ. และเลขไทย เพิ่มคำสั่งรวมและจุดแสดงการลาบนปฏิทิน  
   อ้างอิง: [#120](https://github.com/SATTASAI/banpadeng-school-db/pull/120), [#121](https://github.com/SATTASAI/banpadeng-school-db/pull/121), [#126](https://github.com/SATTASAI/banpadeng-school-db/pull/126), [#119](https://github.com/SATTASAI/banpadeng-school-db/pull/119)

11. **เพิ่มระบบทุนการศึกษา** — แยกประเภททุนและปีการศึกษา นำเข้า PDF/OCR พร้อมจับคู่นักเรียน รองรับแบบ กสศ./ทุนอุดหนุน ตรวจทานก่อนบันทึก ส่งออก PDF/Excel และบันทึกการรับทุนครั้งที่ 1–3 ต่อปี พร้อมจัดการข้อมูลปีเก่าอัตโนมัติตามการเปลี่ยนปีที่เปิดใช้  
   อ้างอิง: [#129](https://github.com/SATTASAI/banpadeng-school-db/pull/129), [#130](https://github.com/SATTASAI/banpadeng-school-db/pull/130), [#131](https://github.com/SATTASAI/banpadeng-school-db/pull/131), [#132](https://github.com/SATTASAI/banpadeng-school-db/pull/132), [#133](https://github.com/SATTASAI/banpadeng-school-db/pull/133), [#134](https://github.com/SATTASAI/banpadeng-school-db/pull/134)

12. **เพิ่มบันทึกความดีและการพบเงิน** — บันทึก 2 งานย่อย แยกสี มีสถิติ แนบภาพใน Drive เชื่อมเพิ่มคะแนนพฤติกรรม ส่งออก PDF/XLSX และปรับการใช้งานมือถือ  
   อ้างอิง: [#135](https://github.com/SATTASAI/banpadeng-school-db/pull/135), [#136](https://github.com/SATTASAI/banpadeng-school-db/pull/136), [#156](https://github.com/SATTASAI/banpadeng-school-db/pull/156), [#157](https://github.com/SATTASAI/banpadeng-school-db/pull/157)

13. **เพิ่มแฟ้มผลงานและการอบรมครู** — ครูบันทึกผลงานและรายงานอบรมจากบัญชีของฉัน แนบภาพ/PDF ใน Drive ฝ่ายบุคคลเปิดดูและดาวน์โหลดรายไฟล์หรือ ZIP ตามตัวกรอง  
   อ้างอิง: [#141](https://github.com/SATTASAI/banpadeng-school-db/pull/141), [#142](https://github.com/SATTASAI/banpadeng-school-db/pull/142), [#143](https://github.com/SATTASAI/banpadeng-school-db/pull/143)

14. **ปรับหน้าติดตามนิเทศ** — แก้ข้อความในตารางนัดซ้อนกัน จัดการ์ดมือถือ และเรียงงานรอผู้บริหารรับนิเทศไว้ด้านบน  
   อ้างอิง: [#151](https://github.com/SATTASAI/banpadeng-school-db/pull/151), [#160](https://github.com/SATTASAI/banpadeng-school-db/pull/160), [#161](https://github.com/SATTASAI/banpadeng-school-db/pull/161)

15. **เพิ่มทางลัดงานครูและแฟ้ม PA** — เพิ่มปุ่มอัปโหลดแผนการสอนในบัญชีของฉัน และช่องเก็บลิงก์ในแฟ้ม PA  
   อ้างอิง: [#152](https://github.com/SATTASAI/banpadeng-school-db/pull/152), [#155](https://github.com/SATTASAI/banpadeng-school-db/pull/155)

16. **ปรับหน้าจัดการผู้ใช้และสิทธิ์** — ปรับการ์ดมือถือและการกดค้างจัดการบัญชี เรียงผู้รอสิทธิ์ก่อน แสดงสถานะกำลังโหลด/โหลดไม่สำเร็จ โดยรวมการทดลองและย้อนรูปแบบในสัปดาห์เดียวเป็นรายการเดียว  
   อ้างอิง: [#158](https://github.com/SATTASAI/banpadeng-school-db/pull/158), [#159](https://github.com/SATTASAI/banpadeng-school-db/pull/159), [#166](https://github.com/SATTASAI/banpadeng-school-db/pull/166), [#167](https://github.com/SATTASAI/banpadeng-school-db/pull/167)

17. **เพิ่มจุดแดงติดตามงานค้างทั้งระบบ** — ปรับการ์ดลาและจุดแดงให้ค้างจนพิจารณาเสร็จ ขยายการนับงานค้างตามสิทธิ์ไปยังเมนู การ์ด แท็บ และแถบล่าง อัปเดตเมื่อทำรายการและทุก 60 วินาที  
   อ้างอิง: [#162](https://github.com/SATTASAI/banpadeng-school-db/pull/162), [#163](https://github.com/SATTASAI/banpadeng-school-db/pull/163), [#164](https://github.com/SATTASAI/banpadeng-school-db/pull/164), [#165](https://github.com/SATTASAI/banpadeng-school-db/pull/165)

18. **เพิ่มแจ้งเตือนต่ออายุใบประกอบวิชาชีพ** — แจ้งเจ้าของข้อมูลที่เหลือน้อยกว่า 90 วันหรือหมดอายุ ผ่าน LINE และ School Notify วันละครั้ง เริ่ม 08:00 เวลาไทย ป้องกันส่งซ้ำ หยุดเมื่ออัปเดตวันหมดอายุเป็นอย่างน้อย 90 วัน และใช้ปุ่มต่ออายุไป KSP Self-Service โดยตรง  
   อ้างอิง: [#169](https://github.com/SATTASAI/banpadeng-school-db/pull/169), [#170](https://github.com/SATTASAI/banpadeng-school-db/pull/170)

## หมายเหตุประกอบประวัติ

- ระบบประเมิน PA/ครูผู้ช่วยใน Patch 0.5 มีข้อจำกัดของเกณฑ์ตั้งต้นตาม PR #21 และ #28 ต้องตรวจเทียบเกณฑ์ที่โรงเรียนใช้ การเพิ่มระบบไม่ได้รับรองว่าเกณฑ์ทุกชุดพร้อมประเมินจริง
- ขั้นอนุมัติใบลาใน Patch 1.0 เคยเพิ่มปุ่มรับทราบและอนุมัติ ก่อนถูกเปลี่ยนใน PR #103 ให้ฝ่ายบุคคลรับทราบก่อน จึงสรุปเป็นผลสุดท้ายเดียวกัน
- PR #88 เคยให้แก้ชื่อบัญชี ก่อน PR #89 ย้อนและเปลี่ยนเป็นแก้ชื่อทะเบียนบุคลากร สรุปจึงไม่ถือว่าการแก้ชื่อบัญชียังเปิดใช้งานจากชุดนี้
- การแจ้งเตือนใบประกอบวิชาชีพใน PR #169 ผ่านการทดสอบเฉพาะส่วนตามคำอธิบาย PR แต่ยังไม่ยืนยันการส่งถึงบัญชีจริงบน production ในเอกสาร PR นั้น

## ภาคผนวก — รายการ PR ครบทุกหมายเลขที่ merge

ตารางนี้ใช้ตรวจสอบความครอบคลุม โดยจำนวน PR ไม่ใช่จำนวนรายการอัปเดต

| PR | วันที่ merge เวลาไทย | รายการ |
|---|---|---|
| [#1](https://github.com/SATTASAI/banpadeng-school-db/pull/1) | 2026-09-19 | เพิ่มหน้าสถานะระบบสำหรับผู้ดูแล |
| [#2](https://github.com/SATTASAI/banpadeng-school-db/pull/2) | 2026-09-19 | เพิ่มปุ่มส่งออกสำเนาฐานข้อมูล D1 สำหรับผู้ดูแลระบบ |
| [#3](https://github.com/SATTASAI/banpadeng-school-db/pull/3) | 2026-09-19 | แสดงรหัสข้อผิดพลาดที่ปลอดภัยเมื่อส่งออก D1 ไม่สำเร็จ |
| [#4](https://github.com/SATTASAI/banpadeng-school-db/pull/4) | 2026-09-19 | แสดงเหตุผลส่งออก D1 ที่ HTTP 200 แต่ผลภายในล้มเหลว |
| [#5](https://github.com/SATTASAI/banpadeng-school-db/pull/5) | 2026-09-19 | แก้สำรอง D1 ล้มเหลวเมื่อส่งออกเสร็จแล้ว |
| [#6](https://github.com/SATTASAI/banpadeng-school-db/pull/6) | 2026-09-19 | Verify D1 backups in an isolated SQLite database |
| [#7](https://github.com/SATTASAI/banpadeng-school-db/pull/7) | 2026-09-19 | Add admin Drive attachment audit |
| [#8](https://github.com/SATTASAI/banpadeng-school-db/pull/8) | 2026-09-19 | Report active Cloudflare Worker deployment in GitHub Actions |
| [#9](https://github.com/SATTASAI/banpadeng-school-db/pull/9) | 2026-09-19 | Show Cloudflare deployment origin in status check |
| [#10](https://github.com/SATTASAI/banpadeng-school-db/pull/10) | 2026-09-19 | Add offline Google Drive backup and restore drill |
| [#11](https://github.com/SATTASAI/banpadeng-school-db/pull/11) | 2026-09-19 | Limit sensitive data in student and personnel directories |
| [#12](https://github.com/SATTASAI/banpadeng-school-db/pull/12) | 2026-09-20 | Add per-student learner analysis and A4 classroom printing |
| [#13](https://github.com/SATTASAI/banpadeng-school-db/pull/13) | 2026-09-20 | Bundle TH SarabunPSK for learner analysis A4 printing |
| [#14](https://github.com/SATTASAI/banpadeng-school-db/pull/14) | 2026-09-20 | Add grade selection to learner analysis |
| [#15](https://github.com/SATTASAI/banpadeng-school-db/pull/15) | 2026-09-20 | Restrict learner analysis to assigned classrooms and improve long printouts |
| [#16](https://github.com/SATTASAI/banpadeng-school-db/pull/16) | 2026-09-21 | เพิ่ม API ซิงค์ข้อมูลหลักไปยัง BPD Timetable |
| [#18](https://github.com/SATTASAI/banpadeng-school-db/pull/18) | 2026-10-06 | เพิ่มระบบจัดตารางสอนอัตโนมัติในฝ่ายวิชาการ |
| [#19](https://github.com/SATTASAI/banpadeng-school-db/pull/19) | 2026-10-06 | แก้หน้าจัดตารางสอนค้างระหว่างโหลดข้อมูล |
| [#20](https://github.com/SATTASAI/banpadeng-school-db/pull/20) | 2026-10-06 | Use teacher timetable workflow for Excel import and automatic scheduling |
| [#21](https://github.com/SATTASAI/banpadeng-school-db/pull/21) | 2026-10-18 | เพิ่มระบบประเมินผลการปฏิบัติงาน PA/ครูผู้ช่วย และโดเมน evaluate |
| [#22](https://github.com/SATTASAI/banpadeng-school-db/pull/22) | 2026-10-18 | จำกัดคะแนนกรรมการรายอื่นจาก session ผู้ทรงคุณวุฒิภายนอก |
| [#23](https://github.com/SATTASAI/banpadeng-school-db/pull/23) | 2026-10-18 | ปรับหน้าเกณฑ์และเส้นทาง evaluate ให้ตรงกับ Cloudflare Assets |
| [#24](https://github.com/SATTASAI/banpadeng-school-db/pull/24) | 2026-10-18 | เชื่อมบัญชีและผลกับ evaluatesystem ที่แยก repo และ Worker |
| [#25](https://github.com/SATTASAI/banpadeng-school-db/pull/25) | 2026-10-18 | คงรูปแบบหน้าผลประเมินในฝ่ายบุคลากร |
| [#26](https://github.com/SATTASAI/banpadeng-school-db/pull/26) | 2026-10-18 | ตัดหน้ายืนยันบัญชีซ้ำก่อนเข้าระบบประเมิน |
| [#27](https://github.com/SATTASAI/banpadeng-school-db/pull/27) | 2026-10-18 | แก้ฟอร์มเชื่อมบัญชีค้างที่ authorize จาก Origin null |
| [#28](https://github.com/SATTASAI/banpadeng-school-db/pull/28) | 2026-10-18 | เพิ่มสรุป PA/ครูผู้ช่วยและดาวน์โหลด PDF ในฝ่ายบุคคล |
| [#29](https://github.com/SATTASAI/banpadeng-school-db/pull/29) | 2026-10-18 | Notify personnel deputy when teacher submits leave, without early approval rights |
| [#30](https://github.com/SATTASAI/banpadeng-school-db/pull/30) | 2026-10-18 | ส่ง LINE แจ้งใบลาให้รอง ผอ. อย่างต่อเนื่อง |
| [#31](https://github.com/SATTASAI/banpadeng-school-db/pull/31) | 2026-10-18 | ใช้ LINE ที่จับคู่เดิมของบุคลากรในการแจ้งใบลา |
| [#32](https://github.com/SATTASAI/banpadeng-school-db/pull/32) | 2026-10-18 | Show actual LINE delivery state for each leave recipient |
| [#33](https://github.com/SATTASAI/banpadeng-school-db/pull/33) | 2026-10-18 | Diagnose production notification feed failure for leave delivery |
| [#34](https://github.com/SATTASAI/banpadeng-school-db/pull/34) | 2026-10-18 | Fix D1 notification query blocking leave LINE delivery |
| [#35](https://github.com/SATTASAI/banpadeng-school-db/pull/35) | 2026-10-18 | Verify linked leave recipients against current LINE OA |
| [#36](https://github.com/SATTASAI/banpadeng-school-db/pull/36) | 2026-10-18 | Configurable leave LINE messages with passwordless read-only links |
| [#37](https://github.com/SATTASAI/banpadeng-school-db/pull/37) | 2026-10-19 | Allow only superadmin to configure leave LINE message text |
| [#38](https://github.com/SATTASAI/banpadeng-school-db/pull/38) | 2026-10-19 | Add leave reason and dates to LINE message settings |
| [#39](https://github.com/SATTASAI/banpadeng-school-db/pull/39) | 2026-10-19 | Add teacher phone to leave LINE message settings |
| [#40](https://github.com/SATTASAI/banpadeng-school-db/pull/40) | 2026-10-21 | เพิ่มระบบลงทะเบียนนิเทศ (นิเทศการสอน / นิเทศห้องเรียน) |
| [#41](https://github.com/SATTASAI/banpadeng-school-db/pull/41) | 2026-10-21 | ความปลอดภัยบัญชี: อุปกรณ์ แจ้งเตือนผิดปกติ กันบอท security headers |
| [#42](https://github.com/SATTASAI/banpadeng-school-db/pull/42) | 2026-10-21 | บัญชีผู้ชมภายนอก (ดูอย่างเดียว) |
| [#43](https://github.com/SATTASAI/banpadeng-school-db/pull/43) | 2026-10-21 | LINE OA: ความทนทานของการส่งแจ้งเตือน |
| [#44](https://github.com/SATTASAI/banpadeng-school-db/pull/44) | 2026-10-21 | ย้ายงานนิเทศจากฝ่ายบุคคลไปฝ่ายวิชาการ และเพิ่มเมนูประเมินผลการนิเทศใน… |
| [#45](https://github.com/SATTASAI/banpadeng-school-db/pull/45) | 2026-10-21 | ย้ายงานนิเทศไปฝ่ายวิชาการ + เมนูประเมินผลการนิเทศ (ฝ่ายบริหาร) |
| [#46](https://github.com/SATTASAI/banpadeng-school-db/pull/46) | 2026-10-21 | ตั้งค่าผู้อนุมัติ: เพิ่มเจ้าหน้าที่การเงิน 2 ตำแหน่ง |
| [#47](https://github.com/SATTASAI/banpadeng-school-db/pull/47) | 2026-10-22 | ฝ่ายบุคคล: สถิติวันลา/สอนแทน · ระบบสนับสนุน: แจ้งซ่อม + ขอเบิกจ่ายฯ · ฝ่ายงบประมาณ: บันทึกเบิกจ่ายฯ · กันส่งซ้ำ LINE |
| [#48](https://github.com/SATTASAI/banpadeng-school-db/pull/48) | 2026-10-22 | ฝ่ายบุคคล: ย้ายเมนูจัดสอนแทน · โหมดมุมมองบุคคลอื่น · โครงการใช้ต่อได้ตลอดภาคเรียนที่ 2 |
| [#49](https://github.com/SATTASAI/banpadeng-school-db/pull/49) | 2026-10-22 | แดชบอร์ดกระชับด้วยแท็บ · สถิติมาเรียนซิงค์จากระบบ grades |
| [#50](https://github.com/SATTASAI/banpadeng-school-db/pull/50) | 2026-10-23 | นิเทศ: สลับตารางเลือกคาบ + แก้ error ผู้มีสิทธิ์ประเมิน |
| [#51](https://github.com/SATTASAI/banpadeng-school-db/pull/51) | 2026-10-28 | ชื่อคนในตารางอยู่บรรทัดเดียว |
| [#52](https://github.com/SATTASAI/banpadeng-school-db/pull/52) | 2026-10-28 | แดชบอร์ด: ตัวเลขภาพรวมแผงเดียว |
| [#53](https://github.com/SATTASAI/banpadeng-school-db/pull/53) | 2026-10-28 | อัปเดต privacy policy และ terms of service |
| [#54](https://github.com/SATTASAI/banpadeng-school-db/pull/54) | 2026-10-28 | Dashboard: ปฏิทินปฏิบัติงาน (วันหยุดจากระบบ grades) |
| [#55](https://github.com/SATTASAI/banpadeng-school-db/pull/55) | 2026-10-28 | Dashboard: ย้ายปฏิทินปฏิบัติงานไปบนสุดของหน้าภาพรวม |
| [#56](https://github.com/SATTASAI/banpadeng-school-db/pull/56) | 2026-10-29 | ปฏิทินปฏิบัติงาน: วันกิจกรรม (สีเขียว) |
| [#57](https://github.com/SATTASAI/banpadeng-school-db/pull/57) | 2026-10-29 | บัญชีของฉัน: แก้ข้อมูลส่วนตัว + ปุ่มเลือกวิทยฐานะ |
| [#58](https://github.com/SATTASAI/banpadeng-school-db/pull/58) | 2026-10-29 | นิเทศ: จำกัดคาบละไม่เกิน 3 คำขอ |
| [#59](https://github.com/SATTASAI/banpadeng-school-db/pull/59) | 2026-10-29 | นิเทศ: แก้ปัญหาที่อาจเกิดระหว่างใช้งาน |
| [#60](https://github.com/SATTASAI/banpadeng-school-db/pull/60) | 2026-10-29 | นิเทศ: เตือนวันกิจกรรม + ปฏิทินการจองในหน้าผลการนิเทศ |
| [#61](https://github.com/SATTASAI/banpadeng-school-db/pull/61) | 2026-10-29 | เปลี่ยนชื่อเมนู นิเทศและคุณภาพ → ประกันคุณภาพ |
| [#62](https://github.com/SATTASAI/banpadeng-school-db/pull/62) | 2026-10-29 | เปลี่ยนเมนูผลการนิเทศเป็นงานนิเทศภายใน และรวมเมนูผู้มีสิทธิ์ประเมิน |
| [#63](https://github.com/SATTASAI/banpadeng-school-db/pull/63) | 2026-10-29 | รวมนิเทศการสอนและห้องเรียนเป็นแบบประเมินเดียว |
| [#64](https://github.com/SATTASAI/banpadeng-school-db/pull/64) | 2026-10-29 | คำเตือนจองชนวันกิจกรรมเป็น pop up |
| [#65](https://github.com/SATTASAI/banpadeng-school-db/pull/65) | 2026-10-29 | จุดแดงที่เมนูเมื่อมีงานใหม่ |
| [#66](https://github.com/SATTASAI/banpadeng-school-db/pull/66) | 2026-10-29 | กันส่งงานเดิมซ้ำ และกดส่ง-ยกเลิกสลับไปมา |
| [#67](https://github.com/SATTASAI/banpadeng-school-db/pull/67) | 2026-10-30 | นิเทศ: ปุ่มพิมพ์เอกสาร PDF/Word (ฝ่ายวิชาการ) |
| [#68](https://github.com/SATTASAI/banpadeng-school-db/pull/68) | 2026-10-30 | สถิติวันลา: เห็นเฉพาะของตนเอง (ยกเว้นหัวหน้าฝ่ายบุคคล/ผู้บริหาร/superadmin) |
| [#69](https://github.com/SATTASAI/banpadeng-school-db/pull/69) | 2026-10-30 | เพิ่มเจ้าหน้าที่พัสดุ 2 |
| [#70](https://github.com/SATTASAI/banpadeng-school-db/pull/70) | 2026-10-30 | รวมข้อมูลครูเดิมกับบัญชีที่สมัครอัตโนมัติ |
| [#71](https://github.com/SATTASAI/banpadeng-school-db/pull/71) | 2026-10-30 | นิเทศ: วงกลมสีช่วงชั้นมุมบนขวาการ์ด |
| [#72](https://github.com/SATTASAI/banpadeng-school-db/pull/72) | 2026-10-30 | บันทึกขออนุมัติดำเนินโครงการ/ใช้เงิน + ขั้นลงนาม 6 ขั้น |
| [#73](https://github.com/SATTASAI/banpadeng-school-db/pull/73) | 2026-10-30 | อาคารสถานที่: เพิ่ม/แก้ไข/ปิดใช้งานรายการสถานที่ |
| [#74](https://github.com/SATTASAI/banpadeng-school-db/pull/74) | 2026-10-30 | ป่าเด็งโมเดล: แบบรายงานตามแบบฟอร์ม + ดาวน์โหลด PDF/Word |
| [#75](https://github.com/SATTASAI/banpadeng-school-db/pull/75) | 2026-10-30 | ป่าเด็งโมเดล: ลายเซ็นครู (ตัดพื้นหลัง/ทำเส้นเข้ม) ในแบบรายงาน |
| [#76](https://github.com/SATTASAI/banpadeng-school-db/pull/76) | 2026-10-30 | ป่าเด็งโมเดล: แก้การตัดพื้นหลังลายเซ็น |
| [#77](https://github.com/SATTASAI/banpadeng-school-db/pull/77) | 2026-10-30 | โครงการทุกฝ่าย: การ์ดอ่านง่าย + เอกสารโครงการ (Drive) |
| [#78](https://github.com/SATTASAI/banpadeng-school-db/pull/78) | 2026-10-30 | ล้างข้อมูลทดสอบ: ตรวจพบเมนู/ตารางใหม่อัตโนมัติ |
| [#79](https://github.com/SATTASAI/banpadeng-school-db/pull/79) | 2026-10-31 | เมนูฝ่ายงาน: เห็นเฉพาะฝ่ายของตน + ครูอนุบาลเห็นปฐมวัย |
| [#80](https://github.com/SATTASAI/banpadeng-school-db/pull/80) | 2026-10-31 | จัดสอนแทน: ไม่มีใบลา, ยกเลิก/เปลี่ยนครู, แจ้งยกเลิก, คาบสอนแทนของฉัน |
| [#81](https://github.com/SATTASAI/banpadeng-school-db/pull/81) | 2026-10-31 | จัดสอนแทน: ระบบเสนอครูอัตโนมัติ ช่วงชั้น สิทธิ์สถิติ และอัปเดตตามตารางสอน |
| [#82](https://github.com/SATTASAI/banpadeng-school-db/pull/82) | 2026-10-31 | เมนูประกันอุบัติเหตุ (ระบบสนับสนุน) |
| [#83](https://github.com/SATTASAI/banpadeng-school-db/pull/83) | 2026-10-31 | ประกันอุบัติเหตุ: ตารางกระชับ |
| [#84](https://github.com/SATTASAI/banpadeng-school-db/pull/84) | 2026-10-31 | ประกันอุบัติเหตุ: ปุ่มพิมพ์ Word/PDF |
| [#85](https://github.com/SATTASAI/banpadeng-school-db/pull/85) | 2026-10-31 | ประกันอุบัติเหตุ: จำกัดสิทธิ์ครูประจำชั้น |
| [#86](https://github.com/SATTASAI/banpadeng-school-db/pull/86) | 2026-10-31 | บัญชีของฉัน: ปุ่มอัพโหลดสื่อการสอน |
| [#87](https://github.com/SATTASAI/banpadeng-school-db/pull/87) | 2026-10-31 | เพิ่มเมนูธนาคารโรงเรียนใต้ภาพกิจกรรม |
| [#88](https://github.com/SATTASAI/banpadeng-school-db/pull/88) | 2026-10-31 | หน้าบัญชีของฉัน: แก้ชื่อ–นามสกุลของตัวเองได้ |
| [#89](https://github.com/SATTASAI/banpadeng-school-db/pull/89) | 2026-10-31 | ย้อน #88 และให้แก้ชื่อในทะเบียนบุคลากรที่หน้าบัญชีของฉัน |
| [#90](https://github.com/SATTASAI/banpadeng-school-db/pull/90) | 2026-10-31 | ฝ่ายวิชาการ: แผนการจัดการเรียนการสอน |
| [#91](https://github.com/SATTASAI/banpadeng-school-db/pull/91) | 2026-11-01 | ตารางสอน: เมนูดูตารางรวม + ตารางสอนของฉัน |
| [#92](https://github.com/SATTASAI/banpadeng-school-db/pull/92) | 2026-11-01 | ตารางสอน: ส่งออก PDF |
| [#93](https://github.com/SATTASAI/banpadeng-school-db/pull/93) | 2026-11-01 | ตารางสอน: พักกลางวัน + เวลาคาบ + PDF เล็กลง |
| [#94](https://github.com/SATTASAI/banpadeng-school-db/pull/94) | 2026-11-01 | แก้ไขตารางรายคาบ: พักกลางวัน + เวลาคาบ |
| [#95](https://github.com/SATTASAI/banpadeng-school-db/pull/95) | 2026-11-01 | ตารางสอน: แก้ข้อความทับซ้อน |
| [#96](https://github.com/SATTASAI/banpadeng-school-db/pull/96) | 2026-11-02 | กำหนดสิทธิ์ลาทั่วไปและลาอนุโลมแยกกลุ่มละ 2 ครั้งต่อเทอม |
| [#97](https://github.com/SATTASAI/banpadeng-school-db/pull/97) | 2026-11-02 | รับทราบใบลาแล้วส่งต่อ ผอ. และรอง ผอ. อัตโนมัติ ให้ ผอ. อนุมัติทันที |
| [#98](https://github.com/SATTASAI/banpadeng-school-db/pull/98) | 2026-11-02 | เพิ่มเมนูอนุมัติการลาและให้ ผอ. มอบสิทธิ์แก่รอง ผอ. รายคน |
| [#99](https://github.com/SATTASAI/banpadeng-school-db/pull/99) | 2026-11-02 | แสดงข้อมูลลาเดิมทุกสถานะและให้แอดมินดูหน้าอนุมัติการลา |
| [#100](https://github.com/SATTASAI/banpadeng-school-db/pull/100) | 2026-11-02 | เพิ่มปุ่มรับทราบและอนุมัติใบลาเพื่อบันทึกสถิติทันที |
| [#101](https://github.com/SATTASAI/banpadeng-school-db/pull/101) | 2026-11-03 | นับวันลาเฉพาะวันทำงาน ไม่รวมเสาร์ อาทิตย์ และวันหยุด |
| [#102](https://github.com/SATTASAI/banpadeng-school-db/pull/102) | 2026-11-03 | เพิ่มลายเซ็นพื้นใสและแยกลาจริง/ลาอนุโลม พร้อมปรับใบลา Word/PDF |
| [#103](https://github.com/SATTASAI/banpadeng-school-db/pull/103) | 2026-11-04 | แก้ระบบการลา (ข้อ 1–3, 5–12 จากการตรวจ) |
| [#104](https://github.com/SATTASAI/banpadeng-school-db/pull/104) | 2026-11-04 | หน้าการลา: เลือกการ์ดก่อนกรอกใบลา + สีการ์ด |
| [#105](https://github.com/SATTASAI/banpadeng-school-db/pull/105) | 2026-11-04 | เพิ่มเมนูศิลปหัตถกรรม (สีส้ม) ใต้ธนาคารโรงเรียน |
| [#106](https://github.com/SATTASAI/banpadeng-school-db/pull/106) | 2026-11-04 | จำกัดนำเข้าข้อมูลเฉพาะ superadmin |
| [#107](https://github.com/SATTASAI/banpadeng-school-db/pull/107) | 2026-11-04 | ทะเบียนบุคลากร: ปุ่มดาวน์โหลด Excel |
| [#108](https://github.com/SATTASAI/banpadeng-school-db/pull/108) | 2026-11-04 | ทะเบียนบุคลากร: เรียงตามตำแหน่ง/วิทยฐานะ + ตำแหน่งบุคลากรทางการศึกษา |
| [#109](https://github.com/SATTASAI/banpadeng-school-db/pull/109) | 2026-11-04 | สิทธิ์การใช้งาน: บทบาทบุคลากรทางการศึกษา |
| [#110](https://github.com/SATTASAI/banpadeng-school-db/pull/110) | 2026-11-04 | เพิ่มไอคอน Home screen + favicon + manifest |
| [#111](https://github.com/SATTASAI/banpadeng-school-db/pull/111) | 2026-11-04 | ใบลา: เค้าโครงตามแบบฟอร์มโรงเรียน + Thai distribute |
| [#112](https://github.com/SATTASAI/banpadeng-school-db/pull/112) | 2026-11-04 | ใบลา: แก้ดาวน์โหลด PDF ไม่ได้ |
| [#113](https://github.com/SATTASAI/banpadeng-school-db/pull/113) | 2026-11-04 | ตารางสอน: เพิ่มแท็บครูว่าง |
| [#114](https://github.com/SATTASAI/banpadeng-school-db/pull/114) | 2026-11-04 | ป่าเด็งโมเดล 2 ครั้ง/ภาค + ลายเซ็นผู้อนุมัติแบบล็อค |
| [#115](https://github.com/SATTASAI/banpadeng-school-db/pull/115) | 2026-11-04 | ใบลา: 1 หน้า ไม่ตกขอบ + ลายเซ็นผู้บริหาร |
| [#116](https://github.com/SATTASAI/banpadeng-school-db/pull/116) | 2026-11-04 | เพิ่มเมนู รายงานพฤติกรรม (SSO) |
| [#117](https://github.com/SATTASAI/banpadeng-school-db/pull/117) | 2026-11-04 | fix: บันทึกย้ายออกไม่ได้เพราะชื่อเว้นวรรคไม่ตรง |
| [#118](https://github.com/SATTASAI/banpadeng-school-db/pull/118) | 2026-11-04 | เพิ่มรายชื่อโรงเรียน สพฐ. และรหัสสถานศึกษาในทะเบียนย้าย |
| [#119](https://github.com/SATTASAI/banpadeng-school-db/pull/119) | 2026-11-04 | สอนแทน: คำสั่งรวม + จุดลาบนปฏิทิน; ครูฝ่ายบุคคลดูคำร้องขอลาได้ |
| [#120](https://github.com/SATTASAI/banpadeng-school-db/pull/120) | 2026-11-04 | ปรับแบบฟอร์มคำสั่งสอนแทน: สาเหตุจากใบลา อ้างอิง พ.ร.บ. ลายเซ็น ผอ. |
| [#121](https://github.com/SATTASAI/banpadeng-school-db/pull/121) | 2026-11-04 | คำสั่งสอนแทน: ใช้เลขไทยทั้งฟอร์ม |
| [#122](https://github.com/SATTASAI/banpadeng-school-db/pull/122) | 2026-11-04 | หน้าบุคลากร: Superadmin แก้คำนำหน้า ชื่อ นามสกุลได้ |
| [#123](https://github.com/SATTASAI/banpadeng-school-db/pull/123) | 2026-11-05 | แก้ ผอ. อนุมัติการลาไม่ได้ (ลายเซ็นทำให้คำสั่งเกิน 100 KB) |
| [#124](https://github.com/SATTASAI/banpadeng-school-db/pull/124) | 2026-11-05 | เก็บใบลา PDF ที่พิจารณาแล้วลง Google Drive |
| [#125](https://github.com/SATTASAI/banpadeng-school-db/pull/125) | 2026-11-05 | LINE แจ้งเตือนการลา: ลิงก์ ผอ. เข้าหน้ากดอนุมัติโดยตรง |
| [#126](https://github.com/SATTASAI/banpadeng-school-db/pull/126) | 2026-11-05 | จัดสอนแทนทั้งวัน (หลายคนพร้อมกัน) |
| [#127](https://github.com/SATTASAI/banpadeng-school-db/pull/127) | 2026-11-05 | เปิดนำเข้าข้อมูลประกันให้ครูผู้รับผิดชอบและ Superadmin |
| [#128](https://github.com/SATTASAI/banpadeng-school-db/pull/128) | 2026-11-05 | นำเข้าข้อมูลรองรับ xlsx/csv/json · ประกันทั้งโรงเรียน |
| [#129](https://github.com/SATTASAI/banpadeng-school-db/pull/129) | 2026-11-05 | เพิ่มระบบข้อมูลทุนการศึกษา (ระบบสนับสนุน) |
| [#130](https://github.com/SATTASAI/banpadeng-school-db/pull/130) | 2026-11-05 | แก้หน้าต่างทุนการศึกษาซ้อนกัน |
| [#131](https://github.com/SATTASAI/banpadeng-school-db/pull/131) | 2026-11-05 | ทุนการศึกษา: รองรับแบบฟอร์ม กสศ. + แยกปุ่มนำเข้าตามทุน |
| [#132](https://github.com/SATTASAI/banpadeng-school-db/pull/132) | 2026-11-05 | ทุนการศึกษา: ส่งออก PDF / Excel |
| [#133](https://github.com/SATTASAI/banpadeng-school-db/pull/133) | 2026-11-05 | ทุนการศึกษา: รองรับแบบฟอร์มทุนอุดหนุน |
| [#134](https://github.com/SATTASAI/banpadeng-school-db/pull/134) | 2026-11-05 | ทุนการศึกษา: ครั้งที่ 1–3 ต่อปี + ล้างปีเก่าอัตโนมัติ |
| [#135](https://github.com/SATTASAI/banpadeng-school-db/pull/135) | 2026-11-05 | เพิ่มเมนู บันทึกความดี (บันทึกความดี + บันทึกการเจอเงิน) |
| [#136](https://github.com/SATTASAI/banpadeng-school-db/pull/136) | 2026-11-05 | บันทึกความดี: แยกสีงานย่อย ฟ้า/ชมพู |
| [#137](https://github.com/SATTASAI/banpadeng-school-db/pull/137) | 2026-11-06 | ย้ายปุ่มบัญชีของฉันไปมุมขวาบน |
| [#138](https://github.com/SATTASAI/banpadeng-school-db/pull/138) | 2026-11-06 | ปุ่ม View as มุมขวาบน + แสดงชื่อ/สถานะ |
| [#139](https://github.com/SATTASAI/banpadeng-school-db/pull/139) | 2026-11-06 | ปรับการ์ดผู้อนุมัติให้กระชับ + เอาเมนูรายงานออก |
| [#140](https://github.com/SATTASAI/banpadeng-school-db/pull/140) | 2026-11-06 | ย้ายหัวข้อนำเข้าข้อมูลไปล่างสุดของเมนู |
| [#141](https://github.com/SATTASAI/banpadeng-school-db/pull/141) | 2026-11-06 | เพิ่มเมนูผลงานครูและอบรมครู (ฝ่ายบุคคล) |
| [#142](https://github.com/SATTASAI/banpadeng-school-db/pull/142) | 2026-11-06 | อบรมครู: ครูบันทึกรายงานการอบรมเอง + การ์ดแสดงผลฝ่ายบุคคล |
| [#143](https://github.com/SATTASAI/banpadeng-school-db/pull/143) | 2026-11-06 | ผลงานของฉัน/บันทึกการอบรม ที่บัญชีของฉัน + หน้ารวมข้อมูลฝ่ายบุคคล |
| [#144](https://github.com/SATTASAI/banpadeng-school-db/pull/144) | 2026-11-06 | ปรับ UX/UI บนมือถือ: โครงหลัก + แถบเมนูล่าง + สไตล์กลาง |
| [#145](https://github.com/SATTASAI/banpadeng-school-db/pull/145) | 2026-11-06 | แถบเมนูล่าง: สูงขึ้น ค้างไว้ตลอด ลูกเล่นเมื่อกด |
| [#146](https://github.com/SATTASAI/banpadeng-school-db/pull/146) | 2026-11-06 | แก้ปุ่มแจ้งเตือนในแถบเมนูล่างบนมือถือ |
| [#147](https://github.com/SATTASAI/banpadeng-school-db/pull/147) | 2026-11-06 | มือถือ: กดเมนูฝ่ายเปิดเมนูย่อย + เมนูย่อยบุคลากรในฝ่าย |
| [#148](https://github.com/SATTASAI/banpadeng-school-db/pull/148) | 2026-11-06 | แก้หน้าบัญชีของฉันล้นจอมือถือ |
| [#149](https://github.com/SATTASAI/banpadeng-school-db/pull/149) | 2026-11-06 | ลิงก์ทั้งระบบเป็นปุ่มการ์ด ไม่มีขีดเส้นใต้ |
| [#150](https://github.com/SATTASAI/banpadeng-school-db/pull/150) | 2026-11-06 | เมนูที่มีเมนูย่อย กดแล้วเปิดเมนูย่อยเท่านั้น |
| [#151](https://github.com/SATTASAI/banpadeng-school-db/pull/151) | 2026-11-06 | แก้ตารางนัดนิเทศรวมข้อความซ้อนกัน |
| [#152](https://github.com/SATTASAI/banpadeng-school-db/pull/152) | 2026-11-06 | บัญชีของฉัน: ปุ่มอัพโหลดแผนการสอน |
| [#153](https://github.com/SATTASAI/banpadeng-school-db/pull/153) | 2026-11-06 | แก้ specificity CSS ปุ่มลิงก์ |
| [#154](https://github.com/SATTASAI/banpadeng-school-db/pull/154) | 2026-11-06 | มือถือ: กันทุกหน้าเลื่อนซ้ายขวา |
| [#155](https://github.com/SATTASAI/banpadeng-school-db/pull/155) | 2026-11-06 | แฟ้ม PA: ช่องใส่ลิงก์ |
| [#156](https://github.com/SATTASAI/banpadeng-school-db/pull/156) | 2026-11-06 | บันทึกความดี/เจอเงิน: พิมพ์ PDF + XLSX |
| [#157](https://github.com/SATTASAI/banpadeng-school-db/pull/157) | 2026-11-06 | บันทึกความดี/เจอเงิน มือถือ: การ์ดย่อ + กดค้างเพื่อลบ |
| [#158](https://github.com/SATTASAI/banpadeng-school-db/pull/158) | 2026-11-06 | ผู้ใช้และสิทธิ์ มือถือ: การ์ดผู้ใช้ |
| [#159](https://github.com/SATTASAI/banpadeng-school-db/pull/159) | 2026-11-06 | ผู้ใช้และสิทธิ์ มือถือ: กดค้างเพื่อจัดการผู้ใช้ |
| [#160](https://github.com/SATTASAI/banpadeng-school-db/pull/160) | 2026-11-06 | นิเทศการ์ดมือถือ + เรียงผู้รออนุมัติบนสุด |
| [#161](https://github.com/SATTASAI/banpadeng-school-db/pull/161) | 2026-11-06 | นิเทศ: รอผู้บริหารรับนิเทศขึ้นบนสุด |
| [#162](https://github.com/SATTASAI/banpadeng-school-db/pull/162) | 2026-11-07 | การ์ดลา: ขอบนูนมินิมอล + จุดแดงเมื่อมีคำขอรอ |
| [#163](https://github.com/SATTASAI/banpadeng-school-db/pull/163) | 2026-11-07 | จุดแดงการ์ดลา ค้างจนกว่าจะอนุมัติ |
| [#164](https://github.com/SATTASAI/banpadeng-school-db/pull/164) | 2026-11-07 | การ์ดลา: เพิ่มความเข้มสี |
| [#165](https://github.com/SATTASAI/banpadeng-school-db/pull/165) | 2026-11-07 | จุดแดงงานค้างทั้งระบบ |
| [#166](https://github.com/SATTASAI/banpadeng-school-db/pull/166) | 2026-11-07 | ผู้ใช้และสิทธิ์: กลับเป็นตารางแบบเดิม |
| [#167](https://github.com/SATTASAI/banpadeng-school-db/pull/167) | 2026-11-07 | ผู้ใช้และสิทธิ์: การ์ดพอดีจอมือถือ + แจ้งเมื่อโหลดไม่สำเร็จ |
| [#168](https://github.com/SATTASAI/banpadeng-school-db/pull/168) | 2026-11-07 | หมวดแจ้งเตือนบนมือถือ: จัดช่องติ๊กให้ชิดข้อความ |
| [#169](https://github.com/SATTASAI/banpadeng-school-db/pull/169) | 2026-11-08 | แจ้งเตือนต่ออายุใบประกอบวิชาชีพทุกวัน 08:00 ผ่าน LINE และ School Notify |
| [#170](https://github.com/SATTASAI/banpadeng-school-db/pull/170) | 2026-11-08 | แทนลิงก์รายละเอียดด้วยลิงก์ต่ออายุใบประกอบวิชาชีพโดยตรง |
