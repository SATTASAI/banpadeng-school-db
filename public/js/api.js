// เวลาไทยทั้งระบบ: แสดงวันเวลาเป็นเขตเวลา Asia/Bangkok เสมอ แม้เครื่องผู้ใช้ตั้งเขตเวลาอื่น
// (ถ้าโค้ดระบุ timeZone เองจะใช้ค่าที่ระบุ)
(() => {
  const TZ = "Asia/Bangkok";
  if (window.__bpdThaiTime) return; window.__bpdThaiTime = true;
  const withTz = (o) => (o && o.timeZone ? o : { ...(o || {}), timeZone: TZ });
  for (const name of ["toLocaleString", "toLocaleDateString", "toLocaleTimeString"]) {
    const orig = Date.prototype[name];
    Date.prototype[name] = function (locales, options) { return orig.call(this, locales, withTz(options)); };
  }
  const Orig = Intl.DateTimeFormat;
  function ThaiDateTimeFormat(locales, options) { return new Orig(locales, withTz(options)); }
  ThaiDateTimeFormat.prototype = Orig.prototype;
  ThaiDateTimeFormat.supportedLocalesOf = Orig.supportedLocalesOf.bind(Orig);
  Intl.DateTimeFormat = ThaiDateTimeFormat;
})();

// ทำให้หน้าที่เปิดอยู่ภายในพื้นที่ทำงานซ้อนใช้ layout แบบกะทัดรัด
if (window.parent !== window) {
  document.documentElement.classList.add("embedded");

  // ลิงก์กลับแดชบอร์ดจากทุกระดับ iframe ต้องสั่งหน้าต่างบนสุดเสมอ
  // ป้องกัน dashboard.html ถูกโหลดซ้อนอยู่ภายในพื้นที่ทำงาน
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    let targetUrl;
    try {
      targetUrl = new URL(link.getAttribute("href"), window.location.href);
    } catch {
      return;
    }
    if (targetUrl.origin !== window.location.origin || targetUrl.pathname !== "/dashboard.html") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    try {
      if (typeof window.top.showOverview === "function") {
        window.top.showOverview();
      } else {
        window.top.location.href = "/dashboard.html";
      }
    } catch {
      window.location.href = "/dashboard.html";
    }
  }, true);
}

const DATABASE_QUOTA_KEY="school-database-quota";
function storedDatabaseQuota(){try{const q=JSON.parse(sessionStorage.getItem(DATABASE_QUOTA_KEY)||"null");if(q&&Date.parse(q.reset_at)>Date.now())return q;sessionStorage.removeItem(DATABASE_QUOTA_KEY);}catch{}return null;}
function setDatabaseQuota(data){try{if(data)sessionStorage.setItem(DATABASE_QUOTA_KEY,JSON.stringify(data));else sessionStorage.removeItem(DATABASE_QUOTA_KEY);}catch{}window.dispatchEvent(new CustomEvent("database-quota-changed",{detail:data}));}
// กันกดส่งซ้ำฝั่งเบราว์เซอร์: คำขอบันทึกที่เหมือนกันทุกประการขณะคำขอแรกยังไม่เสร็จ จะใช้ผลลัพธ์เดียวกัน
// (ไม่ยิงซ้ำไปเซิร์ฟเวอร์) และปิดปุ่มที่ถูกกดไว้จนกว่าจะบันทึกเสร็จ — เซิร์ฟเวอร์มีตัวกันซ้ำอีกชั้นหนึ่ง
const pendingWrites=new Map();
function apiRequest(path, options = {}) {
  const method=String(options.method||"GET").toUpperCase();
  if(["GET","HEAD","OPTIONS"].includes(method)||path.startsWith("/api/auth/"))return apiRequestNow(path,options);
  const body=options.body==null?"":typeof FormData!=="undefined"&&options.body instanceof FormData?null:typeof options.body==="string"?options.body:JSON.stringify(options.body);
  const key=body===null?null:`${method} ${path} ${body}`;
  if(key&&pendingWrites.has(key))return pendingWrites.get(key);
  const active=typeof document!=="undefined"?document.activeElement:null,button=active&&active.matches?.('button,input[type="submit"]')&&!active.disabled?active:null;
  if(button){button.disabled=true;button.setAttribute("aria-busy","true");}
  const promise=apiRequestNow(path,options).finally(()=>{if(key)pendingWrites.delete(key);if(button){button.disabled=false;button.removeAttribute("aria-busy");}});
  if(key)pendingWrites.set(key,promise);
  return promise;
}
// Bound requests and release stale loading flags after an installed app resumes.
const activeReads = new Set();
const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];
function resumedReadError() {
  return Object.assign(new Error("กำลังเชื่อมต่อใหม่"), {name:"AbortError", code:"APP_RESUMED"});
}
function requestTimedOut() {
  return Object.assign(new Error("โหลดข้อมูลนานเกินไป กรุณาลองใหม่"), {name:"TimeoutError", code:"REQUEST_TIMEOUT"});
}
async function boundedRequest(path, options, read) {
  const controller = new AbortController(), callerSignal = options.signal;
  const timeoutMs = options.timeoutMs ?? (read ? 15000 : 120000);
  let rejectCancellation;
  const cancellation = new Promise((_, reject) => { rejectCancellation = reject; });
  const cancel = reason => { rejectCancellation(reason); controller.abort(reason); };
  const callerAborted = () => cancel(callerSignal.reason || Object.assign(new Error("ยกเลิกคำขอ"), {name:"AbortError"}));
  const entry = {cancel, started:Date.now()};
  if (read) activeReads.add(entry);
  if (callerSignal) {
    if (callerSignal.aborted) callerAborted();
    else callerSignal.addEventListener("abort", callerAborted, {once:true});
  }
  const timer = setTimeout(() => cancel(requestTimedOut()), timeoutMs);
  try {
    const request = (async () => {
      if (controller.signal.aborted) throw controller.signal.reason;
      const res = await fetch(path, {...options, signal:controller.signal});
      let data = null;
      try { data = await res.json(); } catch (error) {
        if (controller.signal.aborted) throw controller.signal.reason;
      }
      return {res, data};
    })();
    return await Promise.race([request, cancellation]);
  } finally {
    clearTimeout(timer);
    callerSignal?.removeEventListener("abort", callerAborted);
    activeReads.delete(entry);
  }
}
(() => {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  let hiddenAt = document.hidden ? Date.now() : null, lastResume = 0;
  const resume = event => {
    if (document.hidden) return;
    const now = Date.now(), stale = hiddenAt !== null;
    if (!stale && !event?.persisted && !event?.force && ![...activeReads].some(r => now-r.started >= 15000)) return;
    if (lastResume && now-lastResume < 500 && !stale && !event?.force) return;
    hiddenAt = null; lastResume = now;
    for (const read of [...activeReads]) read.cancel(resumedReadError());
    setTimeout(() => window.dispatchEvent(new CustomEvent("school-app-resume")), 0);
  };
  document.addEventListener("visibilitychange", event => { if (document.hidden) hiddenAt=Date.now(); else resume(event); });
  window.addEventListener("pageshow", resume);
  window.addEventListener("focus", resume);
  window.addEventListener("online", () => resume({force:true}));
})();

async function apiRequestNow(path, options = {}) {
  const quota=storedDatabaseQuota();
  const retryAllowed=["/api/auth/login","/api/auth/me","/api/auth/logout"].includes(path);
  if(quota&&!retryAllowed){const error=new Error(quota.error);error.status=503;error.data=quota;throw error;}

  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = isFormData ? {} : { "Content-Type": "application/json" };
  const requestBody = options.body == null
    ? undefined
    : isFormData || typeof options.body === "string"
      ? options.body
      : JSON.stringify(options.body);
  const read = SAFE_METHODS.includes(String(options.method || "GET").toUpperCase());
  let result;
  for (let attempt = 0; ; attempt++) {
    try {
      result = await boundedRequest(path, {
        method: options.method || "GET",
        headers: {...headers, ...(options.headers || {})},
        body: requestBody,
        credentials: "same-origin",
        signal: options.signal,
        timeoutMs: options.timeoutMs,
        cache: "no-store",
      }, read);
      const transient = [502, 503, 504].includes(result.res.status)
        && result.data?.code !== "DATABASE_DAILY_QUOTA_EXCEEDED";
      if (read && attempt === 0 && transient && !options.signal?.aborted && !document.hidden) continue;
      break;
    } catch (error) {
      const transient = error.name === "TypeError" || error.code === "REQUEST_TIMEOUT";
      if (read && attempt === 0 && transient && !options.signal?.aborted && !document.hidden) continue;
      throw error;
    }
  }
  const {res, data} = result;

  if (!res.ok) {
    if(data?.code==="DATABASE_DAILY_QUOTA_EXCEEDED")setDatabaseQuota(data);
    const message = (data && data.error) || "เกิดข้อผิดพลาด กรุณาลองใหม่";
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  if(path==="/api/auth/login"||(path==="/api/auth/me"&&data?.user))setDatabaseQuota(null);
  if (!["GET","HEAD","OPTIONS"].includes(String(options.method || "GET").toUpperCase()) && !path.startsWith("/api/auth/")) {
    window.dispatchEvent(new CustomEvent("school-data-changed"));
    if (window.parent !== window) window.parent.postMessage({type:"school-data-changed"},window.location.origin);
    try { if (typeof BroadcastChannel !== "undefined") { const channel=new BroadcastChannel("school-data-changed");channel.postMessage({type:"school-data-changed"});channel.close(); } } catch {}
  }
  return data;
}

const ROLE_LABELS = {
  teacher: "ครู",
  executive: "ผู้บริหาร",
  staff: "เจ้าหน้าที่ธุรการ",
  education_staff: "บุคลากรทางการศึกษา",
  superadmin: "ผู้ดูแลระบบ",
  viewer: "ผู้ชมภายนอก (ดูอย่างเดียว)",
};

// Shared notification bar uses the same authenticated API as the current page.
(() => { const css=document.createElement('link');css.rel='stylesheet';css.href='/css/global-notifications.css';document.head.append(css);
 const script=document.createElement('script');script.src='/js/global-notifications.js';document.head.append(script); })();

// Feature-update pop-up, shown once per device after sign-in.
(() => {const script=document.createElement("script");script.src="/js/whats-new.js";document.head.append(script);})();

// Long how-to text collapses into (i) icons shown on hover/tap.
(() => {const script=document.createElement("script");script.src="/js/help-tips.js";document.head.append(script);})();

// Admin-only test cleanup controls across the workspace.
(() => {const css=document.createElement("link");css.rel="stylesheet";css.href="/css/admin-cleanup.css";document.head.append(css);const script=document.createElement("script");script.src="/js/admin-cleanup.js";document.head.append(script);})();

// Portrait phone layout shared by standalone pages and iframe modules.
(() => {const tj=document.createElement("script");tj.src="/js/theme.js";document.head.append(tj);})();
(() => {const pj=document.createElement("script");pj.src="/js/pending-dots.js";document.head.append(pj);})();
(() => {const css=document.createElement("link");css.rel="stylesheet";css.href="/css/mobile.css";document.head.append(css);const js=document.createElement("script");js.src="/js/mobile-fit.js";document.head.append(js);})();

// ปีงบประมาณเริ่มต้นของหน้าโครงการ/เบิกจ่าย/จัดซื้อ: ผูกกับปีการศึกษาปัจจุบัน
// (ปฏิทินงบประมาณขึ้นปีใหม่ 1 ต.ค. กลางภาคเรียนที่ 2 แต่โครงการของปีการศึกษายังต้องใช้ต่อจนจบปี)
function calendarFiscalYear(){const d=new Date(Date.now()+7*3600e3);return d.getUTCFullYear()+(d.getUTCMonth()>=9?544:543);}
let workingFiscalYearPromise=null;
function workingFiscalYear(){
  workingFiscalYearPromise=workingFiscalYearPromise||apiRequestNow("/api/projects/working-year").then(r=>Number(r?.fiscal_year)||calendarFiscalYear()).catch(()=>{workingFiscalYearPromise=null;return calendarFiscalYear();});
  return workingFiscalYearPromise;
}

// โหมดมุมมองบุคคลอื่น (ผู้ดูแลระบบใช้ทดสอบการมองเห็น): แถบแจ้งเตือนบนหน้าต่างหลัก
(() => {const script=document.createElement("script");script.src="/js/view-as.js";document.head.append(script);})();

// ชื่อคนในตารางอยู่บรรทัดเดียว (มือถือ: ตารางเลื่อนซ้ายขวาแทนการตัดชื่อเป็นหลายบรรทัด)
// หาข้อความในช่องตารางที่ขึ้นต้นด้วยคำนำหน้าชื่อ แล้วห่อด้วย span.nm (white-space: nowrap) — ใช้กับทุกหน้าโดยไม่ต้องแก้ทีละตาราง
(() => {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function" || typeof MutationObserver === "undefined") return;
  const PREFIX = /^\s*(นางสาว|นาง|นาย|เด็กชาย|เด็กหญิง|ด\.ช\.|ด\.ญ\.|ว่าที่|ดร\.|ผศ\.|รศ\.|ครู)/;
  const mark = (root) => {
    if (!root.querySelectorAll) return;
    const cells = root.matches?.("td") ? [root] : root.querySelectorAll("td");
    for (const td of cells) {
      const walker = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!PREFIX.test(n.nodeValue) || n.parentElement?.closest(".nm, button, select, textarea, input")) continue;
        const span = document.createElement("span");
        span.className = "nm";
        n.parentNode.insertBefore(span, n);
        span.appendChild(n);
        break;
      }
    }
  };
  const start = () => {
    mark(document.body);
    new MutationObserver((list) => { for (const m of list) for (const node of m.addedNodes) if (node.nodeType === 1) mark(node); else if (node.nodeType === 3 && node.parentElement?.closest("td")) mark(node.parentElement.closest("td")); })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();

// ตรวจสอบการเข้าใช้งาน: ส่งสัญญาณทุก 60 วินาทีเฉพาะตอนหน้าจอเปิดอยู่ (หน้าต่างบนสุดเท่านั้น ไม่นับซ้ำจาก iframe)
(() => {
  if (typeof window === "undefined" || typeof document === "undefined" || typeof location === "undefined" || typeof navigator === "undefined" || window.parent !== window) return;
  if (/^\/(index|login|register|forgot-password|reset-password|privacy|terms|pending)?(\.html)?$/.test(location.pathname)) return;
  const URL_PING = "/api/activity/ping";
  let timer = null, stopped = false;
  const ping = (end) => {
    if (stopped) return;
    const body = JSON.stringify({ end: !!end });
    if (end && navigator.sendBeacon) { navigator.sendBeacon(URL_PING, new Blob([body], { type: "application/json" })); return; }
    fetch(URL_PING, { method: "POST", headers: { "Content-Type": "application/json" }, body, credentials: "same-origin", keepalive: true, cache: "no-store" })
      .then((r) => { if (r.status === 401) { stopped = true; clearInterval(timer); timer = null; } }).catch(() => {});
  };
  const start = () => { if (timer || stopped) return; ping(false); timer = setInterval(() => ping(false), 60000); };
  const stop = () => { if (!timer) return; clearInterval(timer); timer = null; ping(true); };
  document.addEventListener("visibilitychange", () => (document.visibilityState === "visible" ? start() : stop()));
  window.addEventListener("pagehide", stop);
  if (document.visibilityState === "visible") start();
})();

// ดึงลงเพื่อรีเฟรชบนจอสัมผัส (ทุกหน้าที่โหลด api.js)
(() => {
  if (typeof document === "undefined" || typeof document.querySelector !== "function" || typeof document.createElement !== "function") return;
  // ดึงลงเพื่อรีเฟรช + ปัดจากขอบซ้ายเพื่อเปิดเมนู
  for (const src of ["/js/pull-refresh.js", "/js/drawer-swipe.js"]) {
    if (document.querySelector(`script[src="${src}"]`)) continue;
    const script = document.createElement("script");
    script.src = src;
    script.defer = true;
    (document.head || document.documentElement).appendChild(script);
  }
})();

// จอสัมผัส: ไฟล์แนบ (PDF/รูป) ที่เปิดแท็บใหม่ ให้เปิดผ่านหน้าดูไฟล์ที่มีปุ่มกลับและปัดจากซ้ายไปขวาเพื่อกลับ
// (หน้าเอกสารพิมพ์ที่ระบบสร้างเป็น HTML มีปุ่มกลับในตัวอยู่แล้ว จึงเปิดตรง)
(() => {
  if (window.__docLinks || typeof navigator === "undefined" || !("ontouchstart" in window || navigator.maxTouchPoints > 0)) return;
  window.__docLinks = true;
  const HTML_DOC = /\/(document|payment-document|memo)$|\/procurement\/cases\/\d+\/documents\/[^/]+$/;
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[target="_blank"][href]');
    if (!link || link.hasAttribute("download") || event.defaultPrevented) return;
    let url;
    try { url = new URL(link.getAttribute("href"), location.href); } catch { return; }
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/") || /sso/i.test(url.pathname) || HTML_DOC.test(url.pathname)) return;
    event.preventDefault();
    const name = (link.textContent || "").trim().slice(0, 120);
    const viewer = `/doc-view.html?src=${encodeURIComponent(url.pathname + url.search)}${name ? `&name=${encodeURIComponent(name)}` : ""}`;
    if (!window.open(viewer, "_blank")) location.href = viewer;
  }, true);
})();
