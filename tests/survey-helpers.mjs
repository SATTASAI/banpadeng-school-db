// D1/R2/ASSETS จำลองบน node:sqlite
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { signJWT } from "../src/lib/crypto.js";
export function d1() {
  const db = new DatabaseSync(":memory:");
  const prepare = (sql) => {
    let args = [];
    const go = (kind) => {
      const st = db.prepare(sql), a = /\?\d/.test(sql) ? [Object.fromEntries(args.map((v, i) => [`?${i + 1}`, v]))] : args;
      return kind === "all" ? st.all(...a) : st.run(...a);
    };
    const api = { bind: (...v) => { args = v; return api; }, first: async () => go("all")[0] ?? null, all: async () => ({ results: go("all") }), run: async () => go("run") };
    return api;
  };
  return { raw: db, prepare, batch: async (list) => { for (const s of list) await s.run(); } };
}
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
export async function setup() {
  const SURVEY_DB = d1(), DB = d1(), waits = [];
  DB.raw.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT,full_name TEXT,role TEXT,status TEXT,session_version INTEGER,password_changed_at TEXT,last_login_at TEXT,created_at TEXT,deleted_at TEXT);
    CREATE TABLE viewer_accounts(user_id INTEGER,expires_at TEXT);
    CREATE TABLE auth_sessions(id TEXT PRIMARY KEY,user_id INTEGER,revoked_at TEXT,last_seen_at TEXT DEFAULT(datetime('now')));
    CREATE TABLE students(id INTEGER PRIMARY KEY,student_code TEXT,full_name TEXT,classroom TEXT,grade_level TEXT,status TEXT,name_prefix TEXT,first_name TEXT,last_name TEXT);
    CREATE TABLE staff_profiles(user_id INTEGER PRIMARY KEY,position TEXT,subjects TEXT,phone TEXT,homeroom_classroom TEXT,license_expiry_date TEXT);
    CREATE TABLE audit_logs(id INTEGER PRIMARY KEY,user_id INTEGER,action TEXT,resource TEXT,resource_id INTEGER,details TEXT);
    INSERT INTO users(id,email,full_name,role,status,session_version) VALUES(1,'k@x.co','ครูหนึ่ง','teacher','active',1),(2,'b@x.co','ครูสอง','teacher','active',1),(3,'v@x.co','ผู้ชม',NULL,'active',1);
    INSERT INTO viewer_accounts VALUES(3,NULL);
    INSERT INTO auth_sessions(id,user_id) VALUES('s1',1),('s2',2),('s3',3);
    INSERT INTO students VALUES(5,'1234','x','1','ป.6','enrolled','เด็กหญิง','ผึ้ง','ดี');`);
  const files = new Map([["bg/a.png", PNG]]);
  const env = { DB, SURVEY_DB, JWT_SECRET: "test-secret", RESEND_API_KEY: "test",
    SURVEY_FILES: { get: async (k) => files.has(k) ? { arrayBuffer: async () => Uint8Array.from(files.get(k)).buffer } : null, put: async (k, v) => files.set(k, v) },
    ASSETS: { fetch: async (r) => new Response(readFileSync(new URL(`../public${new URL(r.url).pathname}`, import.meta.url))) } };
  const { handleSurveyRoute, surveyMailQueue } = await import("../src/survey/routes.js");
  const O = "https://system.banpadengschool.ac.th";
  const call = async (path, method = "GET", body, cookie = "") => {
    const res = await handleSurveyRoute(new Request(O + path, { method, headers: { origin: O, cookie }, body: body && JSON.stringify(body) }), env, { waitUntil: (p) => waits.push(p) }, path.split("?")[0], method);
    return { status: res.status, headers: res.headers, data: res.headers.get("content-type")?.includes("json") ? await res.json() : res };
  };
  const login = async (id) => `bpd_session=${await signJWT({ sub: id, sv: 1, sid: `s${id}` }, env.JWT_SECRET)}`;
  const make = async (cookie, template, change = {}) => {
    const { data: { id } } = await call("/api/survey/forms", "POST", { template }, cookie);
    SURVEY_DB.raw.prepare("UPDATE forms SET cert = json_set(cert,'$.bg',json(?)) WHERE id=?").run('{"key":"bg/a.png","type":"image/png"}', id);
    const { data: f } = await call(`/api/survey/forms/${id}`, "GET", null, cookie);
    const r = await call(`/api/survey/forms/${id}`, "PUT", { ...f, status: "open", settings: { ...f.settings, ...change } }, cookie);
    if (r.status !== 200) throw new Error(r.data.error);
    return f;
  };
  return { env, queue: () => surveyMailQueue(env), call, login, make, files, png: PNG, settle: async () => { while (waits.length) await waits.shift(); }, cert: () => SURVEY_DB.raw.prepare("SELECT * FROM certificates ORDER BY id DESC").get() };
}
