import { api, esc, SCALE } from "/survey/common.js";
import { RANK_GAP, rankStyle, splitRank } from "/survey/director.js";
import { FONT_GROUPS, hasBold } from "/survey/fonts.js";
const app = document.getElementById("app"), dlg = document.getElementById("dlg"), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const STATE = { draft: "ฉบับร่าง", open: "เปิดรับ", early: "รอเวลาเปิด", closed: "ปิดแล้ว" };
const TYPE = { rating: "ให้คะแนน 5 ระดับ", choice: "เลือก 1 คำตอบ", multi: "เลือกหลายคำตอบ", short: "ข้อความสั้น", long: "ข้อความยาว", section: "หัวข้อ/ด้าน" };
const CERT = { pending: "รออนุมัติ", issued: "ออกแล้ว", rejected: "ไม่อนุมัติ" }, MAIL = { none: "ไม่มีอีเมล", queued: "รอส่ง", sending: "กำลังส่ง", sent: "ส่งแล้ว", failed: "ส่งไม่สำเร็จ" };
let ME, F = null, dirty = false, sel = 0, bgUrl = null, ratio = 842 / 595;
function toast(t) { $("#toast")?.remove(); const d = document.createElement("div"); d.id = "toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3500); }
const guard = (fn) => async (...a) => { const b = a[0]?.currentTarget; if (b?.tagName === "BUTTON") b.disabled = true; try { return await fn(...a); } catch (x) { toast(x.message); } finally { if (b?.tagName === "BUTTON") b.disabled = false; } };
const nid = () => { let i; do i = "q" + Math.random().toString(36).slice(2, 8); while (F.questions.some((q) => q.id === i)); return i; };
function ask(html, onOk, ok = "ตกลง") {
  dlg.innerHTML = `${html}<div class="row" style="justify-content:flex-end;margin-top:14px"><button data-x>ปิด</button>${onOk ? `<button class="primary" data-ok>${ok}</button>` : ""}</div>`;
  $("[data-x]", dlg).onclick = () => dlg.close();
  if (onOk) $("[data-ok]", dlg).onclick = guard(async () => { await onOk(); dlg.close(); });
  dlg.showModal();
}

/* ---------- รายการ ---------- */
let showAll = false;
async function list() {
  F = null; dirty = false;
  const { forms } = await api("/api/survey/forms");
  const draw = () => {
    const rows = forms.filter((f) => showAll || f.mine);
    app.innerHTML = `<div class="row" style="margin-bottom:14px"><h1 class="grow" style="margin:0">แบบฟอร์ม</h1><button class="primary" id="new">สร้างแบบฟอร์ม</button></div>
      <div class="row" style="margin-bottom:12px"><button class="small" id="mine" aria-pressed="${!showAll}">${showAll ? "" : "✓ "}ของฉัน</button><button class="small" id="all" aria-pressed="${showAll}">${showAll ? "✓ " : ""}ทั้งโรงเรียน</button><a href="/survey/check" target="_blank" class="mute" style="margin-left:auto">หน้าค้นหาเกียรติบัตร</a></div>
      ${!ME.mail_on || ME.mail ? "" : '<p class="card err">ยังส่งอีเมลไม่ได้: ผู้ดูแลต้องตั้งค่า RESEND_API_KEY ใน Cloudflare ระหว่างนี้ผู้ตอบยังดาวน์โหลดเกียรติบัตรได้</p>'}${rows.map((f) => `<article class="card"><div class="row"><h2 class="grow" style="margin:0">${esc(f.title)}</h2><span class="tag ${f.state}">${STATE[f.state]}</span></div>
        <p class="mute" style="margin:4px 0 10px">${f.mine ? "" : `${esc(f.owner_name)} · `}ตอบแล้ว ${f.responses} คน${f.pending ? ` · <b class="err">รออนุมัติ ${f.pending}</b>` : ""}</p>
        <div class="row">${f.can_edit ? `<a class="btn small" href="#/f/${f.id}/edit">แก้ไข</a>` : ""}${f.can_read ? `<a class="btn small" href="#/f/${f.id}/report">ดูผล</a>` : ""}${f.state === "open" ? `<button class="small" data-share="${f.slug}" data-id="${f.id}" data-r="${f.can_read ? 1 : ""}">ลิงก์/QR</button>` : ""}<button class="small" data-copy="${f.id}">คัดลอก</button></div></article>`).join("") || `<div class="card"><b>${showAll ? "ยังไม่มีแบบฟอร์ม" : "คุณยังไม่มีแบบฟอร์ม"}</b><p class="mute">กด “สร้างแบบฟอร์ม” แล้วเลือกแบบสำเร็จ หรือดูของทั้งโรงเรียนเพื่อคัดลอก</p></div>`}`;
    $("#mine").onclick = () => { showAll = false; draw(); }; $("#all").onclick = () => { showAll = true; draw(); };
    $("#new").onclick = () => {
      ask(`<h2>สร้างแบบฟอร์มจาก</h2>${ME.templates.map((t, i) => `<label class="c choice"><input type="radio" name="t" value="${t.key}" ${i === 1 ? "checked" : ""}>${esc(t.name)}</label>`).join("")}`,
        async () => { const r = await api("/api/survey/forms", "POST", { template: $("[name=t]:checked", dlg).value }); location.hash = `#/f/${r.id}/edit`; }, "สร้าง");
    };
    $$("[data-copy]").forEach((b) => { b.onclick = guard(async () => { const r = await api("/api/survey/forms", "POST", { copy_of: Number(b.dataset.copy) }); location.hash = `#/f/${r.id}/edit`; toast("คัดลอกแล้ว แก้ชื่อกิจกรรมและวันที่ได้เลย"); }); });
    $$("[data-share]").forEach((b) => { b.onclick = () => share(b.dataset.share, b.dataset.r && b.dataset.id); });
  };
  draw();
}
function share(slug, id) {
  const url = `${ME.origin}/f/${slug}`;
  ask(`<h2>ลิงก์สำหรับผู้ตอบ</h2>${id ? `<img class="qrimg" alt="QR แบบฟอร์ม" src="/api/survey/forms/${id}/qr.svg">` : ""}<input readonly value="${url}" aria-label="ลิงก์"><div class="row" style="margin-top:8px"><button id="cp">คัดลอกลิงก์</button>${id ? `<a class="btn" download="qr-${slug}.svg" href="/api/survey/forms/${id}/qr.svg">บันทึก QR</a>` : ""}<a class="btn" target="_blank" rel="noopener" href="${url}">เปิดดู</a></div>`);
  $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(url); } catch { $("input", dlg).select(); document.execCommand("copy"); } $("#cp").textContent = "คัดลอกแล้ว"; };
}

/* ---------- ตัวแก้ไข ---------- */
const mark = () => { dirty = true; const s = $("#st"); if (s) s.textContent = "ยังไม่ได้บันทึก"; live(); };
const payload = () => ({ title: F.title, description: F.description, status: F.status, questions: F.questions, settings: F.settings, cert: F.cert });
async function save(status) {
  const old = F.status;
  if (status) F.status = status;
  try { await api(`/api/survey/forms/${F.id}`, "PUT", payload()); } catch (x) { F.status = old; throw x; }
  dirty = false; toast("บันทึกแล้ว");
}
const TABS = [["edit", "คำถาม"], ["cert", "เกียรติบัตร"], ["settings", "ตั้งค่า"], ["report", "สรุปผล"], ["people", "ผู้ตอบ"]];
function frame(tab, inner) {
  const tabs = TABS.filter(([k]) => F.can_edit || ["report", "people"].includes(k));
  const editing = ["edit", "cert", "settings"].includes(tab);
  app.innerHTML = `<p class="noprint" style="margin:0 0 6px"><a href="#/">‹ แบบฟอร์มทั้งหมด</a></p><h1 class="noprint" id="ttl">${esc(F.title)}</h1><nav class="tabs">${tabs.map(([k, t]) => `<a href="#/f/${F.id}/${k}" ${k === tab ? "aria-current=page" : ""}>${t}</a>`).join("")}</nav><div id="pane">${inner}</div>
    ${editing ? `<div class="bar"><div class="row"><span class="state mute" id="st">${dirty ? "ยังไม่ได้บันทึก" : STATE[F.status]}</span><button id="save">บันทึก</button>${F.status === "open" ? '<button id="share">ลิงก์/QR</button><button id="close" class="danger">ปิดรับ</button>' : '<button id="open" class="primary">เปิดรับคำตอบ</button>'}</div></div>` : ""}`;
  if (!editing) return;
  $("#save").onclick = guard(async () => { await save(); $("#st").textContent = STATE[F.status]; });
  if ($("#open")) $("#open").onclick = guard(async () => { await save("open"); route(); share(F.slug, F.id); });
  if ($("#close")) $("#close").onclick = guard(async () => { await save("closed"); route(); });
  if ($("#share")) $("#share").onclick = () => share(F.slug, F.id);
}
function editTab() {
  frame("edit", `<div class="card"><label class="f"><span>ชื่อแบบฟอร์ม/กิจกรรม</span><input id="title" maxlength="200" value="${esc(F.title)}"></label><label class="f" style="margin:0"><span>คำชี้แจง</span><textarea id="desc" maxlength="3000">${esc(F.description)}</textarea></label></div>
    ${F.locked ? '<p class="mute">มีผู้ตอบแล้ว: แก้ถ้อยคำได้ แต่เพิ่ม ลบ สลับข้อ หรือแก้เฉลยไม่ได้</p>' : ""}<div id="qs"></div>`);
  $("#title").oninput = (e) => { F.title = e.target.value; $("#ttl").textContent = F.title; mark(); };
  $("#desc").oninput = (e) => { F.description = e.target.value; mark(); };
  drawQs();
}
// เพิ่มข้อแบบ Google Forms: แทรกที่ตำแหน่ง at แล้วพิมพ์ต่อได้ทันที
const newQ = (type, text = "") => ({ id: nid(), type, text, ...(type === "section" ? {} : { required: !["short", "long"].includes(type) }), ...(["choice", "multi"].includes(type) ? { options: ["", ""] } : {}) });
function insertQ(at, ...list) {
  for (const [k, make] of list.entries()) F.questions.splice(at + k, 0, make());
  mark(); drawQs();
  const el = $(`#qs .q[data-i="${at + list.length - 1}"]`); el.scrollIntoView({ block: "center" }); $("[data-text]", el).focus({ preventScroll: true });
}
// ข้อใหม่ใช้ชนิดเดียวกับข้อก่อนหน้า (ใต้หัวข้อใช้ข้อแรกของหัวข้อนั้น)
const typeNear = (i) => { const a = F.questions[i], b = F.questions[i + 1]; return a && a.type !== "section" ? a.type : b && b.type !== "section" ? b.type : "rating"; };
function setType(q, type) {
  q.type = type;
  if (["choice", "multi"].includes(type)) q.options ??= ["", ""]; else delete q.options;
  if (type !== "choice") { delete q.correct; delete q.points; }
}
function drawQs() {
  let no = 0; const L = F.locked, Q = F.questions;
  const adder = (at, inSec) => (L ? "" : `<div class="row adder"><button class="small" data-new="${at}">＋ เพิ่มข้อ${inSec ? "ในหัวข้อนี้" : ""}</button><button class="small" data-sec="${at}">＋ เพิ่มหัวข้อ</button></div>`);
  let inSec = false;
  $("#qs").innerHTML = (Q.length ? "" : adder(0)) + Q.map((q, i) => { if (q.type === "section") inSec = true; return `<div class="card q ${q.type === "section" ? "section" : ""}" data-i="${i}"><div class="row">${q.type === "section" ? `<b class="grow">${TYPE.section}</b>` : `<b>${++no}.</b><select data-type class="grow" aria-label="ชนิดคำถาม" ${L ? "disabled" : ""}>${Object.entries(TYPE).filter(([k]) => k !== "section").map(([k, t]) => `<option value="${k}" ${k === q.type ? "selected" : ""}>${t}</option>`).join("")}</select>`}${L ? "" : `<button class="small" data-up aria-label="เลื่อนขึ้น" ${i ? "" : "disabled"}>↑</button><button class="small" data-down aria-label="เลื่อนลง" ${i < F.questions.length - 1 ? "" : "disabled"}>↓</button>${q.type === "section" ? '<button class="small danger" data-del>ลบ</button>' : ""}`}</div>
    <textarea data-text style="min-height:48px;margin-top:8px" rows="1" placeholder="${q.type === "section" ? "ชื่อด้าน เช่น ด้านวิทยากร" : "พิมพ์คำถาม"}" aria-label="ข้อความ">${esc(q.text)}</textarea>
    ${q.options ? `<div style="margin-top:8px">${q.options.map((o, k) => `<div class="opt">${q.type === "choice" ? `<input type="radio" name="ok-${q.id}" data-ok="${k}" ${q.correct === k ? "checked" : ""} ${L ? "disabled" : ""} aria-label="เป็นคำตอบที่ถูก">` : ""}<input data-o="${k}" value="${esc(o)}" placeholder="ตัวเลือก ${k + 1}">${L || q.options.length < 3 ? "" : `<button class="small" data-od="${k}" aria-label="ลบตัวเลือก">✕</button>`}</div>`).join("")}${L ? "" : '<button class="small" data-oa>เพิ่มตัวเลือก</button>'}</div>` : ""}
    ${q.type === "choice" ? `<div class="row mute" style="margin-top:8px">${q.correct != null ? `ข้อนี้คิดคะแนน <input data-pt type="number" min="0.5" step="0.5" value="${q.points ?? 1}" style="width:84px" ${L ? "disabled" : ""} aria-label="คะแนน"> คะแนน ${L ? "" : '<button class="small" data-nok>ไม่คิดคะแนน</button>'}` : "แตะวงกลมหน้าตัวเลือกเพื่อตั้งเฉลย (เฉพาะแบบทดสอบ)"}</div>` : ""}
    ${q.type === "section" ? "" : `<div class="row" style="margin-top:4px"><label class="c grow"><input type="checkbox" data-req ${q.required ? "checked" : ""}>จำเป็นต้องตอบ</label>${L ? "" : '<button class="small" data-dup>ทำซ้ำ</button><button class="small danger" data-del>ลบ</button>'}</div>`}${q.type === "section" && !L ? `<div class="row" style="margin-top:8px"><button class="small" data-new="${i + 1}">＋ เพิ่มข้อใต้หัวข้อนี้</button></div>` : ""}</div>${(i === Q.length - 1 || Q[i + 1].type === "section") && q.type !== "section" ? adder(i + 1, inSec) : i === Q.length - 1 ? adder(i + 1, false).replace(/<button class="small" data-new.*?<\/button>/, "") : ""}`; }).join("");
  $$("[data-new]").forEach((b) => { b.onclick = () => { const at = Number(b.dataset.new); insertQ(at, () => newQ(typeNear(at - 1))); }; });
  $$("[data-sec]").forEach((b) => { b.onclick = () => insertQ(Number(b.dataset.sec), () => newQ("section")); });
  $$("#qs .q").forEach((el) => {
    const i = Number(el.dataset.i), q = F.questions[i], on = (s, ev, fn) => $$(s, el).forEach((x) => x.addEventListener(ev, (e) => { fn(e, x); mark(); }));
    const move = (d) => { F.questions.splice(i, 1); F.questions.splice(i + d, 0, q); drawQs(); };
    on("[data-text]", "input", (e) => { q.text = e.target.value; });
    if (!L) $("[data-text]", el).onkeydown = (e) => { // Enter = เพิ่มข้อถัดไป · Shift+Enter = ขึ้นบรรทัดใหม่
      if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
      e.preventDefault(); if (q.text.trim()) insertQ(i + 1, () => newQ(typeNear(i)));
    };
    if (!L) $("[data-text]", el).onpaste = (e) => { // วางหลายบรรทัด = แยกเป็นหลายข้อ
      const lines = (e.clipboardData?.getData("text") || "").split(/\r?\n/).map((x) => x.replace(/^\s*(?:[\d๐-๙]+(?:[.][\d๐-๙]+)*[.)]\s*|[-•]\s*)/, "").trim()).filter(Boolean);
      if (lines.length < 2) return;
      e.preventDefault(); const type = typeNear(i);
      if (!q.text.trim()) q.text = lines.shift().slice(0, 1000);
      insertQ(i + 1, ...lines.slice(0, Math.max(0, 150 - F.questions.length)).map((x) => () => newQ(type, x.slice(0, 1000))));
    };
    on("[data-type]", "change", (e, x) => { setType(q, x.value); drawQs(); });
    on("[data-dup]", "click", () => insertQ(i + 1, () => ({ ...structuredClone(q), id: nid() })));
    on("[data-o]", "input", (e, x) => { q.options[x.dataset.o] = x.value; });
    on("[data-req]", "change", (e, x) => { q.required = x.checked; });
    on("[data-pt]", "input", (e, x) => { q.points = Number(x.value) || 1; });
    on("[data-ok]", "change", (e, x) => { q.correct = Number(x.dataset.ok); q.points ??= 1; drawQs(); });
    on("[data-nok]", "click", () => { delete q.correct; delete q.points; drawQs(); });
    on("[data-oa]", "click", () => { q.options.push(""); drawQs(); });
    on("[data-od]", "click", (e, x) => { const k = Number(x.dataset.od); q.options.splice(k, 1); if (q.correct === k) { delete q.correct; delete q.points; } else if (q.correct > k) q.correct--; drawQs(); });
    on("[data-up]", "click", () => move(-1)); on("[data-down]", "click", () => move(1));
    on("[data-del]", "click", () => { F.questions.splice(i, 1); drawQs(); });
  });
}
function settingsTab() {
  const s = F.settings, r = (k, t, d) => `<label class="c choice"><input type="radio" name="issue" value="${k}" ${s.issue === k ? "checked" : ""}><span>${t}<br><small class="mute">${d}</small></span></label>`;
  frame("settings", `<div class="card"><h2>ใครตอบได้</h2>${[["public", "ทุกคนผ่านลิงก์/QR", "กรอกชื่อเอง"], ["staff", "ครู/บุคลากร", "เข้าสู่ระบบ ชื่อขึ้นให้ และเก็บเข้าบัญชีของฉัน"], ["student", "นักเรียน", "เลือกห้องและชื่อจากทะเบียน"]].map(([k, t, d]) => `<label class="c choice"><input type="checkbox" data-aud="${k}" ${s.audiences.includes(k) ? "checked" : ""}><span>${t}<br><small class="mute">${d}</small></span></label>`).join("")}
      <label class="c" style="margin-top:8px"><input type="checkbox" data-b="verify_student" ${s.verify_student ? "checked" : ""}>นักเรียนต้องกรอกเลขประจำตัวเพื่อยืนยัน</label></div>
    <div class="card"><h2>ออกเกียรติบัตร</h2>${r("none", "ไม่ออกเกียรติบัตร", "เก็บผลประเมินอย่างเดียว")}${r("instant", "ทันทีที่ส่งคำตอบ", ME.mail_on ? "ส่งเข้าอีเมลอัตโนมัติ" : "ดาวน์โหลดได้ทันที")}${r("score", "เมื่อคะแนนผ่านเกณฑ์", "ต้องมีข้อที่ตั้งเฉลย")}${r("approval", "หลังอนุมัติ", "กดอนุมัติที่แท็บผู้ตอบ")}
      <div class="row" style="margin-top:10px"><label class="f grow"><span>เกณฑ์ผ่าน (%)</span><input type="number" min="1" max="100" data-k="pass" value="${s.pass}"></label><label class="c grow"><input type="checkbox" data-b="retake" ${s.retake ? "checked" : ""}>ไม่ผ่านให้ทำใหม่ได้</label></div></div>
    <div class="card"><h2>วันที่และเลขที่</h2><div class="grid"><label class="f"><span>หมวดหมู่ในบัญชีครู</span><select data-k="category">${ME.categories.map((k) => `<option ${k === s.category || (!s.category && k === ME.categories[1]) ? "selected" : ""}>${esc(k)}</option>`).join("")}</select><small class="mute">เก็บเข้าหน้าบัญชีของฉันของครูที่ได้รับ</small></label><label class="f"><span>วันที่บนเกียรติบัตร</span><input type="date" data-k="event_date" value="${s.event_date}"><small class="mute">เว้นว่าง = วันที่ออก</small></label><label class="f"><span>คำนำหน้าเลขที่</span><input data-k="serial_prefix" maxlength="40" value="${esc(s.serial_prefix)}" placeholder="เช่น บปด."><small class="mute">ต่อด้วย 001/${new Date().getFullYear() + 543}</small></label><label class="f"><span>เปิดรับตั้งแต่</span><input type="datetime-local" data-k="opens_at" value="${s.opens_at}"></label><label class="f"><span>ปิดรับ</span><input type="datetime-local" data-k="closes_at" value="${s.closes_at}"></label></div></div>
    ${ME.mail_on ? `<div class="card"><h2>ข้อความในอีเมล</h2><label class="f"><span>หัวเรื่อง</span><input data-k="mail_subject" maxlength="200" value="${esc(s.mail_subject)}" placeholder="เกียรติบัตร: ${esc(F.title)}"></label><label class="f"><span>เนื้อความ</span><textarea data-k="mail_body" maxlength="2000" placeholder="เว้นว่าง = ใช้ข้อความมาตรฐาน">${esc(s.mail_body)}</textarea></label></div>` : ""}
    <button class="danger" id="del">ลบแบบฟอร์มนี้</button>`);
  $$("[data-k]").forEach((x) => { x.oninput = () => { s[x.dataset.k] = x.type === "number" ? Number(x.value) : x.value; mark(); }; });
  $$("[data-b]").forEach((x) => { x.onchange = () => { s[x.dataset.b] = x.checked; mark(); }; });
  $$("[data-aud]").forEach((x) => { x.onchange = () => { s.audiences = $$("[data-aud]:checked").map((y) => y.dataset.aud); mark(); }; });
  $$("[name=issue]").forEach((x) => { x.onchange = () => { s.issue = x.value; mark(); }; });
  $("#del").onclick = () => ask(`<h2>ลบ “${esc(F.title)}”?</h2><p>จะไม่เห็นแบบฟอร์มและผลอีก แต่เกียรติบัตรที่ออกแล้วยังเปิดและตรวจสอบได้</p>`, async () => { await api(`/api/survey/forms/${F.id}`, "DELETE"); dirty = false; location.hash = "#/"; }, "ลบ");
}

/* ---------- เกียรติบัตร ---------- */
const FONT_LIST = FONT_GROUPS.flatMap(([, l]) => l), fontName = (id) => FONT_LIST.find((x) => x[0] === id)?.[1] || id;
// เบราว์เซอร์โหลดเฉพาะฟอนต์ที่ใช้จริง (Sarabun อยู่ใน style.css แล้ว)
document.head.append(Object.assign(document.createElement("style"), { textContent: FONT_LIST.filter(([id]) => id !== "Sarabun").flatMap(([id, , bold]) => [[400, "Regular"], ...(bold ? [[700, "Bold"]] : [])].map(([w, n]) => `@font-face{font-family:${id};font-weight:${w};src:url(/survey/fonts/${id}-${n}.ttf);font-display:swap}`)).join("") }));
// รอฟอนต์ก่อนวาง เพราะต้องวัดความกว้างเพื่อย่อข้อความให้พอดีกรอบ
const fontsReady = (list) => Promise.all(list.filter((f) => f.type === "text").map((f) => document.fonts.load(`${f.bold && hasBold(f.font) ? 700 : 400} 20px ${f.font}`, "ก").catch(() => {})));
function pickFont(f) {
  const sample = esc(fill(f.text).split("\n").find((x) => x.trim()) || "เกียรติบัตร").slice(0, 60);
  ask(`<h2>เลือกแบบอักษร</h2>${FONT_GROUPS.map(([g, l]) => `<b>${g}</b><div class="fontgrid">${l.map(([id, name]) => `<button data-f="${id}" aria-pressed="${id === f.font}"><small class="mute">${name} · ${id}</small><span style="font-family:${id}">${sample}</span></button>`).join("")}</div>`).join("")}`);
  dlg.classList.add("fonts"); dlg.scrollTop = 0; dlg.addEventListener("close", () => dlg.classList.remove("fonts"), { once: true });
  $$("[data-f]", dlg).forEach((b) => { b.onclick = async () => { f.font = b.dataset.f; if (!hasBold(f.font)) f.bold = false; dlg.close(); mark(); await fontsReady([f]); stage(); panel(); }; });
}
// มีผู้ตอบแล้วใช้ชื่อที่บันทึกไว้กับฟอร์ม เหมือนใบจริง
const director = () => (F.locked && F.cert.sign?.name) || F.director?.name;
const SAMPLE = () => ({ "{ชื่อ}": "เด็กชายปิ่นเพชร น้ำใจกว้างขวาง", "{เลขที่}": `${F.settings.serial_prefix ? F.settings.serial_prefix + " " : ""}001/${new Date().getFullYear() + 543}`, "{วันที่}": new Date(F.settings.event_date || Date.now()).toLocaleDateString("th-TH-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }), "{กิจกรรม}": F.title, "{คะแนน}": "9/10", "{ร้อยละ}": "90", "{ห้อง}": "ป.6/1", "{ผอ.}": splitRank(director()).name || "ชื่อ ผอ." });
const fill = (t) => { const m = SAMPLE(); t = t.replace(/\{[^{}]+\}/g, (k) => m[k] ?? k); return F.cert.thai_digits ? t.replace(/\d/g, (d) => "๐๑๒๓๔๕๖๗๘๙"[d]) : t; };
async function loadBg() {
  if (bgUrl) URL.revokeObjectURL(bgUrl);
  bgUrl = null; ratio = 842 / 595;
  if (!F.cert.bg) return;
  bgUrl = URL.createObjectURL(await api(`/api/survey/forms/${F.id}/bg`));
  const im = new Image(); im.src = bgUrl; await im.decode(); ratio = im.naturalWidth / im.naturalHeight;
}
async function shrink(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = u; await im.decode().catch(() => { throw new Error("เปิดภาพนี้ไม่ได้ ใช้ไฟล์ JPG หรือ PNG"); });
    const k = Math.min(1, 2480 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.88));
  } finally { URL.revokeObjectURL(u); }
}
// ตัวอย่างสด: ขอ PDF จริงจากเซิร์ฟเวอร์ (ไม่รวมพื้นหลัง) แล้ววาดทับพื้นหลัง — ตรงกับใบที่ออกจริง รวมลายเซ็นและ QR
let pdfjs, liveT, liveBusy = false, liveAgain = false;
const loadPdfjs = () => (pdfjs ??= new Promise((ok, no) => {
  const el = Object.assign(document.createElement("script"), { src: "/vendor/ocr/pdf.min.js", onload: () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/ocr/pdf.worker.min.js"; ok(window.pdfjsLib); }, onerror: () => { pdfjs = null; el.remove(); no(new Error("โหลดตัวแสดงตัวอย่างไม่ได้")); } });
  document.head.append(el);
}));
function live(wait = 350) { clearTimeout(liveT); if ($("#live")) liveT = setTimeout(drawLive, wait); }
async function drawLive() {
  const box = $("#live");
  if (!box || !box.offsetWidth) return; // ไม่ได้เปิดดู = ไม่เรียกเซิร์ฟเวอร์
  if (liveBusy) { liveAgain = true; return; }
  liveBusy = true; const note = $("#ls"); note.textContent = "กำลังอัปเดต…";
  try {
    const [lib, blob] = await Promise.all([loadPdfjs(), api(`/api/survey/forms/${F.id}/preview`, "POST", { ...payload(), live: true })]);
    const task = lib.getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false }), doc = await task.promise, page = await doc.getPage(1);
    const view = page.getViewport({ scale: Math.min(3, Math.max(2, devicePixelRatio)) * box.clientWidth / page.getViewport({ scale: 1 }).width });
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(view.width), height: Math.round(view.height) });
    await page.render({ canvasContext: c.getContext("2d"), viewport: view, background: "rgba(0,0,0,0)" }).promise; task.destroy();
    c.setAttribute("role", "img"); c.setAttribute("aria-label", "ตัวอย่างเกียรติบัตร");
    if (box.isConnected) { box.style.aspectRatio = ratio; box.style.backgroundImage = `url(${bgUrl})`; box.replaceChildren(c); }
    note.textContent = "";
  } catch (x) { note.textContent = x.message; }
  finally { liveBusy = false; if (liveAgain) { liveAgain = false; live(0); } }
}
async function certTab() {
  frame("cert", '<p class="mute">กำลังโหลด…</p>');
  const id = F.id; await loadBg();
  if (F?.id !== id || !location.hash.endsWith("/cert")) return;
  $("#pane").innerHTML = `<div class="card"><div class="row" style="margin-bottom:10px"><label class="btn ${bgUrl ? "" : "primary"}">${bgUrl ? "เปลี่ยนพื้นหลัง" : "อัปโหลดพื้นหลัง"}<input type="file" id="bg" accept="image/jpeg,image/png" hidden></label><button id="pv" ${bgUrl ? "" : "disabled"}>เปิด PDF</button></div>
      ${bgUrl ? `<div class="seg" role="group" aria-label="มุมมอง"><button data-view="edit" aria-pressed="true">แก้ไข</button><button data-view="live" aria-pressed="false">ตัวอย่างจริง</button></div>` : ""}
      </div><div class="card views ${bgUrl ? "" : "single"}" id="views" data-view="edit"><div class="view-edit"><b class="cap">แก้ไข</b><div class="stage" id="stage"></div></div>${bgUrl ? '<div class="view-live"><b class="cap">ตัวอย่างจริง <span class="mute" id="ls"></span></b><div class="stage" id="live"><canvas aria-label="ตัวอย่างเกียรติบัตร" role="img"></canvas></div></div>' : ""}</div><div class="card"><p class="mute" style="margin:0">${bgUrl ? "ลากข้อความเพื่อย้าย แตะเพื่อแก้ไขด้านล่าง ตัวอย่างจริงเปลี่ยนตามทันทีโดยไม่ต้องบันทึก" : "ใช้ภาพ A4 (JPG/PNG) ที่ออกแบบไว้ โดยเว้นที่ว่างสำหรับชื่อ เลขที่ และวันที่ หรือใส่ข้อความเหล่านั้นที่นี่"}</p></div>
    <div class="card"><div class="row"><button class="small" id="at">เพิ่มข้อความ</button><button class="small" id="as">เพิ่มลายเซ็น ผอ.</button><button class="small" id="aq">เพิ่ม QR ตรวจสอบ</button></div><label class="c"><input type="checkbox" id="td" ${F.cert.thai_digits ? "checked" : ""}>ใช้เลขไทย</label></div><div id="fe"></div>`;
  $("#bg").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; toast("กำลังอัปโหลด…"); try { F.cert.bg = (await api(`/api/survey/forms/${F.id}/bg`, "PUT", await shrink(f))).bg; await certTab(); toast("อัปโหลดแล้ว"); } catch (x) { toast(x.message); } };
  $("#pv").onclick = guard(async () => {
    const w = window.open("", "_blank");
    try { const u = URL.createObjectURL(await api(`/api/survey/forms/${F.id}/preview`, "POST", payload())); if (w) w.location = u; else location.assign(u); } catch (x) { w?.close(); throw x; }
  });
  $("#td").onchange = (e) => { F.cert.thai_digits = e.target.checked; mark(); stage(); };
  $("#at").onclick = () => { F.cert.fields.push({ type: "text", text: "ข้อความ", x: 0.5, y: 0.6, w: 0.7, size: 20, font: "Sarabun", bold: false, color: "#1a1a1a", align: "center" }); sel = F.cert.fields.length - 1; mark(); stage(); panel(); };
  $("#as").onclick = () => {
    if (!F.director) return toast("ยังไม่มีลายเซ็น ผอ. ในระบบ แจ้งผู้ดูแลให้อัปโหลดที่หน้าตั้งค่าผู้อนุมัติ");
    if (F.cert.fields.some((f) => f.type === "sign")) return toast("มีลายเซ็น ผอ. อยู่แล้ว");
    F.cert.fields.push({ type: "text", text: "({ผอ.})\nผู้อำนวยการโรงเรียนบ้านป่าเด็ง", x: 0.5, y: 0.89, w: 0.5, size: 16, font: "Sarabun", bold: false, color: "#1a1a1a", align: "center" }, { type: "sign", x: 0.5, y: 0.79, size: 130 });
    sel = F.cert.fields.length - 1; mark(); stage(); panel();
  };
  $("#aq").onclick = () => { F.cert.fields.push({ type: "qr", x: 0.07, y: 0.9, size: 56 }); sel = F.cert.fields.length - 1; mark(); stage(); panel(); };
  $$("[data-view]", $(".seg") || document.createElement("i")).forEach((b) => { b.onclick = () => { $("#views").dataset.view = b.dataset.view; $$(".seg button").forEach((x) => x.setAttribute("aria-pressed", x === b)); stage(); live(0); }; });
  if (sel >= F.cert.fields.length) sel = 0;
  await fontsReady(F.cert.fields); stage(); panel(); live(0);
}
function place(el, f) {
  const st = $("#stage"), W = st.clientWidth, k = W / (ratio >= 1 ? 842 : 842 * ratio);
  el.style.left = `${f.x * 100}%`; el.style.top = `${f.y * 100}%`;
  if (f.type === "sign") { Object.assign(el.style, { width: `${f.size * k}px`, height: `${f.size * k / (F.director?.ratio || 3)}px`, fontSize: `${Math.min(13, f.size / 6) * k}px` }); el.textContent = "ลายเซ็น ผอ.";
    const { rank } = splitRank(director()), t = rankStyle(F.cert.fields);
    if (rank) { const r = document.createElement("span"); r.textContent = rank; el.append(r); Object.assign(r.style, { position: "absolute", right: `calc(100% + ${RANK_GAP * k}px)`, whiteSpace: "nowrap", fontFamily: t.font, fontSize: `${t.size * k}px`, fontWeight: t.bold && hasBold(t.font) ? 700 : 400, color: t.color, letterSpacing: `${t.ls ?? 0}em` }); }
    return; }
  if (f.type === "qr") { el.style.width = el.style.height = `${f.size * k}px`; return; }
  Object.assign(el.style, { width: `${f.w * 100}%`, fontSize: `${f.size * k}px`, fontFamily: f.font, fontWeight: f.bold && hasBold(f.font) ? 700 : 400, color: f.color, textAlign: f.align, lineHeight: f.lh ?? 1.5, letterSpacing: `${f.ls ?? 0}em` });
  el.innerHTML = fill(f.text).split("\n").map((l) => `<div><span>${esc(l.replace(/([\u0e48-\u0e4b]?)\u0e33/g, "\u0e4d$1\u0e32")) || "&nbsp;"}</span></div>`).join("");
  // ย่อบรรทัดที่ยาวเกินกรอบ ให้ตรงกับที่ PDF ทำ
  const px = f.size * k, h = `${px * (f.lh ?? 1.5)}px`;
  for (const d of el.children) {
    const tail = (f.ls ?? 0) * px, w = d.firstChild.getBoundingClientRect().width - tail, max = f.w * W; // เบราว์เซอร์เว้นช่องไฟหลังตัวสุดท้ายด้วย จึงหักออก
    d.firstChild.style.marginRight = `${-(f.ls ?? 0)}em`; d.style.height = d.style.lineHeight = h;
    if (w > max) d.style.fontSize = `${px * (max / w)}px`;
  }
}
function stage() {
  const st = $("#stage"); if (!st) return;
  st.style.aspectRatio = ratio; $("#views").style.setProperty("--ratio", ratio); if (!st.offsetWidth) return; st.style.backgroundImage = bgUrl ? `url(${bgUrl})` : ""; st.innerHTML = "";
  F.cert.fields.forEach((f, i) => {
    const el = document.createElement("div"); el.className = `fld ${f.type} ${i === sel ? "sel" : ""}`; st.append(el); place(el, f);
    el.onpointerdown = (e) => {
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      if (sel !== i) { sel = i; $$(".fld").forEach((x, k) => x.classList.toggle("sel", k === i)); panel(); }
      const b = st.getBoundingClientRect(), dx = f.x - e.clientX / b.width, dy = f.y - e.clientY / b.height;
      el.onpointermove = (m) => { f.x = Math.min(1, Math.max(0, m.clientX / b.width + dx)); f.y = Math.min(1, Math.max(0, m.clientY / b.height + dy)); if (f.type === "text" && Math.abs(f.x - 0.5) < 0.012) f.x = 0.5; el.style.left = `${f.x * 100}%`; el.style.top = `${f.y * 100}%`; mark(); };
      el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; };
    };
  });
}
const STEP = { lh: { min: 0.7, max: 4, step: 0.1, def: 1.5, show: (v) => `${v.toFixed(1)} เท่า` }, ls: { min: -0.1, max: 1, step: 0.01, def: 0, show: (v) => `${v > 0 ? "+" : ""}${Math.round(v * 100)}%` } };
const stepper = (key, label, f) => `<div class="stepper" role="group" aria-label="${label}"><span>${label}</span><div><button data-st="${key}" data-d="-1" aria-label="ลด${label}">−</button><button data-reset="${key}" title="แตะเพื่อคืนค่าเดิม" aria-live="polite">${STEP[key].show(f[key] ?? STEP[key].def)}</button><button data-st="${key}" data-d="1" aria-label="เพิ่ม${label}">＋</button></div></div>`;
function panel() {
  const f = F.cert.fields[sel], box = $("#fe"); if (!f) { box.innerHTML = ""; return; }
  box.innerHTML = `<div class="card"><div class="row"><h2 class="grow" style="margin:0">${{ qr: "QR ตรวจสอบ", sign: "ลายเซ็น ผอ." }[f.type] || "ข้อความที่เลือก"}</h2><button class="small danger" id="fd">ลบช่องนี้</button></div>
    ${f.type === "text" ? `<label class="f" style="margin-top:8px"><span>ข้อความ</span><textarea data-p="text" style="min-height:60px">${esc(f.text)}</textarea></label><div class="row" style="margin:-4px 0 12px">${Object.keys(SAMPLE()).map((k) => `<button class="small" data-ins="${k}">${k}</button>`).join("")}</div>
    <div class="grid"><label class="f"><span>ขนาดอักษร</span><input type="number" min="6" max="150" data-p="size" value="${f.size}"></label><label class="f"><span>ความกว้างกรอบ (%)</span><input type="number" min="5" max="100" data-p="w" value="${Math.round(f.w * 100)}"></label><div class="f" style="margin-bottom:12px"><span style="display:block;font-weight:700;font-size:.95rem;margin-bottom:3px">แบบอักษร</span><button class="fontbtn" id="ff" style="font-family:${f.font}">${fontName(f.font)} <span aria-hidden="true">▾</span></button></div><label class="f"><span>จัดแนว</span><select data-p="align">${[["left", "ซ้าย"], ["center", "กลาง"], ["right", "ขวา"]].map(([v, t]) => `<option value="${v}" ${v === f.align ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      ${stepper("lh", "ระยะบรรทัด", f)}${stepper("ls", "ช่องไฟตัวอักษร", f)}</div>
    <div class="row"><label class="c"><input type="checkbox" data-p="bold" ${f.bold && hasBold(f.font) ? "checked" : ""} ${hasBold(f.font) ? "" : "disabled"}>ตัวหนา${hasBold(f.font) ? "" : " (ฟอนต์นี้มีน้ำหนักเดียว)"}</label><label class="c">สี <input type="color" data-p="color" value="${f.color}"></label></div>` : `<label class="f" style="margin-top:8px"><span>ขนาด</span><input type="number" min="30" max="400" data-p="size" value="${f.size}"></label>${f.type === "sign" ? '<p class="mute" style="margin:0">ดึงจากคลังลายเซ็นของโรงเรียน ดูลายเซ็นจริงได้ในตัวอย่างจริง</p>' : ""}`}</div>`;
  const upd = () => { mark(); const el = $$(".fld")[sel]; if (el) place(el, f); if (f.text?.includes("{ผอ.}")) F.cert.fields.forEach((x, i) => { if (x.type === "sign" && $$(".fld")[i]) place($$(".fld")[i], x); }); }; // มุมมองตัวอย่างจริงบนมือถือไม่มีกรอบแก้ไข
  $$("[data-p]", box).forEach((x) => { x.oninput = () => { const p = x.dataset.p; if (p === "bold") { f.bold = x.checked; fontsReady([f]).then(() => stage()); } else if (p === "size" || p === "w") { const n = Number(x.value); if (!(n > 0)) return; f[p] = p === "w" ? Math.min(1, n / 100) : n; } else f[p] = x.value; upd(); }; });
  const setStep = (key, v) => { const c = STEP[key]; f[key] = Math.round(Math.min(c.max, Math.max(c.min, v)) * 100) / 100; $(`[data-reset=${key}]`, box).textContent = c.show(f[key]); upd(); };
  $$("[data-st]", box).forEach((b) => { // กดค้าง = เปลี่ยนต่อเนื่อง
    let t; const key = b.dataset.st, go = () => setStep(key, (f[key] ?? STEP[key].def) + b.dataset.d * STEP[key].step), stop = () => { clearTimeout(t); clearInterval(t); };
    b.onclick = (e) => { if (!e.detail) go(); }; // คีย์บอร์ด
    b.onpointerdown = (e) => { if (e.button) return; go(); t = setTimeout(() => { t = setInterval(go, 80); }, 400); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.oncontextmenu = (e) => e.preventDefault();
  });
  $$("[data-reset]", box).forEach((b) => { b.onclick = () => setStep(b.dataset.reset, STEP[b.dataset.reset].def); });
  $$("[data-ins]", box).forEach((b) => { b.onclick = () => { const t = $("[data-p=text]", box); t.setRangeText(b.dataset.ins, t.selectionStart, t.selectionEnd, "end"); f.text = t.value; upd(); t.focus(); }; });
  if ($("#ff")) $("#ff").onclick = () => pickFont(f);
  $("#fd").onclick = () => { F.cert.fields.splice(sel, 1); sel = 0; mark(); stage(); panel(); };
}
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { stage(); live(0); }, 150); });

/* ---------- ผล ---------- */
const n2 = (v) => (v == null ? "-" : v.toFixed(2));
async function reportTab() {
  frame("report", '<p class="mute">กำลังโหลด…</p>');
  const r = await api(`/api/survey/forms/${F.id}/report`);
  if (!$("#pane")) return;
  if (!r.count) { $("#pane").innerHTML = '<div class="card"><b>ยังไม่มีผู้ตอบ</b><p class="mute">แชร์ลิงก์หรือ QR แล้วผลจะขึ้นที่นี่</p></div>'; return; }
  const rate = r.items.some((i) => i.type === "rating"); let no = 0;
  const rows = []; let pend = null;
  for (const i of r.items) {
    if (i.type === "section") { pend = i.stats ? i : null; if (pend) rows.push(`<tr class="sec"><td>${esc(i.text)}</td><td class="n">${n2(i.stats.mean)}</td><td class="n">${n2(i.stats.sd)}</td><td>${i.stats.level}</td></tr>`); }
    else if (i.type === "rating") rows.push(`<tr><td>${++no}. ${esc(i.text)}</td><td class="n">${n2(i.mean)}</td><td class="n">${n2(i.sd)}</td><td>${i.level}</td></tr>`);
  }
  $("#pane").innerHTML = `<div class="row noprint" style="margin-bottom:12px"><a class="btn" href="/api/survey/forms/${F.id}/export.xlsx" download>Excel</a><button id="pr">พิมพ์/บันทึก PDF</button></div>
    <div class="print-only" style="text-align:center"><h1>สรุปผล${esc(r.title)}</h1><p>โรงเรียนบ้านป่าเด็ง${r.event_date ? ` · ${r.event_date}` : ""}</p></div>
    <div class="card"><div class="grid"><div><span class="mute">ผู้ตอบ</span><div class="big">${r.count} คน</div><span class="mute">${r.audiences.map((a) => `${a.name} ${a.n}`).join(" · ")}</span></div>${r.overall.n ? `<div><span class="mute">ความพึงพอใจภาพรวม</span><div class="big">${n2(r.overall.mean)}</div><span class="mute">S.D. ${n2(r.overall.sd)} · ระดับ${r.overall.level}</span></div>` : ""}${r.quiz ? `<div><span class="mute">คะแนนเฉลี่ย</span><div class="big">${n2(r.quiz.mean)}/${r.quiz.max}</div><span class="mute">ผ่านเกณฑ์ ${r.quiz.passed} จาก ${r.quiz.n} คน</span></div>` : ""}</div></div>
    ${rate ? `<div class="card tw"><table><thead><tr><th>รายการประเมิน</th><th class="n">ค่าเฉลี่ย</th><th class="n">S.D.</th><th>ระดับ</th></tr></thead><tbody>${rows.join("")}<tr class="sec"><td>ภาพรวม</td><td class="n">${n2(r.overall.mean)}</td><td class="n">${n2(r.overall.sd)}</td><td>${r.overall.level}</td></tr></tbody></table><p class="mute">เกณฑ์: 4.51–5.00 มากที่สุด · 3.51–4.50 มาก · 2.51–3.50 ปานกลาง · 1.51–2.50 น้อย · 1.00–1.50 น้อยที่สุด</p></div>` : ""}
    ${r.items.filter((i) => i.options).map((i) => `<div class="card"><h2>${esc(i.text)}</h2>${i.options.map((o, k) => { const p = i.n ? Math.round((o.n / i.n) * 100) : 0; return `<div style="margin-bottom:8px"><div class="row"><span class="grow">${i.correct === k ? '<b class="ok">✓</b> ' : ""}${esc(o.text)}</span><span>${o.n} คน (${p}%)</span></div><div class="meter"><i style="width:${p}%"></i></div></div>`; }).join("")}</div>`).join("")}
    ${r.items.filter((i) => i.texts?.length).map((i) => `<div class="card"><h2>${esc(i.text)}</h2><ul style="margin:0;padding-left:20px">${i.texts.map((t) => `<li style="white-space:pre-line">${esc(t)}</li>`).join("")}</ul></div>`).join("")}`;
  $("#pr").onclick = () => print();
}
async function peopleTab() {
  frame("people", '<p class="mute">กำลังโหลด…</p>');
  const { people } = await api(`/api/survey/forms/${F.id}/people`);
  if (!$("#pane")) return;
  const pend = people.filter((p) => p.status === "pending"), bad = people.filter((p) => ME.mail_on && p.mail_status === "failed"), wait = people.filter((p) => ME.mail_on && p.mail_status === "queued" && p.status === "issued");
  const act = (action, ids) => guard(async () => { const r = await api(`/api/survey/forms/${F.id}/certs`, "POST", { action, ids: ids.slice(0, 500) }); toast(`ดำเนินการแล้ว ${r.done} รายการ`); await peopleTab(); });
  $("#pane").innerHTML = `${F.can_edit && (pend.length || bad.length) ? `<div class="row" style="margin-bottom:12px">${pend.length ? `<button class="primary" id="aa">อนุมัติทั้งหมด (${pend.length})</button>` : ""}${bad.length ? `<button id="ra">ส่งใหม่ที่ไม่สำเร็จ (${bad.length})</button>` : ""}</div>` : ""}
    ${wait.length ? `<p class="card">รอส่งอีเมล ${wait.length} ฉบับ${wait[0].mail_error ? ` · ${esc(wait[0].mail_error)}` : ""}</p>` : ""}
    ${people.map((p) => `<div class="card"><div class="row"><b class="grow">${esc(p.name)}</b>${p.max_score ? `<span>${p.score}/${p.max_score}</span>` : ""}${p.cert_id ? `<span class="tag ${p.status}">${CERT[p.status]}</span>` : ""}${ME.mail_on && p.status === "issued" && p.mail_status !== "none" ? `<span class="tag ${p.mail_status}">อีเมล${MAIL[p.mail_status]}</span>` : ""}</div>
      <div class="mute">${[p.classroom, p.email, p.serial].filter(Boolean).map(esc).join(" · ")}</div>${ME.mail_on && p.mail_status === "failed" ? `<div class="err">${esc(p.mail_error)}</div>` : ""}
      ${p.cert_id ? `<div class="row" style="margin-top:8px">${p.status === "issued" ? `<a class="btn small" target="_blank" rel="noopener" href="/c/${p.token}.pdf">เปิดเกียรติบัตร</a>` : ""}${F.can_edit && p.status !== "issued" ? `<button class="small" data-a="approve" data-id="${p.cert_id}">อนุมัติ</button>` : ""}${F.can_edit && p.status === "pending" ? `<button class="small danger" data-a="reject" data-id="${p.cert_id}">ไม่อนุมัติ</button>` : ""}${ME.mail_on && F.can_edit && ["sent", "failed"].includes(p.mail_status) ? `<button class="small" data-a="resend" data-id="${p.cert_id}">ส่งอีเมลอีกครั้ง</button>` : ""}</div>` : ""}</div>`).join("") || '<div class="card"><b>ยังไม่มีผู้ตอบ</b></div>'}`;
  if ($("#aa")) $("#aa").onclick = act("approve", pend.map((p) => p.cert_id));
  if ($("#ra")) $("#ra").onclick = act("resend", bad.map((p) => p.cert_id));
  $$("[data-a]").forEach((b) => { b.onclick = act(b.dataset.a, [Number(b.dataset.id)]); });
}

/* ---------- เส้นทาง ---------- */
let last = location.hash;
async function route() {
  const m = /^#\/f\/(\d+)\/(\w+)$/.exec(location.hash);
  if (dirty && (!m || Number(m[1]) !== F?.id)) { if (!confirm("ยังไม่ได้บันทึก ต้องการออกจากหน้านี้หรือไม่")) { history.replaceState(null, "", last); return; } dirty = false; }
  last = location.hash; if (dlg.open) dlg.close(); 
  try {
    if (!m) return await list();
    if (F?.id !== Number(m[1])) { F = await api(`/api/survey/forms/${m[1]}`); sel = 0; }
    const tab = F.can_edit || m[2] === "people" ? m[2] : "report";
    await ({ edit: editTab, cert: certTab, settings: settingsTab, report: reportTab, people: peopleTab }[tab] || editTab)();
  } catch (x) { app.innerHTML = `<div class="card"><p class="err">${esc(x.message)}</p><a href="#/">กลับหน้าแรก</a></div>`; F = null; }
}
addEventListener("hashchange", () => { route(); scrollTo(0, 0); });
addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });
if (parent !== window) document.querySelector("header.top").hidden = true; // เปิดในกรอบของ office มีแถบบนอยู่แล้ว
try {
  ME = await api("/api/survey/me"); document.getElementById("who").textContent = ME.user.name; route();
} catch (x) {
  if (x.status !== 401) app.innerHTML = `<div class="card"><p class="err">${esc(x.message)}</p></div>`;
  else location.replace("/login.html?next=/survey.html");
}
