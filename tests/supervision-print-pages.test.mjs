// พิมพ์แบบนิเทศรวม/รายคน: ทุกหน้าเป็นบล็อก .pg ที่มีเนื้อหา คนถัดไปขึ้นหน้าใหม่เสมอ (PDF) และ Word มีตัวขึ้นหน้าใหม่ระหว่างหน้า
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load(){
 const writes=[],downloads=[];
 const doc={addEventListener(){},getElementById:()=>null,body:{appendChild(){}},createElement:()=>({click(){},remove(){}})};
 const context=vm.createContext({URLSearchParams,location:{search:'',origin:'https://system.test'},document:doc,
  window:{open:()=>({document:{open(){},write:h=>writes.push(h),close(){}}})},
  Blob:class{constructor(parts){downloads.push(parts.join(''));}},URL:{createObjectURL:()=>'blob:x',revokeObjectURL(){}},setTimeout});
 vm.runInContext(fs.readFileSync(new URL('../public/js/supervision-ui.js',import.meta.url),'utf8'),context);
 return {UI:context.SupervisionUI||context.window.SupervisionUI,writes,downloads};
}
const person=(id,photos=0)=>({id,teacher_name:`ครูทดสอบ${id}`,subject:'คณิตศาสตร์',grade_level:'ป.4',classroom:'2',visit_date:'2026-11-20',period:2,term_number:2,year_be:2569,
 visit_photos:Array.from({length:photos},(_,i)=>({url:`/p/${i}`})),
 evaluation:{items:[{section:'ด้านที่ 1',label:'ข้อ 1',score:3,max:3},{section:'ด้านที่ 4',group:'กลุ่ม 1',label:'ข้อ ก',score:2,max:2}],total:5,level:'ดีเยี่ยม',suggestion:'',evaluator_name:'ผู้นิเทศ'}});

test('แบบนิเทศรวม: ทุกหน้าเป็นบล็อก .pg และคนถัดไปเริ่มหน้าใหม่',()=>{
 const {UI,writes}=load();
 UI.printForms([person(1),person(2,1)],{director:{name:'ผอ.'}});
 const html=writes[0];
 assert.match(html,/\.pg\+\.pg\{break-before:page;page-break-before:always\}/);
 assert.doesNotMatch(html,/class="brk"/);
 const pages=html.split('<div class="pg">').slice(1);
 assert.equal(pages.length,5,'คนละ 2 หน้า + หน้าภาพของคนที่ 2');
 assert.match(pages[0],/ครูทดสอบ1/);assert.match(pages[2],/^<h1>แบบนิเทศการสอน/);assert.match(pages[2],/ครูทดสอบ2/);
 assert.doesNotMatch(pages[1],/ครูทดสอบ2/,'หน้าสุดท้ายของคนแรกไม่มีข้อมูลคนถัดไป');
 assert.match(pages[4],/ภาพประกอบการนิเทศการสอน/);
});

test('แบบนิเทศ Word: ใส่ตัวขึ้นหน้าใหม่ที่ Word รู้จักระหว่างทุกหน้า',()=>{
 const {UI,downloads}=load();
 UI.printForms([person(1),person(2)],{director:{name:'ผอ.'}},'word');
 const doc=downloads[0];
 assert.equal((doc.match(/<br clear="all" style="mso-special-character:line-break;page-break-before:always">/g)||[]).length,3);
});
