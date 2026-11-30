# ระบบทดสอบ (staging)

ทดสอบงานก่อนขึ้นระบบจริง แยกจากระบบจริงทุกอย่างที่เขียนข้อมูลได้

| | ระบบจริง | ระบบทดสอบ |
|---|---|---|
| สาขา Git | `main` | `staging` |
| Worker | `banpadeng-school-db` | `banpadeng-school-db-staging` |
| โดเมน | system.banpadengschool.ac.th | system-staging.banpadengschool.ac.th |
| D1 | `banpadeng_school_db` | `banpadeng_school_db_staging` (ว่าง ไม่มีข้อมูลจริง) |
| ฐานธนาคาร / R2 | ผูก | ไม่ผูก |
| cron / LINE / Web Push | มี | ไม่มี (ไม่ตั้ง secret และ cron ว่าง) |

## ขั้นตอนทำงาน

1. แตกสาขาจาก `main` ทำงาน แล้ว merge/push เข้า `staging`
2. `.github/workflows/deploy-staging.yml` รัน test → ตั้งโครงสร้างฐาน (`schema.sql`, รันซ้ำได้) → `wrangler deploy --env staging`
3. ทดสอบที่ system-staging.banpadengschool.ac.th ผ่านแล้วค่อย merge เข้า `main` (ขึ้นระบบจริง)

## ตั้งค่าครั้งแรก (ผู้ดูแลทำเอง)

1. **GitHub secret `CLOUDFLARE_STAGING_TOKEN`** — API token ของ Cloudflare ที่มีสิทธิ์ Workers Scripts: Edit, D1: Edit, Workers Routes: Edit และ DNS: Edit ของโซน banpadengschool.ac.th
2. **สร้างสาขา `staging`** จาก `main` แล้ว push (workflow จะสร้าง Worker และผูกโดเมนให้เอง)
3. **Secret ของ Worker ทดสอบ** (Cloudflare dashboard → banpadeng-school-db-staging → Settings → Variables and Secrets)
   - `JWT_SECRET` ต้อง**ไม่ซ้ำ**กับระบบจริง (กันใช้ cookie ข้ามระบบ)
   - ถ้าจะทดสอบอัปโหลดไฟล์: `GOOGLE_DRIVE_*` และ `GOOGLE_DRIVE_FOLDER_ID` ชี้โฟลเดอร์ทดสอบแยก ห้ามใช้โฟลเดอร์จริง
   - **ห้ามตั้ง** `LINE_*`, `NOTIFY_API_KEY`, `SCHOOL_SYNC_TOKEN`, `CLOUDFLARE_D1_BACKUP_TOKEN` (กันแจ้งเตือน/ซิงก์ไปถึงระบบจริง)
4. สมัครบัญชีที่หน้า register ของระบบทดสอบ แล้วตั้งเป็น superadmin ด้วยคำสั่งกับฐานทดสอบเท่านั้น

ข้อจำกัด: ฐานทดสอบไม่มีตารางของระบบอื่น (`gr_*` ฯลฯ) ฟีเจอร์ที่อ่านข้อมูลจาก grades จะว่าง
