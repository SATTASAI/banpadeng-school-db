// ฐานแยกของระบบแบบประเมิน (SURVEY_DB = school-forms-db) ไม่ปนกับฐานกลาง
const ready = new WeakMap();
const SQL = [
  `CREATE TABLE IF NOT EXISTS forms (
    id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft', questions TEXT NOT NULL DEFAULT '[]', settings TEXT NOT NULL DEFAULT '{}',
    cert TEXT NOT NULL DEFAULT '{}', owner_id INTEGER NOT NULL, owner_name TEXT NOT NULL,
    created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT, form_id INTEGER NOT NULL REFERENCES forms(id), respondent_key TEXT NOT NULL,
    audience TEXT NOT NULL, name TEXT NOT NULL, email TEXT, classroom TEXT, answers TEXT NOT NULL,
    score REAL, max_score REAL, passed INTEGER, created_at INTEGER NOT NULL, UNIQUE(form_id, respondent_key))`,
  `CREATE TABLE IF NOT EXISTS certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT, form_id INTEGER NOT NULL REFERENCES forms(id), response_id INTEGER NOT NULL UNIQUE REFERENCES responses(id),
    token TEXT NOT NULL UNIQUE, name TEXT NOT NULL, email TEXT, status TEXT NOT NULL DEFAULT 'pending', n INTEGER, serial TEXT, issued_at INTEGER,
    mail_status TEXT NOT NULL DEFAULT 'none', attempts INTEGER NOT NULL DEFAULT 0, sends INTEGER NOT NULL DEFAULT 0,
    next_at INTEGER NOT NULL DEFAULT 0, locked_at INTEGER, sent_at INTEGER, mail_error TEXT, UNIQUE(form_id, n))`,
  "CREATE TABLE IF NOT EXISTS rates (key TEXT PRIMARY KEY, n INTEGER NOT NULL, expires_at INTEGER NOT NULL)",
  // เกียรติบัตรในบัญชีครู (mycerts.js)
  `CREATE TABLE IF NOT EXISTS my_certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, certificate_id INTEGER UNIQUE REFERENCES certificates(id),
    title TEXT NOT NULL, category TEXT NOT NULL, issued_on TEXT NOT NULL, issuer TEXT, mime TEXT NOT NULL, drive_file_id TEXT,
    drive_status TEXT NOT NULL DEFAULT 'queued', attempts INTEGER NOT NULL DEFAULT 0, next_at INTEGER NOT NULL DEFAULT 0, locked_at INTEGER,
    has_thumb INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, deleted_at INTEGER)`,
  "CREATE TABLE IF NOT EXISTS cert_filed (certificate_id INTEGER PRIMARY KEY)",
  "CREATE TABLE IF NOT EXISTS cert_folders (user_id INTEGER PRIMARY KEY, folder_id TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_mycert_user ON my_certificates(user_id, issued_on)",
  "CREATE INDEX IF NOT EXISTS idx_mycert_drive ON my_certificates(drive_status, next_at)",
  "CREATE INDEX IF NOT EXISTS idx_forms_owner ON forms(owner_id)",
  "CREATE INDEX IF NOT EXISTS idx_cert_mail ON certificates(mail_status, next_at)",
  "CREATE INDEX IF NOT EXISTS idx_cert_sent ON certificates(sent_at)",
  "CREATE INDEX IF NOT EXISTS idx_cert_name ON certificates(name)",
  "CREATE INDEX IF NOT EXISTS idx_cert_serial ON certificates(serial)",
];
export function ensureSchema(env) {
  let p = ready.get(env.SURVEY_DB);
  if (!p) {
    p = env.SURVEY_DB.batch(SQL.map((s) => env.SURVEY_DB.prepare(s))).catch((e) => { ready.delete(env.SURVEY_DB); throw e; });
    ready.set(env.SURVEY_DB, p);
  }
  return p;
}
// จำกัดจำนวนครั้งต่อช่วงเวลา · คืน true = ยังไม่เกิน
export async function allow(env, key, limit, seconds) {
  const t = Math.floor(Date.now() / 1000);
  const row = await env.SURVEY_DB.prepare(`INSERT INTO rates (key, n, expires_at) VALUES (?1, 1, ?2)
    ON CONFLICT(key) DO UPDATE SET n = CASE WHEN expires_at < ?3 THEN 1 ELSE n + 1 END,
      expires_at = CASE WHEN expires_at < ?3 THEN ?2 ELSE expires_at END RETURNING n`).bind(key, t + seconds, t).first();
  return row.n <= limit;
}
