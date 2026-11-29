// หน้าเอกสาร/ไฟล์ที่เปิดทับแอพ (แบบพิมพ์, บันทึกข้อความ, ใบสำคัญจ่าย, เอกสารพัสดุ, หน้าดูไฟล์แนบ)
// บนจอสัมผัส: ปุ่ม "‹ กลับ" มุมบนซ้าย + ปัดจากขอบซ้ายไปทางขวาเพื่อกลับหน้าเดิม · ซ่อนตอนพิมพ์/บันทึก PDF
(() => {
  if (window.__docBack) return;
  window.__docBack = true;
  const touch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (!touch) return;
  const EDGE = 40, TRIGGER = 90;

  function goBack() {
    if (history.length > 1) { history.back(); setTimeout(leave, 700); return; }
    leave();
  }
  // หน้าต่างที่เปิดจากแอพปิดตัวเองได้ · ปิดไม่ได้ (เช่นเปิดในหน้าต่างเดียวกันของแอพ) ให้กลับหน้าหลัก
  function leave() {
    try { window.close(); } catch {}
    setTimeout(() => { if (!window.closed) location.href = "/dashboard.html"; }, 250);
  }
  window.docBack = goBack;

  function mount() {
    if (document.querySelector(".dbk")) return;
    const style = document.createElement("style");
    style.textContent = `.dbk{position:fixed;left:calc(env(safe-area-inset-left) + 10px);top:calc(env(safe-area-inset-top) + 10px);z-index:2147483000;display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:6px 14px 6px 10px;border:1px solid rgba(255,255,255,.8);border-radius:999px;background:rgba(255,255,255,.82);color:#3730a3;font:600 15px/1 'Sarabun',system-ui,sans-serif;box-shadow:0 6px 18px rgba(30,27,75,.18);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);cursor:pointer}
.dbk svg{width:18px;height:18px}.dbk:focus-visible{outline:3px solid #818cf8;outline-offset:2px}
.dbk-pull{position:fixed;left:0;top:50%;z-index:2147483000;display:grid;place-items:center;width:44px;height:44px;margin-top:-22px;border-radius:50%;background:#fff;color:#4f46e5;box-shadow:0 6px 18px rgba(30,27,75,.22);transform:translateX(-60px);opacity:0;pointer-events:none}
.dbk-pull svg{width:22px;height:22px}.dbk-pull.ready{background:#4f46e5;color:#fff}.dbk-pull.back{transition:transform .2s ease,opacity .2s ease}
@media print{.dbk,.dbk-pull{display:none!important}}`;
    document.head.appendChild(style);
    const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dbk";
    btn.setAttribute("aria-label", "กลับหน้าเดิม");
    btn.innerHTML = `${arrow}กลับ`;
    btn.addEventListener("click", goBack);
    const pull = document.createElement("div");
    pull.className = "dbk-pull";
    pull.setAttribute("aria-hidden", "true");
    pull.innerHTML = arrow;
    document.body.append(btn, pull);
    document.documentElement.classList.add("has-dbk");

    // ปัดจากขอบซ้ายไปขวา
    let sx = 0, sy = 0, dx = 0, track = false;
    document.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      track = e.touches.length === 1 && t.clientX <= EDGE;
      if (!track) return;
      sx = t.clientX; sy = t.clientY; dx = 0;
      pull.classList.remove("back", "ready");
    }, { passive: true });
    document.addEventListener("touchmove", (e) => {
      if (!track) return;
      const t = e.touches[0];
      dx = t.clientX - sx;
      if (Math.abs(t.clientY - sy) > Math.max(30, dx)) { track = false; reset(); return; }
      const x = Math.min(Math.max(dx, 0), TRIGGER + 30);
      pull.style.transform = `translateX(${x - 50}px)`;
      pull.style.opacity = String(Math.min(1, x / 50));
      pull.classList.toggle("ready", dx >= TRIGGER);
    }, { passive: true });
    document.addEventListener("touchend", () => {
      if (!track) return;
      track = false;
      if (dx >= TRIGGER) goBack();
      reset();
    });
    document.addEventListener("touchcancel", () => { track = false; reset(); });
    function reset() {
      pull.classList.add("back");
      pull.classList.remove("ready");
      pull.style.transform = "translateX(-60px)";
      pull.style.opacity = "0";
    }
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
