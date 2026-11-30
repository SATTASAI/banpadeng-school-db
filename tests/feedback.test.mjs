import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,call} from './notifications.test.mjs';

test('anonymous feedback: anyone sends, no sender stored, admins read and get notified, daily limit',async()=>{
 const env=await fixture();
 assert.equal((await call(env,'/api/feedback','POST',{message:'  '},2)).status,400);
 assert.equal((await call(env,'/api/feedback','POST',{message:'ห้องน้ำชั้น 2 ควรซ่อม'},2)).status,201);
 const cols=env.raw.prepare('PRAGMA table_info(anonymous_feedback)').all().map(c=>c.name);
 assert.deepEqual(cols,['id','message','created_at']);
 const row=env.raw.prepare('SELECT * FROM anonymous_feedback').get();
 assert.equal(row.message,'ห้องน้ำชั้น 2 ควรซ่อม');assert.match(row.created_at,/^\d{4}-\d\d-\d\d \d\d:00:00$/);
 const quota=env.raw.prepare('SELECT token FROM anonymous_feedback_quota').all();
 assert.equal(quota.length,1);assert.doesNotMatch(quota[0].token,/(^|:)2(:|$)/);assert.match(quota[0].token,/^[0-9a-f]{64}$/);
 const teacher=await (await call(env,'/api/feedback','GET',undefined,2)).json();
 assert.equal(teacher.canRead,false);assert.equal(teacher.items,undefined);
 const admin=await (await call(env,'/api/feedback')).json();
 assert.equal(admin.canRead,true);assert.equal(admin.items.length,1);assert.equal(admin.items[0].user_id,undefined);
 const bell=await (await call(env,'/api/notifications')).json();
 assert.ok(bell.notifications.some(n=>n.message_key.startsWith('feedback:')&&n.url==='/feedback.html'));
 const teacherBell=await (await call(env,'/api/notifications','GET',undefined,2)).json();
 assert.ok(!teacherBell.notifications.some(n=>n.message_key.startsWith('feedback:')));
 for(let i=0;i<4;i++)assert.equal((await call(env,'/api/feedback','POST',{message:'ข้อ '+i},2)).status,201);
 assert.equal((await call(env,'/api/feedback','POST',{message:'เกิน'},2)).status,429);
 assert.equal((await call(env,'/api/feedback','POST',{message:'คนอื่นยังส่งได้'},3)).status,201);
});

test('หน้าข้อความ (แอดมิน): จุดแดงข้อเสนอแนะใหม่ · กดดูแล้วหาย · ครูทั่วไปไม่เห็นแท็บ',async()=>{
 const env=await fixture();
 const unread=async(u=1)=>(await call(env,'/api/feedback/unread','GET',undefined,u)).json();
 assert.deepEqual(await unread(2),{admin:false,unread:false},'ครูทั่วไปไม่ใช่แอดมิน');
 assert.equal((await call(env,'/api/feedback/seen','POST',{id:1},2)).status,403);
 assert.equal((await unread()).unread,false,'ยังไม่มีข้อเสนอแนะ');
 await call(env,'/api/feedback','POST',{message:'ข้อเสนอ 1'},2);
 let u=await unread();assert.equal(u.admin,true);assert.equal(u.unread,true);
 assert.equal((await call(env,'/api/feedback/seen','POST',{id:u.latest_id})).status,200);
 assert.equal((await unread()).unread,false,'เห็นแล้ว');
 await call(env,'/api/feedback/seen','POST',{id:0});
 assert.equal((await unread()).unread,false,'ย้อนจุดอ่านไม่ได้');
 await call(env,'/api/feedback','POST',{message:'ข้อเสนอ 2'},3);
 assert.equal((await unread()).unread,true,'ข้อเสนอแนะใหม่ขึ้นจุดแดงอีก');
 await call(env,'/api/feedback/seen','POST',{id:999});
 assert.equal(env.raw.prepare('SELECT last_id FROM anonymous_feedback_seen WHERE user_id=1').get().last_id,2,'ไม่เกิน id ล่าสุดจริง');
 assert.deepEqual(env.raw.prepare('PRAGMA table_info(anonymous_feedback)').all().map(c=>c.name),['id','message','created_at'],'ไม่เพิ่มคอลัมน์ผู้ส่ง');
});

test('จุดเก็บข้อเสนอแนะ (บัญชีของฉัน): ช่วงวันที่ไทย + สรุปตาราง PDF/DOCX',async()=>{
 const env=await fixture();
 await call(env,'/api/feedback','POST',{message:'ข้อเสนอเก่า'},2);
 env.raw.exec(`INSERT INTO anonymous_feedback (message,created_at) VALUES ('ปลายเดือน','2026-10-31 18:00:00'),('ต้นเดือน','2026-11-01 05:00:00')`);
 const get=async q=>(await call(env,'/api/feedback'+q)).json();
 let d=await get('?from=2026-11-01&to=2026-11-01');
 assert.deepEqual(d.items.map(x=>x.message).sort(),['ต้นเดือน','ปลายเดือน'].sort(),'18:00 UTC 31 ต.ค. = 1 พ.ย. เวลาไทย');assert.equal(d.total,3);
 d=await get('?to=2026-10-31');assert.equal(d.items.length,0);
 assert.equal((await call(env,'/api/feedback?from=2026-12-01&to=2026-11-01')).status,400);
 assert.equal((await get('?all=1')).items.length,3);
 assert.equal((await (await call(env,'/api/feedback?all=1','GET',undefined,2)).json()).items,undefined,'ครูทั่วไปอ่านไม่ได้');
 await import('../public/js/feedback-export.js');const FX=globalThis.FeedbackExport;
 const items=[{id:2,message:'ห้องน้ำ <ชั้น 2> & ก๊อกน้ำ',created_at:'2026-11-01 05:00:00'},{id:1,message:'ข้อแรก',created_at:'2026-10-31 18:00:00'}];
 const m=FX.model(items,{from:'2026-11-01',to:''});
 assert.deepEqual(m.rows.map(r=>r[0]+':'+r[2]),['1:ข้อแรก','2:ห้องน้ำ <ชั้น 2> & ก๊อกน้ำ'],'เรียงเก่า→ใหม่');
 assert.match(m.sub,/จำนวน 2 รายการ/);assert.match(m.sub,/ถึง ปัจจุบัน/);
 const doc=FX.docxFiles(items)['word/document.xml'];
 assert.match(doc,/<w:tblHeader\/>/);assert.match(doc,/ห้องน้ำ &lt;ชั้น 2&gt; &amp; ก๊อกน้ำ/);assert(!doc.includes('<ชั้น'),'escape XML');
 const pdf=FX.pdfDefinition(items);const table=pdf.content.find(c=>c.table).table;
 assert.equal(table.headerRows,1);assert.equal(table.body.length,3);
 assert.equal(FX.pdfDefinition([]).content.find(c=>c.table).table.body[1][0].text,'ไม่มีข้อเสนอแนะในช่วงนี้');
 const long='ข้อเสนอแนะยาวมาก'.repeat(40);assert(FX.breakText(long,300).includes('\n'),'ตัดบรรทัดภาษาไทย');
});
