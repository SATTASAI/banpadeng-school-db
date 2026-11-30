// สรุปข้อเสนอแนะ (ไม่ระบุชื่อ) เป็นตาราง PDF / DOCX — ลำดับ · วันที่ได้รับ · ข้อเสนอแนะ (เฉพาะแอดมิน, หน้าบัญชีของฉัน)
(function (root) {
  'use strict';
  const xml = (v) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
  const FS = 14;
  // ความกว้างโดยประมาณของ TH Sarabun PSK (pt) — ใช้ตัดบรรทัดภาษาไทยใน PDF
  function pt(text) {
    let w = 0;
    for (const ch of String(text ?? '')) {
      const c = ch.codePointAt(0);
      if (c === 0xE31 || (c >= 0xE34 && c <= 0xE3A) || (c >= 0xE47 && c <= 0xE4E) || c === 0x200b) continue;
      w += ch === ' ' ? .216 : ch === '.' ? .162 : /[0-9๐-๙]/.test(ch) ? .362 : ch === 'เ' ? .203 : 'โใไ'.includes(ch) ? .24 : 'าำ'.includes(ch) ? .316 : ch === 'แ' ? .377 : c >= 0xE00 && c <= 0xE7F ? .41 : c < 128 ? .45 : .5;
    }
    return w * FS;
  }
  function breakLine(text, width) {
    if (!text || pt(text) <= width * 0.95) return text;
    let words;
    try { words = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map((x) => x.segment); } catch { words = text.match(/[฀-๿]|[^฀-๿]/g) || [text]; }
    const lines = []; let cur = '';
    for (const w of words) {
      if (cur && pt(cur + w) > width * 0.95) { lines.push(cur.trimEnd()); cur = w.trimStart(); } else cur += w;
      while (pt(cur) > width * 0.95 && cur.length > 1) { let k = cur.length; while (k > 1 && pt(cur.slice(0, k)) > width * 0.95) k--; lines.push(cur.slice(0, k)); cur = cur.slice(k); }
    }
    if (cur) lines.push(cur);
    return lines.join('\n');
  }
  const breakText = (value, width) => String(value || '').split('\n').map((l) => breakLine(l, width)).join('\n');
  // เวลาในฐานเป็น UTC ปัดรายชั่วโมง → แสดงวันที่ไทย (โดยประมาณ)
  const thDate = (t) => { const d = new Date(String(t).replace(' ', 'T') + 'Z'); return isNaN(d) ? String(t || '') : d.toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric' }); };
  const thLong = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? new Date(iso + 'T12:00:00Z').toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  function model(items, { from = '', to = '' } = {}) {
    const range = from || to ? `ช่วงวันที่ ${thLong(from) || 'เริ่มต้น'} ถึง ${thLong(to) || 'ปัจจุบัน'}` : 'ทั้งหมด';
    const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    return {
      title: 'สรุปข้อเสนอแนะ (ไม่ระบุชื่อ) โรงเรียนบ้านป่าเด็ง',
      sub: `${range} · จำนวน ${items.length} รายการ`,
      note: `พิมพ์เมื่อ ${thLong(today)} · ระบบไม่เก็บชื่อผู้ส่ง · วันที่เป็นค่าโดยประมาณ`,
      // เรียงจากเก่าไปใหม่ในเอกสาร
      rows: [...items].sort((a, b) => Number(a.id) - Number(b.id)).map((x, i) => [String(i + 1), thDate(x.created_at), String(x.message || '')]),
    };
  }
  const MSG_W = 481.6 - 40 - 90 - 3 * 8;
  function pdfDefinition(items, opts) {
    const m = model(items, opts);
    const head = ['ลำดับ', 'วันที่ได้รับ', 'ข้อเสนอแนะ'].map((t) => ({ text: t, bold: true, alignment: 'center', fillColor: '#e8eef6' }));
    const body = m.rows.length ? m.rows.map(([n, d, msg]) => [{ text: n, alignment: 'center' }, { text: d, alignment: 'center' }, { text: breakText(msg, MSG_W) }])
      : [[{ text: 'ไม่มีข้อเสนอแนะในช่วงนี้', colSpan: 3, alignment: 'center' }, {}, {}]];
    return {
      pageSize: 'A4', pageMargins: [56.7, 50, 56.7, 50], defaultStyle: { font: 'Sarabun', fontSize: FS, lineHeight: 0.95 },
      footer: (current, count) => ({ text: `หน้า ${current}/${count}`, alignment: 'right', fontSize: 11, margin: [0, 10, 56.7, 0] }),
      content: [
        { text: m.title, bold: true, alignment: 'center', fontSize: 18 },
        { text: m.sub, alignment: 'center', margin: [0, 2, 0, 0] },
        { text: m.note, alignment: 'center', fontSize: 12, color: '#555555', margin: [0, 0, 0, 8] },
        { table: { headerRows: 1, widths: [40, 90, '*'], body: [head, ...body] }, layout: { hLineWidth: () => 0.6, vLineWidth: () => 0.6, paddingTop: () => 2, paddingBottom: () => 2 } },
      ],
    };
  }
  function docxFiles(items, opts) {
    const m = model(items, opts), hp = FS * 2;
    const rpr = ({ bold = false, size = hp } = {}) => '<w:rPr><w:rFonts w:ascii="TH Sarabun PSK" w:hAnsi="TH Sarabun PSK" w:cs="TH Sarabun PSK"/>' + (bold ? '<w:b/><w:bCs/>' : '') + `<w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr>`;
    const runs = (t, o) => String(t).split('\n').map((line, i) => (i ? '<w:r><w:br/></w:r>' : '') + `<w:r>${rpr(o)}<w:t xml:space="preserve">${xml(line)}</w:t></w:r>`).join('');
    const p = (t, { bold = false, align = 'left', size = hp, after = 0 } = {}) => `<w:p><w:pPr><w:jc w:val="${align}"/><w:spacing w:before="0" w:after="${after}"/></w:pPr>${runs(t, { bold, size })}</w:p>`;
    const widths = [900, 1900, 6838];
    const tc = (body, w, fill) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ''}</w:tcPr>${body}</w:tc>`;
    const head = '<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' + ['ลำดับ', 'วันที่ได้รับ', 'ข้อเสนอแนะ'].map((t, i) => tc(p(t, { bold: true, align: 'center' }), widths[i], 'E8EEF6')).join('') + '</w:tr>';
    const rows = m.rows.length ? m.rows.map((r) => '<w:tr>' + r.map((v, i) => tc(p(v, { align: i < 2 ? 'center' : 'left' }), widths[i])).join('') + '</w:tr>').join('')
      : `<w:tr><w:tc><w:tcPr><w:tcW w:w="9638" w:type="dxa"/><w:gridSpan w:val="3"/></w:tcPr>${p('ไม่มีข้อเสนอแนะในช่วงนี้', { align: 'center' })}</w:tc></w:tr>`;
    const table = '<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((k) => `<w:${k} w:val="single" w:sz="4" w:color="000000"/>`).join('') + '</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('') + '</w:tblGrid>' + head + rows + '</w:tbl>';
    const body = p(m.title, { bold: true, align: 'center', size: 36 }) + p(m.sub, { align: 'center' }) + p(m.note, { align: 'center', size: 24, after: 160 }) + table;
    return {
      '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
      '_rels/.rels': '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      'word/document.xml': '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1134" w:bottom="1000" w:left="1134" w:header="0" w:footer="0"/></w:sectPr></w:body></w:document>',
    };
  }
  const loading = new Map();
  function library(name, url) {
    if (root[name]) return Promise.resolve(root[name]);
    if (!loading.has(name)) loading.set(name, new Promise((resolve, reject) => { const s = document.createElement('script'); s.src = url; s.onload = () => resolve(root[name]); s.onerror = () => { loading.delete(name); s.remove(); reject(Error('โหลดเครื่องมือส่งออกไม่สำเร็จ กรุณาลองใหม่')); }; document.head.append(s); }));
    return loading.get(name);
  }
  function download(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
  async function exportFile(format, items, opts = {}) {
    const name = 'สรุปข้อเสนอแนะ' + (opts.from || opts.to ? `-${opts.from || 'เริ่มต้น'}-ถึง-${opts.to || 'ปัจจุบัน'}` : '-ทั้งหมด');
    if (format === 'docx') {
      const Zip = await library('JSZip', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'), zip = new Zip();
      for (const [path, text] of Object.entries(docxFiles(items, opts))) zip.file(path, text);
      download(await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), name + '.docx');
      return;
    }
    if (format !== 'pdf') throw Error('รูปแบบไฟล์ไม่ถูกต้อง');
    const pdf = await library('pdfMake', 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.12/pdfmake.min.js');
    const fonts = Object.fromEntries(await Promise.all(['THSarabunPSK-Regular.ttf', 'THSarabunPSK-Bold.ttf'].map(async (f) => {
      const r = await fetch('/fonts/' + f); if (!r.ok) throw Error('โหลดฟอนต์ภาษาไทยไม่สำเร็จ');
      const bytes = new Uint8Array(await r.arrayBuffer()); let text = '';
      for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
      return [f, btoa(text)];
    })));
    pdf.vfs = { ...(pdf.vfs || {}), ...fonts };
    pdf.fonts = { ...(pdf.fonts || {}), Sarabun: { normal: 'THSarabunPSK-Regular.ttf', bold: 'THSarabunPSK-Bold.ttf' } };
    const blob = await new Promise((resolve, reject) => { try { pdf.createPdf(pdfDefinition(items, opts)).getBlob(resolve); } catch (e) { reject(e); } });
    download(blob, name + '.pdf');
  }
  root.FeedbackExport = { model, pdfDefinition, docxFiles, exportFile, breakText };
  if (typeof module === 'object' && module.exports) module.exports = root.FeedbackExport;
})(typeof window !== 'undefined' ? window : globalThis);
