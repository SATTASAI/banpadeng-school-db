/* ประตูมิติกลับสู่ portal (PC + มือถือ) — สำเนาเดียวกันทุกระบบของโรงเรียนบ้านป่าเด็ง
   หลุมดำ (เริ่มที่มุมซ้ายล่าง) ลากไปวางตรงไหนก็ได้ · กดแล้วหน้าจอถูกดูดเข้าหลุมดำ (วาร์ป) แล้วไปหน้า portal
   กดค้าง ~0.7 วินาทีโดยไม่ขยับ = เปิดมินิเกม "หลุมดำกินดาว" (ไม่เก็บคะแนน)
   ตำแหน่งที่ลากไว้จำในคุกกี้ของโดเมน banpadengschool.ac.th → ใช้ตำแหน่งเดียวกันทุกระบบ
   แสดงเฉพาะจอกว้าง ≥1024px + เมาส์ · ไม่แสดงในกรอบ (iframe) · ไม่แสดงในแอปที่ติดตั้ง/ตอนพิมพ์ · ไม่แสดงบนหน้า portal/ล็อกอิน
   ใช้ Shadow DOM + constructable stylesheet ไม่ชนสไตล์ของระบบนั้น และไม่ต้องอนุญาต inline style ใน CSP
   (คำสั่งผู้ใช้ 8 ธ.ค. 2569)
   แสดงเฉพาะเมื่อเปิดโหมด effect ในบัญชี (คุกกี้ bpd_fx=1 ที่ system ตั้ง · ไม่มีคุกกี้ = ปิด) — คำสั่งผู้ใช้ 9 ธ.ค. 2569
   ปิด effect = ปุ่มกลมไอคอนบ้านมุมซ้ายล่างแทน กดแล้วไป portal ทันที (ไม่วาร์ป ลากไม่ได้ ไม่มีมินิเกม)
   มือถือ (คำสั่งผู้ใช้ 14 ธ.ค. 2569): ทำงานเหมือน PC (ตามโหมด effect · ลากได้ · กดค้างเล่นเกม) ขนาดเล็กลง เริ่มซ้ายล่างเหนือแถบเมนูล่าง
   แสดงทั้งเบราว์เซอร์และแอปที่ติดตั้ง · ในกรอบของ portal (แอป) กดแล้วกรอบปิดกลับ portal · ไม่ใช้เลนส์บิดภาพบนมือถือ (หนักเครื่อง)
   เปิด/ปิดแล้วสลับทันทีไม่ต้องรีเฟรช (หน้าเดียวกัน = event bpd-effects · แท็บอื่น = ตรวจคุกกี้) — คำสั่งผู้ใช้ 9 ธ.ค. 2569 */
(function () {
  "use strict";
  var PORTAL = "https://system.banpadengschool.ac.th/portal.html";
  // หน้าที่ไม่แสดง (Cloudflare เสิร์ฟ .html แบบไม่มีนามสกุลด้วย เช่น /portal.html → /portal)
  var SKIP = /^\/(?:(?:portal|login|logout|transfer-notice|privacy)(?:\.html)?|sso)?$/;
  var SIZE = 84, MARGIN = 18, COOKIE = "bpd_warp_pos";
  try {
    // กันสคริปต์ทำงานซ้ำในหน้าเดียวกัน (หลุมดำซ้อน 2 อัน)
    if (window.__bpdPortalWarp) return;
    window.__bpdPortalWarp = true;
    // ในกรอบ: แสดงเฉพาะกรอบแอปของ portal (iframe name="bpdPortalApp") · กรอบอื่น เช่น แชท notify ในระบบบริหาร ไม่แสดง
    // กดแล้วโหลด portal ในกรอบ → portal ปิดกรอบเอง
    if (window.top !== window && (window.parent !== window.top || window.name !== "bpdPortalApp")) return;
    if (location.hostname === "system.banpadengschool.ac.th" && SKIP.test(location.pathname)) return;
  } catch (e) { return; }
  var desk = matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  // มือถือ/แท็บเล็ต: ย่อหลุมดำ (K) · กันพื้นที่แถบเมนูล่าง (RES) และขอบบนของ iPhone (TOP) ตาม safe-area
  var K = 1, S = SIZE, RES = 0, TOP = 0, probe = null;
  function metrics() {
    var t = !desk.matches, sb = 0, st = 0;
    if (!probe) {
      probe = document.createElement("div");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)";
      document.documentElement.appendChild(probe);
    }
    try { var cs = getComputedStyle(probe); st = parseFloat(cs.paddingTop) || 0; sb = parseFloat(cs.paddingBottom) || 0; } catch (e) {}
    K = t ? 0.72 : 1; S = SIZE * K; RES = t ? 84 + sb : 0; TOP = t ? st : 0;
  }

  // จานก๊าซหมุนวน (ภาพมุมบน 256px, ขอบจางโปร่งใส)
  var DISK = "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";
  var CSS = [
    ":host{all:initial}",
    ".hole{position:fixed;left:0;top:0;z-index:2147483000;width:" + SIZE + "px;height:" + SIZE + "px;padding:0;border:0;border-radius:50%;background:none;cursor:grab;outline:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;will-change:transform}",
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
    /* มินิเกมหลุมดำกินดาว */
    ".game{position:fixed;inset:0;z-index:2147483002;background:radial-gradient(circle at 50% 45%,#0b1430,#03050c 70%);font:600 15px/1.3 Sarabun,'Noto Sans Thai',system-ui,sans-serif;color:#e8f0ff;animation:fadein .25s ease}",
    ".game canvas{position:absolute;inset:0;width:100%;height:100%;cursor:none;touch-action:none}",
    ".hud{position:absolute;left:18px;top:calc(14px + env(safe-area-inset-top));display:flex;gap:18px;pointer-events:none;text-shadow:0 1px 4px #000}",
    ".hud b{color:#ffc46b}",
    ".x{position:absolute;right:14px;top:calc(10px + env(safe-area-inset-top));width:38px;height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font:400 22px/38px system-ui;cursor:pointer}",
    ".x:hover{background:rgba(255,255,255,.22)}",
    ".panel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);min-width:300px;padding:26px 30px;border-radius:18px;background:rgba(10,16,36,.92);box-shadow:0 0 0 1px rgba(140,180,255,.25),0 20px 60px rgba(0,0,0,.6);text-align:center}",
    ".panel h2{margin:0 0 6px;font-size:24px;color:#ffc46b}",
    ".panel p{margin:0 0 16px;opacity:.85;font-weight:400}",
    ".panel button{margin:0 5px;padding:9px 18px;border:0;border-radius:10px;font:600 15px Sarabun,'Noto Sans Thai',system-ui,sans-serif;cursor:pointer;background:#ff9a2e;color:#1a0d00}",
    ".panel button.ghost{background:rgba(255,255,255,.12);color:#fff}",
    "@keyframes fadein{from{opacity:0}}",
    "@media (hover:none){.hole .tip{display:none}}", // มือถือ: ไม่โชว์ป้ายคำอธิบายตอนแตะ
    "@media print{.hole,.warp,.game{display:none}}"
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
  function room() { return { w: Math.max(0, innerWidth - S - MARGIN * 2), h: Math.max(0, innerHeight - S - MARGIN * 2 - RES - TOP) }; }
  function place(px, py) {
    // ย่อด้วยการตั้งขนาดจริง (ไม่ใช้ scale) — iPhone Safari ทิ้งภาพซ้อนของชั้นที่หมุนอยู่เมื่อปุ่มถูก scale แล้วย้าย
    var sz = Math.round(S) + "px";
    if (btn.style.width !== sz) { btn.style.width = sz; btn.style.height = sz; }
    btn.style.transform = "translate3d(" + Math.round(px) + "px," + Math.round(py) + "px,0)";
    cx = px + S / 2; cy = py + S / 2;
  }
  function applyPos() { var r = room(); place(MARGIN + pos.x * r.w, MARGIN + TOP + pos.y * r.h); }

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
    btn.innerHTML = '<span class="bh"><span class="space"></span><span class="stars"></span><span class="tilt"><span class="arms"></span><span class="core"></span><span class="gl g1"></span><span class="gl g2"></span></span></span><span class="tip">กลับสู่ portal<small>ลากเพื่อย้าย · กดค้างเพื่อเล่นเกม</small></span>';
    root.appendChild(btn);
    // ต่อไว้ที่ <html> นอก <body> เพื่อไม่ให้ถูกย่อ/หมุนไปพร้อมหน้าเว็บตอนวาร์ป
    document.documentElement.appendChild(host);
    readPos(); applyPos();
    bindDrag();
  }

  // ---------- ลากวาง: ขยับเกิน 5px = ลาก (ไม่วาร์ป) · ไม่ถึง = กด ----------
  function bindDrag() {
    var sx, sy, ox, oy, moved = false, pid = null, hold = null, held = false;
    btn.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      pid = e.pointerId; moved = false; sx = e.clientX; sy = e.clientY; ox = cx - S / 2; oy = cy - S / 2;
      try { btn.setPointerCapture(pid); } catch (err) {}
      held = false; clearTimeout(hold);
      hold = setTimeout(function () { held = true; openGame(); }, 700);
    });
    btn.addEventListener("pointermove", function (e) {
      if (pid !== e.pointerId) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!moved) { moved = true; clearTimeout(hold); btn.classList.add("drag"); }
      var r = room();
      place(Math.min(MARGIN + r.w, Math.max(MARGIN, ox + dx)), Math.min(MARGIN + TOP + r.h, Math.max(MARGIN + TOP, oy + dy)));
    });
    function end(e) {
      if (pid !== e.pointerId) return;
      pid = null;
      try { btn.releasePointerCapture(e.pointerId); } catch (err) {}
      clearTimeout(hold);
      if (held) { held = false; return; }
      if (moved) {
        btn.classList.remove("drag");
        var r = room();
        pos = { x: r.w ? (cx - S / 2 - MARGIN) / r.w : 0, y: r.h ? (cy - S / 2 - MARGIN - TOP) / r.h : 1 };
        savePos();
      } else if (e.type === "pointerup") warp();
    }
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
    btn.addEventListener("contextmenu", function (e) { e.preventDefault(); }); // มือถือ: กดค้างไม่ขึ้นเมนูของเบราว์เซอร์
    btn.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); warp(); } });
  }

  // ---------- มินิเกม "หลุมดำกินดาว": บังคับหลุมดำด้วยเมาส์ กินของที่เล็กกว่าเพื่อโต หลบของที่ใหญ่กว่า · รอบละ 60 วินาที ----------
  var gameOn = false;
  function openGame() {
    if (gameOn || going) return;
    gameOn = true;
    var g = document.createElement("div");
    g.className = "game";
    g.innerHTML = '<canvas></canvas><div class="hud"><span>เวลา <b class="t">60</b></span><span>กินแล้ว <b class="n">0</b></span><span>ระดับ <b class="lv">1</b></span></div><button class="x" type="button" aria-label="ปิดเกม">×</button>';
    root.appendChild(g);
    var cv = g.querySelector("canvas"), ctx = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    var sucked = [], player = null, W, H, img = new Image(), raf = 0, last = 0, timeLeft, eaten, level, objs, spawnT, mx, my, over, spin = 0;
    img.src = "data:image/webp;base64," + DISK;
    // ฉากและดาวเคราะห์ภาพสมจริง (สร้างด้วย AI) โหลดจาก system เฉพาะตอนเปิดเกม · ยังไม่โหลดเสร็จ = วาดแบบเรียบง่ายแทน
    var ART = "https://system.banpadengschool.ac.th/img/warp-game/", SPR = {};
    ["bg", "earth", "jupiter", "ice", "lava", "moon", "saturn", "rock"].forEach(function (k) { var im = new Image(); im.src = ART + k + ".webp"; SPR[k] = im; });
    var KINDS = ["star", "star", "star", "earth", "jupiter", "ice", "lava", "moon", "saturn", "rock", "rock"];
    function ready(im) { return im && im.complete && im.naturalWidth > 0; }
    var oldOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size();
    var HUES = [[255, 214, 120], [180, 210, 255], [255, 150, 90], [140, 230, 200], [230, 160, 255], [255, 120, 140]];
    function reset() {
      timeLeft = 60; eaten = 0; level = 1; over = false; spawnT = 0;
      mx = W / 2; my = H / 2;
      player = { x: W / 2, y: H / 2, r: 16 };
      objs = []; sucked = [];
      for (var i = 0; i < 14; i++) spawn(true);
      hud();
      var p = g.querySelector(".panel"); if (p) p.remove();
      cv.style.cursor = "";
      last = performance.now();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }
    function spawn(inside) {
      var r = player.r * (Math.random() < 0.8 ? 0.25 + Math.random() * 0.6 : 1.1 + Math.random() * 1.1);
      var x, y, side = Math.floor(Math.random() * 4);
      if (inside) {
        do { x = Math.random() * W; y = Math.random() * H; } while (Math.hypot(x - player.x, y - player.y) < 160);
      } else {
        x = side === 0 ? -r : side === 1 ? W + r : Math.random() * W;
        y = side === 2 ? -r : side === 3 ? H + r : Math.random() * H;
      }
      var tx = W * (0.2 + Math.random() * 0.6), ty = H * (0.2 + Math.random() * 0.6), a = Math.atan2(ty - y, tx - x), sp = 25 + Math.random() * 70;
      var c = HUES[Math.floor(Math.random() * HUES.length)];
      var kind = KINDS[Math.floor(Math.random() * KINDS.length)];
      objs.push({ x: x, y: y, r: r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: c, kind: kind, star: kind === "star", ring: kind === "saturn", ph: Math.random() * 6, rot: Math.random() * 6, vr: 0 });
    }
    function hud() {
      g.querySelector(".t").textContent = Math.ceil(timeLeft);
      g.querySelector(".n").textContent = eaten;
      g.querySelector(".lv").textContent = level;
    }
    function end(win) {
      over = true;
      var p = document.createElement("div");
      p.className = "panel";
      p.innerHTML = "<h2>" + (win ? "หมดเวลา!" : "ถูกกินซะแล้ว!") + "</h2><p>กินไป " + eaten + " ดวง · ถึงระดับ " + level + "</p><button type='button' class='again'>เล่นอีกครั้ง</button><button type='button' class='ghost close'>ปิด</button>";
      g.appendChild(p);
      p.querySelector(".again").onclick = reset;
      p.querySelector(".close").onclick = close;
      cv.style.cursor = "default";
    }
    function close() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      removeEventListener("keydown", key, true);
      document.documentElement.style.overflow = oldOverflow;
      g.remove();
      gameOn = false;
    }
    function key(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
    addEventListener("resize", size);
    addEventListener("keydown", key, true);
    g.querySelector(".x").onclick = close;
    cv.addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; });
    cv.addEventListener("pointerdown", function (e) { mx = e.clientX; my = e.clientY; }); // มือถือ: แตะตรงไหน หลุมดำไปตรงนั้น
    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!over) step(dt);
      draw(dt);
      raf = requestAnimationFrame(loop);
    }
    function step(dt) {
      timeLeft -= dt;
      if (timeLeft <= 0) { timeLeft = 0; hud(); end(true); return; }
      var k = 1 - Math.pow(0.0009, dt);
      player.x += (mx - player.x) * k; player.y += (my - player.y) * k;
      spawnT -= dt;
      if (spawnT <= 0 && objs.length < 42) { spawn(false); spawnT = 0.3; }
      for (var i = objs.length - 1; i >= 0; i--) {
        var o = objs[i], dx = player.x - o.x, dy = player.y - o.y, d = Math.hypot(dx, dy) || 1;
        // ของที่เล็กกว่าถูกแรงโน้มถ่วงดึงเข้าหา
        if (o.r < player.r * 0.92 && d < player.r * 5) { var f = 260 * player.r / (d + 20); o.vx += dx / d * f * dt; o.vy += dy / d * f * dt; }
        o.x += o.vx * dt; o.y += o.vy * dt;
        if (o.r < player.r * 0.92 && d < player.r - o.r * 0.3) {
          player.r = Math.sqrt(player.r * player.r + o.r * o.r * 0.45);
          eaten++; o.t = 0; sucked.push(objs.splice(i, 1)[0]); continue;
        }
        if (o.r > player.r * 1.05 && d < o.r + player.r * 0.55) { hud(); end(false); return; }
        if (o.x < -o.r * 3 - 60 || o.x > W + o.r * 3 + 60 || o.y < -o.r * 3 - 60 || o.y > H + o.r * 3 + 60) objs.splice(i, 1);
      }
      // โตจนคับจอ = ซูมออก ขึ้นระดับใหม่
      if (player.r > Math.min(W, H) * 0.09) {
        var s = 0.55;
        objs.forEach(function (o) { o.r *= s; o.x = player.x + (o.x - player.x) * s; o.y = player.y + (o.y - player.y) * s; });
        player.r *= s; level++;
      }
      hud();
    }
    // วาดดาว/ดาวเคราะห์หนึ่งดวงที่รัศมี r (ภาพจริงถ้าโหลดแล้ว)
    // แสงเรืองแบบบวกค่า (additive) รอบจุด x,y
    function glow(x, y, r0, r1, rgb, a) {
      var gr = ctx.createRadialGradient(x, y, r0, x, y, r1);
      gr.addColorStop(0, "rgba(" + rgb + "," + a + ")"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r1, 0, 7); ctx.fill();
    }
    // วาดดาว/ดาวเคราะห์หนึ่งดวงที่รัศมี r (ภาพจริงถ้าโหลดแล้ว) · แสงหลักมาจากซ้ายบนตามภาพ ไม่หมุนดาวเคราะห์ให้แสงไม่เพี้ยน
    function body(o, r) {
      var c = o.c, im = SPR[o.kind], op = ctx.globalCompositeOperation;
      if (o.star) {
        ctx.globalCompositeOperation = "lighter";
        glow(o.x, o.y, 0, r * 3.2, c, 0.18);
        glow(o.x, o.y, r * 0.2, r * 1.5, c, 0.75);
        glow(o.x, o.y, 0, r * 0.55, "255,255,255", 1);
        // แฉกแสง (diffraction spikes) จางที่ปลาย
        ctx.save(); ctx.translate(o.x, o.y);
        for (var s = 0; s < 4; s++) {
          ctx.rotate(Math.PI / 2);
          var lg = ctx.createLinearGradient(0, 0, r * 3.4, 0);
          lg.addColorStop(0, "rgba(255,255,255,.55)"); lg.addColorStop(1, "rgba(" + c + ",0)");
          ctx.fillStyle = lg; ctx.fillRect(0, -0.6, r * 3.4, 1.2);
        }
        ctx.restore();
        ctx.globalCompositeOperation = op;
        return;
      }
      if (ready(im)) {
        var k = o.kind === "saturn" ? 3.3 : o.kind === "rock" ? 1.15 : 1;
        if (o.kind === "lava") { ctx.globalCompositeOperation = "lighter"; glow(o.x, o.y, r * 0.8, r * 1.5, "255,90,20", 0.35); ctx.globalCompositeOperation = op; }
        ctx.drawImage(im, o.x - r * k, o.y - r * k, r * k * 2, r * k * 2);
        // ชั้นบรรยากาศเรืองบาง ๆ ฝั่งรับแสง
        if (o.kind === "earth" || o.kind === "ice") { ctx.globalCompositeOperation = "lighter"; glow(o.x - r * 0.15, o.y - r * 0.15, r * 0.92, r * 1.12, "110,170,255", 0.35); ctx.globalCompositeOperation = op; }
      } else {
        var pg = ctx.createRadialGradient(o.x - r * 0.4, o.y - r * 0.4, r * 0.1, o.x, o.y, r);
        pg.addColorStop(0, "rgb(" + c + ")"); pg.addColorStop(1, "rgb(" + c.map(function (v) { return v * 0.3 | 0; }) + ")");
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 7); ctx.fill();
      }
      // แสงสะท้อนจากจานก๊าซของหลุมดำ: ด้านที่หันเข้าหาหลุมดำสว่างอมฟ้าเมื่ออยู่ใกล้
      if (player) {
        var dx = player.x - o.x, dy = player.y - o.y, d = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - d / (player.r * 9));
        if (near > 0.02) {
          ctx.save(); ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 7); ctx.clip(); ctx.globalCompositeOperation = "lighter";
          glow(o.x + dx / d * r, o.y + dy / d * r, 0, r * 1.3, "120,170,255", 0.55 * near);
          ctx.restore();
        }
      }
    }
    function draw(dt) {
      ctx.clearRect(0, 0, W, H);
      spin += dt * 0.9;
      // ฉากหลังอวกาศ (ขยับตามหลุมดำเล็กน้อยให้มีมิติ)
      if (ready(SPR.bg)) {
        var bw = SPR.bg.naturalWidth, bh = SPR.bg.naturalHeight, sc = Math.max(W / bw, H / bh) * 1.08;
        ctx.globalAlpha = 0.9;
        ctx.drawImage(SPR.bg, (W - bw * sc) / 2 - (player ? (player.x - W / 2) * 0.04 : 0), (H - bh * sc) / 2 - (player ? (player.y - H / 2) * 0.04 : 0), bw * sc, bh * sc);
        ctx.globalAlpha = 1;
      }
      if (!player) return;
      // ของที่ถูกกิน: หมุนวนหดเข้าใจกลางหลุมดำ
      for (var j = sucked.length - 1; j >= 0; j--) {
        var q = sucked[j]; q.t += dt / 0.4;
        if (q.t >= 1) { sucked.splice(j, 1); continue; }
        var ang = Math.atan2(q.y - player.y, q.x - player.x) + dt * 9, dd = Math.hypot(q.x - player.x, q.y - player.y) * (1 - dt * 6);
        q.x = player.x + Math.cos(ang) * dd; q.y = player.y + Math.sin(ang) * dd; q.rot += dt * 10;
        ctx.globalAlpha = 1 - q.t; body(q, q.r * (1 - q.t * 0.8)); ctx.globalAlpha = 1;
      }
      objs.forEach(function (o) {
        o.ph += dt * 3; o.rot += o.vr * dt;
        // กินไม่ได้ (ใหญ่กว่า) = เรืองแสงสีแดงกระพริบรอบดวง
        if (o.r > player.r * 1.05) {
          var pulse = 0.5 + 0.5 * Math.sin(o.ph * 1.7), op = ctx.globalCompositeOperation;
          ctx.globalCompositeOperation = "lighter";
          glow(o.x, o.y, o.r * (o.star ? 0.4 : 0.85), o.r * (o.star ? 2.6 : 1.9), "255,40,30", 0.25 + 0.45 * pulse);
          ctx.globalCompositeOperation = op;
        }
        body(o, o.r);
      });
      // หลุมดำของผู้เล่น: แสงเรืองของจานก๊าซ + ภาพจานหมุน + ขอบฟ้าเหตุการณ์ดำสนิท (ไม่มีเส้นขอบ)
      var R = player.r * 4, op2 = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = "lighter";
      glow(player.x, player.y, player.r, R * 0.75, "70,120,255", 0.22);
      ctx.globalCompositeOperation = op2;
      ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(spin);
      if (img.complete) ctx.drawImage(img, -R / 2, -R / 2, R, R);
      ctx.restore();
      var hz = ctx.createRadialGradient(player.x, player.y, player.r * 0.6, player.x, player.y, player.r * 0.95);
      hz.addColorStop(0, "#000"); hz.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hz; ctx.beginPath(); ctx.arc(player.x, player.y, player.r * 0.95, 0, 7); ctx.fill();
      // ขอบจอมืดลงเล็กน้อย (vignette)
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.55)");
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }
    // กดค้างแล้วเข้าเกมทันที (ไม่มีการ์ดแนะนำ)
    reset();
  }

  // ปุ่มกลับ portal แบบเรียบ (ตอนปิด effect): ไอคอนบ้าน มุมซ้ายล่างตายตัว กดแล้วไปทันที
  var home = null, homeA = null;
  var HOME_CSS = ":host{all:initial}"
    + "a{position:fixed;left:" + MARGIN + "px;bottom:" + MARGIN + "px;z-index:2147483000;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;"
    + "background:#fff;color:#3b4fd8;box-shadow:0 4px 14px rgba(20,30,80,.18),0 0 0 1px rgba(20,30,80,.06);text-decoration:none;outline:none}"
    + "a:hover{background:#f3f5ff}a:focus-visible{box-shadow:0 0 0 3px #fff,0 0 0 6px #5b8fe0}"
    + "svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"
    + ".tip{position:absolute;left:62px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:6px 10px;border-radius:8px;background:#121629;color:#fff;"
    + "font:600 13px/1.2 Sarabun,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .15s}a:hover .tip,a:focus-visible .tip{opacity:1}"
    + "@media (hover:none){.tip{display:none}}@media print{a{display:none}}";
  function buildHome() {
    if (home) return;
    home = document.createElement("div");
    home.setAttribute("data-portal-home", "");
    var r = home.attachShadow({ mode: "closed" });
    try { var sh = new CSSStyleSheet(); sh.replaceSync(HOME_CSS); r.adoptedStyleSheets = [sh]; }
    catch (e) { var st = document.createElement("style"); st.textContent = HOME_CSS; r.appendChild(st); }
    var a = document.createElement("a");
    homeA = a;
    a.href = PORTAL;
    a.setAttribute("aria-label", "กลับสู่ portal");
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"/></svg><span class="tip">กลับสู่ portal</span>';
    r.appendChild(a);
    document.documentElement.appendChild(home);
  }
  // โหมด effect ของบัญชี: เปิด = แสดงหลุมดำ · ปิด/ไม่มีคุกกี้ = ปุ่มไอคอนบ้าน
  function fxOn() { return /(?:^|; )bpd_fx=1(?:;|$)/.test(document.cookie); }
  function sync() {
    metrics();
    var fx = fxOn(), plain = !fx;
    if (fx) { build(); host.style.display = ""; applyPos(); }
    else if (built) host.style.display = "none";
    if (plain) { buildHome(); home.style.display = ""; homeA.style.bottom = (MARGIN + RES) + "px"; }
    else if (home) home.style.display = "none";
  }
  var going = false;
  // แยกองค์ประกอบบนจอ แล้วแตกแต่ละชิ้นเป็นเศษเล็ก ๆ (สำเนาที่ตัดด้วย clip-path) ยืดเป็นเส้น (spaghettification) หมุนวนเข้าหลุมดำ
  // เศษที่ใกล้ถูกดูดก่อน · ชิ้นใหญ่แตกละเอียดกว่า (คำสั่งผู้ใช้ 20 ธ.ค. 2569)
  var SEL = "img,svg,video,canvas,button,input,select,textarea,h1,h2,h3,h4,h5,h6,p,li,td,th,label,a,[class*=card],[class*=btn],[class*=chip],[class*=badge],[class*=icon]";
  var shards = [], hidden = [];
  function shatter(T) {
    var vw = innerWidth, vh = innerHeight, all = document.body.querySelectorAll(SEL), picked = [], anims = [];
    for (var i = 0; i < all.length && i < 2000 && picked.length < (desk.matches ? 90 : 40); i++) {
      var el = all[i], r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.right < 0 || r.top > vh || r.left > vw) continue;
      if (r.width * r.height > vw * vh * 0.25) continue;
      var disp = getComputedStyle(el).display;
      if (disp === "inline" || disp === "contents" || disp === "none") continue;
      if (picked.some(function (p) { return p.el.contains(el); })) continue;
      picked.push({ el: el, r: r });
    }
    var far = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) || 1, dir = cx < vw / 2 ? -1 : 1;
    // จำนวนเศษทั้งหมด: มือถือจำกัดน้อยกว่า (หนักเครื่อง)
    var budget = desk.matches ? 900 : 360, TILE = desk.matches ? 26 : 30, MAXG = desk.matches ? 8 : 6;
    function fly(node, x0, y0, w, h, ox, oy, jit) {
      // x0,y0 = มุมซ้ายบนของเศษบนจอ · ox,oy = ตำแหน่งเศษในชิ้นเดิม (ใช้กับ transform-origin)
      var ex = x0 + w / 2, ey = y0 + h / 2, vx = ex - cx, vy = ey - cy, d = Math.hypot(vx, vy), kf = [];
      var spin = (Math.random() * 2 - 1) * 240, kx = (Math.random() * 2 - 1) * jit, ky = (Math.random() * 2 - 1) * jit;
      for (var k = 0; k <= 8; k++) {
        var f = k / 8, rad = 1 - Math.pow(f, 1.6), th = dir * f * f * 2.6, c = Math.cos(th), s = Math.sin(th);
        // ช่วงต้น: เศษกระเด็นแยกออกจากกันเล็กน้อยก่อนถูกดูด
        var burst = Math.sin(Math.min(1, f * 2.2) * Math.PI) * (1 - f);
        var px = cx + (vx * c - vy * s) * rad + kx * burst, py = cy + (vx * s + vy * c) * rad + ky * burst, phi = Math.atan2(py - cy, px - cx) * 180 / Math.PI;
        var sc = Math.max(0.02, 1 - Math.pow(f, 1.3)), st = 1 + 2.4 * f * f;
        kf.push({
          transform: "translate(" + (px - ex).toFixed(1) + "px," + (py - ey).toFixed(1) + "px) rotate(" + phi.toFixed(1) + "deg) scale(" + (sc * st).toFixed(3) + "," + (sc / st).toFixed(3) + ") rotate(" + (-phi + dir * f * 120 + spin * f).toFixed(1) + "deg)",
          opacity: f < 0.75 ? 1 : (1 - f) * 4,
          filter: "brightness(" + (1 + f * 0.8).toFixed(2) + ")"
        });
      }
      if (ox != null) node.style.transformOrigin = (ox + w / 2).toFixed(1) + "px " + (oy + h / 2).toFixed(1) + "px";
      var delay = Math.min(1, d / far) * T * 0.4 + Math.random() * T * 0.06;
      try { anims.push(node.animate(kf, { duration: Math.max(80, T - delay), delay: delay, easing: "cubic-bezier(.45,0,.85,.35)", fill: "forwards" })); } catch (e) {}
    }
    picked.forEach(function (p, idx) {
      var r = p.r, el = p.el, tag = el.tagName;
      var cols = Math.max(1, Math.min(MAXG, Math.round(r.width / TILE))), rows = Math.max(1, Math.min(MAXG, Math.round(r.height / TILE)));
      // ยังเหลือชิ้นให้แตกต่อ: แบ่งงบที่เหลือให้ชิ้นที่ยังไม่ทำ
      var left = picked.length - idx, share = Math.max(1, Math.floor(budget / left));
      while (cols * rows > share && (cols > 1 || rows > 1)) { if (cols >= rows) cols--; else rows--; }
      // canvas/video สำเนาไม่มีภาพ · ชิ้นเล็กมาก = ดูดทั้งชิ้นแบบเดิม
      if (cols * rows < 2 || tag === "CANVAS" || tag === "VIDEO" || !el.parentNode) { fly(el, r.left, r.top, r.width, r.height, null, null, 0); return; }
      budget -= cols * rows;
      var cw = r.width / cols, ch = r.height / rows, made = 0;
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var c;
        try { c = el.cloneNode(true); } catch (e) { continue; }
        if (c.removeAttribute) { c.removeAttribute("id"); c.setAttribute("aria-hidden", "true"); }
        if (c.querySelectorAll) c.querySelectorAll("[id]").forEach(function (n) { n.removeAttribute("id"); });
        var cs = c.style;
        cs.position = "absolute"; cs.left = "0px"; cs.top = "0px"; cs.margin = "0"; cs.boxSizing = "border-box";
        cs.width = r.width + "px"; cs.height = r.height + "px"; cs.pointerEvents = "none"; cs.transition = "none"; cs.animation = "none";
        // ขอบเศษซ้อนกัน 0.5px กันเส้นรอยต่อ
        var t = y * ch - 0.5, l = x * cw - 0.5, bt = r.height - (y + 1) * ch - 0.5, rt = r.width - (x + 1) * cw - 0.5;
        cs.clipPath = cs.webkitClipPath = "inset(" + Math.max(0, t).toFixed(1) + "px " + Math.max(0, rt).toFixed(1) + "px " + Math.max(0, bt).toFixed(1) + "px " + Math.max(0, l).toFixed(1) + "px)";
        el.parentNode.insertBefore(c, el);
        shards.push(c);
        // วางให้ตรงตำแหน่งเดิมบนจอ ไม่ว่ากล่องอ้างอิงตำแหน่งจะเป็นอะไร
        var m = c.getBoundingClientRect();
        cs.left = (r.left - m.left).toFixed(1) + "px"; cs.top = (r.top - m.top).toFixed(1) + "px";
        fly(c, r.left + x * cw, r.top + y * ch, cw, ch, x * cw, y * ch, Math.min(26, 6 + Math.max(cw, ch) * 0.6));
        made++;
      }
      if (made) { hidden.push([el, el.style.visibility]); el.style.visibility = "hidden"; }
      else fly(el, r.left, r.top, r.width, r.height, null, null, 0);
    });
    return anims;
  }
  // เลนส์ความโน้มถ่วง: บิดภาพรอบหลุมดำ (ดึงเข้า + หมุนวน) ด้วย SVG displacement map ที่วาดจาก canvas
  function lens() {
    try {
      var N = 128, cv = document.createElement("canvas"); cv.width = cv.height = N;
      var g = cv.getContext("2d"), im = g.createImageData(N, N), D = im.data;
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        var u = (x - N / 2 + 0.5) / (N / 2), v = (y - N / 2 + 0.5) / (N / 2), r = Math.hypot(u, v), o = (y * N + x) * 4, dx = 0, dy = 0;
        if (r < 1 && r > 0) { var m = Math.pow(1 - r, 1.6) * 0.9; dx = (u / r) * m - (v / r) * m * 0.9; dy = (v / r) * m + (u / r) * m * 0.9; }
        D[o] = 128 + Math.max(-127, Math.min(127, dx * 127)); D[o + 1] = 128 + Math.max(-127, Math.min(127, dy * 127)); D[o + 2] = 128; D[o + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      var br = document.body.getBoundingClientRect(), size = Math.max(320, Math.min(innerWidth, innerHeight) * 0.9);
      var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
      svg.style.position = "absolute";
      svg.innerHTML = '<filter id="bpdWarpLens" filterUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000" color-interpolation-filters="sRGB">' +
        '<feFlood flood-color="rgb(128,128,128)" result="n"/>' +
        '<feImage href="' + cv.toDataURL() + '" x="' + (cx - br.left - size / 2) + '" y="' + (cy - br.top - size / 2) + '" width="' + size + '" height="' + size + '" preserveAspectRatio="none" result="m"/>' +
        '<feComposite in="m" in2="n" operator="over" result="map"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>';
      document.documentElement.appendChild(svg);
      return svg.querySelector("feDisplacementMap");
    } catch (e) { return null; }
  }
  function warp() {
    if (going) return;
    going = true;
    if (reduce.matches) { location.href = PORTAL; return; }
    var T = 700;
    document.documentElement.style.overflow = "hidden";
    var w = document.createElement("div");
    w.className = "warp";
    w.innerHTML = '<div class="swirl"></div>';
    w.firstChild.style.left = cx + "px";
    w.firstChild.style.top = cy + "px";
    root.appendChild(w);
    shatter(T);
    var dm = desk.matches ? lens() : null, t0 = performance.now();
    document.body.style.transformOrigin = cx + "px " + (window.scrollY + cy) + "px";
    (function frame(now) {
      if (!going) return;
      var f = Math.min(1, (now - t0) / T), e = f * f;
      // พื้นหลังของหน้า: ถูกบิดรอบหลุมดำ แล้วหดหมุนตามไปช่วงท้าย
      if (dm) dm.setAttribute("scale", (e * Math.min(innerWidth, innerHeight) * 0.55).toFixed(1));
      document.body.style.filter = (dm ? "url(#bpdWarpLens) " : "") + "brightness(" + (1 - 0.45 * f).toFixed(2) + ")";
      document.body.style.transform = "scale(" + (1 - 0.9 * e * e).toFixed(3) + ") rotate(" + (-30 * e).toFixed(1) + "deg)";
      if (f < 1) requestAnimationFrame(frame);
    })(t0);
    setTimeout(function () { location.href = PORTAL; }, T);
  }
  // กลับมาด้วยปุ่ม Back (bfcache) = คืนหน้าเดิม
  addEventListener("pageshow", function (e) {
    if (!e.persisted || !going) return;
    going = false;
    document.body.style.transform = document.body.style.filter = document.body.style.transition = "";
    document.body.style.transformOrigin = "";
    try { document.getAnimations().forEach(function (a) { if (a.effect && a.effect.target && a.effect.target.nodeType === 1 && a.effect.getKeyframes().length === 9) a.cancel(); }); } catch (err) {}
    shards.forEach(function (c) { if (c.parentNode) c.parentNode.removeChild(c); }); shards = [];
    hidden.forEach(function (h) { h[0].style.visibility = h[1]; }); hidden = [];
    var lf = document.getElementById("bpdWarpLens");
    if (lf && lf.ownerSVGElement) lf.ownerSVGElement.remove();
    document.documentElement.style.overflow = "";
    var w = root && root.querySelector(".warp");
    if (w) w.remove();
  });
  function start() {
    sync(); try { desk.addEventListener("change", sync); } catch (e) { desk.addListener(sync); }
    addEventListener("resize", sync); // หมุนจอ/เปลี่ยนขนาด: คำนวณขนาดและพื้นที่กันใหม่
    // เปลี่ยนโหมด effect ในหน้านี้ หรือกลับมาที่แท็บหลังเปลี่ยนจากที่อื่น → แสดง/ซ่อนทันที
    addEventListener("bpd-effects", sync);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) sync(); });
    // เปลี่ยนจากแท็บ/หน้าต่างอื่นที่เปิดอยู่พร้อมกัน → ตรวจคุกกี้ทุก 1.5 วินาที เปลี่ยนแล้วสลับทันทีไม่ต้องรีเฟรช
    var last = fxOn();
    setInterval(function () { var now = fxOn(); if (now !== last) { last = now; sync(); } }, 1500);
    addEventListener("focus", sync);
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
