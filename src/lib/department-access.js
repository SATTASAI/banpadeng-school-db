// กันสิทธิ์ฝ่ายงานฝั่งเซิร์ฟเวอร์ (ทั้งหน้าเว็บและ API) — กติกาเดียวกับเมนูที่มองเห็น (visibleDepartments):
// สมาชิกฝ่าย, ผอ./รอง ผอ., admin, superadmin (และบัญชีผู้ชมภายนอกแบบดูอย่างเดียว) เข้าได้ คนนอกฝ่ายเข้าไม่ได้
// หน้าที่มีกติกาสิทธิ์ของตัวเองอยู่แล้ว (ตารางสอน ใบลา งบประมาณ นิเทศ ฯลฯ) ไม่อยู่ในไฟล์นี้ — คงกติกาเดิม
import {visibleDepartments} from '../routes/nav-visibility.js';

export const DEPARTMENT_KEYS=['academic','early_childhood','budget','personnel','general','administration'];
export const DEPARTMENT_DENIED='หน้านี้ใช้ได้เฉพาะบุคลากรในฝ่าย ผู้บริหาร และผู้ดูแลระบบ';

export async function blockedDepartments(env,user){
 if(!user?.role)return [...DEPARTMENT_KEYS];
 const v=await visibleDepartments(env,user);
 return v.all?[]:DEPARTMENT_KEYS.filter(d=>!v.departments.includes(d));
}

export async function canAccessDepartment(env,user,dept){
 if(!DEPARTMENT_KEYS.includes(dept))return true;
 return !(await blockedDepartments(env,user)).includes(dept);
}

// รายการงาน (work_records) ของฝ่ายที่เข้าไม่ได้ ยังเปิดได้ถ้าเป็นผู้สร้างหรือผู้รับผิดชอบรายการนั้น
export function workRecordAllowed(user,blocked,record){
 if(!record||!blocked.includes(record.area))return true;
 return record.created_by===user?.id||record.responsible_user_id===user?.id;
}

// หน้าเว็บของฝ่าย → ฝ่ายเจ้าของหน้า (null = ไม่ใช่หน้าของฝ่าย)
export function departmentOfPage(url){
 const path=url.pathname.replace(/\.html$/,'');
 const q=url.searchParams;
 if(path==='/department'||path==='/department-staff'){const d=q.get('dept');return DEPARTMENT_KEYS.includes(d)?d:null;}
 if(path==='/work-center'){
  if(q.get('record'))return null; // เปิดรายการเดียว (ผู้รับผิดชอบนอกฝ่าย) — API ตรวจสิทธิ์รายการเอง
  const a=q.get('area');return DEPARTMENT_KEYS.includes(a)?a:null;
 }
 return {'/personnel':'personnel','/facilities':'general'}[path]||null;
}

// API ที่เป็นของฝ่ายทั้ง endpoint (รายการที่กรองเป็นรายแถวอยู่ในตัว handler)
export function departmentOfApi(pathname,method){
 if(method!=='GET')return null;
 const staff=pathname.match(/^\/api\/department-staff\/([a-z_]+)(?:\/|$)/)?.[1];
 if(staff)return DEPARTMENT_KEYS.includes(staff)?staff:null;
 if(pathname==='/api/personnel/overview')return 'personnel';
 return null;
}

// ผู้รับผิดชอบโครงการที่อยู่นอกฝ่าย ยังเปิดหน้าโครงการของฝ่ายนั้นได้ (เห็นเฉพาะโครงการของตน)
export async function ownsProjectIn(env,user,dept){
 if(!user?.id)return false;
 const row=await env.DB.prepare(`SELECT 1 AS ok FROM project_owners po JOIN projects p ON p.id=po.project_id
  WHERE po.user_id=? AND COALESCE(p.management_area,p.department)=? LIMIT 1`).bind(user.id,dept).first().catch(()=>null);
 return !!row;
}
