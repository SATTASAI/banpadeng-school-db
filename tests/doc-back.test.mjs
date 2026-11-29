// มือถือ: หน้าเอกสาร/ไฟล์แนบที่เปิดทับแอพ ต้องมีปุ่มกลับ + ปัดซ้ายไปขวาเพื่อกลับ
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=p=>fs.readFileSync(new URL(`../${p}`,import.meta.url),'utf8');

test('เอกสารพิมพ์ที่ระบบสร้าง (บันทึกข้อความ ใบสำคัญจ่าย เอกสารพัสดุ แบบนิเทศ บันทึกความดี) โหลด doc-back.js',()=>{
 assert.equal((read('src/routes/budget.js').match(/<script src="\/js\/doc-back\.js" defer><\/script><\/body><\/html>/g)||[]).length,3);
 for(const f of ['src/routes/procurement.js','src/routes/project-signoffs.js'])assert.match(read(f),/\/js\/doc-back\.js/);
 for(const f of ['public/js/supervision-ui.js','public/merit.html','public/doc-view.html'])assert.match(read(f),/\/js\/doc-back\.js/);
 const js=read('public/js/doc-back.js');
 assert.match(js,/@media print\{\.dbk,\.dbk-pull\{display:none!important\}\}/,'ซ่อนปุ่มตอนพิมพ์');
 assert.match(js,/t\.clientX <= EDGE/);
});

function apiContext(touch){
 const listeners=[],opened=[];
 const context=vm.createContext({window:{},location:{href:'https://system.test/budget.html',origin:'https://system.test'},navigator:{maxTouchPoints:touch?5:0},
  document:{addEventListener:(t,fn)=>listeners.push([t,fn]),documentElement:{classList:{add(){}}}},URL,Intl,Date,console,setTimeout,fetch:()=>{}});
 context.window=context;context.parent=context;context.open=(u)=>{opened.push(u);return {};};
 const api=read('public/js/api.js');vm.runInContext(api.slice(api.indexOf('// จอสัมผัส: ไฟล์แนบ')),context);
 const click=listeners.filter(([t])=>t==='click').map(([,fn])=>fn);
 const fire=(href,attrs={})=>{let prevented=false;const link={getAttribute:k=>k==='href'?href:attrs[k],hasAttribute:k=>k in attrs,textContent:'ไฟล์แนบ'};
  const ev={target:{closest:sel=>sel.includes('target="_blank"')?link:null},defaultPrevented:false,preventDefault(){prevented=true;}};
  click.forEach(fn=>fn(ev));return prevented;};
 return {fire,opened};
}

test('จอสัมผัส: ไฟล์แนบ /api/ ที่เปิดแท็บใหม่ ไปหน้าดูไฟล์ · เอกสาร HTML, SSO, ลิงก์ดาวน์โหลด และเว็บอื่นเปิดตรง',()=>{
 const {fire,opened}=apiContext(true);
 assert.equal(fire('/api/attachments/5'),true);
 assert.equal(opened[0],'/doc-view.html?src=%2Fapi%2Fattachments%2F5&name=%E0%B9%84%E0%B8%9F%E0%B8%A5%E0%B9%8C%E0%B9%81%E0%B8%99%E0%B8%9A');
 for(const href of ['/api/budget/requests/3/document','/api/project-documents/requests/3/memo','/api/procurement/cases/2/documents/order','/api/activity-sso','https://grades.banpadengschool.ac.th/'])assert.equal(fire(href),false,href);
 assert.equal(fire('/api/attachments/6',{download:''}),false);
 assert.equal(opened.length,1);
});

test('จอคอม: ไม่เปลี่ยนการเปิดไฟล์แนบ',()=>{
 const {fire,opened}=apiContext(false);
 assert.equal(fire('/api/attachments/5'),false);assert.equal(opened.length,0);
});
