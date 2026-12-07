// ระบบ office บนมือถือ: ยกเลิกการปัดจากขอบซ้ายเพื่อเปิดเมนู (ชนกับปัดขอบซ้ายเพื่อกลับ portal) · ยังปัดซ้ายเพื่อปิดเมนูได้
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('drawer-swipe: ไม่มีโหมดเปิดเมนูด้วยการปัด · ปัดปิดยังอยู่ · iframe ไม่ส่งต่อการปัดขอบซ้าย',()=>{
 const js=readFileSync(new URL('../public/js/drawer-swipe.js',import.meta.url),'utf8');
 assert.ok(!js.includes('mode = "open"'),'ไม่มีการเริ่มเปิดเมนูจากการปัด');
 assert.ok(js.includes('if (isOpen()) mode = "close";'),'ปัดซ้ายเพื่อปิดเมนูยังใช้ได้');
 assert.ok(!/^\s*forwarder\(\);/m.test(js),'หน้าใน iframe ไม่ส่งต่อการปัด');
});
