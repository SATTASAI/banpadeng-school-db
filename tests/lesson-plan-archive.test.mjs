// แผนการสอนย้อนหลัง (ปีการศึกษา 2568) จากโฟลเดอร์ Google Drive "แผนการสอน" → เมนูแผนการจัดการเรียนการสอน
import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,call} from './notifications.test.mjs';
import worker from '../src/index.js';
import {signJWT} from '../src/lib/crypto.js';
import {parseTerm,parseUnit,nameKey,matchTeacher,DEFAULT_ARCHIVE_FOLDER_ID} from '../src/routes/lesson-plan-archive.js';

const ROOT=DEFAULT_ARCHIVE_FOLDER_ID,F='application/vnd.google-apps.folder',DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const folder=(id,name)=>({id,name,mimeType:F});
const file=(id,name,mimeType=DOCX)=>({id,name,mimeType,size:'1000',modifiedTime:'2025-12-15T04:08:40Z'});
// เปิดหน้าครั้งแรก: ตอบทันทีแล้วดึงจาก Drive เบื้องหลัง (ctx.waitUntil) — รอให้เสร็จก่อนเปิดครั้งถัดไป
async function openBg(env,path,user=1){const jobs=[];const token=await signJWT({sub:user},env.JWT_SECRET);
 const r=await worker.fetch(new Request('https://school.test'+path,{headers:{Cookie:`bpd_session=${token}`}}),env,{waitUntil:(p)=>jobs.push(p)});
 const body=await r.json();await Promise.all(jobs);return {body,jobs:jobs.length};}
let TREE;
const reset=()=>{TREE={
 [ROOT]:[folder('gThai0000001','กลุ่มสาระการเรียนรู้ภาษาไทย'),folder('gKinder00001','ปฐมวัย')],
 gThai0000001:[folder('y2568000001','ปีการศึกษา 2568'),folder('y2569000001','ปีการศึกษา 2569')],
 gKinder00001:[folder('y2568000002','ปีการศึกษา2568')],
 y2568000001:[folder('tMatch00001','นาง ครู ก'),folder('tOther00001','นางสาวรพีภรณ์  สร้อยดอกไม้')],
 y2569000001:[folder('tNew0000001','ครู ข')],
 y2568000002:[file('kPlan000001','แผนปฐมวัย.pdf','application/pdf')],
 tMatch00001:[folder('term2000001','ภาคเรียนที่ 2'),file('fTerm100001','แผนการสอน ป-๒ เทอม ๑ ภาษาไทย.docx')],
 term2000001:[folder('unit3000001','หน่วยที่ ๓')],
 unit3000001:[file('fUnit300001','แผนหน่วย 3.docx'),file('gDoc0000001','แผนออนไลน์','application/vnd.google-apps.document')],
 tOther00001:[file('fOther00001','อ่านออก เขียนได้ ป.2.pdf','application/pdf')],
 tNew0000001:[file('fNew0000001','ไม่ควรเข้า.docx')],
};};
reset();
let calls=[],SCOPE='https://www.googleapis.com/auth/drive';
const realFetch=globalThis.fetch;
globalThis.fetch=async(url,init={})=>{url=String(url);
 if(!/googleapis|oauth2/.test(url))return realFetch(url,init);
 const method=init.method||'GET';calls.push(`${method} ${url}`);
 if(url.includes('tokeninfo'))return Response.json({scope:SCOPE});
 if(url.includes('oauth2'))return Response.json({access_token:'tok',expires_in:3600});
 if(url.includes('/about?'))return Response.json({user:{emailAddress:'bbdschool2016@gmail.com'}});
 if(url.includes('/files?q=')){const q=decodeURIComponent(url.split('q=')[1].split('&')[0]);
  const parents=[...q.matchAll(/'([^']+)' in parents/g)].map(m=>m[1]);
  if(q.includes("name = '"))return Response.json({files:[]});
  return Response.json({files:parents.flatMap(p=>(TREE[p]||[]).map(f=>({...f,parents:[p]})))});}
 if(url.includes('/export?'))return new Response(`EXPORT:${/files\/([^/]+)\/export/.exec(url)[1]}:${decodeURIComponent(url.split('mimeType=')[1])}`);
 if(url.includes('alt=media'))return new Response(`BYTES:${/files\/([^?]+)/.exec(url)[1]}`);
 return Response.json({});
};

async function setup(){
 const env=await fixture();
 Object.assign(env,{GOOGLE_DRIVE_CLIENT_ID:'a',GOOGLE_DRIVE_CLIENT_SECRET:'b',GOOGLE_DRIVE_REFRESH_TOKEN:'c',GOOGLE_DRIVE_FOLDER_ID:'root'});
 env.raw.exec(`INSERT INTO users(id,email,password_hash,password_salt,full_name,role) VALUES (9,'exec@test','x','x','รอง ผอ.','executive')`);
 return env;
}

test('อ่านภาคเรียน/หน่วยจากชื่อโฟลเดอร์และไฟล์ (เลขไทยได้) และตัดคำนำหน้าชื่อครู',()=>{
 assert.equal(parseTerm('ภาคเรียนที่ 1 / หน่วยที่ 2 / x.pdf'),1);assert.equal(parseTerm('แผน ป-๒ เทอม ๒.docx'),2);assert.equal(parseTerm('แผน 2568.pdf'),null);
 assert.equal(parseUnit('หน่วยที่ ๑๒'),12);assert.equal(parseUnit('หน่วยการเรียนรู้ที่ 4'),4);assert.equal(parseUnit('แผนรวม'),null);
 assert.equal(nameKey('นางสาวรพีภรณ์  สร้อยดอกไม้'),nameKey('รพีภรณ์ สร้อยดอกไม้'));assert.equal(nameKey('นาง ครู ก'),nameKey('ครู ก'));
});

test('ปี 2568 แสดงเป็นภาคเรียนย้อนหลัง ซิงค์จาก Drive อัตโนมัติครั้งแรก: ครู→กลุ่มสาระ→หน่วย→ไฟล์',async()=>{
 const env=await setup();reset();
 const first=await openBg(env,'/api/lesson-plans/progress?term_id=-25682');
 assert.equal(first.body.archive.syncing,true,'ครั้งแรกไม่รอ Drive');assert.equal(first.body.archive.files,0);assert.equal(first.jobs,1);
 assert.equal((await openBg(env,'/api/lesson-plans/progress?term_id=-25682')).jobs,0,'ดึงสำเร็จแล้วไม่ดึงซ้ำ');
 const d=await (await call(env,'/api/lesson-plans/progress?term_id=-25682')).json();
 assert.deepEqual(d.terms.filter(t=>t.status==='archive'&&t.year_be===2568).map(t=>t.id),[-25682,-25681]);
 assert.equal(d.term.year_be,2568);assert.equal(d.archive.files,5,'ไม่รวมไฟล์ปี 2569');assert.equal(d.archive.can_sync,true);
 const matched=d.teachers.find(t=>t.user_id===2);
 assert.ok(matched,'จับคู่ "นาง ครู ก" กับบัญชี ครู ก');
 const thai=matched.subjects.find(s=>s.label==='กลุ่มสาระการเรียนรู้ภาษาไทย');
 assert.deepEqual(thai.units.map(u=>u.unit_no),[3]);assert.equal(thai.units[0].files.length,2,'ภาค 2 ไม่มีไฟล์ "เทอม ๑"');
 const other=d.teachers.find(t=>t.full_name==='นางสาวรพีภรณ์ สร้อยดอกไม้');
 assert.equal(other.matched,false);assert(other.user_id<0);assert.equal(other.subjects[0].units[0].unit_no,0);
 const t1=await (await call(env,'/api/lesson-plans/progress?term_id=-25681')).json();
 const m1=t1.teachers.find(t=>t.user_id===2).subjects[0].units;
 assert.deepEqual(m1.map(u=>u.files.map(f=>f.file_name)),[['แผนการสอน ป-๒ เทอม ๑ ภาษาไทย.docx']]);
 assert(t1.teachers.some(t=>t.full_name==='ไม่ระบุครู'||t.subjects.some(s=>s.label==='ปฐมวัย')),'ไฟล์ปฐมวัยที่ไม่อยู่ในโฟลเดอร์ครู');
 // เปิดไฟล์: PDF ตรง, Google Docs ดาวน์โหลดเป็น .docx และดูเป็น PDF
 const gdoc=thai.units[0].files.find(f=>f.file_name==='แผนออนไลน์');
 const dl=await call(env,`/api/lesson-plans/files/${gdoc.id}?download=1`);
 assert.match(await dl.text(),/^EXPORT:gDoc0000001:application\/vnd\.openxmlformats/);assert.match(dl.headers.get('Content-Disposition'),/\.docx/);
 assert.match(await (await call(env,`/api/lesson-plans/preview/${gdoc.id}`)).text(),/^EXPORT:gDoc0000001:application\/pdf/);
 const pdf=other.subjects[0].units[0].files[0];
 assert.equal(await (await call(env,`/api/lesson-plans/files/${pdf.id}`)).text(),'BYTES:fOther00001');
});

test('ซิงค์ใหม่: ผู้บริหารกดไม่ได้ · ไฟล์ที่ถูกลบจาก Drive หายจากรายการ',async()=>{
 const env=await setup();reset();
 await call(env,'/api/lesson-plans/progress?term_id=-25682');
 assert.equal((await call(env,'/api/lesson-plans/archive-sync','POST',{term_id:-25682},9)).status,403);
 assert.equal((await call(env,'/api/lesson-plans/archive-sync','POST',{term_id:1},1)).status,400);
 TREE.tOther00001=[];
 const r=await call(env,'/api/lesson-plans/archive-sync','POST',{term_id:-25682},1);
 assert.equal(r.status,200);assert.equal((await r.json()).files,4);
 const d=await (await call(env,'/api/lesson-plans/progress?term_id=-25682')).json();
 assert(!d.teachers.some(t=>t.full_name.includes('รพีภรณ์')));
 assert(!calls.some(c=>/^(PATCH|DELETE)/.test(c)),'ไม่แก้ไฟล์ใน Drive');
});

test('มองไม่เห็นโฟลเดอร์: บอกสาเหตุ (สิทธิ์ drive.file / ต้องแชร์โฟลเดอร์ให้บัญชีระบบ)',async()=>{
 const env=await setup();reset();TREE[ROOT]=[];
 SCOPE='https://www.googleapis.com/auth/drive.file';
 let r=await call(env,'/api/lesson-plans/archive-sync','POST',{term_id:-25682},1);
 assert.equal(r.status,502);assert.match((await r.json()).error,/bbdschool2016@gmail\.com.*drive\.file/);
 SCOPE='https://www.googleapis.com/auth/drive';
 r=await call(env,'/api/lesson-plans/archive-sync','POST',{term_id:-25682},1);
 assert.match((await r.json()).error,/แชร์โฟลเดอร์ "แผนการสอน" ให้ bbdschool2016@gmail\.com/);
 SCOPE='https://www.googleapis.com/auth/drive';reset();
});

test('ปีที่มีภาคเรียนจริง (2569): ไฟล์จาก Drive "แผนการสอน" เป็นงานย้อนหลัง ไม่ปนกับภาคจริง · ไม่ระบุภาค = ภาค 1 · ซิงค์ไม่สำเร็จบันทึกสาเหตุ',async()=>{
 const env=await setup();reset();
 env.raw.exec(`INSERT OR IGNORE INTO academic_years(year_be,label,start_date,end_date,status) VALUES(2569,'ปีการศึกษา 2569','2026-05-16','2027-03-31','active')`);
 const y=env.raw.prepare('SELECT id FROM academic_years WHERE year_be=2569').get().id;
 if(!env.raw.prepare('SELECT 1 FROM academic_terms WHERE academic_year_id=? AND term_number=1').get(y))env.raw.exec(`INSERT INTO academic_terms(academic_year_id,term_number,name,start_date,end_date,status) VALUES(${y},1,'ภาค 1','2026-05-16','2026-10-10','closed')`);
 let d=await (await call(env,'/api/lesson-plans/progress')).json();
 const term=d.terms.find(t=>t.year_be===2569&&t.term_number===1&&t.id>0);
 assert.deepEqual(d.terms.filter(t=>t.year_be===2569&&t.status==='archive').map(t=>t.id),[-25692,-25691],'ปีที่มีภาคจริงก็มีภาคย้อนหลังจาก Drive');
 await openBg(env,'/api/lesson-plans/progress?term_id=-25691');
 d=await (await call(env,`/api/lesson-plans/progress?term_id=${term.id}`)).json();
 assert.equal(d.archive,undefined,'ภาคจริงไม่รวมไฟล์จาก Drive');assert(!d.teachers.some(x=>x.user_id===3&&x.files));
 d=await (await call(env,'/api/lesson-plans/progress?term_id=-25691')).json();
 assert.equal(d.archive.year_be,2569);assert.equal(d.archive.files,1);
 assert.deepEqual(d.teachers.find(x=>x.user_id===3).subjects.flatMap(s=>s.units.flatMap(u=>u.files.map(f=>f.file_name))),['ไม่ควรเข้า.docx'],'ไม่ระบุภาค → ภาค 1');
 d=await (await call(env,'/api/lesson-plans/progress?term_id=-25692')).json();
 assert(!d.teachers.some(x=>x.user_id===3),'ไม่ระบุภาคไม่แสดงในภาค 2');
 assert.equal((await call(env,'/api/lesson-plans/archive-sync','POST',{term_id:-25692},1)).status,200);
 // ซิงค์ไม่สำเร็จ → บันทึกสาเหตุใน lesson_plan_archive_state
 TREE[ROOT]=[];SCOPE='https://www.googleapis.com/auth/drive.file';
 assert.equal((await call(env,'/api/lesson-plans/archive-sync','POST',{term_id:-25692},1)).status,502);
 assert.match(env.raw.prepare('SELECT error FROM lesson_plan_archive_state WHERE year_be=2569').get().error,/drive\.file/);
 SCOPE='https://www.googleapis.com/auth/drive';reset();
});

test('จับคู่ชื่อโฟลเดอร์ครูที่มีคำเกิน/สะกดผิดเล็กน้อย/มีแค่ชื่อต้น กับบัญชี',()=>{
 const users=[[16,'นางสาววรรณมาศ จันทร์ชัง'],[20,'นางสาวรพีภรณ์ สร้อยดอกไม้'],[39,'นางพรรณราย คงชาติ'],[46,'นางสาวจิราภา ไม้แก้ว'],[51,'นายณัฐกิจ พูลพิพัฒน์'],[65,'ว่าที่ร้อยตรีชรินทร์ คงชาติ']];
 const map=new Map(users.map(([id,n])=>[nameKey(n),id])),first=new Map([['วรรณมาศ',16],['รพีภรณ์',20],['พรรณราย',39],['จิราภา',46],['ณัฐกิจ',51],['ชรินทร์',65]]);
 const idx={map,first};
 assert.equal(matchTeacher(idx,'แผนการสอนนางสาวจิราภา ไม้แก้วป.5'),46);
 assert.equal(matchTeacher(idx,'ชรินทร์ คงชาติ (การงานป6)'),65);
 assert.equal(matchTeacher(idx,'นางสาวรรณมาศ จันทร์ชัง'),16);
 assert.equal(matchTeacher(idx,'นางสาวรพีภรณ์ สร้อยดอกไม้ ป.2'),20);
 assert.equal(matchTeacher(idx,'นายณัฐกิจ ป.3'),51);
 assert.equal(matchTeacher(idx,'อ.1'),null);
 idx.map.set(nameKey('นางสาวจรรยาภรณ์ สังข์ทอง'),15);
 assert.equal(matchTeacher(idx,'นางสาวราชาวดี สังข์ทอง'),15,'เปลี่ยนชื่อ ราชาวดี → จรรยาภรณ์');
 assert.equal(matchTeacher(idx,'นายกิตติภณ จิตรดำรงค์ แผนป.5'),null);
});
