// portal → งานของฉันวันนี้: แผนการสอนที่ยังไม่ส่งในภาคเรียนปัจจุบัน (เฉพาะวิชาที่ครูคนนั้นสอน)
import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,call} from './notifications.test.mjs';
import {ensurePersonnelData} from '../src/lib/personnel-data.js';

async function setup(){
 const env=await fixture();await ensurePersonnelData(env);
 env.raw.exec(`INSERT INTO users(id,email,password_hash,password_salt,full_name,role) VALUES (5,'pending@test','x','x','รอสิทธิ์',NULL);
 INSERT INTO academic_years(id,year_be,label,start_date,end_date,status) VALUES(7,2569,'2569','2026-05-01','2027-03-31','active');
 INSERT INTO academic_terms(id,academic_year_id,term_number,name,start_date,end_date,status) VALUES(70,7,1,'ภาคเรียนที่ 1','2026-05-16','2026-10-10','closed'),(71,7,2,'ภาคเรียนที่ 2','2026-11-01','2027-03-31','active');
 CREATE TABLE gr_subjects(id INTEGER PRIMARY KEY,academic_year_id INTEGER,grade_level TEXT,code TEXT,name TEXT,hours_per_year INTEGER,sort_order INTEGER DEFAULT 0);
 CREATE TABLE gr_courses(id INTEGER PRIMARY KEY,subject_id INTEGER,classroom TEXT);
 CREATE TABLE gr_course_teachers(course_id INTEGER,user_id INTEGER,PRIMARY KEY(course_id,user_id));
 INSERT INTO gr_subjects VALUES(1,7,'ป.4','ค14101','คณิตศาสตร์',160,1),(2,7,'ป.5','ท15101','ภาษาไทย',200,2);
 INSERT INTO gr_courses VALUES(11,1,'1'),(12,1,'2'),(21,2,'1');
 INSERT INTO gr_course_teachers VALUES(11,2),(12,2),(21,2),(21,3);`);
 return env;
}
const today=async(env,user)=>(await (await call(env,'/api/portal/today','GET',undefined,user)).json()).lesson_plans;

test('portal today: ยังไม่มีตารางแผนฯ = ทุกวิชาที่สอนยังไม่ส่ง · สองห้องชั้นเดียวกันนับเป็นวิชาเดียว',async()=>{
 const env=await setup();
 const p=await today(env,2);
 assert.equal(p.term.id,71);assert.equal(p.subjects,2);
 assert.deepEqual(p.missing,['คณิตศาสตร์ (ค14101) ป.4','ภาษาไทย (ท15101) ป.5']);
});

test('portal today: ส่งแผนแค่ 1 วิชา = ไม่มีงานค้าง · แผนของภาคอื่น/ครูคนอื่นไม่นับ · ไม่มีวิชาสอน/ยังไม่มีสิทธิ์ = null',async()=>{
 const env=await setup();
 env.raw.exec(`CREATE TABLE tm_lesson_plans(id INTEGER PRIMARY KEY,owner_id INTEGER,academic_term_id INTEGER,subject_name TEXT,subject_code TEXT,grade_level TEXT,unit_no INTEGER,file_name TEXT);
 INSERT INTO tm_lesson_plans VALUES(2,2,70,'ภาษาไทย','ท15101','ป.5',1,'b.pdf'),(3,3,71,'ภาษาไทย','ท15101','ป.5',1,'c.pdf');`);
 let p=await today(env,2);
 assert.equal(p.submitted,false,'แผนของภาคก่อนไม่นับ');assert.equal(p.required,1);
 assert.deepEqual(p.missing,['คณิตศาสตร์ (ค14101) ป.4','ภาษาไทย (ท15101) ป.5'],'ยังไม่ส่ง = ทุกวิชาที่สอนเป็นตัวเลือก');
 env.raw.exec(`INSERT INTO tm_lesson_plans VALUES(1,2,71,'คณิตศาสตร์','ค14101','ป.4',1,'a.pdf');`);
 p=await today(env,2);
 assert.equal(p.submitted,true);assert.deepEqual(p.missing,[],'ส่ง 1 วิชาแล้ว ไม่ต้องส่งภาษาไทย');
 assert.deepEqual((await today(env,3)).missing,[],'ครู ข ส่งแล้ว');
 assert.equal(await today(env,1),null,'ไม่มีวิชาที่สอน');
 assert.equal(await today(env,5),null,'ยังไม่ได้รับสิทธิ์');
 assert.equal((await call(env,'/api/portal/today','POST',{},2)).status===200,false);
});
