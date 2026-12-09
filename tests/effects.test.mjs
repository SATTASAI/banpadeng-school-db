// โหมด effect ของบัญชี: ค่าเริ่มต้นปิด · ผูกบัญชี · ส่งให้ทุกระบบผ่านคุกกี้ bpd_fx · คุมประตูมิติหลุมดำ
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from '../src/index.js';
import {signJWT} from '../src/lib/crypto.js';
import {effectsCookie} from '../src/routes/effects.js';
import {fixture,call} from './notifications.test.mjs';

test('โหมด effect: ค่าเริ่มต้นปิด · เปิด/ปิดได้ · ค่าส่งไป portal และคุกกี้ทุก /api/auth/me',async()=>{
 const env=await fixture();
 let res=await call(env,'/api/me/effects','GET',undefined,2);
 assert.deepEqual(await res.json(),{enabled:false,editable:true});
 assert.match(res.headers.get('Set-Cookie'),/^bpd_fx=0;/);
 res=await call(env,'/api/me/effects','PUT',{enabled:true},2);
 assert.equal(res.status,200);assert.equal((await res.json()).enabled,true);
 assert.match(res.headers.get('Set-Cookie'),/^bpd_fx=1;/);
 const apps=await call(env,'/api/portal/apps','GET',undefined,2);
 assert.equal((await apps.json()).user.effects,true);assert.match(apps.headers.get('Set-Cookie'),/bpd_fx=1/);
 assert.match((await call(env,'/api/auth/me','GET',undefined,2)).headers.get('Set-Cookie')||'',/bpd_fx=1/,'เครื่องอื่นได้ค่าตามบัญชี');
 assert.equal((await (await call(env,'/api/me/effects','GET',undefined,3)).json()).enabled,false,'บัญชีอื่นไม่เปลี่ยนตาม');
 res=await call(env,'/api/me/effects','PUT',{enabled:false},2);
 assert.equal((await res.json()).enabled,false);
 assert.equal((await call(env,'/api/me/effects','PUT',{enabled:'yes'},2)).status,400);
});

test('โหมด effect: ต้องล็อกอิน',async()=>{
 const env=await fixture();
 assert.equal((await worker.fetch(new Request('https://school.test/api/me/effects'),env,{})).status,401);
 const token=await signJWT({sub:2},env.JWT_SECRET);
 assert.equal((await worker.fetch(new Request('https://school.test/api/me/effects',{method:'DELETE',headers:{Cookie:`bpd_session=${token}`}}),env,{})).status,405);
});

test('คุกกี้ bpd_fx ใช้ร่วมทุกโดเมนย่อยของโรงเรียน · โดเมนอื่นเฉพาะโฮสต์',()=>{
 assert.equal(effectsCookie(new Request('https://office.banpadengschool.ac.th/x'),true),'bpd_fx=1; Path=/; Max-Age=31536000; SameSite=Lax; Domain=banpadengschool.ac.th; Secure');
 assert.equal(effectsCookie(new Request('http://localhost:8787/x'),false),'bpd_fx=0; Path=/; Max-Age=31536000; SameSite=Lax');
});

test('portal-warp.js แสดงหลุมดำเฉพาะเมื่อเปิดโหมด effect · หน้า portal/บัญชีของฉันมีสวิตช์',()=>{
 const js=readFileSync(new URL('../public/js/portal-warp.js',import.meta.url),'utf8');
 assert.ok(js.includes('var fx = desk.matches && fxOn()') && js.includes('if (fx) { build();'));
 assert.ok(js.includes('addEventListener("bpd-effects", sync)'));
 assert.ok(js.includes('setInterval(function () { var now = fxOn();'),'แท็บอื่นสลับทันทีไม่ต้องรีเฟรช');
 assert.ok(js.includes('plain = desk.matches && !fx') && js.includes('a.href = PORTAL'),'ปิด effect = ปุ่มไอคอนบ้านกลับ portal');
 assert.ok(readFileSync(new URL('../public/portal.html',import.meta.url),'utf8').includes('id="fxToggle"'));
 assert.ok(readFileSync(new URL('../public/account.html',import.meta.url),'utf8').includes('id="fxSwitch"'));
});
