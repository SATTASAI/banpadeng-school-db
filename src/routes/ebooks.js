// ฝ่ายวิชาการ → E-book วิชาการ: อ่านแบบหนังสือ (พลิกหน้า/เลื่อนอ่าน) และดาวน์โหลดเอกสาร เช่น SAR แผนพัฒนาฯ แผนปฏิบัติการ หลักสูตร
// ซิงค์อัตโนมัติจากโฟลเดอร์ Google Drive (EBOOK_DRIVE_FOLDER_ID หรือค่าเริ่มต้นด้านล่าง) — โฟลเดอร์ย่อย = หมวด · ไม่แก้ไขไฟล์ในโฟลเดอร์ต้นทาง
// ไฟล์ชื่อเดียวกัน PDF + Word = เล่มเดียว (ดาวน์โหลดได้ทั้งสองแบบ) · Word ที่ไม่มี PDF แปลงเป็น PDF ครั้งแรกที่เปิด
//   เก็บไฟล์ที่แปลงไว้ใน Drive ของระบบ (GOOGLE_DRIVE_FOLDER_ID/E-book ฝ่ายวิชาการ) และแปลงใหม่เมื่อไฟล์ต้นฉบับถูกแก้
// ผู้ดู: สมาชิกฝ่ายวิชาการ ผู้บริหาร (executive) และ superadmin
// สร้าง/แก้ชื่อ/ย้ายหมวด/ลบ (ลงถังขยะ Drive): สมาชิกฝ่ายวิชาการทุกคน + superadmin — อัปโหลด PDF/Word ลงโฟลเดอร์ E-book (หมวด = โฟลเดอร์ย่อย)
import { getCurrentUser, jsonResponse } from '../lib/auth.js';
import { teachingWorkPermissions } from './teaching-works.js';

export const DEFAULT_EBOOK_FOLDER_ID = '1UxDkLNSE3G4TLhxVGGQbUgosvP7JvTsm';
const FOLDER = 'application/vnd.google-apps.folder';
const PDF = 'application/pdf';
const GDOC = 'application/vnd.google-apps.document';
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const WORD = new Set([DOCX, 'application/msword', GDOC]);
const CONVERT_FOLDERS = ['E-book ฝ่ายวิชาการ', 'ไฟล์อ่าน (แปลงจาก Word อัตโนมัติ)'];
const MAX_FOLDERS = 40, MAX_DEPTH = 4;
const ROOT_CATEGORY = 'เอกสารหลัก';
const enc = encodeURIComponent;
const q = (v) => String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

export async function canViewEbooks(env, user) {
  if (!user?.role || user.role === 'viewer') return false;
  if (['superadmin', 'executive'].includes(user.role)) return true;
  return !!(await teachingWorkPermissions(env, user).catch(() => null))?.academic;
}

export async function canManageEbooks(env, user) {
  if (!user?.role || user.role === 'viewer') return false;
  if (user.role === 'superadmin') return true;
  return !!(await teachingWorkPermissions(env, user).catch(() => null))?.academic;
}

const rootFolderId = (env) => String(env.EBOOK_DRIVE_FOLDER_ID || DEFAULT_EBOOK_FOLDER_ID).trim();
const kindOf = (f) => (f.mimeType === PDF || /\.pdf$/i.test(f.name) ? 'pdf' : WORD.has(f.mimeType) || /\.docx?$/i.test(f.name) ? 'word' : null);
export const bookKey = (name) => String(name || '').normalize('NFC').replace(/\.(pdf|docx?)$/i, '').toLowerCase().replace(/[\s\-_.()[\]]+/g, '');
const titleOf = (name) => String(name || '').normalize('NFC').replace(/\.(pdf|docx?)$/i, '').trim();

async function listFolder(drive, token, folderId) {
  const out = [];
  let page = '';
  do {
    const query = enc(`'${q(folderId)}' in parents and trashed = false`);
    const res = await (await drive.request(token, `/files?q=${query}&pageSize=200&fields=nextPageToken,files(id,name,mimeType,size,modifiedTime)&supportsAllDrives=true&includeItemsFromAllDrives=true${page ? `&pageToken=${enc(page)}` : ''}`)).json();
    out.push(...(res.files || []));
    page = res.nextPageToken || '';
  } while (page);
  return out;
}

// จับคู่ PDF/Word ชื่อเดียวกันในโฟลเดอร์เดียวกัน (ไม่สนช่องว่าง/ขีด) เป็นเล่มเดียว
export function groupBooks(files) {
  const books = new Map();
  for (const f of files) {
    const kind = kindOf(f);
    if (!kind) continue;
    let key = `${f.folderId}|${bookKey(f.name)}`;
    if (books.get(key)?.[kind]) key += `|${f.id}`;
    if (!books.has(key)) books.set(key, { category: f.path.length ? f.path.join(' / ') : ROOT_CATEGORY, path: f.path, folder_id: f.folderId, pdf: null, word: null });
    const book = books.get(key);
    book[kind] = { id: f.id, name: f.name, size: Number(f.size) || null, mime_type: f.mimeType, modified_at: f.modifiedTime || null };
  }
  return [...books.values()].map((b) => {
    const main = b.pdf || b.word;
    return {
      id: main.id, title: titleOf((b.word || b.pdf).name), category: b.category, path: b.path, folder_id: b.folder_id,
      pdf: b.pdf, word: b.word, needs_conversion: !b.pdf,
      modified_at: [b.pdf?.modified_at, b.word?.modified_at].filter(Boolean).sort().pop() || null,
    };
  }).sort((a, b) => (a.path.length - b.path.length) || a.category.localeCompare(b.category, 'th') || a.title.localeCompare(b.title, 'th', { numeric: true }));
}

async function scanLibrary(env, drive) {
  const token = await drive.token(env);
  const rootId = rootFolderId(env);
  const root = await (await drive.request(token, `/files/${enc(rootId)}?fields=id,name&supportsAllDrives=true`)).json();
  const queue = [{ id: rootId, path: [] }], files = [], folders = new Map([[ROOT_CATEGORY, rootId]]);
  let scanned = 0;
  while (queue.length && scanned < MAX_FOLDERS) {
    const folder = queue.shift();
    scanned++;
    for (const item of await listFolder(drive, token, folder.id)) {
      if (item.mimeType === FOLDER) { if (folder.path.length < MAX_DEPTH) { const path = [...folder.path, item.name]; folders.set(path.join(' / '), item.id); queue.push({ id: item.id, path }); } }
      else files.push({ ...item, folderId: folder.id, path: folder.path });
    }
  }
  return { token, root, rootId, folders, books: groupBooks(files) };
}

async function ensureCache(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS ebook_pdf_cache (source_id TEXT PRIMARY KEY, source_modified TEXT,
    pdf_drive_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))`).run();
}

async function convertFolder(env, drive, token) {
  let parent = String(env.GOOGLE_DRIVE_FOLDER_ID || '').trim();
  if (!parent) throw new Error('ยังไม่ได้ตั้งค่า GOOGLE_DRIVE_FOLDER_ID');
  for (const name of CONVERT_FOLDERS) {
    const query = enc(`'${q(parent)}' in parents and name = '${q(name)}' and mimeType = '${FOLDER}' and trashed = false`);
    let id = (await (await drive.request(token, `/files?q=${query}&pageSize=1&fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true`)).json()).files?.[0]?.id;
    if (!id) id = (await (await drive.request(token, '/files?fields=id&supportsAllDrives=true', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, mimeType: FOLDER, parents: [parent] }) })).json()).id;
    parent = id;
  }
  return parent;
}

async function exportPdf(drive, token, docId) {
  try { return await (await drive.request(token, `/files/${enc(docId)}/export?mimeType=${enc(PDF)}`)).arrayBuffer(); }
  catch (e) {
    if (/exportSizeLimitExceeded|too large|403/i.test(String(e.message))) throw new Error('ไฟล์ Word นี้ใหญ่เกินกว่าที่ Google Drive แปลงเป็น PDF ได้ (จำกัด 10 MB) กรุณาดาวน์โหลดไฟล์ Word หรือบันทึกเป็น PDF ไว้ในโฟลเดอร์เดียวกัน');
    throw e;
  }
}

// Word → PDF (เก็บไว้ใช้ซ้ำ แปลงใหม่เมื่อไฟล์ต้นฉบับเปลี่ยน)
async function convertedPdfId(env, drive, token, word, title) {
  await ensureCache(env);
  const row = await env.DB.prepare('SELECT pdf_drive_id, source_modified FROM ebook_pdf_cache WHERE source_id = ?').bind(word.id).first();
  if (row && row.source_modified === (word.modified_at || null)) return row.pdf_drive_id;
  const folder = await convertFolder(env, drive, token);
  let pdf;
  if (word.mime_type === GDOC) pdf = await exportPdf(drive, token, word.id);
  else {
    const copy = await (await drive.request(token, `/files/${enc(word.id)}/copy?supportsAllDrives=true&fields=id`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `_ebook_${title}`, mimeType: GDOC, parents: [folder] }),
    })).json();
    try { pdf = await exportPdf(drive, token, copy.id); }
    finally { await drive.request(token, `/files/${enc(copy.id)}?supportsAllDrives=true`, { method: 'DELETE' }).catch(() => {}); }
  }
  const boundary = `ebook_${crypto.randomUUID()}`;
  const body = new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: `${title}.pdf`, mimeType: PDF, parents: [folder] })}\r\n`,
    `--${boundary}\r\nContent-Type: ${PDF}\r\n\r\n`, pdf, `\r\n--${boundary}--`]);
  const id = (await (await drive.request(token, '/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id', { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body })).json()).id;
  await env.DB.prepare(`INSERT INTO ebook_pdf_cache (source_id, source_modified, pdf_drive_id, created_at) VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(source_id) DO UPDATE SET source_modified = excluded.source_modified, pdf_drive_id = excluded.pdf_drive_id, created_at = excluded.created_at`).bind(word.id, word.modified_at || null, id).run();
  if (row?.pdf_drive_id && row.pdf_drive_id !== id) await drive.request(token, `/files/${enc(row.pdf_drive_id)}?supportsAllDrives=true`, { method: 'DELETE' }).catch(() => {});
  return id;
}

const asciiName = (n) => String(n || 'file').replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '');
const disposition = (type, name) => `${type}; filename="${asciiName(name)}"; filename*=UTF-8''${enc(name || 'file')}`;
const fileHeaders = (type, mode, name) => ({ 'Content-Type': type, 'Content-Disposition': disposition(mode, name), 'Cache-Control': 'private, max-age=300', 'X-Content-Type-Options': 'nosniff' });

async function readBook(env, drive, token, book, download) {
  const pdfId = book.pdf ? book.pdf.id : await convertedPdfId(env, drive, token, book.word, book.title);
  const res = await drive.request(token, `/files/${enc(pdfId)}?alt=media&supportsAllDrives=true`);
  return new Response(res.body, { headers: fileHeaders(PDF, download ? 'attachment' : 'inline', `${book.title}.pdf`) });
}

async function originalFile(drive, token, file) {
  if (file.mime_type === GDOC) {
    const res = await drive.request(token, `/files/${enc(file.id)}/export?mimeType=${enc(DOCX)}`);
    return new Response(res.body, { headers: fileHeaders(DOCX, 'attachment', `${titleOf(file.name)}.docx`) });
  }
  const res = await drive.request(token, `/files/${enc(file.id)}?alt=media&supportsAllDrives=true`);
  return new Response(res.body, { headers: fileHeaders(file.mime_type || 'application/octet-stream', 'attachment', file.name) });
}

// ---------- จัดการ (สร้าง/แก้ไข/ลบ) ----------
const MAX_UPLOAD = 80 * 1024 * 1024;
const cleanTitle = (v) => String(v || '').normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150);
const cleanCategory = (v) => String(v || '').normalize('NFC').replace(/[\\:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
function uploadKind(file) {
  const name = String(file?.name || '').toLowerCase();
  if (name.endsWith('.pdf')) return { kind: 'pdf', ext: '.pdf', mime: PDF };
  if (name.endsWith('.docx')) return { kind: 'word', ext: '.docx', mime: DOCX };
  if (name.endsWith('.doc')) return { kind: 'word', ext: '.doc', mime: 'application/msword' };
  return null;
}
// หมวดที่มีอยู่ = โฟลเดอร์เดิม · หมวดใหม่ = สร้างโฟลเดอร์ย่อยใต้โฟลเดอร์ E-book
async function categoryFolder(drive, token, lib, category) {
  const name = cleanCategory(category) || ROOT_CATEGORY;
  if (lib.folders.has(name)) return { id: lib.folders.get(name), name };
  if (name.includes('/')) throw new Error('ชื่อหมวดห้ามมีเครื่องหมาย /');
  const id = (await (await drive.request(token, '/files?fields=id&supportsAllDrives=true', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, mimeType: FOLDER, parents: [lib.rootId] }) })).json()).id;
  lib.folders.set(name, id);
  return { id, name };
}
// อัปโหลดแบบ resumable รองรับไฟล์ใหญ่ (multipart ของ Drive จำกัดราว 5 MB)
async function uploadFile(drive, token, { name, mime, parent, file }) {
  const init = await drive.request(token, '/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(file.size) },
    body: JSON.stringify({ name, mimeType: mime, parents: [parent] }) });
  const session = init.headers.get('Location');
  if (!session) throw new Error('Google Drive ไม่ส่งที่อยู่สำหรับอัปโหลด');
  const res = await fetch(session, { method: 'PUT', headers: { 'Content-Type': mime, 'Content-Length': String(file.size) }, body: file });
  if (!res.ok) throw new Error(`อัปโหลดไป Google Drive ไม่สำเร็จ (${res.status})`);
  return (await res.json()).id;
}
async function audit(env, user, action, details, request) {
  try {
    await env.DB.prepare('INSERT INTO audit_logs(user_id,action,resource,resource_id,details,ip_address) VALUES(?,?,?,?,?,?)')
      .bind(user.id, action, 'ebook', null, JSON.stringify(details), request.headers.get('CF-Connecting-IP') || null).run();
  } catch {}
}
const clash = (lib, folderId, title, kind, exceptId) => lib.books.find((b) => b.folder_id === folderId && bookKey(b.title) === bookKey(title) && b[kind] && b.id !== exceptId);
const fileExt = (f) => (/\.(pdf|docx?)$/i.exec(f.name)?.[0] || (f.mime_type === GDOC ? '' : f.kind === 'pdf' ? '.pdf' : '.docx')).toLowerCase();

async function createBook(request, env, drive, lib, user) {
  const form = await request.formData().catch(() => null);
  if (!form) return jsonResponse({ error: 'ส่งข้อมูลไม่ถูกต้อง' }, 400);
  const files = form.getAll('file').filter((f) => f && typeof f === 'object' && f.size > 0);
  if (!files.length) return jsonResponse({ error: 'กรุณาเลือกไฟล์ PDF หรือ Word' }, 400);
  if (files.length > 2) return jsonResponse({ error: 'เลือกได้ไม่เกิน 2 ไฟล์ (PDF 1 + Word 1)' }, 400);
  const items = files.map((file) => ({ file, ...uploadKind(file) }));
  if (items.some((x) => !x.kind)) return jsonResponse({ error: 'รับเฉพาะไฟล์ .pdf .docx .doc' }, 400);
  if (items.length === 2 && items[0].kind === items[1].kind) return jsonResponse({ error: 'ถ้าเลือก 2 ไฟล์ ต้องเป็น PDF 1 ไฟล์และ Word 1 ไฟล์' }, 400);
  if (items.reduce((a, x) => a + x.file.size, 0) > MAX_UPLOAD) return jsonResponse({ error: 'ไฟล์รวมใหญ่เกิน 80 MB' }, 413);
  const title = cleanTitle(form.get('title')) || cleanTitle(titleOf(items[0].file.name));
  if (!title) return jsonResponse({ error: 'กรุณาตั้งชื่อเล่ม' }, 400);
  const folder = await categoryFolder(drive, lib.token, lib, form.get('category'));
  for (const x of items) if (clash(lib, folder.id, title, x.kind)) return jsonResponse({ error: `หมวด "${folder.name}" มีเล่ม "${title}" แบบ ${x.kind === 'pdf' ? 'PDF' : 'Word'} อยู่แล้ว` }, 409);
  const ids = [];
  for (const x of items) ids.push(await uploadFile(drive, lib.token, { name: `${title}${x.ext}`, mime: x.mime, parent: folder.id, file: x.file }));
  await audit(env, user, 'create', { title, category: folder.name, files: ids }, request);
  return jsonResponse({ ok: true, title, category: folder.name, ids }, 201);
}

async function updateBook(request, env, drive, lib, user, book) {
  const body = await request.json().catch(() => ({}));
  const title = cleanTitle(body.title ?? book.title);
  if (!title) return jsonResponse({ error: 'กรุณาตั้งชื่อเล่ม' }, 400);
  const folder = body.category == null ? { id: book.folder_id, name: book.category } : await categoryFolder(drive, lib.token, lib, body.category);
  for (const kind of ['pdf', 'word']) if (book[kind] && clash(lib, folder.id, title, kind, book.id)) return jsonResponse({ error: `หมวด "${folder.name}" มีเล่ม "${title}" อยู่แล้ว` }, 409);
  const move = folder.id !== book.folder_id ? `&addParents=${enc(folder.id)}&removeParents=${enc(book.folder_id)}` : '';
  for (const kind of ['pdf', 'word']) {
    const f = book[kind];
    if (!f) continue;
    await drive.request(lib.token, `/files/${enc(f.id)}?supportsAllDrives=true&fields=id${move}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: `${title}${fileExt({ ...f, kind })}` }) });
  }
  await audit(env, user, 'update', { id: book.id, from: { title: book.title, category: book.category }, to: { title, category: folder.name } }, request);
  return jsonResponse({ ok: true, title, category: folder.name });
}

// ลบ = ย้ายไฟล์ลงถังขยะ Google Drive (กู้คืนได้ใน Drive ภายใน 30 วัน)
async function deleteBook(request, env, drive, lib, user, book) {
  for (const kind of ['pdf', 'word']) {
    const f = book[kind];
    if (f) await drive.request(lib.token, `/files/${enc(f.id)}?supportsAllDrives=true&fields=id`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }) });
  }
  if (book.word) {
    try {
      await ensureCache(env);
      const row = await env.DB.prepare('SELECT pdf_drive_id FROM ebook_pdf_cache WHERE source_id = ?').bind(book.word.id).first();
      if (row) {
        await drive.request(lib.token, `/files/${enc(row.pdf_drive_id)}?supportsAllDrives=true`, { method: 'DELETE' }).catch(() => {});
        await env.DB.prepare('DELETE FROM ebook_pdf_cache WHERE source_id = ?').bind(book.word.id).run();
      }
    } catch {}
  }
  await audit(env, user, 'trash', { id: book.id, title: book.title, category: book.category, files: [book.pdf?.id, book.word?.id].filter(Boolean) }, request);
  return jsonResponse({ ok: true });
}

export async function handleEbooksRoute(request, env, pathname, method, drive) {
  if (!pathname.startsWith('/api/ebooks/')) return null;
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: 'กรุณาเข้าสู่ระบบ' }, 401);
  const allowed = await canViewEbooks(env, user);
  const sub = pathname.slice('/api/ebooks/'.length);
  const manage = await canManageEbooks(env, user);
  if (sub === 'permissions' && method === 'GET') return jsonResponse({ view: allowed, manage });
  const bookRoute = /^books(?:\/([A-Za-z0-9_-]{10,200}))?$/.exec(sub);
  const writeOp = bookRoute && ((!bookRoute[1] && method === 'POST') || (bookRoute[1] && ['PATCH', 'DELETE'].includes(method)));
  if (method !== 'GET' && !writeOp) return jsonResponse({ error: 'ไม่รองรับคำขอนี้' }, 405);
  if (!allowed) return jsonResponse({ error: 'เฉพาะฝ่ายวิชาการ ผู้บริหาร และผู้ดูแลระบบ' }, 403);
  if (writeOp && !manage) return jsonResponse({ error: 'สร้าง/แก้ไข/ลบ e-book ได้เฉพาะสมาชิกฝ่ายวิชาการและผู้ดูแลระบบ' }, 403);
  const driveError = drive.ready(env);
  if (driveError) return jsonResponse({ error: driveError }, 503);
  const m = /^(read|file)\/([A-Za-z0-9_-]{10,200})$/.exec(sub);
  if (sub !== 'library' && !m && !writeOp) return jsonResponse({ error: 'ไม่พบหน้านี้' }, 404);
  let lib;
  try { lib = await scanLibrary(env, drive); }
  catch (e) { return jsonResponse({ error: `เปิดโฟลเดอร์ E-book ใน Google Drive ไม่สำเร็จ (ตรวจว่าแชร์โฟลเดอร์ให้บัญชี Drive ของระบบแล้ว): ${String(e.message).slice(0, 150)}` }, 502); }
  if (sub === 'library') {
    const categories = [...new Set(lib.books.map((b) => b.category))];
    return jsonResponse({ folder: { id: lib.root.id, name: lib.root.name || '' }, categories, books: lib.books }, 200, { 'Cache-Control': 'private, no-store' });
  }
  if (writeOp) {
    try {
      if (!bookRoute[1]) return await createBook(request, env, drive, lib, user);
      const target = lib.books.find((b) => b.id === bookRoute[1]);
      if (!target) return jsonResponse({ error: 'ไม่พบเล่มนี้ในคลัง E-book' }, 404);
      return method === 'PATCH' ? await updateBook(request, env, drive, lib, user, target) : await deleteBook(request, env, drive, lib, user, target);
    } catch (e) {
      return jsonResponse({ error: /^(ชื่อหมวด|อัปโหลด|Google Drive ไม่ส่ง)/.test(e.message) ? e.message : `บันทึกลง Google Drive ไม่สำเร็จ (ตรวจว่าบัญชี Drive ของระบบแก้ไขโฟลเดอร์ E-book ได้): ${String(e.message).slice(0, 150)}` }, 502);
    }
  }
  const id = m[2];
  const book = lib.books.find((b) => b.pdf?.id === id || b.word?.id === id);
  if (!book) return jsonResponse({ error: 'ไม่พบไฟล์ในคลัง E-book' }, 404);
  const download = new URL(request.url).searchParams.has('download');
  try {
    if (m[1] === 'read') return await readBook(env, drive, lib.token, book, download);
    return await originalFile(drive, lib.token, book.pdf?.id === id ? book.pdf : book.word);
  } catch (e) {
    return jsonResponse({ error: String(e.message).startsWith('ไฟล์ Word') ? e.message : `เปิดไฟล์จาก Google Drive ไม่สำเร็จ: ${String(e.message).slice(0, 150)}` }, 502);
  }
}
