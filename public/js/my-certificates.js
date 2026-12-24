// เกียรติบัตรของฉัน — แกลเลอรีในหน้าบัญชีของฉัน (เห็นเฉพาะเจ้าของ)
(() => {
  const root = document.getElementById("myCertificates"); if (!root) return;
  const API = "/api/my-certificates", PAGE = 12, esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r = root) => r.querySelector(s), day = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
  let list = [], cats = [], cat = "", shown = PAGE;
  async function call(path, opt = {}) {
    let res; try { res = await fetch(API + path, opt); } catch { throw new Error("เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่"); }
    const d = await res.json().catch(() => ({})); if (!res.ok) throw new Error(d.error || "เกิดข้อผิดพลาด กรุณาลองใหม่"); return d;
  }
  const note = (t, err) => { const m = $("#mcMsg"); m.textContent = t; m.className = `message${t ? " visible" : ""}${err ? " error" : ""}`; };

  /* ภาพตัวอย่าง: ใช้ภาพย่อที่เก็บไว้ ถ้ายังไม่มีจึงย่อจากไฟล์จริงทีละใบ */
  let pdfjs, chain = Promise.resolve();
  const loadPdf = () => (pdfjs ??= new Promise((ok, no) => { const s = Object.assign(document.createElement("script"), { src: "/vendor/ocr/pdf.min.js", onload: () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/ocr/pdf.worker.min.js"; ok(window.pdfjsLib); }, onerror: () => { pdfjs = null; s.remove(); no(new Error("pdf")); } }); document.head.append(s); }));
  async function shrink(blob) {
    const c = document.createElement("canvas"), g = c.getContext("2d"), W = 560;
    if (blob.type === "application/pdf") {
      const lib = await loadPdf(), task = lib.getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false }), page = await (await task.promise).getPage(1), v1 = page.getViewport({ scale: 1 }), v = page.getViewport({ scale: W / v1.width });
      c.width = Math.round(v.width); c.height = Math.round(v.height); await page.render({ canvasContext: g, viewport: v }).promise; task.destroy();
    } else {
      const u = URL.createObjectURL(blob), im = new Image();
      try { im.src = u; await im.decode(); c.width = W; c.height = Math.round(W * im.naturalHeight / im.naturalWidth); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); } finally { URL.revokeObjectURL(u); }
    }
    return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.82));
  }
  const see = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { see.unobserve(e.target); fillThumb(e.target); } }), { rootMargin: "200px" });
  function fillThumb(box) {
    const c = list.find((x) => x.id === Number(box.dataset.id)); if (!c) return;
    const put = (src) => { const im = new Image(); im.alt = ""; im.src = src; box.replaceChildren(im); };
    if (c.thumb) return put(`${API}/${c.id}/thumb`);
    chain = chain.then(async () => {
      const res = await fetch(`${API}/${c.id}/file`); if (!res.ok) throw new Error("file");
      const t = await shrink(await res.blob()); put(URL.createObjectURL(t));
      await call(`/${c.id}/thumb`, { method: "PUT", body: t }).then(() => { c.thumb = true; });
    }).catch(() => { if (!box.querySelector("img")) box.innerHTML = "<span>เปิดภาพตัวอย่างไม่ได้</span>"; });
  }

  function render() {
    const has = cats.filter((k) => list.some((c) => c.category === k)); if (cat && !has.includes(cat)) cat = "";
    const rows = list.filter((c) => !cat || c.category === cat);
    $("#mcChips").innerHTML = list.length ? [["", "ทั้งหมด", list.length], ...has.map((k) => [k, k, list.filter((c) => c.category === k).length])].map(([k, t, n]) => `<button type="button" data-cat="${esc(k)}" aria-pressed="${k === cat}">${esc(t)} <small>${n}</small></button>`).join("") : "";
    $("#mcGrid").innerHTML = rows.slice(0, shown).map((c) => `<article class="mc-item"><button type="button" class="mc-thumb" data-open="${c.id}" data-id="${c.id}" aria-label="เปิด ${esc(c.title)}"><span>กำลังโหลด…</span></button>
      <strong title="${esc(c.title)}">${esc(c.title)}</strong><small>${day(c.issued_on)}${c.issuer ? ` · ${esc(c.issuer)}` : ""}</small><div class="mc-foot"><small class="mc-cat">${esc(c.category)}</small><button type="button" data-edit="${c.id}">แก้ไข</button></div></article>`).join("")
      || `<p class="muted mc-empty">ยังไม่มีเกียรติบัตร เมื่อคุณตอบแบบประเมินของโรงเรียนและได้รับเกียรติบัตร ระบบจะเก็บไว้ที่นี่ให้เอง</p>`;
    $("#mcMore").hidden = rows.length <= shown; $("#mcMore").textContent = `ดูเพิ่มอีก ${rows.length - shown} ใบ`;
    root.querySelectorAll(".mc-thumb").forEach((b) => see.observe(b));
  }
  async function load() { const d = await call(""); list = d.certificates; cats = d.categories; render(); }

  /* หน้าต่างดู / เพิ่ม / แก้ไข */
  const dlg = document.createElement("dialog"); dlg.className = "mc-dlg"; root.append(dlg);
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-x]")) dlg.close(); });
  function open(c) {
    const url = `${API}/${c.id}/file`;
    dlg.innerHTML = `<h3>${esc(c.title)}</h3><p class="muted">${esc(c.category)} · ${day(c.issued_on)}${c.issuer ? ` · ${esc(c.issuer)}` : ""}</p><img class="mc-full" alt="ตัวอย่างเกียรติบัตร" ${c.thumb ? `src="${API}/${c.id}/thumb"` : "hidden"}>
      <p class="muted">${c.in_drive ? "เก็บใน Google Drive แล้ว" : "กำลังรอเก็บลง Google Drive"}</p><div class="mc-act"><button type="button" class="btn" data-x>ปิด</button><button type="button" class="btn" data-e>แก้ไข</button><a class="btn btn-primary" target="_blank" rel="noopener" href="${url}">เปิดไฟล์เต็ม</a></div>`;
    $("[data-e]", dlg).onclick = () => { dlg.close(); form(c); };
    dlg.showModal();
  }
  function form(c) {
    const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    dlg.innerHTML = `<form id="mcForm"><h3>${c ? "แก้ไขรายละเอียด" : "เพิ่มเกียรติบัตร"}</h3>${c ? "" : '<label>ไฟล์ (PDF, JPG, PNG ไม่เกิน 10 MB)<input type="file" name="file" accept="application/pdf,image/jpeg,image/png" required></label>'}
      <label>ชื่อเกียรติบัตร/กิจกรรม<input name="title" required maxlength="200" value="${esc(c?.title)}"></label>
      <label>หมวดหมู่<select name="category">${cats.map((k) => `<option ${k === (c?.category || cat || cats[0]) ? "selected" : ""}>${esc(k)}</option>`).join("")}<option value="+">＋ เพิ่มหมวดใหม่…</option></select></label>
      <label hidden>ชื่อหมวดใหม่<input name="newcat" maxlength="60"></label>
      <label>วันที่ได้รับ<input type="date" name="issued_on" required value="${c?.issued_on || today}"></label><label>หน่วยงานที่ออก (ไม่บังคับ)<input name="issuer" maxlength="200" value="${esc(c?.issuer)}"></label>
      <p class="message" role="alert"></p><div class="mc-act">${c ? '<button type="button" class="btn mc-del">ลบ</button>' : ""}<button type="button" class="btn" data-x>ยกเลิก</button><button class="btn btn-primary">บันทึก</button></div></form>`;
    const f = $("#mcForm", dlg), err = (t) => { const m = $(".message", dlg); m.textContent = t; m.className = "message visible error"; }, save = $("button.btn-primary", dlg);
    f.category.onchange = () => { const on = f.category.value === "+"; f.newcat.parentElement.hidden = !on; f.newcat.required = on; if (on) f.newcat.focus(); };
    if (f.file) f.file.onchange = () => { if (!f.title.value && f.file.files[0]) f.title.value = f.file.files[0].name.replace(/\.[^.]+$/, "").slice(0, 200); };
    f.onsubmit = async (e) => {
      e.preventDefault();
      const d = { title: f.title.value, category: f.category.value === "+" ? f.newcat.value : f.category.value, issued_on: f.issued_on.value, issuer: f.issuer.value }, file = f.file?.files[0];
      if (file && file.size > 10e6) return err("ไฟล์ใหญ่เกิน 10 MB");
      save.disabled = true; save.textContent = "กำลังบันทึก…";
      try {
        if (c) await call(`/${c.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
        else await call("", { method: "POST", headers: { "X-Cert-Meta": encodeURIComponent(JSON.stringify(d)) }, body: file });
        dlg.close(); cat = ""; await load(); note(c ? "บันทึกแล้ว" : "เพิ่มเกียรติบัตรแล้ว");
      } catch (x) { err(x.message); save.disabled = false; save.textContent = "บันทึก"; }
    };
    if (c) $(".mc-del", dlg).onclick = async (e) => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "ยืนยันลบ"; err(`จะเอาออกจากบัญชีและย้ายไฟล์ไปถังขยะของ Google Drive${c.auto ? " ถ้าต้องการใบนี้อีก ให้ล็อกอินทำแบบประเมินซ้ำ" : ""}`); return; }
      b.disabled = true; try { await call(`/${c.id}`, { method: "DELETE" }); dlg.close(); await load(); note("ลบแล้ว"); } catch (x) { err(x.message); b.disabled = false; }
    };
    dlg.showModal();
  }
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const by = (k) => list.find((c) => c.id === Number(b.dataset[k]));
    if (b.dataset.cat != null) { cat = b.dataset.cat; shown = PAGE; render(); } else if (b.dataset.open) open(by("open")); else if (b.dataset.edit) form(by("edit"));
    else if (b.id === "mcAdd") form(); else if (b.id === "mcMore") { shown += PAGE; render(); }
  });
  load().catch((x) => { $("#mcGrid").innerHTML = ""; $("#mcAdd").hidden = true; note(x.message, true); });
})();
