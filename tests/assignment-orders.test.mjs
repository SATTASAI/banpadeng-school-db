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
 return {env,ids};
}
const body=(ids,extra={})=>({title:'แต่งตั้งคณะกรรมการเข้าค่ายลูกเสือ ปี 2569',department:'general',preamble:'ด้วยโรงเรียน…',
 sections:[{title:'คณะกรรมการฝ่ายอำนวยการ',duty:'ให้คำปรึกษา',groups:[{title:'',members:[
  {personnel_id:ids.t3,name:'นายครูข ทดสอบ',position:'ครูคศ. 3',role:'ประธาน/กรรมการ'},
  {personnel_id:ids.outside,name:'นายไม่มีบัญชี',position:'ครูอัตราจ้าง',role:'กรรมการ'},
  {personnel_id:null,name:'วิทยากรภายนอก',position:'',role:'กรรมการ'}]}]}],...extra});
const feed=async(env,user)=>(await (await call(env,'/api/notifications','GET',undefined,user)).json()).notifications.filter(n=>n.message_key.startsWith('order:'));

test('คำสั่งมอบหมายงาน: สร้าง → รอง ผอ.ฝ่าย → ผอ. รับทราบ → แจ้งผู้ได้รับมอบหมาย และสิทธิ์แก้ไข',async()=>{
 const {env,ids}=await seed();
 const meta=await (await call(env,'/api/assignment-orders/meta','GET',undefined,2)).json();
 assert.equal(meta.departments.find(d=>d.key==='general').deputy,'รอง ทดสอบ');
 assert.equal(meta.director.name,'นายผอ ทดสอบ');
 env.raw.exec("UPDATE personnel_records SET prefix='ว่าที่ร.ต.', full_name='ว่าที่ร้อยตรีชรินทร์ คงชาติ' WHERE id="+ids.t2);
 const meta2=await (await call(env,'/api/assignment-orders/meta','GET',undefined,2)).json();
 assert.equal(meta2.personnel.find(p=>p.id===ids.t2).name,'ว่าที่ร้อยตรีชรินทร์ คงชาติ','ไม่เติมคำนำหน้าซ้ำ');
 assert.equal(meta.personnel.find(p=>p.id===ids.t3).order_position,'ครู คศ.๓');
 // ร่าง: ผู้อื่นมองไม่เห็น
 let r=await call(env,'/api/assignment-orders','POST',body(ids),2);assert.equal(r.status,201);const {id,status}=await r.json();assert.equal(status,'draft');
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'GET',undefined,3)).status,403);
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'PUT',body(ids),3)).status,403);
 // ส่งได้โดยไม่ต้องเลือกฝ่าย · ส่งถึง ผอ. ทันที (ไม่ผ่าน รอง ผอ.)
 r=await call(env,`/api/assignment-orders/${id}`,'PUT',{...body(ids,{department:''}),submit:true},2);assert.equal((await r.json()).status,'pending_director');
 assert.equal((await feed(env,5)).length,1,'ผอ. ได้รับแจ้งทันที');
 assert.equal((await feed(env,1)).length,1,'superadmin ได้รับแจ้งตอนส่ง');
 assert.equal((await feed(env,4)).length,0,'รอง ผอ. ไม่ได้รับแจ้ง');
 // รอง ผอ./ครูทั่วไปรับทราบไม่ได้
 assert.equal((await call(env,`/api/assignment-orders/${id}/acknowledge`,'POST',{},4)).status,403);
 assert.equal((await call(env,`/api/assignment-orders/${id}/acknowledge`,'POST',{},3)).status,403);
 assert.equal((await feed(env,3)).length,0,'ยังไม่แจ้งผู้ได้รับมอบหมายก่อน ผอ. รับทราบ');
 r=await call(env,`/api/assignment-orders/${id}/acknowledge`,'POST',{},5);assert.equal((await r.json()).status,'acknowledged');
 const mine=await feed(env,3);assert.equal(mine.length,1);assert.match(mine[0].message,/คณะกรรมการฝ่ายอำนวยการ/);assert.equal(mine[0].url,'/assignment-orders.html');
 assert.equal((await feed(env,2)).length,1,'ผู้สร้างได้รับแจ้งเมื่อ ผอ. รับทราบ');
 assert.equal((await feed(env,1)).length,2,'superadmin ได้รับแจ้งตอน ผอ. รับทราบ');
 // เห็นเฉพาะคำสั่งที่ตนสร้าง: ผู้มีชื่อในคำสั่งก็ไม่เห็น · ผู้สร้างและแอดมินเห็น
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'GET',undefined,3)).status,403);
 assert.equal((await (await call(env,'/api/assignment-orders','GET',undefined,3)).json()).orders.length,0);
 assert.equal((await call(env,`/api/assignment-orders/${id}`,'GET',undefined,4)).status,200,'รอง ผอ. (แอดมิน) ยังดูได้');
 const detail=await (await call(env,`/api/assignment-orders/${id}`,'GET',undefined,2)).json();
 assert.equal(detail.order.assigned,false);assert.equal(detail.order.can_edit,true);assert.equal(detail.order.can_delete,false,"ผู้สร้างที่ไม่ใช่แอดมินไม่มีปุ่มลบ");assert.match(detail.order.content.announce_date,/^\d{4}-\d{2}-\d{2}$/);
 assert.equal(detail.order.content.sections[0].groups[0].members[2].personnel_id,null);
 // แก้ไขหลัง ผอ. รับทราบ = เริ่มรับทราบใหม่ · แอดมินแก้ได้ · ยกเลิกได้เฉพาะผู้สร้าง/แอดมิน
 const before5=(await feed(env,5)).length;
 r=await call(env,`/api/assignment-orders/${id}`,'PUT',body(ids,{title:'แก้ชื่อเรื่อง'}),1);assert.equal((await r.json()).status,'draft','บันทึกร่างหลังส่ง = กลับเป็นร่าง');
 assert.equal((await feed(env,5)).length,before5,'บันทึกร่างไม่แจ้ง ผอ.');
 r=await call(env,`/api/assignment-orders/${id}`,'PUT',{...body(ids,{title:'แก้ชื่อเรื่อง'}),submit:true},1);assert.equal((await r.json()).status,'pending_director');
 assert.equal((await feed(env,5)).length,before5+1,'กดส่งใหม่ = แจ้ง ผอ.');
 assert.equal(env.raw.prepare('SELECT director_at FROM assignment_orders WHERE id=?').get(id).director_at,null);
 assert.equal((await call(env,`/api/assignment-orders/${id}/cancel`,'POST',{},3)).status,403);
 assert.equal((await call(env,`/api/assignment-orders/${id}/cancel`,'POST',{},2)).status,200);
 assert.equal(env.raw.prepare('SELECT status FROM assignment_orders WHERE id=?').get(id).status,'cancelled');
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

test('ส่งได้แม้ยังไม่ได้ตั้ง รอง ผอ.ฝ่าย และหัวข้องานต้องมีรายชื่อ',async()=>{
 const {env,ids}=await seed();
 let r=await call(env,'/api/assignment-orders','POST',{...body(ids,{department:'academic'}),submit:true},2);assert.equal(r.status,201);assert.equal((await r.json()).status,'pending_director');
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

test('เมนู คำสั่งมอบหมายงาน อยู่ในระบบสนับสนุน',()=>{
 const html=fs.readFileSync('public/dashboard.html','utf8'),support=html.split('ระบบสนับสนุน</div>')[1].split('บริหารระบบ</div>')[0];
 assert(support.includes('data-page="assignment-orders"'));
 assert(fs.existsSync('public/assignment-orders.html'));
});
