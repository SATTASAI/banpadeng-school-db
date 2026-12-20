import {normalizeLeaves} from '../lib/leave-working-days.js';
import {substituteLoad,canViewPersonnelStats} from '../lib/personnel-stats.js';
import {loadStructure,validateStructure,ensureStructureSchema,canEditStructure,BANDS} from "../lib/timetable-structure.js";
import {ensureAcademicData} from "../lib/academic-data.js";
import {canManageTimetable,canViewAllTimetables} from "../lib/timetable-permissions.js";
import {handleAuto} from "./timetable-auto.js";
import {normalizeRoomName,roomNameKey} from "../lib/timetable-solver.js";
import {ensureLeaveData,executives,isDirector} from "../lib/leave-data.js";
import {signatureFor} from "../lib/signatures.js";
import {canManageSubstitutes} from "../lib/substitute-permissions.js";
import {dutyAbsences,dutyDateRanges,dutyPeriods,DUTY_PARTS} from "./official-duty.js";
import { getCurrentUser, jsonResponse } from "../lib/auth.js";
import { ensurePersonnelData, linkExistingAccounts } from "../lib/personnel-data.js";
import { teachingMaster, subjectsOfRoom, normalizeSubject } from "../lib/teaching-master.js";

const noStore = { "Cache-Control": "private, no-store" };
const reply = (data, status=200) => jsonResponse(data,status,noStore);
const validId = value => Number.isSafeInteger(Number(value)) && Number(value)>0 ? Number(value) : null;
const validDate = value => typeof value==="string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0,10)===value;
const text = (value,max=120) => typeof value==="string" ? value.trim().slice(0,max+1) : "";
const ready = new WeakSet();

async function ensureSchema(env){
  if(ready.has(env.DB))return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS timetable_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    academic_term_id INTEGER NOT NULL REFERENCES academic_terms(id),
    status TEXT NOT NULL CHECK(status IN ('draft','published','archived')),
    created_by INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT(datetime('now')),
    published_at TEXT
  )`).run();
  await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS uq_timetable_active_plan ON timetable_plans(academic_term_id,status) WHERE status IN ('draft','published')").run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS timetable_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_id INTEGER NOT NULL REFERENCES timetable_plans(id) ON DELETE CASCADE,
    grade_level TEXT NOT NULL, classroom TEXT NOT NULL,
    weekday INTEGER NOT NULL CHECK(weekday BETWEEN 1 AND 5),
    period INTEGER NOT NULL CHECK(period BETWEEN 1 AND 6),
    subject TEXT NOT NULL, teacher_id INTEGER NOT NULL REFERENCES personnel_records(id),
    room_name TEXT,
    UNIQUE(plan_id,grade_level,classroom,weekday,period)
  )`).run();
  await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS uq_timetable_teacher ON timetable_entries(plan_id,weekday,period,teacher_id)").run();
  await env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS uq_timetable_room ON timetable_entries(plan_id,weekday,period,room_name) WHERE room_name IS NOT NULL AND room_name<>''").run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS substitute_absences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    absence_date TEXT NOT NULL, teacher_id INTEGER NOT NULL REFERENCES personnel_records(id),
    reason TEXT, created_by INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT(datetime('now')),
    UNIQUE(absence_date,teacher_id)
  )`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS substitute_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    absence_id INTEGER NOT NULL REFERENCES substitute_absences(id),
    timetable_entry_id INTEGER NOT NULL REFERENCES timetable_entries(id),
    substitute_teacher_id INTEGER NOT NULL REFERENCES personnel_records(id),
    weekday INTEGER NOT NULL, period INTEGER NOT NULL, absence_date TEXT NOT NULL,
    notes TEXT, created_by INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT(datetime('now')),
    UNIQUE(absence_id,timetable_entry_id),
    UNIQUE(absence_date,period,substitute_teacher_id)
  )`).run();
  const {results:columns}=await env.DB.prepare("PRAGMA table_info(substitute_assignments)").all();
  if(!columns.some(c=>c.name==='leave_request_id')){
    try{await env.DB.prepare("ALTER TABLE substitute_assignments ADD COLUMN leave_request_id INTEGER REFERENCES leave_requests(id) ON DELETE SET NULL").run();}
    catch(e){if(!/duplicate column name/i.test(String(e)))throw e;}
  }
  // Preserve assignment IDs and references while replacing the old all-mode collision constraint.
  if(!columns.some(c=>c.name==='assignment_kind')){
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS substitute_schema_migrations(version INTEGER PRIMARY KEY)').run();
    try{await env.DB.batch([
      env.DB.prepare('INSERT INTO substitute_schema_migrations(version) VALUES(2)'),
      env.DB.prepare(`CREATE TABLE substitute_assignments_v2 (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        absence_id INTEGER NOT NULL REFERENCES substitute_absences(id),
        timetable_entry_id INTEGER NOT NULL REFERENCES timetable_entries(id),
        substitute_teacher_id INTEGER NOT NULL REFERENCES personnel_records(id),
        weekday INTEGER NOT NULL, period INTEGER NOT NULL, absence_date TEXT NOT NULL,
        notes TEXT, created_by INTEGER NOT NULL REFERENCES users(id),
        created_at TEXT NOT NULL DEFAULT(datetime('now')),
        leave_request_id INTEGER REFERENCES leave_requests(id) ON DELETE SET NULL,
        assignment_kind TEXT NOT NULL DEFAULT 'regular', special_title TEXT, unavailable_json TEXT,
        UNIQUE(absence_id,timetable_entry_id))`),
      env.DB.prepare(`INSERT INTO substitute_assignments_v2(id,absence_id,timetable_entry_id,substitute_teacher_id,weekday,period,absence_date,notes,created_by,created_at,leave_request_id)
        SELECT id,absence_id,timetable_entry_id,substitute_teacher_id,weekday,period,absence_date,notes,created_by,created_at,leave_request_id FROM substitute_assignments`),
      env.DB.prepare("UPDATE sqlite_sequence SET seq=MAX(seq,COALESCE((SELECT seq FROM sqlite_sequence WHERE name='substitute_assignments'),0)) WHERE name='substitute_assignments_v2'"),
      env.DB.prepare('DROP TABLE substitute_assignments'),
      env.DB.prepare('ALTER TABLE substitute_assignments_v2 RENAME TO substitute_assignments')
    ]);}catch(e){const migrated=await env.DB.prepare("SELECT name FROM pragma_table_info('substitute_assignments') WHERE name='assignment_kind'").first();if(!migrated)throw e;}
  }
  // Ordinary assignments still reject collisions, including collisions with a special assignment.
  for(const event of ['INSERT','UPDATE'])await env.DB.prepare(`CREATE TRIGGER IF NOT EXISTS substitute_regular_${event.toLowerCase()}
    BEFORE ${event} ON substitute_assignments WHEN NEW.assignment_kind<>'special'
    AND EXISTS(SELECT 1 FROM substitute_assignments a WHERE a.absence_date=NEW.absence_date
      AND a.period=NEW.period AND a.substitute_teacher_id=NEW.substitute_teacher_id AND a.id<>NEW.id)
    BEGIN SELECT RAISE(ABORT,'UNIQUE constraint failed: substitute_assignments collision'); END`).run();
  // บันทึกการยกเลิก/เปลี่ยนครูสอนแทน — ใช้แจ้งครูที่ถูกยกเลิก (กระดิ่ง + มือถือ) และเป็นประวัติ
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS substitute_cancellations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER NOT NULL, substitute_teacher_id INTEGER NOT NULL REFERENCES personnel_records(id),
    absence_date TEXT NOT NULL, period INTEGER NOT NULL,
    grade_level TEXT, classroom TEXT, subject TEXT, absent_name TEXT,
    action TEXT NOT NULL CHECK(action IN ('cancelled','replaced')),
    cancelled_by INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT(datetime('now'))
  )`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS substitute_manual_plans (
    absence_date TEXT NOT NULL, teacher_id INTEGER NOT NULL REFERENCES personnel_records(id),
    plan_id INTEGER NOT NULL UNIQUE REFERENCES timetable_plans(id),
    PRIMARY KEY(absence_date,teacher_id))`).run();
  ready.add(env.DB);
}

async function termById(env, id){return id&&env.DB.prepare(`SELECT t.id,t.name,t.start_date,t.end_date,y.year_be FROM academic_terms t
  JOIN academic_years y ON y.id=t.academic_year_id WHERE t.id=?`).bind(id).first();}
async function plan(env,termId,status){return env.DB.prepare("SELECT id,status,published_at FROM timetable_plans WHERE academic_term_id=? AND status=?").bind(termId,status).first();}
async function draft(env,termId,userId){
  let row=await plan(env,termId,"draft");if(row)return row;
  const published=await plan(env,termId,"published");
  await env.DB.prepare("INSERT OR IGNORE INTO timetable_plans(academic_term_id,status,created_by) VALUES (?,'draft',?)").bind(termId,userId).run();
  row=await plan(env,termId,"draft");
  if(published){
    await env.DB.prepare(`INSERT OR IGNORE INTO timetable_entries(plan_id,grade_level,classroom,weekday,period,subject,teacher_id,room_name)
      SELECT ?,grade_level,classroom,weekday,period,subject,teacher_id,room_name FROM timetable_entries WHERE plan_id=?`)
      .bind(row.id,published.id).run();
  }
  return row;
}
async function setup(env,term,canManage=false){
  // ภาระสอน (วิชา × ห้อง × ครู) จากฝ่ายวัดผล — ข้อมูลกลางที่ตารางสอนต้องยึด
  let master=await teachingMaster(env,{termId:term.id});
  if(master.unlinked.length){await linkExistingAccounts(env);master=await teachingMaster(env,{termId:term.id});}
  const [classes,teachers,published,draftPlan]=await Promise.all([
    env.DB.prepare(`SELECT grade_level,classroom,COUNT(*) AS students FROM student_enrollments
      WHERE academic_term_id=? AND status='enrolled' AND TRIM(COALESCE(grade_level,''))<>'' AND TRIM(COALESCE(classroom,''))<>''
      GROUP BY grade_level,classroom ORDER BY grade_level,classroom`).bind(term.id).all(),
    env.DB.prepare(`SELECT p.id,p.full_name,p.subjects,p.homeroom_classroom FROM personnel_records p
      LEFT JOIN users u ON u.id=p.user_id WHERE p.status='active' AND (p.user_id IS NULL OR u.role IN ('teacher','staff') OR (u.role='superadmin' AND COALESCE(p.personnel_type,'')<>'executive'))
      ORDER BY p.full_name`).all(),
    plan(env,term.id,"published"),plan(env,term.id,"draft")
  ]);
  // ครูประจำชั้น (จากระบบรายงานผลการเรียน) — ใช้เป็นผู้สอนคาบกิจกรรมพัฒนาผู้เรียนตั้งต้น
  const hasHomerooms=await env.DB.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='gr_homerooms'").first();
  const homerooms=hasHomerooms?(await env.DB.prepare(`SELECT h.grade_level,h.classroom,p.id AS personnel_id FROM gr_homerooms h
    JOIN personnel_records p ON p.user_id=h.user_id AND p.status='active' WHERE h.academic_year_id=(SELECT academic_year_id FROM academic_terms WHERE id=?) ORDER BY h.grade_level,h.classroom,p.full_name`).bind(term.id).all()).results:[];
  return reply({term,classes:classes.results,teachers:teachers.results,published,draft:draftPlan,can_manage:canManage,master,homerooms});
}
async function entries(env,term,view){
  const chosen=await plan(env,term.id,view);
  const rows=chosen?await env.DB.prepare(`SELECT e.*,p.full_name AS teacher_name FROM timetable_entries e
    JOIN personnel_records p ON p.id=e.teacher_id WHERE e.plan_id=?
    ORDER BY e.grade_level,e.classroom,e.weekday,e.period`).bind(chosen.id).all():{results:[]};
  return reply({term,plan:chosen,entries:rows.results});
}
// ตารางสอนรวม: ร่างดูได้เฉพาะผู้จัดตาราง, ตารางที่เผยแพร่ดูได้เฉพาะผู้จัดตาราง/หัวหน้าฝ่ายวิชาการ/ผู้บริหาร/ผู้ดูแลระบบ
async function guardedEntries(env,user,term,view){
  const canManage=await canManageTimetable(env,user);
  if(view==="draft"&&!canManage)return reply({error:"เฉพาะผู้จัดตารางสอนที่ดูร่างตารางได้"},403);
  if(!canManage&&!(await canViewAllTimetables(env,user)))return reply({error:"เฉพาะหัวหน้าฝ่ายวิชาการ ผู้บริหาร หรือผู้ดูแลระบบ"},403);
  return entries(env,term,view);
}
async function timetablePermissions(env,user){
  return reply({view_all:await canViewAllTimetables(env,user),manage:await canManageTimetable(env,user)});
}
// ตารางสอนของฉัน (หน้าบัญชีของฉัน): เห็นเฉพาะคาบของตนเองในตารางที่เผยแพร่
async function mySchedule(env,user,termId){
  const {results:terms}=await env.DB.prepare(`SELECT t.*,y.year_be FROM academic_terms t JOIN academic_years y ON y.id=t.academic_year_id
    ORDER BY y.year_be DESC,t.id DESC`).all();
  const term=termId?terms.find(t=>t.id===termId):(terms.find(t=>t.status==="active")||terms[0]);
  const list=terms.map(t=>({id:t.id,name:t.name,year_be:t.year_be}));
  if(!term)return reply({term:null,terms:list,entries:[]});
  const published=await plan(env,term.id,"published");
  const {results:mine}=await env.DB.prepare(`SELECT id FROM personnel_records WHERE user_id=?
    UNION SELECT personnel_id AS id FROM personnel_accounts WHERE user_id=?`).bind(user.id,user.id).all();
  const ids=mine.map(r=>r.id).filter(Boolean);
  const rows=published&&ids.length?(await env.DB.prepare(`SELECT id,grade_level,classroom,weekday,period,subject,room_name FROM timetable_entries
    WHERE plan_id=? AND teacher_id IN (${ids.map(()=>"?").join(",")}) ORDER BY weekday,period`).bind(published.id,...ids).all()).results:[];
  return reply({term:{id:term.id,name:term.name,year_be:term.year_be},terms:list,published:!!published,entries:rows});
}
async function saveSlot(request,env,term,user){
  const body=await request.json().catch(()=>null);
  const grade=text(body?.grade_level,80),room=text(body?.classroom,80),subject=text(body?.subject,120),rawRoomName=text(body?.room_name,100);
  const day=Number(body?.weekday),period=Number(body?.period),teacherId=validId(body?.teacher_id);
  if(!grade||!room||!subject||subject.length>120||grade.length>80||room.length>80||rawRoomName.length>100||
    !Number.isInteger(day)||day<1||day>5||!Number.isInteger(period)||period<1||period>6||!teacherId)
    return reply({error:"กรอกชั้น ห้อง วัน คาบ วิชา และครูให้ถูกต้อง"},400);
  const [knownRoom,teacher]=await Promise.all([
    env.DB.prepare("SELECT 1 FROM student_enrollments WHERE academic_term_id=? AND grade_level=? AND classroom=? AND status='enrolled' LIMIT 1").bind(term.id,grade,room).first(),
    env.DB.prepare(`SELECT p.id FROM personnel_records p LEFT JOIN users u ON u.id=p.user_id
      WHERE p.id=? AND p.status='active' AND (p.user_id IS NULL OR u.role IN ('teacher','staff') OR (u.role='superadmin' AND COALESCE(p.personnel_type,'')<>'executive'))`).bind(teacherId).first()
  ]);
  if(!knownRoom||!teacher)return reply({error:"ไม่พบห้องเรียนหรือครูในทะเบียน กรุณานำเข้าข้อมูลก่อน"},400);
  // วิชาที่ฝ่ายวัดผลกำหนดครูผู้สอนไว้แล้ว ต้องลงด้วยครูผู้สอนของวิชานั้นเท่านั้น (กิจกรรม เช่น แนะแนว ลูกเสือ ลงได้อิสระ)
  const master=await teachingMaster(env,{termId:term.id});
  const course=subjectsOfRoom(master,grade,room).get(normalizeSubject(subject));
  if(course&&!course.teachers.some(t=>t.personnel_id===teacherId))
    return reply({error:`วิชา${course.subject} ห้อง ${grade}/${room} ฝ่ายวัดผลกำหนดครูผู้สอนเป็น ${course.teachers.map(t=>t.full_name).join(", ")} — แก้ครูผู้สอนได้ที่ระบบรายงานผลการเรียน`},409);
  const current=await draft(env,term.id,user.id);
  // ห้องสอนเฉพาะ: ใช้ตัวสะกดเดิมที่มีในร่างแล้ว ("ห้อง คอม" = "ห้องคอม") เพื่อให้ตรวจห้องชนได้จริง
  let roomName=normalizeRoomName(rawRoomName);
  if(roomName){
    const {results:names}=await env.DB.prepare("SELECT DISTINCT room_name FROM timetable_entries WHERE plan_id=? AND TRIM(COALESCE(room_name,''))<>''").bind(current.id).all();
    roomName=names.map(r=>r.room_name).find(n=>roomNameKey(n)===roomNameKey(roomName))||roomName;
  }
  try{
    await env.DB.prepare(`INSERT INTO timetable_entries(plan_id,grade_level,classroom,weekday,period,subject,teacher_id,room_name)
      VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(plan_id,grade_level,classroom,weekday,period)
      DO UPDATE SET subject=excluded.subject,teacher_id=excluded.teacher_id,room_name=excluded.room_name`)
      .bind(current.id,grade,room,day,period,subject,teacherId,roomName||null).run();
  }catch(error){if(/UNIQUE constraint/i.test(String(error)))return reply({error:"ครูหรือห้องสอนชนกับอีกชั้นในคาบนี้"},409);throw error;}
  return reply({ok:true});
}
async function deleteSlot(env,term,id){
  const current=await plan(env,term.id,"draft");if(!current)return reply({error:"ยังไม่มีร่างตาราง"},404);
  const result=await env.DB.prepare("DELETE FROM timetable_entries WHERE id=? AND plan_id=?").bind(id,current.id).run();
  return result.meta.changes?reply({ok:true}):reply({error:"ไม่พบคาบในร่าง"},404);
}
async function moveSlot(request,env,term,id){
  const body=await request.json().catch(()=>null),day=Number(body?.weekday),period=Number(body?.period);
  if(!Number.isInteger(day)||day<1||day>5||!Number.isInteger(period)||period<1||period>6)
    return reply({error:"วันหรือคาบไม่ถูกต้อง"},400);
  const current=await plan(env,term.id,"draft");if(!current)return reply({error:"ยังไม่มีร่างตาราง"},404);
  try{
    const result=await env.DB.prepare("UPDATE timetable_entries SET weekday=?,period=? WHERE id=? AND plan_id=?")
      .bind(day,period,id,current.id).run();
    return result.meta.changes?reply({ok:true}):reply({error:"ไม่พบคาบในร่าง"},404);
  }catch(error){if(/UNIQUE constraint/i.test(String(error)))return reply({error:"คาบปลายทางไม่ว่าง หรือครู/ห้องสอนชนกัน"},409);throw error;}
}
async function publish(env,term,user){
  const current=await plan(env,term.id,"draft");if(!current)return reply({error:"ยังไม่มีร่างตารางให้เผยแพร่"},400);
  const size=await env.DB.prepare("SELECT COUNT(*) AS count FROM timetable_entries WHERE plan_id=?").bind(current.id).first();
  if(!size.count)return reply({error:"เพิ่มคาบเรียนก่อนเผยแพร่"},400);
  const previous=await plan(env,term.id,"published");
  await env.DB.batch([
    env.DB.prepare("UPDATE timetable_plans SET status='archived' WHERE academic_term_id=? AND status='published'").bind(term.id),
    env.DB.prepare("UPDATE timetable_plans SET status='published',published_at=datetime('now') WHERE id=? AND status='draft'").bind(current.id)
  ]);
  const substitutes=previous?await syncSubstitutes(env,previous.id,current.id,user):{remapped:0,cancelled:0};
  return reply({ok:true,substitutes});
}
// ตารางสอนเปลี่ยน (เผยแพร่ใหม่): คาบสอนแทนตั้งแต่วันนี้ที่ผูกกับตารางเดิม
// - คาบเดิมยังอยู่ (ครู/ชั้น/ห้อง/วัน/คาบเดียวกัน) และครูสอนแทนยังว่าง → ย้ายไปผูกกับตารางใหม่อัตโนมัติ
// - คาบถูกย้าย/ลบ หรือครูสอนแทนมีคาบสอนเองแล้ว → ยกเลิก แจ้งครูสอนแทน และให้ระบบเสนอครูใหม่ในหน้าจัดสอนแทน
async function syncSubstitutes(env,oldPlanId,newPlanId,user){
  const {results}=await env.DB.prepare(`SELECT a.id,a.assignment_kind,a.absence_date,a.substitute_teacher_id,e.teacher_id,e.grade_level,e.classroom,e.weekday,e.period
    FROM substitute_assignments a JOIN timetable_entries e ON e.id=a.timetable_entry_id
    WHERE e.plan_id=? AND a.absence_date>=date('now','+7 hours')`).bind(oldPlanId).all();
  let remapped=0,cancelled=0;
  for(const r of results){
    const next=await env.DB.prepare(`SELECT id FROM timetable_entries WHERE plan_id=? AND teacher_id=? AND grade_level=? AND classroom=? AND weekday=? AND period=?`)
      .bind(newPlanId,r.teacher_id,r.grade_level,r.classroom,r.weekday,r.period).first();
    const busy=next&&await env.DB.prepare("SELECT 1 FROM timetable_entries WHERE plan_id=? AND teacher_id=? AND weekday=? AND period=?")
      .bind(newPlanId,r.substitute_teacher_id,r.weekday,r.period).first();
    if(next&&(!busy||r.assignment_kind==='special')){await env.DB.prepare("UPDATE substitute_assignments SET timetable_entry_id=? WHERE id=?").bind(next.id,r.id).run();remapped++;continue;}
    const a=await assignmentDetail(env,r.id);if(!a)continue;
    await env.DB.batch([cancellationRow(env,a,'cancelled',user),env.DB.prepare("DELETE FROM substitute_assignments WHERE id=?").bind(r.id)]);
    cancelled++;
  }
  return {remapped,cancelled};
}

function weekday(date){const day=new Date(`${date}T12:00:00Z`).getUTCDay();return day>=1&&day<=5?day:null;}
// Canonical personnel accounts include prior accounts merged into the same teacher.
// วันที่มีใบลา (รอพิจารณา/อนุมัติ) ในเดือนที่เลือก — ใช้แสดงจุดบนปฏิทินหน้าจัดสอนแทน (ข้ามเสาร์-อาทิตย์)
async function leaveDays(env,month){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month||""))return reply({error:"เลือกเดือนให้ถูกต้อง"},400);
  const [y,m]=month.split("-").map(Number),first=`${month}-01`,last=`${month}-${String(new Date(Date.UTC(y,m,0)).getUTCDate()).padStart(2,"0")}`;
  const {results}=await env.DB.prepare(`SELECT r.start_date,r.end_date FROM leave_requests r JOIN personnel_accounts a ON a.user_id=r.user_id
    JOIN personnel_records p ON p.id=a.personnel_id AND p.status='active'
    WHERE r.status IN ('pending','approved') AND r.start_date<=? AND r.end_date>=?`).bind(last,first).all();
  const dates=new Set();
  for(const r of [...results,...await dutyDateRanges(env,first,last)]){
    const from=r.start_date>first?r.start_date:first,to=r.end_date<last?r.end_date:last;
    for(let d=new Date(from+"T12:00:00Z");d.toISOString().slice(0,10)<=to;d.setUTCDate(d.getUTCDate()+1)){const w=d.getUTCDay();if(w!==0&&w!==6)dates.add(d.toISOString().slice(0,10));}
  }
  return reply({month,dates:[...dates].sort()});
}
async function leaveAbsences(env,date){
  if(!validDate(date))return reply({error:"เลือกวันที่ให้ถูกต้อง"},400);
  const {results}=await env.DB.prepare(`SELECT r.id AS leave_request_id,p.id AS teacher_id,p.full_name,
    COALESCE(r.leave_subtype,r.leave_type) AS leave_type,r.start_date,r.end_date,r.leave_days,r.status,r.workflow_stage
    FROM leave_requests r JOIN personnel_accounts a ON a.user_id=r.user_id
    JOIN personnel_records p ON p.id=a.personnel_id AND p.status='active'
    WHERE ? BETWEEN r.start_date AND r.end_date AND r.status IN ('pending','approved')
    ORDER BY CASE r.status WHEN 'approved' THEN 0 ELSE 1 END,p.full_name,r.id`).bind(date).all();
  return reply({date,leave_requests:await normalizeLeaves(env,results)});
}
async function sourceLeave(env,id,date,teacherId){
  return env.DB.prepare(`SELECT r.id FROM leave_requests r JOIN personnel_accounts a ON a.user_id=r.user_id
    JOIN personnel_records p ON p.id=a.personnel_id AND p.status='active'
    WHERE r.id=? AND a.personnel_id=? AND ? BETWEEN r.start_date AND r.end_date
    AND r.status IN ('pending','approved')`).bind(id,teacherId,date).first();
}
async function coverage(env,date,teacherId,special=false){
  if(!validDate(date)||!teacherId)return reply({error:"เลือกวันที่และครูให้ถูกต้อง"},400);
  const day=weekday(date);if(!day)return reply({error:"เลือกวันจันทร์ถึงศุกร์"},400);
  const term=await env.DB.prepare(`SELECT t.id,t.name,y.year_be,t.start_date,t.end_date FROM academic_terms t JOIN academic_years y ON y.id=t.academic_year_id
    WHERE ? BETWEEN t.start_date AND t.end_date ORDER BY t.id DESC LIMIT 1`).bind(date).first();
  if(!term)return reply({error:"ไม่พบภาคเรียนที่ครอบคลุมวันที่นี้"},404);
  const published=(await plan(env,term.id,"published"))||{id:0};
  const {results:lessons}=await env.DB.prepare(`SELECT e.id,e.grade_level,e.classroom,e.period,e.subject,e.room_name,
    a.id AS assignment_id,a.substitute_teacher_id,p.full_name AS substitute_name
    FROM timetable_entries e LEFT JOIN substitute_assignments a ON a.timetable_entry_id=e.id AND a.absence_date=?
    LEFT JOIN personnel_records p ON p.id=a.substitute_teacher_id
    WHERE (e.plan_id=? OR e.plan_id IN (SELECT plan_id FROM substitute_manual_plans WHERE absence_date=?)) AND e.weekday=? AND e.teacher_id=? ORDER BY e.period,e.grade_level,e.classroom`)
    .bind(date,published.id,date,day,teacherId).all();
  const {results:teachers}=await env.DB.prepare(`SELECT p.id,p.full_name FROM personnel_records p LEFT JOIN users u ON u.id=p.user_id
    WHERE p.status='active' AND p.id<>? AND (p.user_id IS NULL OR u.role IN ('teacher','staff') OR (u.role='superadmin' AND COALESCE(p.personnel_type,'')<>'executive')) ORDER BY p.full_name`).bind(teacherId).all();
  const {results:busy}=await env.DB.prepare(`SELECT teacher_id AS id,period FROM timetable_entries WHERE plan_id=? AND weekday=?
    UNION SELECT substitute_teacher_id AS id,period FROM substitute_assignments WHERE absence_date=?
    UNION SELECT a.teacher_id AS id,e.period FROM substitute_absences a
      JOIN timetable_entries e ON e.teacher_id=a.teacher_id AND e.plan_id=? AND e.weekday=? WHERE a.absence_date=?`)
    .bind(published.id,day,date,published.id,day,date).all();
  const {results:absences}=await env.DB.prepare("SELECT teacher_id FROM substitute_absences WHERE absence_date=?").bind(date).all();
  const leaveData=await (await leaveAbsences(env,date)).json();
  const unavailable=new Set([...absences.map(a=>a.teacher_id),...leaveData.leave_requests.map(r=>r.teacher_id),...(await dutyAbsences(env,date)).map(d=>d.teacher_id)]);
  // ภาระสอนแทนของสัปดาห์/เดือนของวันที่เลือก — ตัวเลขชุดเดียวกับหน้าสถิติการสอนแทนและแดชบอร์ด
  // เรียงครูที่ถูกจัดน้อยก่อน เพื่อกระจายงานสอนแทนให้เท่ากัน
  const load=await substituteLoad(env,{date});const loadById=new Map((load.people||[]).map(p=>[p.personnel_id,p]));
  // ช่วงชั้นของครูดูจากตารางสอนที่เผยแพร่ (ครูที่สอนหลายช่วงชั้น = ควบช่วงชั้น จัดได้ทุกช่วงที่สอน); ครูที่ไม่มีคาบในตารางไม่ถูกจัด
  const {results:gradeRows}=await env.DB.prepare("SELECT DISTINCT teacher_id,grade_level FROM timetable_entries WHERE plan_id=? AND teacher_id IS NOT NULL").bind(published.id).all();
  const bands=new Map();for(const r of gradeRows){if(!bands.has(r.teacher_id))bands.set(r.teacher_id,new Set());bands.get(r.teacher_id).add(gradeBand(r.grade_level));}
  // สถิติทั้งภาคเรียน + วันล่าสุดที่สอนแทน + จำนวนคาบที่ถูกจัดในวันนี้ — ใช้เลือกครูที่ถูกจัดน้อยและไม่ซ้ำคนเดิม
  const {results:termRows}=await env.DB.prepare(`SELECT substitute_teacher_id AS id,COUNT(*) AS term_count,MAX(absence_date) AS last_date,
    SUM(CASE WHEN absence_date=? THEN 1 ELSE 0 END) AS day_count FROM substitute_assignments WHERE absence_date BETWEEN ? AND ? GROUP BY substitute_teacher_id`)
    .bind(date,term.start_date,term.end_date).all();
  const termById=new Map(termRows.map(r=>[r.id,r]));const missed=await missedByTeacher(env,term);
  const withLoad=teachers.filter(t=>special||bands.has(t.id)||lessons.some(l=>gradeBand(l.grade_level)==='kindergarten')).map(t=>({...t,bands:[...(bands.get(t.id)||[])],week_count:loadById.get(t.id)?.week||0,month_count:loadById.get(t.id)?.month||0,
    term_count:termById.get(t.id)?.term_count||0,day_count:termById.get(t.id)?.day_count||0,last_date:termById.get(t.id)?.last_date||null,missed_count:missed.get(t.id)||0}))
    .sort((a,b)=>weightedTermLoad(a)-weightedTermLoad(b)||a.month_count-b.month_count||a.week_count-b.week_count||String(a.full_name).localeCompare(String(b.full_name),'th'));
  const result=lessons.map(l=>{const band=gradeBand(l.grade_level);return {...l,band,available_teachers:withLoad.filter(t=>special||((t.bands.includes(band)||band==='kindergarten'&&!t.bands.length)&&!unavailable.has(t.id)&&!busy.some(b=>b.id===t.id&&b.period===l.period))).map(t=>({...t,warning:[unavailable.has(t.id)?"มีใบลาหรือไม่ว่าง":"",busy.some(b=>b.id===t.id&&b.period===l.period)?"มีคาบสอนหรือสอนแทนแล้ว":""].filter(Boolean).join(" · ")}))};});
  // ข้อเสนอของระบบ: ทีละคาบ เลือกครูที่ (1) ถูกจัดในวันนั้นน้อยสุด รวมข้อเสนอก่อนหน้า (2) สอนแทนทั้งภาคเรียนน้อยสุด
  // (3) เดือน/สัปดาห์น้อยสุด (4) ไม่ได้สอนแทนนานสุด — ค่าเฉลี่ยจึงใกล้กันและไม่จัดคนเดิมซ้ำ ผู้จัดยอมรับหรือเลือกเองได้
  const extra=new Map();
  for(const l of result){
    if(special||l.assignment_id||!l.available_teachers.length){l.proposed_teacher_id=null;continue;}
    const score=t=>[(t.day_count||0)+(extra.get(t.id)||0),weightedTermLoad(t,extra.get(t.id)||0),t.month_count,t.week_count];
    const pick=[...l.available_teachers].sort((a,b)=>{const x=score(a),y=score(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];
      return String(a.last_date||'').localeCompare(String(b.last_date||''))||String(a.full_name).localeCompare(String(b.full_name),'th');})[0];
    l.proposed_teacher_id=pick.id;extra.set(pick.id,(extra.get(pick.id)||0)+1);
  }
  return reply({term,date,teacher_id:teacherId,load:{week:load.week,month:load.month},time_slots:(await loadStructure(env,term.id)).structure.times,lessons:result});
}
// ช่วงชั้น: อนุบาล / ป.1-3 / ป.4-6
// ครูที่ไม่อยู่บ่อย (ลาจริง/ลาอนุโลม/ไปราชการ — นับจากคาบที่คนอื่นสอนแทนให้ในภาคเรียนนี้) มีอัตราถูกจัดสอนแทนมากขึ้น
// ไม่ใช่ชดใช้คาบจนครบ: ทุก 10 คาบที่ขาด = ถูกจัดเร็วขึ้นอีก 1 เท่า สูงสุด 3 เท่า
export function substituteWeight(missed){const n=Math.max(0,Number(missed)||0);return Math.min(3,1+n/10);}
export function weightedTermLoad(t,extra=0){return ((t.term_count||0)+extra)/substituteWeight(t.missed_count);}
async function missedByTeacher(env,term){const {results}=await env.DB.prepare(`SELECT ab.teacher_id AS id,COUNT(*) AS n FROM substitute_assignments a
  JOIN substitute_absences ab ON ab.id=a.absence_id WHERE a.absence_date BETWEEN ? AND ? GROUP BY ab.teacher_id`).bind(term.start_date,term.end_date).all();
  return new Map(results.map(r=>[r.id,Number(r.n)||0]));}
function gradeBand(grade){const s=String(grade||'');if(/^อ|อนุบาล/.test(s))return 'kindergarten';const n=Number((s.match(/\d+/)||[])[0]);
  return n>=1&&n<=3?'p1-3':n>=4&&n<=6?'p4-6':s;}
async function assign(request,env,user){
  const body=await request.json().catch(()=>null),date=body?.date,teacherId=validId(body?.teacher_id),entryId=validId(body?.entry_id),subId=validId(body?.substitute_teacher_id);
  if(!validDate(date)||!teacherId||!entryId||!subId||teacherId===subId)return reply({error:"เลือกวัน ครู คาบ และครูสอนแทนให้ถูกต้อง"},400);
  const leaveId=body.leave_request_id==null?null:validId(body.leave_request_id);
  if(body.leave_request_id!=null&&(!leaveId||!await sourceLeave(env,leaveId,date,teacherId)))
    return reply({error:"ใบลาไม่ตรงกับครูหรือวันที่ หรือถูกยกเลิก/ไม่อนุมัติแล้ว กรุณาโหลดข้อมูลใหม่"},409);
  // จัดแทนโดยไม่มีใบลา (ไปราชการ อบรม พานักเรียนไปกิจกรรม ฯลฯ) ต้องระบุเหตุที่ไม่อยู่
  if(leaveId==null&&!text(body.reason,300))return reply({error:"ระบุเหตุที่ครูไม่อยู่ เช่น ไปราชการ หรืออบรม"},400);
  const result=await coverage(env,date,teacherId);
  if(result.status!==200)return result;
  const data=await result.json(),lesson=data.lessons.find(x=>x.id===entryId);
  if(!lesson||!lesson.available_teachers.some(t=>t.id===subId))return reply({error:"ครูสอนแทนไม่ว่างหรือคาบนี้ถูกจัดแล้ว"},409);
  const reason=text(body.reason,300),notes=text(body.notes,300);
  if(reason.length>300||notes.length>300)return reply({error:"หมายเหตุยาวเกินกำหนด"},400);
  await env.DB.prepare("INSERT OR IGNORE INTO substitute_absences(absence_date,teacher_id,reason,created_by) VALUES (?,?,?,?)")
    .bind(date,teacherId,reason||null,user.id).run();
  const absence=await env.DB.prepare("SELECT id FROM substitute_absences WHERE absence_date=? AND teacher_id=?").bind(date,teacherId).first();
  try{const inserted=await env.DB.prepare(`INSERT INTO substitute_assignments(absence_id,timetable_entry_id,substitute_teacher_id,weekday,period,absence_date,notes,created_by,leave_request_id)
    SELECT ?,?,?,?,?,?,?,?,?
    WHERE (? IS NULL OR EXISTS(SELECT 1 FROM leave_requests r JOIN personnel_accounts a ON a.user_id=r.user_id
      WHERE r.id=? AND a.personnel_id=? AND ? BETWEEN r.start_date AND r.end_date AND r.status IN ('pending','approved')))
    AND NOT EXISTS(SELECT 1 FROM leave_requests r JOIN personnel_accounts a ON a.user_id=r.user_id
      WHERE a.personnel_id=? AND ? BETWEEN r.start_date AND r.end_date AND r.status IN ('pending','approved'))`)
    .bind(absence.id,entryId,subId,weekday(date),lesson.period,date,notes||null,user.id,leaveId,
      leaveId,leaveId,teacherId,date,subId,date).run();
    if(!inserted.meta.changes)return reply({error:"ข้อมูลการลาเปลี่ยนระหว่างบันทึก กรุณาโหลดข้อมูลใหม่"},409);
  }
  catch(error){if(/UNIQUE constraint/i.test(String(error)))return reply({error:"คาบนี้มีการมอบหมายครูแล้ว กรุณารีเฟรช"},409);throw error;}
  return reply({ok:true});
}
// ===== จัดสอนแทนทั้งวัน: ครูที่ไม่อยู่หลายคนพร้อมกัน ไม่ให้ครูสอนแทนชนคาบกัน =====
// extras = ครูที่ไม่อยู่โดยไม่มีใบลา [{teacher_id,reason}] (ยังไม่บันทึก)
function cleanExtras(list){const out=new Map();for(const x of Array.isArray(list)?list:[]){const id=validId(x?.teacher_id),why=text(x?.reason,300);if(id&&!out.has(id))out.set(id,why);}return out;}
async function dayContext(env,date,extras){
  if(!validDate(date))return {error:reply({error:"เลือกวันที่ให้ถูกต้อง"},400)};
  const day=weekday(date);if(!day)return {error:reply({error:"เลือกวันจันทร์ถึงศุกร์"},400)};
  const term=await env.DB.prepare(`SELECT t.id,t.name,y.year_be,t.start_date,t.end_date FROM academic_terms t JOIN academic_years y ON y.id=t.academic_year_id
    WHERE ? BETWEEN t.start_date AND t.end_date ORDER BY t.id DESC LIMIT 1`).bind(date).first();
  if(!term)return {error:reply({error:"ไม่พบภาคเรียนที่ครอบคลุมวันที่นี้"},404)};
  const published=(await plan(env,term.id,"published"))||{id:0};
  const {results:entries}=await env.DB.prepare(`SELECT e.id,e.teacher_id,e.grade_level,e.classroom,e.period,e.subject,e.room_name,
    a.id AS assignment_id,a.substitute_teacher_id,p.full_name AS substitute_name
    FROM timetable_entries e LEFT JOIN substitute_assignments a ON a.timetable_entry_id=e.id AND a.absence_date=?
    LEFT JOIN personnel_records p ON p.id=a.substitute_teacher_id
    WHERE (e.plan_id=? OR e.plan_id IN (SELECT plan_id FROM substitute_manual_plans WHERE absence_date=?)) AND e.weekday=? AND e.teacher_id IS NOT NULL ORDER BY e.period,e.grade_level,e.classroom`).bind(date,published.id,date,day).all();
  const {results:saved}=await env.DB.prepare(`SELECT substitute_teacher_id AS id,period FROM substitute_assignments WHERE absence_date=?`).bind(date).all();
  const {results:absRows}=await env.DB.prepare(`SELECT ab.teacher_id,ab.reason,p.full_name FROM substitute_absences ab JOIN personnel_records p ON p.id=ab.teacher_id WHERE ab.absence_date=?`).bind(date).all();
  const leaves=(await (await leaveAbsences(env,date)).json()).leave_requests||[];
  const {results:people}=await env.DB.prepare(`SELECT p.id,p.full_name,u.role,p.personnel_type FROM personnel_records p LEFT JOIN users u ON u.id=p.user_id WHERE p.status='active'`).all();
  const names=new Map(people.map(p=>[p.id,p.full_name]));
  // ครูที่ไม่อยู่: ใบลา → บันทึกไว้แล้ว → เพิ่มเอง
  const absent=new Map();
  for(const r of leaves)if(!absent.has(r.teacher_id))absent.set(r.teacher_id,{teacher_id:r.teacher_id,full_name:r.full_name,source:'leave',leave_request_id:r.leave_request_id,leave_type:r.leave_type,leave_status:r.status,reason:null});
  // ไปราชการ (ไม่ใช่ใบลา) — ครึ่งวันนับเฉพาะคาบช่วงนั้น
  for(const d of await dutyAbsences(env,date))if(!absent.has(d.teacher_id))absent.set(d.teacher_id,{teacher_id:d.teacher_id,full_name:d.full_name,source:'duty',duty_id:d.duty_id,leave_request_id:null,
    periods:dutyPeriods(d.day_part),reason:'ไปราชการ'+(d.day_part!=='full'?' ('+DUTY_PARTS[d.day_part]+')':'')+': '+d.title+(d.location?' ณ '+d.location:'')});
  for(const r of absRows)if(!absent.has(r.teacher_id))absent.set(r.teacher_id,{teacher_id:r.teacher_id,full_name:r.full_name,source:'saved',leave_request_id:null,reason:r.reason||''});
  for(const [id,why] of extras)if(names.has(id)&&!absent.has(id))absent.set(id,{teacher_id:id,full_name:names.get(id),source:'extra',leave_request_id:null,reason:why});
  const busy=new Set([...entries.map(e=>e.teacher_id+':'+e.period),...saved.map(s=>s.id+':'+s.period)]);
  const {results:gradeRows}=await env.DB.prepare("SELECT DISTINCT teacher_id,grade_level FROM timetable_entries WHERE plan_id=? AND teacher_id IS NOT NULL").bind(published.id).all();
  const bands=new Map();for(const r of gradeRows){if(!bands.has(r.teacher_id))bands.set(r.teacher_id,new Set());bands.get(r.teacher_id).add(gradeBand(r.grade_level));}
  const load=await substituteLoad(env,{date});const loadById=new Map((load.people||[]).map(p=>[p.personnel_id,p]));
  const {results:termRows}=await env.DB.prepare(`SELECT substitute_teacher_id AS id,COUNT(*) AS term_count,MAX(absence_date) AS last_date,
    SUM(CASE WHEN absence_date=? THEN 1 ELSE 0 END) AS day_count FROM substitute_assignments WHERE absence_date BETWEEN ? AND ? GROUP BY substitute_teacher_id`)
    .bind(date,term.start_date,term.end_date).all();
  const termById=new Map(termRows.map(r=>[r.id,r]));const missed=await missedByTeacher(env,term);
  // ครูที่จัดสอนแทนได้: ครู/เจ้าหน้าที่ที่มีคาบในตารางสอน และไม่ได้อยู่ในรายชื่อครูที่ไม่อยู่
  const pool=people.filter(p=>bands.has(p.id)&&(p.role==null||p.role==='teacher'||p.role==='staff'||(p.role==='superadmin'&&p.personnel_type!=='executive'))&&!absent.has(p.id)).map(p=>({id:p.id,full_name:p.full_name,bands:[...bands.get(p.id)],
    week_count:loadById.get(p.id)?.week||0,month_count:loadById.get(p.id)?.month||0,term_count:termById.get(p.id)?.term_count||0,day_count:termById.get(p.id)?.day_count||0,last_date:termById.get(p.id)?.last_date||null,missed_count:missed.get(p.id)||0}));
  return {date,term,entries,absent,busy,pool};
}
function freeTeachers(ctx,lesson,taken){const band=gradeBand(lesson.grade_level);
  return ctx.pool.filter(t=>!ctx.busy.has(t.id+':'+lesson.period)&&!taken.has(t.id+':'+lesson.period)).map(t=>({...t,same_band:t.bands.includes(band)}))
    .sort((a,b)=>Number(b.same_band)-Number(a.same_band)||weightedTermLoad(a)-weightedTermLoad(b)||a.month_count-b.month_count||a.week_count-b.week_count||String(a.full_name).localeCompare(String(b.full_name),'th'));}
async function dayPlan(request,env){
  const body=await request.json().catch(()=>null);
  const ctx=await dayContext(env,body?.date,cleanExtras(body?.extras));if(ctx.error)return ctx.error;
  const taken=new Set(),extra=new Map(),teachers=[];
  const lessonsOf=id=>{const p=ctx.absent.get(id)?.periods;return ctx.entries.filter(e=>e.teacher_id===id&&(!p||p.includes(e.period)));};
  // จัดทีละคาบตามลำดับเวลา ครูช่วงชั้นเดียวกันก่อน ถ้าไม่มีค่อยใช้ครูว่างต่างช่วงชั้น — คนที่ถูกจัดน้อยก่อน
  const all=[...ctx.absent.values()].flatMap(a=>lessonsOf(a.teacher_id).map(l=>({a,l}))).sort((x,y)=>x.l.period-y.l.period);
  const proposals=new Map();
  for(const {l} of all){
    if(l.assignment_id)continue;
    const free=freeTeachers(ctx,l,taken);
    const pickFrom=free.some(t=>t.same_band)?free.filter(t=>t.same_band):free;
    const score=t=>[t.day_count+(extra.get(t.id)||0),weightedTermLoad(t,extra.get(t.id)||0),t.month_count,t.week_count];
    const pick=[...pickFrom].sort((a,b)=>{const x=score(a),y=score(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];
      return String(a.last_date||'').localeCompare(String(b.last_date||''))||String(a.full_name).localeCompare(String(b.full_name),'th');})[0];
    proposals.set(l.id,pick||null);
    if(pick){taken.add(pick.id+':'+l.period);extra.set(pick.id,(extra.get(pick.id)||0)+1);}
  }
  let unfilled=0;
  for(const a of ctx.absent.values()){
    const lessons=lessonsOf(a.teacher_id).map(l=>{
      const pick=proposals.get(l.id)||null;if(!l.assignment_id&&!pick)unfilled++;
      // ตัวเลือก: ครูว่างในคาบนั้น (ยังไม่หักข้อเสนอของคาบอื่น หน้าเว็บกันซ้ำเอง)
      const options=l.assignment_id?[]:freeTeachers(ctx,l,new Set()).map(t=>({id:t.id,full_name:t.full_name,same_band:t.same_band,term_count:t.term_count}));
      return {entry_id:l.id,period:l.period,grade_level:l.grade_level,classroom:l.classroom,subject:l.subject,room_name:l.room_name,
        assignment_id:l.assignment_id,substitute_name:l.substitute_name,proposed_teacher_id:pick?.id||null,cross_band:!!pick&&!pick.same_band,options};});
    teachers.push({...a,lessons});
  }
  teachers.sort((x,y)=>String(x.full_name).localeCompare(String(y.full_name),'th'));
  const absentIds=new Set(ctx.absent.keys());
  const candidates=[...new Map(ctx.entries.filter(e=>!absentIds.has(e.teacher_id)).map(e=>[e.teacher_id,e])).keys()].map(id=>({id,full_name:ctx.pool.find(t=>t.id===id)?.full_name})).filter(t=>t.full_name)
    .sort((a,b)=>String(a.full_name).localeCompare(String(b.full_name),'th'));
  return reply({date:ctx.date,term:ctx.term,teachers,unfilled,other_teachers:candidates});
}
async function saveDayPlan(request,env,user){
  const body=await request.json().catch(()=>null),items=Array.isArray(body?.items)?body.items:[];
  if(!items.length||items.length>200)return reply({error:"ไม่มีรายการสอนแทนที่จะบันทึก"},400);
  const extras=cleanExtras(body?.extras);
  const ctx=await dayContext(env,body?.date,extras);if(ctx.error)return ctx.error;
  const date=ctx.date,day=weekday(date),taken=new Set(),errors=[],rows=[];
  for(const it of items){
    const teacherId=validId(it?.teacher_id),entryId=validId(it?.entry_id),subId=validId(it?.substitute_teacher_id);
    const a=ctx.absent.get(teacherId),l=ctx.entries.find(e=>e.id===entryId&&e.teacher_id===teacherId);
    if(!a||!l||!subId){errors.push({entry_id:entryId,error:"ข้อมูลคาบหรือครูไม่ถูกต้อง"});continue;}
    if(l.assignment_id){errors.push({entry_id:entryId,error:`คาบ ${l.period} ${l.grade_level}/${l.classroom} ถูกจัดแล้ว`});continue;}
    if(a.source!=='leave'&&!a.reason){errors.push({entry_id:entryId,error:`ระบุเหตุที่ ${a.full_name} ไม่อยู่`});continue;}
    const key=subId+':'+l.period;
    if(!ctx.pool.some(t=>t.id===subId)||ctx.busy.has(key)){errors.push({entry_id:entryId,error:`ครูที่เลือกไม่ว่างคาบ ${l.period}`});continue;}
    if(taken.has(key)){errors.push({entry_id:entryId,error:`เลือกครูคนเดียวกันซ้ำในคาบ ${l.period}`});continue;}
    taken.add(key);rows.push({a,l,subId});
  }
  if(errors.length)return reply({error:errors[0].error,errors},409);
  const stmts=[];
  for(const a of new Set(rows.map(r=>r.a)))stmts.push(env.DB.prepare("INSERT OR IGNORE INTO substitute_absences(absence_date,teacher_id,reason,created_by) VALUES (?,?,?,?)")
    .bind(date,a.teacher_id,a.source==='leave'?null:(a.reason||null),user.id));
  for(const r of rows)stmts.push(env.DB.prepare(`INSERT INTO substitute_assignments(absence_id,timetable_entry_id,substitute_teacher_id,weekday,period,absence_date,notes,created_by,leave_request_id)
    SELECT id,?,?,?,?,?,NULL,?,? FROM substitute_absences WHERE absence_date=? AND teacher_id=?`)
    .bind(r.l.id,r.subId,day,r.l.period,date,user.id,r.a.leave_request_id,date,r.a.teacher_id));
  try{await env.DB.batch(stmts);}
  catch(error){if(/UNIQUE constraint/i.test(String(error)))return reply({error:"มีคาบที่ถูกจัดไปแล้วระหว่างบันทึก กรุณาโหลดข้อมูลใหม่"},409);throw error;}
  return reply({ok:true,saved:rows.length});
}
async function prepareManualLessons(request,env,user){
  const body=await request.json().catch(()=>null),date=body?.date,teacherId=validId(body?.teacher_id),grade=text(body?.grade_level,20),room=text(body?.classroom,20);
  const periods=Array.isArray(body?.periods)?[...new Set(body.periods)]:[];
  if(!validDate(date)||!weekday(date)||!teacherId||!/^อ\.[1-3]$/.test(grade)||!room||room.length>20||!periods.length||periods.some(p=>!Number.isInteger(p)||p<1||p>6))return reply({error:"เลือกครู ระดับอนุบาล ห้อง และคาบ 1–6 ให้ถูกต้อง"},400);
  const ctx=await dayContext(env,date,new Map());if(ctx.error)return ctx.error;
  const person=await env.DB.prepare(`SELECT p.id FROM personnel_records p LEFT JOIN users u ON u.id=p.user_id WHERE p.id=? AND p.status='active' AND (p.user_id IS NULL OR u.role IN ('teacher','staff') OR (u.role='superadmin' AND COALESCE(p.personnel_type,'')<>'executive'))`).bind(teacherId).first();
  if(!person)return reply({error:"ไม่พบครูที่เลือก"},400);
  if(ctx.entries.some(e=>e.teacher_id===teacherId&&!/^อ|อนุบาล/.test(e.grade_level)))return reply({error:"กำหนดคาบเองสำหรับครูอนุบาลที่ไม่มีตารางสอนเท่านั้น"},400);
  if(ctx.entries.some(e=>e.teacher_id===teacherId&&periods.includes(e.period)))return reply({error:"มีคาบของครูในช่วงที่เลือกแล้ว กรุณาใช้คาบเดิม"},409);
  let manual=await env.DB.prepare('SELECT plan_id FROM substitute_manual_plans WHERE absence_date=? AND teacher_id=?').bind(date,teacherId).first();
  if(!manual){
    try{await env.DB.batch([
      env.DB.prepare("INSERT INTO timetable_plans(academic_term_id,status,created_by) VALUES(?,'archived',?)").bind(ctx.term.id,user.id),
      env.DB.prepare('INSERT INTO substitute_manual_plans(absence_date,teacher_id,plan_id) VALUES(?,?,last_insert_rowid())').bind(date,teacherId)
    ]);}catch(e){if(!/UNIQUE constraint/i.test(String(e)))throw e;}
    manual=await env.DB.prepare('SELECT plan_id FROM substitute_manual_plans WHERE absence_date=? AND teacher_id=?').bind(date,teacherId).first();
  }
  try{await env.DB.batch(periods.map(period=>env.DB.prepare(`INSERT INTO timetable_entries(plan_id,grade_level,classroom,weekday,period,subject,teacher_id)
    VALUES(?,?,?,?,?,'กิจกรรมปฐมวัย',?)`).bind(manual.plan_id,grade,room,weekday(date),period,teacherId)));}
  catch(e){if(/UNIQUE constraint/i.test(String(e)))return reply({error:"คาบนี้ถูกกำหนดแล้ว กรุณาโหลดใหม่"},409);throw e;}
  return reply({ok:true});
}
async function saveSpecial(request,env,user){
  const body=await request.json().catch(()=>null),title=text(body?.title,300);
  const items=Array.isArray(body?.items)?body.items:[],unavailable=body?.unavailable_ids;
  if(!title||title.length>300||!items.length||items.length>200||!Array.isArray(unavailable)||unavailable.length>500||unavailable.some(id=>!validId(id)))
    return reply({error:"ระบุเรื่อง ผู้ไม่ว่าง และรายการสอนแทนให้ถูกต้อง"},400);
  const ctx=await dayContext(env,body.date,new Map());if(ctx.error)return ctx.error;
  const {results:people}=await env.DB.prepare(`SELECT p.id FROM personnel_records p LEFT JOIN users u ON u.id=p.user_id
    WHERE p.status='active' AND (p.user_id IS NULL OR u.role IN ('teacher','staff') OR (u.role='superadmin' AND COALESCE(p.personnel_type,'')<>'executive'))`).all();
  const ids=new Set(people.map(p=>p.id)),seen=new Set(),rows=[];
  if(unavailable.some(id=>!ids.has(Number(id))))return reply({error:"รายชื่อผู้ไม่ว่างไม่ถูกต้อง"},400);
  for(const item of items){
    const entry=ctx.entries.find(e=>e.id===validId(item?.entry_id)&&e.teacher_id===validId(item?.teacher_id)),subId=validId(item?.substitute_teacher_id);
    if(!entry||!ids.has(subId)||entry.teacher_id===subId)return reply({error:"ข้อมูลครูหรือคาบไม่ถูกต้อง"},400);
    if(entry.assignment_id||seen.has(entry.id))return reply({error:"คาบนี้ถูกจัดแล้ว กรุณาค้นหาใหม่"},409);
    seen.add(entry.id);rows.push({entry,subId});
  }
  const stmts=[];
  for(const id of new Set(rows.map(r=>r.entry.teacher_id)))stmts.push(env.DB.prepare(`INSERT OR IGNORE INTO substitute_absences(absence_date,teacher_id,reason,created_by) VALUES(?,?,?,?)`).bind(body.date,id,title,user.id));
  for(const {entry,subId} of rows)stmts.push(env.DB.prepare(`INSERT INTO substitute_assignments(absence_id,timetable_entry_id,substitute_teacher_id,weekday,period,absence_date,created_by,assignment_kind,special_title,unavailable_json)
    SELECT id,?,?,?,?,?,?,'special',?,? FROM substitute_absences WHERE absence_date=? AND teacher_id=?`)
    .bind(entry.id,subId,weekday(body.date),entry.period,body.date,user.id,title,JSON.stringify([...new Set(unavailable.map(Number))]),body.date,entry.teacher_id));
  try{await env.DB.batch(stmts);}catch(e){if(/UNIQUE constraint/i.test(String(e)))return reply({error:"มีผู้จัดคาบนี้แล้ว กรุณาค้นหาใหม่"},409);throw e;}
  return reply({ok:true,saved:rows.length});
}
// ลายเซ็นอิเล็กทรอนิกส์ของ ผอ. สำหรับคำสั่งสอนแทน
async function orderSignature(env){
  const director=(await executives(env)).filter(isDirector);
  if(director.length!==1)return reply({signature:null});
  for(const id of director[0].user_ids){const s=await signatureFor(env,id);if(s?.data_url)return reply({director_name:director[0].full_name,signature:s.data_url});}
  return reply({director_name:director[0].full_name,signature:null});
}
async function assignments(env,date){
  if(!validDate(date))return reply({error:"เลือกวันที่ให้ถูกต้อง"},400);
  const {results}=await env.DB.prepare(`SELECT a.id,a.absence_date,a.period,a.notes,a.assignment_kind,a.special_title,a.unavailable_json,a.leave_request_id,r.status AS leave_status,r.reason AS leave_reason,e.subject,e.grade_level,e.classroom,
    absent.full_name AS absent_name,sub.full_name AS substitute_name,ab.teacher_id AS absent_teacher_id,ab.reason AS absence_reason,
    a.substitute_teacher_id,a.timetable_entry_id AS entry_id
    FROM substitute_assignments a LEFT JOIN leave_requests r ON r.id=a.leave_request_id JOIN substitute_absences ab ON ab.id=a.absence_id
    JOIN timetable_entries e ON e.id=a.timetable_entry_id
    JOIN personnel_records absent ON absent.id=ab.teacher_id
    JOIN personnel_records sub ON sub.id=a.substitute_teacher_id
    WHERE a.absence_date=? ORDER BY a.period,e.grade_level,e.classroom`).bind(date).all();
  return reply({assignments:results});
}
// ครูที่มีคาบสอนในวันนั้นตามตารางที่เผยแพร่ — ใช้เลือกครูที่ไม่อยู่โดยไม่มีใบลา
async function teachersForDay(env,date){
  if(!validDate(date))return reply({error:"เลือกวันที่ให้ถูกต้อง"},400);
  const day=weekday(date);if(!day)return reply({error:"เลือกวันจันทร์ถึงศุกร์"},400);
  const term=await env.DB.prepare(`SELECT t.id FROM academic_terms t WHERE ? BETWEEN t.start_date AND t.end_date ORDER BY t.id DESC LIMIT 1`).bind(date).first();
  if(!term)return reply({error:"ไม่พบภาคเรียนที่ครอบคลุมวันที่นี้"},404);
  const published=(await plan(env,term.id,"published"))||{id:0};
  const {results}=await env.DB.prepare(`SELECT p.id,p.full_name,COUNT(e.id) AS lesson_count,
    (SELECT ab.reason FROM substitute_absences ab WHERE ab.teacher_id=p.id AND ab.absence_date=?) AS absence_reason
    FROM personnel_records p LEFT JOIN users u ON u.id=p.user_id LEFT JOIN timetable_entries e ON e.teacher_id=p.id AND e.weekday=?
      AND (e.plan_id=? OR e.plan_id IN (SELECT plan_id FROM substitute_manual_plans WHERE absence_date=?))
    WHERE p.status='active' AND (p.user_id IS NULL OR u.role IN ('teacher','staff') OR (u.role='superadmin' AND COALESCE(p.personnel_type,'')<>'executive')) GROUP BY p.id ORDER BY p.full_name`).bind(date,day,published.id,date).all();
  return reply({date,teachers:results});
}
async function assignmentDetail(env,id){
  return env.DB.prepare(`SELECT a.id,a.assignment_kind,a.absence_id,a.absence_date,a.period,a.timetable_entry_id,a.substitute_teacher_id,ab.teacher_id AS absent_teacher_id,
    e.grade_level,e.classroom,e.subject,absent.full_name AS absent_name
    FROM substitute_assignments a JOIN substitute_absences ab ON ab.id=a.absence_id
    LEFT JOIN timetable_entries e ON e.id=a.timetable_entry_id LEFT JOIN personnel_records absent ON absent.id=ab.teacher_id WHERE a.id=?`).bind(id).first();
}
function cancellationRow(env,a,action,user){
  return env.DB.prepare(`INSERT INTO substitute_cancellations(assignment_id,substitute_teacher_id,absence_date,period,grade_level,classroom,subject,absent_name,action,cancelled_by)
    VALUES(?,?,?,?,?,?,?,?,?,?)`).bind(a.id,a.substitute_teacher_id,a.absence_date,a.period,a.grade_level,a.classroom,a.subject,a.absent_name,action,user.id);
}
// ยกเลิกครูสอนแทน: เก็บประวัติ + แจ้งครูที่ถูกยกเลิก; ถ้าครูที่ไม่อยู่ไม่เหลือคาบที่จัดแทนในวันนั้น ลบรายการไม่อยู่ออกด้วย
async function cancelAssignment(env,id,user){
  const a=await assignmentDetail(env,id);if(!a)return reply({error:"ไม่พบรายการสอนแทน กรุณารีเฟรช"},404);
  await env.DB.batch([
    cancellationRow(env,a,'cancelled',user),
    env.DB.prepare("DELETE FROM substitute_assignments WHERE id=?").bind(id),
    env.DB.prepare("DELETE FROM substitute_absences WHERE id=? AND NOT EXISTS(SELECT 1 FROM substitute_assignments WHERE absence_id=?)").bind(a.absence_id,a.absence_id)
  ]);
  return reply({ok:true});
}
// เปลี่ยนครูสอนแทน: ตรวจว่าครูใหม่ว่างในคาบนั้น (เงื่อนไขเดียวกับตอนจัด) แล้วแจ้งทั้งครูเดิม (ยกเลิก) และครูใหม่ (ได้รับมอบหมาย)
async function changeAssignment(request,env,id,user){
  const body=await request.json().catch(()=>null),subId=validId(body?.substitute_teacher_id);
  if(!subId)return reply({error:"เลือกครูสอนแทนคนใหม่"},400);
  const a=await assignmentDetail(env,id);if(!a)return reply({error:"ไม่พบรายการสอนแทน กรุณารีเฟรช"},404);
  if(subId===a.substitute_teacher_id)return reply({error:"เป็นครูคนเดิมอยู่แล้ว"},400);
  const result=await coverage(env,a.absence_date,a.absent_teacher_id,a.assignment_kind==='special');if(result.status!==200)return result;
  const lesson=(await result.json()).lessons.find(x=>x.id===a.timetable_entry_id);
  if(!lesson||!lesson.available_teachers.some(t=>t.id===subId))return reply({error:"ครูที่เลือกไม่ว่างในคาบนี้ กรุณาเลือกใหม่"},409);
  try{
    // UPDATE ก่อน แล้วบันทึกการยกเลิกของครูเดิมเฉพาะเมื่อเปลี่ยนสำเร็จ (ทั้งหมดอยู่ใน transaction เดียวกัน)
    const [updated]=await env.DB.batch([
      env.DB.prepare(`UPDATE substitute_assignments SET substitute_teacher_id=?,created_by=?,created_at=datetime('now')
        WHERE id=? AND substitute_teacher_id=? AND (assignment_kind='special' OR NOT EXISTS(SELECT 1 FROM leave_requests r JOIN personnel_accounts pa ON pa.user_id=r.user_id
        WHERE pa.personnel_id=? AND ? BETWEEN r.start_date AND r.end_date AND r.status IN ('pending','approved')))`)
        .bind(subId,user.id,id,a.substitute_teacher_id,subId,a.absence_date),
      env.DB.prepare(`INSERT INTO substitute_cancellations(assignment_id,substitute_teacher_id,absence_date,period,grade_level,classroom,subject,absent_name,action,cancelled_by)
        SELECT ?,?,?,?,?,?,?,?,'replaced',? WHERE EXISTS(SELECT 1 FROM substitute_assignments WHERE id=? AND substitute_teacher_id=?)`)
        .bind(a.id,a.substitute_teacher_id,a.absence_date,a.period,a.grade_level,a.classroom,a.subject,a.absent_name,user.id,id,subId)
    ]);
    if(!updated.meta.changes)return reply({error:"ข้อมูลเปลี่ยนระหว่างบันทึก กรุณาโหลดข้อมูลใหม่"},409);
  }catch(error){if(/UNIQUE constraint/i.test(String(error)))return reply({error:"ครูที่เลือกถูกจัดสอนแทนในคาบนี้แล้ว กรุณารีเฟรช"},409);throw error;}
  return reply({ok:true});
}
// หน้าคาบสอนแทนของฉัน: ครูทุกคนดูได้เฉพาะของตัวเอง (ผ่านบัญชีที่ผูกกับทะเบียนบุคลากร)
async function mine(env,user){
  const {results:people}=await env.DB.prepare("SELECT personnel_id FROM personnel_accounts WHERE user_id=?").bind(user.id).all();
  const ids=people.map(p=>p.personnel_id);
  if(!ids.length)return reply({linked:false,today:null,teaching:[],covered:[],cancelled:[]});
  const marks=ids.map(()=>'?').join(',');
  const today=(await env.DB.prepare("SELECT date('now','+7 hours') AS d").first()).d;
  const {results:teaching}=await env.DB.prepare(`SELECT a.id,a.absence_date,a.period,a.notes,e.grade_level,e.classroom,e.subject,e.room_name,
    absent.full_name AS absent_name,ab.reason AS absence_reason,a.created_at
    FROM substitute_assignments a JOIN substitute_absences ab ON ab.id=a.absence_id
    LEFT JOIN timetable_entries e ON e.id=a.timetable_entry_id LEFT JOIN personnel_records absent ON absent.id=ab.teacher_id
    WHERE a.substitute_teacher_id IN (${marks}) AND a.absence_date>=date(?,'-30 days')
    ORDER BY a.absence_date DESC,a.period`).bind(...ids,today).all();
  const {results:covered}=await env.DB.prepare(`SELECT a.id,a.absence_date,a.period,e.grade_level,e.classroom,e.subject,sub.full_name AS substitute_name
    FROM substitute_assignments a JOIN substitute_absences ab ON ab.id=a.absence_id
    LEFT JOIN timetable_entries e ON e.id=a.timetable_entry_id LEFT JOIN personnel_records sub ON sub.id=a.substitute_teacher_id
    WHERE ab.teacher_id IN (${marks}) AND a.absence_date>=date(?,'-30 days')
    ORDER BY a.absence_date DESC,a.period`).bind(...ids,today).all();
  const {results:cancelled}=await env.DB.prepare(`SELECT id,absence_date,period,grade_level,classroom,subject,absent_name,action,created_at
    FROM substitute_cancellations WHERE substitute_teacher_id IN (${marks}) AND absence_date>=?
    ORDER BY absence_date,period`).bind(...ids,today).all();
  return reply({linked:true,today,teaching,covered,cancelled});
}

// Timetable reads must not initialize budget, inventory, documents or personnel backfills.
export async function handleTimetableReadRoute(request,env,pathname,method){
  if(method!=="GET"||!["/api/timetable/periods","/api/timetable/setup","/api/timetable/entries","/api/timetable/auto/config"].includes(pathname))return null;
  const user=await getCurrentUser(request,env);
  if(!user||!user.role)return reply({error:"กรุณาเข้าสู่ระบบ"},401);
  if(!["teacher","staff","executive","superadmin"].includes(user.role))return reply({error:"ไม่มีสิทธิ์เข้าถึง"},403);
  const required=pathname==="/api/timetable/periods"?["academic_years","academic_terms"]:["academic_years","academic_terms","student_enrollments","personnel_records","personnel_accounts","timetable_plans","timetable_entries",...(pathname.endsWith('/config')?["timetable_auto_config"]:[])];
  const {results}=await env.DB.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name IN (${required.map(()=>'?').join(',')})`).bind(...required).all();
  if(results.length!==required.length)return null; // First installation uses the normal migration path.
  if(pathname==="/api/timetable/periods")return timetablePeriods(env);
  const term=await termById(env,validId(new URL(request.url).searchParams.get('term_id')));
  if(!term)return reply({error:"เลือกภาคเรียนจากระบบก่อน"},400);
  if(pathname==="/api/timetable/entries")return guardedEntries(env,user,term,new URL(request.url).searchParams.get('view')==='draft'?'draft':'published');
  const canManage=await canManageTimetable(env,user);
  if(pathname==="/api/timetable/setup")return setup(env,term,canManage);
  if(!canManage)return reply({error:"เฉพาะฝ่ายวิชาการ ผู้บริหาร หรือผู้ดูแลระบบ"},403);
  const row=await env.DB.prepare('SELECT config_json FROM timetable_auto_config WHERE academic_term_id=?').bind(term.id).first();
  return reply({config:row?JSON.parse(row.config_json):null,structure:(await loadStructure(env,term.id)).structure});
}
export async function timetablePeriods(env){
  const [years,terms]=await Promise.all([
    env.DB.prepare('SELECT id,year_be,label,status FROM academic_years ORDER BY year_be DESC').all(),
    env.DB.prepare('SELECT id,academic_year_id,name,term_number,status FROM academic_terms ORDER BY academic_year_id,term_number').all()
  ]);
  return reply({years:years.results.map(y=>({...y,terms:terms.results.filter(t=>t.academic_year_id===y.id)}))});
}

export async function handleTimetableRoute(request,env,pathname,method){
  if(!pathname.startsWith("/api/timetable/")&&!pathname.startsWith("/api/substitutes/"))return null;
  const user=await getCurrentUser(request,env);if(!user||!user.role)return reply({error:"กรุณาเข้าสู่ระบบ"},401);
  if(!["teacher","staff","executive","superadmin"].includes(user.role))return reply({error:"ไม่มีสิทธิ์เข้าถึง"},403);
  const isSubstitute=pathname.startsWith('/api/substitutes/');
  if(isSubstitute){
    const allowed=await canManageSubstitutes(env,user);
    if(pathname==='/api/substitutes/permissions'&&method==='GET')return reply({can_manage:allowed,can_view_stats:await canViewPersonnelStats(env,user)});
    if(pathname==='/api/substitutes/mine'&&method==='GET'){await ensurePersonnelData(env);await ensureSchema(env);return mine(env,user);}
    if(!allowed)return reply({error:'เฉพาะเจ้าหน้าที่ฝ่ายบุคลากรหรือผู้ดูแลระบบเท่านั้น'},403);
  }
  if(pathname==="/api/timetable/periods"&&method==="GET"){await ensureAcademicData(env);return timetablePeriods(env);}
  await ensurePersonnelData(env);await ensureSchema(env);if(isSubstitute)await ensureLeaveData(env);
  const url=new URL(request.url),isTimetable=pathname.startsWith("/api/timetable/");
  if(pathname==="/api/timetable/permissions"&&method==="GET")return timetablePermissions(env,user);
  if(pathname==="/api/timetable/my-schedule"&&method==="GET")return mySchedule(env,user,validId(url.searchParams.get("term_id")));
  if(isTimetable){
    const term=await termById(env,validId(method==="GET"||method==="DELETE"?url.searchParams.get("term_id"):(await request.clone().json().catch(()=>null))?.term_id));
    if(!term)return reply({error:"เลือกภาคเรียนจากระบบก่อน"},400);
    const canManage=await canManageTimetable(env,user);
    if(pathname==="/api/timetable/setup"&&method==="GET")return setup(env,term,canManage);
    if(pathname==="/api/timetable/auto/config"&&method==="GET"){if(!canManage)return reply({error:"เฉพาะฝ่ายวิชาการ ผู้บริหาร หรือผู้ดูแลระบบ"},403);return handleAuto(request,env,term,user,pathname,method,{setup,plan,draft});}
    if(pathname==="/api/timetable/entries"&&method==="GET")return guardedEntries(env,user,term,url.searchParams.get("view")==="draft"?"draft":"published");
    // โครงเวลาเรียน (แม่แบบ ป.ต้น / ป.ปลาย): ดูได้ทุกคน แก้ได้เฉพาะฝ่ายวัดผล ผู้จัดตาราง และผู้ดูแลระบบ
    if(pathname==="/api/timetable/structure"){
      const canEdit=await canEditStructure(env,user);
      if(method==="GET")return reply({...(await loadStructure(env,term.id)),bands:BANDS,can_edit:canEdit,term});
      if(method==="PUT"){
        if(!canEdit)return reply({error:"เฉพาะฝ่ายวัดผล ฝ่ายวิชาการ หรือผู้ดูแลระบบที่แก้โครงเวลาเรียนได้"},403);
        const body=await request.json().catch(()=>null),checked=validateStructure(body?.structure);
        if(checked.error)return reply({error:checked.error},400);
        await ensureStructureSchema(env);
        await env.DB.prepare(`INSERT INTO timetable_structure(academic_term_id,config_json,updated_by) VALUES(?,?,?)
          ON CONFLICT(academic_term_id) DO UPDATE SET config_json=excluded.config_json,updated_by=excluded.updated_by,updated_at=datetime('now')`).bind(term.id,JSON.stringify(checked.structure),user.id).run();
        await env.DB.prepare("INSERT INTO audit_logs(user_id,action,resource,resource_id,details) VALUES(?,?,?,?,?)").bind(user.id,"update","timetable_structure",term.id,JSON.stringify(checked.structure)).run().catch(()=>{});
        return reply({ok:true,structure:checked.structure});
      }
    }
    if(!canManage)return reply({error:"เฉพาะฝ่ายวิชาการ ผู้บริหาร หรือผู้ดูแลระบบที่แก้ตารางสอนได้"},403);
    const autoResponse=await handleAuto(request,env,term,user,pathname,method,{setup,plan,draft});if(autoResponse)return autoResponse;
    if(pathname==="/api/timetable/slot"&&method==="PUT")return saveSlot(request,env,term,user);
    const removed=pathname.match(/^\/api\/timetable\/slot\/(\d+)$/);
    if(removed&&method==="DELETE")return deleteSlot(env,term,Number(removed[1]));
    if(removed&&method==="PATCH")return moveSlot(request,env,term,Number(removed[1]));
    if(pathname==="/api/timetable/publish"&&method==="POST")return publish(env,term,user);
  }else{
    if(pathname==="/api/substitutes/leaves"&&method==="GET")return leaveAbsences(env,url.searchParams.get("date"));
    if(pathname==="/api/substitutes/manual-lessons"&&method==="POST")return prepareManualLessons(request,env,user);
    if(pathname==="/api/substitutes/special/people"&&method==="GET"){
      const {results}=await env.DB.prepare(`SELECT p.id,p.full_name FROM personnel_records p LEFT JOIN users u ON u.id=p.user_id WHERE p.status='active' AND (p.user_id IS NULL OR u.role IN ('teacher','staff') OR (u.role='superadmin' AND COALESCE(p.personnel_type,'')<>'executive')) ORDER BY p.full_name`).all();return reply({teachers:results});
    }
    if(pathname==="/api/substitutes/special/save"&&method==="POST")return saveSpecial(request,env,user);
    if(pathname==="/api/substitutes/day-plan"&&method==="POST")return dayPlan(request,env);
    if(pathname==="/api/substitutes/day-plan/save"&&method==="POST")return saveDayPlan(request,env,user);
    if(pathname==="/api/substitutes/order-signature"&&method==="GET")return orderSignature(env);
    if(pathname==="/api/substitutes/leave-days"&&method==="GET")return leaveDays(env,url.searchParams.get("month"));
    if(pathname==="/api/substitutes/coverage"&&method==="GET")return coverage(env,url.searchParams.get("date"),validId(url.searchParams.get("teacher_id")),url.searchParams.get("mode")==="special");
    if(pathname==="/api/substitutes/assignments"&&method==="GET")return assignments(env,url.searchParams.get("date"));

    if(pathname==="/api/substitutes/assignments"&&method==="POST")return assign(request,env,user);
    if(pathname==="/api/substitutes/teachers"&&method==="GET")return teachersForDay(env,url.searchParams.get("date"));
    const one=pathname.match(/^\/api\/substitutes\/assignments\/(\d+)$/);
    if(one&&method==="DELETE")return cancelAssignment(env,Number(one[1]),user);
    if(one&&method==="PATCH")return changeAssignment(request,env,Number(one[1]),user);
  }
  return reply({error:"ไม่พบ endpoint"},404);
}
