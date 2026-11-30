import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/^\s*\/\/.*$/gm, ""));

test("ระบบทดสอบแยกจากระบบจริง: D1 คนละก้อน ไม่ผูกธนาคาร/R2 ไม่มี cron", () => {
  const staging = config.env?.staging;
  assert.ok(staging, "ต้องมี env.staging");
  assert.equal(staging.name, "banpadeng-school-db-staging");
  assert.notEqual(staging.name, config.name);
  const prodIds = config.d1_databases.map((d) => d.database_id);
  assert.equal(staging.d1_databases.length, 1);
  assert.equal(staging.d1_databases[0].binding, "DB");
  assert.ok(!prodIds.includes(staging.d1_databases[0].database_id), "ห้ามใช้ฐานจริง");
  assert.ok(!staging.d1_databases.some((d) => d.binding === "BANK_DB"));
  assert.equal(staging.r2_buckets, undefined);
  assert.deepEqual(staging.triggers?.crons, []);
  assert.ok(!staging.routes.some((r) => r.pattern === "system.banpadengschool.ac.th"));
});

test("deploy ระบบทดสอบมาจากสาขา staging เท่านั้น และ production ยังผูกกับ main", () => {
  const stagingFlow = readFileSync(".github/workflows/deploy-staging.yml", "utf8");
  assert.match(stagingFlow, /branches: \[staging\]/);
  assert.match(stagingFlow, /--env staging --remote --file schema\.sql/);
  assert.match(stagingFlow, /wrangler@4 deploy --env staging/);
  assert.match(readFileSync(".github/workflows/cloudflare-deploy.yml", "utf8"), /branches: \[main\]/);
});
