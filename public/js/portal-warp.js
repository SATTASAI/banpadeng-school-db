/* ประตูมิติกลับสู่ portal (เฉพาะ PC) — สำเนาเดียวกันทุกระบบของโรงเรียนบ้านป่าเด็ง
   หลุมดำมุมซ้ายล่าง · กดแล้วหน้าจอถูกดูดเข้าหลุมดำ (วาร์ป) แล้วไปหน้า portal
   แสดงเฉพาะจอกว้าง ≥1024px + เมาส์ · ไม่แสดงในกรอบ (iframe) · ไม่แสดงในแอปที่ติดตั้ง · ไม่แสดงบนหน้า portal/ล็อกอิน
   ใช้ Shadow DOM + constructable stylesheet ไม่ชนสไตล์ของระบบนั้น และไม่ต้องอนุญาต inline style ใน CSP
   (คำสั่งผู้ใช้ 8 ธ.ค. 2569) */
(function () {
  "use strict";
  var PORTAL = "https://system.banpadengschool.ac.th/portal.html";
  var SKIP = /^\/(?:|portal\.html|login\.html|logout\.html|transfer-notice\.html|privacy\.html|sso)$/;
  try {
    if (window.top !== window) return;
    if (location.hostname === "system.banpadengschool.ac.th" && SKIP.test(location.pathname)) return;
    if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) return;
  } catch (e) { return; }
  var desk = matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");

  var CSS = [
    ":host{all:initial}",
    ".hole{position:fixed;left:22px;bottom:22px;z-index:2147483000;width:64px;height:64px;padding:0;border:0;border-radius:50%;background:none;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;transition:transform .25s cubic-bezier(.2,.8,.2,1)}",
    ".hole:hover{transform:scale(1.12)}",
    ".hole:focus-visible{box-shadow:0 0 0 3px #fff,0 0 0 6px #6d5cff}",
    /* จานพอกพูน (accretion disk) หมุน + แสงเรือง */
    ".disk{position:absolute;inset:-6px;border-radius:50%;background:conic-gradient(from 0deg,#ffb347,#ff5e7e,#7b5cff,#36c2ff,#ffb347);filter:blur(3px);opacity:.85;animation:spin 3.2s linear infinite}",
    ".disk2{position:absolute;inset:2px;border-radius:50%;background:conic-gradient(from 180deg,rgba(255,255,255,.0),rgba(255,214,150,.9),rgba(255,255,255,0) 30%,rgba(140,120,255,.8) 60%,rgba(255,255,255,0) 80%);animation:spin 1.8s linear infinite reverse;mix-blend-mode:screen}",
    ".glow{position:absolute;inset:-14px;border-radius:50%;background:radial-gradient(circle,rgba(123,92,255,.45),rgba(123,92,255,0) 70%);animation:pulse 2.4s ease-in-out infinite}",
    /* ขอบฟ้าเหตุการณ์ (event horizon) */
    ".core{position:absolute;inset:12px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#000 55%,#120a2a 72%,#2a1a5e 100%);box-shadow:0 0 0 2px rgba(255,200,140,.55),0 0 18px 4px rgba(0,0,0,.6) inset}",
    ".tip{position:absolute;left:76px;bottom:16px;white-space:nowrap;padding:6px 11px;border-radius:9px;background:rgba(18,14,40,.88);color:#fff;font:600 13px/1.2 Sarabun,'Noto Sans Thai',system-ui,sans-serif;opacity:0;transform:translateX(-4px);transition:opacity .15s ease,transform .15s ease;pointer-events:none}",
    ".hole:hover .tip,.hole:focus-visible .tip{opacity:1;transform:none}",
    "@keyframes spin{to{transform:rotate(360deg)}}",
    "@keyframes pulse{0%,100%{opacity:.6;transform:scale(.95)}50%{opacity:1;transform:scale(1.08)}}",
    /* วาร์ป: ม่านมืดหมุนวนขยายจากหลุมดำจนเต็มจอ */
    ".warp{position:fixed;inset:0;z-index:2147483001;pointer-events:none;overflow:hidden}",
    ".swirl{position:absolute;left:54px;bottom:54px;width:0;height:0}",
    ".swirl::before{content:'';position:absolute;left:-150vmax;top:-150vmax;width:300vmax;height:300vmax;border-radius:50%;",
    "background:radial-gradient(circle,#000 0,#000 18%,rgba(20,10,50,.95) 30%,rgba(60,30,140,.6) 42%,rgba(0,0,0,0) 60%),conic-gradient(from 0deg,rgba(255,179,71,.0),rgba(255,94,126,.35),rgba(123,92,255,.5),rgba(54,194,255,.35),rgba(255,179,71,0));",
    "transform:scale(0) rotate(0deg);animation:engulf .75s cubic-bezier(.55,0,.75,.2) forwards}",
    "@keyframes engulf{to{transform:scale(1) rotate(540deg)}}",
    "@media (prefers-reduced-motion:reduce){.disk,.disk2,.glow{animation:none}}",
    "@media print{.hole,.warp{display:none}}"
  ].join("");

  var host, root, built = false;
  function build() {
    if (built) return;
    built = true;
    host = document.createElement("div");
    host.setAttribute("data-portal-warp", "");
    root = host.attachShadow({ mode: "closed" });
    try {
      var sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [sheet];
    } catch (e) {
      var st = document.createElement("style");
      st.textContent = CSS;
      root.appendChild(st);
    }
    var btn = document.createElement("button");
    btn.className = "hole";
    btn.type = "button";
    btn.setAttribute("aria-label", "กลับสู่ portal");
    btn.innerHTML = '<span class="glow"></span><span class="disk"></span><span class="disk2"></span><span class="core"></span><span class="tip">กลับสู่ portal</span>';
    btn.addEventListener("click", warp);
    root.appendChild(btn);
    // ต่อไว้ที่ <html> นอก <body> เพื่อไม่ให้ถูกย่อ/หมุนไปพร้อมหน้าเว็บตอนวาร์ป
    document.documentElement.appendChild(host);
  }
  function sync() {
    if (desk.matches) { build(); host.hidden = false; host.style.display = ""; }
    else if (built) host.style.display = "none";
  }
  var going = false;
  function warp() {
    if (going) return;
    going = true;
    if (reduce.matches) { location.href = PORTAL; return; }
    // หน้าเดิมถูกดูดหมุนเข้าหลุมดำ (มุมซ้ายล่าง) พร้อมม่านมืดขยายเต็มจอ
    document.documentElement.style.overflow = "hidden";
    var w = document.createElement("div");
    w.className = "warp";
    w.innerHTML = '<div class="swirl"></div>';
    root.appendChild(w);
    requestAnimationFrame(function () {
      document.body.style.transformOrigin = "54px " + (window.scrollY + innerHeight - 54) + "px";
      document.body.style.transition = "transform .75s cubic-bezier(.55,0,.75,.2), filter .75s ease";
      document.body.style.transform = "scale(.08) rotate(-28deg)";
      document.body.style.filter = "blur(6px) brightness(.6)";
    });
    setTimeout(function () { location.href = PORTAL; }, 700);
  }
  // กลับมาด้วยปุ่ม Back (bfcache) = คืนหน้าเดิม
  addEventListener("pageshow", function (e) {
    if (!e.persisted || !going) return;
    going = false;
    document.body.style.transform = document.body.style.filter = document.body.style.transition = "";
    document.documentElement.style.overflow = "";
    var w = root && root.querySelector(".warp");
    if (w) w.remove();
  });
  function start() { sync(); try { desk.addEventListener("change", sync); } catch (e) { desk.addListener(sync); } }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
