import {GRADES_URL} from '../lib/grade-owned.js';
import {ensureFinanceQueueNotifications} from './project-workflow.js';
import {FINANCE_ROLE_SQL} from '../lib/finance-roles.js';
import {ensureProcurementSchema} from './procurement.js';
import {getCurrentUser,isAdmin,jsonResponse} from '../lib/auth.js';
import {isPersonnelHead,isPersonnelMember} from '../lib/leave-permissions.js';
import {ensureLeaveData} from '../lib/leave-data.js';
import {ensureStudentDeletionSchema,isSchoolDirector} from './student-deletion.js';
import {licenseReminderQuery} from '../lib/license-reminders.js';
const ready=new WeakSet();
async function ensure(env){if(ready.has(env.DB))return;await env.DB.prepare(`CREATE TABLE IF NOT EXISTS notification_reads (
 user_id INTEGER NOT NULL REFERENCES users(id),message_key TEXT NOT NULL,read_at TEXT NOT NULL DEFAULT(datetime('now')),PRIMARY KEY(user_id,message_key))`).run();ready.add(env.DB);}
// ตารางของโมดูลที่สร้างเมื่อเปิดใช้ครั้งแรก — รวมเข้า feed เฉพาะเมื่อมีตารางแล้ว
const OPTIONAL_TABLES=['media_loan_notifications','student_tracking_notifications','substitute_assignments','substitute_cancellations','substitute_absences','timetable_entries','personnel_accounts','personnel_records','correspondence_records','supervision_notifications','supervision_requests','security_notifications','maintenance_requests','maintenance_updates','department_staff','student_transfer_notices','student_transfer_access','official_duties','anonymous_feedback','gr_student_match_reviews','assignment_order_notifications'];
export async function optionalFeedTables(env){
 const {results}=await env.DB.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name IN (${OPTIONAL_TABLES.map(()=>'?').join(',')})`).bind(...OPTIONAL_TABLES).all();
 return new Set(results.map(r=>r.name));
}
function feed(env,user,personnelHead,director,tables=new Set(),forDelivery=false,personnelMember=false){
 const extra=[],extraValues=[];
 if(['substitute_assignments','substitute_absences','timetable_entries','personnel_accounts','personnel_records'].every(t=>tables.has(t))){
  extra.push(`SELECT 'substitute:'||a.id||':'||a.substitute_teacher_id,'สอนแทน',
  'วันที่ '||a.absence_date||' คาบ '||a.period||' · '||COALESCE(e.grade_level||'/'||e.classroom,'')||' '||COALESCE(e.subject,'')||COALESCE(' (แทน '||ap.full_name||')',''),
  a.created_at,'/my-substitutes.html',NULL,a.created_by,1
  FROM substitute_assignments a JOIN personnel_accounts pa ON pa.personnel_id=a.substitute_teacher_id
  LEFT JOIN timetable_entries e ON e.id=a.timetable_entry_id LEFT JOIN substitute_absences ab ON ab.id=a.absence_id
  LEFT JOIN personnel_records ap ON ap.id=ab.teacher_id
  WHERE pa.user_id=? AND a.absence_date>=date('now','+7 hours')`);extraValues.push(user.id);
 }
 if(tables.has('correspondence_records')){
  extra.push(`SELECT 'correspondence:'||c.id||':'||c.assigned_to,'หนังสือราชการ'||CASE WHEN c.urgency<>'normal' THEN ' (ด่วน)' ELSE '' END,
  c.subject||CASE WHEN c.due_date IS NOT NULL THEN ' · กำหนด '||c.due_date ELSE '' END,c.updated_at,'/correspondence.html?record='||c.id,NULL,NULL,1
  FROM correspondence_records c WHERE c.assigned_to=? AND c.created_by<>? AND c.status NOT IN ('completed','archived')`);extraValues.push(user.id,user.id);
 }
 // ระบบนิเทศ: กลุ่มข้อความแยก เพราะกลุ่ม secondary อาจเต็ม 5 terms แล้ว
 // แจ้งเตือนระบบนิเทศ และแจ้งเตือนความปลอดภัยบัญชี (อุปกรณ์ใหม่ รหัสผิด เปลี่ยนรหัส/สิทธิ์)
 const tertiaryTerms=[],tertiaryValues=[];
 if(tables.has('supervision_notifications')&&tables.has('supervision_requests')){tertiaryTerms.push(`SELECT 'supervision:'||n.id,'นิเทศการสอน',n.message,n.created_at,
 CASE WHEN r.teacher_user_id=n.user_id THEN '/supervision.html?request='||r.id ELSE '/supervision-admin.html?request='||r.id END,n.read_at,n.actor_id,1
 FROM supervision_notifications n JOIN supervision_requests r ON r.id=n.request_id WHERE n.user_id=?`);tertiaryValues.push(user.id);}
 if(tables.has('security_notifications')){tertiaryTerms.push(`SELECT 'security:'||n.id,'ความปลอดภัยบัญชี',n.message,n.created_at,'/account.html#devices',n.read_at,NULL,1
 FROM security_notifications n WHERE n.user_id=?`);tertiaryValues.push(user.id);}
 // แจ้งซ่อม
 // หัวหน้าฝ่ายบริหารทั่วไป: แจ้งใหม่รอมอบหมาย / ซ่อมเสร็จรอตรวจรับ · ผู้รับมอบหมาย: งานที่ได้รับ · ผู้แจ้ง: ซ่อมเสร็จแล้ว
 if(['maintenance_requests','maintenance_updates','department_staff','personnel_records','personnel_accounts'].every(t=>tables.has(t))){tertiaryTerms.push(`SELECT 'maintenance:'||x.id||':'||x.role||':'||x.stamp,x.title,x.request_no||' · '||x.mtitle,x.stamp,'/maintenance.html?request='||x.id,NULL,NULL,1 FROM (
 SELECT m.id,m.request_no,m.title mtitle,
  CASE WHEN me.head=1 AND m.status='reported' THEN 'head-new' WHEN me.head=1 AND m.status='completed' THEN 'head-done' WHEN m.status='assigned' AND m.assigned_to=me.uid THEN 'assignee' ELSE 'reporter' END role,
  CASE WHEN me.head=1 AND m.status='reported' THEN 'แจ้งซ่อมใหม่ รอมอบหมาย' WHEN me.head=1 AND m.status='completed' THEN 'ซ่อมเสร็จแล้ว รอตรวจรับ' WHEN m.status='assigned' AND m.assigned_to=me.uid THEN 'ได้รับมอบหมายงานซ่อม' ELSE 'งานที่คุณแจ้งซ่อมเสร็จแล้ว' END title,
  CASE WHEN m.status IN ('completed','verified') THEN COALESCE(m.completed_at,m.updated_at) ELSE m.updated_at END stamp
 FROM maintenance_requests m JOIN (SELECT ? uid,EXISTS(SELECT 1 FROM department_staff d JOIN personnel_records p ON p.id=d.personnel_id AND p.status='active'
  JOIN personnel_accounts a ON a.personnel_id=p.id WHERE d.department='general' AND d.is_head=1 AND a.user_id=?) head) me
 WHERE (me.head=1 AND m.status IN ('reported','completed'))
  OR (m.status='assigned' AND m.assigned_to=me.uid AND COALESCE((SELECT u.created_by FROM maintenance_updates u WHERE u.request_id=m.id ORDER BY u.id DESC LIMIT 1),0)<>me.uid)
  OR (m.reported_by=me.uid AND m.status IN ('completed','verified') AND m.completed_at>=datetime('now','-30 days')
   AND COALESCE((SELECT u.created_by FROM maintenance_updates u WHERE u.request_id=m.id AND u.new_status='completed' ORDER BY u.id DESC LIMIT 1),0)<>me.uid)
 ) x`);tertiaryValues.push(user.id,user.id);}
 // ยกเลิก/เปลี่ยนครูสอนแทน: แจ้งครูที่ถูกยกเลิก (เฉพาะวันนี้เป็นต้นไป)
 if(['substitute_cancellations','personnel_accounts'].every(t=>tables.has(t))){tertiaryTerms.push(`SELECT 'substitute-cancel:'||c.id,'ยกเลิกสอนแทน',
 'วันที่ '||c.absence_date||' คาบ '||c.period||' · '||COALESCE(c.grade_level||'/'||c.classroom,'')||' '||COALESCE(c.subject,'')||COALESCE(' (แทน '||c.absent_name||')','')||
 CASE c.action WHEN 'replaced' THEN ' — เปลี่ยนเป็นครูท่านอื่นแล้ว' ELSE ' — ไม่ต้องเข้าสอนแทนคาบนี้' END,
 c.created_at,'/my-substitutes.html',NULL,c.cancelled_by,1
 FROM substitute_cancellations c JOIN personnel_accounts pa ON pa.personnel_id=c.substitute_teacher_id
 WHERE pa.user_id=? AND c.absence_date>=date('now','+7 hours')`);tertiaryValues.push(user.id);}
 if(tables.has('personnel_records')){
  const license=licenseReminderQuery(user.id,tables.has('personnel_accounts'));
  tertiaryTerms.push(license.sql);tertiaryValues.push(...license.values);
 }
 // Preliminary notices share the registry permission boundary. Keep a separate
 // CTE so D1 compound-select limits do not grow with the other optional feeds.
 const transferNotices=tables.has('student_transfer_notices')&&tables.has('student_transfer_access');
 // นำเข้ารายชื่อนักเรียน (DMC) ที่ระบบเกรด: ข้อมูลไม่ตรงหลายช่อง → แจ้งผู้ดูแลระบบจนกว่าจะตรวจ (ไม่แสดงชื่อนักเรียนในแจ้งเตือน)
 // รวมไว้ใน CTE เดียวกับแจ้งย้าย เพื่อไม่ให้จำนวน compound select ของ D1 เกิน
 const studentMatch=tables.has('gr_student_match_reviews')&&user.role==='superadmin';
 const matchSql=`SELECT 'student-match:'||r.id,'ข้อมูลนักเรียนไม่ตรงกับทะเบียน',
 'นำเข้ารายชื่อ เลขประจำตัว '||COALESCE(json_extract(r.payload,'$.code'),'-')||' ข้อมูลไม่ตรงหลายช่อง · ตรวจที่ระบบรายงานผลการเรียน',r.created_at,'${GRADES_URL}/admin.html#matches',NULL,r.created_by,1
 FROM gr_student_match_reviews r WHERE r.status='pending'`;
 const transfers=transferNotices||studentMatch;
 const transferCte=!transfers?'':!transferNotices?`, transfer_messages AS (${matchSql})`:`, transfer_messages AS (
 SELECT 'transfer-notice:'||n.id,'แจ้งย้าย'||CASE n.direction WHEN 'in' THEN 'เข้า' ELSE 'ออก' END||'ใหม่',
 'ผู้ปกครองแจ้งย้ายเบื้องต้น · '||n.student_name||' · กรุณาตรวจสอบข้อมูล',
 n.created_at,'/dmcreport/?view=notices',NULL,NULL,0
 FROM student_transfer_notices n JOIN users me ON me.id=?
 WHERE n.acknowledged_at IS NULL AND me.status='active' AND me.deleted_at IS NULL
 AND me.role IS NOT NULL AND me.role NOT IN ('','viewer')
 AND (me.role='superadmin' OR EXISTS(SELECT 1 FROM student_transfer_access a WHERE a.user_id=me.id))${studentMatch?`
 UNION ALL ${matchSql}`:''}
 )`;
 // ไปราชการ: ผอ. รอรับทราบ · ฝ่ายบุคคลจัดสอนแทน · ผู้บันทึกได้รับแจ้งเมื่อ ผอ. รับทราบ
 const duties=tables.has('official_duties');
 // ข้อเสนอแนะไม่ระบุชื่อ: แจ้งแอดมิน (รวมใน CTE เดียวกับไปราชการเพื่อไม่เพิ่มจำนวน term ของ messages)
 const feedbackFeed=tables.has('anonymous_feedback')&&isAdmin(user);
 const dutyTerms=[];
 if(duties)dutyTerms.push(` SELECT 'duty:'||d.id||':pending','ไปราชการ: '||u.full_name,'รอ ผอ. รับทราบ · '||d.title||' · '||d.start_date||CASE WHEN d.end_date<>d.start_date THEN ' ถึง '||d.end_date ELSE '' END,
 d.created_at,'/leave.html?duty='||d.id,NULL,d.user_id,1
 FROM official_duties d JOIN users u ON u.id=d.user_id WHERE ?=1 AND d.status='pending' AND d.user_id<>?
 UNION ALL
 SELECT 'duty:'||d.id||':sub','ไปราชการ: '||u.full_name,'โปรดจัดสอนแทน · '||d.title||' · '||d.start_date||CASE WHEN d.end_date<>d.start_date THEN ' ถึง '||d.end_date ELSE '' END,
 d.created_at,'/substitutes.html?date='||d.start_date,NULL,d.user_id,1
 FROM official_duties d JOIN users u ON u.id=d.user_id WHERE ?=1 AND d.status<>'cancelled' AND d.user_id<>? AND d.end_date>=date('now','+7 hours')
 UNION ALL
 SELECT 'duty:'||d.id||':ack','ไปราชการ','ผอ. รับทราบการไปราชการแล้ว · '||d.title,d.acknowledged_at,'/leave.html?duty='||d.id,NULL,d.acknowledged_by,1
 FROM official_duties d WHERE d.user_id=? AND d.status='acknowledged' AND COALESCE(d.acknowledged_by,0)<>d.user_id`);
 if(feedbackFeed)dutyTerms.push(`SELECT 'feedback:'||f.id,'ข้อเสนอแนะใหม่ (ไม่ระบุชื่อ)',substr(f.message,1,120),f.created_at,'/feedback.html',NULL,NULL,1
 FROM anonymous_feedback f WHERE f.created_at>=datetime('now','-30 days')`);
 // ติดตามนักเรียน: กระดิ่ง + มือถือ · ธีมสีส้ม · ไม่มีชื่อนักเรียนในข้อความ
 const tracking=tables.has('student_tracking_notifications');
 if(tracking)dutyTerms.push(`SELECT 'tracking:'||n.id,CASE n.kind WHEN 'stale' THEN '🟠 เตือนติดตามนักเรียน' ELSE '🟠 ติดตามนักเรียน' END,n.message,n.created_at,'/student-tracking.html?case='||n.case_id,n.read_at,n.actor_id,0
 FROM student_tracking_notifications n WHERE n.user_id=? AND n.created_at>=datetime('now','-30 days')`);
 // คำสั่งมอบหมายงาน: รอ รอง ผอ./ผอ. รับทราบ · ผู้ได้รับมอบหมายเมื่อ ผอ. รับทราบ — CTE แยก ต่อท้าย messages แบบซ้อน (ไม่เพิ่มจำนวน term ของ compound เดิม)
 const orders=tables.has('assignment_order_notifications');
 const orderCte=orders?`, order_messages AS (SELECT 'order:'||n.id,'📜 คำสั่งมอบหมายงาน',n.message,n.created_at,CASE WHEN n.kind='removed' THEN '/assignment-orders.html?mine=1' ELSE '/assignment-orders.html?order='||n.order_id END,n.read_at,n.actor_id,1
 FROM assignment_order_notifications n WHERE n.user_id=? AND n.created_at>=datetime('now','-30 days'))`:'';
 // ยืม-คืนสื่อ: CTE แยก ต่อท้าย messages เหมือนคำสั่งมอบหมายงาน
 const mediaLoans=tables.has('media_loan_notifications');
 const mediaCte=mediaLoans?`, media_messages AS (SELECT 'media:'||n.id,CASE n.kind WHEN 'request' THEN '📦 คำขอยืมสื่อ' WHEN 'due' THEN '📦 เตือนคืนสื่อ' ELSE '📦 ยืม-คืนสื่อ' END,n.message,n.created_at,'/media-loans.html?view='||CASE WHEN n.kind='request' THEN 'all' ELSE 'mine' END,NULL,n.actor_id,1
 FROM media_loan_notifications n WHERE n.user_id=? AND n.created_at>=datetime('now','-30 days'))`:'';
 const dutyCte=dutyTerms.length?`, duty_messages AS (
 ${dutyTerms.join('\n UNION ALL\n ')}
 )`:'';
 const supervision=tertiaryTerms.length>0;
 const tertiary=supervision?`, tertiary_messages AS (
 ${tertiaryTerms.join('\n UNION ALL\n ')}
 )`:'';
 // D1 permits at most five terms in one compound SELECT. Keep each group below
 // that limit, including the two optional message sources.
 const sql=`WITH primary_messages AS (
 SELECT 'project:'||n.id message_key,'โครงการ: '||p.name title,v.message message,v.created_at created_at,
 CASE WHEN v.event_type='receive' AND EXISTS(SELECT 1 FROM budget_role_assignments a WHERE a.user_id=n.user_id AND a.role_key IN ('procurement_officer','procurement_officer_2') AND a.department='') THEN '/procurement.html?expense='||v.expense_id WHEN n.audience='notice_procurement' THEN '/api/project-documents/requests/'||v.expense_id||'/memo' WHEN n.audience IN ('finance','notice_finance') THEN '/budget.html?view=otherProjects&project='||p.id ELSE '/project-documents.html?project='||p.id END url,n.read_at read_at,
 v.actor_id actor_id,
 -- line_ok: คอลัมน์เดิมจากยุค LINE (ไม่ใช้แล้ว) คงไว้เพราะทุก UNION ใน feed ต้องมีจำนวนคอลัมน์เท่ากัน
 CASE WHEN n.audience IN ('notice','notice_finance','notice_procurement') THEN 0 WHEN n.audience<>'finance' THEN 1
  WHEN EXISTS(SELECT 1 FROM budget_role_assignments f WHERE f.role_key IN ${FINANCE_ROLE_SQL} AND f.department='' AND f.user_id=n.user_id) THEN 1
  WHEN NOT EXISTS(SELECT 1 FROM budget_role_assignments f WHERE f.role_key IN ${FINANCE_ROLE_SQL} AND f.department='') AND ?=1 THEN 1 ELSE 0 END line_ok
 FROM project_notifications n JOIN project_workflow_events v ON v.token=n.event_token JOIN projects p ON p.id=v.project_id WHERE n.user_id=?
 UNION ALL
 SELECT 'balance:'||r.id||':'||r.status,'คำขอแก้ยอด: '||p.name,
 CASE r.status WHEN 'pending' THEN 'มีคำขอแก้ไขยอดใช้ไปแล้ว รอพิจารณา' WHEN 'approved' THEN 'อนุมัติและปรับยอดใช้ไปแล้วเรียบร้อย' ELSE 'คำขอแก้ไขยอดไม่ได้รับอนุมัติ' END,
 COALESCE(r.reviewed_at,r.created_at),CASE WHEN ?=1 THEN '/dashboard.html' ELSE '/department.html?dept='||COALESCE(p.management_area,p.department) END,n.read_at,CASE WHEN r.status='pending' THEN r.requested_by ELSE r.reviewed_by END,1
 FROM project_balance_notifications n JOIN project_balance_requests r ON r.id=n.request_id JOIN projects p ON p.id=r.project_id WHERE n.user_id=?
 UNION ALL
 SELECT 'leave:'||r.id||':'||CASE WHEN r.status<>'pending' THEN r.status WHEN r.workflow_stage='forwarded' THEN 'forwarded' ELSE 'pending' END,'การลา: '||u.full_name,
 CASE WHEN r.over_quota=1 AND r.status IN ('pending','approved') THEN '⚠️ ลาเกินเกณฑ์ · ' ELSE '' END||CASE r.status WHEN 'pending' THEN CASE WHEN r.workflow_stage='forwarded' THEN 'หัวหน้าฝ่ายบุคลากรรับทราบแล้ว ส่งข้อมูลให้ผู้อำนวยการพิจารณาและรองผู้อำนวยการรับทราบ' ELSE 'มีคำขอลารอหัวหน้าฝ่ายบุคลากรรับทราบ' END WHEN 'approved' THEN 'คำขอลาได้รับอนุมัติแล้ว' ELSE 'คำขอลาไม่ได้รับอนุมัติ' END,
 COALESCE(r.approved_at,r.reviewer_at,r.forwarded_at,r.created_at),'/leave.html?request='||r.id,NULL,NULL,
 CASE WHEN (?=1 AND r.status='pending' AND r.workflow_stage IN ('submitted','acknowledged')) OR (r.user_id=? AND r.status IN ('approved','rejected')) OR
 (?=1 AND r.status='pending' AND r.workflow_stage='forwarded' AND EXISTS(
 SELECT 1 FROM leave_reviewers v WHERE v.leave_id=r.id AND v.user_id=? AND v.kind IN ('deputy','director'))) THEN 1 ELSE 0 END
 FROM leave_requests r JOIN users u ON u.id=r.user_id WHERE
 (?=1 AND r.status='pending') OR (?=1 AND r.status='pending' AND r.workflow_stage IN ('submitted','acknowledged')) OR
 (r.user_id=? AND r.status IN ('approved','rejected')) OR
 (?=1 AND r.status='pending' AND r.workflow_stage='forwarded' AND EXISTS(
 SELECT 1 FROM leave_reviewers v WHERE v.leave_id=r.id AND v.user_id=? AND v.kind IN ('director','deputy')))
 UNION ALL
 SELECT 'task:'||t.id,'งานที่ได้รับมอบหมาย',t.title,t.created_at,'/tasks.html',NULL,t.created_by,1
 FROM tasks t JOIN task_assignees a ON a.task_id=t.id WHERE a.user_id=? AND a.status<>'done' AND t.status='open'
 ), secondary_messages AS (
 SELECT 'approval:'||a.id,'เอกสารเบิกจ่ายรอลงนาม',p.name||' · '||a.step_label,a.updated_at,'/budget.html?view=requests',NULL,NULL,1
 FROM budget_request_approvals a JOIN project_expenses e ON e.id=a.expense_id JOIN projects p ON p.id=e.project_id JOIN (SELECT ? uid) me
 WHERE a.status='pending' AND e.status='pending' AND (a.assigned_user_id=me.uid OR (a.step_key='finance_review' AND e.created_by<>me.uid
  AND EXISTS(SELECT 1 FROM budget_role_assignments f WHERE f.role_key IN ${FINANCE_ROLE_SQL} AND f.department='' AND f.user_id=me.uid)))
 UNION ALL
 SELECT 'student-delete:'||d.id||':'||d.status,'ขอลบข้อมูลนักเรียนถาวร: '||d.student_name,
 CASE d.status WHEN 'pending' THEN 'รอผู้อำนวยการพิจารณา — '||d.reason WHEN 'approved' THEN 'ผู้อำนวยการอนุมัติ ลบข้อมูลแล้ว' ELSE 'ผู้อำนวยการไม่อนุมัติการลบ' END,
 COALESCE(d.decided_at,d.requested_at),'/students.html?delete_requests=1',NULL,CASE WHEN d.status='pending' THEN d.requested_by ELSE NULL END,1
 FROM student_delete_requests d WHERE (?=1 AND d.status='pending') OR (d.requested_by=? AND d.status IN ('approved','rejected'))
 UNION ALL
 SELECT 'procurement:'||n.id,'จัดซื้อจัดจ้าง: '||c.subject,n.message,n.created_at,'/procurement.html?case='||c.id,n.read_at,NULL,1
 FROM procurement_notifications n JOIN procurement_cases c ON c.id=n.case_id WHERE n.user_id=?
 ${extra.map(x=>'UNION ALL\n '+x).join('\n ')}
 )${tertiary}${transferCte}${dutyCte}, messages AS (SELECT * FROM primary_messages UNION ALL SELECT * FROM secondary_messages${supervision?' UNION ALL SELECT * FROM tertiary_messages':''}${transfers?' UNION ALL SELECT * FROM transfer_messages':''}${dutyTerms.length?' UNION ALL SELECT * FROM duty_messages':''}
 )${orderCte}${mediaCte}, all_messages AS (SELECT * FROM messages${orders?' UNION ALL SELECT * FROM order_messages':''}${mediaLoans?' UNION ALL SELECT * FROM media_messages':''}
 ) SELECT m.* FROM all_messages m WHERE (m.read_at IS NULL AND NOT EXISTS(SELECT 1 FROM notification_reads r WHERE r.user_id=? AND r.message_key=m.message_key))${forDelivery?" OR m.message_key LIKE 'license:%'":''}${forDelivery?" OR m.message_key LIKE 'transfer-notice:%'":''}`;
 const executive=['executive','superadmin'].includes(user.role)?1:0;
 return {sql,values:[user.role==='superadmin'?1:0,user.id,isAdmin(user)?1:0,user.id,
 personnelHead?1:0,user.id,executive,user.id,
 user.role==='superadmin'?1:0,personnelHead?1:0,user.id,executive,user.id,
 user.id,user.id,director?1:0,user.id,user.id,...extraValues,...tertiaryValues,...(transferNotices?[user.id]:[]),...(duties?[director?1:0,user.id,personnelMember?1:0,user.id,user.id]:[]),...(tracking?[user.id]:[]),...(orders?[user.id]:[]),...(mediaLoans?[user.id]:[]),user.id]};
}
// รายการแจ้งเตือนที่ยังไม่อ่านของผู้ใช้หนึ่งคน (ใช้ร่วมกับการส่งแจ้งเตือนมือถือ)
export async function unreadNotificationsFor(env,user,limit=50,{forDelivery=false}={}){
 await ensure(env);await ensureProcurementSchema(env);await ensureLeaveData(env);await ensureStudentDeletionSchema(env);
 const q=feed(env,user,await isPersonnelHead(env,user),await isSchoolDirector(env,user),await optionalFeedTables(env),forDelivery,await isPersonnelMember(env,user));
 const {results}=await env.DB.prepare(`SELECT * FROM (${q.sql}) ORDER BY ${forDelivery?"(message_key LIKE 'license:%') DESC,":""}created_at DESC,message_key DESC LIMIT ?`).bind(...q.values,limit).all();
 return results.map(({read_at,...r})=>r);
}
export async function handleNotifications(request,env,pathname,method){
 if(pathname!=='/api/notifications'&&pathname!=='/api/notifications/read')return null;
 const user=await getCurrentUser(request,env);if(!user?.role)return jsonResponse({error:'กรุณาเข้าสู่ระบบ'},401);
 await ensure(env);await ensureProcurementSchema(env);await ensureLeaveData(env);await ensureStudentDeletionSchema(env);const q=feed(env,user,await isPersonnelHead(env,user),await isSchoolDirector(env,user),await optionalFeedTables(env),false,await isPersonnelMember(env,user));
 if(pathname==='/api/notifications'&&method==='GET'){
  await ensureFinanceQueueNotifications(env,user);
  const {results}=await env.DB.prepare(`SELECT *,COUNT(*) OVER() unread_count FROM (${q.sql}) ORDER BY created_at DESC,message_key DESC LIMIT 50`).bind(...q.values).all();
  return jsonResponse({unread_count:Number(results[0]?.unread_count||0),notifications:results.map(({unread_count,read_at,actor_id,line_ok,...r})=>r)},200,{'Cache-Control':'no-store'});
 }
 if(pathname==='/api/notifications/read'&&method==='POST'){
  const body=await request.json().catch(()=>null);if(body?.all!==true&&!body?.message_key)return jsonResponse({error:'ระบุข้อความที่จะอ่าน'},400);
  const predicate=body.all===true?'':' WHERE message_key=?';
  const result=await env.DB.prepare(`INSERT OR IGNORE INTO notification_reads(user_id,message_key)
    SELECT ?,message_key FROM (${q.sql})${predicate}`).bind(user.id,...q.values,...(body.all===true?[]:[String(body.message_key)])).run();
  // Keep existing project badges and correction inboxes in sync with the global bar.
  await env.DB.batch([
   env.DB.prepare(`UPDATE project_notifications SET read_at=datetime('now') WHERE user_id=? AND read_at IS NULL
    AND EXISTS(SELECT 1 FROM notification_reads r WHERE r.user_id=? AND r.message_key='project:'||project_notifications.id)`).bind(user.id,user.id),
   ...((await optionalFeedTables(env)).has('security_notifications')?[env.DB.prepare(`UPDATE security_notifications SET read_at=datetime('now') WHERE user_id=? AND read_at IS NULL
    AND EXISTS(SELECT 1 FROM notification_reads r WHERE r.user_id=? AND r.message_key='security:'||security_notifications.id)`).bind(user.id,user.id)]:[]),
   ...((await optionalFeedTables(env)).has('supervision_notifications')?[env.DB.prepare(`UPDATE supervision_notifications SET read_at=datetime('now') WHERE user_id=? AND read_at IS NULL
    AND EXISTS(SELECT 1 FROM notification_reads r WHERE r.user_id=? AND r.message_key='supervision:'||supervision_notifications.id)`).bind(user.id,user.id)]:[]),
   env.DB.prepare(`UPDATE procurement_notifications SET read_at=datetime('now') WHERE user_id=? AND read_at IS NULL
    AND EXISTS(SELECT 1 FROM notification_reads r WHERE r.user_id=? AND r.message_key='procurement:'||procurement_notifications.id)`).bind(user.id,user.id),
   env.DB.prepare(`UPDATE project_balance_notifications SET read_at=datetime('now') WHERE user_id=? AND read_at IS NULL
    AND EXISTS(SELECT 1 FROM project_balance_requests b JOIN notification_reads r ON r.message_key='balance:'||b.id||':'||b.status
      WHERE b.id=project_balance_notifications.request_id AND r.user_id=?)`).bind(user.id,user.id),
  ]);
  return jsonResponse({ok:true,read_count:Number(result.meta.changes)});
 }
 return jsonResponse({error:'Method not allowed'},405);
}
