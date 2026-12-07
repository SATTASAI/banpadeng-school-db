// portal: ธีมเทศกาลอัตโนมัติตามวันที่ (เวลาไทย) — สีพื้นหลัง/สีเน้น + ของตกแต่งเคลื่อนไหว
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {festivalOn,bangkokToday,FESTIVALS} from '../src/lib/portal-festival.js';
import {fixture,call} from './notifications.test.mjs';

test('เทศกาลตามวันที่: วันตายตัว จันทรคติไทย ตรุษจีน และวันที่ไม่มีเทศกาล',()=>{
 const k=(d)=>festivalOn(d)?.key??null;
 assert.equal(k('2026-12-05'),'father');assert.equal(k('2026-12-01'),'father');assert.equal(k('2026-12-07'),null);
 assert.equal(k('2026-12-24'),'christmas');assert.equal(k('2026-12-31'),'newyear');assert.equal(k('2027-01-02'),'newyear');
 assert.equal(k('2027-01-09'),'children','วันเด็ก 2570 = เสาร์ 9 ม.ค.');assert.equal(k('2027-01-16'),'teacher');
 assert.equal(k('2026-03-03'),'makha','มาฆบูชา 2569 = 3 มี.ค.');
 assert.equal(k('2027-02-06'),'cny');assert.equal(k('2027-04-13'),'songkran');assert.equal(k('2027-08-12'),'mother');
 assert.equal(k('2026-11-24'),'loykrathong');
 for(const d of ['2026-05-31','2026-07-29','2026-07-30'])assert.ok(['visakha','asalha'].includes(k(d)),d);
 assert.equal(k('2031-02-01'),null,'ปีที่ไม่มีตารางตรุษจีน = ไม่เดา');
});

test('วันนี้ตามเวลาไทย: 17:30 UTC = วันถัดไปในไทย',()=>{
 assert.equal(bangkokToday(new Date('2026-12-04T17:30:00Z')),'2026-12-05');
});

test('/api/portal/apps ส่ง festival ของวันนี้ · หน้า portal ใช้ธีมและหยุดวาดเมื่อผู้ใช้ตั้งลดการเคลื่อนไหว',async()=>{
 const env=await fixture();
 const d=await (await call(env,'/api/portal/apps','GET',undefined,2)).json();
 assert.ok('festival' in d);
 if(d.festival)assert.ok(FESTIVALS[d.festival.key]);
 const portal=readFileSync(new URL('../public/portal.html',import.meta.url),'utf8');
 for(const key of Object.keys(FESTIVALS)){assert.ok(portal.includes(`body.fest-${key}`),`สีธีม ${key}`);assert.ok(portal.includes(`${key}:{n:`),`ของตกแต่ง ${key}`);}
 assert.ok(portal.includes('prefers-reduced-motion: reduce')&&portal.includes('id="festFx"')&&portal.includes('startFestival('));
});

test('สัญลักษณ์เทศกาล: มีภาพ (WebP โปร่งใส 256px) + คำอวยพรทุกเทศกาล · วันพระใหญ่ใช้ภาพร่วม',()=>{
 const portal=readFileSync(new URL('../public/portal.html',import.meta.url),'utf8');
 for(const k of ['newyear','children','teacher','cny','buddhist','songkran','mother','loykrathong','father','christmas']){
  assert.match(portal,new RegExp(`\\n    ${k}:\\{wish:'[^']+'\\}`),k);
  const b=readFileSync(new URL(`../public/img/festival/${k}.webp`,import.meta.url));
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<40000,`${k} ไฟล์เล็ก`);
 }
 assert.ok(portal.includes("'<img src=\"/img/festival/'+art+'.webp\"")&&portal.includes("/^(makha|visakha|asalha)$/.test(key)?'buddhist':key"));
});
