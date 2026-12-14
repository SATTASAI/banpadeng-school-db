import { existsSync } from "node:fs";
// ประตูมิติกลับ portal (เฉพาะ PC): ใส่สคริปต์ท้ายทุกหน้า HTML ของ office/ทะเบียนย้าย ยกเว้นหน้า portal/ล็อกอิน/ฟอร์มสาธารณะ
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { withPortalWarp } from "../src/index.js";

test("withPortalWarp: ใส่สคริปต์เฉพาะหน้า HTML ที่ไม่ใช่ portal/ล็อกอิน/ฟอร์มสาธารณะ/API", () => {
  const appended = [];
  globalThis.HTMLRewriter = class { on(sel, h) { this.h = h; return this; } transform(r) { this.h.element({ append: (x) => appended.push(x) }); return r; } };
  try {
    const html = () => new Response("<body></body>", { headers: { "Content-Type": "text/html; charset=utf-8" } });
    const go = (path, res = html(), method = "GET") => withPortalWarp(new Request(`https://system.banpadengschool.ac.th${path}`, { method }), res);
    go("/dashboard.html"); go("/dmcreport/");
    assert.equal(appended.length, 2);
    // Cloudflare เสิร์ฟแบบไม่มีนามสกุลด้วย (/portal.html → /portal)
    for (const p of ["/", "/portal.html", "/portal", "/login.html", "/login", "/logout.html", "/logout", "/transfer-notice.html", "/transfer-notice", "/privacy.html", "/privacy", "/api/portal/apps"]) go(p);
    go("/js/app.js", new Response("x", { headers: { "Content-Type": "text/javascript" } }));
    go("/dashboard.html", html(), "POST");
    assert.equal(appended.length, 2);
    assert.equal(appended[0], '<script src="/js/portal-warp.js" defer></script>');
  } finally { delete globalThis.HTMLRewriter; }
});

test("portal-warp.js: PC + มือถือ · ในกรอบเฉพาะกรอบของ portal · ไปหน้า portal · reduced-motion ไม่มีเอฟเฟกต์", () => {
  const js = readFileSync(new URL("../public/js/portal-warp.js", import.meta.url), "utf8");
  assert.ok(js.includes('matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)")'));
  assert.ok(js.includes("window.top !== window") && !js.includes("display-mode: standalone"), "แสดงในแอปที่ติดตั้งด้วย");
  assert.ok(js.includes('window.name !== "bpdPortalApp"') && js.includes("if (window.__bpdPortalWarp) return;"), "ในกรอบเฉพาะกรอบแอปของ portal · กันทำงานซ้ำ");
  assert.ok(readFileSync(new URL("../public/portal.html", import.meta.url), "utf8").includes('<iframe id="frameView" name="bpdPortalApp"'), "portal ตั้งชื่อกรอบแอป");
  // มือถือ: ย่อขนาด · กันแถบเมนูล่าง/safe-area · ไม่ใช้เลนส์ · เกมแตะเพื่อบังคับ
  assert.ok(js.includes("K = t ? 0.72 : 1") && js.includes("RES = t ? 84 + sb : 0") && !js.includes(" scale(\" + K") && js.includes("will-change:transform}") && js.includes("desk.matches ? lens() : null"));
  assert.ok(js.includes('cv.addEventListener("pointerdown"') && js.includes("touch-action:none}") && js.includes("-webkit-touch-callout:none"));
  assert.ok(js.includes('var PORTAL = "https://system.banpadengschool.ac.th/portal.html"'));
  assert.ok(js.includes("if (reduce.matches) { location.href = PORTAL; return; }"));
  assert.ok(js.includes("attachShadow") && js.includes("document.documentElement.appendChild(host)"));
  // ลากวางได้ · จำตำแหน่งในคุกกี้ของโดเมนโรงเรียน (ใช้ร่วมทุกระบบ) · ลาก ≥5px ไม่นับเป็นการกด
  assert.ok(js.includes('COOKIE = "bpd_warp_pos"') && js.includes("domain=banpadengschool.ac.th") && js.includes("setPointerCapture"));
  assert.ok(js.includes("Math.abs(dx) + Math.abs(dy) < 5") && js.includes('else if (e.type === "pointerup") warp();'));
  // กดค้าง 0.7 วินาที (ไม่ขยับ) = เปิดมินิเกมหลุมดำกินดาว · ปล่อยหลังกดค้างไม่วาร์ป
  assert.ok(js.includes("hold = setTimeout(function () { held = true; openGame(); }, 700);") && js.includes("if (held) { held = false; return; }"));
  assert.ok(js.includes("function openGame()") && js.includes('e.key === "Escape"'));
  // กดค้างแล้วเล่นทันที ไม่มีการ์ดเริ่มเล่น
  assert.ok(js.includes("    reset();\n") && !js.includes("เริ่มเล่น"));
  // ฉาก/ดาวเคราะห์ภาพจริงของเกม โหลดจาก system เฉพาะตอนเปิดเกม และต้องมีไฟล์ครบ
  assert.ok(js.includes('ART = "https://system.banpadengschool.ac.th/img/warp-game/"'));
  for (const k of ["bg", "earth", "jupiter", "ice", "lava", "moon", "saturn", "rock"]) assert.ok(existsSync(new URL(`../public/img/warp-game/${k}.webp`, import.meta.url)), k);
  // แสงเกม: ไม่มีเส้นขอบ · ของที่กินไม่ได้เรืองแดงกระพริบ (additive glow)
  assert.ok(!js.includes("strokeStyle") && js.includes('"255,40,30"') && js.includes('globalCompositeOperation = "lighter"'));
  // วาร์ป: แยกองค์ประกอบทีละชิ้น ยืด+หมุนวนเข้าหลุมดำ + เลนส์บิดภาพรอบหลุมดำ · ยาวเท่าเดิม 0.7 วินาที
  assert.ok(js.includes("function shatter(T)") && js.includes("function lens()") && js.includes("feDisplacementMap") && js.includes("var T = 700;"));
  // หลุมดำ: ท้องฟ้ามืด + ดาว + จานก๊าซสีน้ำเงินหมุนวน (เอียง) + ขอบฟ้าเหตุการณ์ + วงแหวน/จุดแสงสีส้ม
  for (const c of ['class="space"', 'class="stars"', 'class="tilt"', 'class="arms"', 'data:image/webp;base64,', 'class="core"', 'class="gl g1"']) assert.ok(js.includes(c), c);
});
