// portal: การ์ดสวัสดีแสดงสภาพอากาศจริง (ตำแหน่งเครื่อง/ที่ตั้งโรงเรียน) · การ์ดปฏิทินแตะแล้วดูปฏิทินวันหยุด
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixture,call} from './notifications.test.mjs';
import {describeWeather,SCHOOL_LOCATION} from '../src/routes/portal.js';
import {SECURITY_HEADERS} from '../src/lib/auth-sessions.js';

async function withFetch(fn,run){const orig=globalThis.fetch;globalThis.fetch=fn;try{return await run()}finally{globalThis.fetch=orig}}

test('สภาพอากาศ: ตำแหน่งเครื่องปัดเป็นทศนิยม 1 ตำแหน่ง · ไม่มีตำแหน่ง = ที่ตั้งโรงเรียน · ต้องล็อกอิน',async()=>{
 const env=await fixture();const urls=[];
 const fake=async(u)=>{urls.push(String(u));return new Response(JSON.stringify({current:{temperature_2m:30.6,weather_code:61,is_day:1}}),{status:200})};
 let d=await withFetch(fake,async()=>(await call(env,'/api/portal/weather?lat=12.8765&lon=99.5432','GET',undefined,2)).json());
 assert.deepEqual(d,{temperature:31,code:61,is_day:true,text:'ฝนตก',kind:'rain',source:'device'});
 assert.match(urls[0],/latitude=12\.9&longitude=99\.5&/);
 d=await withFetch(fake,async()=>(await call(env,'/api/portal/weather','GET',undefined,2)).json());
 assert.equal(d.source,'school');assert.ok(urls[1].includes(`latitude=${SCHOOL_LOCATION.lat}&longitude=${SCHOOL_LOCATION.lon}`));
 assert.equal((await withFetch(fake,()=>call(env,'/api/portal/weather?lat=999&lon=1','GET',undefined,2)).then((r)=>r.json())).source,'school','พิกัดผิด = ที่ตั้งโรงเรียน');
 const bad=async()=>new Response('x',{status:500});
 assert.equal((await withFetch(bad,()=>call(env,'/api/portal/weather','GET',undefined,2))).status,502);
 const {default:worker}=await import('../src/index.js');
 assert.equal((await worker.fetch(new Request('https://school.test/api/portal/weather'),env,{})).status,401);
});

test('สภาพอากาศ: รหัส WMO → ข้อความไทย',()=>{
 assert.equal(describeWeather(0).text,'ท้องฟ้าแจ่มใส');assert.equal(describeWeather(3).kind,'cloud');assert.equal(describeWeather(95).text,'พายุฝนฟ้าคะนอง');
});

test('หน้า portal: ขอตำแหน่งเครื่องได้ (geolocation=self) · การ์ดปฏิทินเปิดแผ่นปฏิทินวันหยุด',()=>{
 assert.match(SECURITY_HEADERS['Permissions-Policy'],/geolocation=\(self\)/);
 const portal=readFileSync(new URL('../public/portal.html',import.meta.url),'utf8');
 assert.ok(portal.includes("navigator.geolocation.getCurrentPosition")&&portal.includes("'/api/portal/weather'"));
 assert.ok(portal.includes('id="calBtn"')&&portal.includes('id="calSheet"')&&portal.includes("'/js/work-calendar.js'")&&portal.includes('/css/work-calendar.css'));
});

test('ปฏิทินวันหยุด: ปัดลงเพื่อปิดแผ่น',()=>{
 const portal=readFileSync(new URL('../public/portal.html',import.meta.url),'utf8');
 assert.ok(portal.includes("$('calSheet').querySelector('.sheet')")&&portal.includes("addEventListener('touchmove'")&&portal.includes('if(dy>110||fast)'));
});
