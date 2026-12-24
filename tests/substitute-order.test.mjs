import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('public/js/substitute-order-export.js','utf8'),context);const e=context.SubstituteOrderExport;
const rows=[{period:3,grade_level:'ป.4',classroom:'1',subject:'ภาษาไทย & อ่าน',absent_name:'ครู ก',substitute_name:'ครู ข <ทดสอบ>'},{period:1,grade_level:'ป.3',classroom:'2',subject:'วิทยาศาสตร์',absent_name:'ครู ค',substitute_name:'ครู ง'}];
const meta={date:'2026-10-05',issue_date:'2026-10-03',order_number:'123/2569',director_name:'ผู้อำนวยการตัวอย่าง',garuda_data_url:'data:image/png;base64,'+fs.readFileSync('public/assets/garuda.png').toString('base64')};
test('substitute orders export the chosen date, sorted assignments and Thai dates in real Word/PDF structures',()=>{
 const order=e.order(rows,meta);assert.equal(order.rows[0][0],'๑');assert.match(order.introduction,/๒๕๖๙/);assert.match(order.issued,/๓ ตุลาคม/);assert.equal(order.number,'ที่ ๑๒๓/๒๕๖๙');assert(!/\d/.test(JSON.stringify(order)));
 const files=e.docxFiles(rows,meta);assert(files['[Content_Types].xml'].includes('wordprocessingml.document.main+xml'));
 assert.match(files['word/document.xml'],/ภาษาไทย &amp; อ่าน/);assert.match(files['word/document.xml'],/ครู ข &lt;ทดสอบ&gt;/);assert.match(files['word/document.xml'],/w:tblHeader/);assert.match(files['word/document.xml'],/ผู้อำนวยการตัวอย่าง/);
 const pdf=e.pdfDefinition(rows,meta),tables=pdf.content.filter(x=>x.stack?.[1]?.table).map(x=>x.stack[1].table);assert.equal(pdf.defaultStyle.font,'Sarabun');assert.equal(tables.length,2);assert.equal(tables[0].headerRows,1);assert.equal(tables[0].body.length,2);assert.equal(tables[1].body[1][1].text,'๑');
 assert.throws(()=>e.order([],meta),/ยังไม่มีรายการ/);
 assert.equal(rows[0].period,3);
});
test('personnel menu owns substitution, support menu owns leave, no academic substitution or budget bank entries',()=>{
 const nav=vm.createContext({URL});vm.runInContext(fs.readFileSync('public/js/navigation-catalog.js','utf8'),nav);
 const n=nav.SchoolNavigation,html=fs.readFileSync('public/dashboard.html','utf8');
 assert(!n.groups.academic.some(x=>x.url==='/substitutes.html'));assert(!n.groups.personnel.some(x=>x.url==='/leave.html'));assert(!n.groups.budget.some(x=>x.url==='/school-bank.html'));
 const support=html.split('nav-label">งานครูและพัฒนาวิชาชีพ</div>')[1].split('ธุรการและพัสดุ</div>')[0];assert(support.includes('data-page="leave"'));assert(!html.includes('data-page="substitutes"'));
 const sub=n.groups.personnel.find(x=>x.url==='/substitutes.html');assert(sub&&sub.substituteOnly);assert(html.includes("item.substituteOnly"));
 assert.equal(n.parentFor('substitutes','/substitutes.html'),'personnel');assert.equal(n.parentFor('leave','/leave.html'),'leave');
});

test('orders embed the Garuda in Word and PDF and resolve a unique director from current personnel',()=>{
 const files=e.docxFiles(rows,meta);assert.match(files['word/_rels/document.xml.rels'],/Target="media\/garuda.png"/);assert.match(files['word/document.xml'],/r:embed="rIdGaruda"/);
 assert.deepEqual(Buffer.from(files['word/media/garuda.png'].base64,'base64'),fs.readFileSync('public/assets/garuda.png'));
 assert.equal(e.pdfDefinition(rows,meta).content[0].image,meta.garuda_data_url);
 assert.equal(e.director([{full_name:'รอง',position:'รองผู้อำนวยการโรงเรียน'},{full_name:'จิราพร สุขวงศ์',position:'ผู้อำนวยการโรงเรียน'}]),'จิราพร สุขวงศ์');
 assert.throws(()=>e.director([]),/ไม่พบชื่อ/);assert.throws(()=>e.director([{full_name:'ก',position:'ผู้อำนวยการ'},{full_name:'ข',position:'ผู้อำนวยการ'}]),/มากกว่าหนึ่ง/);
 assert.throws(()=>e.docxFiles(rows,{...meta,garuda_data_url:''}),/ตราครุฑ/);
});
test('export refreshes the director from the current roster instead of an editable or stale value',async()=>{
 const html=fs.readFileSync('public/substitutes.html','utf8');assert.match(html,/id="directorName"[^>]*readonly/);
 const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,{value:'',disabled:false,textContent:'',innerHTML:'',classList:{toggle(){}},style:{}});return nodes.get(id);};
 let staffReads=0,exported;
 const sandbox=vm.createContext({URLSearchParams,location:{search:'?mode=leave'},SubstituteDayPlan:{init(){},reset(){},build(){}},document:{getElementById:node,querySelector:()=>node('page')},SubstituteOrderExport:{director:e.director,exportFile:async(format,rows,meta)=>{exported=meta;}},apiRequest:async url=>{
  if(url==='/api/auth/me')return {user:{id:1}};if(url==='/api/substitutes/permissions')return {can_manage:true};
  if(url==='/api/staff')return {staff:[{id:1,full_name:++staffReads===1?'ชื่อเดิม':'ชื่อปัจจุบัน',position:'ผู้อำนวยการโรงเรียน'}]};
  return {assignments:rows};
 }});
 vm.runInContext([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1],sandbox);
 await new Promise(resolve=>setImmediate(resolve));node('directorName').value='ชื่อที่แก้ในหน้า';
 await node('exportDocx').onclick();assert.equal(staffReads,2);assert.equal(exported.director_name,'ชื่อปัจจุบัน');
});
test('orders state leave reasons, cite the statute, and embed the director e-signature',()=>{
 const sigPng=fs.readFileSync('public/assets/garuda.png').toString('base64');
 const list=[{...rows[0],leave_reason:'ไปราชการ'},{...rows[1],leave_reason:'ไปราชการ'},{...rows[0],absent_name:'ครู จ',leave_reason:null,absence_reason:'ลาป่วย'}];
 const o=e.order(list,meta);assert.match(o.introduction,/^ด้วย ครู ก, ครู ค ไปราชการ และ ครู จ ลาป่วย ในวันจันทร์ที่ ๕ ตุลาคม พ\.ศ\. ๒๕๖๙ เพื่อให้การเรียนการสอนดำเนินไปด้วยความเรียบร้อย$/);
 assert.match(o.authority,/มาตรา ๓๙\(๑\)/);assert.equal(o.subject,'เรื่อง แต่งตั้งครูเข้าสอนแทน');assert.match(o.effective,/ตั้งแต่วันที่ ๕ ตุลาคม ๒๕๖๙ เป็นต้นไป/);
 const withSig={...meta,director_signature:'data:image/png;base64,'+sigPng},files=e.docxFiles(list,withSig);
 assert.equal(files['word/media/signature.png'].base64,sigPng);assert.match(files['word/_rels/document.xml.rels'],/rIdSignature/);assert.match(files['word/document.xml'],/r:embed="rIdSignature"/);
 assert(e.pdfDefinition(list,withSig).content.some(x=>x.image===withSig.director_signature));
 assert(!e.docxFiles(list,meta)['word/media/signature.png']);
});

test('special orders share the same template and use their own title instead of a leave reason',()=>{
 const regular=e.order(rows,meta),special=e.order([{...rows[0],assignment_kind:'special',special_title:'เข้าร่วมกิจกรรมโรงเรียน',leave_reason:'เหตุจากใบลาเดิม'}],meta);
 assert.equal(special.subject,regular.subject);assert.match(special.introduction,/เข้าร่วมกิจกรรมโรงเรียน/);assert.doesNotMatch(special.introduction,/เหตุจากใบลาเดิม/);assert.equal(special.rows[0].length,regular.rows[0].length);
});

test('orders make one table per absent teacher and group each substitute teacher once with merged rows',()=>{
 const list=[
  {period:4,grade_level:'ป.1',classroom:'1',subject:'คอมพิวเตอร์',absent_name:'นายพงศ์พล',substitute_name:'นางพรรณราย'},
  {period:3,grade_level:'ป.1',classroom:'3',subject:'คอมพิวเตอร์',absent_name:'นายพงศ์พล',substitute_name:'นายธีรภัทร'},
  {period:5,grade_level:'ป.1',classroom:'1',subject:'คอมพิวเตอร์',absent_name:'นายพงศ์พล',substitute_name:'นางพรรณราย'},
  {period:2,grade_level:'ป.4',classroom:'1',subject:'วิทยาศาสตร์',absent_name:'นายภาณุวัฒน์',substitute_name:'นางสาววรรณมาศ'}];
 const o=e.order(list,meta);
 assert.equal(JSON.stringify(o.groups.map(g=>[g.name,g.count])),JSON.stringify([['นายพงศ์พล','จำนวน ๓ คาบ'],['นายภาณุวัฒน์','จำนวน ๑ คาบ']]));
 const g=o.groups[0].rows;
 assert.equal(JSON.stringify(g.map(r=>[r.first,r.cells[0],r.cells[1]])),JSON.stringify([[true,'นายธีรภัทร','๓'],[true,'นางพรรณราย','๔'],[false,'นางพรรณราย','๕']]));
 const pdf=e.pdfDefinition(list,meta),t=pdf.content.filter(x=>x.stack)[0].stack[1].table;
 assert.equal(t.body[0].map(c=>c.text).join('|'),'ครูสอนแทน|คาบ|ชั้น/ห้อง|วิชา');
 assert.equal(t.body[2][0].rowSpan,2);assert.equal(t.body[1][0].rowSpan,1);assert.equal(JSON.stringify(t.body[3][0]),'{}');
 const xml=e.docxFiles(list,meta)['word/document.xml'];
 assert.equal((xml.match(/<w:tbl>/g)||[]).length,2);assert.match(xml,/w:vMerge w:val="restart"/);assert.match(xml,/ครูที่ไม่อยู่ /);
 assert(!xml.includes('ครูที่ไม่อยู่</w:t>'),'no absent-teacher column header');
});

test('the closing from "ทั้งนี้" to the director signature stays together on one page',()=>{
 const pdf=e.pdfDefinition(rows,meta),closing=pdf.content.at(-1);
 assert.equal(closing.unbreakable,true);assert.match(closing.stack[0].text,/^ทั้งนี้/);assert.equal(closing.stack.at(-1).text,'ผู้อำนวยการโรงเรียนบ้านป่าเด็ง');
 const xml=e.docxFiles(rows,meta)['word/document.xml'],tail=xml.slice(xml.indexOf('ทั้งนี้')-400);
 assert.equal((tail.match(/<w:keepNext\/>/g)||[]).length,5);
});
