// ยืม-คืนสื่อ: รายการสื่อ + ตัวอย่าง · ขอยืม · ผู้ดูแลสแกน QR กดให้ยืม/รับคืน (docs/media-loans.md)
(()=>{
'use strict';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API='/api/media-loans';
let data=null,tab='items',openItem=null;
const thDate=v=>{if(!v)return '–';const [y,m,d]=String(v).slice(0,10).split('-').map(Number);return `${d}/${m}/${y+543}`};
const thTime=v=>v?new Date(v.replace(' ','T')+'Z').toLocaleString('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'}):'–';
const isLate=l=>l.status==='borrowed'&&l.due_date<data.today;
const statusOf=l=>isLate(l)?['late','เกินกำหนดคืน']:({requested:['wait','รอรับของ'],borrowed:['out','กำลังยืม'],returned:['','คืนแล้ว'],rejected:['off','ไม่อนุมัติ'],cancelled:['off','ยกเลิก']})[l.status];
const fileUrl=f=>`${API}/files/${f.id}`,isImg=f=>f.mime_type.startsWith('image/');
function err(m){$('error').textContent=m||'';$('error').style.display=m?'block':'none';if(m)$('ok').hidden=true}
function ok(m){err('');$('ok').textContent=m;$('ok').hidden=!m}
async function act(fn){try{await fn()}catch(e){if($('dlg').open)alert(e.message);else err(e.message)}}

async function load(){
  try{data=await apiRequest(API)}
  catch(e){if(e.status===401){location.href='/login.html?next='+encodeURIComponent(location.pathname+location.search);return false}err(e.message);$('view').innerHTML='';return false}
  $('addBtn').hidden=$('labelBtn').hidden=!data.can_manage;document.querySelector('[data-tab="all"]').hidden=!data.view_all;
  const cat=$('fCat').value;$('fCat').innerHTML='<option value="">ทุกหมวด</option>'+data.categories.map(c=>`<option${c===cat?' selected':''}>${esc(c)}</option>`).join('');
  render();return true;
}
function avail(i){return i.available>0?`<span class="ml-chip">ว่าง ${i.available}/${i.quantity}</span>`:'<span class="ml-chip off">ไม่ว่าง</span>'}
function loanCard(l,manage){
  const [cls,label]=statusOf(l),own=Number(l.borrower_id)===data.user_id;
  return `<article class="ml-loan${(manage&&l.status==='requested')||isLate(l)?' dot':''}"><b>${esc(l.item_name)} × ${l.quantity}</b><span class="ml-chip ${cls}">${label}</span>
   <span>ผู้ยืม: ${esc(l.borrower_name)}</span><span>${l.status==='requested'?`ขอยืม ${thTime(l.requested_at)}`:l.borrowed_at?`ยืม ${thTime(l.borrowed_at)}`:`ขอยืม ${thTime(l.requested_at)}`} · กำหนดคืน ${thDate(l.due_date)}</span>
   ${l.returned_at?`<span>คืน ${thTime(l.returned_at)}</span>`:''}${l.purpose?`<small>ใช้สำหรับ: ${esc(l.purpose)}</small>`:''}${l.lent_by_name?`<small>ผู้ให้ยืม: ${esc(l.lent_by_name)}${l.received_by_name?` · ผู้รับคืน: ${esc(l.received_by_name)}`:''}</small>`:''}${l.return_note||l.close_reason?`<small>หมายเหตุ: ${esc(l.return_note||l.close_reason)}</small>`:''}
   ${manage&&l.status==='requested'?`<div class="ml-acts"><button type="button" class="btn btn-primary" data-act="lend" data-loan="${l.id}">ให้ยืม</button><button type="button" class="btn" data-act="reject" data-loan="${l.id}">ไม่อนุมัติ</button></div>`:''}
   ${manage&&l.status==='borrowed'?`<div class="ml-acts"><button type="button" class="btn btn-primary" data-act="return" data-loan="${l.id}">รับคืน</button></div>`:''}
   ${own&&l.status==='requested'?`<div class="ml-acts"><button type="button" class="btn" data-act="cancel" data-loan="${l.id}">ยกเลิกคำขอของฉัน</button></div>`:''}</article>`;
}
function render(){
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));
  $('fCat').hidden=tab!=='items';$('fStatus').hidden=tab==='items';
  const q=$('q').value.trim().toLowerCase(),hit=(...v)=>!q||v.some(x=>String(x||'').toLowerCase().includes(q));
  if(tab==='items'){
    const cat=$('fCat').value,list=data.items.filter(i=>(!cat||i.category===cat)&&hit(i.name,i.description,i.code,i.location));
    $('view').innerHTML=list.length?`<div class="ml-grid">${list.map(i=>{const img=i.files.find(isImg);return `<button type="button" class="ml-item" data-item="${i.id}"><span class="ml-pic">${img?`<img src="${fileUrl(img)}" alt="" loading="lazy">`:'ไม่มีภาพ'}</span><span class="ml-info"><b>${esc(i.name)}</b><small>${esc(i.category)}</small>${avail(i)}</span></button>`}).join('')}</div>`
      :`<div class="tw-empty">${data.items.length?'ไม่พบสื่อตามที่ค้นหา':data.can_manage?'ยังไม่มีสื่อ กด “+ เพิ่มสื่อ” เพื่อเริ่มทะเบียน':'ยังไม่มีสื่อในทะเบียน'}</div>`;
    return;
  }
  const st=$('fStatus').value,manage=tab==='all'&&data.can_manage;
  const list=[...data.active,...data.history].filter(l=>(tab==='all'||Number(l.borrower_id)===data.user_id)&&hit(l.item_name,l.borrower_name,l.item_code)&&(!st||(st==='late'?isLate(l):st==='closed'?['rejected','cancelled'].includes(l.status):l.status===st)));
  const group=(title,rows)=>rows.length?`<h2 class="ml-h">${title} (${rows.length})</h2><div class="ml-list">${rows.map(l=>loanCard(l,manage)).join('')}</div>`:'';
  $('view').innerHTML=group('รอรับของ',list.filter(l=>l.status==='requested'))+group('ยังไม่คืน',list.filter(l=>l.status==='borrowed'))+group('ประวัติ',list.filter(l=>!['requested','borrowed'].includes(l.status)))||'<div class="tw-empty">ยังไม่มีรายการ</div>';
}

// ---------- รายละเอียดสื่อ ----------
function showDialog(html){$('dlgBody').innerHTML=html;if(!$('dlg').open)$('dlg').showModal();$('dlgBody').scrollTop=0}
const top=t=>`<div class="ml-top"><h2>${esc(t)}</h2><button type="button" class="btn" data-close>ปิด</button></div>`;
function showItem(id){
  const i=data.items.find(x=>x.id===id);if(!i)return;openItem=id;
  const loans=data.active.filter(l=>l.item_id===id&&(data.can_manage||Number(l.borrower_id)===data.user_id)),due=new Date(Date.parse(data.today)+data.loan_days*864e5).toISOString().slice(0,10);
  showDialog(`${top(i.name)}
   ${i.files.length?`<div class="ml-shots${i.files.length>1?' many':''}">${i.files.map(f=>`<div class="ml-shot">${isImg(f)?`<img src="${fileUrl(f)}" alt="${esc(f.file_name)}" data-zoom>`:`<button type="button" class="btn" data-pdf="${f.id}">เปิดดู PDF: ${esc(f.file_name)}</button>`}</div>`).join('')}</div>`:'<div class="ml-hint">ยังไม่มีภาพตัวอย่าง</div>'}
   <dl class="ml-dl"><dt>หมวด</dt><dd>${esc(i.category)}</dd><dt>คงเหลือ</dt><dd>${avail(i)}</dd><dt>ที่เก็บ</dt><dd>${esc(i.location||'–')}</dd><dt>รายละเอียด</dt><dd>${esc(i.description||'–')}</dd><dt>รหัส</dt><dd>${esc(i.code)}</dd></dl>
   ${loans.length?`<div class="ml-list">${loans.map(l=>loanCard(l,data.can_manage)).join('')}</div>`:''}
   ${i.available>0?`<form class="ml-box" id="reqForm"><h3>ขอยืมสื่อนี้</h3><div class="ml-form"><label>จำนวน<input type="number" name="quantity" min="1" max="${i.available}" value="1" required></label><label>กำหนดคืน<input type="date" name="due_date" min="${data.today}" value="${due}" required></label><label class="full">ใช้สำหรับ (ไม่บังคับ)<input name="purpose" maxlength="300" placeholder="เช่น วิชาภาษาไทย ป.2"></label><button class="btn btn-primary full">ขอยืม</button></div></form>`:'<div class="ml-hint">สื่อนี้ถูกยืมหรือขอยืมครบจำนวนแล้ว</div>'}
   ${data.can_manage?`<div class="ml-acts"><button type="button" class="btn" data-edit="${id}">แก้ไขสื่อ</button><a class="btn" target="_blank" href="${API}/labels?ids=${id}">พิมพ์ QR</a><button type="button" class="btn" data-remove="${id}">ลบสื่อ</button></div>`:''}`);
  const form=$('reqForm');if(form)form.onsubmit=e=>{e.preventDefault();act(async()=>{await apiRequest(`${API}/items/${id}/request`,{method:'POST',body:Object.fromEntries(new FormData(form))});await load();$('dlg').close();tab='mine';render();ok('ส่งคำขอยืมแล้ว รับของได้ที่ผู้ดูแลสื่อ')})};
}
function editItem(id){
  const i=data.items.find(x=>x.id===id),room=data.max_files-(i?.files.length||0);openItem=null;
  showDialog(`${top(i?'แก้ไขสื่อ':'เพิ่มสื่อ')}
   ${i?.files.length?`<div class="ml-shots many">${i.files.map(f=>`<div class="ml-shot">${isImg(f)?`<img src="${fileUrl(f)}" alt="${esc(f.file_name)}">`:esc(f.file_name)}<button type="button" class="x" data-del-file="${f.id}" aria-label="ลบไฟล์">×</button></div>`).join('')}</div>`:''}
   <form class="ml-form" id="itemForm"><label class="full">ชื่อสื่อ *<input name="name" maxlength="200" required value="${esc(i?.name)}"></label>
   <label>หมวด *<select name="category" required>${data.categories.map(c=>`<option${c===i?.category?' selected':''}>${esc(c)}</option>`).join('')}</select></label><label>จำนวน (ชิ้น/ชุด) *<input type="number" name="quantity" min="1" max="9999" required value="${i?.quantity||1}"></label>
   <label class="full">ที่เก็บ<input name="location" maxlength="200" value="${esc(i?.location)}" placeholder="เช่น ห้องสื่อ ชั้น 2"></label><label class="full">รายละเอียด<textarea name="description" rows="3" maxlength="2000">${esc(i?.description)}</textarea></label>
   ${room>0?`<label class="full">ภาพ/PDF ตัวอย่าง (เพิ่มได้อีก ${room} ไฟล์ ไฟล์ละ 20 MB)<input type="file" name="files" multiple accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"></label>`:''}<button class="btn btn-primary full">บันทึก</button></form>`);
  const form=$('itemForm');form.onsubmit=e=>{e.preventDefault();act(async()=>{
    const fd=new FormData(form),files=fd.getAll('files').filter(f=>f.size);
    if(files.length>room)throw Error(`เพิ่มได้อีกไม่เกิน ${room} ไฟล์`);
    let target=id;
    if(i){fd.delete('files');await apiRequest(`${API}/items/${id}`,{method:'PATCH',body:Object.fromEntries(fd)});
      if(files.length){const up=new FormData();files.forEach(f=>up.append('files',f));await apiRequest(`${API}/items/${id}/files`,{method:'POST',body:up,timeoutMs:180000})}}
    else{const r=await apiRequest(`${API}/items`,{method:'POST',body:fd,timeoutMs:180000});target=r.id;if(r.warning)alert(r.warning)}
    await load();showItem(target);ok('บันทึกสื่อแล้ว')})};
}
async function loanAction(id,action){
  const body={action};
  if(action==='reject'){body.note=prompt('เหตุผลที่ไม่อนุมัติ');if(!body.note?.trim())return}
  if(action==='return'){const n=prompt('หมายเหตุสภาพสื่อ (เว้นว่างได้) แล้วกดตกลงเพื่อรับคืน','');if(n===null)return;body.note=n}
  if(action==='cancel'&&!confirm('ยกเลิกคำขอยืมนี้?'))return;
  await act(async()=>{await apiRequest(`${API}/loans/${id}`,{method:'PATCH',body});const keep=$('dlg').open&&openItem;await load();if(keep)showItem(keep);
    ok({lend:'บันทึกการยืมแล้ว',return:'บันทึกรับคืนแล้ว',reject:'บันทึกไม่อนุมัติแล้ว',cancel:'ยกเลิกคำขอแล้ว'}[action])});
}

// ---------- สแกน QR ----------
let stream=null,scanning=0;
const loadJsQR=()=>window.jsQR?Promise.resolve():new Promise((done,no)=>{const s=document.createElement('script');s.src='/js/jsqr.min.js';s.onload=done;s.onerror=()=>no(Error('โหลดตัวอ่าน QR ไม่สำเร็จ'));document.head.append(s)});
function codeFrom(text){const v=String(text||'').trim();try{const u=new URL(v);if(/\/media-loans(\.html)?$/.test(u.pathname))return u.searchParams.get('code')}catch{}return /^[2-9A-Z]{10}$/i.test(v)?v:null}
function useCode(text){
  const code=codeFrom(text),i=code&&data.items.find(x=>x.code===code.toUpperCase());
  if(!i){$('scanMsg').textContent='ไม่พบสื่อจาก QR นี้ในทะเบียน';return false}
  stopScan();$('scanDlg').close();showItem(i.id);return true;
}
function stopScan(){scanning++;stream?.getTracks().forEach(t=>t.stop());stream=null;$('video').srcObject=null}
function decode(source,w,h){const c=document.createElement('canvas'),k=Math.min(1,900/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(source,0,0,c.width,c.height);return window.jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height)?.data}
async function startScan(){
  stopScan();const run=scanning;$('scanMsg').textContent='กำลังเปิดกล้อง…';$('cam').hidden=false;$('codeInput').value='';if(!$('scanDlg').open)$('scanDlg').showModal();
  try{
    await loadJsQR();if(!navigator.mediaDevices?.getUserMedia)throw Error('no camera');
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});
    if(run!==scanning||!$('scanDlg').open){s.getTracks().forEach(t=>t.stop());return}
    stream=s;const v=$('video');v.srcObject=s;await v.play();$('scanMsg').textContent='วาง QR ให้อยู่ในกรอบ';
    const tick=()=>{if(run!==scanning)return;if(v.videoWidth){const t=decode(v,v.videoWidth,v.videoHeight);if(t&&useCode(t))return}setTimeout(tick,180)};tick();
  }catch{if(run===scanning){stopScan();$('cam').hidden=true;$('scanMsg').textContent='เปิดกล้องไม่ได้ ใช้การถ่ายภาพ QR หรือพิมพ์รหัสแทน'}}
}
$('scanFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{await loadJsQR();const img=new Image(),url=URL.createObjectURL(f);img.src=url;await img.decode();const t=decode(img,img.naturalWidth,img.naturalHeight);URL.revokeObjectURL(url);if(t)useCode(t);else $('scanMsg').textContent='อ่าน QR จากภาพไม่ได้ ลองถ่ายให้ใกล้และชัดขึ้น'}
  catch{$('scanMsg').textContent='อ่านภาพไม่สำเร็จ ลองใหม่อีกครั้ง'}};
$('codeForm').onsubmit=e=>{e.preventDefault();useCode($('codeInput').value)};
$('scanClose').onclick=()=>$('scanDlg').close();$('scanDlg').addEventListener('close',stopScan);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream)$('scanDlg').close()});

$('scanBtn').onclick=()=>{if(data)startScan()};$('addBtn').onclick=()=>editItem(null);$('labelBtn').onclick=()=>{if(!window.open(`${API}/labels`,'_blank'))location.href=`${API}/labels`};
document.querySelector('.ml-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b&&data){tab=b.dataset.tab;render()}};
for(const id of ['q','fCat','fStatus'])$(id).addEventListener('input',()=>data&&render());
$('dlg').addEventListener('close',()=>{openItem=null});
$('lightbox').onclick=()=>{$('lightbox').hidden=true;$('dlg').append($('lightbox'))};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-item],[data-close],[data-act],[data-edit],[data-remove],[data-del-file],[data-pdf],[data-zoom]');if(!b)return;const d=b.dataset;
  if(d.item)showItem(Number(d.item));
  else if('close' in d)$('dlg').close();
  else if('zoom' in d){$('lightImg').src=b.src;$('dlg').append($('lightbox'));$('lightbox').hidden=false}
  else if(d.act)loanAction(Number(d.loan),d.act);
  else if(d.edit)editItem(Number(d.edit));
  else if(d.pdf){const u=`${API}/files/${d.pdf}`,v='ontouchstart' in window||navigator.maxTouchPoints>0?'/doc-view.html?src='+encodeURIComponent(u):u;if(!window.open(v,'_blank'))location.href=v}
  else if(d.delFile){if(confirm('ลบไฟล์นี้? (ย้ายไปถังขยะ Google Drive)'))act(async()=>{const id=data.items.find(i=>i.files.some(f=>f.id===Number(d.delFile)))?.id;await apiRequest(`${API}/files/${d.delFile}`,{method:'DELETE'});await load();editItem(id)})}
  else if(d.remove){const reason=prompt('เหตุผลที่ลบสื่อนี้ (ประวัติยืม-คืนยังอยู่)');if(reason?.trim())act(async()=>{await apiRequest(`${API}/items/${d.remove}`,{method:'DELETE',body:{reason}});await load();$('dlg').close();ok('ลบสื่อแล้ว')})}
});
// เปิดจาก QR ด้วยกล้องมือถือ (?code=) หรือจากแจ้งเตือน (?view=mine|all)
load().then(loaded=>{if(!loaded)return;const p=new URLSearchParams(location.search),code=p.get('code'),view=p.get('view');
  if(view==='mine'||(view==='all'&&data.view_all)){tab=view;render()}
  if(code){const i=data.items.find(x=>x.code===code.toUpperCase());if(i)showItem(i.id);else err('ไม่พบสื่อจาก QR นี้ในทะเบียน')}});
})();
