import { api, esc, SCALE } from "/survey/common.js";
const app = document.getElementById("app"), slug = location.pathname.split("/")[2], $ = (s, r = document) => r.querySelector(s);
const AUD = { public: "บุคคลทั่วไป/ผู้ปกครอง", staff: "ครู/บุคลากร", student: "นักเรียน" };
let F, aud = null;
const head = () => `<h1>${esc(F.title)}</h1>${F.description ? `<p style="white-space:pre-line">${esc(F.description)}</p>` : ""}`;
const input = (id, label, attrs) => `<label class="f"><span>${label}</span><input id="${id}" ${attrs}></label>`;

function personHtml() {
  const cert = F.issue !== "none";
  // ปิดส่งอีเมลแล้ว: ถามเฉพาะผู้ตอบผ่านลิงก์ (ไม่บังคับ) เพื่อเก็บใบเข้าบัญชีครูที่อีเมลตรงกัน
  const mail = (req, val = "") => !F.mail ? (cert && aud === "public" ? input("email", "อีเมลบัญชีระบบโรงเรียน (เฉพาะครู ไม่บังคับ)", 'type="email" inputmode="email" autocomplete="email" maxlength="254"') : "") : input("email", `อีเมล${cert ? "สำหรับรับเกียรติบัตร" : ""}${req ? "" : " (ไม่บังคับ)"}`, `type="email" inputmode="email" autocomplete="email" maxlength="254" value="${esc(val)}" ${req ? "required" : ""}`);
  if (aud === "staff") return F.user ? input("name", `ชื่อ–สกุล${cert ? " (ตามที่จะแสดงในเกียรติบัตร)" : ""}`, `required maxlength="120" value="${esc(F.user.name)}"`) + mail(cert, F.user.email)
    : `<p>เข้าสู่ระบบด้วยบัญชีครูก่อนตอบ</p><a class="btn primary" href="/login.html?next=/f/${slug}">เข้าสู่ระบบครู</a>`;
  if (aud === "student") return `<label class="f"><span>ห้องเรียน</span><select id="room" required><option value="">เลือกห้อง</option>${F.rooms.map((r, i) => `<option value="${i}">${esc(r.g)}/${esc(r.c)}</option>`).join("")}</select></label>
    <label class="f"><span>ชื่อนักเรียน</span><select id="student" required disabled><option value="">เลือกห้องก่อน</option></select></label>
    ${F.verify_student ? input("code", "เลขประจำตัวนักเรียน", 'required inputmode="numeric" maxlength="20" autocomplete="off"') : ""}${mail(false)}`;
  return input("name", `ชื่อ–สกุล${cert ? " (ตามที่จะแสดงในเกียรติบัตร)" : ""}`, 'required maxlength="120" autocomplete="name"') + mail(cert);
}
function qHtml(q, no) {
  if (q.type === "section") return `<h2 style="margin:22px 0 10px">${esc(q.text)}</h2>`;
  const title = `${no}. ${esc(q.text)}${q.required ? ' <span class="err" aria-label="จำเป็น">*</span>' : ""}`;
  let body;
  if (q.type === "rating") body = `<div class="scale">${SCALE.map(([v, t]) => `<label><input type="radio" name="${q.id}" value="${v}"><b>${v}</b>${t}</label>`).join("")}</div>`;
  else if (q.options) body = q.options.map((o, i) => `<label class="c choice"><input type="${q.type === "multi" ? "checkbox" : "radio"}" name="${q.id}" value="${i}"><span>${esc(o)}</span></label>`).join("");
  else body = q.type === "short" ? `<input name="${q.id}" maxlength="300" aria-label="${esc(q.text)}">` : `<textarea name="${q.id}" maxlength="3000" aria-label="${esc(q.text)}"></textarea>`;
  return `<fieldset class="card" id="q-${q.id}" style="min-width:0"><legend style="float:left;width:100%;font-weight:700;padding:0;margin-bottom:6px">${title}</legend><div style="clear:both">${body}</div></fieldset>`;
}
function renderPerson() {
  $("#person").innerHTML = personHtml();
  const ready = aud !== "staff" || F.user;
  $("#rest").hidden = !ready;
  if (aud === "student") $("#room").onchange = async (e) => {
    const sel = $("#student"), r = F.rooms[e.target.value];
    sel.disabled = true; sel.innerHTML = "<option value=''>กำลังโหลด…</option>";
    if (!r) return;
    try {
      const { students } = await api(`/api/survey/f/${slug}/students?g=${encodeURIComponent(r.g)}&c=${encodeURIComponent(r.c)}`);
      if (e.target.value !== $("#room").value || F.rooms[$("#room").value] !== r) return;
      sel.innerHTML = '<option value="">เลือกชื่อ</option>' + students.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join(""); sel.disabled = false;
    } catch (x) { sel.innerHTML = `<option value="">${esc(x.message)}</option>`; }
  };
}
function render() {
  const msg = { early: "ยังไม่ถึงเวลาเปิดรับคำตอบ", closed: "ปิดรับคำตอบแล้ว", draft: "แบบฟอร์มนี้ยังไม่เปิดใช้งาน" }[F.state];
  document.title = F.title;
  if (msg) { app.innerHTML = `${head()}<div class="card"><b>${msg}</b></div><a href="/survey/check">ค้นหาเกียรติบัตรของฉัน</a>`; return; }
  aud = F.audiences.length === 1 ? F.audiences[0] : F.user && F.audiences.includes("staff") ? "staff" : null;
  let no = 0;
  app.innerHTML = `${head()}<form id="form" novalidate><div class="card"><h2>ผู้ตอบ</h2>${F.audiences.length > 1 ? `<div style="margin-bottom:14px">${F.audiences.map((a) => `<label class="c choice"><input type="radio" name="_aud" value="${a}" ${a === aud ? "checked" : ""}><span>${AUD[a]}</span></label>`).join("")}</div>` : ""}<div id="person"></div></div>
    <div id="rest" hidden>${F.issue === "score" ? `<p class="mute">ต้องได้คะแนนอย่างน้อย ${F.pass}% จึงได้รับเกียรติบัตร</p>` : ""}${F.questions.map((q) => qHtml(q, q.type === "section" ? 0 : ++no)).join("")}
    <p id="msg" class="err" role="alert"></p><button class="primary" id="send" style="width:100%">ส่งคำตอบ</button></div></form>`;
  if (aud) renderPerson();
  document.querySelectorAll("[name=_aud]").forEach((r) => { r.onchange = () => { aud = r.value; renderPerson(); }; });
  $("#form").onsubmit = send;
  $("#form").addEventListener("input", (e) => e.target.closest(".missing")?.classList.remove("missing"));
}
async function send(e) {
  e.preventDefault();
  const msg = $("#msg"); msg.textContent = "";
  document.querySelectorAll(".missing").forEach((x) => x.classList.remove("missing"));
  const bad = [...$("#person").querySelectorAll("input,select")].find((x) => !x.checkValidity());
  if (bad) { bad.reportValidity(); return; }
  const answers = {}; let first;
  for (const q of F.questions) {
    if (q.type === "section") continue;
    const box = document.getElementById(`q-${q.id}`), on = [...box.querySelectorAll("input:checked")].map((i) => Number(i.value));
    const v = q.type === "multi" ? (on.length ? on : null) : q.type === "rating" || q.type === "choice" ? on[0] ?? null : box.querySelector("[name]").value.trim() || null;
    if (v == null && q.required) { box.classList.add("missing"); first ||= box; }
    if (v != null) answers[q.id] = v;
  }
  if (first) { msg.textContent = "ยังตอบข้อที่จำเป็นไม่ครบ"; first.scrollIntoView({ block: "center" }); return; }
  const btn = $("#send"); btn.disabled = true; btn.textContent = "กำลังส่ง…";
  try {
    done(await api(`/api/survey/f/${slug}`, "POST", { audience: aud, name: $("#name")?.value, email: $("#email")?.value, student_id: Number($("#student")?.value) || undefined, student_code: $("#code")?.value, answers }));
  } catch (x) { msg.innerHTML = esc(x.message) + (x.status === 409 ? ' <a href="/survey/check">ค้นหาเกียรติบัตร</a>' : ""); btn.disabled = false; btn.textContent = "ส่งคำตอบ"; }
}
function done(r) {
  const score = r.max ? `<p>คะแนนของคุณ <b>${r.score}/${r.max}</b></p>` : "";
  let cert = "";
  if (r.passed === false) cert = `<p class="err">ยังไม่ผ่านเกณฑ์ ${F.pass}%</p>${r.retake ? '<button class="primary" id="again">ทำใหม่อีกครั้ง</button>' : ""}`;
  else if (r.cert === "issued") cert = `<p>${F.mail && r.email ? `ระบบกำลังส่งเกียรติบัตรไปที่ <b>${esc(r.email)}</b> หากไม่พบให้ดูในจดหมายขยะ` : `ดาวน์โหลดเกียรติบัตรได้ที่ปุ่มด้านล่าง หรือค้นหาด้วยชื่อภายหลังที่<a href="/survey/check">หน้าค้นหาเกียรติบัตร</a>${aud === "staff" ? " และดูได้ในหน้าบัญชีของฉัน" : ""}`}</p><a class="btn primary" href="/c/${r.token}.pdf" target="_blank" rel="noopener">ดาวน์โหลดเกียรติบัตร</a>`;
  else if (r.cert === "pending") cert = `<p>เกียรติบัตรจะออกให้หลังผู้ดูแลอนุมัติ${F.mail && r.email ? ` และส่งไปที่ <b>${esc(r.email)}</b>` : ' ค้นหาได้ที่<a href="/survey/check">หน้าค้นหาเกียรติบัตร</a>'}</p>`;
  app.innerHTML = `<div class="card"><h1>ส่งคำตอบแล้ว ขอบคุณ</h1>${score}${cert}</div>`;
  scrollTo(0, 0);
  if ($("#again")) $("#again").onclick = render;
}
try { F = await api(`/api/survey/f/${slug}`); render(); } catch (x) { app.innerHTML = `<div class="card"><p class="err">${esc(x.message)}</p></div>`; }
