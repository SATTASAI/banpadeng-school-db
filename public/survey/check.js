import { api, esc } from "/survey/common.js";
const $ = (id) => document.getElementById(id);
$("s").onsubmit = async (e) => {
  e.preventDefault();
  $("r").innerHTML = '<p class="mute">กำลังค้นหา…</p>';
  try {
    const { results } = await api("/api/survey/check", "POST", { q: $("q").value });
    $("r").innerHTML = results.length ? results.map((c) => `<div class="card"><b>${esc(c.title)}</b><br>${esc(c.name)}<br><span class="mute">เลขที่ ${esc(c.serial)} · ${esc(c.issued_at)}</span><div class="row" style="margin-top:8px"><a class="btn" href="/c/${c.token}">เปิดเกียรติบัตร</a></div></div>`).join("")
      : '<p class="card">ไม่พบเกียรติบัตร ตรวจตัวสะกดและคำนำหน้าชื่ออีกครั้ง</p>';
  } catch (x) { $("r").innerHTML = `<p class="err">${esc(x.message)}</p>`; }
};
