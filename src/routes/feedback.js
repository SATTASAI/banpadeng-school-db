// ข้อเสนอแนะไม่ระบุชื่อ: ทุกบัญชีส่งได้ แอดมินเท่านั้นที่อ่าน
// ไม่เก็บผู้ส่ง (ไม่มี user_id/IP) · กันสแปมด้วยโควตารายวันที่อ้างอิง HMAC ของผู้ใช้+วัน ซึ่งย้อนกลับเป็นตัวบุคคลไม่ได้หากไม่มี secret
import {getCurrentUser,isAdmin,jsonResponse} from '../lib/auth.js';

export const FEEDBACK_MAX_LENGTH=2000;
export const FEEDBACK_DAILY_LIMIT=5;
const ready=new WeakSet();
export async function ensureFeedbackSchema(env){
 if(ready.has(env.DB))return;
 await env.DB.batch([
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS anonymous_feedback (
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   message TEXT NOT NULL,
   created_at TEXT NOT NULL)`),
  // จุดอ่านล่าสุดของแอดมินแต่ละคน (จุดแดงแท็บข้อเสนอแนะในหน้าข้อความ) — เก็บแค่ id ล่าสุดที่เห็น ไม่ผูกกับผู้ส่ง
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS anonymous_feedback_seen (
   user_id INTEGER PRIMARY KEY,
   last_id INTEGER NOT NULL DEFAULT 0,
   seen_at TEXT NOT NULL DEFAULT (datetime('now')))`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS anonymous_feedback_quota (
   token TEXT PRIMARY KEY,
   day TEXT NOT NULL,
   count INTEGER NOT NULL DEFAULT 0)`),
 ]);
 ready.add(env.DB);
}
const bangkokDay=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10);
// ปัดเวลาเป็นรายชั่วโมง เพื่อไม่ให้จับคู่เวลาส่งกับกิจกรรมอื่นของผู้ใช้ได้ง่าย
const hourStamp=()=>new Date().toISOString().slice(0,13).replace('T',' ')+':00:00';
async function quotaToken(env,userId,day){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(String(env.JWT_SECRET||'feedback')),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const sig=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(`anonymous-feedback:${userId}:${day}`));
 return [...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
export function cleanFeedback(text){
 const value=String(text??'').replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim();
 if(!value||value.length>FEEDBACK_MAX_LENGTH)return null;
 return value;
}

export async function handleFeedbackRoute(request,env,pathname,method){
 if(pathname!=='/api/feedback'&&pathname!=='/api/feedback/unread'&&pathname!=='/api/feedback/seen')return null;
 const user=await getCurrentUser(request,env);
 if(!user?.id)return jsonResponse({error:'กรุณาเข้าสู่ระบบ'},401);
 await ensureFeedbackSchema(env);
 // แท็บข้อเสนอแนะในหน้าข้อความ (มือถือ) เฉพาะแอดมิน: มีข้อเสนอแนะใหม่ที่ยังไม่เห็นไหม
 if(pathname==='/api/feedback/unread'&&method==='GET'){
  if(!isAdmin(user))return jsonResponse({admin:false,unread:false},200,{'Cache-Control':'no-store'});
  const row=await env.DB.prepare('SELECT (SELECT COALESCE(MAX(id),0) FROM anonymous_feedback) AS latest,(SELECT last_id FROM anonymous_feedback_seen WHERE user_id=?) AS seen').bind(user.id).first();
  const latest=Number(row?.latest||0),seen=Number(row?.seen||0);
  return jsonResponse({admin:true,unread:latest>seen,latest_id:latest},200,{'Cache-Control':'no-store'});
 }
 if(pathname==='/api/feedback/seen'&&method==='POST'){
  if(!isAdmin(user))return jsonResponse({error:'เฉพาะผู้ดูแลระบบ'},403);
  if(user.view_as)return jsonResponse({ok:true,skipped:true});
  const body=await request.json().catch(()=>({}));
  const latest=Number((await env.DB.prepare('SELECT COALESCE(MAX(id),0) AS n FROM anonymous_feedback').first())?.n||0);
  const id=Math.min(Math.max(0,Math.trunc(Number(body?.id)||0)),latest);
  await env.DB.prepare(`INSERT INTO anonymous_feedback_seen (user_id,last_id,seen_at) VALUES (?,?,datetime('now'))
   ON CONFLICT(user_id) DO UPDATE SET last_id=MAX(last_id,excluded.last_id),seen_at=excluded.seen_at`).bind(user.id,id).run();
  return jsonResponse({ok:true});
 }
 if(pathname!=='/api/feedback')return jsonResponse({error:'Method not allowed'},405);
 if(method==='GET'){
  if(!isAdmin(user))return jsonResponse({canRead:false,max:FEEDBACK_MAX_LENGTH},200,{'Cache-Control':'no-store'});
  // ?from=YYYY-MM-DD&to=YYYY-MM-DD (วันที่ไทย) หรือ ?all=1 → ทุกรายการในช่วง (สูงสุด 5000) ไว้สรุป PDF/DOCX · ไม่ส่ง = ล่าสุด 200 รายการ
  const url=new URL(request.url),iso=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v:'';
  const from=iso(url.searchParams.get('from')),to=iso(url.searchParams.get('to')),ranged=!!(from||to||url.searchParams.get('all'));
  if(from&&to&&from>to)return jsonResponse({error:'วันที่เริ่มต้องไม่เกินวันที่สิ้นสุด'},400);
  const where=[],binds=[];
  if(from){where.push("date(created_at,'+7 hours')>=?");binds.push(from);}
  if(to){where.push("date(created_at,'+7 hours')<=?");binds.push(to);}
  const {results}=await env.DB.prepare(`SELECT id,message,created_at FROM anonymous_feedback${where.length?' WHERE '+where.join(' AND '):''} ORDER BY id DESC LIMIT ${ranged?5000:200}`).bind(...binds).all();
  const total=Number((await env.DB.prepare('SELECT COUNT(*) AS n FROM anonymous_feedback').first())?.n||0);
  return jsonResponse({canRead:true,items:results,total,max:FEEDBACK_MAX_LENGTH},200,{'Cache-Control':'no-store'});
 }
 if(method==='POST'){
  if(user.view_as)return jsonResponse({error:'โหมดดูในสิทธิ์ผู้อื่นส่งข้อเสนอแนะไม่ได้'},403);
  let body;try{body=await request.json();}catch{return jsonResponse({error:'ข้อมูลไม่ถูกต้อง'},400);}
  const message=cleanFeedback(body?.message);
  if(!message)return jsonResponse({error:`กรุณาพิมพ์ข้อเสนอแนะ (ไม่เกิน ${FEEDBACK_MAX_LENGTH} ตัวอักษร)`},400);
  const day=bangkokDay(),token=await quotaToken(env,user.id,day);
  await env.DB.prepare('DELETE FROM anonymous_feedback_quota WHERE day<>?').bind(day).run();
  const used=await env.DB.prepare('SELECT count FROM anonymous_feedback_quota WHERE token=?').bind(token).first();
  if((used?.count||0)>=FEEDBACK_DAILY_LIMIT)return jsonResponse({error:`ส่งได้วันละ ${FEEDBACK_DAILY_LIMIT} ครั้ง ลองใหม่พรุ่งนี้`},429);
  await env.DB.batch([
   env.DB.prepare('INSERT INTO anonymous_feedback (message,created_at) VALUES (?,?)').bind(message,hourStamp()),
   env.DB.prepare(`INSERT INTO anonymous_feedback_quota (token,day,count) VALUES (?,?,1)
    ON CONFLICT(token) DO UPDATE SET count=count+1`).bind(token,day),
  ]);
  return jsonResponse({ok:true},201);
 }
 return jsonResponse({error:'Method not allowed'},405);
}
