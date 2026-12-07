// ไอคอนแอป portal (manifest + apple-touch-icon): ตราโรงเรียน · ขนาดตรง manifest · ทึบ (iPhone ไม่รองรับไอคอนโปร่งใส)
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const ihdr=(f)=>{const b=readFileSync(new URL(`../public/icons/${f}`,import.meta.url));assert.equal(b.toString('ascii',12,16),'IHDR',f);return{w:b.readUInt32BE(16),h:b.readUInt32BE(20),color:b[25]}};
test('ไอคอนแอป: ขนาดตาม manifest และไม่มีช่องโปร่งใส',()=>{
 for(const [f,s] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512],['icon-maskable-512.png',512]]){
  const i=ihdr(f);assert.equal(i.w,s,f);assert.equal(i.h,s,f);assert.ok(i.color!==4&&i.color!==6,`${f} ต้องไม่มี alpha`);
 }
 const m=JSON.parse(readFileSync(new URL('../public/manifest.webmanifest',import.meta.url),'utf8'));
 assert.equal(m.start_url,'/');assert.deepEqual(m.icons.map((x)=>x.src),['/icons/icon-192.png','/icons/icon-512.png','/icons/icon-maskable-512.png']);
});
