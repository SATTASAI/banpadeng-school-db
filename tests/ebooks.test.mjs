// ฝ่ายวิชาการ → E-book วิชาการ: ซิงค์จากโฟลเดอร์ Drive, จับคู่ PDF/Word, แปลง Word → PDF ครั้งเดียว, สิทธิ์ฝ่ายวิชาการ/ผู้บริหาร/superadmin
import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,call} from './notifications.test.mjs';
import {ensurePersonnelData} from '../src/lib/personnel-data.js';
import {ensureDepartmentStaff} from '../src/routes/department-staff.js';
import {groupBooks,DEFAULT_EBOOK_FOLDER_ID} from '../src/routes/ebooks.js';
import worker from '../src/index.js';
import {signJWT} from '../src/lib/crypto.js';

const ROOT=DEFAULT_EBOOK_FOLDER_ID;
const DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const TREE={
 [ROOT]:[{id:'pdfSAR0000001',name:'SAR2568-โรงเรียนบ้านป่าเด็ง.pdf',mimeType:'application/pdf',size:'300',modifiedTime:'2026-08-21T00:00:00Z'},
  {id:'docSAR0000001',name:'SAR2568 โรงเรียนบ้านป่าเด็ง.docx',mimeType:DOCX,size:'400',modifiedTime:'2026-05-13T00:00:00Z'},
  {id:'docSar6700001',name:'Sar67.docx',mimeType:DOCX,size:'900',modifiedTime:'2026-10-18T00:00:00Z'},
  {id:'xlsx000000001',name:'ตาราง.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'},
  {id:'folderCurr001',name:'หลักสูตร',mimeType:'application/vnd.google-apps.folder'}],
 folderCurr001:[{id:'pdfCurr000001',name:'หลักสูตรสถานศึกษา.pdf',mimeType:'application/pdf',size:'10',modifiedTime:'2026-09-07T00:00:00Z'}],
};
let calls=[],uploads=[],bodies=[];
const realFetch=globalThis.fetch;
globalThis.fetch=async(url,init={})=>{url=String(url);
 if(!/googleapis|oauth2/.test(url))return realFetch(url,init);
 const method=init.method||'GET';calls.push(`${method} ${url}`);if(method==='PATCH')bodies.push([url,JSON.parse(init.body)]);
 if(url.includes('oauth2'))return Response.json({access_token:'tok',expires_in:3600});
 if(url.includes('/files?q=')){const q=decodeURIComponent(url.split('q=')[1].split('&')[0]);
  if(q.includes("name = '"))return Response.json({files:[]});
  const parent=/'([^']+)' in parents/.exec(q)[1];return Response.json({files:TREE[parent]||[]});}
 if(url.includes('/copy'))return Response.json({id:'tmpCopy000001'});
 if(url.includes('/export?'))return new Response('%PDF-converted');
 if(url.includes('uploadType=resumable'))return new Response(null,{headers:{Location:'https://upload.googleapis.test/session1'}});
 if(url.includes('upload.googleapis.test/session')){uploads.push({type:init.headers['Content-Type'],size:(await new Response(init.body).arrayBuffer()).byteLength});return Response.json({id:'upNew00000001'});}
 if(url.includes('/upload/'))return Response.json({id:'convPdf000001'});
 if(method==='POST')return Response.json({id:'newFolder0001'});
 if(method==='DELETE')return new Response(null,{status:204});
 if(url.includes('alt=media'))return new Response(`BYTES:${/files\/([^?]+)/.exec(url)[1]}`);
 if(url.includes(`/files/${ROOT}?`))return Response.json({id:ROOT,name:'E-book'});
 return Response.json({});
};

async function setup(){
 const env=await fixture();await ensurePersonnelData(env);
 Object.assign(env,{GOOGLE_DRIVE_CLIENT_ID:'a',GOOGLE_DRIVE_CLIENT_SECRET:'b',GOOGLE_DRIVE_REFRESH_TOKEN:'c',GOOGLE_DRIVE_FOLDER_ID:'root'});
 env.raw.exec(`INSERT INTO users(id,email,password_hash,password_salt,full_name,role) VALUES (4,'exec@test','x','x','รอง ผอ.','executive')`);
 return env;
}

test('E-book: จับคู่ PDF/Word ชื่อเดียวกัน (ไม่สนช่องว่าง/ขีด) และโฟลเดอร์ย่อยเป็นหมวด',()=>{
 const files=[...TREE[ROOT].map(f=>({...f,folderId:ROOT,path:[]})),...TREE.folderCurr001.map(f=>({...f,folderId:'folderCurr001',path:['หลักสูตร']}))];
 const books=groupBooks(files);
 assert.equal(books.length,3);
 const sar=books.find(b=>b.pdf?.id==='pdfSAR0000001');
 assert.equal(sar.word.id,'docSAR0000001');assert.equal(sar.needs_conversion,false);
 assert.equal(books.find(b=>b.word?.id==='docSar6700001').needs_conversion,true);
 assert.equal(books.find(b=>b.pdf?.id==='pdfCurr000001').category,'หลักสูตร');
});

test('E-book: สิทธิ์ superadmin/ผู้บริหาร/ฝ่ายวิชาการ ดูได้ ครูทั่วไปดูไม่ได้ และแก้ไขไม่ได้',async()=>{
 const env=await setup();
 for(const u of [1,4])assert.equal((await (await call(env,'/api/ebooks/permissions','GET',undefined,u)).json()).view,true);
 assert.equal((await (await call(env,'/api/ebooks/permissions','GET',undefined,3)).json()).view,false);
 assert.equal((await call(env,'/api/ebooks/library','GET',undefined,3)).status,403);
 assert.equal((await call(env,'/api/ebooks/library','DELETE',undefined,1)).status,405);
 env.raw.exec(`INSERT OR IGNORE INTO personnel_records(id,full_name,normalized_name,status) VALUES(91,'ครู ข','ครูข','active');
  INSERT OR IGNORE INTO personnel_accounts(personnel_id,user_id) VALUES(91,3);`);
 const pid=env.raw.prepare('SELECT personnel_id FROM personnel_accounts WHERE user_id=3').get().personnel_id;
 await ensureDepartmentStaff(env);
 env.raw.exec(`INSERT INTO department_staff(department,personnel_id,is_head) VALUES('academic',${pid},0)`);
 assert.equal((await (await call(env,'/api/ebooks/permissions','GET',undefined,3)).json()).view,true);
});

test('E-book: คลังจากโฟลเดอร์ Drive, เปิด PDF ตรง, Word แปลงครั้งเดียวแล้วใช้ซ้ำ, ไฟล์นอกคลังเปิดไม่ได้',async()=>{
 const env=await setup();calls=[];
 const lib=await (await call(env,'/api/ebooks/library')).json();
 assert.equal(lib.books.length,3);assert.deepEqual(lib.categories,['เอกสารหลัก','หลักสูตร']);
 const pdf=await call(env,'/api/ebooks/read/pdfSAR0000001');
 assert.equal(pdf.headers.get('Content-Type'),'application/pdf');assert.match(pdf.headers.get('Content-Disposition'),/^inline/);
 assert.equal(await pdf.text(),'BYTES:pdfSAR0000001');
 const word=await call(env,'/api/ebooks/file/docSAR0000001');
 assert.match(word.headers.get('Content-Disposition'),/^attachment/);assert.equal(await word.text(),'BYTES:docSAR0000001');
 calls=[];
 const conv=await call(env,'/api/ebooks/read/docSar6700001?download=1');
 assert.equal(conv.status,200);assert.match(conv.headers.get('Content-Disposition'),/^attachment; filename=.*Sar67\.pdf/);
 assert.equal(await conv.text(),'BYTES:convPdf000001');
 assert(calls.some(c=>c.includes('/copy')));assert(calls.some(c=>c.startsWith('DELETE')&&c.includes('tmpCopy000001')));
 assert(!calls.some(c=>c.includes(`/files/docSar6700001?`)&&c.startsWith('DELETE')),'ไม่ลบไฟล์ต้นทาง');
 calls=[];
 assert.equal((await call(env,'/api/ebooks/read/docSar6700001')).status,200);
 assert(!calls.some(c=>c.includes('/copy')),'ครั้งที่สองใช้ PDF ที่แปลงไว้');
 assert.equal((await call(env,'/api/ebooks/read/xlsx000000001')).status,404);
 assert.equal((await call(env,'/api/ebooks/file/someOtherDriveFile1')).status,404);
});

async function upload(env,user,fields,files){
 const fd=new FormData();for(const [k,v] of Object.entries(fields))fd.append(k,v);
 for(const [name,type,text] of files)fd.append('file',new File([text],name,{type}));
 const token=await signJWT({sub:user},env.JWT_SECRET);
 return worker.fetch(new Request('https://school.test/api/ebooks/books',{method:'POST',headers:{Cookie:`bpd_session=${token}`},body:fd}),env,{});
}

test('E-book: สร้างเล่ม (อัปโหลด PDF/Word ลงหมวด) ได้เฉพาะฝ่ายวิชาการ + admin',async()=>{
 const env=await setup();calls=[];uploads=[];
 assert.equal((await (await call(env,'/api/ebooks/permissions','GET',undefined,4)).json()).manage,false,'ผู้บริหารดูได้แต่สร้างไม่ได้');
 assert.equal((await upload(env,4,{title:'x'},[['a.pdf','application/pdf','%PDF']])).status,403);
 assert.equal((await upload(env,3,{title:'x'},[['a.pdf','application/pdf','%PDF']])).status,403);
 assert.equal((await upload(env,1,{title:'x'},[['a.xlsx','application/vnd.ms-excel','x']])).status,400);
 assert.equal((await upload(env,1,{title:'x'},[['a.pdf','application/pdf','1'],['b.pdf','application/pdf','2']])).status,400);
 const dup=await upload(env,1,{title:'SAR2568-โรงเรียนบ้านป่าเด็ง',category:'เอกสารหลัก'},[['s.pdf','application/pdf','%PDF']]);
 assert.equal(dup.status,409);
 const res=await upload(env,1,{title:'คู่มือครู 2569',category:'คู่มือ'},[['m.pdf','application/pdf','%PDF-1'],['m.docx',DOCX,'word']]);
 assert.equal(res.status,201,await res.clone().text());
 const out=await res.json();assert.equal(out.category,'คู่มือ');assert.equal(out.ids.length,2);
 assert(calls.some(c=>c.startsWith('POST')&&c.includes('/files?fields=id')),'สร้างโฟลเดอร์หมวดใหม่');
 assert.equal(calls.filter(c=>c.includes('uploadType=resumable')).length,2);
 assert.deepEqual(uploads.map(u=>u.type),['application/pdf',DOCX]);
});

test('E-book: แก้ชื่อ/ย้ายหมวด/ลบ (ลงถังขยะ Drive) และสิทธิ์',async()=>{
 const env=await setup();bodies=[];calls=[];
 assert.equal((await call(env,'/api/ebooks/books/pdfSAR0000001','PATCH',{title:'ใหม่'},4)).status,403);
 assert.equal((await call(env,'/api/ebooks/books/notInLibrary1','PATCH',{title:'ใหม่'},1)).status,404);
 const up=await call(env,'/api/ebooks/books/pdfSAR0000001','PATCH',{title:'SAR 2568 ฉบับสมบูรณ์',category:'หลักสูตร'},1);
 assert.equal(up.status,200,await up.clone().text());
 const moved=bodies.filter(([u])=>u.includes('addParents=folderCurr001')&&u.includes(`removeParents=${ROOT}`));
 assert.equal(moved.length,2);assert.deepEqual(moved.map(([,b])=>b.name).sort(),['SAR 2568 ฉบับสมบูรณ์.docx','SAR 2568 ฉบับสมบูรณ์.pdf']);
 assert.equal((await call(env,'/api/ebooks/books/docSar6700001','PATCH',{title:'SAR2568 โรงเรียนบ้านป่าเด็ง'},1)).status,409,'ชื่อซ้ำในหมวดเดียวกัน');
 bodies=[];
 assert.equal((await call(env,'/api/ebooks/books/pdfSAR0000001','DELETE',undefined,1)).status,200);
 assert.deepEqual(bodies.map(([u,b])=>[/files\/([^?]+)/.exec(u)[1],b.trashed]),[['pdfSAR0000001',true],['docSAR0000001',true]]);
 assert(!calls.some(c=>c.startsWith('DELETE')&&/pdfSAR|docSAR/.test(c)),'ไม่ลบถาวร');
});
