/* ประตูมิติกลับสู่ portal (เฉพาะ PC) — สำเนาเดียวกันทุกระบบของโรงเรียนบ้านป่าเด็ง
   หลุมดำ (เริ่มที่มุมซ้ายล่าง) ลากไปวางตรงไหนก็ได้ · กดแล้วหน้าจอถูกดูดเข้าหลุมดำ (วาร์ป) แล้วไปหน้า portal
   ตำแหน่งที่ลากไว้จำในคุกกี้ของโดเมน banpadengschool.ac.th → ใช้ตำแหน่งเดียวกันทุกระบบ
   แสดงเฉพาะจอกว้าง ≥1024px + เมาส์ · ไม่แสดงในกรอบ (iframe) · ไม่แสดงในแอปที่ติดตั้ง/ตอนพิมพ์ · ไม่แสดงบนหน้า portal/ล็อกอิน
   ใช้ Shadow DOM + constructable stylesheet ไม่ชนสไตล์ของระบบนั้น และไม่ต้องอนุญาต inline style ใน CSP
   (คำสั่งผู้ใช้ 8 ธ.ค. 2569) */
(function () {
  "use strict";
  var PORTAL = "https://system.banpadengschool.ac.th/portal.html";
  var SKIP = /^\/(?:|portal\.html|login\.html|logout\.html|transfer-notice\.html|privacy\.html|sso)$/;
  var SIZE = 84, MARGIN = 18, COOKIE = "bpd_warp_pos";
  try {
    if (window.top !== window) return;
    if (location.hostname === "system.banpadengschool.ac.th" && SKIP.test(location.pathname)) return;
    if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) return;
  } catch (e) { return; }
  var desk = matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // จานก๊าซหมุนวน (ภาพมุมบน 256px, ขอบจางโปร่งใส)
  var DISK = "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";
  var CSS = [
    ":host{all:initial}",
    ".hole{position:fixed;left:0;top:0;z-index:2147483000;width:" + SIZE + "px;height:" + SIZE + "px;padding:0;border:0;border-radius:50%;background:none;cursor:grab;outline:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}",
    ".hole.drag{cursor:grabbing}",
    ".bh{position:absolute;inset:0;transition:transform .25s cubic-bezier(.2,.8,.2,1)}",
    ".hole:hover .bh{transform:scale(1.1)}",
    ".hole.drag .bh{transform:scale(1.16)}",
    ".hole:focus-visible{box-shadow:0 0 0 3px #fff,0 0 0 6px #5b8fe0}",
    /* ท้องฟ้ามืดรอบหลุมดำ + แสงเรืองสีน้ำเงิน */
    ".space{position:absolute;inset:-16%;border-radius:50%;background:radial-gradient(circle,rgba(3,6,16,.97) 0 44%,rgba(6,12,30,.75) 56%,rgba(20,40,90,.25) 64%,rgba(6,12,30,0) 72%);animation:breathe 4s ease-in-out infinite}",
    /* ระนาบเอียงของจานก๊าซที่หมุนวน (มองเฉียงเป็นวงรี) — ภาพจานก๊าซสีน้ำเงินสร้างด้วย AI (Magnific) ฝังเป็น WebP */
    ".tilt{position:absolute;inset:-30%;transform:rotate(-27deg) scaleY(.58)}",
    ".arms{position:absolute;inset:0;border-radius:50%;background:url(data:image/webp;base64," + DISK + ") center/100% 100% no-repeat;animation:spin 9s linear infinite}",
    /* ขอบฟ้าเหตุการณ์สีดำ + วงแหวนแสงสีส้มทองบาง ๆ */
    ".core{position:absolute;inset:38.5%;border-radius:50%;background:#000;box-shadow:0 0 4px 1px rgba(255,150,50,.55)}",
    ".core::before{content:'';position:absolute;inset:-2px;border-radius:50%;background:conic-gradient(from 200deg,#fff1cf,#ff9a2e 12%,rgba(255,140,40,.25) 30%,rgba(255,150,50,.15) 48%,#ffd08a 62%,#ff8a1e 72%,rgba(255,140,40,.25) 92%,#fff1cf);",
    "-webkit-mask:radial-gradient(closest-side,transparent calc(100% - 2px),#000 calc(100% - 1.4px));mask:radial-gradient(closest-side,transparent calc(100% - 2px),#000 calc(100% - 1.4px));animation:spin 6s linear infinite}",
    /* จุดแสงวาบบนวงแหวน */
    ".gl{position:absolute;width:12%;height:12%;border-radius:50%;background:radial-gradient(circle,#fffaf0 0,#ffb44d 28%,rgba(255,130,30,0) 70%);animation:flicker 2.4s ease-in-out infinite}",
    ".g1{left:33.5%;top:33.5%}.g2{left:54.5%;top:54.5%;animation-delay:-1.2s}",
    /* ดาวระยิบรอบ ๆ */
    ".stars{position:absolute;inset:-12%;border-radius:50%;background:radial-gradient(1.3px 1.3px at 14% 34%,#fff,transparent),radial-gradient(1px 1px at 80% 22%,#cfe2ff,transparent),radial-gradient(1.4px 1.4px at 88% 70%,#ffd9a0,transparent),radial-gradient(1px 1px at 26% 80%,#fff,transparent),radial-gradient(1px 1px at 62% 12%,#fff,transparent),radial-gradient(1.2px 1.2px at 40% 92%,#bcd6ff,transparent);animation:twinkle 2.8s ease-in-out infinite}",
    ".tip{position:absolute;left:50%;bottom:calc(100% + 10px);transform:translate(-50%,4px);white-space:nowrap;padding:6px 11px;border-radius:9px;background:rgba(14,10,24,.9);color:#fff;font:600 13px/1.2 Sarabun,'Noto Sans Thai',system-ui,sans-serif;opacity:0;transition:opacity .15s ease,transform .15s ease;pointer-events:none;text-align:center}",
    ".tip small{display:block;font-weight:400;font-size:11px;opacity:.7;margin-top:2px}",
    ".hole:hover:not(.drag) .tip,.hole:focus-visible .tip{opacity:1;transform:translate(-50%,0)}",
    "@keyframes spin{to{transform:rotate(360deg)}}",
    "@keyframes breathe{0%,100%{transform:scale(.97)}50%{transform:scale(1.04)}}",
    "@keyframes flicker{0%,100%{opacity:.55;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}",
    "@keyframes twinkle{0%,100%{opacity:.5}50%{opacity:1}}",
    /* วาร์ป: ม่านมืดหมุนวนขยายจากหลุมดำจนเต็มจอ */
    ".warp{position:fixed;inset:0;z-index:2147483001;pointer-events:none;overflow:hidden}",
    ".swirl{position:absolute;width:0;height:0}",
    ".swirl::before{content:'';position:absolute;left:-150vmax;top:-150vmax;width:300vmax;height:300vmax;border-radius:50%;",
    "background:radial-gradient(circle,#000 0,#000 18%,#2a1404 19.5%,rgba(6,12,30,.97) 22%,rgba(30,60,120,.6) 36%,rgba(120,170,240,.25) 46%,rgba(0,0,0,0) 60%),conic-gradient(from 0deg,rgba(160,200,255,0),rgba(90,140,220,.45),rgba(10,20,50,.3),rgba(200,225,255,.45),rgba(160,200,255,0));",
    "transform:scale(0) rotate(0deg);animation:engulf .75s cubic-bezier(.55,0,.75,.2) forwards}",
    "@keyframes engulf{to{transform:scale(1) rotate(540deg)}}",
    "@media (prefers-reduced-motion:reduce){.space,.arms,.core::before,.gl,.stars{animation:none}}",
    "@media print{.hole,.warp{display:none}}"
  ].join("");

  // ---------- ตำแหน่ง: เก็บเป็นสัดส่วนของพื้นที่จอ (0–1) ในคุกกี้ร่วมทุกระบบ ----------
  var pos = { x: 0, y: 1 };
  function readPos() {
    var m = document.cookie.match(new RegExp("(?:^|; )" + COOKIE + "=([0-9.]+)_([0-9.]+)"));
    if (m) pos = { x: Math.min(1, Math.max(0, +m[1])), y: Math.min(1, Math.max(0, +m[2])) };
  }
  function savePos() {
    var v = pos.x.toFixed(4) + "_" + pos.y.toFixed(4);
    var dom = /(^|\.)banpadengschool\.ac\.th$/.test(location.hostname) ? "; domain=banpadengschool.ac.th" : "";
    document.cookie = COOKIE + "=" + v + "; path=/; max-age=31536000; samesite=lax" + (location.protocol === "https:" ? "; secure" : "") + dom;
  }
  function room() { return { w: Math.max(0, innerWidth - SIZE - MARGIN * 2), h: Math.max(0, innerHeight - SIZE - MARGIN * 2) }; }
  function place(px, py) {
    btn.style.transform = "translate(" + Math.round(px) + "px," + Math.round(py) + "px)";
    cx = px + SIZE / 2; cy = py + SIZE / 2;
  }
  function applyPos() { var r = room(); place(MARGIN + pos.x * r.w, MARGIN + pos.y * r.h); }

  var host, root, btn, built = false, cx = 0, cy = 0;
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
    btn = document.createElement("button");
    btn.className = "hole";
    btn.type = "button";
    btn.setAttribute("aria-label", "กลับสู่ portal (ลากเพื่อย้ายตำแหน่ง)");
    btn.innerHTML = '<span class="bh"><span class="space"></span><span class="stars"></span><span class="tilt"><span class="arms"></span><span class="core"></span><span class="gl g1"></span><span class="gl g2"></span></span></span><span class="tip">กลับสู่ portal<small>ลากเพื่อย้ายได้</small></span>';
    root.appendChild(btn);
    // ต่อไว้ที่ <html> นอก <body> เพื่อไม่ให้ถูกย่อ/หมุนไปพร้อมหน้าเว็บตอนวาร์ป
    document.documentElement.appendChild(host);
    readPos(); applyPos();
    bindDrag();
    addEventListener("resize", applyPos);
  }

  // ---------- ลากวาง: ขยับเกิน 5px = ลาก (ไม่วาร์ป) · ไม่ถึง = กด ----------
  function bindDrag() {
    var sx, sy, ox, oy, moved = false, pid = null;
    btn.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      pid = e.pointerId; moved = false; sx = e.clientX; sy = e.clientY; ox = cx - SIZE / 2; oy = cy - SIZE / 2;
      try { btn.setPointerCapture(pid); } catch (err) {}
    });
    btn.addEventListener("pointermove", function (e) {
      if (pid !== e.pointerId) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!moved) { moved = true; btn.classList.add("drag"); }
      var r = room();
      place(Math.min(MARGIN + r.w, Math.max(MARGIN, ox + dx)), Math.min(MARGIN + r.h, Math.max(MARGIN, oy + dy)));
    });
    function end(e) {
      if (pid !== e.pointerId) return;
      pid = null;
      try { btn.releasePointerCapture(e.pointerId); } catch (err) {}
      if (moved) {
        btn.classList.remove("drag");
        var r = room();
        pos = { x: r.w ? (cx - SIZE / 2 - MARGIN) / r.w : 0, y: r.h ? (cy - SIZE / 2 - MARGIN) / r.h : 1 };
        savePos();
      } else if (e.type === "pointerup") warp();
    }
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
    btn.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); warp(); } });
  }

  function sync() {
    if (desk.matches) { build(); host.style.display = ""; applyPos(); }
    else if (built) host.style.display = "none";
  }
  var going = false;
  function warp() {
    if (going) return;
    going = true;
    if (reduce.matches) { location.href = PORTAL; return; }
    // หน้าเดิมถูกดูดหมุนเข้าหลุมดำ (ตามตำแหน่งปัจจุบัน) พร้อมม่านมืดขยายเต็มจอ
    document.documentElement.style.overflow = "hidden";
    var w = document.createElement("div");
    w.className = "warp";
    w.innerHTML = '<div class="swirl"></div>';
    w.firstChild.style.left = cx + "px";
    w.firstChild.style.top = cy + "px";
    root.appendChild(w);
    requestAnimationFrame(function () {
      document.body.style.transformOrigin = cx + "px " + (window.scrollY + cy) + "px";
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
