import {sameOrigin,escapeHTML as esc} from './access.mjs';
import {newsletterContacts} from './preview-access.mjs';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const html=(body,status=200)=>new Response(body,{status,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
const emailOf=value=>String(value||'').trim().toLowerCase();
const validEmail=email=>email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const roles=['Classroom teacher','Instructional coach','Administrator','Homeschool educator','Other educator'];
const grades=['Early childhood','Elementary','Middle school','High school','Higher education'];
const subjects=['Mathematics','Science','Reading / ELA','Social Studies','World Languages','Electives','Other'];
const disclosure='By joining, you will receive the Your Digital Learning Wall newsletter, instructional resources and announcements about upcoming live events. You can unsubscribe from marketing emails at any time.';
export async function setupNewsletter(db){
 await db.batch([
 db.prepare("CREATE TABLE IF NOT EXISTS educator_newsletter (email TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT '', grades TEXT NOT NULL DEFAULT '', subjects TEXT NOT NULL DEFAULT '', token TEXT NOT NULL UNIQUE, subscribed INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)"),
 db.prepare("CREATE TABLE IF NOT EXISTS educator_newsletter_sources (email TEXT NOT NULL, source TEXT NOT NULL, PRIMARY KEY(email,source))"),
 db.prepare("CREATE TABLE IF NOT EXISTS newsletter_campaigns (id TEXT PRIMARY KEY, subject TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'queued')"),
 db.prepare("CREATE TABLE IF NOT EXISTS newsletter_recipients (campaign_id TEXT NOT NULL, email TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'pending', PRIMARY KEY(campaign_id,email))")
 ]);
}
async function add(db,{email,name='',role='',grade='',subject='',source,now=Date.now()}){
 email=emailOf(email);if(!validEmail(email))return;
 await db.batch([
 db.prepare("INSERT INTO educator_newsletter(email,name,role,grades,subjects,token,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET name=CASE WHEN excluded.name!='' THEN excluded.name ELSE educator_newsletter.name END,role=CASE WHEN excluded.role!='' THEN excluded.role ELSE educator_newsletter.role END,grades=CASE WHEN excluded.grades!='' THEN excluded.grades ELSE educator_newsletter.grades END,subjects=CASE WHEN excluded.subjects!='' THEN excluded.subjects ELSE educator_newsletter.subjects END,updated_at=excluded.updated_at").bind(email,name,role,grade,subject,crypto.randomUUID(),now,now),
 db.prepare('INSERT OR IGNORE INTO educator_newsletter_sources(email,source) VALUES(?,?)').bind(email,source)
 ]);
}
export async function addNewsletterContact(db,details){await setupNewsletter(db);await add(db,details);}
async function syncLegacy(db){
 await setupNewsletter(db);
 // Only migrate contacts who actually agreed to the prior optional newsletter checkbox.
 // Never reactivate unsubscribed people when importing a historical registration.
 await newsletterContacts(db);
 await db.batch([
  db.prepare("INSERT OR IGNORE INTO educator_newsletter(email,name,token,created_at,updated_at) SELECT LOWER(TRIM(email)),name,LOWER(HEX(RANDOMBLOB(16))),first_joined_at,last_joined_at FROM escape_room_registrations WHERE newsletter_opt_in=1"),
  db.prepare("INSERT OR IGNORE INTO educator_newsletter(email,token,created_at,updated_at) SELECT LOWER(TRIM(email)),LOWER(HEX(RANDOMBLOB(16))),started_at,started_at FROM wall_previews WHERE newsletter_opt_in=1"),
  db.prepare("INSERT OR IGNORE INTO educator_newsletter_sources(email,source) SELECT LOWER(TRIM(email)),'Live event' FROM escape_room_registrations WHERE newsletter_opt_in=1"),
  db.prepare("INSERT OR IGNORE INTO educator_newsletter_sources(email,source) SELECT LOWER(TRIM(email)),'Guided tour' FROM wall_previews WHERE newsletter_opt_in=1")
 ]);
}
function shell(title,content){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | Your Digital Learning Wall</title><style>*{box-sizing:border-box}body{background:#eef2f8;color:#142747;font:16px/1.55 system-ui;margin:0}main{max-width:920px;margin:auto;padding:24px 18px 50px}header{display:flex;align-items:center;gap:12px;margin-bottom:24px}header img{width:52px;height:52px;object-fit:contain}header a{color:inherit;text-decoration:none;font-weight:800}section{background:white;border-radius:20px;padding:clamp(20px,4vw,40px);box-shadow:0 10px 35px #122b4f15}h1{font-size:clamp(32px,6vw,54px);line-height:1.06;margin:12px 0 20px}h2{line-height:1.2}.hero{background:#132a4d;color:white;margin-bottom:18px}.hero strong{color:#ffd65a}label{display:block;margin:10px 0;font-weight:600}input:not([type=checkbox]),select{width:100%;font:inherit;background:#fff;padding:12px;border:1px solid #a4b3ca;border-radius:9px;color:#142747}fieldset{border:0;padding:0;margin:20px 0}legend{font-weight:800}.options{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 12px}.options label{font-weight:400;margin:3px 0}input[type=checkbox]{accent-color:#142747;width:17px;height:17px;vertical-align:middle}button{background:#ffd65a;color:#142747;font:inherit;font-weight:800;border:0;border-radius:10px;padding:15px 20px;cursor:pointer;width:100%}small{display:block;color:#465774}a{color:#163b74}footer{text-align:center;margin:22px 0}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:500px){.form-grid{grid-template-columns:1fr;gap:0}}.hidden-field{position:absolute;left:-10000px}</style></head><body><main><header><a href="/account"><img src="/brand-logo.svg" alt=""> Your Digital Learning Wall</a></header>'+content+'<footer><a href="/account">Explore the Learning Wall</a> · <a href="/privacy">Privacy Policy</a></footer></main></body></html>';}
const opts=(name,values)=>'<div class="options">'+values.map(v=>'<label><input type="checkbox" name="'+name+'" value="'+esc(v)+'"> '+esc(v)+'</label>').join('')+'</div>';
export function joinPage(message=''){
 return shell('Join our educator community','<section class="hero"><strong>FREE EDUCATOR COMMUNITY</strong><h1>Play. Learn. Create.</h1><p>Get classroom-ready instructional resources, teaching strategies, and invitations to free gamified professional learning. All content areas. All grade levels.</p><p>Learn to build reusable digital escape rooms and discover new ways to engage your learners. Preregistration lets you receive updates; it is not required to join a live event.</p></section><section><h2>Join the community</h2>'+(message?'<p role="alert">'+esc(message)+'</p>':'')+'<form action="/join" method="post"><div class="form-grid"><label>First name<input name="first" autocomplete="given-name" required maxlength="70"></label><label>Last name<input name="last" autocomplete="family-name" required maxlength="70"></label></div><label>Email address<input name="email" type="email" autocomplete="email" required maxlength="254"></label><label>Professional role<select name="role" required><option value="">Select your role</option>'+roles.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label><fieldset><legend>Grade levels (optional)</legend>'+opts('grades',grades)+'</fieldset><fieldset><legend>Content areas (optional)</legend>'+opts('subjects',subjects)+'</fieldset><label class="hidden-field" aria-hidden="true">Leave blank<input name="website" tabindex="-1" autocomplete="off"></label><p><small>'+disclosure+'</small></p><button type="submit">Join the community — free</button></form></section>');
}
export async function publicNewsletter(path,req,env){
 if(path==='/join'||path==='/join/'){
  if(req.method==='GET')return html(joinPage());
  if(req.method!=='POST')return reply({error:'Method not allowed.'},405);
  if(!sameOrigin(req,env.SITE_URL))return reply({error:'Invalid request origin.'},403);
  const f=await req.formData(),email=emailOf(f.get('email')),first=String(f.get('first')||'').trim().slice(0,70),last=String(f.get('last')||'').trim().slice(0,70),role=String(f.get('role')||'');
  if(f.get('website')||!validEmail(email)||!first||!last||!roles.includes(role))return html(joinPage('Please enter your name, valid email and role.'),400);
  await addNewsletterContact(env.DB,{email,name:first+' '+last,role,grade:grades.filter(v=>f.getAll('grades').includes(v)).join(', '),subject:subjects.filter(v=>f.getAll('subjects').includes(v)).join(', '),source:'Community registration'});
  return html(shell('Registration received','<section><h1>Thank you for joining!</h1><p>Your registration has been received. Active subscribers will get instructional resources and upcoming event updates.</p><p><a href="/escape-room/">Explore the Teacher Escape Room</a></p></section>'));
 }
 if(path==='/newsletter/unsubscribe'){
  const token=new URL(req.url).searchParams.get('token')||'';
  if(!/^(?:[a-f0-9]{32}|[a-f0-9-]{36})$/.test(token))return html(shell('Unsubscribe','<section><h1>Invalid unsubscribe link</h1></section>'),400);
  if(req.method==='GET')return html(shell('Unsubscribe','<section><h1>Unsubscribe from our newsletter?</h1><form method="post" action="/newsletter/unsubscribe?token='+token+'"><button>Unsubscribe</button></form></section>'));
  if(req.method!=='POST')return reply({error:'Method not allowed.'},405);
  await setupNewsletter(env.DB);
  await env.DB.prepare('UPDATE educator_newsletter SET subscribed=0,updated_at=? WHERE token=?').bind(Date.now(),token).run();
  return html(shell('Unsubscribed','<section><h1>Unsubscribed</h1><p>You will no longer receive marketing emails from Your Digital Learning Wall.</p></section>'));
 }
 return reply({error:'Not found.'},404);
}
function configured(env){return !!(env.RESEND_API_KEY&&env.NEWSLETTER_FROM&&env.NEWSLETTER_POSTAL_ADDRESS);}
async function campaignState(db,id){
 const campaign=await db.prepare('SELECT id,subject,state,created_at FROM newsletter_campaigns WHERE id=?').bind(id).first();
 const {results}=await db.prepare('SELECT state,COUNT(*) AS count FROM newsletter_recipients WHERE campaign_id=? GROUP BY state').bind(id).all();
 return {...campaign,counts:Object.fromEntries(results.map(r=>[r.state,r.count]))};
}
export async function newsletterAdmin(path,req,env){
 const db=env.DB;await setupNewsletter(db);
 if(path==='/api/dashboard/newsletter/list'){
  await syncLegacy(db);
  const {results}=await db.prepare("SELECT n.email,n.name,n.role,n.grades,n.subjects,n.subscribed,group_concat(s.source, ', ') AS sources FROM educator_newsletter n LEFT JOIN educator_newsletter_sources s ON n.email=s.email GROUP BY n.email ORDER BY n.created_at DESC").all();
  const campaigns=(await db.prepare('SELECT id FROM newsletter_campaigns ORDER BY created_at DESC LIMIT 10').all()).results;
  return reply({configured:configured(env),contacts:results,campaigns:await Promise.all(campaigns.map(c=>campaignState(db,c.id)))});
 }
 if(path==='/api/dashboard/newsletter/create'){
  if(!configured(env))return reply({error:'Connect your email service and postal address first.'},503);
  const f=await req.json(),subject=String(f.subject||'').trim(),body=String(f.body||'').trim();
  if(f.confirm!==true||!subject||subject.length>150||!body||body.length>30000)return reply({error:'Enter a subject and body and confirm sending.'},400);
  await syncLegacy(db);
  const id=crypto.randomUUID();
  await db.batch([db.prepare('INSERT INTO newsletter_campaigns(id,subject,body,created_at) VALUES(?,?,?,?)').bind(id,subject,body,Date.now()),db.prepare('INSERT INTO newsletter_recipients(campaign_id,email) SELECT ?,email FROM educator_newsletter WHERE subscribed=1').bind(id)]);
  return reply(await campaignState(db,id));
 }
 if(path==='/api/dashboard/newsletter/next'){
  if(!configured(env))return reply({error:'Email service is not configured.'},503);
  const {id}=await req.json();
  if(typeof id!=='string')return reply({error:'Campaign required.'},400);
  const c=await db.prepare('SELECT * FROM newsletter_campaigns WHERE id=?').bind(id).first();
  if(!c)return reply({error:'Campaign not found.'},404);
  if(c.state!=='queued')return reply(await campaignState(db,id));
  const lock=await db.prepare("UPDATE newsletter_campaigns SET state='sending' WHERE id=? AND state='queued'").bind(id).run();
  if(!lock.meta.changes)return reply(await campaignState(db,id));
  try{
   await db.prepare("UPDATE newsletter_recipients SET state='skipped' WHERE campaign_id=? AND state='pending' AND email IN (SELECT email FROM educator_newsletter WHERE subscribed=0)").bind(id).run();
   const {results:rows}=await db.prepare("SELECT r.email,n.token FROM newsletter_recipients r JOIN educator_newsletter n USING(email) WHERE r.campaign_id=? AND r.state='pending' AND n.subscribed=1 ORDER BY r.email LIMIT 50").bind(id).all();
   if(!rows.length){await db.prepare("UPDATE newsletter_campaigns SET state='complete' WHERE id=?").bind(id).run();return reply(await campaignState(db,id));}
   const emails=rows.map(row=>{
    const link=env.SITE_URL+'/newsletter/unsubscribe?token='+row.token;
    return {from:env.NEWSLETTER_FROM,to:[row.email],subject:c.subject,text:c.body+'\n\nPromotional newsletter from Your Digital Learning Wall\n'+env.NEWSLETTER_POSTAL_ADDRESS+'\nUnsubscribe: '+link,headers:{'List-Unsubscribe':'<'+link+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}};
   });
   // Mark this batch before contacting the provider. An uncertain result is never retried automatically.
   await db.batch(rows.map(row=>db.prepare("UPDATE newsletter_recipients SET state='sending' WHERE campaign_id=? AND email=? AND state='pending'").bind(id,row.email)));
   const response=await fetch('https://api.resend.com/emails/batch',{method:'POST',headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'newsletter-'+id+'-'+rows[0].token},body:JSON.stringify(emails)});
   const result=await response.json().catch(()=>null);
   if(!response.ok||!Array.isArray(result?.data)||result.data.length!==rows.length)throw new Error('Email provider did not confirm the batch.');
   await db.batch(rows.map(row=>db.prepare("UPDATE newsletter_recipients SET state='accepted' WHERE campaign_id=? AND email=?").bind(id,row.email)));
   await db.prepare("UPDATE newsletter_campaigns SET state='queued' WHERE id=?").bind(id).run();
  }catch(error){
   await db.prepare("UPDATE newsletter_recipients SET state='uncertain' WHERE campaign_id=? AND state='sending'").bind(id).run();
   await db.prepare("UPDATE newsletter_campaigns SET state='review' WHERE id=?").bind(id).run();
  }
  return reply(await campaignState(db,id));
 }
 return reply({error:'Not found.'},404);
}
