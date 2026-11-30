import { projectVisibility, canViewProject, visibleFinancialRows, validateProjectOwners, rowsByIds } from './lib/project-access.js';
import {handleSchoolPasskeys} from './routes/passkeys.js';
import { handleTransferNotices } from './routes/transfer-notices.js';
import { handleStudentTransfers, ensureStudentTransfers, transferSummary } from './routes/student-transfers.js';
import { handleThaiSchools } from './routes/thai-schools.js';
import { RANK_CHOICES, rankChoiceToRecord, recordToRankChoice } from "./lib/rank-choice.js";
import {handleEvaluationRead} from './evaluation/read.js';
import {handlePaDirectory} from './evaluation/pa-directory.js';
import {handleEvaluationLink} from './evaluation/link.js';
import {EVALUATION_ORIGIN} from './evaluation/session-link.js';
import { workScopeCondition } from "./lib/work-scopes.js";
import {handleDepartmentStaffRoute, ensureDepartmentStaff} from './routes/department-staff.js';
import {handleNavVisibilityRoute} from './routes/nav-visibility.js';
import {DEPARTMENT_DENIED,blockedDepartments,canAccessDepartment,workRecordAllowed,departmentOfPage,departmentOfApi,ownsProjectIn} from './lib/department-access.js';
import {handleShortcutsRoute} from './routes/shortcuts.js';
import {handleFeedbackRoute} from './routes/feedback.js';
import {handleLeaveRoute} from './routes/leave.js';
import {handleOfficialDutyRoute} from './routes/official-duty.js';
import {handleSupervisionRoute,supervisionMaintenance} from './routes/supervision.js';
import {handleTeachingWorksRoute} from './routes/teaching-works.js';
import {handleLessonPlansRoute} from './routes/lesson-plans.js';
import {handleEbooksRoute} from './routes/ebooks.js';
import {handleProjectFilesRoute} from './routes/project-files.js';
import {handleActivitySsoRoute} from './routes/activity-sso.js';
import {handleTeachingMediaSsoRoute} from './routes/teachingmedia-sso.js';
import {handlePublicServiceSsoRoute} from './routes/publicservice-sso.js';
import {handleBpdSupervisorSsoRoute} from './routes/bpdsupervisor-sso.js';
import {createSession,revokeSession,revokeAllSessions,listSessions,alertLockout,lockedNow,verifyTurnstile,TURNSTILE_ERROR,securityAlert,superadminIds,applySecurityHeaders,ensureSessionSchema} from './lib/auth-sessions.js';
import {googleOAuthTokenError} from './lib/google-oauth-errors.js';
import {databaseQuotaResponse} from './lib/database-errors.js';
import {handleAdminCleanup} from './routes/admin-cleanup.js';
import { handleUsageRoute } from './routes/usage.js';
import { handleNotifications } from './routes/notifications.js';
import { handlePendingWork } from './routes/pending-work.js';
import { handleStudentDeletionRoute } from './routes/student-deletion.js';
import { handleStudentInsuranceRoute } from './routes/student-insurance.js';
import { handleLearningBasesRoute } from './routes/learning-bases.js';
import { handleScholarshipRoute, handleScholarshipVendor } from './routes/scholarships.js';
import { handleMeritRoute } from './routes/student-merit.js';
import { handleStudentTrackingRoute, trackingReminders } from './routes/student-tracking.js';
import { handleTeacherRecordsRoute } from './routes/teacher-records.js';
import { handleStaffDeletionRoute } from './routes/staff-deletion.js';
import { stripGradeOwned, GRADE_OWNED_MESSAGE } from './lib/grade-owned.js';
import { schemaIsCurrent, markSchemaCurrent } from './lib/schema-stamp.js';
import { money, sumMoney, financialTotals, projectFinancialRows, workingFiscalYear, calendarFiscalYear } from './lib/project-finance.js';
import {
  generateSalt,
  hashPassword,
  verifyPassword,
  signJWT,
  buildSessionCookie,
  buildClearCookie,
} from "./lib/crypto.js";
import { getCurrentUser, jsonResponse, isAdmin, viewerMayAccess, viewerExpired, VIEWER_BLOCKED, VIEWER_COLUMNS, applyViewer, ensureViewerTable, ensureEducationStaffTable, forgetCurrentUser } from "./lib/auth.js";
import { VIEW_AS_BLOCKED, endViewAs, viewAsMayWrite } from "./lib/view-as.js";
import { handleViewAsRoute, viewAsState } from "./routes/view-as.js";
import { canManageAllStudents, homeroomRooms, canSeeStudentPrivate, basicStudent, roomKey } from "./lib/student-access.js";
import { ensurePersonnelData, upsertSelfRegisteredPersonnel } from "./lib/personnel-data.js";
import { mergeConfirmedPersonnel } from "./lib/personnel-merge.js";
import { splitName, joinName, hasSpacedPrefix, validateNamePart } from "./lib/self-name.js";
import { importStaffRows } from "./lib/staff-import.js";
import { importProjectRows, upsertProjectRow, findDuplicateProject } from "./lib/project-import.js";
import { ensureAcademicData, getCurrentAcademicPeriod } from "./lib/academic-data.js";
import {
  ACADEMIC_CENTERS,
  getAcademicCenter,
  getAcademicTopicKeys,
  resolveAcademicCenterKey,
} from "./lib/academic-registry.js";
import { handleAcademicPeriodRoute } from "./routes/academic-periods.js";
import { handleWorkCalendarRoute } from "./routes/work-calendar.js";
import { handleBackupExport, getBackupOverview } from "./routes/backup-export.js";
import { handleDriveAudit } from "./routes/drive-audit.js";
import { handleDriveBackupManifest, handleDriveBackupFile } from "./routes/drive-backup.js";
import { handleLearnerAnalysisRoute } from "./routes/learner-analysis.js";
import { handleTimetableSyncRoute } from "./routes/timetable-sync.js";
import { handleTimetableReadRoute, handleTimetableRoute } from "./routes/timetable.js";
import { handleSchoolBankRoute } from "./routes/school-bank.js";
import { ensureBudgetSchema, handleBudgetRoute } from "./routes/budget.js";
import { handleProcurementRoute } from "./routes/procurement.js";
import { dispatchLineNotifications, ensureLineFeedSchema } from "./lib/line-feed.js";
import { dispatchPushNotifications, pushLinkStatus, handlePushRoute, pushSubscribersReport, pushTestUser, pushInbox, pushPrefs, pushChatUnread } from "./lib/push-feed.js";
import { handlePersonnelRoute } from "./routes/personnel.js";
import { ensureCorrespondenceSchema, handleCorrespondenceRoute } from "./routes/correspondence.js";
import { handleProjectWorkflowRoute, budgetDirectorIds, projectWorkflowSnapshots, canAccessBudgetSupportingDocument, notifyBudgetSupportingDocument, canManageProjectFinance, PROJECT_FUNDING_TYPES, projectFundingSummary, currentProjectFiscalYear } from "./routes/project-workflow.js";

import { handleProjectBalanceRoute } from "./routes/project-balance.js";
import { dashboardActivitySummary, ensureDashboardRevision, dashboardRevision } from "./lib/dashboard-summary.js";
import { substituteDashboardSummary } from "./lib/personnel-stats.js";
import { attendanceDashboard } from "./lib/student-attendance.js";
import { checkSubmitGuard } from "./lib/submit-guard.js";
import { handlePasswordResetRoute } from "./routes/password-reset.js";
import { teachingMaster, loadByPersonnel } from "./lib/teaching-master.js";
import { ensureLinePersonalSchema, handleLinePersonalEvent, handleLinePersonalRoute, getLinkedLineUsers, maintenancePersonalRecipients, maintenancePersonalHeadline } from "./lib/line-personal.js";

let extendedSchemaReady = false;
let lineSchemaReady = false;
const authSecuritySchemaReady = new WeakSet();
async function ensureAuthSecuritySchema(env) {
  if (authSecuritySchemaReady.has(env.DB)) return;
  const { results } = await env.DB.prepare("PRAGMA table_info(users)").all();
  const columns = new Set(results.map((column) => column.name));
  const additions = [
    ["session_version", "INTEGER NOT NULL DEFAULT 1"],
    ["password_changed_at", "TEXT"],
    ["last_login_at", "TEXT"],
  ];
  for (const [name, definition] of additions) {
    if (!columns.has(name)) await env.DB.prepare(`ALTER TABLE users ADD COLUMN ${name} ${definition}`).run();
  }
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS auth_login_throttles (
      throttle_key TEXT PRIMARY KEY,
      failure_count INTEGER NOT NULL DEFAULT 0,
      first_failed_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_failed_at TEXT NOT NULL DEFAULT (datetime('now')),
      locked_until TEXT)`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_auth_login_throttles_locked ON auth_login_throttles(locked_until)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id), action TEXT NOT NULL, resource TEXT NOT NULL,
      resource_id INTEGER, details TEXT, ip_address TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS viewer_accounts (
      user_id INTEGER PRIMARY KEY REFERENCES users(id), expires_at TEXT, created_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
  ]);
  authSecuritySchemaReady.add(env.DB);
}
async function ensureUserDeletionSchema(env) {
  const { results } = await env.DB.prepare("PRAGMA table_info(users)").all();
  const columns = new Set(results.map((column) => column.name));
  if (!columns.has("deleted_at")) await env.DB.prepare("ALTER TABLE users ADD COLUMN deleted_at TEXT").run();
  if (!columns.has("deleted_by")) await env.DB.prepare("ALTER TABLE users ADD COLUMN deleted_by INTEGER REFERENCES users(id)").run();
}
async function ensureProjectExpenseSchema(env) {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS project_expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      expense_date TEXT NOT NULL, document_no TEXT, category TEXT NOT NULL DEFAULT 'other',
      description TEXT NOT NULL, payee TEXT, amount REAL NOT NULL CHECK (amount > 0),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('draft','pending','approved','paid','rejected','cancelled')),
      attachment_url TEXT, notes TEXT, created_by INTEGER NOT NULL REFERENCES users(id),
      approved_by INTEGER REFERENCES users(id), approved_at TEXT, paid_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_project_expenses_project ON project_expenses(project_id, expense_date DESC)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_project_expenses_status ON project_expenses(status, expense_date DESC)"),
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_project_expenses_opening ON project_expenses(project_id) WHERE category = 'opening_balance'"),
    env.DB.prepare("DROP TRIGGER IF EXISTS trg_project_expenses_insert"),
    env.DB.prepare(`CREATE TRIGGER IF NOT EXISTS trg_project_expenses_insert AFTER INSERT ON project_expenses BEGIN
      UPDATE projects SET spent_amount = COALESCE((SELECT SUM(CAST(ROUND(amount*100+0.000001) AS INTEGER)) FROM project_expenses WHERE project_id = NEW.project_id AND status = 'paid'), 0)/100.0
      WHERE id = NEW.project_id; END`),
    env.DB.prepare("DROP TRIGGER IF EXISTS trg_project_expenses_update"),
    env.DB.prepare(`CREATE TRIGGER IF NOT EXISTS trg_project_expenses_update AFTER UPDATE ON project_expenses BEGIN
      UPDATE projects SET spent_amount = COALESCE((SELECT SUM(CAST(ROUND(amount*100+0.000001) AS INTEGER)) FROM project_expenses WHERE project_id = OLD.project_id AND status = 'paid'), 0)/100.0
      WHERE id = OLD.project_id;
      UPDATE projects SET spent_amount = COALESCE((SELECT SUM(CAST(ROUND(amount*100+0.000001) AS INTEGER)) FROM project_expenses WHERE project_id = NEW.project_id AND status = 'paid'), 0)/100.0
      WHERE id = NEW.project_id; END`),
    env.DB.prepare("DROP TRIGGER IF EXISTS trg_project_expenses_delete"),
    env.DB.prepare(`CREATE TRIGGER IF NOT EXISTS trg_project_expenses_delete AFTER DELETE ON project_expenses BEGIN
      UPDATE projects SET spent_amount = COALESCE((SELECT SUM(CAST(ROUND(amount*100+0.000001) AS INTEGER)) FROM project_expenses WHERE project_id = OLD.project_id AND status = 'paid'), 0)/100.0
      WHERE id = OLD.project_id; END`),
  ]);

  // รักษายอดใช้จริงเดิม: แปลงเป็นรายการยกมาเพียงครั้งเดียวก่อนให้ trigger เป็นผู้คำนวณต่อ
  await env.DB.prepare(
    `INSERT OR IGNORE INTO project_expenses
       (project_id, expense_date, document_no, category, description, amount, status, notes, created_by, approved_by, approved_at, paid_at)
     SELECT p.id, date('now','+7 hours'), 'OPENING-' || p.id, 'opening_balance',
            'ยอดใช้จริงยกมาก่อนเปิดทะเบียนเบิกจ่าย', p.spent_amount, 'paid',
            'ระบบสร้างอัตโนมัติเพื่อรักษายอดเดิม', p.created_by, p.created_by, datetime('now'), datetime('now')
     FROM projects p
     WHERE COALESCE(p.spent_amount, 0) > 0
       AND NOT EXISTS (SELECT 1 FROM project_expenses e WHERE e.project_id = p.id)`
  ).run();

  await env.DB.prepare(
    `UPDATE projects
     SET spent_amount = COALESCE((
       SELECT SUM(CAST(ROUND(e.amount*100+0.000001) AS INTEGER))/100.0 FROM project_expenses e
       WHERE e.project_id = projects.id AND e.status = 'paid'
     ), 0)`
  ).run();
}

async function ensureInventorySchema(env) {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS inventory_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT, item_code TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      item_type TEXT NOT NULL CHECK (item_type IN ('material','equipment')), category TEXT, unit TEXT NOT NULL DEFAULT 'ชิ้น',
      department TEXT NOT NULL DEFAULT 'budget', location TEXT, custodian TEXT,
      current_quantity REAL NOT NULL DEFAULT 0 CHECK (current_quantity >= 0),
      minimum_quantity REAL NOT NULL DEFAULT 0 CHECK (minimum_quantity >= 0), unit_price REAL NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
      brand_model TEXT, serial_number TEXT, purchase_date TEXT, fiscal_year TEXT, budget_source TEXT, vendor TEXT, warranty_expiry TEXT,
      item_condition TEXT NOT NULL DEFAULT 'good', status TEXT NOT NULL DEFAULT 'active', notes TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS inventory_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT, item_id INTEGER NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
      transaction_type TEXT NOT NULL, transaction_date TEXT NOT NULL, document_no TEXT, quantity REAL NOT NULL CHECK (quantity > 0),
      quantity_change REAL NOT NULL, related_transaction_id INTEGER REFERENCES inventory_transactions(id), unit_price REAL,
      from_location TEXT, to_location TEXT, recipient TEXT, due_date TEXT, notes TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS inventory_inspections (
      id INTEGER PRIMARY KEY AUTOINCREMENT, item_id INTEGER NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
      inspection_date TEXT NOT NULL, quantity_found REAL NOT NULL CHECK (quantity_found >= 0), item_condition TEXT NOT NULL,
      result TEXT NOT NULL, location TEXT, inspector TEXT, notes TEXT, next_inspection_date TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS file_attachments (
      id INTEGER PRIMARY KEY AUTOINCREMENT, entity_type TEXT NOT NULL, entity_id INTEGER NOT NULL, object_key TEXT NOT NULL UNIQUE,
      file_name TEXT NOT NULL, mime_type TEXT NOT NULL, file_size INTEGER NOT NULL, uploaded_by INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(entity_type, entity_id))`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_inventory_items_type ON inventory_items(item_type, status)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_inventory_items_department ON inventory_items(department, location)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_inventory_transactions_item ON inventory_transactions(item_id, transaction_date DESC)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_inventory_inspections_item ON inventory_inspections(item_id, inspection_date DESC)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_file_attachments_entity ON file_attachments(entity_type, entity_id)"),
    env.DB.prepare(`CREATE TRIGGER IF NOT EXISTS trg_inventory_transaction_before_insert
      BEFORE INSERT ON inventory_transactions WHEN NEW.quantity_change < 0
      AND COALESCE((SELECT current_quantity FROM inventory_items WHERE id = NEW.item_id), 0) + NEW.quantity_change < 0
      BEGIN SELECT RAISE(ABORT, 'INSUFFICIENT_INVENTORY'); END`),
    env.DB.prepare(`CREATE TRIGGER IF NOT EXISTS trg_inventory_transaction_after_insert
      AFTER INSERT ON inventory_transactions BEGIN
      UPDATE inventory_items SET current_quantity = current_quantity + NEW.quantity_change,
      unit_price = CASE WHEN NEW.unit_price IS NOT NULL AND NEW.unit_price >= 0 THEN NEW.unit_price ELSE unit_price END,
      updated_at = datetime('now') WHERE id = NEW.item_id; END`),
  ]);
  try {
    await env.DB.prepare("ALTER TABLE inventory_items ADD COLUMN management_area TEXT").run();
  } catch (error) {
    if (!String(error?.message || error).toLowerCase().includes("duplicate column")) throw error;
  }
}

// เพิ่มข้อมูลผู้ให้บริการจัดเก็บไฟล์โดยไม่ทำลายรายการแนบไฟล์ R2 เดิม
async function ensureAttachmentStorageSchema(env) {
  const columns = [
    ["storage_provider", "TEXT NOT NULL DEFAULT 'r2'"],
    ["drive_file_id", "TEXT"],
    ["drive_web_url", "TEXT"],
    ["storage_error", "TEXT"],
    ["file_hash", "TEXT"],
  ];
  for (const [name, definition] of columns) {
    try {
      await env.DB.prepare(`ALTER TABLE file_attachments ADD COLUMN ${name} ${definition}`).run();
    } catch (error) {
      // คอลัมน์มีอยู่แล้วจากการ deploy ก่อนหน้า ให้ทำงานต่อได้
      if (!String(error?.message || error).toLowerCase().includes("duplicate column")) throw error;
    }
  }
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_file_attachments_storage ON file_attachments(storage_provider, drive_file_id)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_file_attachments_hash ON file_attachments(file_hash)").run();
}

// เพิ่มสถานะการแนบไฟล์และการเก็บรายการซ้ำ โดยไม่ลบทะเบียนเอกสารเดิม
async function ensureDocumentWorkflowSchema(env) {
  const columns = [
    ["record_status", "TEXT NOT NULL DEFAULT 'active'"],
    ["duplicate_of_id", "INTEGER"],
    ["archived_at", "TEXT"],
    ["archive_reason", "TEXT"],
    ["upload_status", "TEXT NOT NULL DEFAULT 'none'"],
    ["upload_error", "TEXT"],
    ["attachment_updated_at", "TEXT"],
  ];
  for (const [name, definition] of columns) {
    try {
      await env.DB.prepare(`ALTER TABLE documents ADD COLUMN ${name} ${definition}`).run();
    } catch (error) {
      if (!String(error?.message || error).toLowerCase().includes("duplicate column")) throw error;
    }
  }
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_documents_record_status ON documents(record_status, updated_at DESC)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_documents_duplicate ON documents(duplicate_of_id)").run();
}

async function ensureMaintenanceSchema(env) {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS facilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT, facility_code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, facility_type TEXT NOT NULL,
      building_name TEXT, floor TEXT, location_detail TEXT, responsible_person TEXT, status TEXT NOT NULL DEFAULT 'active', notes TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS maintenance_counters (
      buddhist_year INTEGER PRIMARY KEY, last_number INTEGER NOT NULL DEFAULT 0)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS maintenance_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT, request_no TEXT NOT NULL UNIQUE, facility_id INTEGER REFERENCES facilities(id),
      inventory_item_id INTEGER REFERENCES inventory_items(id), custom_location TEXT, title TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal', status TEXT NOT NULL DEFAULT 'reported', reported_by INTEGER NOT NULL REFERENCES users(id),
      assigned_to INTEGER REFERENCES users(id), due_date TEXT, estimated_cost REAL NOT NULL DEFAULT 0, actual_cost REAL NOT NULL DEFAULT 0,
      resolution TEXT, started_at TEXT, completed_at TEXT, verified_by INTEGER REFERENCES users(id), verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS maintenance_updates (
      id INTEGER PRIMARY KEY AUTOINCREMENT, request_id INTEGER NOT NULL REFERENCES maintenance_requests(id) ON DELETE CASCADE,
      previous_status TEXT, new_status TEXT, comment TEXT, cost_amount REAL NOT NULL DEFAULT 0,
      created_by INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS maintenance_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT, request_id INTEGER NOT NULL REFERENCES maintenance_requests(id) ON DELETE CASCADE,
      channel TEXT NOT NULL DEFAULT 'line', event_type TEXT NOT NULL, delivery_status TEXT NOT NULL,
      error_message TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_facilities_status ON facilities(status, facility_type)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_maintenance_status ON maintenance_requests(status, priority, due_date)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_maintenance_facility ON maintenance_requests(facility_id, created_at DESC)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_maintenance_assigned ON maintenance_requests(assigned_to, status)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_maintenance_updates_request ON maintenance_updates(request_id, created_at DESC)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_maintenance_notifications_request ON maintenance_notifications(request_id, created_at DESC)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_maintenance_notifications_dedup ON maintenance_notifications(request_id, event_type, delivery_status, created_at DESC)"),
  ]);
  try {
    await env.DB.prepare("ALTER TABLE maintenance_requests ADD COLUMN custom_location TEXT").run();
  } catch (error) {
    if (!String(error?.message || error).toLowerCase().includes("duplicate column")) throw error;
  }
  // ผู้รับของแต่ละรายการแจ้งเตือน: กลุ่ม หรือ รายบุคคล
  for (const column of ["recipient_type TEXT", "recipient_user_id INTEGER", "recipient_label TEXT"]) {
    try {
      await env.DB.prepare(`ALTER TABLE maintenance_notifications ADD COLUMN ${column}`).run();
    } catch (error) {
      if (!String(error?.message || error).toLowerCase().includes("duplicate column")) throw error;
    }
  }
}

async function ensureLineSchema(env) {
  if (lineSchemaReady) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS line_targets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_type TEXT NOT NULL CHECK (target_type IN ('user','group','room')),
      target_id TEXT NOT NULL UNIQUE,
      display_name TEXT,
      source_user_id TEXT,
      status TEXT NOT NULL DEFAULT 'detected' CHECK (status IN ('detected','active','disabled')),
      is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0,1)),
      first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_event_type TEXT,
      selected_by INTEGER REFERENCES users(id),
      selected_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS line_webhook_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      webhook_event_id TEXT UNIQUE,
      target_id TEXT,
      source_type TEXT,
      event_type TEXT NOT NULL,
      received_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_line_targets_default ON line_targets(is_default, status)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_line_targets_last_seen ON line_targets(last_seen_at DESC)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_line_webhook_events_received ON line_webhook_events(received_at DESC)"),
  ]);
  await ensureLinePersonalSchema(env);
  lineSchemaReady = true;
}

async function ensureWorkRecordSchema(env) {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS work_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      area TEXT NOT NULL,
      topic_key TEXT NOT NULL,
      topic_label TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      academic_year_id INTEGER REFERENCES academic_years(id),
      academic_term_id INTEGER REFERENCES academic_terms(id),
      responsible_user_id INTEGER REFERENCES users(id),
      start_date TEXT,
      due_date TEXT,
      status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','in_progress','waiting','completed','cancelled')),
      priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
      progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
      notes TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id),
      updated_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      CHECK (start_date IS NULL OR due_date IS NULL OR start_date <= due_date)
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS work_record_updates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      work_record_id INTEGER NOT NULL REFERENCES work_records(id) ON DELETE CASCADE,
      previous_status TEXT,
      new_status TEXT,
      progress_percent INTEGER,
      comment TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_work_records_area_topic ON work_records(area,topic_key,status,updated_at DESC)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_work_records_period ON work_records(academic_year_id,academic_term_id)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_work_records_responsible ON work_records(responsible_user_id,status,due_date)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_work_record_updates_record ON work_record_updates(work_record_id,created_at DESC)"),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS system_settings (
      setting_key TEXT PRIMARY KEY,
      setting_value TEXT,
      updated_by INTEGER REFERENCES users(id),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`),
  ]);
}

async function ensureExtendedSchema(env) {
  if (extendedSchemaReady) return;
  if (await schemaIsCurrent(env)) { extendedSchemaReady = true; return; }
  await ensureUserDeletionSchema(env);
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS student_support_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT, student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      case_type TEXT NOT NULL, risk_level TEXT NOT NULL DEFAULT 'normal', summary TEXT NOT NULL, action_taken TEXT,
      follow_up_date TEXT, status TEXT NOT NULL DEFAULT 'open', referred_to TEXT, created_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, department TEXT NOT NULL, academic_year_id INTEGER,
      project_id INTEGER, document_type TEXT, keywords TEXT, file_name TEXT, file_url TEXT, mime_type TEXT, file_size INTEGER,
      version INTEGER NOT NULL DEFAULT 1, access_level TEXT NOT NULL DEFAULT 'staff', uploaded_by INTEGER REFERENCES users(id),
      record_status TEXT NOT NULL DEFAULT 'active', duplicate_of_id INTEGER, archived_at TEXT, archive_reason TEXT,
      upload_status TEXT NOT NULL DEFAULT 'none', upload_error TEXT, attachment_updated_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id), action TEXT NOT NULL, resource TEXT NOT NULL,
      resource_id INTEGER, details TEXT, ip_address TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS backup_registry (
      id INTEGER PRIMARY KEY AUTOINCREMENT, backup_type TEXT NOT NULL DEFAULT 'export', file_name TEXT NOT NULL,
      table_count INTEGER, row_count INTEGER, created_by INTEGER REFERENCES users(id), created_at TEXT NOT NULL DEFAULT (datetime('now')))`),
  ]);
  // Preserve the deployed four-department CHECK constraints while exposing
  // kindergarten as its own management area.
  for (const table of ["projects", "work_topics", "documents"]) {
    try {
      await env.DB.prepare(`ALTER TABLE ${table} ADD COLUMN management_area TEXT`).run();
    } catch (error) {
      if (!String(error?.message || error).toLowerCase().includes("duplicate column")) throw error;
    }
  }
  await ensureProjectExpenseSchema(env);
  await ensureBudgetSchema(env);
  await ensureInventorySchema(env);
  await ensureAttachmentStorageSchema(env);
  await ensureDocumentWorkflowSchema(env);
  await ensureMaintenanceSchema(env);
  await ensureLineSchema(env);
  await ensureWorkRecordSchema(env);
  await ensureCorrespondenceSchema(env);
  extendedSchemaReady = true;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ---------- /api/auth/register ----------
export async function handleRegister(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  if (!(await verifyTurnstile(env, body.turnstile_token, request)).ok) return jsonResponse({ error: TURNSTILE_ERROR }, 400);
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const fullName = (body.full_name || "").trim();
  // ตำแหน่ง/วิทยฐานะ: ปุ่มบังคับเลือก (rank_choice) — position แบบพิมพ์เองรองรับไว้สำหรับไคลเอนต์เดิม
  let position = String(body.position || "").trim().slice(0, 200), rankFields = {}, personnelType = null;
  if (body.rank_choice !== undefined) {
    const picked = rankChoiceToRecord(body.rank_choice, body.rank_other);
    if (picked.error) return jsonResponse({ error: picked.error }, 400);
    position = picked.position;
    if (body.rank_choice !== "อื่น ๆ") rankFields = { academic_rank: picked.academic_rank };
    if (picked.personnel_type) personnelType = picked.personnel_type;
  }
  const phone = String(body.phone || "").trim().slice(0, 50);
  const allowedDepartments = new Set(["academic", "early_childhood", "budget", "personnel", "general"]);
  const departments = [...new Set(Array.isArray(body.departments) ? body.departments : [])]
    .filter((department) => allowedDepartments.has(department));
  const subjects = String(body.subjects || "").trim().slice(0, 500) || null;
  const homeroomClassroom = String(body.homeroom_classroom || "").trim().slice(0, 200) || null;
  const responsibleProjects = String(body.responsible_projects || "").trim().slice(0, 1500) || null;
  const rawTeachingPeriods = String(body.teaching_periods ?? "").trim();
  const teachingPeriods = rawTeachingPeriods === "" ? null : Number(rawTeachingPeriods);

  if (!email || !isValidEmail(email)) {
    return jsonResponse({ error: "กรุณากรอกอีเมลให้ถูกต้อง" }, 400);
  }
  if (!fullName) {
    return jsonResponse({ error: "กรุณากรอกชื่อ-นามสกุล" }, 400);
  }
  if (!password || password.length < 8) {
    return jsonResponse({ error: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" }, 400);
  }
  if (!position) {
    return jsonResponse({ error: "กรุณาระบุตำแหน่ง" }, 400);
  }
  if (!phone || !/^[0-9+()\-\s]{8,50}$/.test(phone) || phone.replace(/\D/g, "").length < 8) {
    return jsonResponse({ error: "กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง" }, 400);
  }
  if (!Array.isArray(body.departments) || departments.length === 0 || departments.length !== new Set(body.departments).size) {
    return jsonResponse({ error: "กรุณาเลือกฝ่ายงานที่รับผิดชอบอย่างน้อย 1 ฝ่าย" }, 400);
  }
  if (rawTeachingPeriods && (!Number.isInteger(teachingPeriods) || teachingPeriods < 0 || teachingPeriods > 100)) {
    return jsonResponse({ error: "จำนวนคาบสอนต้องเป็นจำนวนเต็ม 0–100" }, 400);
  }

  // เตรียมทะเบียนบุคลากรก่อนสร้างบัญชี เพื่อให้บัญชีใหม่ไม่ถูกมองเป็นข้อมูลเดิมระหว่าง migration
  await ensurePersonnelData(env);

  const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?")
    .bind(email)
    .first();
  if (existing) {
    return jsonResponse({ error: "อีเมลนี้ถูกใช้สมัครสมาชิกไปแล้ว" }, 409);
  }

  const { count } = await env.DB.prepare("SELECT COUNT(*) as count FROM users").first();
  const isFirstUser = count === 0;

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);

  const result = await env.DB.prepare(
    `INSERT INTO users (email, password_hash, password_salt, full_name, role, status, approved_at)
     VALUES (?, ?, ?, ?, ?, 'active', ?)`
  )
    .bind(
      email,
      passwordHash,
      salt,
      fullName,
      isFirstUser ? "superadmin" : null,
      isFirstUser ? new Date().toISOString() : null
    )
    .run();

  const userId = result.meta.last_row_id;
  try {
    const personnelId = await upsertSelfRegisteredPersonnel(env, {
      user_id: userId,
      email,
      full_name: fullName,
      position,
      phone,
      departments: departments.join(","),
      subjects,
      homeroom_classroom: homeroomClassroom,
      responsible_projects: responsibleProjects,
      teaching_periods: teachingPeriods,
      ...rankFields,
    });
    if (personnelType && personnelId) await env.DB.prepare("UPDATE personnel_records SET personnel_type = ? WHERE id = ?").bind(personnelType, personnelId).run();
  } catch (error) {
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(userId).run().catch(() => null);
    const conflict = String(error?.message || "").startsWith("PERSONNEL_");
    return jsonResponse({
      error: conflict
        ? "พบข้อมูลที่ตรงกับบุคลากรหลายรายการ กรุณาติดต่อผู้ดูแลระบบเพื่อตรวจสอบ"
        : "ไม่สามารถบันทึกข้อมูลบุคลากรได้ กรุณาลองใหม่อีกครั้ง",
    }, conflict ? 409 : 500);
  }
  const registered = await createSession(env, userId, request, "system");
  const token = await signJWT({ sub: userId, sid: registered.sid }, env.JWT_SECRET);

  return jsonResponse(
    {
      user: {
        id: userId,
        email,
        full_name: fullName,
        role: isFirstUser ? "superadmin" : null,
        status: "active",
      },
    },
    201,
    { "Set-Cookie": buildSessionCookie(token) }
  );
}

// ---------- /api/auth/login ----------
async function handleLogin(request, env) {
  try {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !password) {
    return jsonResponse({ error: "กรุณากรอกอีเมลและรหัสผ่าน" }, 400);
  }
  await ensureViewerTable(env);
  if (!(await verifyTurnstile(env, body.turnstile_token, request)).ok) {
    return jsonResponse({ error: TURNSTILE_ERROR }, 400);
  }

  const ipAddress = request.headers.get("CF-Connecting-IP") || "unknown";
  const throttleKey = `${email}|${ipAddress}`.slice(0, 500);
  const throttle = await env.DB.prepare(
    "SELECT failure_count, locked_until FROM auth_login_throttles WHERE throttle_key = ?"
  ).bind(throttleKey).first();
  if (throttle?.locked_until && new Date(`${throttle.locked_until.replace(" ", "T")}Z`).getTime() > Date.now()) {
    return jsonResponse({ error: "มีการลองเข้าสู่ระบบผิดหลายครั้ง กรุณารอ 15 นาทีแล้วลองใหม่" }, 429, { "Retry-After": "900" });
  }

  const user = await env.DB.prepare(
    "SELECT id, email, full_name, role, status, password_hash, password_salt, " + VIEWER_COLUMNS + " FROM users WHERE email = ?"
  )
    .bind(email)
    .first();

  if (!user) {
    await recordFailedLogin(env, throttleKey);
    if (await lockedNow(env, throttleKey)) await alertLockout(env, email, request, "system");
    return jsonResponse({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" }, 401);
  }

  const ok = await verifyPassword(password, user.password_salt, user.password_hash);
  if (!ok) {
    await recordFailedLogin(env, throttleKey);
    if (await lockedNow(env, throttleKey)) await alertLockout(env, email, request, "system");
    return jsonResponse({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" }, 401);
  }

  if (user.status !== "active") {
    return jsonResponse({ error: "บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ" }, 403);
  }
  applyViewer(user);
  if (user.role === "viewer") {
    if (viewerExpired(user)) {
      return jsonResponse({ error: "บัญชีผู้ชมภายนอกหมดอายุแล้ว กรุณาติดต่อโรงเรียน" }, 403);
    }
  }

  await env.DB.batch([
    env.DB.prepare("DELETE FROM auth_login_throttles WHERE throttle_key = ?").bind(throttleKey),
    env.DB.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").bind(user.id),
  ]);
  const current = await env.DB.prepare("SELECT session_version FROM users WHERE id = ?").bind(user.id).first();
  const session = await createSession(env, user.id, request, "system");
  const token = await signJWT({ sub: user.id, sv: Number(current?.session_version || 1), sid: session.sid }, env.JWT_SECRET);

  return jsonResponse(
    {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        status: user.status,
      },
    },
    200,
    { "Set-Cookie": buildSessionCookie(token) }
  );
  } catch(error) {
    const quota=databaseQuotaResponse(error);if(quota)return quota;
    console.error("Login failed",{name:String(error?.name||"Error")});
    return jsonResponse({error:"เกิดข้อผิดพลาดภายในระบบ"},500);
  }
}

async function recordFailedLogin(env, throttleKey) {
  await env.DB.prepare(`INSERT INTO auth_login_throttles
      (throttle_key, failure_count, first_failed_at, last_failed_at, locked_until)
    VALUES (?, 1, datetime('now'), datetime('now'), NULL)
    ON CONFLICT(throttle_key) DO UPDATE SET
      failure_count = CASE
        WHEN first_failed_at < datetime('now','-15 minutes') THEN 1
        ELSE failure_count + 1 END,
      first_failed_at = CASE
        WHEN first_failed_at < datetime('now','-15 minutes') THEN datetime('now')
        ELSE first_failed_at END,
      last_failed_at = datetime('now'),
      locked_until = CASE
        WHEN (CASE WHEN first_failed_at < datetime('now','-15 minutes') THEN 1 ELSE failure_count + 1 END) >= 5
        THEN datetime('now','+15 minutes') ELSE NULL END`).bind(throttleKey).run();
}

// ---------- /api/auth/change-password ----------
export async function handleChangePassword(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const body = await request.json().catch(() => null);
  const currentPassword = String(body?.current_password || "");
  const newPassword = String(body?.new_password || "");
  if (!currentPassword || newPassword.length < 8) {
    return jsonResponse({ error: "รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร" }, 400);
  }
  if (currentPassword === newPassword) {
    return jsonResponse({ error: "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม" }, 400);
  }
  const credential = await env.DB.prepare(
    "SELECT password_hash, password_salt, session_version FROM users WHERE id = ?"
  ).bind(user.id).first();
  if (!credential || !await verifyPassword(currentPassword, credential.password_salt, credential.password_hash)) {
    return jsonResponse({ error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" }, 400);
  }
  const salt = generateSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  await env.DB.batch([
    env.DB.prepare(`UPDATE users SET password_hash = ?, password_salt = ?,
      session_version = COALESCE(session_version,1) + 1, password_changed_at = datetime('now') WHERE id = ?`)
      .bind(passwordHash, salt, user.id),
    env.DB.prepare(`INSERT INTO audit_logs(user_id,action,resource,resource_id,details,ip_address)
      VALUES (?,'change_password','account',?,NULL,?)`)
      .bind(user.id, user.id, request.headers.get("CF-Connecting-IP") || null),
  ]);
  const updated = await env.DB.prepare("SELECT session_version FROM users WHERE id = ?").bind(user.id).first();
  await revokeAllSessions(env, user.id, "password_changed");
  const session = await createSession(env, user.id, request, "system");
  await securityAlert(env, [user.id], "password_changed", "เปลี่ยนรหัสผ่านเรียบร้อย อุปกรณ์อื่นทุกเครื่องถูกออกจากระบบแล้ว — ถ้าไม่ใช่คุณ ให้ติดต่อผู้ดูแลระบบทันที");
  const token = await signJWT({ sub: user.id, sv: Number(updated.session_version), sid: session.sid }, env.JWT_SECRET);
  return jsonResponse({ ok: true }, 200, { "Set-Cookie": buildSessionCookie(token) });
}

// ---------- /api/auth/logout-all ----------
async function handleLogoutAll(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET session_version = COALESCE(session_version,1) + 1 WHERE id = ?").bind(user.id),
    env.DB.prepare(`INSERT INTO audit_logs(user_id,action,resource,resource_id,ip_address)
      VALUES (?,'logout_all','account',?,?)`).bind(user.id, user.id, request.headers.get("CF-Connecting-IP") || null),
  ]);
  await revokeAllSessions(env, user.id, "logout_all");
  return jsonResponse({ ok: true }, 200, { "Set-Cookie": buildClearCookie() });
}

// ---------- /api/auth/logout ----------
async function handleLogout(request, env) {
  const user = await getCurrentUser(request, env).catch(() => null);
  if (user?.session_id) await revokeSession(env, user.session_id, user.id, "logout").catch(() => {});
  return jsonResponse({ ok: true }, 200, { "Set-Cookie": buildClearCookie() });
}

// ---------- /api/auth/sessions — อุปกรณ์ที่เข้าสู่ระบบ (ทั้งระบบบริหารและระบบรายงานผลการเรียน) ----------
async function handleSessions(request, env, pathname, method) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const headers = { "Cache-Control": "no-store" };
  if (pathname === "/api/auth/sessions" && method === "GET") {
    return jsonResponse({ sessions: await listSessions(env, user.id, user.session_id), current_tracked: !!user.session_id }, 200, headers);
  }
  const ip = request.headers.get("CF-Connecting-IP") || null;
  if (pathname === "/api/auth/sessions/revoke-others" && method === "POST") {
    await revokeAllSessions(env, user.id, "revoked_by_user", user.session_id);
    await env.DB.prepare(`INSERT INTO audit_logs(user_id,action,resource,resource_id,ip_address) VALUES (?,'revoke_other_sessions','account',?,?)`).bind(user.id, user.id, ip).run();
    return jsonResponse({ ok: true }, 200, headers);
  }
  const match = pathname.match(/^\/api\/auth\/sessions\/([a-f0-9]{48})\/revoke$/);
  if (match && method === "POST") {
    const changed = await revokeSession(env, match[1], user.id, "revoked_by_user");
    if (!changed) return jsonResponse({ error: "ไม่พบอุปกรณ์นี้ หรือออกจากระบบไปแล้ว" }, 404);
    await env.DB.prepare(`INSERT INTO audit_logs(user_id,action,resource,resource_id,ip_address) VALUES (?,'revoke_session','account',?,?)`).bind(user.id, user.id, ip).run();
    const self = match[1] === user.session_id;
    return jsonResponse({ ok: true, signed_out: self }, 200, self ? { ...headers, "Set-Cookie": buildClearCookie() } : headers);
  }
  return jsonResponse({ error: "ไม่พบ endpoint นี้" }, 404);
}

// ---------- /api/auth/me ----------
async function handleMe(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user) return jsonResponse({ user: null }, 200);
  return jsonResponse({ user: { ...user, is_admin: isAdmin(user), view_as: viewAsState(user) } }, 200);
}

// ---------- /api/admin/users (GET) ----------
async function handleAdminListUsers(request, env) {
  const user = await getCurrentUser(request, env);
  if (!isAdmin(user)) {
    return jsonResponse({ error: "ไม่มีสิทธิ์เข้าถึงส่วนนี้" }, 403);
  }

  await ensureViewerTable(env);
  await ensureEducationStaffTable(env);
  await ensurePersonnelData(env);
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.email, CASE WHEN va.user_id IS NOT NULL THEN 'viewer' WHEN u.role='staff' AND es.user_id IS NOT NULL THEN 'education_staff' ELSE u.role END AS role, u.full_name, u.status, u.created_at, u.approved_at, va.expires_at AS access_expires_at,
            p.position, p.phone, p.departments
     FROM users u
     LEFT JOIN viewer_accounts va ON va.user_id=u.id
     LEFT JOIN education_staff_accounts es ON es.user_id=u.id
     LEFT JOIN personnel_accounts pa ON pa.user_id=u.id
     LEFT JOIN personnel_records p ON p.id=pa.personnel_id AND p.status='active'
     WHERE u.deleted_at IS NULL
     ORDER BY u.created_at DESC`
  ).all();

  return jsonResponse({ users: results });
}

// ผู้ใช้นี้เป็นผู้ดูแลระบบที่ใช้งานอยู่คนสุดท้ายหรือไม่ (ป้องกันระบบไม่มีผู้ดูแลเหลือ)
async function isLastActiveSuperadmin(env, userId) {
  const row = await env.DB.prepare(`SELECT
      (SELECT role FROM users WHERE id = ?) AS role,
      (SELECT COUNT(*) FROM users WHERE role = 'superadmin' AND status = 'active' AND deleted_at IS NULL) AS n`).bind(userId).first();
  return row?.role === "superadmin" && Number(row.n) <= 1;
}

// ---------- /api/admin/users/:id (PATCH) ----------
const VALID_ROLES = ["teacher", "executive", "staff", "education_staff", "superadmin", "viewer"];
const VALID_STATUSES = ["active", "disabled"];

export async function handleAdminUpdateUser(request, env, targetId) {
  const admin = await getCurrentUser(request, env);
  if (!isAdmin(admin)) {
    return jsonResponse({ error: "ไม่มีสิทธิ์เข้าถึงส่วนนี้" }, 403);
  }
  await ensureViewerTable(env);
  await ensureEducationStaffTable(env);

  if (!targetId) {
    return jsonResponse({ error: "รหัสผู้ใช้ไม่ถูกต้อง" }, 400);
  }
  const target = await env.DB.prepare("SELECT id, full_name FROM users WHERE id = ? AND deleted_at IS NULL").bind(targetId).first();
  if (!target) return jsonResponse({ error: "ไม่พบบัญชีผู้ใช้นี้" }, 404);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const updates = [];
  const values = [];

  // เปลี่ยนบทบาท/ระงับบัญชี: เฉพาะผู้ดูแลระบบ (superadmin) — ผู้บริหารแก้ชื่อได้อย่างเดียว
  if ((body.role !== undefined || body.status !== undefined) && admin.role !== "superadmin") {
    return jsonResponse({ error: "เปลี่ยนบทบาทหรือระงับบัญชีได้เฉพาะผู้ดูแลระบบ" }, 403);
  }
  // ต้องมีผู้ดูแลระบบที่ใช้งานอยู่อย่างน้อย 1 คนเสมอ
  const removesSuperadmin = (body.role !== undefined && body.role !== "superadmin") || body.status === "disabled";
  if (removesSuperadmin && await isLastActiveSuperadmin(env, targetId)) {
    return jsonResponse({ error: "บัญชีนี้เป็นผู้ดูแลระบบคนสุดท้าย ตั้งผู้ดูแลระบบคนอื่นก่อน" }, 409);
  }

  if (body.role !== undefined) {
    if (body.role !== null && !VALID_ROLES.includes(body.role)) {
      return jsonResponse({ error: "บทบาทไม่ถูกต้อง" }, 400);
    }
    if (body.role === "viewer" && targetId === admin.id) {
      return jsonResponse({ error: "ไม่สามารถเปลี่ยนบัญชีของตัวเองเป็นผู้ชมภายนอกได้" }, 400);
    }
    // viewer เก็บในตาราง viewer_accounts และตั้ง users.role = NULL (CHECK เดิมของตาราง users)
    updates.push("role = ?");
    // บุคลากรทางการศึกษา เก็บเป็น staff + education_staff_accounts (CHECK เดิมของตาราง users)
    values.push(body.role === "viewer" ? null : body.role === "education_staff" ? "staff" : body.role);
    if (body.role !== null) {
      updates.push("approved_at = ?", "approved_by = ?");
      values.push(new Date().toISOString(), admin.id);
    }
  }

  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status)) {
      return jsonResponse({ error: "สถานะไม่ถูกต้อง" }, 400);
    }
    if (targetId === admin.id && body.status === "disabled") {
      return jsonResponse({ error: "ไม่สามารถระงับบัญชีของตัวเองได้" }, 400);
    }
    updates.push("status = ?");
    values.push(body.status);
  }

  // วันหมดอายุของบัญชีผู้ชมภายนอก (YYYY-MM-DD หรือ null = ไม่หมดอายุ) — เฉพาะผู้ดูแลระบบ
  const before = applyViewer(await env.DB.prepare("SELECT role, status, " + VIEWER_COLUMNS + ", EXISTS(SELECT 1 FROM education_staff_accounts e WHERE e.user_id = users.id) AS is_edu FROM users WHERE id = ?").bind(targetId).first());
  if (before && before.role === "staff" && Number(before.is_edu) === 1) before.role = "education_staff";
  if (before) delete before.is_edu;
  let viewerExpiry;
  if (body.access_expires_at !== undefined) {
    if (admin.role !== "superadmin") return jsonResponse({ error: "กำหนดวันหมดอายุได้เฉพาะผู้ดูแลระบบ" }, 403);
    const value = body.access_expires_at;
    if (value !== null && !(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)))) {
      return jsonResponse({ error: "วันหมดอายุไม่ถูกต้อง" }, 400);
    }
    const willBeViewer = body.role !== undefined ? body.role === "viewer" : before?.role === "viewer";
    if (!willBeViewer) return jsonResponse({ error: "กำหนดวันหมดอายุได้เฉพาะบัญชีผู้ชมภายนอก" }, 400);
    viewerExpiry = value;
  }

  // ผู้ดูแลแก้ชื่อ–นามสกุลที่แสดงของผู้ใช้ได้ (เช่น แก้คำผิด หรือเปลี่ยนนามสกุล)
  let newName = null;
  if (body.full_name !== undefined) {
    newName = typeof body.full_name === "string" ? body.full_name.normalize("NFC").replace(/\s+/g, " ").trim() : "";
    if (newName.length < 2 || newName.length > 120 || /[\u0000-\u001f<>]/.test(newName)) {
      return jsonResponse({ error: "ชื่อ–นามสกุลต้องยาว 2–120 ตัวอักษร และไม่มีอักขระพิเศษ < >" }, 400);
    }
    updates.push("full_name = ?");
    values.push(newName);
  }

  if (updates.length === 0 && viewerExpiry === undefined) {
    return jsonResponse({ error: "ไม่มีข้อมูลที่จะอัปเดต" }, 400);
  }

  if (updates.length) {
    values.push(targetId);
    await env.DB.prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ? AND deleted_at IS NULL`)
      .bind(...values)
      .run();
  }
  if (body.role !== undefined) {
    if (body.role === "viewer") await env.DB.prepare("INSERT OR IGNORE INTO viewer_accounts(user_id, created_by) VALUES (?, ?)").bind(targetId, admin.id).run();
    else await env.DB.prepare("DELETE FROM viewer_accounts WHERE user_id = ?").bind(targetId).run();
    if (body.role === "education_staff") await env.DB.prepare("INSERT OR IGNORE INTO education_staff_accounts(user_id, created_by) VALUES (?, ?)").bind(targetId, admin.id).run();
    else await env.DB.prepare("DELETE FROM education_staff_accounts WHERE user_id = ?").bind(targetId).run();
  }
  if (viewerExpiry !== undefined) await env.DB.prepare("UPDATE viewer_accounts SET expires_at = ? WHERE user_id = ?").bind(viewerExpiry, targetId).run();
  // แจ้งเตือนความปลอดภัยเมื่อสิทธิ์หรือสถานะบัญชีเปลี่ยน: เจ้าของบัญชี + ผู้ดูแลระบบคนอื่น
  const ROLE_TH = { superadmin: "ผู้ดูแลระบบ", executive: "ผู้บริหาร", teacher: "ครู", staff: "เจ้าหน้าที่", education_staff: "บุคลากรทางการศึกษา", viewer: "ผู้ชมภายนอก" };
  const roleText = (r) => (r ? ROLE_TH[r] || r : "ไม่มีบทบาท");
  const changes = [];
  if (body.role !== undefined && (before?.role ?? null) !== (body.role ?? null)) changes.push(`บทบาท ${roleText(before?.role)} → ${roleText(body.role)}`);
  if (body.status !== undefined && before?.status !== body.status) changes.push(body.status === "disabled" ? "ระงับบัญชี" : "เปิดใช้บัญชี");
  if (changes.length) {
    await securityAlert(env, [targetId], "account_changed", `${admin.full_name} เปลี่ยนสิทธิ์บัญชีของคุณ: ${changes.join(" · ")}`).catch(() => {});
    await securityAlert(env, await superadminIds(env, admin.id).then((ids) => ids.filter((id) => id !== targetId)), "account_changed",
      `${admin.full_name} เปลี่ยนสิทธิ์บัญชี ${target.full_name}: ${changes.join(" · ")}`).catch(() => {});
    if (body.status === "disabled") await revokeAllSessions(env, targetId, "account_disabled").catch(() => {});
  }

  // ทะเบียนบุคลากรที่ผูกกับบัญชีนี้และใช้ชื่อเดิมเดียวกัน ให้เปลี่ยนตาม (ตารางสอน/มอบหมายงานแสดงชื่อเดียวกัน)
  // ถ้าทะเบียนบุคลากรตั้งชื่อต่างไว้เอง (เช่น มีคำนำหน้า) จะไม่แตะต้อง
  if (newName && newName !== target.full_name) {
    try {
      await env.DB.prepare(
        `UPDATE personnel_records SET full_name = ?
         WHERE full_name = ? AND id IN (SELECT personnel_id FROM personnel_accounts WHERE user_id = ?)`
      ).bind(newName, target.full_name, targetId).run();
      // ชื่อใหม่อาจตรงกับข้อมูลบุคลากรเดิมที่ยังไม่มีบัญชี → รวมเป็นคนเดียวอัตโนมัติ
      await mergeConfirmedPersonnel(env).catch((error) => console.error("personnel auto-merge", error));
    } catch (error) {
      if (!/no such table/i.test(String(error))) throw error;
    }
  }

  const updated = applyViewer(await env.DB.prepare(
    "SELECT id, email, full_name, role, status, created_at, approved_at, " + VIEWER_COLUMNS + " FROM users WHERE id = ?"
  )
    .bind(targetId)
    .first());
  if (updated?.role === "staff" && body.role === "education_staff") updated.role = "education_staff";

  await writeAuditLog(env, admin, "update", "user", targetId, {
    fields: Object.keys(body), role: updated.role, status: updated.status,
    ...(newName && newName !== target.full_name ? { previous_full_name: target.full_name, full_name: newName } : {}),
  }, request);
  return jsonResponse({ user: updated });
}

// ---------- /api/admin/users/:id (DELETE) ----------
// เก็บแถวผู้ใช้ไว้เพื่อรักษา foreign key และประวัติเอกสาร แต่เพิกถอนการเข้าสู่ระบบทันที
export async function handleAdminDeleteUser(request, env, targetId) {
  const admin = await getCurrentUser(request, env);
  if (!isAdmin(admin)) return jsonResponse({ error: "ไม่มีสิทธิ์เข้าถึงส่วนนี้" }, 403);
  if (admin.role !== "superadmin") return jsonResponse({ error: "ลบบัญชีผู้ใช้ได้เฉพาะผู้ดูแลระบบ" }, 403);
  if (!targetId) return jsonResponse({ error: "รหัสผู้ใช้ไม่ถูกต้อง" }, 400);
  if (targetId === Number(admin.id)) return jsonResponse({ error: "ไม่สามารถลบบัญชีของตัวเองได้" }, 400);
  if (await isLastActiveSuperadmin(env, targetId)) return jsonResponse({ error: "บัญชีนี้เป็นผู้ดูแลระบบคนสุดท้าย ตั้งผู้ดูแลระบบคนอื่นก่อน" }, 409);

  await ensureUserDeletionSchema(env);
  const target = await env.DB.prepare(
    "SELECT id, email, full_name FROM users WHERE id = ? AND deleted_at IS NULL"
  ).bind(targetId).first();
  if (!target) return jsonResponse({ error: "ไม่พบบัญชีผู้ใช้นี้" }, 404);

  const replacementEmail = `deleted-${targetId}-${Date.now()}@removed.invalid`;
  await env.DB.prepare(
    `UPDATE users
     SET email = ?, role = NULL, status = 'disabled', deleted_at = datetime('now'), deleted_by = ?
     WHERE id = ? AND deleted_at IS NULL`
  ).bind(replacementEmail, admin.id, targetId).run();
  await writeAuditLog(env, admin, "delete", "user", targetId, {
    previous_email: target.email, full_name: target.full_name, deletion_mode: "soft_delete",
  }, request);
  return jsonResponse({ ok: true, deletion_mode: "soft_delete" });
}

// ---------- /api/users (GET) — รายชื่อผู้ใช้งานที่ active ไว้เลือกเป็นผู้รับมอบหมาย ----------
async function handleListUsers(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }

  await ensureLinePersonalSchema(env);
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.full_name, u.role, CASE WHEN l.status='active' THEN 1 ELSE 0 END AS line_linked
     FROM users u LEFT JOIN line_user_links l ON l.user_id=u.id
     WHERE u.status = 'active' AND u.role IS NOT NULL ORDER BY u.full_name`
  ).all();

  return jsonResponse({ users: results.map((row) => ({ ...row, line_linked: !!row.line_linked })) });
}

// ---------- /api/search (GET) — ค้นหาทั่วทั้งระบบโดยคงสิทธิ์ของแต่ละโมดูล ----------
function escapeLikePattern(value) {
  return String(value || "").replace(/[\\%_]/g, "\\$&");
}

async function handleGlobalSearch(request, env) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const q = cleanText(new URL(request.url).searchParams.get("q"), 100) || "";
  if (!q) return jsonResponse({ query: q, results: [] });
  await ensurePersonnelData(env);
  const like = `%${escapeLikePattern(q)}%`;
  const prefix = `${escapeLikePattern(q)}%`;
  const adminFlag = isAdmin(user) ? 1 : 0;
  const maintenanceVisibility = maintenanceVisibilitySql(user);
  const taskStatement = isAdmin(user)
    ? env.DB.prepare(`SELECT DISTINCT t.id,t.title,t.status,t.due_date
        FROM tasks t WHERE (t.title LIKE ? ESCAPE '\\' OR COALESCE(t.description,'') LIKE ? ESCAPE '\\')
        ORDER BY CASE WHEN t.title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,t.created_at DESC LIMIT 5`).bind(like,like,prefix)
    : env.DB.prepare(`SELECT DISTINCT t.id,t.title,t.status,t.due_date
        FROM tasks t LEFT JOIN task_assignees ta ON ta.task_id=t.id
        WHERE (t.created_by=? OR ta.user_id=?)
          AND (t.title LIKE ? ESCAPE '\\' OR COALESCE(t.description,'') LIKE ? ESCAPE '\\')
        ORDER BY CASE WHEN t.title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,t.created_at DESC LIMIT 5`)
        .bind(user.id,user.id,like,like,prefix);
  const statements = [
    env.DB.prepare(`SELECT id,student_code,full_name,grade_level,classroom
      FROM students WHERE full_name LIKE ? ESCAPE '\\' OR student_code LIKE ? ESCAPE '\\'
      ORDER BY CASE WHEN full_name LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,full_name LIMIT 5`).bind(like,like,prefix),
    env.DB.prepare(`SELECT id,full_name,position,homeroom_classroom
      FROM personnel_records WHERE status='active'
        AND (full_name LIKE ? ESCAPE '\\' OR COALESCE(position,'') LIKE ? ESCAPE '\\' OR COALESCE(homeroom_classroom,'') LIKE ? ESCAPE '\\')
      ORDER BY CASE WHEN full_name LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,full_name LIMIT 5`).bind(like,like,like,prefix),
    env.DB.prepare(`SELECT id,name,COALESCE(management_area,department) AS department,status FROM projects
      WHERE (${projectVisibility(user, 'projects').sql}) AND (name LIKE ? ESCAPE '\\' OR COALESCE(description,'') LIKE ? ESCAPE '\\')
      ORDER BY CASE WHEN name LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,created_at DESC LIMIT 5`).bind(...projectVisibility(user, 'projects').values,like,like,prefix),
    env.DB.prepare(`SELECT id,title,COALESCE(management_area,department) AS department,document_type FROM documents
      WHERE COALESCE(record_status,'active')='active'
        AND (title LIKE ? ESCAPE '\\' OR COALESCE(keywords,'') LIKE ? ESCAPE '\\')
        AND (access_level='staff' OR uploaded_by=? OR (?=1 AND access_level IN ('private','admin')))
      ORDER BY CASE WHEN title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,updated_at DESC LIMIT 5`).bind(like,like,user.id,adminFlag,prefix),
    env.DB.prepare(`SELECT id,item_code,name,item_type,location FROM inventory_items
      WHERE item_code LIKE ? ESCAPE '\\' OR name LIKE ? ESCAPE '\\' OR COALESCE(serial_number,'') LIKE ? ESCAPE '\\'
      ORDER BY CASE WHEN name LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,name LIMIT 5`).bind(like,like,like,prefix),
    env.DB.prepare(`SELECT m.id,m.request_no,m.title,m.status,COALESCE(f.name,m.custom_location,i.name) AS location_name
      FROM maintenance_requests m
      LEFT JOIN facilities f ON f.id=m.facility_id LEFT JOIN inventory_items i ON i.id=m.inventory_item_id
      WHERE ${maintenanceVisibility.sql}
        AND (m.request_no LIKE ? ESCAPE '\\' OR m.title LIKE ? ESCAPE '\\' OR m.description LIKE ? ESCAPE '\\'
          OR COALESCE(f.name,'') LIKE ? ESCAPE '\\' OR COALESCE(m.custom_location,'') LIKE ? ESCAPE '\\')
      ORDER BY CASE WHEN m.title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,m.created_at DESC LIMIT 5`)
      .bind(...maintenanceVisibility.binds,like,like,like,like,like,prefix),
    taskStatement,
    env.DB.prepare(`SELECT id,area,topic_key,topic_label,title,status,due_date FROM work_records
      WHERE title LIKE ? ESCAPE '\\' OR COALESCE(description,'') LIKE ? ESCAPE '\\'
        OR COALESCE(notes,'') LIKE ? ESCAPE '\\' OR topic_label LIKE ? ESCAPE '\\'
      ORDER BY CASE WHEN title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,updated_at DESC LIMIT 8`)
      .bind(like,like,like,like,prefix),
    env.DB.prepare(`SELECT id,register_no,document_no,subject,status,sender,recipient FROM correspondence_records c
      WHERE ${isAdmin(user) || user.role === "staff" ? "1=1" : "(c.assigned_to=? OR c.created_by=?)"}
        AND (register_no LIKE ? ESCAPE '\\' OR COALESCE(document_no,'') LIKE ? ESCAPE '\\'
          OR subject LIKE ? ESCAPE '\\' OR COALESCE(sender,'') LIKE ? ESCAPE '\\' OR COALESCE(recipient,'') LIKE ? ESCAPE '\\')
      ORDER BY CASE WHEN subject LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,id DESC LIMIT 5`)
      .bind(...(isAdmin(user) || user.role === "staff" ? [] : [user.id,user.id]),like,like,like,like,like,prefix),
  ];
  const [students,staff,projects,documents,inventory,maintenance,tasks,workRecords,correspondence] = await env.DB.batch(statements);
  const departmentLabels = { academic:"วิชาการ",early_childhood:"ปฐมวัย (งานอนุบาล)",budget:"งบประมาณ",personnel:"บุคคล",general:"บริหารทั่วไป" };
  const results = [
    ...students.results.map((row) => ({ type:"student",title:row.full_name,subtitle:[row.student_code,row.classroom||row.grade_level].filter(Boolean).join(" · "),page_key:"students",url:`/students.html?student=${row.id}` })),
    ...staff.results.map((row) => ({ type:"staff",title:row.full_name,subtitle:[row.position,row.homeroom_classroom].filter(Boolean).join(" · ")||"ข้อมูลบุคลากร",page_key:"staff",url:`/staff.html?staff=${row.id}` })),
    ...projects.results.map((row) => ({ type:"project",title:row.name,subtitle:`โครงการฝ่าย${departmentLabels[row.department]||row.department}`,page_key:row.department,url:`/department.html?dept=${encodeURIComponent(row.department)}&project=${row.id}` })),
    ...documents.results.map((row) => ({ type:"document",title:row.title,subtitle:[row.document_type,departmentLabels[row.department]||row.department].filter(Boolean).join(" · "),page_key:"documents",url:`/documents.html?document=${row.id}` })),
    ...inventory.results.map((row) => ({ type:"inventory",title:`${row.item_code} · ${row.name}`,subtitle:row.location||"พัสดุและครุภัณฑ์",page_key:"budget",url:`/inventory.html?item=${row.id}` })),
    ...maintenance.results.map((row) => ({ type:"maintenance",title:`${row.request_no} · ${row.title}`,subtitle:row.location_name||"ใบแจ้งซ่อม",page_key:"maintenance",url:`/maintenance.html?request=${row.id}` })),
    ...tasks.results.map((row) => ({ type:"task",title:row.title,subtitle:row.due_date?`กำหนด ${row.due_date}`:"งานและการมอบหมาย",page_key:"tasks",url:`/tasks.html?task=${row.id}` })),
    ...workRecords.results.map((row) => ({ type:"work",title:row.title,subtitle:`${row.topic_label}${row.due_date?` · กำหนด ${row.due_date}`:""}`,page_key:row.area,url:`/work-center.html?area=${encodeURIComponent(row.area)}&topic=${encodeURIComponent(row.topic_key)}&record=${row.id}` })),
    ...correspondence.results.map((row) => ({ type:"correspondence",title:`${row.register_no} · ${row.subject}`,subtitle:[row.document_no,row.sender||row.recipient].filter(Boolean).join(" · ")||"งานสารบรรณ",page_key:"general",url:`/correspondence.html?record=${row.id}` })),
  ].slice(0, 30);
  return jsonResponse({ query:q, results });
}

// ---------- /api/tasks (GET) ----------
async function handleListTasks(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }

  let taskRows;
  if (isAdmin(user)) {
    taskRows = await env.DB.prepare(
      `SELECT t.*, u.full_name as creator_name FROM tasks t
       JOIN users u ON u.id = t.created_by
       ORDER BY t.status ASC, t.due_date IS NULL, t.due_date ASC, t.created_at DESC`
    ).all();
  } else {
    taskRows = await env.DB.prepare(
      `SELECT DISTINCT t.*, u.full_name as creator_name FROM tasks t
       JOIN users u ON u.id = t.created_by
       LEFT JOIN task_assignees ta ON ta.task_id = t.id
       WHERE t.created_by = ? OR ta.user_id = ?
       ORDER BY t.status ASC, t.due_date IS NULL, t.due_date ASC, t.created_at DESC`
    ).bind(user.id, user.id).all();
  }

  const tasks = taskRows.results;
  if (tasks.length === 0) return jsonResponse({ tasks: [] });

  const taskIds = tasks.map((t) => t.id);
  const placeholders = taskIds.map(() => "?").join(",");
  const { results: assigneeRows } = await env.DB.prepare(
    `SELECT ta.task_id, ta.user_id, ta.status, u.full_name
     FROM task_assignees ta JOIN users u ON u.id = ta.user_id
     WHERE ta.task_id IN (${placeholders})`
  )
    .bind(...taskIds)
    .all();

  const assigneesByTask = {};
  for (const row of assigneeRows) {
    if (!assigneesByTask[row.task_id]) assigneesByTask[row.task_id] = [];
    assigneesByTask[row.task_id].push({
      user_id: row.user_id,
      full_name: row.full_name,
      status: row.status,
    });
  }

  const enriched = tasks.map((t) => ({ ...t, assignees: assigneesByTask[t.id] || [] }));
  return jsonResponse({ tasks: enriched });
}

// ผู้รับผิดชอบงาน: ตัดซ้ำ/ค่าไม่ถูกต้อง และต้องเป็นบัญชีที่ใช้งานอยู่จริง
async function validTaskAssignees(env, raw) {
  const ids = [...new Set((Array.isArray(raw) ? raw : []).map(Number).filter((n) => Number.isInteger(n) && n > 0))];
  if (!ids.length) return [];
  const { results } = await env.DB.prepare(`SELECT id FROM users WHERE id IN (${ids.map(() => "?").join(",")}) AND COALESCE(status,'active')='active'`).bind(...ids).all();
  const found = new Set(results.map((r) => Number(r.id)));
  return ids.filter((id) => found.has(id));
}

// ---------- /api/tasks (POST) ----------
async function handleCreateTask(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const title = (body.title || "").trim();
  const description = (body.description || "").trim();
  const priority = ["low", "normal", "high"].includes(body.priority) ? body.priority : "normal";
  const dueDate = body.due_date || null;
  const assigneeIds = await validTaskAssignees(env, body.assignee_ids);

  if (!title) {
    return jsonResponse({ error: "กรุณากรอกชื่องาน" }, 400);
  }
  if (assigneeIds.length === 0) {
    return jsonResponse({ error: "กรุณาเลือกผู้รับผิดชอบอย่างน้อย 1 คน" }, 400);
  }

  const result = await env.DB.prepare(
    `INSERT INTO tasks (title, description, priority, due_date, created_by) VALUES (?, ?, ?, ?, ?)`
  )
    .bind(title, description || null, priority, dueDate, user.id)
    .run();

  const taskId = result.meta.last_row_id;

  const inserts = assigneeIds.map((uid) =>
    env.DB.prepare("INSERT INTO task_assignees (task_id, user_id) VALUES (?, ?)").bind(taskId, uid)
  );
  await env.DB.batch(inserts);

  await writeAuditLog(env, user, "create", "task", taskId, {
    title, priority, due_date: dueDate, assignee_ids: assigneeIds,
  }, request);
  return jsonResponse({ id: taskId }, 201);
}

// ---------- helpers ----------
async function canManageTask(env, user, taskId) {
  if (isAdmin(user)) return true;
  const task = await env.DB.prepare("SELECT created_by FROM tasks WHERE id = ?").bind(taskId).first();
  return !!task && task.created_by === user.id;
}

// ---------- /api/tasks/:id (PATCH) — แก้ไขงาน/ปิดงาน/เปลี่ยนผู้รับผิดชอบ (ผู้สร้างหรือแอดมิน) ----------
async function handleUpdateTask(request, env, taskId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }
  if (!(await canManageTask(env, user, taskId))) {
    return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขงานนี้" }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const updates = [];
  const values = [];
  if (body.title !== undefined) {
    const title = String(body.title ?? "").trim();
    if (!title) return jsonResponse({ error: "กรุณากรอกชื่องาน" }, 400);
    updates.push("title = ?");
    values.push(title);
  }
  if (body.description !== undefined) {
    updates.push("description = ?");
    values.push(body.description ? String(body.description).trim() : null);
  }
  if (body.priority !== undefined && ["low", "normal", "high"].includes(body.priority)) {
    updates.push("priority = ?");
    values.push(body.priority);
  }
  if (body.due_date !== undefined) {
    updates.push("due_date = ?");
    values.push(body.due_date || null);
  }
  if (body.status !== undefined && ["open", "closed"].includes(body.status)) {
    updates.push("status = ?");
    values.push(body.status);
  }

  let assigneeIds;
  if (Array.isArray(body.assignee_ids)) {
    assigneeIds = await validTaskAssignees(env, body.assignee_ids);
    if (!assigneeIds.length) return jsonResponse({ error: "กรุณาเลือกผู้รับผิดชอบอย่างน้อย 1 คน" }, 400);
  }

  if (updates.length > 0) {
    values.push(taskId);
    await env.DB.prepare(`UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  }

  if (assigneeIds) {
    // คงสถานะรายบุคคลของผู้ที่ยังอยู่ — ลบเฉพาะคนที่ถูกถอด เพิ่มเฉพาะคนใหม่
    const marks = assigneeIds.map(() => "?").join(",");
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM task_assignees WHERE task_id = ? AND user_id NOT IN (${marks})`).bind(taskId, ...assigneeIds),
      ...assigneeIds.map((uid) => env.DB.prepare("INSERT OR IGNORE INTO task_assignees (task_id, user_id) VALUES (?, ?)").bind(taskId, uid)),
    ]);
  }

  await writeAuditLog(env, user, "update", "task", taskId, {
    fields: Object.keys(body), assignee_ids: assigneeIds,
  }, request);
  return jsonResponse({ ok: true });
}

// ---------- /api/tasks/:id (DELETE) ----------
async function handleDeleteTask(request, env, taskId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }
  if (!(await canManageTask(env, user, taskId))) {
    return jsonResponse({ error: "ไม่มีสิทธิ์ลบงานนี้" }, 403);
  }

  await env.DB.prepare("DELETE FROM task_assignees WHERE task_id = ?").bind(taskId).run();
  await env.DB.prepare("DELETE FROM tasks WHERE id = ?").bind(taskId).run();

  await writeAuditLog(env, user, "delete", "task", taskId, null, request);
  return jsonResponse({ ok: true });
}

// ---------- /api/tasks/:id/status (PATCH) — ผู้รับมอบหมายอัปเดตสถานะของตัวเอง ----------
async function handleUpdateMyTaskStatus(request, env, taskId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  if (!["pending", "in_progress", "done"].includes(body.status)) {
    return jsonResponse({ error: "สถานะไม่ถูกต้อง" }, 400);
  }

  const result = await env.DB.prepare(
    "UPDATE task_assignees SET status = ? WHERE task_id = ? AND user_id = ?"
  )
    .bind(body.status, taskId, user.id)
    .run();

  if (result.meta.changes === 0) {
    return jsonResponse({ error: "คุณไม่ได้เป็นผู้รับผิดชอบงานนี้" }, 403);
  }

  await writeAuditLog(env, user, "update_status", "task", taskId, { status: body.status }, request);
  return jsonResponse({ ok: true });
}

// ---------- ข้อมูลนักเรียน ----------
function canManageStudents(user) {
  return isAdmin(user) || user.role === "staff";
}

const STUDENT_DETAIL_FIELDS = [
  "gender", "weight_kg", "height_cm", "blood_type", "religion", "ethnicity", "nationality",
  "house_number", "village_no", "road_soi", "subdistrict", "district", "province",
  "guardian_prefix", "guardian_first_name", "guardian_last_name", "guardian_occupation",
  "guardian_relationship", "father_prefix", "father_first_name", "father_last_name",
  "father_occupation", "mother_prefix", "mother_first_name", "mother_last_name",
  "mother_occupation", "disadvantage",
];
const STUDENT_DETAIL_NUMBERS = new Set(["weight_kg", "height_cm"]);
let studentDetailsSchemaReady = false;

async function ensureStudentDetailsSchema(env) {
  if (studentDetailsSchemaReady) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS student_details (
    student_id INTEGER PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
    weight_kg REAL, height_cm REAL, blood_type TEXT, religion TEXT, ethnicity TEXT, nationality TEXT,
    house_number TEXT, village_no TEXT, road_soi TEXT, subdistrict TEXT, district TEXT, province TEXT,
    guardian_prefix TEXT, guardian_first_name TEXT, guardian_last_name TEXT, guardian_occupation TEXT,
    guardian_relationship TEXT, father_prefix TEXT, father_first_name TEXT, father_last_name TEXT,
    father_occupation TEXT, mother_prefix TEXT, mother_first_name TEXT, mother_last_name TEXT,
    mother_occupation TEXT, disadvantage TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`).run();
  const { results: detailColumns } = await env.DB.prepare("PRAGMA table_info(student_details)").all();
  if (!detailColumns.some((column) => column.name === "gender")) {
    await env.DB.prepare("ALTER TABLE student_details ADD COLUMN gender TEXT").run();
  }
  studentDetailsSchemaReady = true;
}

function normalizeStudentDetail(field, value) {
  const text = value == null ? "" : String(value).trim();
  if (!text || ["-", "–", "—"].includes(text)) return null;
  if (!STUDENT_DETAIL_NUMBERS.has(field)) return text;
  const number = Number(text.replace(",", "."));
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function getSubmittedStudentDetails(body) {
  return STUDENT_DETAIL_FIELDS
    .filter((field) => Object.prototype.hasOwnProperty.call(body || {}, field))
    .map((field) => ({ field, value: normalizeStudentDetail(field, body[field]) }));
}

function prepareStudentDetailsUpsert(env, studentIdOrCode, details, lookupByCode = false) {
  if (!details.length) return null;
  const fields = details.map((item) => item.field);
  const studentIdSql = lookupByCode ? "(SELECT id FROM students WHERE student_code = ?)" : "?";
  const conflictUpdates = fields.map((field) => `${field} = excluded.${field}`).join(", ");
  const statement = env.DB.prepare(`INSERT INTO student_details (student_id, ${fields.join(", ")}, updated_at)
    VALUES (${studentIdSql}, ${fields.map(() => "?").join(", ")}, datetime('now'))
    ON CONFLICT(student_id) DO UPDATE SET ${conflictUpdates}, updated_at = datetime('now')`);
  return statement.bind(studentIdOrCode, ...details.map((item) => item.value));
}

async function saveStudentDetails(env, studentId, body) {
  const details = getSubmittedStudentDetails(body);
  if (!details.length) return false;
  await ensureStudentDetailsSchema(env);
  await prepareStudentDetailsUpsert(env, studentId, details).run();
  return true;
}

// ---------- /api/students (GET) ----------
async function handleListStudents(request, env, includeNationalId = false) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }

  const url = new URL(request.url);
  const termId = Number(url.searchParams.get("academic_term_id"));
  // รายการปกติไม่มีเลขบัตรประชาชน; อ่านเพิ่มเฉพาะการส่งออกที่ผู้ใช้เลือก
  // ข้อมูลสุขภาพและครอบครัวยังคงอ่านผ่าน /api/students/:id
  await ensureStudentDetailsSchema(env);
  let results;
  if (Number.isInteger(termId) && termId > 0) {
    ({ results } = await env.DB.prepare(
      `SELECT s.id, s.student_code, s.full_name, ${includeNationalId ? "s.national_id," : ""} d.gender,
              e.grade_level AS grade_level, e.classroom AS classroom, e.status AS status,
              e.academic_year_id, e.academic_term_id
       FROM student_enrollments e JOIN students s ON s.id = e.student_id
       LEFT JOIN student_details d ON d.student_id = s.id
       WHERE e.academic_term_id = ? ORDER BY e.classroom, s.full_name`
    ).bind(termId).all());
  } else {
    ({ results } = await env.DB.prepare(
      `SELECT s.id, s.student_code, s.full_name, ${includeNationalId ? "s.national_id," : ""} d.gender, s.grade_level, s.classroom, s.status
       FROM students s LEFT JOIN student_details d ON d.student_id = s.id ORDER BY s.classroom, s.full_name`
    ).all());
  }

  // เลขบัตรประชาชน: เฉพาะผู้บริหาร/เจ้าหน้าที่ และครูประจำชั้นของห้องนั้น
  if (includeNationalId && !canManageAllStudents(user)) {
    const rooms = await homeroomRooms(env, user.id);
    for (const row of results) if (!rooms.has(roomKey(row.grade_level, row.classroom))) row.national_id = null;
  }
  return jsonResponse({ students: results, current_academic_period: await getCurrentAcademicPeriod(env) });
}

// ---------- /api/students/:id (GET) — รวมผู้ปกครอง ----------
async function handleGetStudent(request, env, studentId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }

  const student = await env.DB.prepare("SELECT * FROM students WHERE id = ?").bind(studentId).first();
  if (!student) return jsonResponse({ error: "ไม่พบนักเรียน" }, 404);

  await ensureStudentDetailsSchema(env);

  const [guardianResult, details] = await Promise.all([
    env.DB.prepare("SELECT * FROM guardians WHERE student_id = ? ORDER BY is_emergency_contact DESC, id")
      .bind(studentId).all(),
    env.DB.prepare("SELECT * FROM student_details WHERE student_id = ?").bind(studentId).first(),
  ]);

  const full = { ...student, ...(details || {}), guardians: guardianResult.results };
  // ข้อมูลส่วนบุคคล (เลขบัตร วันเกิด สุขภาพ ที่อยู่ ครอบครัว ผู้ปกครอง): เฉพาะผู้บริหาร/เจ้าหน้าที่ และครูประจำชั้นของห้องนั้น
  if (!(await canSeeStudentPrivate(env, user, student))) return jsonResponse({ student: basicStudent(full) });
  return jsonResponse({ student: full });
}

// ---------- /api/students (POST) ----------
function composeFullName(prefix, first, last, fallback) {
  const parts = [prefix, first, last].map((v) => (v || "").toString().trim()).filter(Boolean);
  if (parts.length > 0) return parts.join(" ");
  return (fallback || "").toString().trim();
}

async function handleCreateStudent(request, env) {
  // เพิ่มนักเรียน/รับย้ายเข้า ทำที่ระบบรายงานผลการเรียน (เมนู นักเรียน) ที่เดียว
  return jsonResponse({ error: `เพิ่มนักเรียนไม่ได้ที่ระบบนี้ — ${GRADE_OWNED_MESSAGE} (เมนู "นักเรียน" หรือ "นำเข้าจาก Excel")` }, 409);
}

// ---------- /api/students/:id (PATCH) ----------
async function handleUpdateStudent(request, env, studentId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }
  if (!canManageStudents(user)) {
    return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขข้อมูลนักเรียน" }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  // ชื่อ เลขประจำตัว วันเกิด ห้อง สถานะ เพศ น้ำหนักส่วนสูง แก้ที่ระบบรายงานผลการเรียนที่เดียว — ตัดออก ไม่บันทึกที่นี่
  if (!body || typeof body !== "object" || Array.isArray(body)) return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  const ignored = stripGradeOwned(body);
  if (ignored.length && !Object.keys(body).length) return jsonResponse({ error: GRADE_OWNED_MESSAGE, grade_owned: ignored }, 409);
  // ถ้ามีการส่งชื่อแบบแยกส่วนมา ให้คำนวณ full_name ใหม่จากส่วนนั้นเสมอ
  if (body.name_prefix !== undefined || body.first_name !== undefined || body.last_name !== undefined) {
    body.full_name = composeFullName(body.name_prefix, body.first_name, body.last_name, body.full_name);
  }

  const fields = [
    "full_name",
    "national_id",
    "name_prefix",
    "first_name",
    "last_name",
    "birth_date",
    "classroom",
    "grade_level",
    "photo_url",
    "health_conditions",
    "allergies",
    "status",
  ];
  const updates = [];
  const values = [];
  for (const f of fields) {
    if (body[f] !== undefined) {
      updates.push(`${f} = ?`);
      values.push(body[f] || null);
    }
  }

  const hasStudentDetails = getSubmittedStudentDetails(body).length > 0;
  if (updates.length === 0 && !hasStudentDetails) return jsonResponse({ error: "ไม่มีข้อมูลที่จะอัปเดต" }, 400);

  if (updates.length > 0) {
    values.push(studentId);
    await env.DB.prepare(`UPDATE students SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  }
  if (hasStudentDetails) await saveStudentDetails(env, studentId, body);

  await writeAuditLog(env, user, "update", "student", studentId, { fields: Object.keys(body) }, request);
  return jsonResponse({ ok: true });
}

// ---------- /api/students/:id (DELETE) ----------
// ไม่ลบโดยตรงแล้ว — ดู src/routes/student-deletion.js (soft delete + คำขอลบถาวรที่ต้องให้ผู้อำนวยการอนุมัติ)

// ---------- /api/students/:id/guardians (POST) ----------
async function handleAddGuardian(request, env, studentId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }
  if (!canManageStudents(user)) {
    return jsonResponse({ error: "ไม่มีสิทธิ์เพิ่มผู้ปกครอง" }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const fullName = (body.full_name || "").trim();
  if (!fullName) return jsonResponse({ error: "กรุณากรอกชื่อผู้ปกครอง" }, 400);

  const result = await env.DB.prepare(
    `INSERT INTO guardians (student_id, full_name, relationship, phone, is_emergency_contact)
     VALUES (?, ?, ?, ?, ?)`
  )
    .bind(studentId, fullName, body.relationship || null, body.phone || null, body.is_emergency_contact ? 1 : 0)
    .run();

  await writeAuditLog(env, user, "create", "guardian", result.meta.last_row_id, {
    student_id: studentId, full_name: fullName,
  }, request);
  return jsonResponse({ id: result.meta.last_row_id }, 201);
}

// ---------- /api/guardians/:id (PATCH) ----------
async function handleUpdateGuardian(request, env, guardianId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }
  if (!canManageStudents(user)) {
    return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขผู้ปกครอง" }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const fields = ["full_name", "relationship", "phone"];
  const updates = [];
  const values = [];
  for (const f of fields) {
    if (body[f] !== undefined) {
      updates.push(`${f} = ?`);
      values.push(body[f] || null);
    }
  }
  if (body.is_emergency_contact !== undefined) {
    updates.push("is_emergency_contact = ?");
    values.push(body.is_emergency_contact ? 1 : 0);
  }
  if (updates.length === 0) return jsonResponse({ error: "ไม่มีข้อมูลที่จะอัปเดต" }, 400);

  values.push(guardianId);
  await env.DB.prepare(`UPDATE guardians SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();

  await writeAuditLog(env, user, "update", "guardian", guardianId, { fields: Object.keys(body) }, request);
  return jsonResponse({ ok: true });
}

// ---------- /api/guardians/:id (DELETE) ----------
async function handleDeleteGuardian(request, env, guardianId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }
  if (!canManageStudents(user)) {
    return jsonResponse({ error: "ไม่มีสิทธิ์ลบผู้ปกครอง" }, 403);
  }

  await env.DB.prepare("DELETE FROM guardians WHERE id = ?").bind(guardianId).run();
  await writeAuditLog(env, user, "delete", "guardian", guardianId, null, request);
  return jsonResponse({ ok: true });
}

// ---------- ข้อมูลครู/บุคลากร ----------

// ---------- /api/staff (GET) — ทำเนียบบุคลากร ----------
async function handleListStaff(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }

  await ensurePersonnelData(env);
  await ensureEducationStaffTable(env);
  // ครูประจำชั้นมาจากระบบรายงานผลการเรียน (gr_homerooms ของปีที่เปิดใช้) — ข้อความเดิมในทะเบียนบุคลากรใช้เมื่อยังไม่มีข้อมูล
  const hasGrade = await env.DB.prepare("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name='gr_homerooms'").first().catch(() => null);
  const homeroomSql = hasGrade
    ? `COALESCE((SELECT group_concat(h.grade_level || '/' || h.classroom, ', ') FROM gr_homerooms h JOIN academic_years y ON y.id = h.academic_year_id
         WHERE y.status = 'active' AND h.user_id = p.user_id), p.homeroom_classroom)`
    : "p.homeroom_classroom";

  const { results } = await env.DB.prepare(
    `SELECT p.id, p.user_id, p.full_name,
            CASE WHEN u.role='staff' AND EXISTS(SELECT 1 FROM education_staff_accounts e WHERE e.user_id=u.id) THEN 'education_staff' ELSE u.role END AS role,
            EXISTS(SELECT 1 FROM personnel_accounts pa WHERE pa.personnel_id=p.id AND pa.user_id=?) AS can_edit,
            p.personnel_type, p.position_number, p.position, p.academic_rank,
            p.subjects, p.phone, ${homeroomSql} AS homeroom_classroom,
            p.email, p.departments, p.responsible_projects, p.teaching_periods,
            p.appointment_date, p.service_start_date, p.education_level, p.major, p.institution,
            p.employment_status, p.retirement_date,
            p.license_issue_date, p.license_expiry_date
     FROM personnel_records p
     LEFT JOIN users u ON u.id = p.user_id
     WHERE p.status = 'active'
     ORDER BY p.first_name, p.full_name`
  ).bind(user.id).all();

  // วิชาที่สอนและคาบ/สัปดาห์มาจากฝ่ายวัดผล (ระบบรายงานผลการเรียน) ของปีการศึกษาที่เปิดใช้ — แก้ที่นั่นที่เดียว
  const master = await activeTeachingMaster(env);
  if (master.available) {
    const load = loadByPersonnel(master);
    for (const s of results) {
      const l = load.get(Number(s.id));
      s.teaching_source = "grade-system";
      s.subjects = l ? l.subjects.join(", ") : null;
      s.teaching_periods = l ? l.periods_per_week : null;
    }
  }
  return jsonResponse({ staff: results, teaching_source: master.available ? "grade-system" : "manual" });
}

async function activeTeachingMaster(env) {
  const year = await env.DB.prepare("SELECT id FROM academic_years ORDER BY (status = 'active') DESC, year_be DESC LIMIT 1").first().catch(() => null);
  return year ? teachingMaster(env, { yearId: year.id }) : { available: false, courses: [], unlinked: [] };
}

// ---------- /api/staff/:id (PATCH) — แก้ไขข้อมูลตำแหน่ง/วิชา/ติดต่อ ----------
// ข้อมูลบุคลากรของตัวเอง — ครูแก้ที่หน้า "บัญชีของฉัน" (account.html) เท่านั้น ไม่แก้ชื่อ–สกุล
async function ownPersonnelId(env, user) {
  const own = await env.DB.prepare(`SELECT a.personnel_id FROM personnel_accounts a JOIN personnel_records p ON p.id=a.personnel_id AND p.status='active' WHERE a.user_id=? LIMIT 1`).bind(user.id).first();
  if (own) return own.personnel_id;
  const byUser = await env.DB.prepare("SELECT id FROM personnel_records WHERE user_id = ? AND status = 'active' LIMIT 1").bind(user.id).first();
  return byUser?.id ?? null;
}
async function handleOwnPersonnel(request, env, method) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  await ensurePersonnelData(env);
  const id = await ownPersonnelId(env, user);
  if (!id) return jsonResponse({ error: "บัญชีนี้ยังไม่ได้ผูกกับทะเบียนบุคลากร กรุณาติดต่อผู้ดูแลระบบ" }, 404);
  if (method === "PATCH") {
    let body;
    try { body = await request.json(); } catch { return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400); }
    const current = await env.DB.prepare("SELECT academic_rank, prefix, full_name FROM personnel_records WHERE id = ?").bind(id).first();
    const picked = rankChoiceToRecord(body.rank_choice, body.rank_other, current?.academic_rank);
    if (picked.error) return jsonResponse({ error: picked.error }, 400);
    // ชื่อ–นามสกุลในทะเบียนบุคลากรของตัวเอง (คำนำหน้าเดิมคงไว้) — ไม่เปลี่ยนชื่อบัญชีผู้ใช้
    if (body.first_name !== undefined || body.last_name !== undefined) {
      const first = validateNamePart(body.first_name, "ชื่อ");
      if (first.error) return jsonResponse({ error: first.error }, 400);
      const last = validateNamePart(body.last_name, "นามสกุล");
      if (last.error) return jsonResponse({ error: last.error }, 400);
      const parts = splitName(current.full_name, current.prefix);
      const fullName = joinName(parts.prefix, first.value, last.value, hasSpacedPrefix(current.full_name, parts.prefix));
      if (fullName !== current.full_name) {
        const normalized = fullName.normalize("NFC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").replace(/[\s.]+/g, "").toLowerCase();
        const clash = await env.DB.prepare("SELECT id FROM personnel_records WHERE normalized_name = ? AND id <> ?").bind(normalized, id).first();
        if (clash) return jsonResponse({ error: "มีบุคลากรชื่อนี้ในทะเบียนอยู่แล้ว กรุณาติดต่อผู้ดูแลระบบ" }, 409);
        await env.DB.prepare("UPDATE personnel_records SET first_name = ?, last_name = ?, full_name = ?, normalized_name = ?, updated_at = datetime('now') WHERE id = ?")
          .bind(first.value, last.value, fullName, normalized, id).run();
        await writeAuditLog(env, user, "update", "personnel", id, { self_rename: true, previous_full_name: current.full_name, full_name: fullName }, request);
      }
    }
    return updateStaffRecord(env, id, { ...body, position: picked.position, academic_rank: picked.academic_rank, ...(picked.personnel_type ? { personnel_type: picked.personnel_type } : {}) }, user, request);
  }
  const hasGrade = await env.DB.prepare("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name='gr_homerooms'").first().catch(() => null);
  const homeroomSql = hasGrade
    ? `COALESCE((SELECT group_concat(h.grade_level || '/' || h.classroom, ', ') FROM gr_homerooms h JOIN academic_years y ON y.id = h.academic_year_id
         WHERE y.status = 'active' AND h.user_id = p.user_id), p.homeroom_classroom)`
    : "p.homeroom_classroom";
  const person = await env.DB.prepare(
    `SELECT p.id, p.full_name, p.prefix, p.personnel_type, p.position_number, p.position, p.academic_rank, p.subjects, p.phone,
            ${homeroomSql} AS homeroom_classroom, p.departments, p.responsible_projects, p.teaching_periods,
            p.appointment_date, p.service_start_date, p.education_level, p.major, p.institution,
            p.employment_status, p.retirement_date, p.license_issue_date, p.license_expiry_date
     FROM personnel_records p WHERE p.id = ?`).bind(id).first();
  const master = await activeTeachingMaster(env);
  if (master.available) {
    const l = loadByPersonnel(master).get(Number(id));
    person.teaching_source = "grade-system";
    person.subjects = l ? l.subjects.join(", ") : null;
    person.teaching_periods = l ? l.periods_per_week : null;
  }
  const nameParts = splitName(person.full_name, person.prefix);
  return jsonResponse({ person: { ...person, ...recordToRankChoice(person.position, person.academic_rank), name_prefix: nameParts.prefix, first_name: nameParts.first_name, last_name: nameParts.last_name }, rank_choices: RANK_CHOICES }, 200, { "Cache-Control": "private, no-store" });
}

async function handleUpdateStaff(request, env, targetId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }
  await ensurePersonnelData(env);

  const target = await env.DB.prepare("SELECT id, user_id FROM personnel_records WHERE id = ? AND status = 'active'")
    .bind(targetId)
    .first();
  if (!target) return jsonResponse({ error: "ไม่พบบุคลากรนี้" }, 404);
  // หน้าทะเบียนบุคลากร: แก้ได้เฉพาะผู้ดูแลระบบ/ผู้บริหาร · ครูแก้ข้อมูลของตัวเองที่หน้าบัญชีของฉัน
  if (!isAdmin(user)) {
    return jsonResponse({ error: "แก้ข้อมูลของตัวเองได้ที่หน้า บัญชีของฉัน — หน้านี้แก้ได้เฉพาะผู้ดูแลระบบ/ผู้บริหาร" }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }
  // Superadmin แก้คำนำหน้า/ชื่อ/นามสกุลในทะเบียนบุคลากร (ไม่เปลี่ยนชื่อบัญชีผู้ใช้)
  if (body.first_name !== undefined || body.last_name !== undefined || body.prefix !== undefined) {
    if (user.role !== "superadmin") return jsonResponse({ error: "แก้ชื่อ–นามสกุลได้เฉพาะ Superadmin" }, 403);
    const renamed = await renameStaff(env, targetId, body, user, request);
    if (renamed) return renamed;
  }
  return updateStaffRecord(env, targetId, body, user, request);
}

async function renameStaff(env, id, body, user, request) {
  const first = validateNamePart(body.first_name, "ชื่อ");
  if (first.error) return jsonResponse({ error: first.error }, 400);
  const last = validateNamePart(body.last_name, "นามสกุล");
  if (last.error) return jsonResponse({ error: last.error }, 400);
  const prefix = String(body.prefix ?? "").normalize("NFC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").replace(/\s+/g, " ").trim();
  if (prefix.length > 30 || /[\u0000-\u001f<>]/.test(prefix)) return jsonResponse({ error: "คำนำหน้าต้องยาวไม่เกิน 30 ตัวอักษร และไม่มีอักขระ < >" }, 400);
  const current = await env.DB.prepare("SELECT prefix, full_name FROM personnel_records WHERE id = ?").bind(id).first();
  const old = splitName(current.full_name, current.prefix);
  const fullName = joinName(prefix || null, first.value, last.value, hasSpacedPrefix(current.full_name, old.prefix));
  if (fullName === current.full_name && (prefix || null) === (current.prefix || null)) return null;
  const normalized = fullName.normalize("NFC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").replace(/[\s.]+/g, "").toLowerCase();
  const clash = await env.DB.prepare("SELECT id FROM personnel_records WHERE normalized_name = ? AND id <> ?").bind(normalized, id).first();
  if (clash) return jsonResponse({ error: "มีบุคลากรชื่อนี้ในทะเบียนอยู่แล้ว" }, 409);
  await env.DB.prepare("UPDATE personnel_records SET prefix = ?, first_name = ?, last_name = ?, full_name = ?, normalized_name = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(prefix || null, first.value, last.value, fullName, normalized, id).run();
  await writeAuditLog(env, user, "update", "personnel", id, { superadmin_rename: true, previous_full_name: current.full_name, full_name: fullName }, request);
  return null;
}

async function updateStaffRecord(env, targetId, body, user, request) {

  const position = body.position || null;
  const personnel_type = body.personnel_type || null;
  const position_number = body.position_number || null;
  const academic_rank = body.academic_rank || null;
  // วิชาที่สอน/คาบสอน: ถ้าฝ่ายวัดผลกำหนดภาระสอนแล้ว แก้ที่นี่ไม่ได้ (คงค่าเดิมไว้)
  const fromGrade = await gradeTeachingActive(env);
  const keep = fromGrade ? await env.DB.prepare("SELECT subjects, teaching_periods FROM personnel_records WHERE id = ?").bind(targetId).first() : null;
  const subjects = fromGrade ? keep.subjects : (body.subjects || null);
  const phone = body.phone || null;
  const departments = body.departments || null;
  const responsible_projects = body.responsible_projects || null;
  const rawPeriods = fromGrade ? String(keep.teaching_periods ?? "") : String(body.teaching_periods ?? "").trim();
  const teaching_periods = rawPeriods === "" ? null : Number(rawPeriods);
  if (rawPeriods && (!Number.isInteger(teaching_periods) || teaching_periods < 0 || teaching_periods > 100)) {
    return jsonResponse({ error: "จำนวนคาบต้องเป็นจำนวนเต็ม 0–100" }, 400);
  }
  const license_issue_date = body.license_issue_date || null;
  const license_expiry_date = body.license_expiry_date || null;
  const appointment_date = body.appointment_date || null;
  const service_start_date = body.service_start_date || null;
  const education_level = body.education_level || null;
  const major = body.major || null;
  const institution = body.institution || null;
  const employment_status = ["working", "leave", "transferred", "retired", "resigned"].includes(body.employment_status) ? body.employment_status : "working";
  const retirement_date = body.retirement_date || null;

  for (const [label, dateValue] of [
    ["วันที่บรรจุ/แต่งตั้ง", appointment_date], ["วันที่เริ่มงาน", service_start_date],
    ["วันเกษียณ", retirement_date], ["วันที่ออกใบประกอบวิชาชีพ", license_issue_date],
    ["วันหมดอายุใบประกอบวิชาชีพ", license_expiry_date],
  ]) {
    if (dateValue && !/^\d{4}-\d{2}-\d{2}$/.test(String(dateValue))) {
      return jsonResponse({ error: `${label} ต้องอยู่ในรูปแบบ YYYY-MM-DD` }, 400);
    }
  }

  await env.DB.prepare(
    `UPDATE personnel_records SET
       personnel_type = ?, position_number = ?, position = ?, academic_rank = ?,
       subjects = ?, phone = ?,
       departments = ?, responsible_projects = ?, teaching_periods = ?,
       appointment_date = ?, service_start_date = ?, education_level = ?, major = ?, institution = ?,
       employment_status = ?, retirement_date = ?,
       license_issue_date = ?, license_expiry_date = ?, updated_at = datetime('now')
     WHERE id = ?`
  )
    .bind(personnel_type, position_number, position, academic_rank, subjects, phone,
      departments, responsible_projects, teaching_periods, appointment_date, service_start_date,
      education_level, major, institution, employment_status, retirement_date,
      license_issue_date, license_expiry_date, targetId)
    .run();

  await writeAuditLog(env, user, "update", "staff", targetId, { fields: Object.keys(body) }, request);
  return jsonResponse({ ok: true });
}

// ฝ่ายวัดผลกำหนดครูผู้สอนในระบบรายงานผลการเรียนแล้วหรือยัง (ปีการศึกษาที่เปิดใช้) — SQL ล้วน ไม่พึ่งโมดูลอื่น
async function gradeTeachingActive(env) {
  const ready = await env.DB.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('gr_subjects','gr_courses','gr_course_teachers')").first().catch(() => null);
  if (!ready || ready.n < 3) return false;
  const row = await env.DB.prepare(`SELECT 1 AS ok FROM gr_course_teachers ct JOIN gr_courses c ON c.id = ct.course_id JOIN gr_subjects s ON s.id = c.subject_id
    WHERE s.academic_year_id = (SELECT id FROM academic_years ORDER BY (status = 'active') DESC, year_be DESC LIMIT 1) LIMIT 1`).first();
  return !!row;
}

// ---------- รายงาน ----------

// ---------- /api/reports/summary (GET) ----------
async function handleReportsSummary(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) {
    return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  }

  const openTasks = await env.DB.prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'open'").first();
  const overdueTasks = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM tasks WHERE status = 'open' AND due_date IS NOT NULL AND due_date < date('now','+7 hours')"
  ).first();

  const { results: tasksByAssignee } = await env.DB.prepare(
    `SELECT u.full_name,
            SUM(CASE WHEN ta.status != 'done' THEN 1 ELSE 0 END) as pending_count,
            SUM(CASE WHEN ta.status != 'done' AND t.due_date IS NOT NULL AND t.due_date < date('now','+7 hours') THEN 1 ELSE 0 END) as overdue_count
     FROM task_assignees ta
     JOIN users u ON u.id = ta.user_id
     JOIN tasks t ON t.id = ta.task_id
     WHERE t.status = 'open'
     GROUP BY u.id
     HAVING pending_count > 0
     ORDER BY pending_count DESC`
  ).all();

  const { results: studentsByStatus } = await env.DB.prepare(
    "SELECT status, COUNT(*) as count FROM students GROUP BY status"
  ).all();

  // ห้องเก็บเป็นเลข (1, 2, …) ต้องจัดกลุ่มคู่กับชั้น ไม่อย่างนั้นห้อง 1 ของทุกชั้นรวมเป็นแถวเดียว
  const { results: classroomRows } = await env.DB.prepare(
    `SELECT grade_level, classroom, COUNT(*) as count
     FROM students WHERE status = 'enrolled'
     GROUP BY grade_level, classroom`
  ).all();
  const gradeRank = (g) => { const m = String(g || "").match(/^(อ|ป)\.(\d+)/); return m ? (m[1] === "อ" ? 0 : 10) + Number(m[2]) : 99; };
  const studentsByClassroom = classroomRows
    .sort((a, b) => gradeRank(a.grade_level) - gradeRank(b.grade_level) || String(a.grade_level || "").localeCompare(String(b.grade_level || ""), "th")
      || String(a.classroom || "").localeCompare(String(b.classroom || ""), "th", { numeric: true }))
    .map((r) => ({ classroom: r.grade_level && r.classroom ? `${r.grade_level}/${r.classroom}` : (r.grade_level || r.classroom || "ไม่ระบุห้อง"), count: r.count }));

  const staffCount = await env.DB.prepare(
    "SELECT COUNT(*) as count FROM users WHERE status = 'active' AND role IS NOT NULL"
  ).first();

  return jsonResponse({
    open_tasks: openTasks.count,
    overdue_tasks: overdueTasks.count,
    tasks_by_assignee: tasksByAssignee,
    students_by_status: studentsByStatus,
    students_by_classroom: studentsByClassroom,
    staff_count: staffCount.count,
  });
}

// ---------- 5 ฝ่ายงาน ----------
const DEPARTMENTS = ["academic", "early_childhood", "budget", "personnel", "general"];
const storedDepartment = (department) => department === "early_childhood" ? "academic" : department;
const managementArea = (department) => department === "early_childhood" ? "early_childhood" : null;

async function isProjectOwner(env, user, projectId) {
  if (isAdmin(user)) return true;
  const row = await env.DB.prepare("SELECT 1 FROM project_owners WHERE project_id = ? AND user_id = ?")
    .bind(projectId, user.id)
    .first();
  return !!row;
}

// ---------- /api/departments/:dept/projects (GET) ----------
async function handleListProjects(request, env, department) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!DEPARTMENTS.includes(department)) return jsonResponse({ error: "ไม่พบฝ่ายงานนี้" }, 404);
  // คนนอกฝ่าย: เห็นเฉพาะโครงการที่ตนเป็นผู้รับผิดชอบ
  const ownOnly = !(await canAccessDepartment(env, user, department));

  const { results: projects } = await env.DB.prepare(
    `SELECT p.*, COALESCE(p.management_area,p.department) AS effective_department FROM projects p WHERE COALESCE(p.management_area,p.department) = ? AND ${projectVisibility(user).sql}${ownOnly ? " AND p.id IN (SELECT project_id FROM project_owners WHERE user_id=?)" : ""} ORDER BY p.status ASC, p.created_at DESC`
  )
    .bind(department,...projectVisibility(user).values,...(ownOnly ? [user.id] : []))
    .all();

  if (projects.length === 0) return jsonResponse({ projects: [] });

  const ids = projects.map((p) => p.id);
  const ownerRows = await rowsByIds(env,ids,placeholders=>
    `SELECT po.project_id,u.id AS user_id,u.full_name FROM project_owners po JOIN users u ON u.id=po.user_id WHERE po.project_id IN (${placeholders})`);

  const ownersByProject = {};
  for (const row of ownerRows) {
    if (!ownersByProject[row.project_id]) ownersByProject[row.project_id] = [];
    ownersByProject[row.project_id].push({ user_id: row.user_id, full_name: row.full_name });
  }

  const snapshots = await projectWorkflowSnapshots(env, user, department);
  const enriched = snapshots.filter((p) => !ownOnly || ids.includes(p.id)).map((p) => ({ ...p, owners: ownersByProject[p.id] || [] }));
  return jsonResponse({ projects: enriched });
}

// ---------- /api/departments/:dept/projects (POST) ----------
async function handleCreateProject(request, env, department) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!DEPARTMENTS.includes(department)) return jsonResponse({ error: "ไม่พบฝ่ายงานนี้" }, 404);
  // คนนอกฝ่ายสร้างโครงการของฝ่ายไม่ได้ ยกเว้นเป็นผู้รับผิดชอบโครงการของฝ่ายนั้นอยู่แล้ว (เปิดหน้าโครงการฝ่ายนั้นได้)
  if (!(await canAccessDepartment(env, user, department)) && !(await ownsProjectIn(env, user, department))) return jsonResponse({ error: DEPARTMENT_DENIED }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const name = (body.name || "").trim();
  if (!name) return jsonResponse({ error: "กรุณากรอกชื่อโครงการ" }, 400);
  if (!PROJECT_FUNDING_TYPES[body.funding_type]) return jsonResponse({ error: "กรุณาเลือกงบอุดหนุน งบเรียนฟรี 15 ปี หรืองบรายได้สถานศึกษา" },400);

  let ownerIds;
  try { ownerIds = await validateProjectOwners(env, isAdmin(user) && body.owner_ids !== undefined ? body.owner_ids : [user.id]); }
  catch(e) { return jsonResponse({error:e.message},400); }
  const budgetAmount = !(await canManageProjectFinance(env,user)) || body.budget_amount === "" || body.budget_amount == null ? 0 : money(body.budget_amount);
  if (!Number.isFinite(budgetAmount) || budgetAmount < 0) {
    return jsonResponse({ error: "ยอดงบประมาณต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป" }, 400);
  }
  // ปีงบประมาณของโครงการในปีการศึกษาปัจจุบัน (ไม่เปลี่ยนกลางปีการศึกษาเมื่อปฏิทินงบประมาณขึ้นปีใหม่ 1 ต.ค.)
  const defaultFiscalYear = await workingFiscalYear(env);
  const fiscalYear = body.fiscal_year === "" || body.fiscal_year == null ? defaultFiscalYear : Number(body.fiscal_year);
  if (!Number.isInteger(fiscalYear) || fiscalYear < 2500 || fiscalYear > 3000) return jsonResponse({ error: "ปีงบประมาณไม่ถูกต้อง" }, 400);

  try {
    const result = await upsertProjectRow(env, {
      department, name, budget_amount: budgetAmount, fiscal_year: fiscalYear, funding_type: body.funding_type, description: body.description, confirm_duplicate: body.confirm_duplicate,
    }, user.id, ownerIds);
    return jsonResponse(result, result.created ? 201 : 200);
  } catch (error) {
    return jsonResponse({ error: error.message || "บันทึกโครงการไม่สำเร็จ", code:error.code, project_id:error.project_id }, error.code === "duplicate_project" ? 409 : 400);
  }
}

async function handleImportProjects(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (user.role !== "superadmin") return jsonResponse({ error: "นำเข้าข้อมูลได้เฉพาะผู้ดูแลระบบ (superadmin)" }, 403);
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.rows) || !body.rows.length || body.rows.length > 500) {
    return jsonResponse({ error: "กรุณาส่งข้อมูลโครงการ 1–500 รายการ" }, 400);
  }
  return jsonResponse(await importProjectRows(env, body.rows, user.id));
}

// ---------- /api/projects/:id (PATCH) ----------
async function handleUpdateProject(request, env, projectId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const financeManager = await canManageProjectFinance(env, user);
  if (!(await isProjectOwner(env, user, projectId)) && !financeManager) {
    return jsonResponse({ error: "เฉพาะผู้ดูแลโครงการหรือเจ้าหน้าที่การเงินเท่านั้นที่แก้ไขได้" }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  if (!body || typeof body!=='object' || Array.isArray(body)) return jsonResponse({error:'รูปแบบข้อมูลไม่ถูกต้อง'},400);
  const projectBefore = await env.DB.prepare('SELECT * FROM projects WHERE id=?').bind(projectId).first();
  if (!projectBefore) return jsonResponse({error:'ไม่พบโครงการ'},404);
  let ownerIds = null;
  if (body.owner_ids !== undefined) {
    if (!isAdmin(user)) return jsonResponse({error:'เฉพาะผู้ดูแลระบบหรือผู้บริหารที่เปลี่ยนผู้รับผิดชอบได้'},403);
    try { ownerIds = await validateProjectOwners(env, body.owner_ids); }
    catch(e) { return jsonResponse({error:e.message},400); }
  }
  if (body.name !== undefined && (typeof body.name!=='string' || !body.name.trim() || body.name.trim().length>300)) return jsonResponse({error:'กรุณากรอกชื่อโครงการ'},400);
  if (body.description != null && (typeof body.description!=='string' || body.description.length>3000)) return jsonResponse({error:'รายละเอียดโครงการไม่ถูกต้อง'},400);
  if (body.status !== undefined && !['ongoing','completed','cancelled'].includes(body.status)) return jsonResponse({error:'สถานะโครงการไม่ถูกต้อง'},400);
  const updates = [];
  const values = [];
  if (body.department !== undefined) {
    if (!isAdmin(user)) return jsonResponse({error:'ไม่มีสิทธิ์เปลี่ยนฝ่ายโครงการ'},403);
    if (!DEPARTMENTS.includes(body.department)) return jsonResponse({error:'ฝ่ายงานไม่ถูกต้อง'},400);
    updates.push('department = ?', 'management_area = ?');values.push(storedDepartment(body.department),managementArea(body.department));
  }
  if (body.funding_type !== undefined) {
    if (!PROJECT_FUNDING_TYPES[body.funding_type]) return jsonResponse({ error: "ประเภทเงินไม่ถูกต้อง" },400);
    const existing = await env.DB.prepare("SELECT funding_type FROM projects WHERE id=?").bind(projectId).first();
    const committed = await env.DB.prepare("SELECT 1 FROM project_expenses WHERE project_id=? AND status IN ('pending','approved','paid') LIMIT 1").bind(projectId).first();
    if (existing?.funding_type && existing.funding_type !== body.funding_type && committed) return jsonResponse({ error: "โครงการมีรายการผูกพันหรือเบิกจ่ายแล้ว เปลี่ยนประเภทเงินไม่ได้" },409);
    updates.push("funding_type = ?"); values.push(body.funding_type);
  }
  if (body.name !== undefined) {
    updates.push("name = ?");
    values.push(String(body.name).trim());
  }
  if (body.budget_amount !== undefined) {
    if (!financeManager) return jsonResponse({ error: "ยอดจัดสรรแก้ไขได้โดยเจ้าหน้าที่การเงินเท่านั้น" },403);
    const amount = body.budget_amount === "" || body.budget_amount == null ? 0 : money(body.budget_amount);
    if (!Number.isFinite(amount) || amount < 0) return jsonResponse({ error: "ยอดงบประมาณต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป" }, 400);
    updates.push("budget_amount = ?");
    values.push(amount);
  }
  if (body.fiscal_year !== undefined) {
    const fiscalYear = Number(body.fiscal_year);
    if (!Number.isInteger(fiscalYear) || fiscalYear < 2500 || fiscalYear > 3000) return jsonResponse({ error: "ปีงบประมาณไม่ถูกต้อง" }, 400);
    if (fiscalYear!==Number(projectBefore.fiscal_year) && await env.DB.prepare('SELECT 1 FROM project_expenses WHERE project_id=? LIMIT 1').bind(projectId).first()) return jsonResponse({error:'โครงการมีเอกสารเบิกจ่ายแล้ว เปลี่ยนปีงบประมาณไม่ได้'},409);
    updates.push("fiscal_year = ?"); values.push(fiscalYear);
  }
  if (body.progress_percent !== undefined) {
    const p = Number(body.progress_percent);
    if (!(p >= 0 && p <= 100)) return jsonResponse({ error: "% ความคืบหน้าต้องอยู่ระหว่าง 0-100" }, 400);
    updates.push("progress_percent = ?");
    values.push(p);
  }
  if (body.status !== undefined && ["ongoing", "completed", "cancelled"].includes(body.status)) {
    updates.push("status = ?");
    values.push(body.status);
  }
  if (body.description !== undefined) {
    updates.push("description = ?");
    values.push(body.description || null);
  }

  if (body.confirm_duplicate !== true && (updates.length || Array.isArray(body.owner_ids))) {
    const existing = await env.DB.prepare('SELECT * FROM projects WHERE id=?').bind(projectId).first();
    if (!existing) return jsonResponse({error:'ไม่พบโครงการ'},404);
    const {results: assigned} = await env.DB.prepare('SELECT user_id FROM project_owners WHERE project_id=?').bind(projectId).all();
    const owners = isAdmin(user) && Array.isArray(body.owner_ids) ? body.owner_ids : assigned.map(o=>o.user_id);
    const candidate = {...existing, department:existing.management_area || existing.department};
    for (let i=0;i<updates.length;i++) candidate[updates[i].split(' = ')[0]]=values[i];
    candidate.department=candidate.management_area||candidate.department;
    const duplicate = await findDuplicateProject(env,candidate,owners,projectId);
    if (duplicate) return jsonResponse({error:'ชื่อโครงการและรายละเอียดตรงกับโครงการที่มีอยู่ แน่ใจใช่ไหมที่จะกดยืนยัน?',code:'duplicate_project',project_id:duplicate.id},409);
  }
  const statements = [];
  if (updates.length) statements.push(env.DB.prepare(`UPDATE projects SET ${updates.join(', ')} WHERE id=?`).bind(...values,projectId));
  if (ownerIds !== null) {
    statements.push(env.DB.prepare('DELETE FROM project_owners WHERE project_id=?').bind(projectId));
    statements.push(...ownerIds.map(id => env.DB.prepare('INSERT INTO project_owners(project_id,user_id) VALUES(?,?)').bind(projectId,id)));
  }
  statements.push(env.DB.prepare('INSERT INTO audit_logs(user_id,action,resource,resource_id,details) VALUES(?,?,?,?,?)').bind(user.id,'update','project',projectId,JSON.stringify({fields:updates,owner_ids:ownerIds})));
  await env.DB.batch(statements);

  return jsonResponse({ ok: true });
}

// ---------- /api/projects/:id (DELETE) ----------
async function handleDeleteProject(request, env, projectId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!isAdmin(user)) return jsonResponse({ error: "เฉพาะผู้บริหาร/ผู้ดูแลระบบเท่านั้นที่ลบโครงการได้" }, 403);

  const project = await env.DB.prepare("SELECT id, name, fiscal_year, budget_amount FROM projects WHERE id=?").bind(projectId).first();
  if (!project) return jsonResponse({ error: "ไม่พบโครงการ" }, 404);
  if (await env.DB.prepare("SELECT 1 FROM project_expenses WHERE project_id=? AND status='paid' LIMIT 1").bind(projectId).first()) return jsonResponse({ error: "โครงการมีรายการจ่ายแล้ว ลบไม่ได้ กรุณาเก็บประวัติโครงการ" },409);
  // คำขอเบิกที่รออนุมัติหรืออนุมัติแล้วเป็นภาระผูกพัน ต้องยกเลิก/ไม่อนุมัติก่อน ไม่ลบทิ้งเงียบ ๆ
  const committed = await env.DB.prepare("SELECT COUNT(*) AS n FROM project_expenses WHERE project_id=? AND status IN ('pending','approved')").bind(projectId).first();
  if (Number(committed?.n || 0) > 0) return jsonResponse({ error: `โครงการมีคำขอเบิกที่รออนุมัติหรืออนุมัติแล้ว ${committed.n} รายการ ต้องยกเลิกหรือไม่อนุมัติก่อนจึงลบได้` }, 409);
  const procurementTable = await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='procurement_cases'").first();
  if (procurementTable && await env.DB.prepare('SELECT 1 FROM procurement_cases WHERE project_id=? LIMIT 1').bind(projectId).first()) return jsonResponse({error:'โครงการมีประวัติจัดซื้อจัดจ้าง กรุณาเปลี่ยนสถานะเป็นยกเลิกเพื่อเก็บหลักฐาน'},409);
  const { results: removed } = await env.DB.prepare("SELECT id, request_no, status, amount FROM project_expenses WHERE project_id=?").bind(projectId).all();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM project_expenses WHERE project_id = ?").bind(projectId),
    env.DB.prepare("DELETE FROM project_owners WHERE project_id = ?").bind(projectId),
    env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(projectId),
  ]);
  await writeAuditLog(env, user, "delete", "project", projectId, { name: project.name, fiscal_year: project.fiscal_year, budget_amount: project.budget_amount, removed_expenses: removed }, request);
  return jsonResponse({ ok: true });
}

// ---------- ทะเบียนเบิกจ่ายรายโครงการ ----------
const PROJECT_EXPENSE_STATUSES = ["draft", "pending", "approved", "paid", "rejected", "cancelled"];
const PROJECT_EXPENSE_CATEGORIES = [
  "materials", "equipment", "services", "compensation", "utilities", "travel", "food", "opening_balance", "other",
];

function isIsoDate(value) {
  const text = String(value || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function normalizeHttpUrl(value) {
  const text = String(value || "").trim();
  if (!text) return null;
  try {
    const url = new URL(text);
    return ["http:", "https:"].includes(url.protocol) ? url.href : false;
  } catch {
    return false;
  }
}

async function getProjectExpense(env, expenseId) {
  return env.DB.prepare(
    `SELECT e.*, COALESCE(p.management_area,p.department) AS department, p.name AS project_name
     FROM project_expenses e JOIN projects p ON p.id = e.project_id
     WHERE e.id = ?`
  ).bind(expenseId).first();
}

async function writeAuditLog(env, user, action, resource, resourceId, details, request) {
  await env.DB.prepare(
    `INSERT INTO audit_logs (user_id, action, resource, resource_id, details, ip_address)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(
    user.id,
    action,
    resource,
    resourceId || null,
    details ? JSON.stringify(details) : null,
    request.headers.get("CF-Connecting-IP") || null
  ).run();
}

async function handleListProjectExpenses(request, env, projectId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const project = await env.DB.prepare(
    `SELECT id, COALESCE(management_area,department) AS department, name, budget_amount, spent_amount, progress_percent, status,
            COALESCE(budget_amount, 0) - COALESCE(spent_amount, 0) AS remaining_amount
     FROM projects WHERE id = ?`
  ).bind(projectId).first();
  if (!project) return jsonResponse({ error: "ไม่พบโครงการ" }, 404);
  if (!await canViewProject(env,user,projectId)) return jsonResponse({error:"ไม่มีสิทธิ์ดูโครงการนี้"},403);

  const financial=(await projectFinancialRows(env,null,project.department)).find(p=>p.id===projectId);
  Object.assign(project,financial);
  const { results: expenses } = await env.DB.prepare(
    `SELECT e.*, creator.full_name AS creator_name, approver.full_name AS approver_name
     FROM project_expenses e
     LEFT JOIN users creator ON creator.id = e.created_by
     LEFT JOIN users approver ON approver.id = e.approved_by
     WHERE e.project_id = ?
     ORDER BY e.expense_date DESC, e.created_at DESC, e.id DESC`
  ).bind(projectId).all();
  const { results: statusRows } = await env.DB.prepare(
    `SELECT status, COUNT(*) AS item_count, COALESCE(SUM(CAST(ROUND(amount*100+0.000001) AS INTEGER)), 0)/100.0 AS total_amount
     FROM project_expenses WHERE project_id = ? GROUP BY status`
  ).bind(projectId).all();

  const statusTotals = Object.fromEntries(PROJECT_EXPENSE_STATUSES.map((status) => [status, { item_count: 0, total_amount: 0 }]));
  for (const row of statusRows) {
    statusTotals[row.status] = { item_count: Number(row.item_count || 0), total_amount: Number(row.total_amount || 0) };
  }
  const canManage = await isProjectOwner(env, user, projectId);
  return jsonResponse({
    project: {
      ...project,
      budget_amount: Number(project.budget_amount || 0),
      spent_amount: Number(project.spent_amount || 0),
      remaining_amount: Number(project.remaining_amount || 0),
    },
    expenses: expenses.map((expense) => ({ ...expense, amount: Number(expense.amount || 0) })),
    status_totals: statusTotals,
    permissions: { can_manage: canManage, can_approve: isAdmin(user) },
  });
}

async function handleCreateProjectExpense(request, env, projectId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  return jsonResponse({ error: "กรุณาจัดทำคำขอผ่านระบบเอกสารโครงการ", module_url: `/project-documents.html?project=${projectId}` }, 409);
}

async function handleUpdateProjectExpense(request, env, expenseId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const expense = await getProjectExpense(env, expenseId);
  if (!expense) return jsonResponse({ error: "ไม่พบรายการเบิกจ่าย" }, 404);
  if (expense.category === "opening_balance") return jsonResponse({error:"ปรับยอดยกมาผ่านช่องยอดใช้ไปแล้วในโครงการเท่านั้น"},409);
  if (expense.workflow_version === 2) return jsonResponse({ error: "กรุณาดำเนินการผ่านระบบเอกสารโครงการ" }, 409);
  const canManage = await isProjectOwner(env, user, expense.project_id);
  if (!canManage) return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขรายการนี้" }, 403);
  if (!isAdmin(user) && !["draft", "pending"].includes(expense.status)) {
    return jsonResponse({ error: "รายการที่ผ่านการพิจารณาแล้วแก้ไขได้เฉพาะผู้บริหาร" }, 403);
  }

  const body = await request.json().catch(() => null);
  if (!body) return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  const updates = [];
  const values = [];
  if (body.expense_date !== undefined) {
    if (!isIsoDate(body.expense_date)) return jsonResponse({ error: "วันที่รายการไม่ถูกต้อง" }, 400);
    updates.push("expense_date = ?"); values.push(body.expense_date);
  }
  if (body.document_no !== undefined) { updates.push("document_no = ?"); values.push(String(body.document_no || "").trim() || null); }
  if (body.category !== undefined) {
    if (!PROJECT_EXPENSE_CATEGORIES.includes(body.category)) return jsonResponse({ error: "หมวดรายจ่ายไม่ถูกต้อง" }, 400);
    updates.push("category = ?"); values.push(body.category);
  }
  if (body.description !== undefined) {
    const description = String(body.description || "").trim();
    if (!description) return jsonResponse({ error: "กรุณาระบุรายละเอียดรายการ" }, 400);
    updates.push("description = ?"); values.push(description);
  }
  if (body.payee !== undefined) { updates.push("payee = ?"); values.push(String(body.payee || "").trim() || null); }
  if (body.amount !== undefined) {
    const amount = money(body.amount);
    if (!Number.isFinite(amount) || amount <= 0) return jsonResponse({ error: "จำนวนเงินต้องมากกว่า 0 บาท" }, 400);
    updates.push("amount = ?"); values.push(amount);
  }
  if (body.attachment_url !== undefined) {
    const attachmentUrl = normalizeHttpUrl(body.attachment_url);
    if (attachmentUrl === false) return jsonResponse({ error: "ลิงก์หลักฐานต้องขึ้นต้นด้วย http:// หรือ https://" }, 400);
    updates.push("attachment_url = ?"); values.push(attachmentUrl);
  }
  if (body.notes !== undefined) { updates.push("notes = ?"); values.push(String(body.notes || "").trim() || null); }
  if (body.status !== undefined) {
    if (!PROJECT_EXPENSE_STATUSES.includes(body.status)) return jsonResponse({ error: "สถานะรายการไม่ถูกต้อง" }, 400);
    if (!isAdmin(user) && !["draft", "pending"].includes(body.status)) {
      return jsonResponse({ error: "เฉพาะผู้บริหารเท่านั้นที่อนุมัติหรือยืนยันการจ่ายได้" }, 403);
    }
    // อนุมัติ/จ่าย ต้องผ่านผู้อำนวยการ
    if (["approved", "paid"].includes(body.status) && !(await budgetDirectorIds(env)).includes(Number(user.id))) {
      return jsonResponse({ error: "อนุมัติหรือยืนยันการจ่ายได้เฉพาะผู้อำนวยการ" }, 403);
    }
    updates.push("status = ?"); values.push(body.status);
    if (["approved", "paid"].includes(body.status)) {
      updates.push("approved_by = ?", "approved_at = COALESCE(approved_at, datetime('now'))"); values.push(user.id);
    } else if (["draft", "pending"].includes(body.status)) {
      updates.push("approved_by = NULL", "approved_at = NULL");
    }
    updates.push(body.status === "paid" ? "paid_at = COALESCE(paid_at, datetime('now'))" : "paid_at = NULL");
  }
  if (!updates.length) return jsonResponse({ error: "ไม่มีข้อมูลที่ต้องอัปเดต" }, 400);
  updates.push("updated_at = datetime('now')");
  values.push(expenseId);
  await env.DB.prepare(`UPDATE project_expenses SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  await writeAuditLog(env, user, "update", "project_expense", expenseId, { project_id: expense.project_id, fields: Object.keys(body) }, request);
  return jsonResponse({ ok: true });
}

async function handleDeleteProjectExpense(request, env, expenseId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const expense = await getProjectExpense(env, expenseId);
  if (!expense) return jsonResponse({ error: "ไม่พบรายการเบิกจ่าย" }, 404);
  if (expense.category === "opening_balance") return jsonResponse({error:"ปรับยอดยกมาผ่านช่องยอดใช้ไปแล้วในโครงการเท่านั้น"},409);
  if (expense.workflow_version === 2) return jsonResponse({ error: "กรุณาดำเนินการผ่านระบบเอกสารโครงการ" }, 409);
  const canManage = await isProjectOwner(env, user, expense.project_id);
  if (!canManage) return jsonResponse({ error: "ไม่มีสิทธิ์ลบรายการนี้" }, 403);
  if (!isAdmin(user) && !["draft", "pending"].includes(expense.status)) {
    return jsonResponse({ error: "ลบได้เฉพาะรายการร่างหรือรอตรวจสอบ" }, 403);
  }
  if (expense.status === "paid") {
    return jsonResponse({ error: "รายการที่จ่ายแล้วห้ามลบ กรุณาเปลี่ยนสถานะเป็นยกเลิกเพื่อเก็บประวัติ" }, 409);
  }
  await env.DB.prepare("DELETE FROM project_expenses WHERE id = ?").bind(expenseId).run();
  await writeAuditLog(env, user, "delete", "project_expense", expenseId, { project_id: expense.project_id, amount: expense.amount }, request);
  return jsonResponse({ ok: true });
}

// ---------- /api/departments/:dept/topics (GET) ----------
async function handleListTopics(request, env, department) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!DEPARTMENTS.includes(department)) return jsonResponse({ error: "ไม่พบฝ่ายงานนี้" }, 404);
  if (!(await canAccessDepartment(env, user, department))) return jsonResponse({ topics: [] });

  const { results } = await env.DB.prepare(
    "SELECT *, COALESCE(management_area,department) AS effective_department FROM work_topics WHERE COALESCE(management_area,department) = ? ORDER BY title"
  )
    .bind(department)
    .all();

  return jsonResponse({ topics: results.map((topic) => ({ ...topic, department: topic.effective_department })) });
}

// ---------- /api/departments/:dept/topics (POST) ----------
async function handleCreateTopic(request, env, department) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!DEPARTMENTS.includes(department)) return jsonResponse({ error: "ไม่พบฝ่ายงานนี้" }, 404);
  if (!isAdmin(user)) return jsonResponse({ error: "เฉพาะผู้บริหาร/ผู้ดูแลระบบเท่านั้นที่เพิ่มหัวข้องานได้" }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const title = (body.title || "").trim();
  if (!title) return jsonResponse({ error: "กรุณากรอกชื่อหัวข้องาน" }, 400);

  const result = await env.DB.prepare(
    "INSERT INTO work_topics (department, management_area, title, description, created_by) VALUES (?, ?, ?, ?, ?)"
  )
    .bind(storedDepartment(department), managementArea(department), title, body.description || null, user.id)
    .run();

  return jsonResponse({ id: result.meta.last_row_id }, 201);
}

// ---------- /api/topics/:id (PATCH) ----------
async function handleUpdateTopic(request, env, topicId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!isAdmin(user)) return jsonResponse({ error: "เฉพาะผู้บริหาร/ผู้ดูแลระบบเท่านั้นที่แก้ไขได้" }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  const updates = [];
  const values = [];
  if (body.title !== undefined) {
    updates.push("title = ?");
    values.push(String(body.title).trim());
  }
  if (body.description !== undefined) {
    updates.push("description = ?");
    values.push(body.description || null);
  }
  if (updates.length === 0) return jsonResponse({ error: "ไม่มีข้อมูลที่จะอัปเดต" }, 400);

  values.push(topicId);
  await env.DB.prepare(`UPDATE work_topics SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  return jsonResponse({ ok: true });
}

// ---------- /api/topics/:id (DELETE) ----------
async function handleDeleteTopic(request, env, topicId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!isAdmin(user)) return jsonResponse({ error: "เฉพาะผู้บริหาร/ผู้ดูแลระบบเท่านั้นที่ลบได้" }, 403);

  await env.DB.prepare("DELETE FROM work_topics WHERE id = ?").bind(topicId).run();
  return jsonResponse({ ok: true });
}

// ---------- ระบบดูแลช่วยเหลือนักเรียน ----------
const SUPPORT_TYPES = ["screening", "home_visit", "scholarship", "risk", "behavior", "assistance", "referral"];
const SUPPORT_LEVELS = ["normal", "watch", "high", "urgent"];
const SUPPORT_STATUS = ["open", "monitoring", "closed"];
async function handleListSupportCases(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  await ensureExtendedSchema(env);
  const url = new URL(request.url);
  const studentId = Number(url.searchParams.get("student_id"));
  const query = `SELECT c.*, s.student_code, s.full_name AS student_name, s.grade_level, s.classroom, u.full_name AS creator_name
    FROM student_support_cases c JOIN students s ON s.id=c.student_id LEFT JOIN users u ON u.id=c.created_by
    ${studentId > 0 ? "WHERE c.student_id = ?" : ""} ORDER BY c.risk_level DESC, c.updated_at DESC`;
  const result = studentId > 0 ? await env.DB.prepare(query).bind(studentId).all() : await env.DB.prepare(query).all();
  // ข้อมูลอ่อนไหว: ผู้บริหาร/เจ้าหน้าที่เห็นทุกกรณี ครูเห็นเฉพาะกรณีที่ตนบันทึกหรือนักเรียนในห้องที่เป็นครูประจำชั้น
  let cases = result.results;
  if (!canManageAllStudents(user)) {
    const rooms = await homeroomRooms(env, user.id);
    cases = cases.filter((c) => c.created_by === user.id || rooms.has(roomKey(c.grade_level, c.classroom)));
  }
  return jsonResponse({ cases });
}
async function handleCreateSupportCase(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!(isAdmin(user) || user.role === "staff" || user.role === "teacher")) return jsonResponse({ error: "ไม่มีสิทธิ์บันทึกข้อมูล" }, 403);
  await ensureExtendedSchema(env);
  const body = await request.json().catch(() => null);
  if (!body || !body.student_id || !SUPPORT_TYPES.includes(body.case_type) || !body.summary) return jsonResponse({ error: "กรุณากรอกข้อมูลกรณีช่วยเหลือให้ครบถ้วน" }, 400);
  const supportStudent = await env.DB.prepare("SELECT id, grade_level, classroom FROM students WHERE id=?").bind(Number(body.student_id)).first();
  if (!supportStudent) return jsonResponse({ error: "ไม่พบนักเรียน" }, 404);
  if (!(await canSeeStudentPrivate(env, user, supportStudent))) return jsonResponse({ error: "บันทึกได้เฉพาะนักเรียนในห้องที่เป็นครูประจำชั้น" }, 403);
  if (body.follow_up_date && !isIsoDate(body.follow_up_date)) return jsonResponse({ error: "วันที่ติดตามไม่ถูกต้อง" }, 400);
  const level = SUPPORT_LEVELS.includes(body.risk_level) ? body.risk_level : "normal";
  const result = await env.DB.prepare(`INSERT INTO student_support_cases
    (student_id, case_type, risk_level, summary, action_taken, follow_up_date, status, referred_to, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(body.student_id, body.case_type, level, body.summary.trim(), body.action_taken || null,
      body.follow_up_date || null, SUPPORT_STATUS.includes(body.status) ? body.status : "open", body.referred_to || null, user.id).run();
  await writeAuditLog(env, user, "create", "student_support_case", result.meta.last_row_id, {
    student_id: Number(body.student_id), case_type: body.case_type, risk_level: level,
  }, request);
  return jsonResponse({ id: result.meta.last_row_id }, 201);
}
async function handleUpdateSupportCase(request, env, caseId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!isAdmin(user) && user.role !== "staff" && user.role !== "teacher") return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขข้อมูล" }, 403);
  await ensureExtendedSchema(env);
  const supportCase = await env.DB.prepare(`SELECT c.id, c.created_by, s.grade_level, s.classroom FROM student_support_cases c
    JOIN students s ON s.id=c.student_id WHERE c.id=?`).bind(caseId).first();
  if (!supportCase) return jsonResponse({ error: "ไม่พบกรณีช่วยเหลือ" }, 404);
  if (supportCase.created_by !== user.id && !(await canSeeStudentPrivate(env, user, supportCase))) return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขกรณีนี้" }, 403);
  const body = await request.json().catch(() => null);
  if (!body) return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  if (body.risk_level !== undefined && !SUPPORT_LEVELS.includes(body.risk_level)) return jsonResponse({ error: "ระดับความเสี่ยงไม่ถูกต้อง" }, 400);
  if (body.status !== undefined && !SUPPORT_STATUS.includes(body.status)) return jsonResponse({ error: "สถานะไม่ถูกต้อง" }, 400);
  if (body.summary !== undefined && !String(body.summary || "").trim()) return jsonResponse({ error: "กรุณาระบุสรุปกรณี" }, 400);
  const allowed = ["risk_level", "summary", "action_taken", "follow_up_date", "status", "referred_to"];
  const updates = [], values = [];
  for (const field of allowed) if (body[field] !== undefined) { updates.push(`${field} = ?`); values.push(body[field] || null); }
  if (!updates.length) return jsonResponse({ error: "ไม่มีข้อมูลที่จะอัปเดต" }, 400);
  updates.push("updated_at = datetime('now')"); values.push(caseId);
  await env.DB.prepare(`UPDATE student_support_cases SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  await writeAuditLog(env, user, "update", "student_support_case", caseId, { fields: Object.keys(body) }, request);
  return jsonResponse({ ok: true });
}

// ---------- ระบบพัสดุและครุภัณฑ์ ----------
const INVENTORY_TYPES = ["material", "equipment"];
const INVENTORY_CONDITIONS = ["good", "fair", "damaged", "lost"];
const INVENTORY_STATUSES = ["active", "repair", "disposed", "lost"];
const INVENTORY_TRANSACTION_EFFECT = {
  opening: 1, receive: 1, return: 1, adjust_in: 1,
  issue: -1, borrow: -1, adjust_out: -1, dispose: -1,
  transfer: 0, repair: 0,
};

function canManageInventory(user) {
  return isAdmin(user) || user?.role === "staff";
}

function cleanText(value, maxLength = 500) {
  const text = String(value || "").trim();
  return text ? text.slice(0, maxLength) : null;
}

// ---------- ศูนย์ปฏิบัติงานของหัวข้อที่ยังไม่มีระบบเฉพาะ ----------
const WORK_RECORD_AREAS = new Set(["staff", "academic", "early_childhood", "budget", "personnel", "general"]);
const WORK_RECORD_STATUSES = ["planned", "in_progress", "waiting", "completed", "cancelled"];
const WORK_RECORD_PRIORITIES = ["low", "normal", "high", "urgent"];

function validIsoDateOrEmpty(value) {
  return !value || /^\d{4}-\d{2}-\d{2}$/.test(String(value));
}

function canManageWorkRecord(user, record) {
  return !!user && (isAdmin(user) || user.role === "staff" || record.created_by === user.id || record.responsible_user_id === user.id);
}

async function handleListWorkRecords(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const params = new URL(request.url).searchParams;
  const scope = cleanText(params.get("scope"), 40);
  const scopeCondition = scope ? workScopeCondition(scope) : null;
  if (scope && !scopeCondition) return jsonResponse({ error: "หมวดงานรวมไม่ถูกต้อง" }, 400);
  const area = cleanText(params.get("area"), 40);
  const topicKey = cleanText(params.get("topic"), 80);
  const topicKeys = topicKey ? topicKey.split(",").map((key) => cleanText(key, 80)).filter(Boolean) : [];
  const status = cleanText(params.get("status"), 30);
  const q = cleanText(params.get("q"), 100);
  const academicYearId = Number(params.get("academic_year_id")) || null;
  if (area && !WORK_RECORD_AREAS.has(area)) return jsonResponse({ error: "หมวดงานไม่ถูกต้อง" }, 400);
  if (status && !WORK_RECORD_STATUSES.includes(status)) return jsonResponse({ error: "สถานะไม่ถูกต้อง" }, 400);

  const baseConditions = ["1=1"];
  const baseBinds = [];
  // ฝ่ายที่เข้าไม่ได้: เห็นเฉพาะรายการที่ตนสร้างหรือรับผิดชอบ
  const blocked = await blockedDepartments(env, user);
  if (blocked.length) {
    baseConditions.push(`(w.area NOT IN (${blocked.map(() => "?").join(",")}) OR w.created_by=? OR w.responsible_user_id=?)`);
    baseBinds.push(...blocked, user.id, user.id);
  }
  if (scopeCondition) { baseConditions.push(scopeCondition.sql); baseBinds.push(...scopeCondition.binds); }
  else if (area) { baseConditions.push("w.area=?"); baseBinds.push(area); }
  if (!scopeCondition && topicKeys.length) {
    baseConditions.push(`w.topic_key IN (${topicKeys.map(() => "?").join(",")})`);
    baseBinds.push(...topicKeys);
  }
  if (academicYearId) { baseConditions.push("w.academic_year_id=?"); baseBinds.push(academicYearId); }
  if (q) {
    baseConditions.push("(w.title LIKE ? OR COALESCE(w.description,'') LIKE ? OR COALESCE(w.notes,'') LIKE ? OR w.topic_label LIKE ?)");
    const like = `%${q}%`;
    baseBinds.push(like, like, like, like);
  }
  const listConditions = [...baseConditions];
  const listBinds = [...baseBinds];
  if (status) { listConditions.push("w.status=?"); listBinds.push(status); }

  const [listResult, summaryResult, currentPeriod] = await Promise.all([
    env.DB.prepare(`SELECT w.*, creator.full_name AS creator_name, responsible.full_name AS responsible_name,
        y.year_be, t.name AS term_name, a.id AS attachment_id, a.file_name AS attachment_name
      FROM work_records w
      LEFT JOIN users creator ON creator.id=w.created_by
      LEFT JOIN users responsible ON responsible.id=w.responsible_user_id
      LEFT JOIN academic_years y ON y.id=w.academic_year_id
      LEFT JOIN academic_terms t ON t.id=w.academic_term_id
      LEFT JOIN file_attachments a ON a.entity_type='work_record' AND a.entity_id=w.id
      WHERE ${listConditions.join(" AND ")}
      ORDER BY CASE w.priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'normal' THEN 3 ELSE 4 END,
        CASE WHEN w.due_date IS NULL THEN 1 ELSE 0 END,w.due_date,w.updated_at DESC,w.id DESC LIMIT 250`).bind(...listBinds).all(),
    env.DB.prepare(`SELECT COUNT(*) AS total,
        SUM(CASE WHEN w.status='planned' THEN 1 ELSE 0 END) AS planned,
        SUM(CASE WHEN w.status='in_progress' THEN 1 ELSE 0 END) AS in_progress,
        SUM(CASE WHEN w.status='waiting' THEN 1 ELSE 0 END) AS waiting,
        SUM(CASE WHEN w.status='completed' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN w.status NOT IN ('completed','cancelled') AND w.due_date < date('now','+7 hours') THEN 1 ELSE 0 END) AS overdue
      FROM work_records w WHERE ${baseConditions.join(" AND ")}`).bind(...baseBinds).first(),
    getCurrentAcademicPeriod(env),
  ]);
  return jsonResponse({
    records: listResult.results.map((record) => ({ ...record, can_manage: canManageWorkRecord(user, record) })),
    summary: summaryResult,
    current_academic_period: currentPeriod,
    permissions: { can_create: true, can_manage_all: isAdmin(user) || user.role === "staff" },
  });
}

async function handleGetWorkRecord(request, env, recordId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const record = await env.DB.prepare(`SELECT w.*, creator.full_name AS creator_name, responsible.full_name AS responsible_name,
      y.year_be,t.name AS term_name,a.id AS attachment_id,a.file_name AS attachment_name
    FROM work_records w
    LEFT JOIN users creator ON creator.id=w.created_by LEFT JOIN users responsible ON responsible.id=w.responsible_user_id
    LEFT JOIN academic_years y ON y.id=w.academic_year_id LEFT JOIN academic_terms t ON t.id=w.academic_term_id
    LEFT JOIN file_attachments a ON a.entity_type='work_record' AND a.entity_id=w.id WHERE w.id=?`).bind(recordId).first();
  if (!record) return jsonResponse({ error: "ไม่พบรายการงาน" }, 404);
  if (!workRecordAllowed(user, await blockedDepartments(env, user), record)) return jsonResponse({ error: DEPARTMENT_DENIED }, 403);
  const { results: updates } = await env.DB.prepare(`SELECT x.*,u.full_name AS created_by_name
    FROM work_record_updates x LEFT JOIN users u ON u.id=x.created_by
    WHERE x.work_record_id=? ORDER BY x.created_at DESC,x.id DESC`).bind(recordId).all();
  return jsonResponse({ record: { ...record, can_manage: canManageWorkRecord(user, record) }, updates });
}

async function handleCreateWorkRecord(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const body = await request.json().catch(() => null);
  if (!body) return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  const area = cleanText(body.area, 40);
  const topicKey = cleanText(body.topic_key, 80);
  const topicLabel = cleanText(body.topic_label, 200);
  const title = cleanText(body.title, 240);
  const status = WORK_RECORD_STATUSES.includes(body.status) ? body.status : "planned";
  const priority = WORK_RECORD_PRIORITIES.includes(body.priority) ? body.priority : "normal";
  const startDate = cleanText(body.start_date, 10);
  const dueDate = cleanText(body.due_date, 10);
  if (!WORK_RECORD_AREAS.has(area)) return jsonResponse({ error: "หมวดงานไม่ถูกต้อง" }, 400);
  if (!(await canAccessDepartment(env, user, area))) return jsonResponse({ error: DEPARTMENT_DENIED }, 403);
  if (!topicKey || !topicLabel || !title) return jsonResponse({ error: "กรุณาระบุหัวข้องานและชื่อรายการ" }, 400);
  if (!validIsoDateOrEmpty(startDate) || !validIsoDateOrEmpty(dueDate) || (startDate && dueDate && startDate > dueDate)) {
    return jsonResponse({ error: "ช่วงวันที่ไม่ถูกต้อง" }, 400);
  }
  const responsibleId = Number(body.responsible_user_id) || user.id;
  const responsible = await env.DB.prepare("SELECT id FROM users WHERE id=? AND status='active' AND role IS NOT NULL").bind(responsibleId).first();
  if (!responsible) return jsonResponse({ error: "ไม่พบผู้รับผิดชอบที่เลือก" }, 400);
  const current = await getCurrentAcademicPeriod(env);
  const progress = status === "completed" ? 100 : Math.max(0, Math.min(100, Number(body.progress_percent) || 0));
  const result = await env.DB.prepare(`INSERT INTO work_records
      (area,topic_key,topic_label,title,description,academic_year_id,academic_term_id,responsible_user_id,
       start_date,due_date,status,priority,progress_percent,notes,created_by,updated_by)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      area,topicKey,topicLabel,title,cleanText(body.description,3000),Number(body.academic_year_id)||current?.academic_year_id||null,
      Number(body.academic_term_id)||current?.academic_term_id||null,responsibleId,startDate,dueDate,status,priority,progress,
      cleanText(body.notes,2000),user.id,user.id).run();
  const recordId = result.meta.last_row_id;
  await env.DB.prepare(`INSERT INTO work_record_updates(work_record_id,new_status,progress_percent,comment,created_by)
    VALUES (?,?,?,?,?)`).bind(recordId,status,progress,"สร้างรายการงาน",user.id).run();
  await writeAuditLog(env,user,"create","work_record",recordId,{ area,topic_key:topicKey,status },request);
  return jsonResponse({ id: recordId }, 201);
}

async function handleUpdateWorkRecord(request, env, recordId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const existing = await env.DB.prepare("SELECT * FROM work_records WHERE id=?").bind(recordId).first();
  if (!existing) return jsonResponse({ error: "ไม่พบรายการงาน" }, 404);
  if (!canManageWorkRecord(user, existing)) return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขรายการนี้" }, 403);
  if (!workRecordAllowed(user, await blockedDepartments(env, user), existing)) return jsonResponse({ error: DEPARTMENT_DENIED }, 403);
  const body = await request.json().catch(() => null);
  if (!body) return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  const title = body.title === undefined ? existing.title : cleanText(body.title,240);
  if (!title) return jsonResponse({ error: "กรุณาระบุชื่อรายการ" }, 400);
  const status = body.status === undefined ? existing.status : body.status;
  const priority = body.priority === undefined ? existing.priority : body.priority;
  if (!WORK_RECORD_STATUSES.includes(status) || !WORK_RECORD_PRIORITIES.includes(priority)) return jsonResponse({ error: "สถานะหรือความสำคัญไม่ถูกต้อง" },400);
  const startDate = body.start_date === undefined ? existing.start_date : cleanText(body.start_date,10);
  const dueDate = body.due_date === undefined ? existing.due_date : cleanText(body.due_date,10);
  if (!validIsoDateOrEmpty(startDate) || !validIsoDateOrEmpty(dueDate) || (startDate && dueDate && startDate > dueDate)) return jsonResponse({ error:"ช่วงวันที่ไม่ถูกต้อง" },400);
  const responsibleId = body.responsible_user_id === undefined ? existing.responsible_user_id : Number(body.responsible_user_id)||user.id;
  const responsible = await env.DB.prepare("SELECT id FROM users WHERE id=? AND status='active' AND role IS NOT NULL").bind(responsibleId).first();
  if (!responsible) return jsonResponse({ error:"ไม่พบผู้รับผิดชอบที่เลือก" },400);
  const progress = status === "completed" ? 100 : Math.max(0,Math.min(100,body.progress_percent===undefined?Number(existing.progress_percent):Number(body.progress_percent)||0));
  await env.DB.prepare(`UPDATE work_records SET title=?,description=?,responsible_user_id=?,start_date=?,due_date=?,status=?,priority=?,
      progress_percent=?,notes=?,updated_by=?,updated_at=datetime('now') WHERE id=?`).bind(
      title,body.description===undefined?existing.description:cleanText(body.description,3000),responsibleId,startDate,dueDate,status,priority,progress,
      body.notes===undefined?existing.notes:cleanText(body.notes,2000),user.id,recordId).run();
  const comment = cleanText(body.comment,1000);
  if (status !== existing.status || progress !== Number(existing.progress_percent) || comment) {
    await env.DB.prepare(`INSERT INTO work_record_updates(work_record_id,previous_status,new_status,progress_percent,comment,created_by)
      VALUES (?,?,?,?,?,?)`).bind(recordId,existing.status,status,progress,comment,user.id).run();
  }
  await writeAuditLog(env,user,"update","work_record",recordId,{ fields:Object.keys(body),status,progress_percent:progress },request);
  return jsonResponse({ ok:true });
}

async function handleInventorySummary(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const totals = await env.DB.prepare(`SELECT COUNT(*) AS item_count,
      SUM(CASE WHEN item_type='material' THEN 1 ELSE 0 END) AS material_count,
      SUM(CASE WHEN item_type='equipment' THEN 1 ELSE 0 END) AS equipment_count,
      COALESCE(SUM(CASE WHEN status IN ('lost','disposed') THEN 0 ELSE current_quantity * unit_price END), 0) AS total_value, -- ไม่นับของสูญหาย/จำหน่ายแล้ว
      SUM(CASE WHEN status='active' AND minimum_quantity > 0 AND current_quantity <= minimum_quantity THEN 1 ELSE 0 END) AS low_stock_count,
      SUM(CASE WHEN status IN ('repair','lost') OR item_condition IN ('damaged','lost') THEN 1 ELSE 0 END) AS attention_count
    FROM inventory_items`).first();
  const overdue = await env.DB.prepare(`SELECT COUNT(*) AS count FROM inventory_transactions b
    WHERE b.transaction_type='borrow' AND b.due_date IS NOT NULL AND b.due_date < date('now','+7 hours')
      AND b.quantity > COALESCE((SELECT SUM(r.quantity) FROM inventory_transactions r
        WHERE r.transaction_type='return' AND r.related_transaction_id=b.id), 0)`).first();
  const inspectionsDue = await env.DB.prepare(`SELECT COUNT(*) AS count FROM inventory_inspections i
    WHERE i.next_inspection_date IS NOT NULL AND i.next_inspection_date <= date('now','+7 hours','+30 day')
      AND i.id = (SELECT i2.id FROM inventory_inspections i2 WHERE i2.item_id=i.item_id ORDER BY i2.inspection_date DESC, i2.id DESC LIMIT 1)`).first();
  return jsonResponse({
    item_count: Number(totals?.item_count || 0),
    material_count: Number(totals?.material_count || 0),
    equipment_count: Number(totals?.equipment_count || 0),
    total_value: Number(totals?.total_value || 0),
    low_stock_count: Number(totals?.low_stock_count || 0),
    attention_count: Number(totals?.attention_count || 0),
    overdue_borrow_count: Number(overdue?.count || 0),
    inspections_due_count: Number(inspectionsDue?.count || 0),
    can_manage: canManageInventory(user),
  });
}

async function handleListInventoryItems(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const params = new URL(request.url).searchParams;
  const q = cleanText(params.get("q"), 100) || "";
  const itemType = INVENTORY_TYPES.includes(params.get("type")) ? params.get("type") : "";
  const status = INVENTORY_STATUSES.includes(params.get("status")) ? params.get("status") : "";
  const department = DEPARTMENTS.includes(params.get("department")) ? params.get("department") : "";
  const lowStock = params.get("low_stock") === "1" ? 1 : 0;
  const { results } = await env.DB.prepare(`SELECT i.*, COALESCE(i.management_area,i.department) AS effective_department,
      (i.current_quantity * i.unit_price) AS total_value,
      (SELECT MAX(inspection_date) FROM inventory_inspections x WHERE x.item_id=i.id) AS last_inspection_date,
      (SELECT next_inspection_date FROM inventory_inspections x WHERE x.item_id=i.id ORDER BY inspection_date DESC, id DESC LIMIT 1) AS next_inspection_date
    FROM inventory_items i
    WHERE (?='' OR i.item_code LIKE '%'||?||'%' OR i.name LIKE '%'||?||'%' OR i.category LIKE '%'||?||'%' OR i.serial_number LIKE '%'||?||'%')
      AND (?='' OR i.item_type=?) AND (?='' OR i.status=?) AND (?='' OR COALESCE(i.management_area,i.department)=?)
      AND (?=0 OR (i.minimum_quantity > 0 AND i.current_quantity <= i.minimum_quantity))
    ORDER BY CASE i.status WHEN 'active' THEN 1 WHEN 'repair' THEN 2 ELSE 3 END, i.name, i.item_code`)
    .bind(q, q, q, q, q, itemType, itemType, status, status, department, department, lowStock).all();
  return jsonResponse({ items: results.map((row) => ({
    ...row, department: row.effective_department,
    current_quantity: Number(row.current_quantity || 0), minimum_quantity: Number(row.minimum_quantity || 0),
    unit_price: Number(row.unit_price || 0), total_value: Number(row.total_value || 0),
  })), can_manage: canManageInventory(user) });
}

async function handleCreateInventoryItem(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!canManageInventory(user)) return jsonResponse({ error: "เฉพาะผู้บริหารหรือเจ้าหน้าที่เท่านั้นที่เพิ่มทะเบียนพัสดุได้" }, 403);
  const body = await request.json().catch(() => null);
  const itemCode = cleanText(body?.item_code, 80);
  const name = cleanText(body?.name, 200);
  if (!body || !itemCode || !name || !INVENTORY_TYPES.includes(body.item_type)) {
    return jsonResponse({ error: "กรุณาระบุรหัส ชื่อ และประเภทพัสดุให้ครบถ้วน" }, 400);
  }
  const department = DEPARTMENTS.includes(body.department) ? body.department : "budget";
  const openingQuantity = Number(body.opening_quantity || 0);
  const minimumQuantity = Number(body.minimum_quantity || 0);
  const unitPrice = Number(body.unit_price || 0);
  if (![openingQuantity, minimumQuantity, unitPrice].every(Number.isFinite) || openingQuantity < 0 || minimumQuantity < 0 || unitPrice < 0) {
    return jsonResponse({ error: "จำนวนและมูลค่าต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป" }, 400);
  }
  for (const field of ["purchase_date", "warranty_expiry"]) {
    if (body[field] && !isIsoDate(body[field])) return jsonResponse({ error: `วันที่ ${field} ไม่ถูกต้อง` }, 400);
  }
  try {
    const result = await env.DB.prepare(`INSERT INTO inventory_items
      (item_code,name,item_type,category,unit,department,management_area,location,custodian,minimum_quantity,unit_price,brand_model,serial_number,
       purchase_date,fiscal_year,budget_source,vendor,warranty_expiry,item_condition,status,notes,created_by)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
        itemCode, name, body.item_type, cleanText(body.category, 120), cleanText(body.unit, 40) || "ชิ้น", storedDepartment(department),
        managementArea(department), cleanText(body.location, 160), cleanText(body.custodian, 160), minimumQuantity, unitPrice,
        cleanText(body.brand_model, 160), cleanText(body.serial_number, 120), body.purchase_date || null,
        cleanText(body.fiscal_year, 20), cleanText(body.budget_source, 160), cleanText(body.vendor, 160), body.warranty_expiry || null,
        INVENTORY_CONDITIONS.includes(body.item_condition) ? body.item_condition : "good",
        INVENTORY_STATUSES.includes(body.status) ? body.status : "active", cleanText(body.notes, 1000), user.id
      ).run();
    const itemId = result.meta.last_row_id;
    if (openingQuantity > 0) {
      await env.DB.prepare(`INSERT INTO inventory_transactions
        (item_id,transaction_type,transaction_date,document_no,quantity,quantity_change,unit_price,to_location,notes,created_by)
        VALUES (?, 'opening', date('now','+7 hours'), ?, ?, ?, ?, ?, ?, ?)`)
        .bind(itemId, `OPENING-${itemCode}`, openingQuantity, openingQuantity, unitPrice, cleanText(body.location, 160), "ยอดยกมาเมื่อสร้างทะเบียน", user.id).run();
    }
    await writeAuditLog(env, user, "create", "inventory_item", itemId, { item_code: itemCode, opening_quantity: openingQuantity }, request);
    return jsonResponse({ id: itemId }, 201);
  } catch (error) {
    if (String(error).includes("UNIQUE")) return jsonResponse({ error: "รหัสพัสดุนี้มีอยู่ในระบบแล้ว" }, 409);
    throw error;
  }
}

async function handleGetInventoryItem(request, env, itemId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const item = await env.DB.prepare("SELECT *, COALESCE(management_area,department) AS effective_department, current_quantity * unit_price AS total_value FROM inventory_items WHERE id=?").bind(itemId).first();
  if (!item) return jsonResponse({ error: "ไม่พบรายการพัสดุ" }, 404);
  const { results: transactions } = await env.DB.prepare(`SELECT t.*, u.full_name AS creator_name, a.id AS attachment_id, a.file_name AS attachment_name,
      COALESCE((SELECT SUM(r.quantity) FROM inventory_transactions r WHERE r.transaction_type='return' AND r.related_transaction_id=t.id),0) AS returned_quantity
    FROM inventory_transactions t LEFT JOIN users u ON u.id=t.created_by
    LEFT JOIN file_attachments a ON a.entity_type='inventory_transaction' AND a.entity_id=t.id
    WHERE t.item_id=? ORDER BY t.transaction_date DESC,t.id DESC`).bind(itemId).all();
  const { results: inspections } = await env.DB.prepare(`SELECT i.*,u.full_name AS creator_name,a.id AS attachment_id,a.file_name AS attachment_name
    FROM inventory_inspections i LEFT JOIN users u ON u.id=i.created_by
    LEFT JOIN file_attachments a ON a.entity_type='inventory_inspection' AND a.entity_id=i.id
    WHERE i.item_id=? ORDER BY i.inspection_date DESC,i.id DESC`).bind(itemId).all();
  return jsonResponse({
    item: { ...item, department: item.effective_department, current_quantity: Number(item.current_quantity || 0), minimum_quantity: Number(item.minimum_quantity || 0), unit_price: Number(item.unit_price || 0), total_value: Number(item.total_value || 0) },
    transactions: transactions.map((row) => ({ ...row, quantity: Number(row.quantity || 0), quantity_change: Number(row.quantity_change || 0), returned_quantity: Number(row.returned_quantity || 0) })),
    inspections: inspections.map((row) => ({ ...row, quantity_found: Number(row.quantity_found || 0) })),
    can_manage: canManageInventory(user),
  });
}

async function handleUpdateInventoryItem(request, env, itemId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!canManageInventory(user)) return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขทะเบียนพัสดุ" }, 403);
  const exists = await env.DB.prepare("SELECT id FROM inventory_items WHERE id=?").bind(itemId).first();
  if (!exists) return jsonResponse({ error: "ไม่พบรายการพัสดุ" }, 404);
  const body = await request.json().catch(() => null);
  if (!body) return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  const textFields = ["name","category","unit","location","custodian","brand_model","serial_number","fiscal_year","budget_source","vendor","notes"];
  const updates = [], values = [];
  for (const field of textFields) if (body[field] !== undefined) { updates.push(`${field}=?`); values.push(cleanText(body[field], field === "notes" ? 1000 : 200)); }
  for (const field of ["minimum_quantity","unit_price"]) if (body[field] !== undefined) {
    const value = Number(body[field]);
    if (!Number.isFinite(value) || value < 0) return jsonResponse({ error: "จำนวนและมูลค่าต้องไม่น้อยกว่า 0" }, 400);
    updates.push(`${field}=?`); values.push(value);
  }
  if (body.department !== undefined) {
    if (!DEPARTMENTS.includes(body.department)) return jsonResponse({ error: "ฝ่ายงานไม่ถูกต้อง" }, 400);
    updates.push("department=?", "management_area=?");
    values.push(storedDepartment(body.department), managementArea(body.department));
  }
  if (body.item_condition !== undefined) { if (!INVENTORY_CONDITIONS.includes(body.item_condition)) return jsonResponse({ error: "สภาพพัสดุไม่ถูกต้อง" }, 400); updates.push("item_condition=?"); values.push(body.item_condition); }
  if (body.status !== undefined) { if (!INVENTORY_STATUSES.includes(body.status)) return jsonResponse({ error: "สถานะพัสดุไม่ถูกต้อง" }, 400); updates.push("status=?"); values.push(body.status); }
  for (const field of ["purchase_date","warranty_expiry"]) if (body[field] !== undefined) {
    if (body[field] && !isIsoDate(body[field])) return jsonResponse({ error: "วันที่ไม่ถูกต้อง" }, 400);
    updates.push(`${field}=?`); values.push(body[field] || null);
  }
  if (!updates.length) return jsonResponse({ error: "ไม่มีข้อมูลที่จะอัปเดต" }, 400);
  updates.push("updated_at=datetime('now')"); values.push(itemId);
  await env.DB.prepare(`UPDATE inventory_items SET ${updates.join(",")} WHERE id=?`).bind(...values).run();
  await writeAuditLog(env, user, "update", "inventory_item", itemId, { fields: Object.keys(body) }, request);
  return jsonResponse({ ok: true });
}

async function handleCreateInventoryTransaction(request, env, itemId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!canManageInventory(user)) return jsonResponse({ error: "ไม่มีสิทธิ์บันทึกการเคลื่อนไหวพัสดุ" }, 403);
  const item = await env.DB.prepare("SELECT * FROM inventory_items WHERE id=?").bind(itemId).first();
  if (!item) return jsonResponse({ error: "ไม่พบรายการพัสดุ" }, 404);
  const body = await request.json().catch(() => null);
  const type = body?.transaction_type;
  const quantity = Number(body?.quantity);
  if (!body || !(type in INVENTORY_TRANSACTION_EFFECT) || type === "opening" || !isIsoDate(body.transaction_date) || !Number.isFinite(quantity) || quantity <= 0) {
    return jsonResponse({ error: "กรุณาระบุประเภทรายการ วันที่ และจำนวนให้ถูกต้อง" }, 400);
  }
  const effect = INVENTORY_TRANSACTION_EFFECT[type];
  const quantityChange = effect * quantity;
  let relatedTransactionId = null;
  if (type === "return") {
    relatedTransactionId = Number(body.related_transaction_id);
    const borrow = await env.DB.prepare(`SELECT b.id,b.quantity,
      COALESCE((SELECT SUM(r.quantity) FROM inventory_transactions r WHERE r.transaction_type='return' AND r.related_transaction_id=b.id),0) AS returned
      FROM inventory_transactions b WHERE b.id=? AND b.item_id=? AND b.transaction_type='borrow'`).bind(relatedTransactionId, itemId).first();
    if (!borrow || Number(borrow.returned || 0) + quantity > Number(borrow.quantity)) return jsonResponse({ error: "รายการยืมหรือจำนวนที่คืนไม่ถูกต้อง" }, 400);
  }
  if (quantityChange < 0 && Number(item.current_quantity) < quantity) return jsonResponse({ error: `ยอดคงเหลือไม่พอ ปัจจุบันมี ${item.current_quantity} ${item.unit}` }, 409);
  const unitPrice = body.unit_price === "" || body.unit_price == null ? null : Number(body.unit_price);
  if (unitPrice !== null && (!Number.isFinite(unitPrice) || unitPrice < 0)) return jsonResponse({ error: "ราคาต่อหน่วยไม่ถูกต้อง" }, 400);
  try {
    const result = await env.DB.prepare(`INSERT INTO inventory_transactions
      (item_id,transaction_type,transaction_date,document_no,quantity,quantity_change,related_transaction_id,unit_price,
       from_location,to_location,recipient,due_date,notes,created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      itemId,type,body.transaction_date,cleanText(body.document_no,100),quantity,quantityChange,relatedTransactionId,unitPrice,
      cleanText(body.from_location,160),cleanText(body.to_location,160),cleanText(body.recipient,160),body.due_date || null,cleanText(body.notes,1000),user.id
    ).run();
    if (type === "transfer" && cleanText(body.to_location,160)) await env.DB.prepare("UPDATE inventory_items SET location=?,updated_at=datetime('now') WHERE id=?").bind(cleanText(body.to_location,160),itemId).run();
    if (type === "repair") await env.DB.prepare("UPDATE inventory_items SET status='repair',updated_at=datetime('now') WHERE id=?").bind(itemId).run();
    if (type === "dispose" && Number(item.current_quantity) === quantity) await env.DB.prepare("UPDATE inventory_items SET status='disposed',updated_at=datetime('now') WHERE id=?").bind(itemId).run();
    await writeAuditLog(env,user,"create","inventory_transaction",result.meta.last_row_id,{item_id:itemId,type,quantity,quantity_change:quantityChange},request);
    return jsonResponse({ id: result.meta.last_row_id },201);
  } catch (error) {
    if (String(error).includes("INSUFFICIENT_INVENTORY")) return jsonResponse({ error: "ยอดพัสดุคงเหลือไม่เพียงพอ" },409);
    throw error;
  }
}

async function handleCreateInventoryInspection(request, env, itemId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  if (!canManageInventory(user)) return jsonResponse({ error: "ไม่มีสิทธิ์บันทึกการตรวจนับ" },403);
  const item = await env.DB.prepare("SELECT * FROM inventory_items WHERE id=?").bind(itemId).first();
  if (!item) return jsonResponse({ error: "ไม่พบรายการพัสดุ" },404);
  const body = await request.json().catch(()=>null);
  const quantityFound = Number(body?.quantity_found);
  if (!body || !isIsoDate(body.inspection_date) || !Number.isFinite(quantityFound) || quantityFound < 0 || !INVENTORY_CONDITIONS.includes(body.item_condition)) {
    return jsonResponse({ error: "กรุณาระบุวันที่ จำนวนที่พบ และสภาพพัสดุให้ถูกต้อง" },400);
  }
  if (body.next_inspection_date && !isIsoDate(body.next_inspection_date)) return jsonResponse({ error: "วันตรวจครั้งถัดไปไม่ถูกต้อง" },400);
  let result = "matched";
  if (["damaged","lost"].includes(body.item_condition)) result = "damaged";
  else if (quantityFound < Number(item.current_quantity)) result = "shortage";
  else if (quantityFound > Number(item.current_quantity)) result = "surplus";
  const inserted = await env.DB.prepare(`INSERT INTO inventory_inspections
    (item_id,inspection_date,quantity_found,item_condition,result,location,inspector,notes,next_inspection_date,created_by)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).bind(itemId,body.inspection_date,quantityFound,body.item_condition,result,
      cleanText(body.location,160) || item.location,cleanText(body.inspector,160) || user.full_name,cleanText(body.notes,1000),body.next_inspection_date || null,user.id).run();
  // ตรวจแล้วสภาพดี/พอใช้ → ปลดสถานะ "ซ่อม" กลับเป็นใช้งาน; ตรวจพบสูญหาย → ตั้งสถานะสูญหาย
  await env.DB.prepare(`UPDATE inventory_items SET item_condition=?,location=COALESCE(?,location),
      status=CASE WHEN ? IN ('good','fair') AND status='repair' THEN 'active' WHEN ?='lost' AND status IN ('active','repair') THEN 'lost' ELSE status END,
      updated_at=datetime('now') WHERE id=?`)
    .bind(body.item_condition,cleanText(body.location,160),body.item_condition,body.item_condition,itemId).run();
  await writeAuditLog(env,user,"create","inventory_inspection",inserted.meta.last_row_id,{item_id:itemId,result,quantity_found:quantityFound},request);
  return jsonResponse({ id: inserted.meta.last_row_id, result },201);
}

// ---------- LINE Messaging API / Webhook ----------
const LINE_API_TIMEOUT_MS = 10000;
// ลิงก์ในข้อความ LINE ใช้โดเมนหลักของโรงเรียนเสมอ (ไม่ใช้ workers.dev หรือโดเมนที่ผู้ใช้บังเอิญเปิด)
const SCHOOL_ORIGIN = "https://system.banpadengschool.ac.th";
export function publicOrigin(env, request) {
  if (env?.PUBLIC_BASE_URL) return String(env.PUBLIC_BASE_URL).replace(/\/$/, "");
  try { const origin = new URL(request.url).origin; if (/^https:\/\/([a-z0-9-]+\.)*banpadengschool\.ac\.th$/i.test(origin)) return origin; } catch {}
  return SCHOOL_ORIGIN;
}

function decodeBase64(value) {
  try {
    return Uint8Array.from(atob(String(value || "")), (character) => character.charCodeAt(0));
  } catch {
    return null;
  }
}

async function verifyLineWebhookSignature(rawBody, signature, channelSecret) {
  const signatureBytes = decodeBase64(signature);
  if (!signatureBytes?.length || !channelSecret) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(channelSecret)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );
  return crypto.subtle.verify("HMAC", key, signatureBytes, new TextEncoder().encode(rawBody));
}

function getLineSourceTarget(source) {
  if (!source || typeof source !== "object") return null;
  if (source.type === "group" && source.groupId) return { targetType: "group", targetId: String(source.groupId) };
  if (source.type === "room" && source.roomId) return { targetType: "room", targetId: String(source.roomId) };
  if (source.type === "user" && source.userId) return { targetType: "user", targetId: String(source.userId) };
  return null;
}

async function fetchLineTargetDisplayName(env, targetType, targetId) {
  if (!env.LINE_CHANNEL_ACCESS_TOKEN || targetType === "room") return null;
  const path = targetType === "group"
    ? `/v2/bot/group/${encodeURIComponent(targetId)}/summary`
    : `/v2/bot/profile/${encodeURIComponent(targetId)}`;
  try {
    const response = await fetch(`https://api.line.me${path}`, {
      headers: { Authorization: `Bearer ${env.LINE_CHANNEL_ACCESS_TOKEN}` },
      signal: AbortSignal.timeout(LINE_API_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return cleanText(targetType === "group" ? data.groupName : data.displayName, 160);
  } catch {
    return null;
  }
}

// เหตุการณ์ที่ต้องบันทึกปลายทางเสมอ (เข้ากลุ่ม/แอดเพื่อน ฯลฯ) — ข้อความทั่วไปในกลุ่มบันทึกไม่เกินชั่วโมงละครั้ง
const LINE_TARGET_EVENTS = new Set(["join", "leave", "follow", "unfollow", "memberJoined", "memberLeft"]);
async function processLineWebhookEvents(env, events) {
  if (!Array.isArray(events) || events.length === 0) return;
  await ensureLineSchema(env);
  for (const event of events.slice(0, 100)) {
    const source = getLineSourceTarget(event?.source);
    const eventType = cleanText(event?.type, 50) || "unknown";
    const webhookEventId = cleanText(event?.webhookEventId, 160);
    // LINE อาจส่งเหตุการณ์เดิมซ้ำ (redelivery): ประมวลผลเหตุการณ์จากแชต 1:1 ครั้งเดียว
    // ข้อความในกลุ่มไม่ต้องบันทึก event (ไม่มีผลกับการเชื่อมบัญชี) เพื่อลดการเขียนฐานข้อมูล
    const personal = source?.targetType === "user";
    if (webhookEventId && (personal || LINE_TARGET_EVENTS.has(eventType))) {
      const inserted = await env.DB.prepare(`INSERT OR IGNORE INTO line_webhook_events
        (webhook_event_id,target_id,source_type,event_type) VALUES (?,?,?,?)`)
        .bind(webhookEventId, source?.targetId || null, source?.targetType || null, eventType).run();
      if (!inserted.meta.changes) continue;
    } else if (event?.deliveryContext?.isRedelivery) continue;
    if (personal) {
      try {
        await handleLinePersonalEvent(env, event);
      } catch (error) {
        console.error("LINE personal link failed", String(error?.message || error).slice(0, 300));
      }
    }
    if (!source) continue;
    const existing = await env.DB.prepare(`SELECT id,display_name,last_seen_at<datetime('now','-1 hour') AS stale FROM line_targets WHERE target_id=?`)
      .bind(source.targetId).first();
    if (existing && !Number(existing.stale) && !LINE_TARGET_EVENTS.has(eventType)) continue;
    await env.DB.prepare(`INSERT INTO line_targets
      (target_type,target_id,source_user_id,last_event_type)
      VALUES (?,?,?,?)
      ON CONFLICT(target_id) DO UPDATE SET
        target_type=excluded.target_type,
        source_user_id=COALESCE(excluded.source_user_id,line_targets.source_user_id),
        last_event_type=excluded.last_event_type,
        last_seen_at=datetime('now'),
        updated_at=datetime('now')`)
      .bind(source.targetType, source.targetId, cleanText(event?.source?.userId, 160), eventType).run();
    if (!existing?.display_name) {
      const displayName = await fetchLineTargetDisplayName(env, source.targetType, source.targetId);
      if (displayName) {
        await env.DB.prepare("UPDATE line_targets SET display_name=?,updated_at=datetime('now') WHERE target_id=?")
          .bind(displayName, source.targetId).run();
      }
    }
  }
}

async function handleLineWebhook(request, env, context) {
  if (!env.LINE_CHANNEL_SECRET) return jsonResponse({ error: "ยังไม่ได้ตั้งค่า LINE_CHANNEL_SECRET" }, 503);
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 1024 * 1024) return jsonResponse({ error: "ข้อมูล Webhook มีขนาดใหญ่เกินกำหนด" }, 413);
  const rawBody = await request.text();
  const signature = request.headers.get("x-line-signature") || "";
  if (!(await verifyLineWebhookSignature(rawBody, signature, env.LINE_CHANNEL_SECRET))) {
    return jsonResponse({ error: "ลายเซ็น Webhook ไม่ถูกต้อง" }, 401);
  }
  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูล Webhook ไม่ถูกต้อง" }, 400);
  }
  const events = Array.isArray(payload?.events) ? payload.events : [];
  if (events.length && context?.waitUntil) {
    context.waitUntil(processLineWebhookEvents(env, events).catch((error) => {
      console.error("LINE webhook processing failed", String(error?.message || error).slice(0, 300));
    }));
  } else if (events.length) {
    await processLineWebhookEvents(env, events);
  }
  return jsonResponse({ ok: true });
}

function maskLineTargetId(targetId) {
  const value = String(targetId || "");
  if (value.length <= 10) return value;
  return `${value.slice(0, 5)}••••${value.slice(-5)}`;
}

async function getSelectedLineTarget(env) {
  await ensureLineSchema(env);
  const selected = await env.DB.prepare(`SELECT id,target_type,target_id,display_name
    FROM line_targets WHERE is_default=1 AND status='active' ORDER BY selected_at DESC,id DESC LIMIT 1`).first();
  if (selected) return selected;
  const legacyTarget = cleanText(env.LINE_TARGET_ID, 255);
  const inferredType = legacyTarget?.startsWith("C") ? "group" : legacyTarget?.startsWith("R") ? "room" : "user";
  return legacyTarget ? { id: null, target_type: inferredType, target_id: legacyTarget, display_name: "ปลายทางจาก Environment" } : null;
}

async function fetchLineApiJson(env, path) {
  if (!env.LINE_CHANNEL_ACCESS_TOKEN) return null;
  const response = await fetch(`https://api.line.me${path}`, {
    headers: { Authorization: `Bearer ${env.LINE_CHANNEL_ACCESS_TOKEN}` },
    signal: AbortSignal.timeout(LINE_API_TIMEOUT_MS),
  }).catch(() => null);
  if (!response?.ok) return null;
  return response.json().catch(() => null);
}

async function getLineDeliveryMetrics(env, target) {
  if (!target) return { recipient_count: null, monthly_usage: null, monthly_limit:null, remaining:null };
  let recipientCount = target.target_type === "user" ? 1 : null;
  if (target.target_type === "group" || target.target_type === "room") {
    const scope = target.target_type === "group" ? "group" : "room";
    const memberData = await fetchLineApiJson(env, `/v2/bot/${scope}/${encodeURIComponent(target.target_id)}/members/count`);
    if (Number.isFinite(Number(memberData?.count))) recipientCount = Number(memberData.count);
  }
  const [usageData,quotaData] = await Promise.all([
    fetchLineApiJson(env, "/v2/bot/message/quota/consumption"),
    fetchLineApiJson(env, "/v2/bot/message/quota"),
  ]);
  const monthlyUsage = Number.isFinite(Number(usageData?.totalUsage)) ? Number(usageData.totalUsage) : null;
  const monthlyLimit = quotaData?.type === "limited" && Number.isFinite(Number(quotaData?.value)) ? Number(quotaData.value) : null;
  return {
    recipient_count: recipientCount,
    monthly_usage: monthlyUsage,
    monthly_limit: monthlyLimit,
    remaining: monthlyLimit !== null && monthlyUsage !== null ? Math.max(0,monthlyLimit-monthlyUsage) : null,
  };
}

async function pushLineMessages(env, targetId, messages) {
  if (!env.LINE_CHANNEL_ACCESS_TOKEN) throw new Error("ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN");
  if (!targetId) throw new Error("ยังไม่ได้เลือกกลุ่มรับการแจ้งเตือน");
  const response = await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.LINE_CHANNEL_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ to: String(targetId), messages }),
    signal: AbortSignal.timeout(LINE_API_TIMEOUT_MS),
  }).catch((error) => { throw new Error(error?.name === "TimeoutError" ? "LINE ไม่ตอบภายใน 10 วินาที" : String(error?.message || error)); });
  if (!response.ok) throw new Error(`LINE API ${response.status}: ${(await response.text()).slice(0, 300)}`);
}

async function handleLineStatus(request, env) {
  const user = await getCurrentUser(request, env);
  if (user?.role !== "superadmin") return jsonResponse({ error: "เฉพาะผู้ดูแลระบบเท่านั้นที่ตั้งค่า LINE ได้" }, 403);
  await ensureLineSchema(env);
  const { results } = await env.DB.prepare(`SELECT id,target_type,display_name,status,is_default,
      first_seen_at,last_seen_at,last_event_type,target_id
    FROM line_targets ORDER BY is_default DESC,last_seen_at DESC,id DESC`).all();
  const selectedTarget = await getSelectedLineTarget(env);
  await ensureLineFeedSchema(env);
  const feedRun = await env.DB.prepare("SELECT * FROM line_feed_runs WHERE id=1").first();
  const feedTotals = await env.DB.prepare(`SELECT COUNT(*) items,SUM(status='failed') failed FROM line_feed_sent WHERE status IN ('sent','failed') AND created_at>=datetime('now','-30 days')`).first();
  return jsonResponse({
    feed: { last_run: feedRun || null, items_30d: Number(feedTotals?.items || 0), failed_30d: Number(feedTotals?.failed || 0) },
    webhook_url: `${new URL(request.url).origin}/api/line/webhook`,
    credentials: {
      channel_secret: !!env.LINE_CHANNEL_SECRET,
      access_token: !!env.LINE_CHANNEL_ACCESS_TOKEN,
    },
    configured: !!(env.LINE_CHANNEL_SECRET && env.LINE_CHANNEL_ACCESS_TOKEN && selectedTarget),
    legacy_target: !!env.LINE_TARGET_ID,
    targets: results.map((target) => ({
      id: target.id,
      target_type: target.target_type,
      display_name: target.display_name,
      masked_id: maskLineTargetId(target.target_id),
      status: target.status,
      is_default: !!target.is_default,
      first_seen_at: target.first_seen_at,
      last_seen_at: target.last_seen_at,
      last_event_type: target.last_event_type,
    })),
  });
}

async function handleUpdateLineTarget(request, env, targetId) {
  const user = await getCurrentUser(request, env);
  if (user?.role !== "superadmin") return jsonResponse({ error: "เฉพาะผู้ดูแลระบบเท่านั้นที่ตั้งค่า LINE ได้" }, 403);
  const body = await request.json().catch(() => null);
  const action = body?.action;
  await ensureLineSchema(env);
  const target = await env.DB.prepare("SELECT id FROM line_targets WHERE id=?").bind(targetId).first();
  if (!target) return jsonResponse({ error: "ไม่พบปลายทาง LINE ที่เลือก" }, 404);
  if (action === "select") {
    await env.DB.batch([
      env.DB.prepare("UPDATE line_targets SET is_default=0,status=CASE WHEN status='active' THEN 'detected' ELSE status END,updated_at=datetime('now') WHERE is_default=1"),
      env.DB.prepare("UPDATE line_targets SET is_default=1,status='active',selected_by=?,selected_at=datetime('now'),updated_at=datetime('now') WHERE id=?").bind(user.id, targetId),
    ]);
  } else if (action === "disable") {
    await env.DB.prepare("UPDATE line_targets SET status='disabled',is_default=0,updated_at=datetime('now') WHERE id=?").bind(targetId).run();
  } else if (action === "enable") {
    await env.DB.prepare("UPDATE line_targets SET status='detected',updated_at=datetime('now') WHERE id=?").bind(targetId).run();
  } else if (action === "rename") {
    const displayName = cleanText(body?.display_name, 160);
    if (!displayName) return jsonResponse({ error: "กรุณาระบุชื่อปลายทาง" }, 400);
    await env.DB.prepare("UPDATE line_targets SET display_name=?,updated_at=datetime('now') WHERE id=?").bind(displayName, targetId).run();
  } else {
    return jsonResponse({ error: "คำสั่งไม่ถูกต้อง" }, 400);
  }
  await writeAuditLog(env, user, "update", "line_target", targetId, { action }, request);
  return jsonResponse({ ok: true });
}

async function handleLineTest(request, env) {
  const user = await getCurrentUser(request, env);
  if (user?.role !== "superadmin") return jsonResponse({ error: "เฉพาะผู้ดูแลระบบเท่านั้นที่ส่งข้อความทดสอบได้" }, 403);
  const target = await getSelectedLineTarget(env);
  if (!target) return jsonResponse({ error: "ยังไม่พบหรือยังไม่ได้เลือกกลุ่ม LINE ปลายทาง" }, 409);
  try {
    await pushLineMessages(env, target.target_id, [{
      type: "text",
      text: "ทดสอบสำเร็จ ✅\nระบบจัดการข้อมูลโรงเรียนบ้านป่าเด็งเชื่อมต่อ LINE พร้อมใช้งานแล้ว",
    }]);
    await writeAuditLog(env, user, "test", "line_notification", target.id, { target_type: target.target_type }, request);
    return jsonResponse({ ok: true });
  } catch (error) {
    return jsonResponse({ error: cleanText(error?.message || error, 500) || "ส่งข้อความทดสอบไม่สำเร็จ" }, 502);
  }
}

// ---------- อาคาร สถานที่ และระบบแจ้งซ่อม ----------
const FACILITY_TYPES = ["building", "classroom", "office", "restroom", "utility", "grounds", "other"];
const FACILITY_STATUSES = ["active", "maintenance", "closed"];
const MAINTENANCE_CATEGORIES = ["electrical", "plumbing", "building", "equipment", "it", "sanitation", "grounds", "other"];
const MAINTENANCE_PRIORITIES = ["low", "normal", "high", "urgent"];
const MAINTENANCE_STATUSES = ["reported", "assigned", "in_progress", "waiting_parts", "completed", "verified", "cancelled"];
// ขั้นตอน: แจ้ง → หัวหน้าฝ่ายมอบหมาย → ผู้รับมอบหมายแนบภาพหลังซ่อม + กดซ่อมเสร็จ → หัวหน้าฝ่ายตรวจรับ (หรือส่งกลับให้ซ่อมใหม่)
// in_progress / waiting_parts เป็นสถานะเดิม เก็บไว้ให้ใบเก่าไปต่อได้เท่านั้น
const MAINTENANCE_TRANSITIONS = {
  reported: ["assigned", "cancelled"],
  assigned: ["reported", "completed", "cancelled"],
  in_progress: ["assigned", "completed", "cancelled"],
  waiting_parts: ["assigned", "completed", "cancelled"],
  completed: ["assigned", "verified"],
  verified: [],
  cancelled: ["reported"],
};

function canManageMaintenance(user) {
  return isAdmin(user) || user?.role === "staff" || user?.maintenance_head === true;
}

// หัวหน้าฝ่ายบริหารทั่วไป (department_staff ฝ่าย general ที่ is_head=1 และผูกบัญชีกับทะเบียนบุคลากร)
// รับแจ้งซ่อมแทนกลุ่ม LINE โรงเรียน และมีสิทธิ์จัดการงานซ่อมเหมือนเจ้าหน้าที่
async function generalHeadUserIds(env) {
  try {
    await ensureDepartmentStaff(env);
    const { results } = await env.DB.prepare(`SELECT DISTINCT a.user_id FROM department_staff d
      JOIN personnel_records p ON p.id=d.personnel_id AND p.status='active'
      JOIN personnel_accounts a ON a.personnel_id=p.id JOIN users u ON u.id=a.user_id AND u.status='active'
      WHERE d.department='general' AND d.is_head=1`).all();
    return results.map((row) => Number(row.user_id));
  } catch { return []; }
}
async function markMaintenanceHead(env, user) {
  if (user?.role && user.maintenance_head === undefined) user.maintenance_head = (await generalHeadUserIds(env)).includes(Number(user.id));
  return user;
}

function maintenanceVisibilitySql(user, alias = "m") {
  return canManageMaintenance(user) ? { sql: "1=1", binds: [] }
    : { sql: `(${alias}.reported_by=? OR ${alias}.assigned_to=?)`, binds: [user.id, user.id] };
}

async function getMaintenanceRequest(env, requestId) {
  return env.DB.prepare(`SELECT m.*, f.facility_code, f.name AS facility_name, f.facility_type,
      f.building_name, f.floor, f.location_detail, i.item_code, i.name AS inventory_name,
      reporter.full_name AS reporter_name, assignee.full_name AS assignee_name,
      verifier.full_name AS verifier_name,
      before_file.id AS before_attachment_id, before_file.file_name AS before_attachment_name,
      after_file.id AS after_attachment_id, after_file.file_name AS after_attachment_name
    FROM maintenance_requests m
    LEFT JOIN facilities f ON f.id=m.facility_id
    LEFT JOIN inventory_items i ON i.id=m.inventory_item_id
    LEFT JOIN users reporter ON reporter.id=m.reported_by
    LEFT JOIN users assignee ON assignee.id=m.assigned_to
    LEFT JOIN users verifier ON verifier.id=m.verified_by
    LEFT JOIN file_attachments before_file ON before_file.entity_type='maintenance_before' AND before_file.entity_id=m.id
    LEFT JOIN file_attachments after_file ON after_file.entity_type='maintenance_after' AND after_file.entity_id=m.id
    WHERE m.id=?`).bind(requestId).first();
}

async function nextMaintenanceNumber(env) {
  const yearBe = new Date(Date.now() + 7 * 3600 * 1000).getUTCFullYear() + 543; // เวลาไทย
  const row = await env.DB.prepare(`INSERT INTO maintenance_counters (buddhist_year,last_number) VALUES (?,1)
    ON CONFLICT(buddhist_year) DO UPDATE SET last_number=last_number+1 RETURNING last_number`)
    .bind(yearBe).first();
  return `MR-${yearBe}-${String(Number(row?.last_number || 1)).padStart(4, "0")}`;
}

async function handleListFacilities(request, env) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  const params = new URL(request.url).searchParams;
  const q = cleanText(params.get("q"), 100) || "";
  const type = FACILITY_TYPES.includes(params.get("type")) ? params.get("type") : "";
  const status = FACILITY_STATUSES.includes(params.get("status")) ? params.get("status") : "";
  const { results } = await env.DB.prepare(`SELECT f.*,
      COUNT(m.id) AS request_count,
      SUM(CASE WHEN m.status NOT IN ('verified','cancelled') THEN 1 ELSE 0 END) AS open_request_count
    FROM facilities f LEFT JOIN maintenance_requests m ON m.facility_id=f.id
    WHERE (?='' OR f.facility_code LIKE '%'||?||'%' OR f.name LIKE '%'||?||'%' OR f.building_name LIKE '%'||?||'%')
      AND (?='' OR f.facility_type=?) AND (?='' OR f.status=?)
    GROUP BY f.id ORDER BY CASE f.status WHEN 'active' THEN 1 WHEN 'maintenance' THEN 2 ELSE 3 END, f.name`)
    .bind(q,q,q,q,type,type,status,status).all();
  return jsonResponse({ facilities: results.map((row) => ({
    ...row, request_count: Number(row.request_count || 0), open_request_count: Number(row.open_request_count || 0),
  })), can_manage: canManageMaintenance(user) });
}

async function handleCreateFacility(request, env) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!canManageMaintenance(user)) return jsonResponse({ error: "เฉพาะผู้บริหารหรือเจ้าหน้าที่เท่านั้นที่เพิ่มสถานที่ได้" }, 403);
  const body = await request.json().catch(() => null);
  const code = cleanText(body?.facility_code, 60);
  const name = cleanText(body?.name, 200);
  if (!body || !code || !name || !FACILITY_TYPES.includes(body.facility_type)) {
    return jsonResponse({ error: "กรุณาระบุรหัส ชื่อ และประเภทสถานที่ให้ครบถ้วน" }, 400);
  }
  try {
    const result = await env.DB.prepare(`INSERT INTO facilities
      (facility_code,name,facility_type,building_name,floor,location_detail,responsible_person,status,notes,created_by)
      VALUES (?,?,?,?,?,?,?,?,?,?)`).bind(code,name,body.facility_type,cleanText(body.building_name,160),cleanText(body.floor,40),
        cleanText(body.location_detail,300),cleanText(body.responsible_person,160),
        FACILITY_STATUSES.includes(body.status) ? body.status : "active",cleanText(body.notes,1000),user.id).run();
    await writeAuditLog(env,user,"create","facility",result.meta.last_row_id,{ facility_code: code },request);
    return jsonResponse({ id: result.meta.last_row_id }, 201);
  } catch (error) {
    if (String(error).includes("UNIQUE")) return jsonResponse({ error: "รหัสสถานที่นี้มีอยู่แล้ว" }, 409);
    throw error;
  }
}

async function handleUpdateFacility(request, env, facilityId) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (!canManageMaintenance(user)) return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขสถานที่" }, 403);
  const existing = await env.DB.prepare("SELECT id FROM facilities WHERE id=?").bind(facilityId).first();
  if (!existing) return jsonResponse({ error: "ไม่พบสถานที่" }, 404);
  const body = await request.json().catch(() => null);
  if (!body) return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  const fields = {
    facility_code: [60, null], name: [200, null], building_name: [160, null], floor: [40, null],
    location_detail: [300, null], responsible_person: [160, null], notes: [1000, null],
  };
  const updates = [], values = [];
  for (const [field, [max]] of Object.entries(fields)) if (body[field] !== undefined) {
    const value = cleanText(body[field], max);
    if (["facility_code", "name"].includes(field) && !value) return jsonResponse({ error: "รหัสและชื่อสถานที่ห้ามว่าง" },400);
    updates.push(`${field}=?`); values.push(value);
  }
  if (body.facility_type !== undefined) {
    if (!FACILITY_TYPES.includes(body.facility_type)) return jsonResponse({ error: "ประเภทสถานที่ไม่ถูกต้อง" },400);
    updates.push("facility_type=?"); values.push(body.facility_type);
  }
  if (body.status !== undefined) {
    if (!FACILITY_STATUSES.includes(body.status)) return jsonResponse({ error: "สถานะสถานที่ไม่ถูกต้อง" },400);
    updates.push("status=?"); values.push(body.status);
  }
  if (!updates.length) return jsonResponse({ error: "ไม่มีข้อมูลที่จะอัปเดต" },400);
  updates.push("updated_at=datetime('now')"); values.push(facilityId);
  try {
    await env.DB.prepare(`UPDATE facilities SET ${updates.join(",")} WHERE id=?`).bind(...values).run();
  } catch (error) {
    if (String(error).includes("UNIQUE")) return jsonResponse({ error: "รหัสสถานที่นี้มีอยู่แล้ว" },409);
    throw error;
  }
  await writeAuditLog(env,user,"update","facility",facilityId,{ fields: Object.keys(body) },request);
  return jsonResponse({ ok: true });
}

async function handleMaintenanceSummary(request, env) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  const visibility = maintenanceVisibilitySql(user);
  const row = await env.DB.prepare(`SELECT COUNT(*) AS total_count,
      SUM(CASE WHEN status NOT IN ('verified','cancelled') THEN 1 ELSE 0 END) AS open_count,
      SUM(CASE WHEN status='in_progress' THEN 1 ELSE 0 END) AS in_progress_count,
      SUM(CASE WHEN status='waiting_parts' THEN 1 ELSE 0 END) AS waiting_parts_count,
      SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) AS awaiting_verification_count,
      SUM(CASE WHEN status NOT IN ('verified','cancelled') AND due_date IS NOT NULL AND due_date < date('now','+7 hours') THEN 1 ELSE 0 END) AS overdue_count,
      SUM(CASE WHEN priority='urgent' AND status NOT IN ('verified','cancelled') THEN 1 ELSE 0 END) AS urgent_count,
      COALESCE(SUM(CASE WHEN strftime('%Y-%m',completed_at)=strftime('%Y-%m','now') THEN actual_cost ELSE 0 END),0) AS month_cost
    FROM maintenance_requests m WHERE ${visibility.sql}`).bind(...visibility.binds).first();
  const heads = await generalHeadUserIds(env);
  const lineTarget = env.LINE_CHANNEL_ACCESS_TOKEN ? (heads.length ? { target_type:"user" } : await getSelectedLineTarget(env)) : null;
  const lineMetrics = lineTarget ? await getLineDeliveryMetrics(env,lineTarget) : { recipient_count:null,monthly_usage:null,monthly_limit:null,remaining:null };
  if (heads.length) lineMetrics.recipient_count = heads.length;
  return jsonResponse({
    total_count:Number(row?.total_count||0), open_count:Number(row?.open_count||0), in_progress_count:Number(row?.in_progress_count||0),
    waiting_parts_count:Number(row?.waiting_parts_count||0), awaiting_verification_count:Number(row?.awaiting_verification_count||0),
    overdue_count:Number(row?.overdue_count||0), urgent_count:Number(row?.urgent_count||0), month_cost:Number(row?.month_cost||0),
    user_id:user.id, can_manage:canManageMaintenance(user), line_configured:!!(env.LINE_CHANNEL_ACCESS_TOKEN && lineTarget), line_to_head:heads.length>0,
    line_recipient_count:lineMetrics.recipient_count, line_monthly_usage:lineMetrics.monthly_usage,
    line_monthly_limit:lineMetrics.monthly_limit, line_remaining:lineMetrics.remaining,
  });
}

async function handleListMaintenanceRequests(request, env) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  const params = new URL(request.url).searchParams;
  const q = cleanText(params.get("q"),100) || "";
  const status = MAINTENANCE_STATUSES.includes(params.get("status")) ? params.get("status") : "";
  const priority = MAINTENANCE_PRIORITIES.includes(params.get("priority")) ? params.get("priority") : "";
  const category = MAINTENANCE_CATEGORIES.includes(params.get("category")) ? params.get("category") : "";
  const facilityId = Number(params.get("facility_id") || 0);
  const visibility = maintenanceVisibilitySql(user);
  const { results } = await env.DB.prepare(`SELECT m.*,f.facility_code,f.name AS facility_name,f.building_name,f.floor,
      i.item_code,i.name AS inventory_name,reporter.full_name AS reporter_name,assignee.full_name AS assignee_name,
      before_file.id AS before_attachment_id,after_file.id AS after_attachment_id,
      (SELECT delivery_status FROM maintenance_notifications n WHERE n.request_id=m.id ORDER BY n.id DESC LIMIT 1) AS notification_status
    FROM maintenance_requests m
    LEFT JOIN facilities f ON f.id=m.facility_id LEFT JOIN inventory_items i ON i.id=m.inventory_item_id
    LEFT JOIN users reporter ON reporter.id=m.reported_by LEFT JOIN users assignee ON assignee.id=m.assigned_to
    LEFT JOIN file_attachments before_file ON before_file.entity_type='maintenance_before' AND before_file.entity_id=m.id
    LEFT JOIN file_attachments after_file ON after_file.entity_type='maintenance_after' AND after_file.entity_id=m.id
    WHERE ${visibility.sql}
      AND (?='' OR m.request_no LIKE '%'||?||'%' OR m.title LIKE '%'||?||'%' OR m.description LIKE '%'||?||'%' OR f.name LIKE '%'||?||'%' OR m.custom_location LIKE '%'||?||'%')
      AND (?='' OR m.status=?) AND (?='' OR m.priority=?) AND (?='' OR m.category=?) AND (?=0 OR m.facility_id=?)
    ORDER BY CASE m.priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 WHEN 'normal' THEN 3 ELSE 4 END,
      CASE WHEN m.status IN ('verified','cancelled') THEN 2 ELSE 1 END,m.created_at DESC`)
    .bind(...visibility.binds,q,q,q,q,q,q,status,status,priority,priority,category,category,facilityId,facilityId).all();
  return jsonResponse({ requests: results.map((row)=>({
    ...row,estimated_cost:Number(row.estimated_cost||0),actual_cost:Number(row.actual_cost||0),
    before_url:row.before_attachment_id ? `/api/attachments/${row.before_attachment_id}` : null,
    after_url:row.after_attachment_id ? `/api/attachments/${row.after_attachment_id}` : null,
  })), can_manage:canManageMaintenance(user), current_user_id:user.id });
}

async function handleGetMaintenanceRequest(request, env, requestId) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  const item = await getMaintenanceRequest(env,requestId);
  if (!item) return jsonResponse({ error: "ไม่พบใบแจ้งซ่อม" },404);
  if (!canManageMaintenance(user) && item.reported_by !== user.id && item.assigned_to !== user.id) return jsonResponse({ error: "ไม่มีสิทธิ์ดูใบแจ้งซ่อมนี้" },403);
  const { results: updates } = await env.DB.prepare(`SELECT x.*,u.full_name AS creator_name,a.id AS attachment_id,a.file_name AS attachment_name
    FROM maintenance_updates x LEFT JOIN users u ON u.id=x.created_by
    LEFT JOIN file_attachments a ON a.entity_type='maintenance_update' AND a.entity_id=x.id
    WHERE x.request_id=? ORDER BY x.created_at,x.id`).bind(requestId).all();
  const { results: notifications } = await env.DB.prepare(`SELECT * FROM maintenance_notifications WHERE request_id=? ORDER BY id DESC LIMIT 20`).bind(requestId).all();
  return jsonResponse({
    request:{...item,estimated_cost:Number(item.estimated_cost||0),actual_cost:Number(item.actual_cost||0),
      before_url:item.before_attachment_id?`/api/attachments/${item.before_attachment_id}`:null,
      after_url:item.after_attachment_id?`/api/attachments/${item.after_attachment_id}`:null},
    updates:updates.map((row)=>({...row,cost_amount:Number(row.cost_amount||0)})), notifications,
    permissions:{ can_manage:canManageMaintenance(user), can_operate:canManageMaintenance(user)||item.assigned_to===user.id,
      can_verify:canManageMaintenance(user), can_upload:item.reported_by===user.id||item.assigned_to===user.id||canManageMaintenance(user) },
  });
}

async function handleCreateMaintenanceRequest(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  const body = await request.json().catch(()=>null);
  const title = cleanText(body?.title,200), description = cleanText(body?.description,2000);
  if (!body || !title || !description || !MAINTENANCE_CATEGORIES.includes(body.category)) return jsonResponse({ error: "กรุณาระบุเรื่อง รายละเอียด และหมวดงานซ่อมให้ครบถ้วน" },400);
  const facilityId = Number(body.facility_id||0) || null;
  const inventoryItemId = Number(body.inventory_item_id||0) || null;
  const customLocation = cleanText(body.custom_location, 300);
  if (!facilityId && !inventoryItemId && !customLocation) return jsonResponse({ error: "กรุณาเลือกสถานที่หรือระบุจุดที่เสียหาย" },400);
  if (facilityId && !(await env.DB.prepare("SELECT id FROM facilities WHERE id=? AND status<>'closed'").bind(facilityId).first())) return jsonResponse({ error: "ไม่พบสถานที่หรือสถานที่ปิดใช้งานแล้ว" },400);
  if (inventoryItemId && !(await env.DB.prepare("SELECT id FROM inventory_items WHERE id=?").bind(inventoryItemId).first())) return jsonResponse({ error: "ไม่พบครุภัณฑ์ที่เลือก" },400);
  const requestNo = await nextMaintenanceNumber(env);
  const result = await env.DB.prepare(`INSERT INTO maintenance_requests
    (request_no,facility_id,inventory_item_id,custom_location,title,description,category,priority,reported_by)
    VALUES (?,?,?,?,?,?,?,?,?)`).bind(requestNo,facilityId,inventoryItemId,customLocation,title,description,body.category,
      MAINTENANCE_PRIORITIES.includes(body.priority)?body.priority:"normal",user.id).run();
  const requestId = result.meta.last_row_id;
  await env.DB.prepare(`INSERT INTO maintenance_updates(request_id,previous_status,new_status,comment,created_by)
    VALUES (?,NULL,'reported',?,?)`).bind(requestId,"สร้างใบแจ้งซ่อม",user.id).run();
  await writeAuditLog(env,user,"create","maintenance_request",requestId,{ request_no:requestNo,facility_id:facilityId,inventory_item_id:inventoryItemId,custom_location:customLocation },request);
  if (!body.defer_notification) await sendMaintenanceLineNotification(request,env,requestId,"reported",{ actorId:user.id }).catch(()=>{});
  return jsonResponse({ id:requestId,request_no:requestNo },201);
}

async function handleUpdateMaintenanceRequest(request, env, requestId) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  const item = await getMaintenanceRequest(env,requestId);
  if (!item) return jsonResponse({ error: "ไม่พบใบแจ้งซ่อม" },404);
  const body = await request.json().catch(()=>null);
  if (!body) return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" },400);
  const manager = canManageMaintenance(user), assigned = item.assigned_to===user.id, reporter = item.reported_by===user.id;
  const nextStatus = body.status === undefined ? item.status : body.status;
  if (!MAINTENANCE_STATUSES.includes(nextStatus)) return jsonResponse({ error: "สถานะไม่ถูกต้อง" },400);
  const statusChanged = nextStatus !== item.status;
  if (statusChanged && !MAINTENANCE_TRANSITIONS[item.status]?.includes(nextStatus)) return jsonResponse({ error: `ไม่สามารถเปลี่ยนจาก ${item.status} เป็น ${nextStatus} ได้` },409);
  if (statusChanged) {
    if (["assigned","cancelled","reported"].includes(nextStatus) && !manager) return jsonResponse({ error: "เฉพาะผู้บริหารหรือเจ้าหน้าที่เท่านั้นที่เปลี่ยนสถานะนี้ได้" },403);
    if (["in_progress","waiting_parts","completed"].includes(nextStatus) && !manager && !assigned) return jsonResponse({ error: "เฉพาะผู้รับผิดชอบหรือเจ้าหน้าที่เท่านั้นที่อัปเดตงานซ่อมได้" },403);
    if (nextStatus === "verified" && !manager) return jsonResponse({ error: "เฉพาะหัวหน้าฝ่ายหรือเจ้าหน้าที่เท่านั้นที่ตรวจรับงานซ่อมได้" },403);
    if (nextStatus === "completed" && !(await env.DB.prepare("SELECT 1 FROM file_attachments WHERE entity_type='maintenance_after' AND entity_id=?").bind(requestId).first()))
      return jsonResponse({ error: "กรุณาแนบภาพหลังซ่อมก่อนกดซ่อมเสร็จ", code: "after_photo_required" },400);
  }
  if (!statusChanged && !manager && !assigned) return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขใบแจ้งซ่อมนี้" },403);
  let assignedTo = item.assigned_to;
  if (body.assigned_to !== undefined) {
    if (!manager) return jsonResponse({ error: "เฉพาะผู้บริหารหรือเจ้าหน้าที่เท่านั้นที่มอบหมายงานได้" },403);
    assignedTo = Number(body.assigned_to||0)||null;
    if (assignedTo && !(await env.DB.prepare("SELECT id FROM users WHERE id=? AND status='active' AND role IS NOT NULL").bind(assignedTo).first())) return jsonResponse({ error: "ไม่พบผู้รับผิดชอบที่เลือก" },400);
  }
  const estimatedCost = body.estimated_cost===undefined ? Number(item.estimated_cost||0) : Number(body.estimated_cost);
  const actualCost = body.actual_cost===undefined ? Number(item.actual_cost||0) : Number(body.actual_cost);
  if (![estimatedCost,actualCost].every(Number.isFinite) || estimatedCost<0 || actualCost<0) return jsonResponse({ error: "ค่าใช้จ่ายต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป" },400);
  if ((body.estimated_cost!==undefined || body.due_date!==undefined || body.assigned_to!==undefined) && !manager) return jsonResponse({ error: "ไม่มีสิทธิ์แก้ไขการมอบหมายและประมาณการ" },403);
  if (body.due_date && !isIsoDate(body.due_date)) return jsonResponse({ error: "กำหนดเสร็จไม่ถูกต้อง" },400);
  if (nextStatus === "assigned" && !assignedTo) return jsonResponse({ error: "กรุณาเลือกผู้รับผิดชอบก่อนมอบหมายงาน" },400);
  const resolution = body.resolution===undefined ? item.resolution : cleanText(body.resolution,2000);

  const comment = cleanText(body.comment,1500);
  if (statusChanged && !comment && (["cancelled","waiting_parts"].includes(nextStatus) || (item.status === "completed" && nextStatus === "assigned"))) return jsonResponse({ error: "กรุณาระบุเหตุผลประกอบการเปลี่ยนสถานะ" },400);
  await env.DB.prepare(`UPDATE maintenance_requests SET assigned_to=?,due_date=?,estimated_cost=?,actual_cost=?,resolution=?,status=?,
      started_at=CASE WHEN ? IN ('in_progress','completed') AND started_at IS NULL THEN datetime('now') ELSE started_at END,
      completed_at=CASE WHEN ?='completed' THEN datetime('now') WHEN ?='in_progress' THEN NULL ELSE completed_at END,
      verified_by=CASE WHEN ?='verified' THEN ? WHEN ?='in_progress' THEN NULL ELSE verified_by END,
      verified_at=CASE WHEN ?='verified' THEN datetime('now') WHEN ?='in_progress' THEN NULL ELSE verified_at END,
      updated_at=datetime('now') WHERE id=?`).bind(assignedTo,body.due_date===undefined?item.due_date:(body.due_date||null),estimatedCost,actualCost,resolution,nextStatus,
        nextStatus,nextStatus,nextStatus,nextStatus,user.id,nextStatus,nextStatus,nextStatus,requestId).run();
  if (statusChanged || comment || actualCost!==Number(item.actual_cost||0) || assignedTo!==item.assigned_to) {
    await env.DB.prepare(`INSERT INTO maintenance_updates(request_id,previous_status,new_status,comment,cost_amount,created_by)
      VALUES (?,?,?,?,?,?)`).bind(requestId,item.status,nextStatus,comment || (assignedTo!==item.assigned_to?"มอบหมายผู้รับผิดชอบ":"อัปเดตใบแจ้งซ่อม"),actualCost,user.id).run();
  }
  await writeAuditLog(env,user,"update","maintenance_request",requestId,{ previous_status:item.status,new_status:nextStatus,assigned_to:assignedTo,actual_cost:actualCost },request);
  const notificationEvent = assignedTo!==item.assigned_to ? "assigned" : statusChanged ? nextStatus : null;
  const automaticEvents = new Set(["reported","assigned","completed"]);
  const notifyGroup = !!notificationEvent && (automaticEvents.has(notificationEvent) || body.notify_line === true);
  // รายบุคคล (ผู้รับผิดชอบ/ผู้แจ้ง) ส่งทุกครั้งที่สถานะหรือผู้รับผิดชอบเปลี่ยน — กลุ่มส่งตามเงื่อนไขเดิม
  const lineNotification = notificationEvent
    ? await sendMaintenanceLineNotification(request,env,requestId,notificationEvent,{ group:notifyGroup, actorId:user.id })
        .catch((error)=>({delivery_status:"failed",error:cleanText(error?.message||error,500)}))
    : null;
  if (lineNotification && !notifyGroup && lineNotification.delivery_status === "no_recipient") lineNotification.delivery_status = "not_requested";
  return jsonResponse({ ok:true, line_notification:lineNotification });
}

function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)].map((byte)=>byte.toString(16).padStart(2,"0")).join("");
}

async function maintenanceImageSignature(env, attachmentId, expires) {
  const key = await crypto.subtle.importKey("raw",new TextEncoder().encode(String(env.JWT_SECRET||"")),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return bytesToHex(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(`${attachmentId}:${expires}`)));
}

async function recordMaintenanceNotification(env, requestId, eventType, status, error, recipient) {
  await env.DB.prepare(`INSERT INTO maintenance_notifications(request_id,event_type,delivery_status,error_message,recipient_type,recipient_user_id,recipient_label)
    VALUES (?,?,?,?,?,?,?)`).bind(requestId,eventType,status,error||null,recipient?.type||"group",recipient?.user_id||null,recipient?.label||null).run();
}

function buildMaintenanceFlex(item, eventType, origin, requestId, headline) {
  const eventLabels = {reported:"แจ้งซ่อมใหม่",assigned:"มอบหมายงาน",in_progress:"เริ่มดำเนินการ",waiting_parts:"รออะไหล่",completed:"ซ่อมเสร็จ รอตรวจรับ",verified:"ตรวจรับแล้ว",cancelled:"ยกเลิก"};
  const priorityLabels = {low:"ต่ำ",normal:"ปกติ",high:"สูง",urgent:"เร่งด่วน"};
  const registeredLocation = [item.facility_name,item.building_name,item.floor?`ชั้น ${item.floor}`:null].filter(Boolean).join(" · ");
  const location = [registeredLocation,item.custom_location].filter(Boolean).join(" · ") || item.inventory_name || "ไม่ระบุจุด";
  const label = headline || eventLabels[eventType] || "อัปเดตงานซ่อม";
  const rows = [
    {type:"text",text:label,weight:"bold",size:"sm",color:"#2563EB",wrap:true},
    {type:"text",text:item.title,weight:"bold",size:"xl",wrap:true,color:"#102A43"},
    {type:"text",text:`${item.request_no} · ความสำคัญ ${priorityLabels[item.priority]||item.priority}`,size:"sm",color:item.priority==="urgent"?"#DC2626":"#52667A",wrap:true},
    {type:"separator",margin:"md"},
    {type:"text",text:`สถานที่: ${location}`,size:"sm",color:"#334E68",wrap:true},
  ];
  if (item.inventory_name) rows.push({type:"text",text:`ครุภัณฑ์: ${[item.item_code,item.inventory_name].filter(Boolean).join(" · ")}`,size:"sm",color:"#334E68",wrap:true});
  rows.push(
    {type:"text",text:`ผู้แจ้ง: ${item.reporter_name||"-"}`,size:"sm",color:"#334E68",wrap:true},
    {type:"text",text:item.assignee_name?`ผู้รับผิดชอบ: ${item.assignee_name}`:"ยังไม่ได้มอบหมาย",size:"sm",color:"#334E68",wrap:true},
  );
  if (item.due_date && ["assigned","in_progress","waiting_parts"].includes(eventType)) rows.push({type:"text",text:`กำหนดเสร็จ: ${item.due_date}`,size:"sm",color:"#334E68",wrap:true});
  return {
    altText: `${label}: ${item.title}`.slice(0,390),
    contents: { type:"bubble", body:{type:"box",layout:"vertical",spacing:"md",contents:rows},
      footer:{type:"box",layout:"vertical",contents:[{type:"button",style:"primary",color:"#2563EB",action:{type:"uri",label:"เปิดใบแจ้งซ่อม",uri:`${origin}/maintenance.html?request=${requestId}`}}]} },
  };
}

function maintenanceHeadHeadline(eventType) {
  return { reported:"มีแจ้งซ่อมใหม่ รอมอบหมายช่าง", assigned:"มอบหมายช่างแล้ว", completed:"ซ่อมเสร็จแล้ว รอหัวหน้าฝ่ายตรวจรับ",
    verified:"ผู้แจ้งตรวจรับงานซ่อมแล้ว", cancelled:"งานซ่อมถูกยกเลิก", waiting_parts:"งานซ่อมรออะไหล่", in_progress:"เริ่มซ่อมแล้ว" }[eventType] || "อัปเดตงานแจ้งซ่อม";
}

// ส่งแจ้งเตือนงานซ่อม: หัวหน้าฝ่ายบริหารทั่วไป (เดิมคือกลุ่ม LINE ที่เลือกไว้ (options.group) + รายบุคคล (ผู้รับผิดชอบ/ผู้แจ้ง ที่เชื่อม LINE แล้ว)
async function sendMaintenanceLineNotification(request, env, requestId, eventType, options = {}) {
  const sendGroup = options.group !== false, sendPersonal = options.personal !== false;
  const item = await getMaintenanceRequest(env,requestId);
  if (!item) throw new Error("ไม่พบใบแจ้งซ่อม");
  const targets = [];
  // เดิมส่งเข้ากลุ่ม LINE โรงเรียน: ตอนนี้ส่งถึงหัวหน้าฝ่ายบริหารทั่วไปรายบุคคล
  // (ใช้กลุ่มเฉพาะเมื่อยังไม่ได้ตั้งหัวหน้าฝ่าย เพื่อไม่ให้แจ้งซ่อมตกหล่นระหว่างเปลี่ยนระบบ)
  const heads = sendGroup ? await generalHeadUserIds(env) : [];
  const lineTarget = sendGroup && !heads.length && env.LINE_CHANNEL_ACCESS_TOKEN ? await getSelectedLineTarget(env) : null;
  if (heads.length) {
    const personalIds = sendPersonal ? maintenancePersonalRecipients(item, eventType, options.actorId).map((r)=>r.user_id) : [];
    const headIds = heads.filter((id)=>id !== Number(options.actorId||0) && !personalIds.includes(id));
    const linkedHeads = await getLinkedLineUsers(env, headIds);
    for (const id of headIds) {
      const link = linkedHeads.get(id);
      targets.push(link && env.LINE_CHANNEL_ACCESS_TOKEN
        ? { type:"user", user_id:id, target_id:link.line_user_id, label:link.full_name, headline:maintenanceHeadHeadline(eventType) }
        : { type:"user", user_id:id, label:link?.full_name||"หัวหน้าฝ่ายบริหารทั่วไป", status: env.LINE_CHANNEL_ACCESS_TOKEN ? "not_linked" : "not_configured" });
    }
  } else if (sendGroup && !lineTarget) {
    targets.push({ type:"group", label:null, status:"not_configured" });
  } else if (lineTarget) {
    targets.push({ type:"group", target_id:lineTarget.target_id, label:lineTarget.display_name||"กลุ่ม LINE" });
  }
  if (sendPersonal) {
    const recipients = maintenancePersonalRecipients(item, eventType, options.actorId);
    const linked = await getLinkedLineUsers(env, recipients.map((recipient)=>recipient.user_id));
    for (const recipient of recipients) {
      const link = linked.get(recipient.user_id);
      const name = recipient.role === "assignee" ? item.assignee_name : item.reporter_name;
      targets.push(link && env.LINE_CHANNEL_ACCESS_TOKEN
        ? { type:"user", user_id:recipient.user_id, target_id:link.line_user_id, label:name||link.full_name, headline:maintenancePersonalHeadline(eventType,recipient.role) }
        : { type:"user", user_id:recipient.user_id, label:name, status: env.LINE_CHANNEL_ACCESS_TOKEN ? "not_linked" : "not_configured" });
    }
  }
  if (!targets.length) return { delivery_status:"no_recipient", results:[] };

  const sendable = [];
  const results = [];
  for (const target of targets) {
    if (target.status) { results.push({ ...target }); continue; }
    const duplicate = await env.DB.prepare(`SELECT id FROM maintenance_notifications
      WHERE request_id=? AND event_type=? AND delivery_status='sent' AND COALESCE(recipient_type,'group')=? AND COALESCE(recipient_user_id,0)=?
        AND datetime(created_at)>=datetime('now','-10 minutes') ORDER BY id DESC LIMIT 1`)
      .bind(requestId,eventType,target.type,target.user_id||0).first();
    if (duplicate) results.push({ ...target, status:"skipped_duplicate", error:"ป้องกันการส่งเหตุการณ์เดิมซ้ำภายใน 10 นาที" });
    else sendable.push(target);
  }

  if (sendable.length) {
    let metrics = null;
    try { metrics = await getLineDeliveryMetrics(env, lineTarget || { target_type:"user" }); } catch { metrics = null; }
    let remaining = metrics?.remaining ?? null;
    const groupCost = lineTarget ? (metrics?.recipient_count ?? 1) : 0;
    const origin = publicOrigin(env, request);
    const previewId = eventType === "completed" || eventType === "verified" ? item.after_attachment_id : item.before_attachment_id;
    let hero = null;
    if (previewId && env.JWT_SECRET) {
      const expires = Math.floor(Date.now()/1000)+(7*24*60*60);
      const sig = await maintenanceImageSignature(env,previewId,expires);
      hero = {type:"image",url:`${origin}/api/public/maintenance-image/${previewId}?expires=${expires}&sig=${sig}`,size:"full",aspectRatio:"20:13",aspectMode:"cover"};
    }
    // ส่งรายบุคคลก่อน (ใช้โควตาน้อยและตรงตัวผู้รับ) แล้วจึงส่งกลุ่ม — จองโควตาตามลำดับ แล้วส่งพร้อมกันเพื่อให้ผู้ใช้รอไม่นาน
    sendable.sort((a,b)=>(a.type==="user"?0:1)-(b.type==="user"?0:1));
    const planned = [];
    for (const target of sendable) {
      const cost = target.type === "group" ? groupCost : 1;
      if (remaining !== null && remaining < cost) {
        results.push({ ...target, status:"quota_exhausted", error: remaining <= 0 ? "โควตา LINE ประจำเดือนหมดแล้ว" : `โควตา LINE คงเหลือ ${remaining} ข้อความ ไม่พอสำหรับผู้รับประมาณ ${cost} คน` });
        continue;
      }
      if (remaining !== null) remaining -= cost;
      planned.push(target);
    }
    results.push(...await Promise.all(planned.map(async (target) => {
      try {
        const flex = buildMaintenanceFlex(item, eventType, origin, requestId, target.headline);
        if (hero) flex.contents.hero = hero;
        await pushLineMessages(env, target.target_id, [{ type:"flex", altText:flex.altText, contents:flex.contents }]);
        return { ...target, status:"sent" };
      } catch (error) {
        return { ...target, status:"failed", error:cleanText(error?.message||error,500) };
      }
    })));
  }

  // บันทึกประวัติไม่สำเร็จต้องไม่ทำให้ผลการส่งที่ส่งไปแล้วกลายเป็น "ส่งไม่สำเร็จ"
  for (const result of results) await recordMaintenanceNotification(env, requestId, eventType, result.status, result.error, result).catch((error)=>console.error("maintenance notification log", error));
  const priority = ["sent","failed","quota_exhausted","not_linked","skipped_duplicate","not_configured"];
  const deliveryStatus = priority.find((status)=>results.some((result)=>result.status===status)) || "not_configured";
  return {
    delivery_status: deliveryStatus,
    error: results.find((result)=>result.status===deliveryStatus)?.error || null,
    results: results.map((result)=>({ recipient_type:result.type, recipient_label:result.label||null, delivery_status:result.status, error:result.error||null })),
  };
}

function maintenanceHasBeforePhoto(env, requestId) {
  return env.DB.prepare("SELECT 1 FROM file_attachments WHERE entity_type='maintenance_before' AND entity_id=?").bind(requestId).first().then(Boolean);
}

// ยกเลิกใบแจ้งซ่อมที่เพิ่งสร้างแต่แนบภาพจุดที่เสียหายไม่สำเร็จ (ผู้แจ้งเท่านั้น, ภายใน 30 นาที, ยังไม่มีภาพ)
async function handleDiscardMaintenanceRequest(request, env, requestId) {
  const user = await getCurrentUser(request,env);
  if (!user || !user.role) return jsonResponse({ error:"กรุณาเข้าสู่ระบบ" },401);
  const item = await env.DB.prepare("SELECT id,reported_by,status,created_at FROM maintenance_requests WHERE id=? AND datetime(created_at)>=datetime('now','-30 minutes')").bind(requestId).first();
  if (!item || item.reported_by !== user.id || item.status !== "reported" || await maintenanceHasBeforePhoto(env, requestId)) return jsonResponse({ error:"ไม่สามารถยกเลิกใบแจ้งซ่อมนี้ได้" },409);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM maintenance_notifications WHERE request_id=?").bind(requestId),
    env.DB.prepare("DELETE FROM maintenance_updates WHERE request_id=?").bind(requestId),
    env.DB.prepare("DELETE FROM maintenance_requests WHERE id=?").bind(requestId),
  ]);
  return jsonResponse({ ok:true });
}

async function handleNotifyMaintenanceRequest(request, env, requestId) {
  const user = await getCurrentUser(request,env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error:"กรุณาเข้าสู่ระบบ" },401);
  const item = await getMaintenanceRequest(env,requestId);
  if (!item) return jsonResponse({ error:"ไม่พบใบแจ้งซ่อม" },404);
  if (!canManageMaintenance(user) && item.reported_by!==user.id && item.assigned_to!==user.id) return jsonResponse({ error:"ไม่มีสิทธิ์ส่งการแจ้งเตือน" },403);
  // แจ้งซ่อมต้องมีภาพจุดที่เสียหายก่อนส่งแจ้งเตือน
  if (item.status === "reported" && !(await maintenanceHasBeforePhoto(env, requestId))) return jsonResponse({ error:"กรุณาแนบภาพจุดที่เสียหายก่อนส่งแจ้งซ่อม", code:"before_photo_required" },400);
  const result = await sendMaintenanceLineNotification(request,env,requestId,item.status,{ personal:false });
  return jsonResponse(result,result.delivery_status==="failed"?502:200);
}

// PDF ไม่เกิน 1 MiB, รูปภาพไม่เกิน 2 MiB; ตรวจทั้ง MIME และลายเซ็นไฟล์จริง
const MANAGED_FILE_LIMITS = {
  "application/pdf": 1024 * 1024,
  "image/jpeg": 2 * 1024 * 1024,
  "image/png": 2 * 1024 * 1024,
  "image/webp": 2 * 1024 * 1024,
  "image/gif": 2 * 1024 * 1024,
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": 25 * 1024 * 1024,
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": 25 * 1024 * 1024,
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": 25 * 1024 * 1024,
};

const OFFICE_FILE_MIMES = {
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

async function validateManagedFile(file, entityType = "") {
  if (!file || typeof file.arrayBuffer !== "function") return { error: "กรุณาเลือกไฟล์" };
  const fileName = String(file.name || "").toLowerCase();
  const extension = Object.keys(OFFICE_FILE_MIMES).find((ext) => fileName.endsWith(ext));
  const declaredMime = String(file.type || "").toLowerCase();
  const mimeType = OFFICE_FILE_MIMES[extension] || declaredMime;
  const officeAllowed = ["document", "work_record", "inventory_transaction", "inventory_inspection", "project_expense"].includes(entityType);
  if (extension && !officeAllowed) return { error: "หัวข้อนี้ไม่รองรับไฟล์เอกสาร Office" };
  const limit = MANAGED_FILE_LIMITS[mimeType];
  if (!limit) return { error: "รองรับ PDF, JPG, PNG, WEBP, GIF และไฟล์ DOCX/XLSX/PPTX ในหัวข้องานเอกสาร" };
  if (file.size <= 0) return { error: "ไฟล์ว่างหรือไม่สมบูรณ์" };
  if (file.size > limit) {
    const label = mimeType === "application/pdf" ? "PDF ต้องไม่เกิน 1 MB"
      : mimeType.startsWith("image/") ? "รูปภาพต้องไม่เกิน 2 MB" : "ไฟล์เอกสารต้องไม่เกิน 25 MB";
    return { error: `${label} กรุณาสแกนที่ 150 DPI ใช้ขาวดำ/Grayscale หรือบีบอัดไฟล์ก่อนอัปโหลด` };
  }
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const ascii = String.fromCharCode(...bytes);
  const valid = mimeType === "application/pdf" ? ascii.startsWith("%PDF-")
    : mimeType === "image/jpeg" ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : mimeType === "image/png" ? bytes.slice(0,8).every((value,index)=>value===[0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a][index])
    : mimeType === "image/webp" ? ascii.startsWith("RIFF") && ascii.slice(8,12) === "WEBP"
    : mimeType === "image/gif" ? ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a")
    : bytes[0] === 0x50 && bytes[1] === 0x4b;
  if (!valid) return { error: "ชนิดไฟล์ไม่ตรงกับเนื้อหาไฟล์ กรุณาเลือกไฟล์ต้นฉบับที่ถูกต้อง" };
  return { mimeType, limit };
}

const MAINTENANCE_FILE_TYPES = new Set(["maintenance_request", "maintenance_update", "maintenance_before", "maintenance_after"]);

// เลือก Drive เมื่อผู้ดูแลตั้งค่าครบแล้ว; รองรับ R2 เดิมเพื่อไม่ให้ไฟล์เก่าหยุดทำงาน
function getFileStorageProvider(env) {
  const explicit = String(env.FILE_STORAGE_PROVIDER || "").trim().toLowerCase();
  if (explicit === "drive" || explicit === "r2") return explicit;
  if (env.GOOGLE_DRIVE_FOLDER_ID && env.GOOGLE_DRIVE_REFRESH_TOKEN) return "drive";
  return "r2";
}

function requireDriveConfig(env) {
  const missing = [
    ["GOOGLE_DRIVE_CLIENT_ID", env.GOOGLE_DRIVE_CLIENT_ID],
    ["GOOGLE_DRIVE_CLIENT_SECRET", env.GOOGLE_DRIVE_CLIENT_SECRET],
    ["GOOGLE_DRIVE_REFRESH_TOKEN", env.GOOGLE_DRIVE_REFRESH_TOKEN],
    ["GOOGLE_DRIVE_FOLDER_ID", env.GOOGLE_DRIVE_FOLDER_ID],
  ].filter(([, value]) => !String(value || "").trim()).map(([name]) => name);
  return missing.length ? `ยังไม่ได้ตั้งค่า Google Drive: ${missing.join(", ")}` : null;
}

async function getGoogleDriveAccessToken(env) {
  const configError = requireDriveConfig(env);
  if (configError) throw new Error(configError);
  const body = new URLSearchParams({
    client_id: String(env.GOOGLE_DRIVE_CLIENT_ID),
    client_secret: String(env.GOOGLE_DRIVE_CLIENT_SECRET),
    refresh_token: String(env.GOOGLE_DRIVE_REFRESH_TOKEN),
    grant_type: "refresh_token",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    throw new Error(googleOAuthTokenError(response.status,data));
  }
  return data.access_token;
}

async function googleDriveRequest(accessToken, path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${accessToken}`);
  const url = path.startsWith("http") ? path
    : path.startsWith("/upload/") ? `https://www.googleapis.com${path}`
      : `https://www.googleapis.com/drive/v3${path}`;
  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Google Drive API ตอบกลับ ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`);
  }
  return response;
}

function escapeDriveQuery(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

async function findOrCreateDriveFolder(accessToken, parentId, name) {
  const query = encodeURIComponent(`'${escapeDriveQuery(parentId)}' in parents and name = '${escapeDriveQuery(name)}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  const existing = await googleDriveRequest(accessToken, `/files?q=${query}&pageSize=1&fields=files(id,name)`).then((res) => res.json());
  if (existing.files?.[0]?.id) return existing.files[0].id;
  const created = await googleDriveRequest(accessToken, "/files?fields=id,name", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder", parents: [parentId] }),
  }).then((res) => res.json());
  return created.id;
}

function departmentDriveLabel(department) {
  return {
    academic: "ฝ่ายวิชาการ",
    early_childhood: "ฝ่ายปฐมวัย (งานอนุบาล)",
    budget: "ฝ่ายงบประมาณ",
    personnel: "ฝ่ายบุคคล",
    general: "ฝ่ายบริหารทั่วไป",
    "student-support": "ระบบดูแลช่วยเหลือนักเรียน",
    admin: "ผู้ดูแลระบบ",
  }[department] || "ไม่ระบุฝ่าย";
}

async function getDriveFolderSegments(env, entityType, entityId) {
  if (entityType === 'student_transfer') return ['ทะเบียนย้ายเข้า-ออก',String(entityId)];
  if (entityType === "public_site_image") {
    return ["เว็บไซต์ประชาสัมพันธ์", String(new Date().getUTCFullYear())];
  }
  if (entityType === "document") {
    const row = await env.DB.prepare(`SELECT COALESCE(d.management_area,d.department) AS department, y.year_be
      FROM documents d LEFT JOIN academic_years y ON y.id = d.academic_year_id WHERE d.id = ?`).bind(entityId).first();
    return ["เอกสารและคลังไฟล์", String(row?.year_be || "ไม่ระบุปีการศึกษา"), departmentDriveLabel(row?.department)];
  }
  if (entityType.startsWith("inventory_")) return ["พัสดุและครุภัณฑ์", entityType === "inventory_transaction" ? "รายการเคลื่อนไหว" : "การตรวจสอบ"];
  if (entityType === "project_expense") {
    const row = await env.DB.prepare(`SELECT e.fiscal_year,p.name FROM project_expenses e JOIN projects p ON p.id=e.project_id WHERE e.id=?`).bind(entityId).first();
    return ["งบประมาณ", String(row?.fiscal_year || "ไม่ระบุปีงบประมาณ"), row?.name || "ไม่ระบุโครงการ"];
  }
  if (entityType.startsWith("maintenance_")) return ["อาคารสถานที่และแจ้งซ่อม", entityType.replace("maintenance_", "")];
  if (entityType === "supervision_evidence") {
    const row = await env.DB.prepare(`SELECT y.year_be,t.term_number FROM supervision_requests r LEFT JOIN academic_terms t ON t.id=r.academic_term_id
      LEFT JOIN academic_years y ON y.id=t.academic_year_id WHERE r.id=?`).bind(entityId).first();
    return ["ภาพการนิเทศ", row?.year_be ? `ปีการศึกษา ${row.year_be}` : "ไม่ระบุปีการศึกษา", row?.term_number ? `ภาคเรียนที่ ${row.term_number}` : "ไม่ระบุภาคเรียน"];
  }
  if (entityType === "work_record") {
    const row = await env.DB.prepare("SELECT area,topic_label FROM work_records WHERE id=?").bind(entityId).first();
    return ["ศูนย์ปฏิบัติงาน", departmentDriveLabel(row?.area), row?.topic_label || "ไม่ระบุหัวข้องาน"];
  }
  return ["ไฟล์แนบ", entityType];
}

async function resolveDriveFolder(env, accessToken, entityType, entityId) {
  let parentId = String(env.GOOGLE_DRIVE_FOLDER_ID);
  for (const segment of await getDriveFolderSegments(env, entityType, entityId)) {
    parentId = await findOrCreateDriveFolder(accessToken, parentId, segment);
  }
  return parentId;
}

async function uploadToGoogleDrive(env, file, entityType, entityId, safeName, mimeType) {
  const accessToken = await getGoogleDriveAccessToken(env);
  const parentId = await resolveDriveFolder(env, accessToken, entityType, entityId);
  const boundary = `school_${crypto.randomUUID()}`;
  const metadata = JSON.stringify({ name: safeName, mimeType, parents: [parentId] });
  const content = new Uint8Array(await file.arrayBuffer());
  const multipart = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`,
    `--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`,
    content,
    `\r\n--${boundary}--`,
  ]);
  return googleDriveRequest(accessToken, `/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,webViewLink`, {
    method: "POST",
    headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
    body: multipart,
  }).then(async (response) => response.json());
}

async function deleteGoogleDriveFile(env, fileId) {
  if (!fileId || requireDriveConfig(env)) return;
  const accessToken = await getGoogleDriveAccessToken(env);
  await googleDriveRequest(accessToken, `/files/${encodeURIComponent(fileId)}`, { method: "DELETE" });
}

// ป่าเด็งโมเดล / วิจัยในชั้นเรียน (src/routes/teaching-works.js) ใช้บัญชี Google Drive เดียวกัน
const TRANSFER_STORAGE = {
  validate: validateManagedFile,
  upload: (env,file,id,name,mime) => uploadToGoogleDrive(env,file,'student_transfer',id,name,mime),
  async read(env,id) { const token=await getGoogleDriveAccessToken(env); return (await googleDriveRequest(token, '/files/'+encodeURIComponent(id)+'?alt=media')).body; },
  remove: deleteGoogleDriveFile,
};
const TEACHING_WORKS_DRIVE = {
  ready: (env) => requireDriveConfig(env),
  token: (env) => getGoogleDriveAccessToken(env),
  request: (token, path, options) => googleDriveRequest(token, path, options),
};

// ภาพหลักฐานแทนการนิเทศ (ครูส่งเมื่อผู้ประเมินแจ้งไม่ว่างไปนิเทศ) — เก็บใน Google Drive โฟลเดอร์ "ภาพการนิเทศ"
const SUPERVISION_FILE_SERVICES = {
  validate: (file, entityType) => validateManagedFile(file, entityType),
  ready: (env) => requireDriveConfig(env),
  async upload(env, file, requestId, name, mimeType) {
    const driveError = requireDriveConfig(env);
    if (driveError) throw new Error(driveError);
    return uploadToGoogleDrive(env, file, "supervision_evidence", requestId, name, mimeType);
  },
  async read(env, driveFileId) {
    const accessToken = await getGoogleDriveAccessToken(env);
    return (await googleDriveRequest(accessToken, `/files/${encodeURIComponent(driveFileId)}?alt=media`)).body;
  },
  remove: (env, driveFileId) => deleteGoogleDriveFile(env, driveFileId),
};

async function hashManagedFile(file) {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function recordDocumentUploadFailure(env, user, documentId, message, request) {
  const safeMessage = cleanText(message || "จัดเก็บไฟล์ไม่สำเร็จ", 500) || "จัดเก็บไฟล์ไม่สำเร็จ";
  await env.DB.prepare(`UPDATE documents SET upload_status='failed', upload_error=?, updated_at=datetime('now') WHERE id=?`)
    .bind(safeMessage, documentId).run();
  await writeAuditLog(env, user, "upload_failed", "document", documentId, { error: safeMessage }, request).catch(() => {});
}

const ATTACHMENT_ENTITY_TABLES = {
  document: { table: "documents", owner: "uploaded_by" },
  inventory_transaction: { table: "inventory_transactions", owner: "created_by" },
  inventory_inspection: { table: "inventory_inspections", owner: "created_by" },
  maintenance_request: { table: "maintenance_requests", owner: "reported_by" },
  maintenance_before: { table: "maintenance_requests", owner: "reported_by" },
  maintenance_after: { table: "maintenance_requests", owner: "reported_by" },
  maintenance_update: { table: "maintenance_updates", owner: "created_by" },
  work_record: { table: "work_records", owner: "created_by" },
  project_expense: { table: "project_expenses", owner: "created_by" },
};

async function handleUploadAttachment(request, env, entityType, entityId) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  const config = ATTACHMENT_ENTITY_TABLES[entityType];
  if (!config) return jsonResponse({ error: "ประเภทไฟล์แนบไม่ถูกต้อง" },400);
  const entity = await env.DB.prepare(`SELECT id,${config.owner} AS owner_id FROM ${config.table} WHERE id=?`).bind(entityId).first();
  if (!entity) return jsonResponse({ error: "ไม่พบรายการที่ต้องการแนบไฟล์" },404);
  const inventoryEntity = entityType.startsWith("inventory_");
  let canUpload = inventoryEntity ? canManageInventory(user) : entity.owner_id === user.id || isAdmin(user) || user.role === "staff";
  if (entityType.startsWith("maintenance_")) {
    const maintenance = entityType === "maintenance_update"
      ? await env.DB.prepare(`SELECT m.reported_by,m.assigned_to FROM maintenance_updates x JOIN maintenance_requests m ON m.id=x.request_id WHERE x.id=?`).bind(entityId).first()
      : await env.DB.prepare("SELECT reported_by,assigned_to FROM maintenance_requests WHERE id=?").bind(entityId).first();
    canUpload = !!maintenance && (canManageMaintenance(user) || maintenance.reported_by===user.id || maintenance.assigned_to===user.id);
  }
  if (entityType === "work_record") {
    const workRecord = await env.DB.prepare("SELECT area,created_by,responsible_user_id FROM work_records WHERE id=?").bind(entityId).first();
    canUpload = !!workRecord && canManageWorkRecord(user, workRecord) && workRecordAllowed(user, await blockedDepartments(env, user), workRecord);
  }
  const supportingDocument = entityType === "document" ? await env.DB.prepare("SELECT id FROM budget_supporting_documents WHERE native_document_id=?").bind(entityId).first() : null;
  if (supportingDocument) canUpload = await canAccessBudgetSupportingDocument(env,user,supportingDocument.id);
  if (!canUpload) {
    return jsonResponse({ error: "ไม่มีสิทธิ์แนบไฟล์ในรายการนี้" },403);
  }
  const form = await request.formData().catch(()=>null);
  const file = form?.get("file");
  const validation = await validateManagedFile(file, entityType);
  if (validation.error) return jsonResponse({ error: validation.error },400);
  const safeName = String(file.name || "attachment").replace(/[^\p{L}\p{N}._ -]/gu,"_").slice(0,180);
  const officeDocument = Object.values(OFFICE_FILE_MIMES).includes(validation.mimeType);
  // ไฟล์ใหม่ทุกชนิด (รูป, pdf, docx, xlsx) เก็บใน Google Drive; ไฟล์เดิมใน R2 ยังเปิดได้ตาม storage_provider เดิม
  const provider = "drive";
  const allowDuplicate = String(form?.get("allow_duplicate") || "") === "1";
  const fileHash = await hashManagedFile(file);
  const existing = await env.DB.prepare("SELECT id,object_key,file_name,file_size,storage_provider,drive_file_id,file_hash FROM file_attachments WHERE entity_type=? AND entity_id=?").bind(entityType,entityId).first();
  if (supportingDocument && existing) return jsonResponse({ error: "เอกสารนี้อัปโหลดแล้ว กรุณาเพิ่มเป็นเอกสารใหม่" },409);
  if (entityType === "document") {
    const duplicateFile = await env.DB.prepare(`SELECT a.entity_id AS document_id, d.title, a.file_name
      FROM file_attachments a JOIN documents d ON d.id=a.entity_id
      WHERE a.entity_type='document' AND a.file_hash=? AND a.entity_id<>?
        AND COALESCE(d.record_status,'active')='active' LIMIT 1`).bind(fileHash,entityId).first();
    if (duplicateFile && !allowDuplicate && !supportingDocument) {
      return jsonResponse({
        error: `พบไฟล์เดียวกันในเอกสาร “${duplicateFile.title}”`,
        code: "duplicate_file",
        duplicate: duplicateFile,
      },409);
    }
    await env.DB.prepare("UPDATE documents SET upload_status='uploading',upload_error=NULL,updated_at=datetime('now') WHERE id=?").bind(entityId).run();
  }
  let objectKey = null;
  let driveFile = null;
  try {
    if (provider === "drive") {
      const driveError = requireDriveConfig(env);
      if (driveError) return jsonResponse({ error: driveError }, 503);
      driveFile = await uploadToGoogleDrive(env, file, entityType, entityId, safeName, validation.mimeType);
      objectKey = `drive/${crypto.randomUUID()}`;
    } else {
      if (!env.FILES) return jsonResponse({ error: "ยังไม่ได้เชื่อม R2 Storage กรุณาสร้าง R2 bucket และผูก binding ชื่อ FILES" },503);
      objectKey = `${entityType}/${entityId}/${crypto.randomUUID()}-${safeName}`;
      await env.FILES.put(objectKey,file.stream(),{httpMetadata:{contentType:validation.mimeType},customMetadata:{uploadedBy:String(user.id),originalName:safeName}});
    }
  } catch (error) {
    if (entityType === "document") await recordDocumentUploadFailure(env,user,entityId,error.message,request);
    return jsonResponse({ error: error.message || "จัดเก็บไฟล์ไม่สำเร็จ" }, 502);
  }
  let attachmentId;
  try {
    if (existing) {
      await env.DB.prepare(`UPDATE file_attachments SET object_key=?,file_name=?,mime_type=?,file_size=?,uploaded_by=?,storage_provider=?,drive_file_id=?,drive_web_url=?,storage_error=NULL,file_hash=?,created_at=datetime('now') WHERE id=?`)
        .bind(objectKey,safeName,validation.mimeType,file.size,user.id,provider,driveFile?.id || null,driveFile?.webViewLink || null,fileHash,existing.id).run();
      attachmentId = existing.id;
      if (existing.storage_provider === "drive" && existing.drive_file_id && existing.drive_file_id !== driveFile?.id) await deleteGoogleDriveFile(env, existing.drive_file_id).catch(()=>{});
      if ((existing.storage_provider || "r2") === "r2" && existing.object_key && provider !== "r2" && env.FILES) await env.FILES.delete(existing.object_key).catch(()=>{});
      if ((existing.storage_provider || "r2") === "r2" && existing.object_key && provider === "r2" && existing.object_key !== objectKey && env.FILES) await env.FILES.delete(existing.object_key).catch(()=>{});
    } else {
      const inserted = await env.DB.prepare(`INSERT INTO file_attachments(entity_type,entity_id,object_key,file_name,mime_type,file_size,uploaded_by,storage_provider,drive_file_id,drive_web_url,file_hash)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)`).bind(entityType,entityId,objectKey,safeName,validation.mimeType,file.size,user.id,provider,driveFile?.id || null,driveFile?.webViewLink || null,fileHash).run();
      attachmentId = inserted.meta.last_row_id;
    }
  } catch (error) {
    if (provider === "drive" && driveFile?.id) await deleteGoogleDriveFile(env, driveFile.id).catch(()=>{});
    if (provider === "r2" && env.FILES && objectKey) await env.FILES.delete(objectKey).catch(()=>{});
    if (entityType === "document") await recordDocumentUploadFailure(env,user,entityId,"บันทึกข้อมูลไฟล์ไม่สำเร็จ กรุณาลองใหม่",request);
    return jsonResponse({ error: "บันทึกข้อมูลไฟล์ไม่สำเร็จ กรุณาลองใหม่" }, 500);
  }
  if (entityType === "document") await env.DB.prepare(`UPDATE documents SET file_name=?,mime_type=?,file_size=?,file_url=?,
      upload_status='success',upload_error=NULL,attachment_updated_at=datetime('now'),
      version=CASE WHEN ?=1 THEN version+1 ELSE version END,updated_at=datetime('now') WHERE id=?`)
    .bind(safeName,validation.mimeType,file.size,`/api/attachments/${attachmentId}`,existing ? 1 : 0,entityId).run();
  await writeAuditLog(env,user,existing ? "replace" : "upload","file_attachment",attachmentId,{
    entity_type:entityType,entity_id:entityId,file_name:safeName,file_size:file.size,file_hash:fileHash,
    previous_file_name:existing?.file_name || null,previous_file_size:existing?.file_size || null,
    storage_provider:provider,drive_file_id:driveFile?.id || null
  },request);
  if (supportingDocument) await notifyBudgetSupportingDocument(env,user,supportingDocument.id);
  return jsonResponse({ id:attachmentId,file_name:safeName,file_size:file.size,storage_provider:provider,url:`/api/attachments/${attachmentId}` },201);
}

async function readStoredAttachment(env, attachment) {
  const storageProvider = attachment.storage_provider || "r2";
  if (storageProvider === "drive") {
    if (!attachment.drive_file_id) throw new Error("ไม่พบรหัสไฟล์ Google Drive");
    const accessToken = await getGoogleDriveAccessToken(env);
    const response = await googleDriveRequest(accessToken, `/files/${encodeURIComponent(attachment.drive_file_id)}?alt=media`);
    return response.body;
  }
  if (!env.FILES) throw new Error("ยังไม่ได้เชื่อม R2 Storage");
  const object = await env.FILES.get(attachment.object_key);
  if (!object) throw new Error("ไม่พบไฟล์ในพื้นที่จัดเก็บ");
  return object.body;
}

const PUBLIC_SITE_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function validatePublicSiteImage(file) {
  if (!file || typeof file.arrayBuffer !== "function") return { error: "กรุณาเลือกไฟล์รูปภาพ" };
  const mimeType = String(file.type || "").toLowerCase();
  if (!PUBLIC_SITE_IMAGE_MIMES.has(mimeType)) return { error: "รองรับเฉพาะ JPG, PNG และ WebP" };
  if (file.size <= 0) return { error: "ไฟล์ว่างหรือไม่สมบูรณ์" };
  if (file.size > 5 * 1024 * 1024) return { error: "รูปภาพต้องมีขนาดไม่เกิน 5 MB" };
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const ascii = String.fromCharCode(...bytes);
  const valid = mimeType === "image/jpeg" ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : mimeType === "image/png" ? bytes.slice(0, 8).every((value, index) => value === [0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a][index])
      : ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP";
  return valid ? { mimeType } : { error: "ชนิดไฟล์ไม่ตรงกับเนื้อหาไฟล์ กรุณาเลือกไฟล์ต้นฉบับที่ถูกต้อง" };
}

async function handlePublicSiteImageUpload(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || user.status !== "active") return jsonResponse({ error: "กรุณาเข้าสู่ระบบใหม่" }, 401);
  if (!["superadmin", "executive", "staff"].includes(user.role)) {
    return jsonResponse({ error: "ไม่มีสิทธิ์จัดการเว็บไซต์" }, 403);
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const validation = await validatePublicSiteImage(file);
  if (validation.error) return jsonResponse({ error: validation.error }, 400);
  const configError = requireDriveConfig(env);
  if (configError) return jsonResponse({ error: configError }, 503);

  const safeName = String(file.name || "website-image")
    .replace(/[^\p{L}\p{N}._ -]/gu, "_")
    .slice(0, 180);
  const entityId = Date.now() * 1000 + crypto.getRandomValues(new Uint16Array(1))[0] % 1000;
  const fileHash = await hashManagedFile(file);
  let driveFile;
  try {
    driveFile = await uploadToGoogleDrive(env, file, "public_site_image", entityId, safeName, validation.mimeType);
    const inserted = await env.DB.prepare(`INSERT INTO file_attachments
      (entity_type,entity_id,object_key,file_name,mime_type,file_size,uploaded_by,storage_provider,drive_file_id,drive_web_url,file_hash)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
      .bind("public_site_image", entityId, `drive/public-site/${crypto.randomUUID()}`, safeName,
        validation.mimeType, file.size, user.id, "drive", driveFile.id, driveFile.webViewLink || null, fileHash).run();
    const attachmentId = inserted.meta.last_row_id;
    await writeAuditLog(env, user, "upload", "public_site_image", attachmentId, {
      file_name: safeName, file_size: file.size, file_hash: fileHash,
      storage_provider: "drive", drive_file_id: driveFile.id,
    }, request);
    return jsonResponse({
      id: attachmentId,
      storage_provider: "drive",
      url: `${new URL(request.url).origin}/api/public-site/images/${attachmentId}`,
    }, 201);
  } catch (error) {
    if (driveFile?.id) await deleteGoogleDriveFile(env, driveFile.id).catch(() => {});
    return jsonResponse({ error: error?.message || "จัดเก็บรูปภาพใน Google Drive ไม่สำเร็จ" }, 502);
  }
}

async function handlePublicSiteImage(env, attachmentId) {
  const attachment = await env.DB.prepare(
    "SELECT * FROM file_attachments WHERE id=? AND entity_type='public_site_image'"
  ).bind(attachmentId).first();
  if (!attachment || !String(attachment.mime_type || "").startsWith("image/")) {
    return jsonResponse({ error: "ไม่พบรูปภาพ" }, 404);
  }
  try {
    const body = await readStoredAttachment(env, attachment);
    return new Response(body, { headers: {
      "Content-Type": attachment.mime_type,
      "Content-Length": String(attachment.file_size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "ETag": `\"${attachment.file_hash || attachment.id}\"`,
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    return jsonResponse({ error: error?.message || "เปิดรูปภาพไม่สำเร็จ" }, 502);
  }
}

async function handlePublicMaintenanceImage(request, env, attachmentId) {
  const url = new URL(request.url);
  const expires = Number(url.searchParams.get("expires"));
  const signature = String(url.searchParams.get("sig") || "");
  if (!env.JWT_SECRET || !Number.isInteger(expires) || expires < Math.floor(Date.now()/1000) || expires > Math.floor(Date.now()/1000)+(8*24*60*60)) {
    return jsonResponse({ error:"ลิงก์รูปภาพหมดอายุหรือไม่ถูกต้อง" },403);
  }
  const expected = await maintenanceImageSignature(env,attachmentId,expires);
  if (signature.length!==expected.length || signature!==expected) return jsonResponse({ error:"ลายเซ็นลิงก์ไม่ถูกต้อง" },403);
  const attachment = await env.DB.prepare("SELECT * FROM file_attachments WHERE id=?").bind(attachmentId).first();
  if (!attachment || !["maintenance_before","maintenance_after"].includes(attachment.entity_type) || !String(attachment.mime_type||"").startsWith("image/")) {
    return jsonResponse({ error:"ไม่พบรูปภาพ" },404);
  }
  try {
    const body = await readStoredAttachment(env,attachment);
    return new Response(body,{headers:{"Content-Type":attachment.mime_type,"Content-Length":String(attachment.file_size),"Cache-Control":"public, max-age=3600","X-Content-Type-Options":"nosniff"}});
  } catch (error) {
    return jsonResponse({ error:error.message||"เปิดรูปภาพไม่สำเร็จ" },502);
  }
}

async function handleDownloadAttachment(request, env, attachmentId) {
  const user = await getCurrentUser(request, env);
  await markMaintenanceHead(env, user);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  const attachment = await env.DB.prepare("SELECT * FROM file_attachments WHERE id=?").bind(attachmentId).first();
  if (!attachment) return jsonResponse({ error: "ไม่พบไฟล์แนบ" },404);
  if (attachment.entity_type === "work_record") {
    const record = await env.DB.prepare("SELECT area,created_by,responsible_user_id FROM work_records WHERE id=?").bind(attachment.entity_id).first();
    if (!workRecordAllowed(user, await blockedDepartments(env, user), record)) return jsonResponse({ error: DEPARTMENT_DENIED },403);
  }

  if (attachment.entity_type === "document") {
    const document = await env.DB.prepare("SELECT uploaded_by,access_level FROM documents WHERE id=?").bind(attachment.entity_id).first();
    if (!document) return jsonResponse({ error: "ไม่พบทะเบียนเอกสาร" },404);
    const deniedPrivate = document.access_level === "private" && document.uploaded_by !== user.id && !isAdmin(user);
    const deniedAdmin = document.access_level === "admin" && !isAdmin(user);
    const support = await env.DB.prepare("SELECT id FROM budget_supporting_documents WHERE native_document_id=?").bind(attachment.entity_id).first();
    if (support ? !await canAccessBudgetSupportingDocument(env,user,support.id) : deniedPrivate || deniedAdmin) return jsonResponse({ error: "ไม่มีสิทธิ์เปิดไฟล์นี้" },403);
  }
  if (attachment.entity_type.startsWith("maintenance_")) {
    const maintenance = attachment.entity_type === "maintenance_update"
      ? await env.DB.prepare(`SELECT m.reported_by,m.assigned_to FROM maintenance_updates x JOIN maintenance_requests m ON m.id=x.request_id WHERE x.id=?`).bind(attachment.entity_id).first()
      : await env.DB.prepare("SELECT reported_by,assigned_to FROM maintenance_requests WHERE id=?").bind(attachment.entity_id).first();
    if (!maintenance) return jsonResponse({ error:"ไม่พบใบแจ้งซ่อม" },404);
    if (!canManageMaintenance(user) && maintenance.reported_by!==user.id && maintenance.assigned_to!==user.id) return jsonResponse({ error:"ไม่มีสิทธิ์เปิดไฟล์นี้" },403);
  }
  if (attachment.entity_type === "project_expense") {
    // หลักฐานการเบิกจ่าย: ผู้ขอ ผู้รับผิดชอบโครงการ และเจ้าหน้าที่การเงิน/ผู้บริหาร
    const expense = await env.DB.prepare("SELECT project_id, created_by FROM project_expenses WHERE id=?").bind(attachment.entity_id).first();
    if (!expense) return jsonResponse({ error: "ไม่พบรายการเบิกจ่าย" },404);
    const allowed = Number(expense.created_by) === Number(user.id) || await isProjectOwner(env, user, expense.project_id) || await canManageProjectFinance(env, user);
    if (!allowed) return jsonResponse({ error: "ไม่มีสิทธิ์เปิดไฟล์นี้" },403);
  }
  let body;
  try { body = await readStoredAttachment(env,attachment); }
  catch (error) { return jsonResponse({ error:error.message||"เปิดไฟล์ไม่สำเร็จ" },502); }
  const asciiName = attachment.file_name.replace(/[^A-Za-z0-9._-]/g,"_");
  return new Response(body,{headers:{
    "Content-Type":attachment.mime_type,
    "Content-Length":String(attachment.file_size),
    "Content-Disposition":`inline; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(attachment.file_name)}`,
    "Cache-Control":"private, max-age=300",
    "X-Content-Type-Options":"nosniff",
  }});
}

async function handleStorageStatus(request, env) {
  const user = await getCurrentUser(request, env);
  if (!isAdmin(user)) return jsonResponse({ error: "ไม่มีสิทธิ์ตรวจสอบการจัดเก็บไฟล์" }, 403);
  const provider = getFileStorageProvider(env);
  const driveError = provider === "drive" ? requireDriveConfig(env) : null;
  return jsonResponse({
    provider,
    configured: provider === "drive" ? !driveError : !!env.FILES,
    drive_account: provider === "drive" ? "bbdschool2016@gmail.com" : null,
    missing: driveError ? driveError.replace("ยังไม่ได้ตั้งค่า Google Drive: ", "").split(", ") : [],
  });
}

// ---------- สถานะระบบสำหรับผู้บริหาร/ผู้ดูแลระบบ ----------
const DEFAULT_D1_DATABASE_LIMIT_BYTES = 10 * 1024 * 1024 * 1024; // แผน Workers Paid: 10 GB ต่อฐานข้อมูล
const DEFAULT_R2_FREE_LIMIT_BYTES = 10 * 1024 * 1024 * 1024;

function numericEnv(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function usagePercent(used, limit) {
  if (used == null || limit == null) return null;
  if (!Number.isFinite(Number(used)) || !Number.isFinite(Number(limit)) || Number(limit) <= 0) return null;
  return Math.max(0, Math.min(100, (Number(used) / Number(limit)) * 100));
}

function usageLevel(percent) {
  if (!Number.isFinite(percent)) return "unknown";
  if (percent >= 95) return "critical";
  if (percent >= 85) return "danger";
  if (percent >= 70) return "warning";
  return "healthy";
}

async function inspectGoogleDrive(env) {
  const configError = requireDriveConfig(env);
  if (configError) {
    return {
      configured: false,
      reachable: false,
      status: "critical",
      missing: configError.replace("ยังไม่ได้ตั้งค่า Google Drive: ", "").split(", "),
    };
  }
  try {
    const accessToken = await getGoogleDriveAccessToken(env);
    const folder = await googleDriveRequest(accessToken, `/files/${encodeURIComponent(String(env.GOOGLE_DRIVE_FOLDER_ID))}?fields=id,name,trashed`)
      .then((response) => response.json());
    // OAuth แบบ drive.file บางชุดอ่านโควตารวมไม่ได้ แต่ยังอัปโหลด/เปิดไฟล์ในโฟลเดอร์ที่อนุญาตได้
    const about = await googleDriveRequest(accessToken, "/about?fields=storageQuota,user(displayName,emailAddress)")
      .then((response) => response.json()).catch(() => null);
    const used = about?.storageQuota?.usage == null ? null : Number(about.storageQuota.usage);
    const limit = about?.storageQuota?.limit == null ? null : Number(about.storageQuota.limit);
    const percent = usagePercent(used, limit);
    return {
      configured: true,
      reachable: !folder?.trashed,
      status: folder?.trashed ? "critical" : usageLevel(percent) === "unknown" ? "healthy" : usageLevel(percent),
      account: about?.user?.emailAddress || "bbdschool2016@gmail.com",
      folder_name: folder?.name || null,
      folder_trashed: !!folder?.trashed,
      used_bytes: Number.isFinite(used) ? used : null,
      limit_bytes: Number.isFinite(limit) && limit > 0 ? limit : null,
      percent,
      quota_available: !!about?.storageQuota,
    };
  } catch (error) {
    return {
      configured: true,
      reachable: false,
      status: "critical",
      error: cleanText(error?.message || error, 300) || "ตรวจสอบ Google Drive ไม่สำเร็จ",
    };
  }
}

async function handleSystemStatus(request, env) {
  const user = await getCurrentUser(request, env);
  if (!isAdmin(user)) return jsonResponse({ error: "ไม่มีสิทธิ์เข้าถึงสถานะระบบ" }, 403);

  const startedAt = Date.now();
  await ensureLineSchema(env);
  const d1Limit = numericEnv(env.D1_DATABASE_LIMIT_BYTES, DEFAULT_D1_DATABASE_LIMIT_BYTES);
  const r2Limit = numericEnv(env.R2_STORAGE_LIMIT_BYTES, DEFAULT_R2_FREE_LIMIT_BYTES);

  await ensureLineFeedSchema(env).catch(()=>{});
  const [d1Probe, countsResult, attachmentResult, selectedTarget, lineDeliveryResult, googleDrive, feedRun, feedTotals, linkedResult, schemaRow, r2Probe] = await Promise.all([
    env.DB.prepare("SELECT datetime('now') AS database_time").all(),
    env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM students) AS students,
      (SELECT COUNT(*) FROM projects) AS projects,
      (SELECT COUNT(*) FROM documents) AS documents,
      (SELECT COUNT(*) FROM audit_logs) AS audit_logs,
      (SELECT COUNT(*) FROM maintenance_requests) AS maintenance_requests,
      (SELECT COUNT(*) FROM inventory_items) AS inventory_items,
      (SELECT COUNT(*) FROM project_expenses WHERE workflow_version=2) AS budget_requests`).first(),
    env.DB.prepare(`SELECT
      COUNT(*) AS total_files,
      COALESCE(SUM(file_size),0) AS total_bytes,
      COALESCE(SUM(CASE WHEN storage_provider='drive' THEN 1 ELSE 0 END),0) AS drive_files,
      COALESCE(SUM(CASE WHEN storage_provider='drive' THEN file_size ELSE 0 END),0) AS drive_bytes,
      COALESCE(SUM(CASE WHEN COALESCE(storage_provider,'r2')='r2' THEN 1 ELSE 0 END),0) AS r2_files,
      COALESCE(SUM(CASE WHEN COALESCE(storage_provider,'r2')='r2' THEN file_size ELSE 0 END),0) AS r2_bytes
      FROM file_attachments`).first(),
    getSelectedLineTarget(env),
    env.DB.prepare(`SELECT
      COALESCE(SUM(CASE WHEN delivery_status='sent' THEN 1 ELSE 0 END),0) AS sent,
      COALESCE(SUM(CASE WHEN delivery_status IN ('failed','quota_exhausted') THEN 1 ELSE 0 END),0) AS failed,
      MAX(CASE WHEN delivery_status IN ('failed','quota_exhausted') THEN created_at END) AS last_failed_at
      FROM maintenance_notifications WHERE created_at >= datetime('now','-30 days')`).first(),
    inspectGoogleDrive(env),
    env.DB.prepare("SELECT * FROM line_feed_runs WHERE id=1").first().catch(()=>null),
    env.DB.prepare(`SELECT COALESCE(SUM(status='sent'),0) sent,COALESCE(SUM(status='failed'),0) failed FROM line_feed_sent WHERE created_at>=datetime('now','-30 days')`).first().catch(()=>null),
    env.DB.prepare(`SELECT COUNT(*) linked,(SELECT COUNT(*) FROM users WHERE status='active' AND role IS NOT NULL AND deleted_at IS NULL) active FROM line_user_links l JOIN users u ON u.id=l.user_id WHERE l.status='active' AND u.status='active'`).first().catch(()=>null),
    env.DB.prepare("SELECT setting_value,updated_at FROM system_settings WHERE setting_key='registry_schema_version'").first().catch(()=>null),
    env.FILES ? env.FILES.list({ limit: 1 }).then(()=>true).catch(()=>false) : Promise.resolve(false),
  ]);
  let procurementCount = null;
  try { procurementCount = Number((await env.DB.prepare("SELECT COUNT(*) n FROM procurement_cases").first())?.n || 0); } catch { procurementCount = null; }

  const d1BytesRaw = d1Probe?.meta?.size_after == null ? null : Number(d1Probe.meta.size_after);
  const d1Bytes = Number.isFinite(d1BytesRaw) && d1BytesRaw >= 0 ? d1BytesRaw : null;
  const d1Percent = usagePercent(d1Bytes, d1Limit);
  const r2Bytes = Number(attachmentResult?.r2_bytes || 0);
  const r2Percent = usagePercent(r2Bytes, r2Limit);
  // ตอนนี้แจ้งเตือนส่งรายบุคคลเป็นหลัก (กลุ่ม LINE ไม่จำเป็นแล้ว) จึงต้องการแค่ Channel secret + token
  const lineConfigured = !!(env.LINE_CHANNEL_SECRET && env.LINE_CHANNEL_ACCESS_TOKEN);
  const lineMetrics = lineConfigured
    ? await getLineDeliveryMetrics(env, selectedTarget || { target_type:"user" }).catch(() => ({ recipient_count:null,monthly_usage:null,monthly_limit:null,remaining:null }))
    : { recipient_count:null,monthly_usage:null,monthly_limit:null,remaining:null };
  const generalHeads = await generalHeadUserIds(env);
  const feedAgeMinutes = feedRun?.finished_at ? (Date.now() - Date.parse(String(feedRun.finished_at).replace(" ","T")+"Z")) / 60000 : null;
  const linePercent = usagePercent(lineMetrics.monthly_usage, lineMetrics.monthly_limit);

  const services = {
    worker: {
      status: "healthy",
      reachable: true,
      plan: "Workers Paid",
      request_usage_available: false,
      request_monthly_included: numericEnv(env.WORKERS_MONTHLY_REQUEST_INCLUDED, 10000000),
      version_id: env.CF_VERSION_METADATA?.id || null,
      version_tag: env.CF_VERSION_METADATA?.tag || null,
      schema_version: schemaRow?.setting_value || null,
      schema_updated_at: schemaRow?.updated_at || null,
      note: "จำนวน Request และข้อผิดพลาดจริงตรวจสอบจาก Cloudflare Dashboard",
    },
    jobs: {
      status: !lineConfigured ? "unknown" : feedAgeMinutes === null ? "warning" : feedAgeMinutes > 10 ? "warning" : "healthy",
      cron: "ทุก 2 นาที",
      last_trigger: feedRun?.trigger || null,
      last_finished_at: feedRun?.finished_at || null,
      minutes_since: feedAgeMinutes === null ? null : Math.round(feedAgeMinutes),
      users_checked: feedRun?.users_checked ?? null,
      messages_sent: feedRun?.messages_sent ?? null,
      note: feedRun?.note || null,
    },
    d1: {
      status: usageLevel(d1Percent) === "unknown" ? "healthy" : usageLevel(d1Percent),
      reachable: true,
      database_time: d1Probe?.results?.[0]?.database_time || null,
      used_bytes: d1Bytes,
      limit_bytes: d1Limit,
      percent: d1Percent,
      usage_available: d1Bytes !== null,
      counts: countsResult || {},
    },
    storage: {
      provider: getFileStorageProvider(env),
      total_files: Number(attachmentResult?.total_files || 0),
      total_bytes: Number(attachmentResult?.total_bytes || 0),
    },
    drive: {
      ...googleDrive,
      registered_files: Number(attachmentResult?.drive_files || 0),
      registered_bytes: Number(attachmentResult?.drive_bytes || 0),
    },
    r2: {
      configured: !!env.FILES,
      reachable: r2Probe,
      bucket: env.FILES ? "banpadeng-school-files" : null,
      status: !env.FILES ? "warning" : !r2Probe ? "critical" : usageLevel(r2Percent) === "unknown" ? "healthy" : usageLevel(r2Percent),
      registered_files: Number(attachmentResult?.r2_files || 0),
      registered_bytes: r2Bytes,
      limit_bytes: r2Limit,
      percent: r2Percent,
      note: "เก็บรูปแจ้งซ่อม · ยอดใช้คิดจากขนาดไฟล์ในทะเบียน ฟรี 10 GB ต่อเดือน",
    },
    line: {
      configured: lineConfigured,
      reachable: lineConfigured && lineMetrics.monthly_usage !== null,
      status: !lineConfigured ? "critical" : usageLevel(linePercent) === "unknown" ? "warning" : usageLevel(linePercent),
      target_name: selectedTarget?.display_name || null,
      target_type: selectedTarget?.target_type || null,
      linked_users: Number(linkedResult?.linked || 0),
      active_users: Number(linkedResult?.active || 0),
      maintenance_to_head: generalHeads.length > 0,
      feed_sent_30d: Number(feedTotals?.sent || 0),
      feed_failed_30d: Number(feedTotals?.failed || 0),
      recipient_count: lineMetrics.recipient_count,
      monthly_usage: lineMetrics.monthly_usage,
      monthly_limit: lineMetrics.monthly_limit,
      remaining: lineMetrics.remaining,
      percent: linePercent,
      sent_30d: Number(lineDeliveryResult?.sent || 0),
      failed_30d: Number(lineDeliveryResult?.failed || 0),
      last_failed_at: lineDeliveryResult?.last_failed_at || null,
    },
  };

  services.d1.counts.procurement_cases = procurementCount;
  const states = [services.d1.status, services.drive.status, services.line.status, services.r2.status, services.jobs.status];
  const overall = states.includes("critical") ? "critical"
    : states.some((state) => state === "danger" || state === "warning") ? "warning" : "healthy";

  return jsonResponse({
    generated_at: new Date().toISOString(),
    response_time_ms: Date.now() - startedAt,
    overall,
    thresholds: { warning: 70, danger: 85, critical: 95 },
    services,
  }, 200, { "Cache-Control": "no-store" });
}

// ---------- เอกสารและการสำรองข้อมูล (ทะเบียนเมทาดาทา/ส่งออกข้อมูล) ----------
async function findDocumentDuplicates(env, user, { title, department, documentType, excludeId = 0 }) {
  const normalizedTitle = cleanText(title, 200);
  if (!normalizedTitle || !department) return [];
  const { results } = await env.DB.prepare(`SELECT d.id,d.title,COALESCE(d.management_area,d.department) AS department,d.document_type,d.file_name,d.updated_at,u.full_name AS uploader_name
    FROM documents d LEFT JOIN users u ON u.id=d.uploaded_by
    WHERE d.id<>? AND lower(trim(d.title))=lower(trim(?)) AND COALESCE(d.management_area,d.department)=?
      AND lower(trim(COALESCE(d.document_type,'')))=lower(trim(COALESCE(?,'')))
      AND COALESCE(d.record_status,'active')='active'
      AND (d.access_level='staff' OR d.uploaded_by=? OR (?=1 AND d.access_level IN ('private','admin')))
    ORDER BY d.updated_at DESC LIMIT 10`)
    .bind(excludeId,normalizedTitle,department,cleanText(documentType,120) || "",user.id,isAdmin(user) ? 1 : 0).all();
  return results;
}

async function handleFindDocumentDuplicates(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
  const params = new URL(request.url).searchParams;
  const department = params.get("department") || "";
  const documentDepartments = [...DEPARTMENTS,"student-support","admin"];
  if (!documentDepartments.includes(department)) return jsonResponse({ duplicates: [] });
  const duplicates = await findDocumentDuplicates(env,user,{
    title:params.get("title"),department,documentType:params.get("document_type"),excludeId:Number(params.get("exclude_id")) || 0,
  });
  return jsonResponse({ duplicates });
}

// แบบฟอร์มกลางที่ระบบนำขึ้น "เอกสารและคลังไฟล์" ให้บุคลากรดาวน์โหลด (ทำครั้งเดียว ถ้ามีแล้วข้าม)
const SEEDED_FORMS = [{ path: "/forms/memo-procurement-request.pdf", file: "แบบบันทึกขออนุมัติดำเนินโครงการและขออนุมัติใช้เงินโรงเรียน.pdf",
  title: "แบบบันทึกข้อความ ขออนุมัติดำเนินโครงการและขออนุมัติใช้เงินโรงเรียน (จัดซื้อ/จัดจ้าง)", department: "budget", type: "แบบฟอร์ม",
  keywords: "แบบฟอร์ม จัดซื้อ จัดจ้าง ขออนุมัติ ใช้เงิน บันทึกข้อความ พัสดุ" },
  { path: "/forms/padeng-model-report.pdf", file: "แบบรายงานผลการจัดกิจกรรม ป่าเด็งโมเดล (PADENG MODEL).pdf",
    title: "แบบรายงานผลการจัดกิจกรรม ป่าเด็งโมเดล (PADENG MODEL) — PDF", department: "academic", type: "แบบฟอร์ม",
    keywords: "แบบฟอร์ม ป่าเด็งโมเดล PADENG MODEL รายงานผลการจัดกิจกรรม วิชาการ" },
  { path: "/forms/padeng-model-report.docx", file: "แบบรายงานผลการจัดกิจกรรม ป่าเด็งโมเดล (PADENG MODEL).docx",
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    title: "แบบรายงานผลการจัดกิจกรรม ป่าเด็งโมเดล (PADENG MODEL) — Word", department: "academic", type: "แบบฟอร์ม",
    keywords: "แบบฟอร์ม ป่าเด็งโมเดล PADENG MODEL รายงานผลการจัดกิจกรรม วิชาการ docx word" }];
const seededFormsDone = new WeakSet();
async function seedFormDocuments(env) {
  if (seededFormsDone.has(env.DB) || !env.ASSETS) return;
  for (const form of SEEDED_FORMS) {
    const exists = await env.DB.prepare("SELECT d.id,a.id attachment_id FROM documents d LEFT JOIN file_attachments a ON a.entity_type='document' AND a.entity_id=d.id WHERE d.title=? AND d.document_type=? AND COALESCE(d.record_status,'active')<>'archived' LIMIT 1").bind(form.title, form.type).first();
    if (exists?.attachment_id) continue;
    const owner = await env.DB.prepare("SELECT id FROM users WHERE role='superadmin' AND status='active' AND deleted_at IS NULL ORDER BY id LIMIT 1").first();
    if (!owner || requireDriveConfig(env)) return;
    const asset = await env.ASSETS.fetch(new Request("https://assets.local" + form.path));
    if (!asset.ok) continue;
    const bytes = await asset.arrayBuffer();
    let id = exists?.id;
    if (!id) id = (await env.DB.prepare(`INSERT INTO documents(title,department,management_area,document_type,keywords,access_level,uploaded_by,record_status,upload_status)
      VALUES(?,?,?,?,?,'staff',?,'active','uploading')`).bind(form.title, storedDepartment(form.department), managementArea(form.department), form.type, form.keywords, owner.id).run()).meta.last_row_id;
    const mime = form.mime || "application/pdf";
    const file = new File([bytes], form.file, { type: mime });
    const drive = await uploadToGoogleDrive(env, file, "document", id, form.file, mime);
    const attachmentId = (await env.DB.prepare(`INSERT INTO file_attachments(entity_type,entity_id,object_key,file_name,mime_type,file_size,uploaded_by,storage_provider,drive_file_id,drive_web_url,file_hash)
      VALUES('document',?,?,?,?,?,?,'drive',?,?,?)`).bind(id, `drive/${crypto.randomUUID()}`, form.file, mime, bytes.byteLength, owner.id, drive?.id || null, drive?.webViewLink || null, await hashManagedFile(file)).run()).meta.last_row_id;
    await env.DB.prepare("UPDATE documents SET upload_status='success',upload_error=NULL,file_name=?,mime_type=?,file_size=?,file_url=?,attachment_updated_at=datetime('now'),updated_at=datetime('now') WHERE id=?").bind(form.file, mime, bytes.byteLength, `/api/attachments/${attachmentId}`, id).run();
  }
  seededFormsDone.add(env.DB);
}

const FORM_DOCUMENT_TYPE = "แบบฟอร์ม";
const canManageForms = (user) => isAdmin(user) || user?.role === "staff";

async function handleListDocuments(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  await ensureExtendedSchema(env);
  await seedFormDocuments(env).catch((error) => console.error("seed forms", error));
  const params = new URL(request.url).searchParams;
  const q = cleanText(params.get("q"),100) || "";
  const view = params.get("view") === "archive" ? "archive" : "active";
  const formsOnly = params.get("forms") === "1";
  const { results } = await env.DB.prepare(`SELECT d.*,COALESCE(d.management_area,d.department) AS effective_department,u.full_name AS uploader_name,
      a.id AS attachment_id,a.storage_provider,a.created_at AS attachment_created_at,a.storage_error,a.file_hash,
      (SELECT d2.id FROM documents d2
       WHERE d2.id<d.id AND lower(trim(d2.title))=lower(trim(d.title))
         AND COALESCE(d2.management_area,d2.department)=COALESCE(d.management_area,d.department)
         AND lower(trim(COALESCE(d2.document_type,'')))=lower(trim(COALESCE(d.document_type,'')))
         AND COALESCE(d2.record_status,'active')='active' ORDER BY d2.id LIMIT 1) AS duplicate_candidate_id
    FROM documents d
    LEFT JOIN users u ON u.id=d.uploaded_by
    LEFT JOIN file_attachments a ON a.entity_type='document' AND a.entity_id=d.id
    WHERE (? = '' OR d.title LIKE '%'||?||'%' OR d.keywords LIKE '%'||?||'%')
      AND (d.access_level='staff' OR d.uploaded_by=? OR (?=1 AND d.access_level IN ('private','admin')))
      AND ((?='active' AND COALESCE(d.record_status,'active')='active')
        OR (?='archive' AND COALESCE(d.record_status,'active') IN ('archived','duplicate')))
      AND (?=0 OR d.document_type=?)
    ORDER BY ${formsOnly ? "d.title" : "d.updated_at DESC"}`).bind(q,q,q,user.id,isAdmin(user) ? 1 : 0,view,view,formsOnly ? 1 : 0,FORM_DOCUMENT_TYPE).all();
  const canArchive = isAdmin(user) || user.role === "staff";
  const documents = results.map((row) => ({
    ...row, department: row.effective_department,
    can_manage_file: row.uploaded_by === user.id || isAdmin(user) || user.role === "staff",
    can_archive: canArchive,
  }));
  const counts = await env.DB.prepare(`SELECT
      SUM(CASE WHEN COALESCE(record_status,'active')='active' THEN 1 ELSE 0 END) AS active,
      SUM(CASE WHEN COALESCE(record_status,'active')='active' AND file_url IS NOT NULL THEN 1 ELSE 0 END) AS with_file,
      SUM(CASE WHEN COALESCE(record_status,'active')='active' AND file_url IS NULL THEN 1 ELSE 0 END) AS without_file,
      SUM(CASE WHEN COALESCE(record_status,'active') IN ('archived','duplicate') THEN 1 ELSE 0 END) AS archive
    FROM documents WHERE access_level='staff' OR uploaded_by=? OR (?=1 AND access_level IN ('private','admin'))`)
    .bind(user.id,isAdmin(user) ? 1 : 0).first();
  return jsonResponse({ documents, counts, view, can_manage_forms: canManageForms(user) });
}
async function handleCreateDocument(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  await ensureExtendedSchema(env);
  const body = await request.json().catch(() => null);
  if (!canManageForms(user)) return jsonResponse({ error: "เพิ่มแบบฟอร์มได้เฉพาะผู้ดูแลระบบและเจ้าหน้าที่" }, 403);
  const documentDepartments = [...DEPARTMENTS, "student-support", "admin"];
  if (!body || !cleanText(body.title, 200) || !documentDepartments.includes(body.department)) return jsonResponse({ error: "กรุณาระบุชื่อเอกสารและฝ่ายงานให้ถูกต้อง" }, 400);
  const accessLevel = ["private", "staff", "admin"].includes(body.access_level) ? body.access_level : "staff";
  const duplicates = await findDocumentDuplicates(env,user,{
    title:body.title,department:body.department,documentType:body.document_type,
  });
  if (duplicates.length && body.allow_duplicate !== true) {
    return jsonResponse({ error:"พบทะเบียนเอกสารที่มีชื่อ ฝ่ายงาน และประเภทเดียวกัน",code:"duplicate_document",duplicates },409);
  }
  const result = await env.DB.prepare(`INSERT INTO documents
    (title, department, management_area, academic_year_id, project_id, document_type, keywords, file_name, file_url, mime_type, file_size, access_level, uploaded_by,record_status,upload_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, NULL, ?, ?,'active','none')`).bind(cleanText(body.title, 200), storedDepartment(body.department), managementArea(body.department), body.academic_year_id || null, body.project_id || null,
      cleanText(body.document_type, 120), cleanText(body.keywords, 500), accessLevel, user.id).run();
  await writeAuditLog(env,user,"create","document",result.meta.last_row_id,{ title:cleanText(body.title,200),department:body.department,duplicate_warning_acknowledged:duplicates.length>0 },request);
  return jsonResponse({ id: result.meta.last_row_id, duplicate_warning_acknowledged:duplicates.length>0 }, 201);
}

async function handleUpdateDocumentWorkflow(request, env, documentId) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error:"กรุณาเข้าสู่ระบบ" },401);
  if (!(isAdmin(user) || user.role === "staff")) return jsonResponse({ error:"ไม่มีสิทธิ์จัดเก็บหรือกู้คืนทะเบียนเอกสาร" },403);
  const document = await env.DB.prepare("SELECT * FROM documents WHERE id=?").bind(documentId).first();
  if (!document) return jsonResponse({ error:"ไม่พบทะเบียนเอกสาร" },404);
  const body = await request.json().catch(()=>null);
  const action = body?.action;
  if (action === "restore") {
    await env.DB.prepare(`UPDATE documents SET record_status='active',duplicate_of_id=NULL,archived_at=NULL,archive_reason=NULL,updated_at=datetime('now') WHERE id=?`).bind(documentId).run();
  } else if (action === "archive") {
    await env.DB.prepare(`UPDATE documents SET record_status='archived',duplicate_of_id=NULL,archived_at=datetime('now'),archive_reason=?,updated_at=datetime('now') WHERE id=?`)
      .bind(cleanText(body.reason,300) || "จัดเก็บจากหน้าคลังเอกสาร",documentId).run();
  } else if (action === "edit") {
    const departments = [...DEPARTMENTS, "student-support", "admin"];
    if (!cleanText(body.title, 200) || !departments.includes(body.department)) return jsonResponse({ error:"กรุณาระบุชื่อแบบฟอร์มและฝ่ายงานให้ถูกต้อง" },400);
    await env.DB.prepare("UPDATE documents SET title=?,department=?,management_area=?,keywords=?,updated_at=datetime('now') WHERE id=?")
      .bind(cleanText(body.title,200),storedDepartment(body.department),managementArea(body.department),cleanText(body.keywords,500),documentId).run();
  } else if (action === "mark_duplicate") {
    const duplicateOfId = Number(body.duplicate_of_id);
    if (!Number.isInteger(duplicateOfId) || duplicateOfId <= 0 || duplicateOfId === documentId) return jsonResponse({ error:"กรุณาระบุรายการต้นฉบับให้ถูกต้อง" },400);
    const original = await env.DB.prepare("SELECT id FROM documents WHERE id=? AND COALESCE(record_status,'active')='active'").bind(duplicateOfId).first();
    if (!original) return jsonResponse({ error:"ไม่พบรายการต้นฉบับที่ใช้งานอยู่" },404);
    await env.DB.prepare(`UPDATE documents SET record_status='duplicate',duplicate_of_id=?,archived_at=datetime('now'),archive_reason=?,updated_at=datetime('now') WHERE id=?`)
      .bind(duplicateOfId,cleanText(body.reason,300) || `รายการซ้ำกับทะเบียนเลขที่ ${duplicateOfId}`,documentId).run();
  } else {
    return jsonResponse({ error:"คำสั่งจัดการทะเบียนเอกสารไม่ถูกต้อง" },400);
  }
  await writeAuditLog(env,user,action,"document",documentId,{ duplicate_of_id:Number(body?.duplicate_of_id) || null,reason:cleanText(body?.reason,300) },request);
  return jsonResponse({ ok:true });
}
async function handleSecurityOverview(request, env) {
  const user = await getCurrentUser(request, env);
  if (!isAdmin(user)) return jsonResponse({ error: "ไม่มีสิทธิ์เข้าถึงข้อมูลความปลอดภัย" }, 403);
  await ensureExtendedSchema(env);
  const tables = ["users", "students", "personnel_records", "projects", "project_expenses", "inventory_items", "inventory_transactions", "student_support_cases", "work_records", "documents", "file_attachments", "audit_logs"];
  const counts = {};
  for (const table of tables) counts[table] = (await env.DB.prepare(`SELECT COUNT(*) AS count FROM ${table}`).first()).count;
  const { results: logs } = await env.DB.prepare(`SELECT a.*, u.full_name FROM audit_logs a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.created_at DESC LIMIT 50`).all();
  return jsonResponse({ counts, logs, backup: user.role === "superadmin" ? await getBackupOverview(env) : null }, 200, { "Cache-Control": "private, no-store" });
}

// ---------- /api/overview (GET) — ภาพรวมสำหรับหน้าแดชบอร์ด ----------
// These independent statistics no longer delay the first overview render.
async function loadOverviewDetails(env, user) {
  const [substitute_summary, attendance_summary, student_transfer_summary] = await Promise.all([
    user.role === "viewer" ? Promise.resolve(null) : substituteDashboardSummary(env, user).catch(() => null),
    attendanceDashboard(env).catch(error => { console.error("attendance summary", error); return null; }),
    transferSummary(env),
  ]);
  return {details_pending:false, substitute_summary, attendance_summary, student_transfer_summary};
}
async function handleOverview(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);

  const yearParam = new URL(request.url).searchParams.get("fiscal_year");
  const budgetFiscalYear = !yearParam || yearParam === "all" ? null : Number(yearParam);
  if (budgetFiscalYear !== null && (!Number.isInteger(budgetFiscalYear) || budgetFiscalYear < 2500 || budgetFiscalYear > 3000)) {
    return jsonResponse({ error: "ปีงบประมาณไม่ถูกต้อง" }, 400);
  }
  const section = new URL(request.url).searchParams.get("section") || "all";
  if (!["all", "core", "details"].includes(section)) return jsonResponse({error:"ส่วนข้อมูลไม่ถูกต้อง"},400);
  if (section === "details") {
    return jsonResponse(await loadOverviewDetails(env, user), 200, {"Cache-Control":"no-store"});
  }
  await Promise.all([ensurePersonnelData(env), ensureAcademicData(env)]);
  await ensureDashboardRevision(env);
  if (typeof env.DB.withSession === "function") env = { ...env, DB: env.DB.withSession("first-primary") };
  const dataRevision = await dashboardRevision(env);

  // Finish lazy schema setup before batching reads; a batch must not race migrations.
  const activity = await dashboardActivitySummary(env, budgetFiscalYear);
  const currentAcademicPeriod = await getCurrentAcademicPeriod(env);
  const [rows, financialRows, details] = await Promise.all([
    env.DB.batch([
    env.DB.prepare(
    "SELECT COUNT(*) as count FROM students WHERE status = 'enrolled'"
  ),
    env.DB.prepare(
    "SELECT COUNT(*) as count FROM personnel_records WHERE status = 'active'"
  ),
    env.DB.prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'open'"),
    env.DB.prepare(
    "SELECT COUNT(*) as count FROM tasks WHERE status = 'open' AND due_date IS NOT NULL AND due_date < date('now','+7 hours')"
  ),
    env.DB.prepare(
    `SELECT COUNT(*) as count FROM projects WHERE status = 'ongoing' AND ${projectVisibility(user,'projects').sql}`
  ).bind(...projectVisibility(user,'projects').values),
    env.DB.prepare(
    `SELECT COUNT(*) AS count, COALESCE(SUM(CAST(ROUND(amount*100+0.000001) AS INTEGER)), 0)/100.0 AS total_amount
     FROM project_expenses WHERE status IN ('pending','approved') AND (? IS NULL OR fiscal_year=?)`
  ).bind(budgetFiscalYear,budgetFiscalYear),
    env.DB.prepare(`SELECT
    SUM(CASE WHEN status='active' AND minimum_quantity > 0 AND current_quantity <= minimum_quantity THEN 1 ELSE 0 END) AS low_stock_count,
    SUM(CASE WHEN status IN ('repair','lost') OR item_condition IN ('damaged','lost') THEN 1 ELSE 0 END) AS attention_count
    FROM inventory_items`),
    env.DB.prepare(`SELECT COUNT(*) AS count FROM inventory_transactions b
    WHERE b.transaction_type='borrow' AND b.due_date IS NOT NULL AND b.due_date < date('now','+7 hours')
      AND b.quantity > COALESCE((SELECT SUM(r.quantity) FROM inventory_transactions r
        WHERE r.transaction_type='return' AND r.related_transaction_id=b.id),0)`),
    env.DB.prepare(
    `SELECT COALESCE(management_area,department) AS department,
            COUNT(*) AS project_count,
            ROUND(AVG(progress_percent), 0) AS average_progress,
            COALESCE(SUM(budget_amount), 0) AS total_budget,
            COALESCE(SUM((SELECT COALESCE(SUM(e.amount),0) FROM project_expenses e WHERE e.project_id=projects.id AND e.status='paid')), 0) AS spent_budget
     FROM projects WHERE (? IS NULL OR fiscal_year=?) AND ${projectVisibility(user,'projects').sql}
     GROUP BY COALESCE(management_area,department)`
  ).bind(budgetFiscalYear,budgetFiscalYear,...projectVisibility(user,'projects').values),
    env.DB.prepare(
    `SELECT p.id, COALESCE(p.management_area,p.department) AS department, p.name, p.status, p.progress_percent, p.fiscal_year,
            COALESCE(p.budget_amount, 0) AS budget_amount,
            COALESCE((SELECT SUM(e.amount) FROM project_expenses e WHERE e.project_id=p.id AND e.status='paid'),0) AS spent_amount,
            COALESCE(p.budget_amount, 0) - COALESCE((SELECT SUM(e.amount) FROM project_expenses e WHERE e.project_id=p.id AND e.status='paid'),0) AS remaining_amount,
            y.label AS academic_year_label,
            GROUP_CONCAT(u.full_name, ', ') AS owner_names
     FROM projects p
     LEFT JOIN academic_years y ON y.id = p.academic_year_id
     LEFT JOIN project_owners po ON po.project_id = p.id
     LEFT JOIN users u ON u.id = po.user_id
     WHERE (? IS NULL OR p.fiscal_year=?) AND ${projectVisibility(user).sql}
     GROUP BY p.id
     ORDER BY CASE COALESCE(p.management_area,p.department)
                WHEN 'academic' THEN 1 WHEN 'early_childhood' THEN 2 WHEN 'budget' THEN 3
                WHEN 'personnel' THEN 4 WHEN 'general' THEN 5 ELSE 6 END,
              CASE p.status WHEN 'ongoing' THEN 1 WHEN 'completed' THEN 2 ELSE 3 END,
              p.name`
  ).bind(budgetFiscalYear,budgetFiscalYear,...projectVisibility(user).values),
    env.DB.prepare(
    `SELECT full_name, license_expiry_date,
            CAST(julianday(license_expiry_date) - julianday(date('now','+7 hours')) AS INTEGER) AS days_remaining
     FROM personnel_records
     WHERE status = 'active'
       AND license_expiry_date IS NOT NULL
     ORDER BY days_remaining ASC, full_name ASC`
  )
    ]),
    projectFinancialRows(env, budgetFiscalYear),
    section === "core" ? Promise.resolve({details_pending:true, substitute_summary:null, attendance_summary:null, student_transfer_summary:null}) : loadOverviewDetails(env, user),
  ]);
  const [{results:[studentsEnrolled]}, {results:[staffCount]}, {results:[openTasks]}, {results:[overdueTasks]}, {results:[ongoingProjects]}, {results:[pendingProjectExpenses]}, {results:[inventoryAlerts]}, {results:[overdueInventoryBorrows]}, {results:departmentRows}, {results:projectBudgetRows}, {results:licensesExpiring}] = rows;

  const financials=await visibleFinancialRows(env,user,financialRows);
  const financeById=new Map(financials.map(p=>[p.id,p]));
  for(const p of projectBudgetRows) Object.assign(p,financeById.get(p.id));
  const departmentMap = Object.fromEntries(DEPARTMENTS.map(department=>{
    const totals=financialTotals(financials.filter(p=>p.department===department));
    return [department,{...departmentRows.find(r=>r.department===department),project_count:totals.project_count,total_budget:totals.total_amount,spent_budget:totals.spent_amount}];
  }));
  const departmentSummary = DEPARTMENTS.map((department) => {
    const row = departmentMap[department];
    return {
      department,
      project_count: Number(row?.project_count || 0),
      average_progress: Number(row?.average_progress || 0),
      total_budget: Number(row?.total_budget || 0),
      spent_budget: Number(row?.spent_budget || 0),
      remaining_budget: sumMoney([row?.total_budget||0,-(row?.spent_budget||0)]),
      projects: projectBudgetRows
        .filter((project) => project.department === department)
        .map((project) => ({
          ...project,
          budget_amount: Number(project.budget_amount || 0),
          spent_amount: Number(project.spent_amount || 0),
          remaining_amount: Number(project.remaining_amount || 0),
          progress_percent: Number(project.progress_percent || 0),
        })),
    };
  });

  const totalProjectBudget = sumMoney(departmentSummary.map(row=>row.total_budget));
  const totalProjectSpent = sumMoney(departmentSummary.map(row=>row.spent_budget));

  return jsonResponse({
    data_revision: dataRevision,
    students_enrolled: studentsEnrolled.count,
    staff_count: staffCount.count,
    open_tasks: openTasks.count,
    overdue_tasks: overdueTasks.count,
    ongoing_projects: ongoingProjects.count,
    pending_leave_requests: activity.leave_summary.pending,
    pending_project_expenses: Number(pendingProjectExpenses?.count || 0),
    pending_project_expense_amount: Number(pendingProjectExpenses?.total_amount || 0),
    inventory_low_stock_count: Number(inventoryAlerts?.low_stock_count || 0),
    inventory_attention_count: Number(inventoryAlerts?.attention_count || 0),
    inventory_overdue_borrow_count: Number(overdueInventoryBorrows?.count || 0),
    total_project_budget: totalProjectBudget,
    total_project_spent: totalProjectSpent,
    total_project_remaining: sumMoney([totalProjectBudget,-totalProjectSpent]),
    department_summary: departmentSummary,
    licenses_expiring: user.role === "viewer" ? [] : licensesExpiring,
    current_academic_period: currentAcademicPeriod,
    funding_summary: await projectFundingSummary(env,budgetFiscalYear,financials),
    ...details,
    ...activity,
  },200,{ "Cache-Control": "no-store" });
}

// ---------- /api/students/import (POST) — นำเข้าจาก Excel/CSV แบบ upsert ตามเลขประจำตัว ----------
async function handleImportStudents(request, env) {
  // นำเข้ารายชื่อนักเรียนทำที่ระบบรายงานผลการเรียน (นำเข้าจาก Excel → รายชื่อนักเรียน) ที่เดียว
  return jsonResponse({ error: `นำเข้านักเรียนไม่ได้ที่ระบบนี้ — ${GRADE_OWNED_MESSAGE} (เมนู "นำเข้าจาก Excel" → รายชื่อนักเรียน)` }, 409);
}

// ---------- /api/staff/import (POST) — นำเข้าโปรไฟล์บุคลากรจาก Excel/CSV โดยจับคู่ด้วยอีเมล ----------
async function handleImportStaff(request, env) {
  const user = await getCurrentUser(request, env);
  if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
  if (user.role !== "superadmin") return jsonResponse({ error: "นำเข้าข้อมูลได้เฉพาะผู้ดูแลระบบ (superadmin)" }, 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
  }

  if (!Array.isArray(body.rows) || body.rows.length > 1000) {
    return jsonResponse({ error: "กรุณาส่งข้อมูลครูไม่เกิน 1,000 แถวต่อครั้ง" }, 400);
  }
  await ensurePersonnelData(env);
  const result = await importStaffRows(env, body.rows);
  await writeAuditLog(env, user, "import", "staff", null, {
    created: result.created || 0, updated: result.updated || 0,
    skipped: Array.isArray(result.skipped) ? result.skipped.length : 0,
    submitted: body.rows.length,
  }, request);
  return jsonResponse(result);
}

// ---------- Router ----------
const app = {
  async fetch(request, env, context) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    try {
      // ตรวจสอบการเข้าใช้งาน: สัญญาณเวลาใช้งาน (ก่อนตัวกันโหมดมุมมองบุคคลอื่น) และรายงานของผู้ดูแลระบบ
      if (pathname === "/api/activity/ping" || pathname === "/api/admin/usage") {
        const usageResponse = await handleUsageRoute(request, env, pathname, method);
        if (usageResponse) return usageResponse;
      }
      if ((pathname === "/usage.html" || pathname === "/usage") && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!user) return Response.redirect(new URL("/login.html", url.origin), 302);
        if (user.role !== "superadmin") return Response.redirect(new URL("/dashboard.html", url.origin), 302);
      }
      // โหมดมุมมองบุคคลอื่น (ผู้ดูแลระบบทดสอบการมองเห็น): ดูได้อย่างเดียว ห้ามบันทึกในนามบัญชีอื่น
      // ออกจากระบบระหว่างโหมดนี้ = จบโหมดก่อน แล้วออกจากระบบบัญชีผู้ดูแลตามปกติ
      const writeMethod = !["GET", "HEAD", "OPTIONS"].includes(method);
      if (pathname.startsWith("/api/") && (writeMethod || pathname === "/api/evaluation-link/authorize") || pathname.startsWith("/evaluation-connect")) {
        const acting = await getCurrentUser(request, env).catch(() => null);
        if (acting?.impersonator) {
          if (pathname === "/api/auth/logout") { await endViewAs(env, acting.session_id).catch(() => {}); forgetCurrentUser(request); }
          else if (!writeMethod || !viewAsMayWrite(pathname)) return jsonResponse(VIEW_AS_BLOCKED, 403);
        }
      }
      // ไลบรารีอ่าน PDF/OCR ของหน้าทุนการศึกษา (ไฟล์จาก CDN เสิร์ฟผ่านโดเมนเดียวกัน)
      const vendorResponse = await handleScholarshipVendor(request, pathname, method);
      if (vendorResponse) return vendorResponse;
      if (pathname === "/api/admin/view-as" || pathname === "/api/admin/view-as/candidates") return await handleViewAsRoute(request, env, pathname, method);

      // The independent evaluatesystem Worker owns evaluation screens and mutations.
      if (["/evaluate","/evaluate.html"].includes(pathname)) return Response.redirect(EVALUATION_ORIGIN+"/evaluate",302);
      if (["/evaluation-connect","/evaluation-connect.html","/api/evaluation-link/authorize"].includes(pathname)) {
        await ensureAuthSecuritySchema(env);
        return await handleEvaluationLink(request,env);
      }
      const paDirectoryResponse=await handlePaDirectory(request,env,pathname,method);
      if(paDirectoryResponse)return paDirectoryResponse;
      if (pathname.startsWith("/api/evaluation/")) {
        await ensureAuthSecuritySchema(env);
        const evaluationRead=await handleEvaluationRead(request,env,pathname,method);
        return evaluationRead || jsonResponse({error:"การประเมินย้ายไป evaluatesystem แล้ว",url:EVALUATION_ORIGIN},410);
      }
      // LINE ต้องได้รับ HTTP 200 อย่างรวดเร็ว: ตรวจลายเซ็นและตอบก่อน migration/auth ของ API ภายใน
      if (pathname === "/api/line/webhook" && method === "POST") return await handleLineWebhook(request, env, context);
      if (pathname === "/api/line/webhook") return jsonResponse({ error: "Method not allowed" }, 405, { Allow: "POST" });

      if (pathname.startsWith("/api/auth/") || pathname.startsWith("/api/passkeys")) await ensureAuthSecuritySchema(env);
      if(pathname.startsWith("/api/passkeys")) return await handleSchoolPasskeys(request,env);
      // บัญชีผู้ชมภายนอกใช้ร่วมกันหลายคน: ห้ามเปลี่ยนรหัสผ่านหรือออกจากระบบอุปกรณ์อื่นแทนกัน
      if (/^\/api\/auth\/(change-password|logout-all|sessions)(\/|$)/.test(pathname)) {
        const viewer = await getCurrentUser(request, env).catch(() => null);
        if (viewer?.role === "viewer") return jsonResponse(VIEWER_BLOCKED, 403);
      }
      const passwordResetResponse = await handlePasswordResetRoute(request, env, pathname, method);
      if (passwordResetResponse) return passwordResetResponse;
      if (pathname === "/api/auth/register" && method === "POST") return await handleRegister(request, env);
      if (pathname === "/api/auth/login" && method === "POST") return await handleLogin(request, env);
      if (pathname === "/api/auth/logout" && method === "POST") return await handleLogout(request, env);
      if (pathname === "/api/auth/sessions" || pathname.startsWith("/api/auth/sessions/")) return await handleSessions(request, env, pathname, method);
      if (pathname === "/api/auth/logout-all" && method === "POST") return await handleLogoutAll(request, env);
      if (pathname === "/api/auth/change-password" && method === "POST") return await handleChangePassword(request, env);
      if (pathname === "/api/auth/me" && method === "GET") return await handleMe(request, env);

      // หน้าตั้งค่า LINE เป็นส่วนบริหารระบบ: ป้องกันตั้งแต่ก่อนเสิร์ฟไฟล์หน้าเว็บ
      if ((pathname === "/line-settings.html" || pathname === "/line-settings") && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!user) return Response.redirect(new URL("/login.html", url.origin), 302);
        if (user.role !== "superadmin") return Response.redirect(new URL("/dashboard.html", url.origin), 302);
      }

      if ((pathname === "/system-status.html" || pathname === "/system-status") && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!user) return Response.redirect(new URL("/login.html", url.origin), 302);
        if (!isAdmin(user)) return Response.redirect(new URL("/dashboard.html", url.origin), 302);
      }

      if ((pathname === "/security.html" || pathname === "/security") && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!user) return Response.redirect(new URL("/login.html", url.origin), 302);
        if (!isAdmin(user)) return Response.redirect(new URL("/dashboard.html", url.origin), 302);
      }

      // การส่งออก D1 จะพักคำสั่ง SQL อื่นชั่วคราว จึงให้การ poll ใช้ตั๋วอายุสั้นแทนการอ่าน D1
      if (pathname.startsWith("/api/security/backup/")) return await handleBackupExport(request, env, pathname);

      if (pathname === "/api/system/status" && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!isAdmin(user)) return jsonResponse({ error: "ไม่มีสิทธิ์เข้าถึงสถานะระบบ" }, 403);
        await ensureAcademicData(env);
        await ensureExtendedSchema(env);
        return await handleSystemStatus(request, env);
      }

      // ผู้ชมภายนอก (viewer): อ่านได้เฉพาะรายการที่อนุญาต และแก้ไขอะไรไม่ได้
      if (pathname.startsWith("/api/")) {
        const viewer = await getCurrentUser(request, env).catch(() => null);
        if (viewer?.role === "viewer" && !viewerMayAccess(method, pathname)) return jsonResponse(VIEWER_BLOCKED, 403);
      }
      // API ของฝ่ายทั้ง endpoint: คนนอกฝ่ายเรียกไม่ได้ (กติกาเดียวกับเมนูฝ่าย)
      const apiDepartment = departmentOfApi(pathname, method);
      if (apiDepartment) {
        const deptUser = await getCurrentUser(request, env);
        if (deptUser?.role && !(await canAccessDepartment(env, deptUser, apiDepartment))) return jsonResponse({ error: DEPARTMENT_DENIED }, 403);
      }

      const transferNoticeResponse = await handleTransferNotices(request, env, pathname, method);
      if (transferNoticeResponse) return transferNoticeResponse;
      if (pathname.startsWith('/api/thai-schools')) {
        return await handleThaiSchools(request,env,pathname,method);
      }
      if (pathname.startsWith('/api/student-transfers')) {
        const actor = await getCurrentUser(request, env);
        if (!actor?.role) return jsonResponse({error:'กรุณาเข้าสู่ระบบ'},401);
        await ensureStudentTransfers(env);
        await ensureDashboardRevision(env);
        return await handleStudentTransfers(request,env,pathname,method,TRANSFER_STORAGE);
      }
      // This module owns its schema. Reads avoid unrelated fiscal/HR migrations.
      if (pathname.startsWith("/api/timetable/")) {
        const fastRead = await handleTimetableReadRoute(request, env, pathname, method);
        if (fastRead) return fastRead;
        await ensureAcademicData(env);
        const timetableOnly = await handleTimetableRoute(request, env, pathname, method);
        if (timetableOnly) return timetableOnly;
      }

      // ติดตั้ง/อัปเกรดโครงสร้างปีการศึกษาก่อนใช้ API ภายในระบบ
      if (pathname.startsWith("/api/")) {
        await ensureAcademicData(env);
        await ensureExtendedSchema(env);
        await markSchemaCurrent(env);
      }

      const publicMaintenanceImageMatch = pathname.match(/^\/api\/public\/maintenance-image\/(\d+)$/);
      if (publicMaintenanceImageMatch && method === "GET") return await handlePublicMaintenanceImage(request,env,Number(publicMaintenanceImageMatch[1]));
      const publicSiteImageMatch = pathname.match(/^\/api\/public-site\/images\/(\d+)$/);
      if (publicSiteImageMatch && method === "GET") return await handlePublicSiteImage(env, Number(publicSiteImageMatch[1]));
      if (pathname === "/api/public-site/images" && method === "POST") return await handlePublicSiteImageUpload(request, env);

      const timetableSyncResponse = await handleTimetableSyncRoute(request, env, pathname, method);
      if (timetableSyncResponse) return timetableSyncResponse;

      const workCalendarResponse = await handleWorkCalendarRoute(request, env, pathname, method);
      if (workCalendarResponse) return workCalendarResponse;
      const academicPeriodResponse = await handleAcademicPeriodRoute(request, env, pathname, method);
      if (academicPeriodResponse) return academicPeriodResponse;
      const learnerAnalysisResponse = await handleLearnerAnalysisRoute(request, env, pathname, method);
      if (learnerAnalysisResponse) return learnerAnalysisResponse;
      const timetableResponse = await handleTimetableRoute(request, env, pathname, method);
      if (timetableResponse) return timetableResponse;
      const schoolBankResponse = await handleSchoolBankRoute(request, env, pathname, method);
      if (schoolBankResponse) return schoolBankResponse;
      const balanceResponse = await handleProjectBalanceRoute(request,env,pathname,method);
      if (balanceResponse) return balanceResponse;
      // ปีงบประมาณที่หน้าโครงการ/เบิกจ่าย/จัดซื้อใช้เป็นค่าเริ่มต้น (ผูกกับปีการศึกษาปัจจุบัน)
      if (pathname === "/api/projects/working-year" && method === "GET") {
        if (!await getCurrentUser(request, env)) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
        const period = await getCurrentAcademicPeriod(env);
        return jsonResponse({ fiscal_year: await workingFiscalYear(env), calendar_fiscal_year: calendarFiscalYear(),
          academic_year_be: period?.year_be || null, academic_term: period?.term_number || null }, 200, { "Cache-Control": "no-store" });
      }
      const projectWorkflowResponse = await handleProjectWorkflowRoute(request, env, pathname, method);
      if (projectWorkflowResponse) return projectWorkflowResponse;
      const procurementResponse = await handleProcurementRoute(request, env, pathname, method);
      if (procurementResponse) return procurementResponse;
      const budgetResponse = await handleBudgetRoute(request, env, pathname, method);
      if (budgetResponse) return budgetResponse;
      const departmentStaffResponse = await handleDepartmentStaffRoute(request, env, pathname, method);
      if (departmentStaffResponse) return departmentStaffResponse;
      const navVisibilityResponse = await handleNavVisibilityRoute(request, env, pathname, method);
      if (navVisibilityResponse) return navVisibilityResponse;
      const shortcutsResponse = await handleShortcutsRoute(request, env, pathname, method);
      if (shortcutsResponse) return shortcutsResponse;
      const feedbackResponse = await handleFeedbackRoute(request, env, pathname, method);
      if (feedbackResponse) return feedbackResponse;
      const personnelResponse = await handlePersonnelRoute(request, env, pathname, method);
      if (personnelResponse) return personnelResponse;
      const correspondenceResponse = await handleCorrespondenceRoute(request, env, pathname, method);
      if (correspondenceResponse) return correspondenceResponse;

      const linePersonalResponse = await handleLinePersonalRoute(request, env, pathname, method);
      if (linePersonalResponse) return linePersonalResponse;
      if (pathname === "/api/line/status" && method === "GET") return await handleLineStatus(request, env);
      // แจ้งเตือนบนมือถือ (Web Push ผ่าน school-notify)
      if (pathname === "/api/push/link" && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!user?.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
        return jsonResponse(await pushLinkStatus(env, user), 200, { "Cache-Control": "no-store" });
      }
      if (pathname === "/api/push/chat-unread" && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!user?.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
        const result = await pushChatUnread(env, user);
        return jsonResponse(result.data, result.status, { "Cache-Control": "no-store" });
      }
      const pushAction = pathname.match(/^\/api\/push\/(subscribe|unsubscribe|test|device)$/)?.[1];
      if (pushAction && method === "POST") {
        const user = await getCurrentUser(request, env);
        if (!user?.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
        const result = await handlePushRoute(request, env, user, pushAction);
        return jsonResponse(result.data, result.status);
      }
      if (pathname === "/api/push/prefs" && (method === "GET" || method === "POST")) {
        const user = await getCurrentUser(request, env);
        if (!user?.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
        const body = method === "POST" ? await request.json().catch(() => ({})) : null;
        return jsonResponse(await pushPrefs(env, user, body), 200, { "Cache-Control": "no-store" });
      }
      if (pathname === "/api/push/inbox" && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!user?.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" }, 401);
        return jsonResponse({ items: await pushInbox(env, user, url.searchParams.get("key") || "") }, 200, { "Cache-Control": "no-store" });
      }
      if ((pathname === "/api/push/admin/subscribers" && method === "GET") || (pathname === "/api/push/admin/test" && method === "POST")) {
        const user = await getCurrentUser(request, env);
        if (user?.role !== "superadmin") return jsonResponse({ error: "เฉพาะผู้ดูแลระบบ" }, 403);
        const result = method === "GET" ? await pushSubscribersReport(env)
          : await pushTestUser(env, Number((await request.json().catch(() => ({})))?.user_id));
        return jsonResponse(result.data, result.status, { "Cache-Control": "no-store" });
      }
      if ((pathname === "/push-status.html" || pathname === "/push-status") && method === "GET") {
        const user = await getCurrentUser(request, env);
        if (!user) return Response.redirect(new URL("/login.html", url.origin), 302);
        if (user.role !== "superadmin") return Response.redirect(new URL("/dashboard.html", url.origin), 302);
        return env.ASSETS.fetch(request);
      }
      if (pathname === "/api/push/feed/run" && method === "POST") {
        const user = await getCurrentUser(request, env);
        if (user?.role !== "superadmin") return jsonResponse({ error: "เฉพาะผู้ดูแลระบบ" }, 403);
        return jsonResponse(await dispatchPushNotifications(env, { trigger: "manual", origin: env.PUBLIC_BASE_URL || new URL(request.url).origin }));
      }
      if (pathname === "/api/line/feed/run" && method === "POST") {
        const user = await getCurrentUser(request, env);
        if (user?.role !== "superadmin") return jsonResponse({ error: "เฉพาะผู้ดูแลระบบ" }, 403);
        return jsonResponse(await dispatchLineNotifications(env, { trigger: "manual", origin: env.PUBLIC_BASE_URL || new URL(request.url).origin }));
      }
      if (pathname === "/api/line/test" && method === "POST") return await handleLineTest(request, env);
      const lineTargetMatch = pathname.match(/^\/api\/line\/targets\/(\d+)$/);
      if (lineTargetMatch && method === "PATCH") return await handleUpdateLineTarget(request, env, Number(lineTargetMatch[1]));

      const cleanupResponse=await handleAdminCleanup(request,env,pathname,method);
      if(cleanupResponse)return cleanupResponse;

      if (pathname === "/api/admin/users" && method === "GET") return await handleAdminListUsers(request, env);

      const adminUserMatch = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
      if (adminUserMatch && method === "PATCH") {
        return await handleAdminUpdateUser(request, env, Number(adminUserMatch[1]));
      }
      if (adminUserMatch && method === "DELETE") {
        return await handleAdminDeleteUser(request, env, Number(adminUserMatch[1]));
      }

      if (pathname === "/api/users" && method === "GET") return await handleListUsers(request, env);
      if (pathname === "/api/search" && method === "GET") return await handleGlobalSearch(request, env);
      if (pathname === "/api/work-records" && method === "GET") return await handleListWorkRecords(request, env);
      if (pathname === "/api/work-records" && method === "POST") return await handleCreateWorkRecord(request, env);
      const workRecordMatch = pathname.match(/^\/api\/work-records\/(\d+)$/);
      if (workRecordMatch && method === "GET") return await handleGetWorkRecord(request, env, Number(workRecordMatch[1]));
      if (workRecordMatch && method === "PATCH") return await handleUpdateWorkRecord(request, env, Number(workRecordMatch[1]));
      const notificationResponse=await handleNotifications(request,env,pathname,method);
      if(notificationResponse)return notificationResponse;
      const pendingWorkResponse=await handlePendingWork(request,env,pathname,method);
      if(pendingWorkResponse)return pendingWorkResponse;
      if (pathname === "/api/tasks" && method === "GET") return await handleListTasks(request, env);
      if (pathname === "/api/tasks" && method === "POST") return await handleCreateTask(request, env);

      const taskStatusMatch = pathname.match(/^\/api\/tasks\/(\d+)\/status$/);
      if (taskStatusMatch && method === "PATCH") {
        return await handleUpdateMyTaskStatus(request, env, Number(taskStatusMatch[1]));
      }

      const taskMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);
      if (taskMatch && method === "PATCH") return await handleUpdateTask(request, env, Number(taskMatch[1]));
      if (taskMatch && method === "DELETE") return await handleDeleteTask(request, env, Number(taskMatch[1]));

      const studentInsuranceResponse = await handleStudentInsuranceRoute(request, env, pathname, method);
      if (studentInsuranceResponse) return studentInsuranceResponse;
      const learningBasesResponse = await handleLearningBasesRoute(request, env, pathname, method);
      if (learningBasesResponse) return learningBasesResponse;
      const scholarshipResponse = await handleScholarshipRoute(request, env, pathname, method);
      if (scholarshipResponse) return scholarshipResponse;
      const meritResponse = await handleMeritRoute(request, env, pathname, method, TEACHING_WORKS_DRIVE);
      if (meritResponse) return meritResponse;
      const trackingResponse = await handleStudentTrackingRoute(request, env, pathname, method, TEACHING_WORKS_DRIVE);
      if (trackingResponse) return trackingResponse;
      const teacherRecordsResponse = await handleTeacherRecordsRoute(request, env, pathname, method, TEACHING_WORKS_DRIVE);
      if (teacherRecordsResponse) return teacherRecordsResponse;
      const studentDeletionResponse = await handleStudentDeletionRoute(request, env, pathname, method);
      if (studentDeletionResponse) return studentDeletionResponse;
      if (pathname === "/api/students/export" && method === "GET") return await handleListStudents(request, env, true);
      if (pathname === "/api/students" && method === "GET") return await handleListStudents(request, env);
      if (pathname === "/api/students" && method === "POST") return await handleCreateStudent(request, env);
      if (pathname === "/api/students/import" && method === "POST") return await handleImportStudents(request, env);

      const studentGuardiansMatch = pathname.match(/^\/api\/students\/(\d+)\/guardians$/);
      if (studentGuardiansMatch && method === "POST") {
        return await handleAddGuardian(request, env, Number(studentGuardiansMatch[1]));
      }

      const studentMatch = pathname.match(/^\/api\/students\/(\d+)$/);
      if (studentMatch && method === "GET") return await handleGetStudent(request, env, Number(studentMatch[1]));
      if (studentMatch && method === "PATCH") return await handleUpdateStudent(request, env, Number(studentMatch[1]));

      const guardianMatch = pathname.match(/^\/api\/guardians\/(\d+)$/);
      if (guardianMatch && method === "PATCH") return await handleUpdateGuardian(request, env, Number(guardianMatch[1]));
      if (guardianMatch && method === "DELETE") return await handleDeleteGuardian(request, env, Number(guardianMatch[1]));

      const staffDeletionResponse = await handleStaffDeletionRoute(request, env, pathname, method);
      if (staffDeletionResponse) return staffDeletionResponse;
      if (pathname === "/api/staff" && method === "GET") return await handleListStaff(request, env);
      if (pathname === "/api/staff/import" && method === "POST") return await handleImportStaff(request, env);
      if (pathname === '/api/projects/settings' && method === 'GET') {
        const user = await getCurrentUser(request,env);
        if (!isAdmin(user)) return jsonResponse({error:'ไม่มีสิทธิ์จัดการโครงการ'},403);
        const projects = await projectWorkflowSnapshots(env,user);
        const {results:owners} = await env.DB.prepare('SELECT project_id,user_id FROM project_owners').all();
        const {results:users} = await env.DB.prepare("SELECT id,full_name,email FROM users WHERE status='active' AND deleted_at IS NULL AND role IN ('teacher','staff','executive','superadmin') ORDER BY full_name").all();
        return jsonResponse({projects:projects.map(p=>({...p,owner_ids:owners.filter(o=>o.project_id===p.id).map(o=>o.user_id)})),users},200,{'Cache-Control':'no-store'});
      }
      if (pathname === "/api/projects/import" && method === "POST") return await handleImportProjects(request, env);

      const staffMatch = pathname.match(/^\/api\/staff\/(\d+)$/);
      if (pathname === "/api/me/personnel" && (method === "GET" || method === "PATCH")) return await handleOwnPersonnel(request, env, method);
      if (staffMatch && method === "PATCH") return await handleUpdateStaff(request, env, Number(staffMatch[1]));

      if (pathname === "/api/reports/summary" && method === "GET") return await handleReportsSummary(request, env);

      const deptProjectsMatch = pathname.match(/^\/api\/departments\/([a-z_]+)\/projects$/);
      if (deptProjectsMatch && method === "GET") return await handleListProjects(request, env, deptProjectsMatch[1]);
      if (deptProjectsMatch && method === "POST") return await handleCreateProject(request, env, deptProjectsMatch[1]);

      const projectExpensesMatch = pathname.match(/^\/api\/projects\/(\d+)\/expenses$/);
      if (projectExpensesMatch && method === "GET") return await handleListProjectExpenses(request, env, Number(projectExpensesMatch[1]));
      if (projectExpensesMatch && method === "POST") return await handleCreateProjectExpense(request, env, Number(projectExpensesMatch[1]));

      const expenseMatch = pathname.match(/^\/api\/project-expenses\/(\d+)$/);
      if (expenseMatch && method === "PATCH") return await handleUpdateProjectExpense(request, env, Number(expenseMatch[1]));
      if (expenseMatch && method === "DELETE") return await handleDeleteProjectExpense(request, env, Number(expenseMatch[1]));

      const projectMatch = pathname.match(/^\/api\/projects\/(\d+)$/);
      if (projectMatch && method === "PATCH") return await handleUpdateProject(request, env, Number(projectMatch[1]));
      if (projectMatch && method === "DELETE") return await handleDeleteProject(request, env, Number(projectMatch[1]));

      const deptTopicsMatch = pathname.match(/^\/api\/departments\/([a-z_]+)\/topics$/);
      if (deptTopicsMatch && method === "GET") return await handleListTopics(request, env, deptTopicsMatch[1]);
      if (deptTopicsMatch && method === "POST") return await handleCreateTopic(request, env, deptTopicsMatch[1]);

      const topicMatch = pathname.match(/^\/api\/topics\/(\d+)$/);
      if (topicMatch && method === "PATCH") return await handleUpdateTopic(request, env, Number(topicMatch[1]));
      if (topicMatch && method === "DELETE") return await handleDeleteTopic(request, env, Number(topicMatch[1]));

      const dutyResponse=await handleOfficialDutyRoute(request,env,pathname,method,TEACHING_WORKS_DRIVE);
      if(dutyResponse)return dutyResponse;
      const leaveResponse=await handleLeaveRoute(request,env,pathname,method,TEACHING_WORKS_DRIVE);
      if(leaveResponse)return leaveResponse;
      const activitySsoResponse=await handleActivitySsoRoute(request,env,pathname,method);
      if(activitySsoResponse)return activitySsoResponse;
      const tmSsoResponse=await handleTeachingMediaSsoRoute(request,env,pathname,method);
      if(tmSsoResponse)return tmSsoResponse;
      const psSsoResponse=await handlePublicServiceSsoRoute(request,env,pathname,method);
      if(psSsoResponse)return psSsoResponse;
      const svSsoResponse=await handleBpdSupervisorSsoRoute(request,env,pathname,method);
      if(svSsoResponse)return svSsoResponse;
      const lessonPlansResponse=await handleLessonPlansRoute(request,env,pathname,method,TEACHING_WORKS_DRIVE,context);
      if(lessonPlansResponse)return lessonPlansResponse;
      const ebooksResponse=await handleEbooksRoute(request,env,pathname,method,TEACHING_WORKS_DRIVE);
      if(ebooksResponse)return ebooksResponse;
      const teachingWorksResponse=await handleTeachingWorksRoute(request,env,pathname,method,TEACHING_WORKS_DRIVE);
      const projectFilesResponse=await handleProjectFilesRoute(request,env,pathname,method,TEACHING_WORKS_DRIVE);
      if(projectFilesResponse)return projectFilesResponse;
      if(teachingWorksResponse)return teachingWorksResponse;
      const supervisionResponse=await handleSupervisionRoute(request,env,pathname,method,SUPERVISION_FILE_SERVICES);
      if(supervisionResponse)return supervisionResponse;

      if (pathname === "/api/student-support" && method === "GET") return await handleListSupportCases(request, env);
      if (pathname === "/api/student-support" && method === "POST") return await handleCreateSupportCase(request, env);
      const supportMatch = pathname.match(/^\/api\/student-support\/(\d+)$/);
      if (supportMatch && method === "PATCH") return await handleUpdateSupportCase(request, env, Number(supportMatch[1]));

      if (pathname === "/api/inventory/summary" && method === "GET") return await handleInventorySummary(request, env);
      if (pathname === "/api/inventory/items" && method === "GET") return await handleListInventoryItems(request, env);
      if (pathname === "/api/inventory/items" && method === "POST") return await handleCreateInventoryItem(request, env);
      const inventoryTransactionsMatch = pathname.match(/^\/api\/inventory\/items\/(\d+)\/transactions$/);
      if (inventoryTransactionsMatch && method === "POST") return await handleCreateInventoryTransaction(request, env, Number(inventoryTransactionsMatch[1]));
      const inventoryInspectionsMatch = pathname.match(/^\/api\/inventory\/items\/(\d+)\/inspections$/);
      if (inventoryInspectionsMatch && method === "POST") return await handleCreateInventoryInspection(request, env, Number(inventoryInspectionsMatch[1]));
      const inventoryItemMatch = pathname.match(/^\/api\/inventory\/items\/(\d+)$/);
      if (inventoryItemMatch && method === "GET") return await handleGetInventoryItem(request, env, Number(inventoryItemMatch[1]));
      if (inventoryItemMatch && method === "PATCH") return await handleUpdateInventoryItem(request, env, Number(inventoryItemMatch[1]));

      if (pathname === "/api/facilities" && method === "GET") return await handleListFacilities(request,env);
      if (pathname === "/api/facilities" && method === "POST") return await handleCreateFacility(request,env);
      const facilityMatch = pathname.match(/^\/api\/facilities\/(\d+)$/);
      if (facilityMatch && method === "PATCH") return await handleUpdateFacility(request,env,Number(facilityMatch[1]));

      if (pathname === "/api/maintenance/summary" && method === "GET") return await handleMaintenanceSummary(request,env);
      if (pathname === "/api/maintenance/requests" && method === "GET") return await handleListMaintenanceRequests(request,env);
      if (pathname === "/api/maintenance/requests" && method === "POST") return await handleCreateMaintenanceRequest(request,env);
      const maintenanceNotifyMatch = pathname.match(/^\/api\/maintenance\/requests\/(\d+)\/notify$/);
      if (maintenanceNotifyMatch && method === "POST") return await handleNotifyMaintenanceRequest(request,env,Number(maintenanceNotifyMatch[1]));
      const maintenanceDiscardMatch = pathname.match(/^\/api\/maintenance\/requests\/(\d+)\/discard$/);
      if (maintenanceDiscardMatch && method === "POST") return await handleDiscardMaintenanceRequest(request,env,Number(maintenanceDiscardMatch[1]));
      const maintenanceRequestMatch = pathname.match(/^\/api\/maintenance\/requests\/(\d+)$/);
      if (maintenanceRequestMatch && method === "GET") return await handleGetMaintenanceRequest(request,env,Number(maintenanceRequestMatch[1]));
      if (maintenanceRequestMatch && method === "PATCH") return await handleUpdateMaintenanceRequest(request,env,Number(maintenanceRequestMatch[1]));

      const uploadAttachmentMatch = pathname.match(/^\/api\/attachments\/(document|inventory_transaction|inventory_inspection|maintenance_request|maintenance_before|maintenance_after|maintenance_update|work_record|project_expense)\/(\d+)$/);
      if (uploadAttachmentMatch && method === "POST") return await handleUploadAttachment(request, env, uploadAttachmentMatch[1], Number(uploadAttachmentMatch[2]));
      const downloadAttachmentMatch = pathname.match(/^\/api\/attachments\/(\d+)$/);
      if (downloadAttachmentMatch && method === "GET") return await handleDownloadAttachment(request, env, Number(downloadAttachmentMatch[1]));
      if (pathname === "/api/storage/status" && method === "GET") return await handleStorageStatus(request, env);

      if (pathname === "/api/documents/duplicates" && method === "GET") return await handleFindDocumentDuplicates(request, env);
      if (pathname === "/api/documents" && method === "GET") return await handleListDocuments(request, env);
      if (pathname === "/api/documents" && method === "POST") return await handleCreateDocument(request, env);
      const documentMatch = pathname.match(/^\/api\/documents\/(\d+)$/);
      if (documentMatch && method === "PATCH") return await handleUpdateDocumentWorkflow(request, env, Number(documentMatch[1]));
      if (pathname === "/api/security/overview" && method === "GET") return await handleSecurityOverview(request, env);
      if (pathname === "/api/security/drive-audit" && method === "GET") return await handleDriveAudit(request, env, getGoogleDriveAccessToken);
      if (pathname === "/api/security/drive-backup/manifest" && method === "GET") return await handleDriveBackupManifest(request, env);
      const driveBackupFileMatch = pathname.match(/^\/api\/security\/drive-backup\/files\/(\d+)$/);
      if (driveBackupFileMatch && method === "GET") return await handleDriveBackupFile(request, env, driveBackupFileMatch[1], getGoogleDriveAccessToken);

      if (pathname === "/api/overview/revision" && method === "GET") {
        const user = await getCurrentUser(request,env);
        if (!user || !user.role) return jsonResponse({ error: "กรุณาเข้าสู่ระบบ" },401);
        await ensurePersonnelData(env);
        await ensureDashboardRevision(env);
        const liveEnv=typeof env.DB.withSession === "function" ? {...env,DB:env.DB.withSession("first-primary")} : env;
        return jsonResponse({ revision: await dashboardRevision(liveEnv) },200,{"Cache-Control":"no-store"});
      }
      if (pathname === "/api/overview" && method === "GET") return await handleOverview(request, env);

      if (pathname.startsWith("/api/")) {
        return jsonResponse({ error: "ไม่พบ endpoint นี้" }, 404);
      }
    } catch (err) {
      const quota=databaseQuotaResponse(err);if(quota)return quota;
      return jsonResponse({ error: "เกิดข้อผิดพลาดภายในระบบ" }, 500);
    }

    // หน้าเว็บของฝ่าย: คนนอกฝ่ายเปิดลิงก์ตรงไม่ได้ (ยังไม่เข้าสู่ระบบ = ให้หน้าพาไปล็อกอินตามเดิม)
    const pageDepartment = (request.method === "GET" || request.method === "HEAD") ? departmentOfPage(url) : null;
    if (pageDepartment) {
      try {
        const pageUser = await getCurrentUser(request, env);
        if (pageUser?.role && !(await canAccessDepartment(env, pageUser, pageDepartment))
          && !(url.pathname.replace(/\.html$/, "") === "/department" && await ownsProjectIn(env, pageUser, pageDepartment))) {
          return Response.redirect(new URL("/dashboard.html?denied=department", url.origin), 302);
        }
      } catch (err) {
        const quota = databaseQuotaResponse(err); if (quota) return quota;
        return new Response("เกิดข้อผิดพลาดภายในระบบ", { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
    }
    // ทุก path อื่นๆ ให้เสิร์ฟไฟล์หน้าเว็บจากโฟลเดอร์ public/ ตามปกติ
    return env.ASSETS.fetch(request);
  },
};

// หลังมีการบันทึกข้อมูลสำเร็จ ส่งแจ้งเตือน LINE ที่เกิดใหม่ทันทีโดยไม่ทำให้คำขอช้าลง
// (dispatchLineNotifications เว้นระยะเองอย่างน้อย 15 วินาที และ Cron ทุก 2 นาทีเก็บตกที่เหลือ)
const LINE_FEED_SKIP = /^\/api\/(line\/webhook|auth\/|evaluation\/|evaluation-link\/|notifications\/read|leave-view)/;
export default {
  async fetch(request, env, context) {
    const { pathname } = new URL(request.url);
    // กันกดส่งซ้ำ/ส่งถี่ในระบบที่แจ้งเตือน LINE ก่อนบันทึก (ถ้าตัวกันขัดข้อง ให้ทำงานต่อตามปกติ)
    let guard = null;
    try { guard = await checkSubmitGuard(request, env, pathname); } catch (error) { console.error("submit guard", error); }
    if (guard?.response) return applySecurityHeaders(guard.response);
    const response = applySecurityHeaders(await app.fetch(request, env, context));
    if (guard?.release && response.status >= 400) await guard.release().catch(() => {});
    const changed = !["GET", "HEAD", "OPTIONS"].includes(request.method) && pathname.startsWith("/api/") && !LINE_FEED_SKIP.test(pathname)
      && response.status < 400 && context?.waitUntil;
    if (changed && env.LINE_CHANNEL_ACCESS_TOKEN) {
      context.waitUntil(dispatchLineNotifications(env, { trigger: "event", origin: publicOrigin(env, request) }).catch(() => {}));
    }
    if (changed && env.NOTIFY_API_KEY && !pathname.startsWith("/api/push/")) {
      context.waitUntil(dispatchPushNotifications(env, { trigger: "event", origin: publicOrigin(env, request) }).catch((error) => console.error("push feed", error)));
    }
    return response;
  },
  async scheduled(event, env, context) {
    // เตือน/งานค้างของระบบนิเทศก่อน แล้วจึงส่ง LINE ในรอบเดียวกัน
    context.waitUntil(supervisionMaintenance(env, SUPERVISION_FILE_SERVICES).catch((error) => console.error("supervision maintenance", error))
      .then(() => dispatchLineNotifications(env, { trigger: "cron" })).catch((error) => console.error("line feed", error)));
    context.waitUntil(dispatchPushNotifications(env, { trigger: "cron" }).catch((error) => console.error("push feed", error)));
    // ติดตามนักเรียน: เตือนเคสค้างเกิน 7 วัน (วันละครั้ง; รอบ push ถัดไปส่งขึ้นมือถือ)
    context.waitUntil(trackingReminders(env).catch((error) => console.error("student tracking reminders", error?.message)));
  },
};
