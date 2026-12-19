/* คำสั่งมอบหมายปฏิบัติงาน — แบบคำสั่งแต่งตั้งของโรงเรียน (ครุฑ · หัวคำสั่ง · เรื่อง · แถบดอกจัน · ย่อหน้า · คณะกรรมการ · รายชื่อ 3 ช่อง · ลงนาม)
   เลขไทยทั้งฉบับ · ฟอนต์ TH SarabunIT๙ (Word ใช้ฟอนต์ที่ติดตั้งในเครื่อง; PDF ฝังไฟล์ /fonts/THSarabunIT9-*.ttf ถ้ามี ไม่มีใช้ TH Sarabun PSK ที่หน้าตาเหมือนกัน)
   ใช้ร่วม: หน้าเว็บ (ตัวอย่าง/ส่งออก) และ test (node vm) */
(function(root){
 'use strict';
 const FONT='TH SarabunIT๙';
 const TH='๐๑๒๓๔๕๖๗๘๙';
 const th=v=>String(v??'').replace(/\d/g,d=>TH[d]);
 const xml=v=>String(v??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const compact=v=>String(v||'').replace(/\s+/g,'');

 // ---------- ลำดับขั้น ----------
 // หน้าที่ในคณะ: ที่ปรึกษา → ประธาน → รองประธาน → กรรมการ → เลขานุการ → ผู้ช่วยเลขานุการ
 function roleOrder(role){const r=compact(role);if(/ที่ปรึกษา/.test(r))return 0;if(/รองประธาน/.test(r))return 2;if(/ประธาน/.test(r))return 1;if(/ผู้ช่วยเลขา/.test(r))return 5;if(/เลขา/.test(r))return 4;return 3;}
 // ตำแหน่ง: ผอ. → รอง ผอ. → ครู (ตามวิทยฐานะ) → ครูผู้ช่วย → ครูอัตราจ้าง → ครูพิเศษสอน → ครูพี่เลี้ยง → บุคลากรทางการศึกษา/ธุรการ → อื่น ๆ (นักการภารโรง ฯลฯ) ตามคำสั่งของโรงเรียน
 function positionOrder(p){
  const t=compact(`${p.order_position||''} ${p.position||''} ${p.academic_rank||''}`);
  if(/รอง(ผู้อำนวยการ|ผอ)/.test(t))return 1;
  if(/ผู้อำนวยการ|ผอ\./.test(t)||p.personnel_type==='executive')return 0;
  if(/พิเศษสอน/.test(t))return 4.5;
  if(/พี่เลี้ยง/.test(t))return 4.7;
  if(p.personnel_type==='education_staff'||/บุคลากรทางการศึกษา|ธุรการ|เจ้าหน้าที่/.test(t))return 5;
  if(p.personnel_type==='contractor'||/อัตราจ้าง|พนักงานราชการ/.test(t))return 4;
  if(/ครูผู้ช่วย/.test(t))return 3;
  if(/ครู/.test(t)||p.personnel_type==='teacher')return 2;
  return 6;
 }
 // วิทยฐานะ: เชี่ยวชาญพิเศษ (คศ.๕) → เชี่ยวชาญ (คศ.๔) → ชำนาญการพิเศษ (คศ.๓) → ชำนาญการ (คศ.๒) → ไม่มี (คศ.๑)
 function rankOrder(p){
  const t=compact(`${p.order_position||''} ${p.position||''} ${p.academic_rank||''}`).replace(/[๐-๙]/g,d=>TH.indexOf(d)).replace(/ค\.ศ\.?/g,'คศ.');
  const k=t.match(/คศ\.?([1-5])/);if(k)return 5-Number(k[1]);
  if(/เชี่ยวชาญพิเศษ/.test(t))return 0;if(/เชี่ยวชาญ/.test(t))return 1;if(/ชำนาญการพิเศษ/.test(t))return 2;if(/ชำนาญการ/.test(t))return 3;return 4;
 }
 // เรียงรายชื่อในกลุ่ม: หน้าที่ในคณะ → ตำแหน่ง → วิทยฐานะ (คศ.) → ลำดับเดิม (คงลำดับที่จัดเองไว้เมื่อขั้นเท่ากัน)
 // ใช้ "ตำแหน่งที่แสดงในคำสั่ง" เป็นหลัก (เห็นอย่างไรเรียงอย่างนั้น) · ช่องตำแหน่งว่างจึงใช้ข้อมูลทะเบียนบุคลากร
 // (เดิมรวมข้อมูลทะเบียนเข้าไปด้วย ประเภทบุคลากร/ตำแหน่งในทะเบียนที่ไม่ตรงกับที่แสดงทำให้ คศ. ไม่เรียง)
 function sortMembers(members,personnelById){
  const info=m=>{const text=String(m.position||'').trim();if(text)return {order_position:text};const p=m.personnel_id&&personnelById?personnelById.get(Number(m.personnel_id)):null;return p?{...p}:{};};
  return members.map((m,i)=>({m,i,k:[roleOrder(m.role),positionOrder(info(m)),rankOrder(info(m))]}))
   .sort((a,b)=>a.k[0]-b.k[0]||a.k[1]-b.k[1]||a.k[2]-b.k[2]||a.i-b.i).map(x=>x.m);
 }

 // ---------- ข้อความ ----------
 const MONTHS=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
 function thaiDate(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(v||''))return '..........  ..............................  ..........';const [y,m,d]=v.split('-').map(Number);return th(`${d} ${MONTHS[m-1]} ${y+543}`);}
 const paragraphs=v=>String(v||'').split(/\n+/).map(s=>s.trim()).filter(Boolean);
 // หน้าที่: แสดงเป็น "มีหน้าที่ … ประกอบด้วย" (ตัดคำซ้ำถ้าผู้ใช้พิมพ์มาเอง)
 function dutyText(d){let t=String(d||'').trim();if(!t)return '';t=t.replace(/^มีหน้าที่\s*/,'').replace(/\s*ประกอบด้วย\s*$/,'');return ' มีหน้าที่ '+t+' ประกอบด้วย';}
 function model(c){
  c=c||{};
  const sections=(c.sections||[]).map((s,i)=>({title:th(`${i+1}. ${s.title||''}`),duty:th(dutyText(s.duty)),
   groups:(s.groups||[]).filter(g=>g.title||(g.members||[]).length).map(g=>({title:th(g.title||''),rows:(g.members||[]).filter(m=>m.name).map((m,j)=>({name:th(`${j+1}. ${m.name}`),position:th(m.position||''),role:th(m.role||'')}))}))}));
  return {heading:th(c.heading||'คำสั่งแต่งตั้งโรงเรียนบ้านป่าเด็ง'),number:c.number?th('ที่ '+c.number):'',subject:th(c.title||''),
   preamble:paragraphs(c.preamble).map(th),purpose:paragraphs(c.purpose).map(th),sections,closing:paragraphs(c.closing).map(th),
   effective:th(c.effective||''),announce:th(`${c.announce_label||'ประกาศ ณ วันที่'}  ${thaiDate(c.announce_date)}`),
   signer:th(c.signer_name?`( ${c.signer_name} )`:'(........................................)'),signerPosition:th(c.signer_position||'ผู้อำนวยการโรงเรียนบ้านป่าเด็ง')};
 }
 const STARS='*'.repeat(78);

 // ---------- เค้าโครงหน้า (pt) ตามแบบ: ขอบซ้าย 2.5 ซม. ขวา 1.5 ซม. ----------
 const L={left:70.9,right:42.5,top:36,bottom:50,width:481.9,indent:33,member:52,pos:212,role:375,closeIndent:41,announce:90,signLeft:150,signRight:52,size:16};

 // ประมาณความกว้างอักษร TH Sarabun (หน่วย em) — ใช้ย่อขนาดเมื่อชื่อ/ตำแหน่งยาวเกินช่อง
 function em(text){let w=0;for(const ch of String(text??'')){const c=ch.codePointAt(0);
  if(c===0xE31||(c>=0xE34&&c<=0xE3A)||(c>=0xE47&&c<=0xE4E)||c===0x200b)continue;
  w+=ch===' '?.216:ch==='.'?.162:/[0-9๐-๙]/.test(ch)?.362:'()'.includes(ch)?.19:ch==='/'?.27:ch==='เ'?.203:'โใไ'.includes(ch)?.24:'าำ'.includes(ch)?.316:ch==='แ'?.377:c>=0xE00&&c<=0xE7F?.41:c<128?.45:.5;}return w;}
 const fitSize=(text,width,measure)=>{const w=measure?measure(text)/L.size:em(text);if(!w)return L.size;return Math.max(11,Math.min(L.size,Math.floor((width-3)/w*2)/2));};
 // pdfmake ตัดบรรทัดได้เฉพาะที่ช่องว่าง และฟอนต์ไทยไม่มีอักขระ zero-width space → ตัดบรรทัดเองตามคำ (Intl.Segmenter) แล้วใส่ \n
 // measure(text,bold) = ความกว้างจริง (pt ที่ขนาด 16) จาก canvas + ฟอนต์ที่ฝัง · ไม่มี = ประมาณจาก em()
 const words=t=>{try{return [...new Intl.Segmenter('th',{granularity:'word'}).segment(t)].map(x=>x.segment);}catch{return String(t).split(/(?<=\s)/);}};
 function wrapRuns(runs,width,indent,measure){
  const mw=measure||((t,b)=>em(t)*L.size*(b?1.04:1)),out=[];let used=indent,limit=width*0.985;
  for(const r of runs){let buf='';for(const w of words(String(r.text||''))){
   const ww=mw(w,r.bold);
   if(used+ww>limit&&used>0&&!/^\s+$/.test(w)){buf=buf.replace(/\s+$/,'');buf+='\n';used=0;}
   if(used===0&&/^\s+$/.test(w))continue;
   buf+=w;used+=ww;}
   out.push({...r,text:buf});}
  return out;
 }

 // ---------- ตัวอย่าง HTML (หน้า A4) ----------
 function html(c){
  const m=model(c),row=r=>`<div class="ao-row"><span class="n">${esc(r.name)}</span><span class="p">${esc(r.position)}</span><span class="r">${esc(r.role)}</span></div>`;
  return `<div class="ao-paper"><img class="ao-garuda" src="/assets/garuda.png" alt="ตราครุฑ"><p class="c b">${esc(m.heading)}</p>${m.number?`<p class="c">${esc(m.number)}</p>`:''}
<p class="c b">เรื่อง&nbsp;&nbsp;&nbsp;&nbsp;${esc(m.subject)}</p><p class="c stars">${STARS}</p>
${[...m.preamble,...m.purpose].map(p=>`<p class="j i">${esc(p)}</p>`).join('')}
${m.sections.map(s=>`<p class="j i sec"><b>${esc(s.title)}</b>${esc(s.duty)}</p>${s.groups.map(g=>(g.title?`<p class="g"><u>${esc(g.title)}</u></p>`:'')+g.rows.map(row).join('')).join('')}`).join('')}
${m.closing.map(p=>`<p class="j i close">${esc(p)}</p>`).join('')}${m.effective?`<p class="eff">${esc(m.effective)}</p>`:''}
<p class="ann">${esc(m.announce)}</p><div class="sign"><p class="lbl">(ลงชื่อ)</p><p class="c">${esc(m.signer)}</p><p class="c">${esc(m.signerPosition)}</p></div></div>`;
 }

 // ---------- Word (.docx) ----------
 const tw=pt=>Math.round(pt*20);
 function run(t,{bold=false,u=false}={}){return `<w:r><w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:cs="${FONT}" w:eastAsia="${FONT}"/>${bold?'<w:b/><w:bCs/>':''}${u?'<w:u w:val="single"/>':''}<w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r>`;}
 const tab='<w:r><w:tab/></w:r>';
 function para(runs,{jc='left',first=0,left=0,right=0,before=0,after=0,keep=false,tabs=''}={}){
  return `<w:p><w:pPr>${keep?'<w:keepNext/>':''}${tabs?`<w:tabs>${tabs}</w:tabs>`:''}<w:spacing w:before="${before}" w:after="${after}" w:line="240" w:lineRule="auto"/><w:ind w:left="${tw(left)}" w:right="${tw(right)}" w:firstLine="${tw(first)}"/><w:jc w:val="${jc}"/></w:pPr>${runs}</w:p>`;}
 function docxFiles(c,garudaBase64){
  const m=model(c),cx=Math.round(77.67*12700),cy=Math.round(85.04*12700);
  const emblem=`<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="60"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="ตราครุฑ" descr="ตราครุฑ"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="garuda.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rIdGaruda"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  const memberTabs=`<w:tab w:val="left" w:pos="${tw(L.pos)}"/><w:tab w:val="left" w:pos="${tw(L.role)}"/>`;
  let body=emblem+para(run(m.heading,{bold:true}),{jc:'center'})+(m.number?para(run(m.number),{jc:'center'}):'')
   +para(run('เรื่อง    '+m.subject,{bold:true}),{jc:'center'})+para(run(STARS),{jc:'center',after:120});
  for(const p of [...m.preamble,...m.purpose])body+=para(run(p),{jc:'thaiDistribute',first:L.indent});
  for(const s of m.sections){
   body+=para(run(s.title,{bold:true})+run(s.duty),{jc:'thaiDistribute',first:L.indent,before:160,keep:true});
   for(const g of s.groups){
    if(g.title)body+=para(run(g.title,{u:true}),{left:L.member,keep:true});
    g.rows.forEach((r,i)=>{body+=para(run(r.name)+tab+run(r.position)+tab+run(r.role),{left:L.member,tabs:memberTabs,keep:i<1});});
   }
  }
  // ส่วนท้าย (ย่อหน้าปิด → ตำแหน่งผู้ลงนาม) อยู่หน้าเดียวกัน
  const tail=[...m.closing.map(p=>para(run(p),{jc:'thaiDistribute',first:L.indent,before:160,keep:true})),
   m.effective?para(run(m.effective),{left:L.closeIndent,before:120,keep:true}):'',
   para(run(m.announce),{left:L.announce,before:240,keep:true}),
   para(run('(ลงชื่อ)'),{left:L.signLeft-10,before:360,keep:true}),
   para(run(m.signer),{jc:'center',left:L.signLeft,right:L.signRight,keep:true}),
   para(run(m.signerPosition),{jc:'center',left:L.signLeft,right:L.signRight})];
  body+=tail.join('');
  const sect=`<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${tw(L.top)}" w:right="${tw(L.right)}" w:bottom="${tw(L.bottom)}" w:left="${tw(L.left)}" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>`;
  return {
   '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
   '_rels/.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
   'word/_rels/document.xml.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdGaruda" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/garuda.png"/></Relationships>',
   'word/styles.xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:cs="${FONT}" w:eastAsia="${FONT}"/><w:sz w:val="32"/><w:szCs w:val="32"/><w:lang w:val="th-TH" w:bidi="th-TH"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`,
   'word/media/garuda.png':{base64:garudaBase64},
   'word/document.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+sect+'</w:body></w:document>'
  };
 }

 // ---------- PDF (pdfmake) ----------
 function pdfDefinition(c,garudaDataUrl,measure){
  const m=model(c),content=[];
  content.push({image:garudaDataUrl,width:77.67,height:85.04,alignment:'center',margin:[0,0,0,4]},
   {text:m.heading,bold:true,alignment:'center'},...(m.number?[{text:m.number,alignment:'center'}]:[]),
   {text:'เรื่อง    '+m.subject,bold:true,alignment:'center'},{text:STARS,alignment:'center',margin:[0,0,0,6]});
  const para=(runs,extra={})=>({text:wrapRuns(runs,L.width,L.indent,measure),leadingIndent:L.indent,...extra});
  for(const p of [...m.preamble,...m.purpose])content.push(para([{text:p}]));
  const memberRow=r=>({columns:[{width:L.member,text:''},{width:L.pos-L.member,text:r.name,noWrap:true,fontSize:fitSize(r.name,L.pos-L.member,measure)},{width:L.role-L.pos,text:r.position,noWrap:true,fontSize:fitSize(r.position,L.role-L.pos,measure)},{width:'*',text:r.role,noWrap:true,fontSize:fitSize(r.role,L.width-L.role,measure)}],columnGap:0});
  for(const s of m.sections){
   const head=para([{text:s.title,bold:true},{text:s.duty}],{margin:[0,8,0,0]});
   const first=[head];
   s.groups.forEach((g,gi)=>{
    const lead=[...(g.title?[{text:g.title,decoration:'underline',margin:[L.member,0,0,0]}]:[]),...g.rows.slice(0,2).map(memberRow)];
    if(gi===0)content.push({unbreakable:true,stack:[...first,...lead]});else content.push({unbreakable:true,stack:lead});
    content.push(...g.rows.slice(2).map(memberRow));
   });
   if(!s.groups.length)content.push(head);
  }
  content.push({unbreakable:true,stack:[
   ...m.closing.map(p=>para([{text:p}],{margin:[0,8,0,0]})),
   ...(m.effective?[{text:m.effective,margin:[L.closeIndent,6,0,0]}]:[]),
   {text:m.announce,margin:[L.announce,12,0,0]},
   {text:'(ลงชื่อ)',margin:[L.signLeft-10,20,0,0]},
   {text:m.signer,alignment:'center',margin:[L.signLeft,0,L.signRight,0]},
   {text:m.signerPosition,alignment:'center',margin:[L.signLeft,0,L.signRight,0]}]});
  return {pageSize:'A4',pageMargins:[L.left,L.top,L.right,L.bottom],defaultStyle:{font:'Sarabun',fontSize:L.size,lineHeight:0.95},content,
   info:{title:m.subject||'คำสั่ง'}};
 }

 // ---------- ดาวน์โหลด ----------
 const loading=new Map();
 function library(name,url){if(root[name])return Promise.resolve(root[name]);if(!loading.has(name))loading.set(name,new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=()=>resolve(root[name]);s.onerror=()=>{loading.delete(name);s.remove();reject(Error('โหลดเครื่องมือส่งออกไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต'));};document.head.append(s);}));return loading.get(name);}
 function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
 async function base64(url){const r=await fetch(url);if(!r.ok)return null;const b=new Uint8Array(await r.arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s);}
 let fontCache=null;
 async function pdfFonts(){
  if(fontCache)return fontCache;
  const it=await Promise.all(['THSarabunIT9-Regular.ttf','THSarabunIT9-Bold.ttf'].map(n=>base64('/fonts/'+n).catch(()=>null)));
  const names=it.every(Boolean)?['THSarabunIT9-Regular.ttf','THSarabunIT9-Bold.ttf']:['THSarabunPSK-Regular.ttf','THSarabunPSK-Bold.ttf'];
  const data=it.every(Boolean)?it:await Promise.all(names.map(n=>base64('/fonts/'+n)));
  if(!data.every(Boolean))throw Error('โหลดฟอนต์ภาษาไทยไม่สำเร็จ');
  return fontCache={vfs:{[names[0]]:data[0],[names[1]]:data[1]},normal:names[0],bold:names[1]};
 }
 const fileName=c=>('คำสั่ง-'+String(c.title||'มอบหมายงาน').replace(/[\\/:*?"<>|&#']/g,' ').replace(/\s+/g,' ').trim()).slice(0,150);
 async function exportFile(format,c,measure){
  const g=await base64('/assets/garuda.png');if(!g)throw Error('โหลดตราครุฑไม่สำเร็จ กรุณาลองใหม่');
  if(format==='docx'){
   const Zip=await library('JSZip','https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'),zip=new Zip();
   for(const [path,v] of Object.entries(docxFiles(c,g)))typeof v==='object'?zip.file(path,v.base64,{base64:true}):zip.file(path,v);
   download(await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),fileName(c)+'.docx');return;
  }
  if(format!=='pdf')throw Error('รูปแบบไฟล์ไม่ถูกต้อง');
  const pdf=await library('pdfMake','/js/pdfmake.min.js'),f=await pdfFonts();
  pdf.vfs={...(pdf.vfs||{}),...f.vfs};pdf.fonts={...(pdf.fonts||{}),Sarabun:{normal:f.normal,bold:f.bold,italics:f.normal,bolditalics:f.bold}};
  const blob=await new Promise((resolve,reject)=>{try{pdf.createPdf(pdfDefinition(c,'data:image/png;base64,'+g,measure)).getBlob(resolve);}catch(e){reject(e);}});
  download(blob,fileName(c)+'.pdf');
 }
 root.AssignmentOrderExport={th,model,html,docxFiles,pdfDefinition,exportFile,sortMembers,roleOrder,positionOrder,rankOrder,thaiDate,wrapRuns,L,STARS};
})(typeof window==='undefined'?globalThis:window);
