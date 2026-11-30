import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { signJWT } from "../src/lib/crypto.js";
import worker from "../src/index.js";
import { blockedDepartments, canAccessDepartment, departmentOfPage, departmentOfApi, workRecordAllowed, ownsProjectIn } from "../src/lib/department-access.js";

const secret = "department-access-test";
function setup() {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT,full_name TEXT,role TEXT,status TEXT,created_at TEXT,deleted_at TEXT,session_version INTEGER DEFAULT 1);
    CREATE TABLE academic_years(id INTEGER PRIMARY KEY,year_be INTEGER,status TEXT);
    CREATE TABLE academic_terms(id INTEGER PRIMARY KEY,academic_year_id INTEGER,term_number INTEGER,name TEXT,status TEXT);
    CREATE TABLE staff_profiles(user_id INTEGER,position TEXT,subjects TEXT,phone TEXT,homeroom_classroom TEXT,license_expiry_date TEXT);
    CREATE TABLE projects(id INTEGER PRIMARY KEY,name TEXT,department TEXT,management_area TEXT);
    CREATE TABLE project_owners(project_id INTEGER,user_id INTEGER);
    INSERT INTO users(id,email,full_name,role,status) VALUES(1,'a','ครูวิชาการ','teacher','active'),(2,'b','ครูงบประมาณ','teacher','active'),
      (3,'c','ผู้ดูแล','superadmin','active'),(4,'d','ผู้บริหาร','executive','active');
    INSERT INTO projects VALUES(10,'โครงการงบ','budget',NULL);
    INSERT INTO project_owners VALUES(10,1);`);
  const prepare = (sql) => { let a = []; return { bind(...v) { a = v; return this; }, async first() { return db.prepare(sql).get(...a) || null; },
    async all() { return { results: db.prepare(sql).all(...a) }; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; } }; };
  const env = { DB: { prepare, batch: async (s) => { const out = []; for (const x of s) out.push(await x.run()); return out; } }, JWT_SECRET: secret,
    ASSETS: { fetch: async () => new Response("page", { status: 200 }) } };
  return { db, env };
}
async function membership(db, env) {
  await blockedDepartments(env, { id: 1, role: "teacher" }); // สร้างตาราง personnel_records/department_staff
  db.exec(`INSERT INTO personnel_records(full_name,status,user_id,departments) SELECT full_name,'active',id,'' FROM users
      WHERE id IN (1,2) AND id NOT IN (SELECT user_id FROM personnel_records WHERE user_id IS NOT NULL);
    UPDATE personnel_records SET departments='วิชาการ' WHERE user_id=1;
    UPDATE personnel_records SET departments='งบประมาณ' WHERE user_id=2;`);
}

test("สมาชิกฝ่ายเข้าได้ คนนอกฝ่ายเข้าไม่ได้ ผู้บริหาร/superadmin เข้าได้ทุกฝ่าย", async () => {
  const { db, env } = setup();
  await membership(db, env);
  assert.equal(await canAccessDepartment(env, { id: 1, role: "teacher" }, "academic"), true);
  assert.equal(await canAccessDepartment(env, { id: 1, role: "teacher" }, "budget"), false);
  assert.equal(await canAccessDepartment(env, { id: 2, role: "teacher" }, "budget"), true);
  assert.equal(await canAccessDepartment(env, { id: 3, role: "superadmin" }, "budget"), true);
  assert.equal(await canAccessDepartment(env, { id: 4, role: "executive" }, "personnel"), true);
  assert.equal(await canAccessDepartment(env, { id: 1, role: "teacher" }, "staff"), true, "หมวดที่ไม่ใช่ฝ่ายไม่ถูกกัน");
  assert.equal(await ownsProjectIn(env, { id: 1 }, "budget"), true);
  assert.equal(await ownsProjectIn(env, { id: 2 }, "academic"), false);
});

test("จับคู่หน้าเว็บ/API กับฝ่าย และรายการงานของผู้รับผิดชอบนอกฝ่าย", () => {
  const u = (p) => new URL(p, "https://school.example");
  assert.equal(departmentOfPage(u("/department.html?dept=budget")), "budget");
  assert.equal(departmentOfPage(u("/department-staff?dept=general&view=staff")), "general");
  assert.equal(departmentOfPage(u("/work-center.html?area=academic&topic=7")), "academic");
  assert.equal(departmentOfPage(u("/work-center.html?area=academic&record=5")), null);
  assert.equal(departmentOfPage(u("/work-center.html?area=staff")), null);
  assert.equal(departmentOfPage(u("/personnel.html")), "personnel");
  assert.equal(departmentOfPage(u("/facilities.html")), "general");
  assert.equal(departmentOfPage(u("/timetable.html")), null, "หน้าที่มีกติกาเดิม ไม่ถูกกันซ้ำ");
  assert.equal(departmentOfApi("/api/department-staff/budget", "GET"), "budget");
  assert.equal(departmentOfApi("/api/department-staff/budget/3/photo", "GET"), "budget");
  assert.equal(departmentOfApi("/api/personnel/overview", "GET"), "personnel");
  assert.equal(departmentOfApi("/api/personnel/leave-stats", "GET"), null);
  const blocked = ["budget"];
  assert.equal(workRecordAllowed({ id: 1 }, blocked, { area: "budget", created_by: 2, responsible_user_id: 1 }), true);
  assert.equal(workRecordAllowed({ id: 1 }, blocked, { area: "budget", created_by: 2, responsible_user_id: 2 }), false);
  assert.equal(workRecordAllowed({ id: 1 }, blocked, { area: "academic", created_by: 2, responsible_user_id: 2 }), true);
});

test("เปิดลิงก์ตรง: คนนอกฝ่ายถูกพากลับหน้าแรก, API ของฝ่ายตอบ 403", async () => {
  const { db, env } = setup();
  await membership(db, env);
  const cookie = async (id) => ({ Cookie: `bpd_session=${await signJWT({ sub: id, sv: 1 }, secret)}` });
  const get = async (path, id) => worker.fetch(new Request("https://school.example" + path, { headers: await cookie(id) }), env, { waitUntil() {} });
  let r = await get("/department.html?dept=general", 1);
  assert.equal(r.status, 302);
  assert.match(r.headers.get("location"), /dashboard\.html\?denied=department/);
  assert.equal((await get("/department.html?dept=academic", 1)).status, 200);
  assert.equal((await get("/department.html?dept=budget", 1)).status, 200, "ผู้รับผิดชอบโครงการนอกฝ่ายยังเปิดหน้าโครงการได้");
  assert.equal((await get("/personnel.html", 1)).status, 302);
  assert.equal((await get("/personnel.html", 3)).status, 200);
  assert.equal((await get("/facilities.html", 4)).status, 200);
  r = await get("/api/department-staff/personnel", 1);
  assert.equal(r.status, 403);
  assert.equal((await get("/api/personnel/overview", 2)).status, 403);
  // ยังไม่เข้าสู่ระบบ: ปล่อยให้หน้าเว็บพาไปล็อกอินเอง
  assert.equal((await worker.fetch(new Request("https://school.example/personnel.html"), env, { waitUntil() {} })).status, 200);
});
