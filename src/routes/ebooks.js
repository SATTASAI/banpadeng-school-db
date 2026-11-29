// ฝ่ายวิชาการ → E-book วิชาการ: อ่านแบบหนังสือ (พลิกหน้า/เลื่อนอ่าน) และดาวน์โหลดเอกสาร เช่น SAR แผนพัฒนาฯ แผนปฏิบัติการ หลักสูตร
// ซิงค์อัตโนมัติจากโฟลเดอร์ Google Drive (EBOOK_DRIVE_FOLDER_ID หรือค่าเริ่มต้นด้านล่าง) — โฟลเดอร์ย่อย = หมวด · ไม่แก้ไขไฟล์ในโฟลเดอร์ต้นทาง
// ไฟล์ชื่อเดียวกัน PDF + Word = เล่มเดียว (ดาวน์โหลดได้ทั้งสองแบบ) · Word ที่ไม่มี PDF แปลงเป็น PDF ครั้งแรกที่เปิด
//   เก็บไฟล์ที่แปลงไว้ใน Drive ของระบบ (GOOGLE_DRIVE_FOLDER_ID/E-book ฝ่ายวิชาการ) และแปลงใหม่เมื่อไฟล์ต้นฉบับถูกแก้
// ผู้ดู: สมาชิกฝ่ายวิชาการ ผู้บริหาร (executive) และ superadmin · อ่านอย่างเดียว
import { getCurrentUser, jsonResponse } from '../lib/auth.js';
import { teachingWorkPermissions } from './teaching-works.js';

export const DEFAULT_EBOOK_FOLDER_ID = '1DcH7USSmiA0NABxotIHsFxDqd1K3MFLX';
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
    if (!books.has(key)) books.set(key, { category: f.path.length ? f.path.join(' / ') : ROOT_CATEGORY, path: f.path, pdf: null, word: null });
    const book = books.get(key);
    book[kind] = { id: f.id, name: f.name, size: Number(f.size) || null, mime_type: f.mimeType, modified_at: f.modifiedTime || null };
  }
  return [...books.values()].map((b) => {
    const main = b.pdf || b.word;
    return {
      id: main.id, title: titleOf((b.word || b.pdf).name), category: b.category, path: b.path,
      pdf: b.pdf, word: b.word, needs_conversion: !b.pdf,
      modified_at: [b.pdf?.modified_at, b.word?.modified_at].filter(Boolean).sort().pop() || null,
    };
  }).sort((a, b) => (a.path.length - b.path.length) || a.category.localeCompare(b.category, 'th') || a.title.localeCompare(b.title, 'th', { numeric: true }));
}

async function scanLibrary(env, drive) {
  const token = await drive.token(env);
  const rootId = rootFolderId(env);
  const root = await (await drive.request(token, `/files/${enc(rootId)}?fields=id,name&supportsAllDrives=true`)).json();
  const queue = [{ id: rootId, path: [] }], files = [];
  let scanned = 0;
  while (queue.length && scanned < MAX_FOLDERS) {
    const folder = queue.shift();
    scanned++;
    for (const item of await listFolder(drive, token, folder.id)) {
      if (item.mimeType === FOLDER) { if (folder.path.length < MAX_DEPTH) queue.push({ id: item.id, path: [...folder.path, item.name] }); }
      else files.push({ ...item, folderId: folder.id, path: folder.path });
    }
  }
  return { token, root, books: groupBooks(files) };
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

export async function handleEbooksRoute(request, env, pathname, method, drive) {
  if (!pathname.startsWith('/api/ebooks/')) return null;
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: 'กรุณาเข้าสู่ระบบ' }, 401);
  const allowed = await canViewEbooks(env, user);
  const sub = pathname.slice('/api/ebooks/'.length);
  if (sub === 'permissions' && method === 'GET') return jsonResponse({ view: allowed });
  if (method !== 'GET') return jsonResponse({ error: 'ดูและดาวน์โหลดได้อย่างเดียว' }, 405);
  if (!allowed) return jsonResponse({ error: 'เฉพาะฝ่ายวิชาการ ผู้บริหาร และผู้ดูแลระบบ' }, 403);
  const driveError = drive.ready(env);
  if (driveError) return jsonResponse({ error: driveError }, 503);
  const m = /^(read|file)\/([A-Za-z0-9_-]{10,200})$/.exec(sub);
  if (sub !== 'library' && !m) return jsonResponse({ error: 'ไม่พบหน้านี้' }, 404);
  let lib;
  try { lib = await scanLibrary(env, drive); }
  catch (e) { return jsonResponse({ error: `เปิดโฟลเดอร์ E-book ใน Google Drive ไม่สำเร็จ (ตรวจว่าแชร์โฟลเดอร์ให้บัญชี Drive ของระบบแล้ว): ${String(e.message).slice(0, 150)}` }, 502); }
  if (sub === 'library') {
    const categories = [...new Set(lib.books.map((b) => b.category))];
    return jsonResponse({ folder: { id: lib.root.id, name: lib.root.name || '' }, categories, books: lib.books }, 200, { 'Cache-Control': 'private, no-store' });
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
