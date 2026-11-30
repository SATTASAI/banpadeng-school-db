// แผนการสอนย้อนหลังจากโฟลเดอร์ Google Drive "แผนการสอน" (เช่น ปีการศึกษา 2568) → แสดงในเมนู ฝ่ายวิชาการ → แผนการจัดการเรียนการสอน
// โครงสร้างโฟลเดอร์: กลุ่มสาระ / ปีการศึกษา 2568 / ชื่อครู / (ภาคเรียน / หน่วย ...) / ไฟล์ — ไฟล์อยู่ที่ Drive เดิม ระบบเก็บเฉพาะรายการไฟล์
// ภาคเรียน/หน่วย อ่านจากชื่อโฟลเดอร์หรือชื่อไฟล์ ("ภาคเรียนที่ 1", "เทอม ๒", "หน่วยที่ 3") · ครูจับคู่กับบัญชีในระบบตามชื่อ (ตัดคำนำหน้า) ไม่ตรงแสดงตามชื่อโฟลเดอร์
// ปีย้อนหลังไม่มีใน academic_terms จึงแสดงเป็นภาคเรียนเสมือน id ติดลบ = -(ปี*10 + ภาค) เช่น -25681
export const DEFAULT_ARCHIVE_FOLDER_ID = '1bCsera_5lcOGDCepUhPHerf0lIzvmMdB';
const FOLDER = 'application/vnd.google-apps.folder';
const GOOGLE_EXPORT = {
  'application/vnd.google-apps.document': ['document', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.docx'],
  'application/vnd.google-apps.spreadsheet': ['spreadsheet', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.xlsx'],
  'application/vnd.google-apps.presentation': ['presentation', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', '.pptx'],
};
const MAX_LEVELS = 8, BATCH = 25, MAX_FILES = 5000;

const thaiDigits = (s) => String(s ?? '').replace(/[๐-๙]/g, (d) => String('๐๑๒๓๔๕๖๗๘๙'.indexOf(d)));
const clean = (s) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const norm = (s) => thaiDigits(clean(s));
export const archiveYears = (env) => String(env.LESSON_PLAN_ARCHIVE_YEARS || '2568,2569').split(/[,\s]+/).map(Number).filter((y) => y > 2500 && y < 2700);
export const virtualTermId = (year, term) => -(year * 10 + term);
export const fromVirtualTermId = (id) => { const n = -Number(id); return n > 25000 ? { year_be: Math.floor(n / 10), term_number: n % 10 } : null; };

export function parseTerm(text) {
  const m = /(?:ภาคเรียนที่|ภาคเรียน|ภาคที่|ภาค|เทอม|term)\s*([12])(?!\d)/i.exec(norm(text));
  return m ? Number(m[1]) : null;
}
export function parseUnit(text) {
  const m = /หน่วย(?:การเรียนรู้)?\s*(?:ที่)?\s*(\d{1,2})(?!\d)/.exec(norm(text));
  return m ? Number(m[1]) : null;
}
const PREFIX = /^(?:ว่าที่\s*(?:ร\.?\s*ต\.?|ร้อยตรี)\s*(?:หญิง)?|นางสาว|น\.\s*ส\.|นาง|นาย|ครู|คุณ|mrs?\.?|ms\.?|miss)\s*/i;
// ชื่อโฟลเดอร์ครูมักมีคำเกิน เช่น "แผนการสอนนางสาว… ป.2", "ชรินทร์ คงชาติ (การงานป6)", "นาย… แผนคณิต ป6"
export function folderPersonName(name) {
  return norm(name).replace(/\([^)]*\)/g, ' ').replace(/^แผน(?:การสอน|การจัดการเรียนรู้)?\s*/, '')
    .replace(/\s*(?:แผน\S*|ป\.?\s*\d+|อ\.?\s*\d+|ชั้น\S*)(?:\s.*)?$/, '').replace(/\s+/g, ' ').trim();
}
export function nameKey(name) {
  let s = norm(name);
  for (let i = 0; i < 3; i++) s = s.replace(PREFIX, '');
  return s.replace(/[\s.]/g, '').toLowerCase();
}
function categoryOf(mime, name) {
  const ext = (/\.([a-z0-9]{1,6})$/i.exec(name)?.[1] || '').toLowerCase();
  if (GOOGLE_EXPORT[mime]) return { category: GOOGLE_EXPORT[mime][0], ext: GOOGLE_EXPORT[mime][2].slice(1) };
  if (mime === 'application/pdf' || ext === 'pdf') return { category: 'pdf', ext: 'pdf' };
  if (['doc', 'docx', 'odt', 'rtf'].includes(ext)) return { category: 'document', ext };
  if (['xls', 'xlsx', 'ods', 'csv'].includes(ext)) return { category: 'spreadsheet', ext };
  if (['ppt', 'pptx', 'odp'].includes(ext)) return { category: 'presentation', ext };
  if (/^image\//.test(mime)) return { category: 'image', ext };
  if (/^video\//.test(mime)) return { category: 'video', ext };
  if (/^audio\//.test(mime)) return { category: 'audio', ext };
  return { category: 'other', ext };
}

export async function ensureArchiveSchema(env) {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS lesson_plan_archive_files (id INTEGER PRIMARY KEY AUTOINCREMENT, year_be INTEGER NOT NULL,
      drive_file_id TEXT NOT NULL UNIQUE, file_name TEXT NOT NULL, mime_type TEXT, ext TEXT, category TEXT, file_size INTEGER,
      term_number INTEGER, unit_no INTEGER, subject_group TEXT, teacher_folder TEXT, user_id INTEGER, folder_path TEXT,
      drive_modified TEXT, preview_drive_id TEXT, sync_run TEXT, synced_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_lesson_plan_archive_year ON lesson_plan_archive_files(year_be, term_number)'),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS lesson_plan_archive_state (year_be INTEGER PRIMARY KEY, synced_at TEXT, files INTEGER, teachers INTEGER, unmatched INTEGER, error TEXT)`),
  ]);
}

const q = (v) => String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
async function listChildren(drive, token, parents) {
  const out = [];
  for (let i = 0; i < parents.length; i += BATCH) {
    const group = parents.slice(i, i + BATCH);
    const query = encodeURIComponent(`(${group.map((p) => `'${q(p)}' in parents`).join(' or ')}) and trashed = false`);
    let page = '';
    do {
      const res = await (await drive.request(token, `/files?q=${query}&pageSize=1000&fields=nextPageToken,files(id,name,mimeType,size,modifiedTime,parents)&supportsAllDrives=true&includeItemsFromAllDrives=true${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`)).json();
      out.push(...(res.files || []));
      page = res.nextPageToken || '';
    } while (page);
  }
  return out;
}

async function teacherIndex(env) {
  const map = new Map(), dup = new Set(), first = new Map();
  const add = (name, id) => {
    const k = nameKey(name); if (!k) return;
    if (map.has(k) && map.get(k) !== id) dup.add(k); else map.set(k, id);
    const f = nameKey(String(name).replace(PREFIX, '').trim().split(/\s+/)[0]);
    if (f) first.set(f, first.has(f) && first.get(f) !== id ? 0 : id);
  };
  const { results: users } = await env.DB.prepare("SELECT id, full_name FROM users").all().catch(() => ({ results: [] }));
  for (const u of users) add(u.full_name, u.id);
  const { results: personnel } = await env.DB.prepare(`SELECT a.user_id, p.full_name FROM personnel_accounts a JOIN personnel_records p ON p.id = a.personnel_id`).all().catch(() => ({ results: [] }));
  for (const p of personnel) add(p.full_name, p.user_id);
  for (const k of dup) map.delete(k);
  return { map, first };
}

// ครูที่เปลี่ยนชื่อ: ชื่อในโฟลเดอร์ Drive (ชื่อเดิม) → ชื่อปัจจุบันในบัญชี (แจ้งโดยผู้ใช้)
export const NAME_CHANGES = [['ราชาวดี สังข์ทอง', 'จรรยาภรณ์ สังข์ทอง']];

// จับคู่ชื่อโฟลเดอร์ครูกับบัญชี: ชื่อเต็มตรง → ชื่อในบัญชีอยู่ในชื่อโฟลเดอร์ (คนเดียว) → ชื่อต้นตรงคนเดียว (โฟลเดอร์มีแค่ชื่อต้น)
export function matchTeacher(index, folder) {
  if (!folder) return null;
  let person = folderPersonName(folder);
  for (const [from, to] of NAME_CHANGES) if (nameKey(person) === nameKey(from)) person = to;
  const key = nameKey(person) || nameKey(folder);
  if (!key) return null;
  if (index.map.has(key)) return index.map.get(key);
  const whole = nameKey(folder);
  const inside = [...index.map.entries()].filter(([k]) => (k.length >= 6 && (key.includes(k) || whole.includes(k))) || (key.length >= 8 && k.includes(key)));
  const ids = [...new Set(inside.map(([, id]) => id))];
  if (ids.length === 1) return ids[0];
  if (!/\s/.test(person.replace(PREFIX, '').trim())) { const id = index.first.get(key); if (id) return id; }
  return null;
}

// อธิบายสาเหตุที่มองไม่เห็นโฟลเดอร์: สิทธิ์ OAuth แบบ drive.file / บัญชีไม่มีสิทธิ์เปิดโฟลเดอร์ / โฟลเดอร์ว่าง
async function diagnose(drive, token, root) {
  const email = await drive.request(token, '/about?fields=user(emailAddress)').then((r) => r.json()).then((j) => j.user?.emailAddress || '').catch(() => '');
  const scope = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(token)}`).then((r) => r.json()).then((j) => String(j.scope || '')).catch(() => '');
  const who = email ? `บัญชี ${email}` : 'บัญชี Google Drive ของระบบ';
  if (scope && !/auth\/drive(\.readonly)?(\s|$)/.test(scope)) return `${who} ได้สิทธิ์ Google Drive แบบจำกัด (drive.file เห็นเฉพาะไฟล์ที่ระบบสร้างเอง) จึงอ่านโฟลเดอร์แผนการสอนไม่ได้ ต้องขอ refresh token ใหม่ด้วยสิทธิ์เต็ม (scripts/google-drive-oauth.mjs) แล้วตั้ง GOOGLE_DRIVE_REFRESH_TOKEN ใหม่`;
  const folder = await drive.request(token, `/files/${encodeURIComponent(root)}?fields=id,name&supportsAllDrives=true`).then((r) => r.json()).catch(() => null);
  if (!folder?.id) return `${who} เปิดโฟลเดอร์แผนการสอนไม่ได้ กรุณาแชร์โฟลเดอร์ "แผนการสอน" ให้ ${email || 'บัญชีนี้'} (ผู้มีสิทธิ์อ่าน)`;
  return `ไม่พบโฟลเดอร์กลุ่มสาระในโฟลเดอร์ "${folder.name}" ที่ ${who} มองเห็น`;
}

// ซิงค์รายการไฟล์ของปีหนึ่งจาก Drive (เพิ่ม/อัปเดต/ลบรายการที่ไม่อยู่ใน Drive แล้ว) — ไม่แก้ไฟล์ใน Drive
export async function syncArchive(env, drive, year) {
  await ensureArchiveSchema(env);
  const token = await drive.token(env);
  const root = String(env.LESSON_PLAN_ARCHIVE_FOLDER_ID || DEFAULT_ARCHIVE_FOLDER_ID).trim();
  const groups = (await listChildren(drive, token, [root])).filter((f) => f.mimeType === FOLDER);
  if (!groups.length) throw new Error(await diagnose(drive, token, root));
  const yearFolders = (await listChildren(drive, token, groups.map((g) => g.id)))
    .filter((f) => f.mimeType === FOLDER && norm(f.name).replace(/\s/g, '').includes(String(year)));
  const info = new Map();
  for (const y of yearFolders) info.set(y.id, { group: groups.find((g) => y.parents?.includes(g.id))?.name || '', teacher: null, path: [] });
  const files = [];
  let level = [...info.keys()];
  for (let depth = 0; depth < MAX_LEVELS && level.length && files.length < MAX_FILES; depth++) {
    const next = [];
    for (const item of await listChildren(drive, token, level)) {
      const parent = info.get(item.parents?.find((p) => info.has(p)));
      if (!parent) continue;
      if (item.mimeType === FOLDER) {
        info.set(item.id, { group: parent.group, teacher: parent.teacher ?? clean(item.name), path: [...parent.path, clean(item.name)] });
        next.push(item.id);
      } else files.push({ ...item, ...parent });
    }
    level = next;
  }
  const teachers = await teacherIndex(env);
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19), run = crypto.randomUUID();
  const rows = files.slice(0, MAX_FILES).map((f) => {
    const { category, ext } = categoryOf(f.mimeType, f.name);
    const trail = [...f.path, f.name].join(' / ');
    return [year, f.id, clean(f.name), f.mimeType || null, ext || null, category, Number(f.size) || null,
      parseTerm(trail), parseUnit([...f.path].reverse().join(' / ')) ?? parseUnit(f.name),
      clean(f.group) || null, f.teacher || null, matchTeacher(teachers, f.teacher),
      f.path.join(' / ') || null, f.modifiedTime || null, now, run];
  });
  const upsert = `INSERT INTO lesson_plan_archive_files (year_be, drive_file_id, file_name, mime_type, ext, category, file_size, term_number, unit_no,
    subject_group, teacher_folder, user_id, folder_path, drive_modified, synced_at, sync_run) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(drive_file_id) DO UPDATE SET year_be=excluded.year_be, file_name=excluded.file_name, mime_type=excluded.mime_type, ext=excluded.ext,
    category=excluded.category, file_size=excluded.file_size, term_number=excluded.term_number, unit_no=excluded.unit_no, subject_group=excluded.subject_group,
    teacher_folder=excluded.teacher_folder, user_id=excluded.user_id, folder_path=excluded.folder_path, synced_at=excluded.synced_at, sync_run=excluded.sync_run,
    preview_drive_id=CASE WHEN lesson_plan_archive_files.drive_modified IS excluded.drive_modified THEN lesson_plan_archive_files.preview_drive_id END,
    drive_modified=excluded.drive_modified`;
  for (let i = 0; i < rows.length; i += 50) await env.DB.batch(rows.slice(i, i + 50).map((r) => env.DB.prepare(upsert).bind(...r)));
  await env.DB.prepare('DELETE FROM lesson_plan_archive_files WHERE year_be = ? AND (sync_run IS NULL OR sync_run <> ?)').bind(year, run).run();
  const teacherNames = new Set(rows.map((r) => r[10] || '')), unmatched = new Set(rows.filter((r) => r[10] && r[11] == null).map((r) => r[10]));
  await env.DB.prepare(`INSERT INTO lesson_plan_archive_state (year_be, synced_at, files, teachers, unmatched, error) VALUES (?,?,?,?,?,NULL)
    ON CONFLICT(year_be) DO UPDATE SET synced_at=excluded.synced_at, files=excluded.files, teachers=excluded.teachers, unmatched=excluded.unmatched, error=NULL`)
    .bind(year, now, rows.length, teacherNames.size, unmatched.size).run();
  return { year_be: year, synced_at: now, files: rows.length, teachers: teacherNames.size, unmatched: [...unmatched].sort((a, b) => a.localeCompare(b, 'th')) };
}

export async function recordSyncError(env, year, error) {
  try {
    await ensureArchiveSchema(env);
    await env.DB.prepare(`INSERT INTO lesson_plan_archive_state (year_be, error) VALUES (?, ?) ON CONFLICT(year_be) DO UPDATE SET error = excluded.error`).bind(year, String(error).slice(0, 500)).run();
  } catch {}
}

export async function archiveState(env, year) {
  await ensureArchiveSchema(env);
  return env.DB.prepare('SELECT * FROM lesson_plan_archive_state WHERE year_be = ?').bind(year).first();
}

// ภาคเรียนเสมือนของปีย้อนหลัง: ไฟล์จากโฟลเดอร์ Drive "แผนการสอน" ถือเป็นงานย้อนหลังทั้งหมด แม้ปีนั้นมีภาคเรียนจริง (เช่น 2569)
// ภาคเรียนจริงแสดงเฉพาะไฟล์ที่ครูอัพผ่าน teachingmedia (คำสั่งผู้ใช้ 30 พ.ย. 2569)
export function archiveTerms(env) {
  return archiveYears(env).sort((a, b) => b - a)
    .flatMap((y) => [2, 1].map((n) => ({ id: virtualTermId(y, n), term_number: n, status: 'archive', year_be: y })));
}

// ปีที่ไฟล์ไม่ระบุภาค (ชื่อโฟลเดอร์/ไฟล์ไม่มีภาค/เทอม) นับเป็นภาคเรียนที่ 1 — ปีอื่นแสดงทั้งสองภาค (คำสั่งผู้ใช้ 30 พ.ย. 2569)
export const UNSPECIFIED_TERM1_YEARS = new Set([2569]);
const termFilter = (year, termNumber) => UNSPECIFIED_TERM1_YEARS.has(Number(year)) && Number(termNumber) !== 1
  ? 'f.term_number = ?2' : '(f.term_number = ?2 OR f.term_number IS NULL)';

// ครู → วิชา (กลุ่มสาระ) → หน่วย → ไฟล์ ของภาคเรียนนั้น (ไฟล์ที่ไม่ระบุภาคแสดงทุกภาคของปี)
export async function archiveTeachers(env, year, termNumber) {
  await ensureArchiveSchema(env);
  const { results } = await env.DB.prepare(`SELECT f.* FROM lesson_plan_archive_files f
    WHERE f.year_be = ?1 AND ${termFilter(year, termNumber)} ORDER BY f.subject_group, f.unit_no, f.file_name`).bind(year, termNumber).all();
  // จับคู่ครูตอนแสดงผลด้วย (บัญชี/กติกาจับคู่ที่เพิ่มภายหลังมีผลทันทีโดยไม่ต้องซิงค์ใหม่)
  const index = await teacherIndex(env), names = new Map();
  const { results: users } = await env.DB.prepare('SELECT id, full_name FROM users').all().catch(() => ({ results: [] }));
  for (const u of users) names.set(u.id, u.full_name);
  for (const r of results) { r.user_id = matchTeacher(index, r.teacher_folder) ?? r.user_id; r.full_name = r.user_id ? names.get(r.user_id) : null; }
  const teachers = new Map();
  for (const r of results) {
    const key = r.user_id ? `u${r.user_id}` : `f${r.teacher_folder || ''}`;
    if (!teachers.has(key)) teachers.set(key, { user_id: r.user_id || -(teachers.size + 1), full_name: r.full_name || r.teacher_folder || 'ไม่ระบุครู', matched: !!r.user_id, subjects: new Map(), files: 0 });
    const t = teachers.get(key);
    const label = r.subject_group || 'ไม่ระบุกลุ่มสาระ';
    if (!t.subjects.has(label)) t.subjects.set(label, { label, expected: false, units: new Map() });
    const s = t.subjects.get(label), unit = r.unit_no ?? 0;
    if (!s.units.has(unit)) s.units.set(unit, []);
    s.units.get(unit).push({ id: `a${r.id}`, file_name: r.file_name, ext: r.ext, file_size: r.file_size, category: r.category, created_at: r.drive_modified ? r.drive_modified.replace('T', ' ').slice(0, 19) : null, term_number: r.term_number });
    t.files++;
    if (r.drive_modified && (!t.last_at || r.drive_modified > t.last_at)) t.last_at = r.drive_modified;
  }
  return [...teachers.values()].map((t) => {
    const subjects = [...t.subjects.values()].map((s) => ({ label: s.label, expected: false,
      units: [...s.units.entries()].sort((a, b) => (a[0] || 99) - (b[0] || 99)).map(([unit_no, files]) => ({ unit_no, files })) })).sort((a, b) => a.label.localeCompare(b.label, 'th'));
    return { user_id: t.user_id, full_name: t.full_name, matched: t.matched, files: t.files, last_at: t.last_at ? t.last_at.replace('T', ' ').slice(0, 19) : null, subjects,
      units: subjects.reduce((n, s) => n + s.units.length, 0), subjects_done: subjects.length };
  }).sort((a, b) => a.full_name.localeCompare(b.full_name, 'th'));
}

export async function archiveRow(env, id) {
  await ensureArchiveSchema(env);
  const row = await env.DB.prepare('SELECT * FROM lesson_plan_archive_files WHERE id = ?').bind(id).first();
  return row ? { ...row, title: row.file_name.replace(/\.[^.]+$/, '') } : null;
}

// ไฟล์ Google Docs/Sheets/Slides ดาวน์โหลดเป็นไฟล์ Office และดูตัวอย่างเป็น PDF
export const googleExport = (row) => GOOGLE_EXPORT[row.mime_type] || null;
