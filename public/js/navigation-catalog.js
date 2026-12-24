/* Canonical menu destinations. Legacy module pages use these same routes. */
(function(root){
 'use strict';
 const labels={overview:'ภาพรวม',approvers:'ผู้อนุมัติและผู้รับผิดชอบ',imports:'นำเข้าข้อมูล',students:'นักเรียน',staff:'บุคลากร','academic-periods':'ปีการศึกษา',academic:'ฝ่ายวิชาการ',early_childhood:'ฝ่ายปฐมวัย',budget:'ฝ่ายงบประมาณ',personnel:'ฝ่ายบุคคล',general:'ฝ่ายทั่วไป',administration:'ฝ่ายบริหาร',maintenance:'แจ้งซ่อม','finance-requests':'ขอเบิกจ่ายและจัดซื้อจัดจ้าง','student-support':'ดูแลนักเรียน','student-tracking':'ติดตามนักเรียน','media-loans':'ยืม-คืนสื่อ',documents:'เอกสาร',reports:'รายงาน',users:'ผู้ใช้และสิทธิ์',security:'สำรองและตรวจสอบ','system-status':'สถานะระบบ','admin-cleanup':'ล้างข้อมูลทดสอบ',usage:'การเข้าใช้งาน','push-status':'การเชื่อมแจ้งเตือน',tasks:'งานมอบหมาย',leave:'การลา','my-substitutes':'คาบสอนแทนของฉัน',substitutes:'จัดสอนแทน',supervision:'ลงทะเบียนนิเทศ','padeng-model':'ป่าเด็งโมเดล','classroom-research':'วิจัยในชั้นเรียน',insurance:'ประกันอุบัติเหตุ','learning-base-list':'ฐานการเรียนรู้',scholarships:'ทุนการศึกษา',merit:'บันทึกความดี',feedback:'ข้อเสนอแนะ (ไม่ระบุชื่อ)'};
 const directory=dept=>'/department-staff.html?dept='+dept;
 const routes={approvers:'/budget.html?view=roles',imports:'/import-center.html',students:'/students.html',staff:'/staff.html','academic-periods':'/academic-years.html',academic:directory('academic'),early_childhood:directory('early_childhood'),budget:directory('budget'),personnel:directory('personnel'),general:directory('general'),administration:directory('administration'),maintenance:'/maintenance.html','finance-requests':'/finance-requests.html','student-support':'/support.html','student-tracking':'/student-tracking.html','media-loans':'/media-loans.html',documents:'/documents.html',reports:'/reports.html',users:'/admin-users.html',security:'/security.html','system-status':'/system-status.html','admin-cleanup':'/admin-cleanup.html',usage:'/usage.html','push-status':'/push-status.html',tasks:'/tasks.html',leave:'/leave.html','my-substitutes':'/my-substitutes.html',substitutes:'/substitutes.html',supervision:'/supervision.html','padeng-model':'/padeng-model.html','classroom-research':'/classroom-research.html',insurance:'/insurance.html','learning-base-list':'/learning-base-list.html',scholarships:'/scholarships.html',merit:'/merit.html',feedback:'/feedback.html'};
 labels['pa-directory']='แฟ้ม PA รายบุคคล';routes['pa-directory']='/pa-directory.html';
 labels.survey='แบบประเมินและเกียรติบัตร';routes.survey='/survey.html';
 labels['assignment-orders']='สร้างคำสั่งปฏิบัติงาน';routes['assignment-orders']='/assignment-orders.html';
 const workScopes={
  'personnel-duties':{label:'คำสั่งและเวร',area:'personnel',topic:'1,3',contexts:{personnel:['1','3'],staff:['3','5']}},
  'personnel-development':{label:'พัฒนาและผลงาน',area:'personnel',topic:'6,7',contexts:{personnel:['6','7'],staff:['4','7','8']}}
 };
 const scopeUrl=key=>{const s=workScopes[key];return `/work-center.html?area=${s.area}&topic=${s.topic}&scope=${key}`;};
 function workScopeFor(area,topics){const keys=String(topics||'').split(',').filter(Boolean);if(!keys.length)return null;return Object.entries(workScopes).find(([,s])=>s.contexts[area]&&keys.every(k=>s.contexts[area].includes(k)))?.[0]||null;}
 const item=(label,url)=>({label,url});
 const groups={
  administration:[item('อนุมัติการลา','/leave.html?view=approval'),{label:'รับทราบคำสั่ง',url:'/assignment-orders.html?exec=1',orderExecOnly:true,exactOnly:true},{label:'นิเทศการสอน',url:'/supervision-admin.html',supervisionOnly:'evaluate'},{label:'ประเมินผลการนิเทศ',url:'/supervision-admin.html?view=summary',supervisionOnly:'view_all'},{label:'ประเมินผลการปฏิบัติงาน',url:'https://evaluate.banpadengschool.ac.th/',external:true,evaluationOnly:true},{label:'นิเทศ ติดตามจากเขต',url:'/api/bpdsupervisor-sso',external:true}],
  students:[item('วิเคราะห์ผู้เรียน','/learner-analysis.html')],
  academic:[{label:'E-book วิชาการ',url:'/ebooks.html',ebookOnly:true},item('โครงการ','/department.html?dept=academic'),{label:'ตารางสอน',url:'/timetable.html',timetableViewOnly:true},item('จัดตารางสอน','/timetable-auto.html'),item('โครงเวลาเรียน','/timetable-structure.html'),item('สอบและวัดผล','/work-center.html?area=academic&topic=4,6'),item('ประกันคุณภาพ','/work-center.html?area=academic&topic=7'),{label:'งานนิเทศภายใน',url:'/supervision-admin.html?view=results',supervisionOnly:'view_all|manage_evaluators'},{label:'ป่าเด็งโมเดล',url:'/padeng-model.html?view=progress',academicOnly:true},{label:'วิจัยในชั้นเรียน',url:'/classroom-research.html?view=progress',academicOnly:true},{label:'แผนการจัดการเรียนการสอน',url:'/lesson-plans.html',lessonPlanOnly:true},{label:'Q-Info',url:'https://qinfo.co/',external:true},{label:'ภาพรวม Q-Info',url:'https://qinfo.co/dashboard/index.html?information',external:true}],
  early_childhood:[item('โครงการ','/department.html?dept=early_childhood'),item('หลักสูตรและแผน','/work-center.html?area=early_childhood&topic=0,1'),item('พัฒนาการเด็ก','/work-center.html?area=early_childhood&topic=2'),item('กิจกรรมอนุบาล','/work-center.html?area=early_childhood&topic=3'),item('สื่อและสุขภาวะ','/work-center.html?area=early_childhood&topic=4,5'),item('ผู้ปกครองและคุณภาพ','/work-center.html?area=early_childhood&topic=6,7')],
  // คำขอเบิกจ่าย/จัดซื้อจัดจ้างฝั่งผู้ขออยู่ที่ ระบบสนับสนุน; ฝ่ายงบประมาณรับเรื่องที่ "บันทึกเบิกจ่ายฯ" (ขั้นอนุมัติเดิมทั้งหมด)
  budget:[item('บันทึกเบิกจ่ายและจัดซื้อจัดจ้าง','/finance-register.html'),item('โครงการในฝ่าย','/budget.html?view=plans'),item('โครงการฝ่ายอื่น','/budget.html?view=otherProjects'),item('แหล่งเงินและรายรับ','/budget.html?view=income'),item('รายงานการเงิน','/budget.html?view=reports'),item('ประวัติตรวจสอบ','/budget.html?view=audit'),item('พัสดุและครุภัณฑ์','/inventory.html')],
  personnel:[item('ภาพรวมงานบุคคล','/personnel.html'),item('สถิติวันลา','/leave-stats.html'),{label:'จัดสอนแทน',url:'/substitutes.html',substituteOnly:true},{label:'สถิติการสอนแทน',url:'/substitute-stats.html',statsOnly:true},item('โครงการ','/department.html?dept=personnel'),item('คำสั่งและเวร',scopeUrl('personnel-duties')),item('งานมอบหมาย','/tasks.html'),item('ประเมิน PA','/evaluation-results.html'),item('พัฒนาและผลงาน',scopeUrl('personnel-development')),item('ผลงานครู','/teacher-records.html?kind=works'),item('อบรมครู','/teacher-records.html?kind=training')],
  general:[item('โครงการ','/department.html?dept=general'),item('สารบรรณ','/correspondence.html'),item('อาคารสถานที่','/facilities.html'),item('จัดฐานการเรียนรู้','/learning-bases.html'),item('ยานพาหนะ','/work-center.html?area=general&topic=5'),item('ประชาสัมพันธ์','/work-center.html?area=general&topic=6,7'),{label:'รายงานพฤติกรรม',url:'/api/publicservice-sso',external:true}],
  // ระบบสนับสนุน: ผู้ขอยื่นเอกสารเบิกจ่าย ติดตามจัดซื้อจัดจ้าง และคำขอแบบลงนามเดิม
  'finance-requests':[item('ยื่นขอเบิกจ่าย','/project-documents.html'),item('ติดตามเอกสารเบิกจ่าย','/disbursement-tracking.html'),item('ติดตามจัดซื้อจัดจ้าง','/procurement.html?mine=1'),item('คำขอใช้งบ (แบบลงนาม)','/budget.html?view=requests')],
  // ระบบสนับสนุน: บันทึกความดี 2 งานย่อย
  merit:[item('บันทึกความดี','/merit.html?tab=good'),item('บันทึกการเจอเงิน','/merit.html?tab=money')],
  // งานนำเข้าข้อมูลหลักทั้งหมดอยู่ที่เมนูเดียว (ศูนย์นำเข้าข้อมูล) — นักเรียนนำเข้าที่ระบบรายงานผลการเรียน
  imports:[item('ทะเบียนครูและบุคลากร','/import-center.html?template=staff'),item('โครงการ','/import-center.html?template=projects'),
   item('คำขอใช้งบประมาณ','/import-center.html?template=budget_requests'),item('แหล่งเงินและรายรับ','/import-center.html?template=budget_income'),
   item('พัสดุและครุภัณฑ์','/import-center.html?template=inventory'),item('อาคารและสถานที่','/import-center.html?template=facilities'),
   item('ดูแลช่วยเหลือนักเรียน','/import-center.html?template=support'),
   item('ประกันอุบัติเหตุ (Excel)','/import-center.html?template=insurance'),
   {label:'นักเรียน (ระบบผลการเรียน)',url:'https://grades.banpadengschool.ac.th/admin.html#import',external:true}]
 };
 // บุคลากรในฝ่าย เป็นเมนูย่อยแรกของทุกฝ่าย (บนมือถือ กดหัวข้อฝ่ายแล้วเปิดเมนูย่อยแทนการไปหน้าบุคลากร)
 ['administration','academic','early_childhood','budget','personnel','general'].forEach(dept=>{if(groups[dept])groups[dept].unshift(item('บุคลากรในฝ่าย',directory(dept)+'&view=staff'));});
 // หน้าแรกของเมนูที่มีเมนูย่อย → เป็นเมนูย่อยแรก (กดหัวข้อเมนูแล้วเปิดเมนูย่อยเท่านั้น ไม่พาไปหน้าแรก)
 groups.students.unshift(item('รายชื่อนักเรียน','/students.html?view=list'));
 groups['finance-requests'].unshift(item('ภาพรวมคำขอ','/finance-requests.html?view=overview'));
 groups.imports.unshift(item('ภาพรวมการนำเข้า','/import-center.html?view=all'));
 const parents={tasks:'personnel',substitutes:'personnel'};
 function canonicalUrl(url){const u=new URL(url,'https://school.invalid');if(u.pathname==='/modules.html'||u.pathname==='/modules'){const route=routes[u.searchParams.get('module')];if(route)return route;}if(u.pathname==='/work-center.html'){const scope=workScopeFor(u.searchParams.get('area'),u.searchParams.get('topic'));if(scope){const target=new URL(scopeUrl(scope),'https://school.invalid');for(const [key,value] of u.searchParams)if(!target.searchParams.has(key))target.searchParams.set(key,value);return target.pathname+'?'+target.searchParams.toString()+u.hash;}}return url;}
 function parentFor(key,url){
  const u=new URL(url||routes[key]||'/','https://school.invalid'),path=u.pathname.replace(/\.html$/,'');
  if(path==='/budget'&&u.searchParams.get('view')==='roles')return 'approvers';
  if(path==='/leave'&&u.searchParams.get('view')==='approval')return 'administration';
  if(path==='/budget'&&u.searchParams.get('view')==='requests')return 'finance-requests';
  if(path==='/procurement')return u.searchParams.get('mine')==='1'?'finance-requests':'budget';
  if(path==='/supervision-admin'&&['results','evaluators'].includes(u.searchParams.get('view')))return 'academic';
  if((path==='/padeng-model'||path==='/classroom-research')&&u.searchParams.get('view')==='progress')return 'academic';
  if(path==='/department'||path==='/department-staff'){const dept=u.searchParams.get('dept');if(routes[dept])return dept;}
  if(path==='/work-center'){if(workScopeFor(u.searchParams.get('area'),u.searchParams.get('topic')))return 'personnel';const area=u.searchParams.get('area');if(routes[area])return area;}
  const owners={'/evaluation-results':'personnel','/teacher-records':'personnel','/maintenance':'maintenance','/leave-stats':'personnel','/substitute-stats':'personnel','/finance-register':'budget','/finance-requests':'finance-requests','/tasks':'personnel','/leave':'leave','/project-documents':'finance-requests','/disbursement-tracking':'finance-requests','/import-center':'imports','/inventory':'budget','/procurement':'budget','/school-bank':'budget','/budget':'budget','/correspondence':'general','/facilities':'general','/learning-bases':'general','/usage':'usage','/push-status':'push-status','/timetable':'academic','/lesson-plans':'academic','/ebooks':'academic','/substitutes':'personnel','/my-substitutes':'my-substitutes','/learner-analysis':'students','/personnel':'personnel','/supervision':'supervision','/padeng-model':'padeng-model','/classroom-research':'classroom-research','/insurance':'insurance','/learning-base-list':'learning-base-list','/scholarships':'scholarships','/merit':'merit','/student-tracking':'student-tracking','/media-loans':'media-loans','/supervision-admin':'administration','/feedback':'feedback'};
  if(owners[path])return owners[path];
  return Object.entries(routes).find(([,route])=>new URL(route,'https://school.invalid').pathname.replace(/\.html$/,'')===path)?.[0]||parents[key]||key;
 }
 function destinationKey(url){const u=new URL(canonicalUrl(url),'https://school.invalid');u.searchParams.delete('record');u.searchParams.sort();return u.origin+u.pathname+'?'+u.searchParams;}
 root.SchoolNavigation={labels,routes,groups,parents,workScopes,workScopeFor,scopeUrl,canonicalUrl,parentFor,destinationKey};
})(typeof window==='undefined'?globalThis:window);
