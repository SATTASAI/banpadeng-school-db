import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fixture,call} from './notifications.test.mjs';
import {orderPosition,orderName,normalizeContent,ROLE_CHOICES} from '../src/routes/assignment-orders.js';

const ctx=vm.createContext({Intl});vm.runInContext(fs.readFileSync('public/js/assignment-order-export.js','utf8'),ctx);
const X=ctx.AssignmentOrderExport;

async function seed(){
 const env=await fixture();await call(env,'/api/overview');
 env.raw.exec(`INSERT INTO users(id,email,password_hash,password_salt,full_name,role) VALUES
  (4,'deputy@test','x','x','รอง ทดสอบ','executive'),(5,'director@test','x','x','ผอ ทดสอบ','executive');`);
 const add=(uid,name,position,rank)=>{const id=Number(env.raw.prepare(`INSERT INTO personnel_records(full_name,normalized_name,position,academic_rank,status,personnel_type) VALUES(?,?,?,?, 'active','teacher')`).run(name,name.replace(/\s/g,''),position,rank).lastInsertRowid);
  if(uid)env.raw.prepare('INSERT OR REPLACE INTO personnel_accounts(user_id,personnel_id) VALUES(?,?)').run(uid,id);return id;};
 const ids={deputy:add(4,'นางสาวรอง ทดสอบ','รองผู้อำนวยการโรงเรียน',''),director:add(5,'นายผอ ทดสอบ','ผู้อำนวยการโรงเรียน',''),
  t3:add(3,'นายครูข ทดสอบ','ครู','ชำนาญการพิเศษ'),t2:add(2,'นางครูก ทดสอบ','ครู','ชำนาญการ'),outside:add(null,'นายไม่มีบัญชี','ครูอัตราจ้าง','')};
 env.raw.exec("INSERT INTO budget_role_assignments(role_key,department,user_id) VALUES('deputy_director','general',4)");
 const proj=(dept,name)=>Number(env.raw.prepare("INSERT INTO projects(department,name,fiscal_year,created_by) VALUES(?,?,2570,1)").run(dept,name).lastInsertRowid);
 ids.pg=proj('general','ค่ายลูกเสือ');ids.pa=proj('academic','วันวิชาการ');
 return {env,ids};
}
const body=(ids,extra={})=>({title:'แต่งตั้งคณะกรรมการเข้าค่ายลูกเสือ ปี 2569',department:'general',project_id:ids.pg,number:'12/2569',announce_date:'2026-06-20',preamble:'ด้วยโรงเรียน…',
 sections:[{title:'คณะกรรมการฝ่ายอำนวยการ',duty:'ให้คำปรึกษา',groups:[{title:'',members:[
  {personnel_id:ids.t3,name:'นายครูข ทดสอบ',position:'ครูคศ. 3',role:'ประธาน/กรรมการ'},
  {personnel_id:ids.outside,name:'นายไม่มีบัญชี',position:'ครูอัตราจ้าง',role:'กรรมการ'},
  {personnel_id:null,name:'วิทยากรภายนอก',position:'',role:'กรรมการ'}]}]}],...extra});
const feed=async(env,user)=>(await (await call(env,'/api/notifications','GET',undefined,user)).json()).notifications.filter(n=>n.message_key.startsWith('order:'));

test('คำสั่งมอบหมายงาน: ส่ง = ประกาศทันที แจ้งทุกคนที่มีชื่อ · แก้แล้วส่งใหม่แจ้ง "แก้ไข" เฉพาะคนที่งานเปลี่ยน · บังคับเลขที่/วันที่ประกาศ',async()=>{
 const {env,ids}=await seed();
 const meta=await (await call(env,'/api/assignment-orders/meta','GET',undefined,2)).json();
 assert.equal(meta.director.name,'นายผอ ทดสอบ');
 env.raw.exec("UPDATE personnel_records SET prefix='ว่าที่ร.ต.', full_name='ว่าที่ร้อยตรีชรินทร์ คงชาติ' WHERE id="+ids.t2);
 const meta2=await (await call(env,'/api/assignment-orders/meta','GET',undefined,2)).json();
 assert.equal(meta2.personnel.find(p=>p.id===ids.t2).name,'ว่าที่ร้อยตรีชรินทร์ คงชาติ','ไม่เติมคำนำหน้าซ้ำ');
 assert.equal(meta.personnel.find(p=>p.id===ids.t3).order_position,'ครู คศ.๓');
 // ร่าง: ผู้อื่นมองไม่เห็น ไม่แจ้งใคร
 let r=await call(env,'/api/assignment-orders','POST',body(ids),2);assert.equal(r.status,201);const {id,status}=await r.json();assert.equal(status,'draft');
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'GET',undefined,3)).status,403);
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'PUT',body(ids),3)).status,403);
 assert.equal((await feed(env,3)).length,0);
 // ส่งต้องมีเลขที่คำสั่ง วันที่ประกาศ ฝ่าย และโครงการ
 for(const [extra,msg] of [[{number:''},/เลขที่คำสั่ง/],[{announce_date:''},/วันที่ประกาศ/],[{department:''},/เลือกฝ่าย/],[{project_id:null},/เลือกโครงการ/]]){
  r=await call(env,`/api/assignment-orders/${id}`,'PUT',{...body(ids,extra),submit:true},2);assert.equal(r.status,400);assert.match((await r.json()).error,msg);
 }
 // ส่ง = ประกาศทันที แจ้งทุกคนที่มีชื่อ (ไม่รอ ผอ.) · ผอ. + superadmin ได้รับแจ้งว่าประกาศ · รอง ผอ. ไม่ได้รับ
 r=await call(env,`/api/assignment-orders/${id}`,'PUT',{...body(ids),submit:true},2);assert.equal((await r.json()).status,'acknowledged');
 let t3=await feed(env,3);assert.equal(t3.length,1);assert.match(t3[0].message,/ได้รับมอบหมายตามคำสั่ง ที่ 12\/2569/);assert.match(t3[0].message,/คณะกรรมการฝ่ายอำนวยการ/);assert.equal(t3[0].url,'/assignment-orders.html?order='+id);
 assert.match((await feed(env,5))[0].message,/ประกาศคำสั่ง/);assert.equal((await feed(env,1)).length,1);assert.equal((await feed(env,4)).length,0);
 let t2=await feed(env,2);assert.equal(t2.length,1,'ผู้สร้างได้รับแจ้งตอนประกาศครั้งแรก');assert.match(t2[0].message,/ของท่านแล้ว/);
 const d0=await (await call(env,`/api/assignment-orders/${id}`,'GET',undefined,2)).json();assert.equal(d0.order.status_label,'ประกาศแล้ว');assert.equal(d0.order.can_acknowledge,false);
 // ผู้มีชื่อดูได้ แต่หน้ารายการยังแสดงเฉพาะที่ตนสร้าง · ผู้สร้างแก้ได้ ลบไม่ได้
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'GET',undefined,3)).status,200);
 assert.equal((await (await call(env,'/api/assignment-orders','GET',undefined,3)).json()).orders.length,0);
 assert.equal(d0.order.can_edit,true);assert.equal(d0.order.can_delete,false);assert.equal(d0.order.content.sections[0].groups[0].members[2].personnel_id,null);
 // แก้เฉพาะข้อความ (ไม่แตะรายชื่อ/งาน) แล้วส่ง = ไม่แจ้งผู้มีชื่อซ้ำ
 r=await call(env,`/api/assignment-orders/${id}`,'PUT',{...body(ids,{title:'แก้ชื่อเรื่อง'}),submit:true},2);assert.equal((await r.json()).notified,0);
 assert.equal((await feed(env,3)).length,1);assert.ok((await feed(env,5)).some(n=>/แก้ไขคำสั่ง/.test(n.message)));
 // เปลี่ยนหน้าที่ของครู ข + เพิ่มรอง ผอ. → แจ้ง "แก้ไข" เฉพาะสองคนนี้
 const changed=body(ids);changed.sections[0].groups[0].members[0].role='กรรมการ';changed.sections[0].groups[0].members.push({personnel_id:ids.deputy,name:'นางสาวรอง ทดสอบ',position:'',role:'ที่ปรึกษา'});
 r=await call(env,`/api/assignment-orders/${id}`,'PUT',{...changed,submit:true},2);assert.equal((await r.json()).notified,2);
 t3=await feed(env,3);assert.equal(t3.length,2);assert.ok(t3.some(n=>/แก้ไข: งาน\/หน้าที่ของท่านเปลี่ยน/.test(n.message)));
 assert.match((await feed(env,4))[0].message,/แก้ไข: ท่านได้รับมอบหมายเพิ่ม/);
 // บันทึกร่างหลังประกาศ = กลับเป็นร่าง ไม่แจ้งใคร
 r=await call(env,`/api/assignment-orders/${id}`,'PUT',body(ids,{title:'ร่างใหม่'}),2);assert.equal((await r.json()).status,'draft');assert.equal((await feed(env,3)).length,2);
 // นำครู ข ออก แล้วส่ง → แจ้งว่าถูกนำออก (เทียบกับรายชื่อที่แจ้งครั้งก่อน) · ลิงก์ไปคำสั่งของฉัน
 const removed=body(ids);removed.sections[0].groups[0].members.splice(0,1);removed.sections[0].groups[0].members.push({personnel_id:ids.deputy,name:'นางสาวรอง ทดสอบ',position:'',role:'ที่ปรึกษา'});
 r=await call(env,`/api/assignment-orders/${id}`,'PUT',{...removed,submit:true},2);assert.equal((await r.json()).notified,1);
 t3=await feed(env,3);assert.equal(t3.length,3);const out=t3.find(n=>/ชื่อของท่านถูกนำออก/.test(n.message));assert.ok(out);assert.equal(out.url,'/assignment-orders.html?mine=1');
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'GET',undefined,3)).status,403,'ถูกนำออกแล้วดูไม่ได้');
 assert.equal((await feed(env,4)).length,1,'รอง ผอ. งานเดิม ไม่แจ้งซ้ำ');
 assert.equal((await feed(env,2)).length,1,'แก้ไขแล้วส่งใหม่ ไม่แจ้งผู้สร้างซ้ำ');
 assert.equal((await call(env,`/api/assignment-orders/${id}/cancel`,'POST',{},3)).status,403);
 assert.equal((await call(env,`/api/assignment-orders/${id}/cancel`,'POST',{},2)).status,200);
 assert.equal(env.raw.prepare('SELECT status FROM assignment_orders WHERE id=?').get(id).status,'cancelled');
});

test('ผู้สร้างที่มีชื่อในคำสั่งเองได้รับแจ้ง "ได้รับมอบหมาย" ครั้งเดียวตอนประกาศ',async()=>{
 const {env,ids}=await seed();
 const b=body(ids);b.sections[0].groups[0].members.push({personnel_id:ids.t2,name:'นางครูก ทดสอบ',position:'',role:'กรรมการ'});
 const r=await call(env,'/api/assignment-orders','POST',{...b,submit:true},2);assert.equal(r.status,201);
 const mine=await feed(env,2);assert.equal(mine.length,1);assert.match(mine[0].message,/ได้รับมอบหมายตามคำสั่ง/);
 await call(env,`/api/assignment-orders/${(await r.json()).id}`,'PUT',{...b,title:'แก้',submit:true},2);
 assert.equal((await feed(env,2)).length,1);
});

test('คำสั่งเก่าที่ค้างรอ รอง ผอ. — ผอ. รับทราบได้ทันที',async()=>{
 const {env,ids}=await seed();
 const {id}=await (await call(env,'/api/assignment-orders','POST',body(ids),2)).json();
 env.raw.prepare("UPDATE assignment_orders SET status='pending_deputy', submitted_at=datetime('now') WHERE id=?").run(id);
 assert.equal((await call(env,`/api/assignment-orders/${id}/acknowledge`,'POST',{},4)).status,403);
 const r=await call(env,`/api/assignment-orders/${id}/acknowledge`,'POST',{},5);assert.equal((await r.json()).status,'acknowledged');
});

test('ส่วนงานที่มีอยู่: รวมจากคำสั่งเดิม ใช้ร่วมกัน ไม่เอาร่าง/ยกเลิกของผู้อื่น ตัดซ้ำ และตำแหน่งตามทะเบียนล่าสุด',async()=>{
 const {env,ids}=await seed();
 const draft=await (await call(env,'/api/assignment-orders','POST',body(ids,{title:'ร่างของครู ก',sections:[{title:'ฝ่ายร่าง',groups:[{members:[{personnel_id:ids.t2,name:'x',position:'',role:'กรรมการ'}]}]}]}),2)).json();
 await call(env,'/api/assignment-orders','POST',{...body(ids),submit:true},2);
 await call(env,'/api/assignment-orders','POST',{...body(ids,{title:'ซ้ำ'}),submit:true},2);
 const gone=await (await call(env,'/api/assignment-orders','POST',{...body(ids,{title:'จะยกเลิก',sections:[{title:'ฝ่ายยกเลิก',groups:[{members:[{personnel_id:ids.t2,name:'x',role:'กรรมการ'}]}]}]}),submit:true},2)).json();
 await call(env,`/api/assignment-orders/${gone.id}/cancel`,'POST',{},2);
 const mine=(await (await call(env,'/api/assignment-orders/sections','GET',undefined,2)).json()).sections;
 assert.deepEqual(mine.map(x=>x.title).sort(),['คณะกรรมการฝ่ายอำนวยการ','ฝ่ายร่าง'].sort(),'ร่างของตนเองใช้ได้ ส่วนงานซ้ำแสดงครั้งเดียว ยกเลิกไม่แสดง');
 const other=(await (await call(env,'/api/assignment-orders/sections','GET',undefined,3)).json()).sections;
 assert.deepEqual(other.map(x=>x.title),['คณะกรรมการฝ่ายอำนวยการ'],'ผู้อื่นไม่เห็นร่าง');
 const s=other[0];assert.equal(s.duty,'ให้คำปรึกษา');assert.equal(s.member_count,3);
 const m=s.groups[0].members;assert.equal(m[0].position,'ครู คศ.๓','ตำแหน่งจากทะเบียนล่าสุด');assert.equal(m[0].role,'ประธาน/กรรมการ');assert.equal(m[2].personnel_id,null);
 assert(draft.id);
});

test('ลบคำสั่ง: เฉพาะ superadmin/แอดมิน ทุกสถานะ · ซ่อนจากทุกคน เก็บแถวไว้ และลบแจ้งเตือนของคำสั่ง',async()=>{
 const {env,ids}=await seed();
 const a=(await (await call(env,'/api/assignment-orders','POST',{...body(ids),submit:true},2)).json()).id;
 const b=(await (await call(env,'/api/assignment-orders','POST',body(ids,{title:'ร่าง'}),2)).json()).id;
 assert.equal((await feed(env,5)).length,1);
 assert.equal((await call(env,`/api/assignment-orders/${a}`,'DELETE',undefined,3)).status,403);
 assert.equal((await call(env,`/api/assignment-orders/${a}`,'DELETE',undefined,2)).status,403,'ผู้สร้างที่ไม่ใช่แอดมินลบไม่ได้');
 assert.equal((await (await call(env,`/api/assignment-orders/${a}`,'GET',undefined,2)).json()).order.can_delete,false);
 assert.equal((await call(env,`/api/assignment-orders/${a}`,'DELETE',undefined,4)).status,200,'แอดมิน (executive) ลบได้');
 assert.equal((await call(env,`/api/assignment-orders/${b}`,'DELETE',undefined,1)).status,200,'superadmin ลบได้');
 assert.equal((await feed(env,5)).length,0);
 assert.equal((await call(env,`/api/assignment-orders/${a}`,'GET',undefined,2)).status,404);
 assert.equal((await (await call(env,'/api/assignment-orders','GET',undefined,1)).json()).orders.length,0);
 assert.equal((await (await call(env,'/api/assignment-orders/sections','GET',undefined,2)).json()).sections.length,0);
 assert.equal(env.raw.prepare('SELECT COUNT(*) n FROM assignment_orders WHERE deleted_at IS NOT NULL').get().n,2);
 assert.equal((await call(env,`/api/assignment-orders/${a}/acknowledge`,'POST',{},4)).status,404);
});

test('โครงการต้องอยู่ในฝ่ายของคำสั่ง และหัวข้องานต้องมีรายชื่อ',async()=>{
 const {env,ids}=await seed();
 let r=await call(env,'/api/assignment-orders','POST',{...body(ids,{department:'academic'}),submit:true},2);assert.equal(r.status,400,'โครงการต้องอยู่ในฝ่ายของคำสั่ง');
 r=await call(env,'/api/assignment-orders','POST',{...body(ids,{department:'academic',project_id:ids.pa}),submit:true},2);assert.equal(r.status,201);assert.equal((await r.json()).status,'acknowledged');
 r=await call(env,'/api/assignment-orders','POST',{...body(ids,{sections:[{title:'ว่าง',groups:[{members:[]}]}]}),submit:true},2);assert.equal(r.status,400);
});

test('ตำแหน่งในคำสั่ง ลำดับขั้น และไฟล์ส่งออก (เลขไทย ฟอนต์ TH SarabunIT๙)',()=>{
 assert.equal(orderName('นาง สาว วริศรา  นวมนิ่ม'.replace('นาง สาว','นางสาว')),'นางสาววริศรา นวมนิ่ม');assert.equal(orderName('ว่าที่ร.ต.หญิง จิราพร สุขวงศ์'),'ว่าที่ร.ต.หญิงจิราพร สุขวงศ์');
 assert.equal(orderPosition({position:'รองผู้อำนวยการ'}),'รองผู้อำนวยการโรงเรียนบ้านป่าเด็ง');
 assert.equal(orderPosition({position:'ครู',academic_rank:'ชำนาญการ'}),'ครู คศ.๒');
 assert.equal(orderPosition({position:'ครู',academic_rank:'ครูชำนาญการพิเศษ'}),'ครู คศ.๓');
 assert.equal(orderPosition({position:'ครู',academic_rank:''}),'ครู คศ.๑');
 for(const t of ['ครูธุรการ','ครูพี่เลี้ยง','นักการภารโรง'])assert.equal(orderPosition({position:t,personnel_type:'teacher'}),t,'ตำแหน่งขึ้นต้นด้วยครูที่ไม่ใช่ข้าราชการครู ไม่แปลงเป็น คศ.');
 assert.equal(X.positionOrder({order_position:'ครูพี่เลี้ยง'})>X.positionOrder({order_position:'ครูพิเศษสอน'}),true);
 assert.equal(X.positionOrder({order_position:'ครูธุรการ'})>X.positionOrder({order_position:'ครูพี่เลี้ยง'}),true);
 assert.equal(orderPosition({position:'ครูอัตราจ้าง',personnel_type:'contractor'}),'ครูอัตราจ้าง');
 assert.equal(orderPosition({position:'เจ้าหน้าที่ธุรการ',personnel_type:'education_staff'}),'เจ้าหน้าที่ธุรการ');
 const ms=[{name:'ก',position:'ครูอัตราจ้าง',role:'กรรมการ'},{name:'ข',position:'ครูคศ. ๑',role:'กรรมการ'},{name:'ค',position:'ครูคศ. ๓',role:'กรรมการ/เลขานุการ'},
  {name:'ง',position:'ครูคศ. ๓',role:'กรรมการ'},{name:'จ',position:'ครูพิเศษสอน',role:'กรรมการ'},{name:'ฉ',position:'ผู้อำนวยการโรงเรียนบ้านป่าเด็ง',role:'ประธาน/กรรมการ'},
  {name:'ช',position:'รองผู้อำนวยการโรงเรียนบ้านป่าเด็ง',role:'รองประธานกรรมการ'},{name:'ซ',position:'เจ้าหน้าที่ธุรการ',role:'กรรมการ'}];
 assert.deepEqual([...X.sortMembers(ms,new Map())].map(m=>m.name).join(''),'ฉชงขกจซค');
 // คศ. ตามตำแหน่งที่แสดง แม้ข้อมูลทะเบียนบุคลากรไม่ตรง (ประเภท executive/contractor ในทะเบียน) · รองรับ "ค.ศ." และเลขอารบิก
 const reg=new Map([[1,{id:1,position:'ครู',personnel_type:'executive'}],[2,{id:2,position:'ครู',personnel_type:'contractor'}],[3,{id:3,position:'ครู',academic_rank:'ชำนาญการ'}]]);
 const kk=[{name:'ก',personnel_id:1,position:'ครูคศ. ๑',role:'กรรมการ'},{name:'ข',personnel_id:2,position:'ครูคศ. ๓',role:'กรรมการ'},{name:'ค',personnel_id:3,position:'',role:'กรรมการ'},{name:'ง',position:'ครู ค.ศ.4',role:'กรรมการ'},{name:'จ',position:'ครูอัตราจ้าง',personnel_id:2,role:'กรรมการ'}];
 assert.equal([...X.sortMembers(kk,reg)].map(m=>m.name).join(''),'งขคกจ');
 const c=normalizeContent(body({t3:1,outside:2}),new Map([[1,{id:1,name:'นายครูข ทดสอบ'}]]));
 assert.equal(c.sections[0].groups[0].members[1].personnel_id,null,'personnel_id ที่ไม่อยู่ในทะเบียนถูกล้าง');
 const m=X.model({...c,announce_date:'2025-12-14'});
 assert.equal(m.sections[0].title,'๑. คณะกรรมการฝ่ายอำนวยการ');assert.equal(m.sections[0].duty,' มีหน้าที่ ให้คำปรึกษา ประกอบด้วย');
 assert.equal(m.subject,'แต่งตั้งคณะกรรมการเข้าค่ายลูกเสือ ปี ๒๕๖๙');assert.match(m.announce,/๑๔ ธันวาคม ๒๕๖๘/);
 assert.equal(m.sections[0].groups[0].rows[0].position,'ครูคศ. ๓','ตำแหน่งที่บันทึกไว้แสดงตามเดิม');
 const files=X.docxFiles(c,'AAAA');assert.match(files['word/document.xml'],/TH SarabunIT๙/);assert.match(files['word/document.xml'],/๑\. นายครูข ทดสอบ/);assert.doesNotMatch(files['word/document.xml'],/<w:t[^>]*>[^<]*[0-9]/);
 const pdf=X.pdfDefinition(c,'data:image/png;base64,AAAA');assert.equal(pdf.pageSize,'A4');
 const lines=X.wrapRuns([{text:'ก'.repeat(400)}],200,20).map(r=>r.text).join('');assert(lines.includes('\n'));
});

test('หน้าที่ในคณะเป็นตัวเลือก มีประธานกรรมการ · ปุ่มเรียงลำดับขั้นอยู่นอกเอกสาร (ทั้งเอกสาร) · แบ่งจอแสดงเอกสารจริง',()=>{
 assert.equal(ROLE_CHOICES[0],'ประธานกรรมการ');assert.equal(X.roleOrder('ประธานกรรมการ'),1);assert.equal(X.roleOrder('รองประธานกรรมการ'),2);
 const page=fs.readFileSync('public/assignment-orders.html','utf8');
 assert.match(page,/<select class="role ao-role" data-k="role"/);
 assert(!page.includes('data-a="sortg"'),'ไม่มีปุ่มเรียงในแต่ละกลุ่มแล้ว');
 assert.match(page,/class="ao-edtop"[\s\S]*id="sortAll"/);assert.match(page,/id="livePreview"/);
});
test('ตรวจคำผิด: เตือนก่อนส่ง ไม่ขัดขวาง (พจนานุกรมเดียวกับระบบเกรด)',async()=>{
 const {createChecker}=await import('../public/js/spellcheck.js');
 const c=createChecker(fs.readFileSync('public/assets/thai-words.txt','utf8').split('\n'));
 assert.deepEqual(c.check('ให้คำปรึกษา แนะนำ อำนวยความสะดวกในการดำเนินงานของคณะกรรมการฝ่ายต่างๆ ประกอบด้วย'),[]);
 assert.deepEqual(c.check('เพื่อส่งเสริมประสพการณ์ และอนุญาติให้').map(i=>i.suggest[0]),['ประสบการณ์','อนุญาต']);
 const page=fs.readFileSync('public/assignment-orders.html','utf8'),save=page.slice(page.indexOf('async function save(submit){'));
 assert.match(save,/if\(submit\)\{[\s\S]*spellIssues\(\)[\s\S]*askSpell\(issues\)!=='go'\)return;/,'ตรวจเฉพาะตอนส่ง และส่งต่อได้');
 assert.match(save,/catch\{/,'โหลดพจนานุกรมไม่ได้ก็ส่งได้');
});

test('เมนู สร้างคำสั่งปฏิบัติงาน อยู่ในหมวดธุรการและพัสดุ',()=>{
 const html=fs.readFileSync('public/dashboard.html','utf8'),support=html.split('nav-label">ธุรการและพัสดุ</div>')[1].split('โครงการและประเมินผล</div>')[0];
 assert(support.includes('data-page="assignment-orders"'));
 assert.match(support,/data-page="assignment-orders"><span class="nav-number">คส\.<\/span>สร้างคำสั่งปฏิบัติงาน<\/a>/);
 assert(!html.includes('>คำสั่งมอบหมายงาน</a>'));
 assert.match(fs.readFileSync('public/js/navigation-catalog.js','utf8'),/labels\['assignment-orders'\]='สร้างคำสั่งปฏิบัติงาน'/);
 assert(fs.existsSync('public/assignment-orders.html'));
});

test('คลังคำสั่ง: เก็บใต้โครงการในฝ่าย แยกปีการศึกษาตามวันที่ประกาศ · คำสั่งของฉัน · โครงการให้เลือกตามฝ่าย',async()=>{
 const {env,ids}=await seed();
 env.raw.exec("PRAGMA foreign_keys=OFF;DELETE FROM academic_terms;DELETE FROM academic_years;PRAGMA foreign_keys=ON");
 const pr=await (await call(env,'/api/assignment-orders/projects?department=general','GET',undefined,3)).json();
 assert.deepEqual(pr.projects.map(p=>p.id),[ids.pg]);
 const mk=async(extra)=>(await (await call(env,'/api/assignment-orders','POST',{...body(ids,extra),submit:true},2)).json()).id;
 const a=await mk({title:'คำสั่ง ก',announce_date:'2026-05-20'}),b=await mk({title:'คำสั่ง ข',announce_date:'2026-05-10'});
 const draft=(await (await call(env,'/api/assignment-orders','POST',body(ids,{title:'ร่าง'}),2)).json()).id;
 // แอดมินเห็นคลังทั้งฝ่าย · ปีการศึกษาตามวันที่ประกาศ (ไม่มีช่วงในระบบ = เริ่ม 16 พ.ค.)
 const adm=(await (await call(env,'/api/assignment-orders/archive?department=general','GET',undefined,4)).json()).orders;
 assert.deepEqual(adm.map(o=>[o.id,o.academic_year,o.project_id]),[[a,2569,ids.pg],[b,2568,ids.pg]]);
 assert.ok(!adm.some(o=>o.id===draft),'ไม่เอาร่าง');
 // คนนอกฝ่าย: เห็นเฉพาะโครงการที่ตนรับผิดชอบ
 assert.equal((await (await call(env,'/api/assignment-orders/archive?department=general','GET',undefined,2)).json()).orders.length,0);
 env.raw.exec(`INSERT INTO project_owners(project_id,user_id) VALUES(${ids.pg},2)`);
 assert.equal((await (await call(env,'/api/assignment-orders/archive?department=general','GET',undefined,2)).json()).orders.length,2);
 // คำสั่งของฉัน: ผู้มีชื่อเห็นคำสั่งที่รับทราบแล้ว พร้อมหน้าที่ของตน
 const mine=(await (await call(env,'/api/assignment-orders/mine','GET',undefined,3)).json()).orders;
 assert.deepEqual(mine.map(o=>o.id),[a,b]);assert.deepEqual(mine[0].my_sections,['คณะกรรมการฝ่ายอำนวยการ']);assert.equal(mine[0].project_name,'ค่ายลูกเสือ');
 assert.equal((await (await call(env,'/api/assignment-orders/mine','GET',undefined,2)).json()).orders.length,0,'ผู้สร้างที่ไม่มีชื่อ');
 const d=await (await call(env,`/api/assignment-orders/${a}`,'GET',undefined,3)).json();assert.equal(d.order.academic_year,2569);assert.equal(d.order.can_edit,false);
 // ช่วงปีการศึกษาในระบบมาก่อนกติกา 16 พ.ค.
 env.raw.exec("INSERT INTO academic_years(year_be,label,start_date,end_date) VALUES(2569,'2569','2026-05-01','2027-03-31')");
 assert.equal((await (await call(env,'/api/assignment-orders/mine','GET',undefined,3)).json()).orders.find(o=>o.id===b).academic_year,2569);
});

test('หมวดหมู่คำสั่ง: แอดมินจัดการ ผู้สร้างเลือกได้ · กรองได้ทั้งรายการ คำสั่งของฉัน คลังฝ่าย · หมวดที่ซ่อนเลือกใหม่ไม่ได้',async()=>{
 const {env,ids}=await seed();
 const meta=await (await call(env,'/api/assignment-orders/meta','GET',undefined,2)).json();
 assert.deepEqual(meta.categories.map(c=>c.name),['กิจกรรม/โครงการ','คณะกรรมการ','เวร','วิชาการ','อื่น ๆ'],'หมวดเริ่มต้น');
 assert.equal(meta.can_manage_categories,false);
 assert.equal((await call(env,'/api/assignment-orders/categories','POST',{name:'ลูกเสือ'},2)).status,403,'ครูจัดการหมวดไม่ได้');
 let cats=(await (await call(env,'/api/assignment-orders/categories','POST',{name:'  ลูกเสือ  '},1)).json()).categories;
 const scout=cats.find(c=>c.name==='ลูกเสือ');assert.ok(scout);assert.equal(scout.sort_order,6);
 assert.equal((await call(env,'/api/assignment-orders/categories','POST',{name:'ลูกเสือ'},1)).status,400,'ชื่อซ้ำ');
 cats=(await (await call(env,`/api/assignment-orders/categories/${scout.id}`,'PUT',{name:'ลูกเสือ/เนตรนารี',sort_order:0},1)).json()).categories;
 assert.equal(cats[0].name,'ลูกเสือ/เนตรนารี','เรียงลำดับใหม่');
 const id=(await (await call(env,'/api/assignment-orders','POST',{...body(ids,{category_id:scout.id}),submit:true},2)).json()).id;
 const list=(await (await call(env,'/api/assignment-orders','GET',undefined,2)).json());
 assert.equal(list.orders[0].category_name,'ลูกเสือ/เนตรนารี');assert.equal(list.can_manage_categories,false);
 assert.equal((await (await call(env,'/api/assignment-orders','GET',undefined,1)).json()).can_manage_categories,true);
 assert.equal((await (await call(env,'/api/assignment-orders/mine','GET',undefined,3)).json()).orders[0].category_name,'ลูกเสือ/เนตรนารี');
 assert.equal((await (await call(env,'/api/assignment-orders/archive?department=general','GET',undefined,1)).json()).orders[0].category_id,scout.id);
 // ซ่อนหมวด: ไม่อยู่ในตัวเลือก · คำสั่งเดิมบันทึกต่อได้ · คำสั่งใหม่เลือกไม่ได้
 await call(env,`/api/assignment-orders/categories/${scout.id}`,'PUT',{active:false},1);
 assert.ok(!(await (await call(env,'/api/assignment-orders/meta','GET',undefined,2)).json()).categories.some(c=>c.id===scout.id));
 assert.equal((await (await call(env,'/api/assignment-orders/categories','GET',undefined,2)).json()).categories.length,5,'ครูเห็นเฉพาะหมวดที่เปิดใช้');
 assert.equal((await (await call(env,'/api/assignment-orders/categories','GET',undefined,1)).json()).categories.find(c=>c.id===scout.id).order_count,1);
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'PUT',{...body(ids,{category_id:scout.id}),submit:true},2)).status,200);
 const r=await call(env,'/api/assignment-orders','POST',body(ids,{category_id:scout.id}),2);assert.equal(r.status,400);assert.match((await r.json()).error,/หมวดหมู่/);
 assert.equal((await call(env,'/api/assignment-orders','POST',body(ids,{category_id:9999}),2)).status,400);
 // หน้าเว็บ: ช่องหมวด ชิปกรอง ปุ่มจัดการหมวด ปุ่มทำสำเนา · หน้าฝ่ายกรองตามหมวด
 const page=fs.readFileSync('public/assignment-orders.html','utf8');
 assert.match(page,/\$\('mineBack'\)\.addEventListener\('click',\(\)=>go\(\{\}\)\)/,'หน้าคำสั่งของฉันมีปุ่มกลับหน้าสร้างคำสั่ง');
 for(const k of ['id="fCategory"','id="catChips"','id="mineCats"','id="catModal"','data-act="dup"','function copyContent','data-pending-key="orders"'])assert(page.includes(k),k);
 assert.match(fs.readFileSync('public/department.html','utf8'),/data-order-cat/);
});

test('ทำสำเนาคำสั่ง: ล้างเลขที่ วันที่ประกาศ และโครงการ เก็บรายชื่อ ปรับตำแหน่งตามทะเบียนล่าสุด',()=>{
 const page=fs.readFileSync('public/assignment-orders.html','utf8');
 const src=page.match(/function copyContent\(src\)\{[\s\S]*?\n\}/)[0];
 const copyContent=new Function('people',src+';return copyContent;')(new Map([[7,{name:'นายใหม่ ทดสอบ',order_position:'ครู คศ.๓'}]]));
 const orig={title:'ค่าย 2569',number:'12/2569',announce_date:'2026-06-20',project_id:5,category_id:2,department:'general',
  sections:[{title:'อำนวยการ',groups:[{title:'',members:[{personnel_id:7,name:'นายเก่า',position:'ครู คศ.๒',role:'ประธานกรรมการ'},{personnel_id:null,name:'วิทยากร',position:'',role:'กรรมการ'}]}]}]};
 const c=copyContent(orig);
 assert.equal(c.number,'');assert.equal(c.announce_date,'');assert.equal(c.project_id,null);
 assert.equal(c.title,'ค่าย 2569');assert.equal(c.category_id,2);assert.equal(c.department,'general');
 assert.deepEqual(c.sections[0].groups[0].members.map(m=>[m.name,m.position,m.role]),[['นายใหม่ ทดสอบ','ครู คศ.๓','ประธานกรรมการ'],['วิทยากร','','กรรมการ']]);
 assert.equal(orig.number,'12/2569','ต้นฉบับไม่เปลี่ยน');
});

test('จุดแดงคำสั่ง: มีคำสั่งได้รับมอบหมายที่ยังไม่เปิดดู → เมนูแดชบอร์ด + ไอคอน portal · หายเมื่อเปิดดู · แก้งานของตนแล้วกลับมา',async()=>{
 const {env,ids}=await seed();
 const pending=async(u)=>((await (await call(env,'/api/pending-work','GET',undefined,u)).json()).items.find(i=>i.key==='orders')||{count:0}).count;
 const portal=async(u)=>(await (await call(env,'/api/portal/apps','GET',undefined,u)).json()).orders_unseen;
 assert.equal(await pending(3),0);assert.equal(await portal(3),0);
 const id=(await (await call(env,'/api/assignment-orders','POST',body(ids),2)).json()).id;
 assert.equal(await pending(3),0,'ร่างยังไม่นับ');
 await call(env,`/api/assignment-orders/${id}`,'PUT',{...body(ids),submit:true},2);
 assert.equal(await pending(3),1);assert.equal(await portal(3),1);assert.equal(await pending(2),0,'ผู้สร้างที่ไม่มีชื่อ');
 const item=(await (await call(env,'/api/pending-work','GET',undefined,3)).json()).items.find(i=>i.key==='orders');assert.equal(item.url,'/assignment-orders.html?mine=1');
 assert.equal((await (await call(env,'/api/assignment-orders/mine','GET',undefined,3)).json()).orders[0].unseen,true);
 assert.equal((await (await call(env,`/api/assignment-orders/${id}`,'GET',undefined,3)).json()).order.unseen,true);
 // เปิดดู → หาย (ผู้ไม่มีชื่อกด seen ไม่มีผล)
 assert.equal((await (await call(env,`/api/assignment-orders/${id}/seen`,'POST',{},3)).json()).unseen,0);
 assert.equal(await pending(3),0);assert.equal(await portal(3),0);
 assert.equal((await (await call(env,'/api/assignment-orders/mine','GET',undefined,3)).json()).orders[0].unseen,false);
 assert.equal((await (await call(env,`/api/assignment-orders/${id}/seen`,'POST',{},2)).json()).unseen,0);
 assert.equal(env.raw.prepare('SELECT COUNT(*) n FROM assignment_order_seen WHERE user_id=2').get().n,0);
 // แก้หน้าที่ของคนนี้แล้วส่งใหม่ → จุดแดงกลับมา (ต้องใหม่กว่าเวลาที่เปิดดู)
 env.raw.exec(`UPDATE assignment_order_seen SET seen_at=datetime('now','-1 minute') WHERE user_id=3`);
 const changed=body(ids);changed.sections[0].groups[0].members[0].role='กรรมการ';
 await call(env,`/api/assignment-orders/${id}`,'PUT',{...changed,submit:true},2);
 assert.equal(await pending(3),1,'แก้ไขงานของตน');
 // นำชื่อออก → ไม่นับ
 const removed=body(ids);removed.sections[0].groups[0].members.shift();
 await call(env,`/api/assignment-orders/${id}`,'PUT',{...removed,submit:true},2);
 assert.equal(await pending(3),0,'ถูกนำชื่อออกแล้ว');
 // หน้าเว็บ: เปิดดูแล้วเรียก seen · portal มีจุดแดงไอคอนคำสั่ง
 assert.match(fs.readFileSync('public/assignment-orders.html','utf8'),/if\(o\.unseen\)apiRequest\(`\/api\/assignment-orders\/\$\{o\.id\}\/seen`/);
 assert.match(fs.readFileSync('public/portal.html','utf8'),/app\.key==='orders'&&ordersUnseen>0/);
});

test('รับทราบคำสั่ง (ฝ่ายบริหาร): ผอ./รอง ผอ./แอดมิน เห็นคำสั่งที่ประกาศแล้วทั้งหมด กดรับทราบได้ · จุดแดงจนกว่าจะรับทราบ',async()=>{
 const {env,ids}=await seed();
 const perm=async(u)=>(await (await call(env,'/api/assignment-orders/permissions','GET',undefined,u)).json()).executive;
 assert.equal(await perm(5),true,'ผอ.');assert.equal(await perm(4),true,'รอง ผอ.');assert.equal(await perm(1),true,'แอดมิน');assert.equal(await perm(2),false,'ครู');
 assert.equal((await call(env,'/api/assignment-orders/executive','GET',undefined,2)).status,403);
 const pending=async(u)=>((await (await call(env,'/api/pending-work','GET',undefined,u)).json()).items.find(i=>i.key==='orders-exec')||{count:0});
 const draft=(await (await call(env,'/api/assignment-orders','POST',body(ids),2)).json()).id;
 const pub=(await (await call(env,'/api/assignment-orders','POST',{...body(ids,{title:'คำสั่งประกาศ'}),submit:true},2)).json()).id;
 const own=(await (await call(env,'/api/assignment-orders','POST',{...body(ids,{title:'คำสั่งของ ผอ.'}),submit:true},5)).json()).id;
 let list=(await (await call(env,'/api/assignment-orders/executive','GET',undefined,5)).json()).orders;
 assert.deepEqual(list.map(o=>o.id).sort(),[pub,own].sort(),'เฉพาะที่ประกาศแล้ว');
 assert.equal(list.find(o=>o.id===own).own,true);assert.equal(list.find(o=>o.id===pub).acked_at,null);
 const p5=await pending(5);assert.equal(p5.count,1,'ไม่นับคำสั่งที่ตนสร้าง');assert.equal(p5.url,'/assignment-orders.html?exec=1');
 assert.equal((await pending(2)).count,0);
 // ผอ. เปิดดูคำสั่งของผู้อื่นที่ประกาศแล้วได้ มีปุ่มรับทราบ
 let d=(await (await call(env,`/api/assignment-orders/${pub}`,'GET',undefined,5)).json()).order;
 assert.equal(d.can_exec_ack,true);assert.deepEqual(d.exec_acks,[]);
 assert.equal((await (await call(env,`/api/assignment-orders/${own}`,'GET',undefined,5)).json()).order.can_exec_ack,false,'คำสั่งของตนเอง');
 assert.equal((await call(env,`/api/assignment-orders/${draft}/exec-ack`,'POST',{},5)).status,400,'ร่างรับทราบไม่ได้');
 assert.equal((await call(env,`/api/assignment-orders/${pub}/exec-ack`,'POST',{},2)).status,403,'ครูรับทราบไม่ได้');
 assert.equal((await (await call(env,`/api/assignment-orders/${pub}/exec-ack`,'POST',{},5)).json()).remaining,0);
 await call(env,`/api/assignment-orders/${pub}/exec-ack`,'POST',{},5);
 assert.equal(env.raw.prepare('SELECT COUNT(*) n FROM assignment_order_exec_acks').get().n,1,'กดซ้ำไม่บันทึกซ้ำ');
 assert.equal((await pending(5)).count,0);assert.equal((await pending(4)).count,2,'รอง ผอ. ยังไม่รับทราบ');
 d=(await (await call(env,`/api/assignment-orders/${pub}`,'GET',undefined,5)).json()).order;
 assert.equal(d.can_exec_ack,false);assert.ok(d.exec_acked_at);
 // ผู้สร้างเห็นว่าผู้บริหารคนใดรับทราบแล้ว · สถานะคำสั่งไม่เปลี่ยน
 const c=(await (await call(env,`/api/assignment-orders/${pub}`,'GET',undefined,2)).json()).order;
 assert.deepEqual(c.exec_acks.map(k=>k.name),['ผอ ทดสอบ']);assert.equal(c.status,'acknowledged');
 list=(await (await call(env,'/api/assignment-orders/executive','GET',undefined,5)).json()).orders;assert.ok(list.find(o=>o.id===pub).acked_at);
 // เมนูในฝ่ายบริหาร (เฉพาะผู้มีสิทธิ์) และหน้าเว็บ
 assert.match(fs.readFileSync('public/js/navigation-catalog.js','utf8'),/administration:\[[^\]]*\{label:'รับทราบคำสั่ง',url:'\/assignment-orders\.html\?exec=1',orderExecOnly:true,exactOnly:true\}/);
 const dash=fs.readFileSync('public/dashboard.html','utf8');
 assert(dash.includes("loadNavigationPermission('/api/assignment-orders/permissions'"));assert(dash.includes('!c.dataset.exactOnly'));
 const page=fs.readFileSync('public/assignment-orders.html','utf8');
 for(const k of ['id="execView"','data-act="exack"',"if(p.get('exec'))"])assert(page.includes(k),k);
});

test('คำสั่งของฉัน: แสดงคำสั่งขั้นตอนเดิมที่รอ ผอ./รอง ผอ. รับทราบ พร้อมป้ายรอประกาศ · ร่างและยกเลิกไม่แสดง',async()=>{
 const {env,ids}=await seed();
 const wait=(await (await call(env,'/api/assignment-orders','POST',body(ids,{title:'รอประกาศ'}),2)).json()).id;
 const draft=(await (await call(env,'/api/assignment-orders','POST',body(ids,{title:'ร่าง'}),2)).json()).id;
 const cancelled=(await (await call(env,'/api/assignment-orders','POST',body(ids,{title:'ยกเลิก'}),2)).json()).id;
 env.raw.prepare(`UPDATE assignment_orders SET status='pending_director', submitted_at='2026-12-19 01:34:09' WHERE id=?`).run(wait);
 env.raw.prepare(`UPDATE assignment_orders SET status='cancelled' WHERE id=?`).run(cancelled);
 const mine=(await (await call(env,'/api/assignment-orders/mine','GET',undefined,3)).json()).orders;
 assert.deepEqual(mine.map(o=>o.id),[wait]);assert.equal(mine[0].waiting,true);assert.equal(mine[0].submitted_at,'2026-12-19 01:34:09');
 const d=await call(env,`/api/assignment-orders/${wait}`,'GET',undefined,3);assert.equal(d.status,200,'ผู้มีชื่อเปิดดูคำสั่งที่รอประกาศได้');
 assert.equal((await d.json()).order.can_edit,false);
 assert.equal((await call(env,`/api/assignment-orders/${draft}`,'GET',undefined,3)).status,403,'ร่างยังดูไม่ได้');
 assert.equal((await (await call(env,'/api/pending-work','GET',undefined,3)).json()).items.find(i=>i.key==='orders')?.count||0,0,'ยังไม่ขึ้นจุดแดงจนกว่าจะประกาศ');
 assert.equal((await (await call(env,'/api/assignment-orders/archive?department=general','GET',undefined,1)).json()).orders.length,0,'คลังฝ่ายยังแสดงเฉพาะที่ประกาศแล้ว');
 assert.match(fs.readFileSync('public/assignment-orders.html','utf8'),/o\.waiting\?'<span class="ao-tag todo">รอประกาศ<\/span>'/);
});

test('ตรา APPROVED บนการ์ดคำสั่งของฉัน: เมื่อ ผอ. รับทราบ (รอง ผอ./แอดมินรับทราบไม่นับ) · คำสั่งขั้นตอนเดิมที่ ผอ. รับทราบแล้วนับด้วย',async()=>{
 const {env,ids}=await seed();
 const a=(await (await call(env,'/api/assignment-orders','POST',{...body(ids,{title:'ก'}),submit:true},2)).json()).id;
 const b=(await (await call(env,'/api/assignment-orders','POST',{...body(ids,{title:'ข'}),submit:true},2)).json()).id;
 const legacy=(await (await call(env,'/api/assignment-orders','POST',{...body(ids,{title:'ค'}),submit:true},2)).json()).id;
 env.raw.prepare(`UPDATE assignment_orders SET director_by=5, director_at='2026-12-18 09:00:00' WHERE id=?`).run(legacy);
 const flags=async()=>Object.fromEntries((await (await call(env,'/api/assignment-orders/mine','GET',undefined,3)).json()).orders.map(o=>[o.id,o.director_approved]));
 assert.deepEqual(await flags(),{[a]:false,[b]:false,[legacy]:true});
 await call(env,`/api/assignment-orders/${a}/exec-ack`,'POST',{},4);await call(env,`/api/assignment-orders/${b}/exec-ack`,'POST',{},1);
 assert.deepEqual(await flags(),{[a]:false,[b]:false,[legacy]:true},'รอง ผอ./แอดมินรับทราบยังไม่ติดตรา');
 await call(env,`/api/assignment-orders/${a}/exec-ack`,'POST',{},5);
 assert.deepEqual(await flags(),{[a]:true,[b]:false,[legacy]:true});
 const page=fs.readFileSync('public/assignment-orders.html','utf8');
 assert.match(page,/o\.director_approved\?APPROVED_STAMP:PENDING_STAMP/);assert.match(page,/const APPROVED_STAMP='<img class="ao-stamp" src="\/images\/stamp-approved\.webp"/);assert.match(page,/const PENDING_STAMP='<img class="ao-stamp" src="\/images\/stamp-pending\.webp"/);
 for(const f of ['stamp-approved','stamp-pending'])assert(fs.statSync(`public/images/${f}.webp`).size>1000,f);
});
