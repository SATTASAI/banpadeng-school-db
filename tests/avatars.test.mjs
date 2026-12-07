// รูปโปรไฟล์: อัปโหลดที่ portal ครั้งเดียว แสดงแทนตัวอักษรย่อ (portal + ระบบบริหารโรงเรียน) · เจ้าของบัญชีเท่านั้น
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from '../src/index.js';
import {signJWT} from '../src/lib/crypto.js';
import {fixture,call} from './notifications.test.mjs';

function r2(){const m=new Map();return{m,async put(k,v,o){m.set(k,{bytes:new Uint8Array(v),type:o?.httpMetadata?.contentType})},async get(k){const o=m.get(k);return o?{body:o.bytes}:null},async delete(k){m.delete(k)}}}
const JPEG=new Uint8Array([0xff,0xd8,0xff,0xe0,1,2,3,4,0xff,0xd9]);
async function send(env,method,body,user=2,type='image/jpeg'){
 const token=await signJWT({sub:user},env.JWT_SECRET);
 return worker.fetch(new Request('https://school.test/api/me/avatar',{method,headers:{Cookie:`bpd_session=${token}`,...(body?{'Content-Type':type}:{})},body}),env,{});
}

test('รูปโปรไฟล์: ใส่ เปลี่ยน (ลบไฟล์เก่า) ดู และลบ · ลิงก์ส่งไปทั้ง portal และ /api/auth/me',async()=>{
 const env=await fixture();env.FILES=r2();
 assert.equal((await (await call(env,'/api/portal/apps','GET',undefined,2)).json()).user.avatar,null);
 let res=await send(env,'PUT',JPEG);assert.equal(res.status,200);
 const first=(await res.json()).avatar;assert.match(first,/^\/api\/avatar\/2\?v=\d+$/);
 assert.equal(env.FILES.m.size,1);
 const apps=(await (await call(env,'/api/portal/apps','GET',undefined,2)).json()).user;
 assert.equal(apps.avatar,first);assert.equal(apps.own,true);
 assert.equal((await (await call(env,'/api/auth/me','GET',undefined,2)).json()).user.avatar_url,first);
 const img=await call(env,'/api/avatar/2','GET',undefined,3);
 assert.equal(img.status,200);assert.equal(img.headers.get('Content-Type'),'image/jpeg');
 assert.deepEqual(new Uint8Array(await img.arrayBuffer()),JPEG,'ครูคนอื่นที่ล็อกอินแล้วเห็นรูปได้');
 await new Promise((r)=>setTimeout(r,5));
 res=await send(env,'PUT',JPEG);assert.notEqual((await res.json()).avatar,first);
 assert.equal(env.FILES.m.size,1,'เปลี่ยนรูปแล้วลบไฟล์เก่า');
 res=await send(env,'DELETE');assert.equal(res.status,200);assert.equal((await res.json()).avatar,null);
 assert.equal(env.FILES.m.size,0);
 assert.equal((await call(env,'/api/avatar/2','GET',undefined,3)).status,404);
});

test('รูปโปรไฟล์: ต้องล็อกอิน · รับเฉพาะรูปจริงไม่เกิน 300KB',async()=>{
 const env=await fixture();env.FILES=r2();
 assert.equal((await worker.fetch(new Request('https://school.test/api/avatar/2'),env,{})).status,401);
 assert.equal((await worker.fetch(new Request('https://school.test/api/me/avatar',{method:'PUT',headers:{'Content-Type':'image/jpeg'},body:JPEG}),env,{})).status,401);
 assert.equal((await send(env,'PUT',new TextEncoder().encode('<svg/>'),2,'image/svg+xml')).status,415);
 assert.equal((await send(env,'PUT',new TextEncoder().encode('not an image'))).status,415,'ไบต์ต้นไฟล์ไม่ใช่ JPEG');
 const big=new Uint8Array(300*1024+1);big.set(JPEG.slice(0,4));
 assert.equal((await send(env,'PUT',big)).status,413);
 assert.equal(env.FILES.m.size,0);
});

test('หน้าเว็บ: portal มีเมนูใส่/ลบรูป · ระบบบริหารใช้ avatar_url แทนตัวอักษรย่อ',()=>{
 const portal=readFileSync(new URL('../public/portal.html',import.meta.url),'utf8');
 assert.ok(portal.includes('id="avatarPick"')&&portal.includes('id="avatarDel"')&&portal.includes("'/api/me/avatar'"));
 assert.match(portal,/u\.own&&u\.role!=='viewer'\)\$\('avatarPick'\)\.hidden=false/,'ดูในมุมมองบุคคลอื่นเปลี่ยนรูปไม่ได้');
 const dash=readFileSync(new URL('../public/dashboard.html',import.meta.url),'utf8');
 assert.ok(dash.includes('user.avatar_url')&&dash.includes('av.dataset.photo'));
 const shell=readFileSync(new URL('../public/js/mobile-shell.js',import.meta.url),'utf8');
 assert.ok(shell.includes("attributeFilter: ['data-photo']"));
});
