import {serveLessonVideo} from './lesson-videos.mjs';
import {questions} from '../survey-questions.js';
import { controls, dialogs } from './preview-markup.mjs';
import { sameOrigin } from './access.mjs';

const cookieName = '__Host-wall-preview';
const hour = 3600000;
const headers = {'Cache-Control':'private, no-store'};
const reply = (data,status=200) => Response.json(data,{status,headers});
const redirect = path => new Response(null,{status:303,headers:{...headers,Location:path}});

function browserId(request) {
 const cookie = request.headers.get('Cookie') || '';
 const id = cookie.split(';').map(value=>value.trim()).find(value=>value.startsWith(cookieName+'='))?.slice(cookieName.length+1);
 return /^[a-f0-9-]{36}$/.test(id ?? '') ? id : null;
}
export function addPreviewCookie(request,responseHeaders) {
 if(!browserId(request))responseHeaders.append('Set-Cookie',cookieName+'='+crypto.randomUUID()+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000');
}
async function browserHash(request) {
 const id=browserId(request);
 if(!id)return null;
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id))),byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function setup(db) {
 await db.batch([
  db.prepare(`CREATE TABLE IF NOT EXISTS wall_previews(
   email TEXT PRIMARY KEY, browser TEXT UNIQUE NOT NULL, started_at INTEGER NOT NULL,
   ended INTEGER NOT NULL DEFAULT 0, feedback TEXT, newsletter_opt_in INTEGER NOT NULL DEFAULT 0, newsletter_prompted INTEGER NOT NULL DEFAULT 0)`),
  db.prepare(`CREATE TABLE IF NOT EXISTS wall_preview_help(
   id TEXT PRIMARY KEY, email TEXT NOT NULL, message TEXT NOT NULL,
   submitted_at INTEGER NOT NULL, browser TEXT NOT NULL)`),
  db.prepare('CREATE INDEX IF NOT EXISTS wall_preview_help_browser ON wall_preview_help(browser,submitted_at)')
 ]);
 for(const [column,definition] of [['newsletter_opt_in','INTEGER NOT NULL DEFAULT 0'],['newsletter_prompted','INTEGER NOT NULL DEFAULT 0']]){
  try{await db.prepare('ALTER TABLE wall_previews ADD COLUMN '+column+' '+definition).run();}
  catch(error){if(!String(error.message).toLowerCase().includes('duplicate column'))throw error;}
 }

}
async function find(db,browser) {
 try{return await db.prepare('SELECT started_at,ended FROM wall_previews WHERE browser=?').bind(browser).first();}
 catch(error){if(String(error.message).includes('no such table: wall_previews'))return null;throw error;}
}
function emailFrom(form) {
 const email=String(form.get('email') ?? '').trim().toLowerCase();
 return email.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
}
export async function previewAPI(path,request,env,now=Date.now()) {
 if(request.method!=='POST')return reply({error:'Method not allowed.'},405);
 if(!sameOrigin(request,env.SITE_URL))return reply({error:'Invalid request origin.'},403);
 const browser=await browserHash(request);
 if(!browser)return reply({error:'Reload this page and try again with cookies enabled.'},400);
 if(!['/api/preview/start','/api/preview/help','/api/preview/end','/api/preview/feedback'].includes(path))return reply({error:'Not found.'},404);
 await setup(env.DB);
 if(path==='/api/preview/start'){
  const form=await request.formData(),email=emailFrom(form),newsletterOptIn=form.get('newsletter')==='yes'?1:0;
  if(!email)return reply({error:'Enter a valid email address.'},400);
  const added=await env.DB.prepare('INSERT OR IGNORE INTO wall_previews (email,browser,started_at,newsletter_opt_in,newsletter_prompted) VALUES (?,?,?,?,1)').bind(email,browser,now,newsletterOptIn).run();
  if(!added.meta.changes)return reply({error:'This email or browser already started a preview. Use Request help if you lost access.'},409);
  return reply({started:true});
 }
 if(path==='/api/preview/help'){
  const form=await request.formData();
  const email=emailFrom(form),message=String(form.get('message')??'').trim();
  if(!email || !message || message.length>500)return reply({error:'Enter a valid email and a message of up to 500 characters.'},400);
  const saved=await env.DB.prepare(`INSERT INTO wall_preview_help (id,email,message,submitted_at,browser)
   SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM wall_preview_help WHERE browser=? AND submitted_at>?)<3`)
   .bind(crypto.randomUUID(),email,message,now,browser,browser,now-hour).run();
  if(!saved.meta.changes)return reply({error:'Please wait before sending another message.'},429);
  return reply({received:true});
 }
 const preview=await find(env.DB,browser);
 if(!preview || now-preview.started_at>24*hour)return reply({error:'Preview access expired.'},403);
 if(path==='/api/preview/end'){
  await env.DB.prepare('UPDATE wall_previews SET ended=1 WHERE browser=?').bind(browser).run();
  return reply({ended:true});
 }
 const {answers}=await request.json();
 if(!Array.isArray(answers) || answers.length>32 || answers.some(item=>!Array.isArray(item)||item.length!==2||!/^q[0-2]$|^other[0-2]$/.test(item[0])||typeof item[1]!=='string'||item[1].length>250))return reply({error:'Invalid feedback.'},400);
 await env.DB.prepare('UPDATE wall_previews SET feedback=?,ended=1 WHERE browser=? AND feedback IS NULL').bind(JSON.stringify(answers),browser).run();
 return reply({saved:true});
}

export async function previewAsset(path,request,env,now=Date.now()) {
 if(!['GET','HEAD'].includes(request.method))return reply({error:'Method not allowed.'},405);
 if(path==='/preview')return redirect('/preview/');
 const browser=await browserHash(request);
 const entry=path==='/preview/';
 const denied=()=>entry?redirect('/account#preview-help'):reply({error:'Preview access expired.'},403);
 if(!browser)return denied();
 const preview=await find(env.DB,browser);
 if(!preview || preview.ended || now>=preview.started_at+hour)return denied();
 const lessonVideo=await serveLessonVideo(request,env.LESSON_VIDEOS);
 if(lessonVideo)return lessonVideo;
 const assetPath=path.slice('/preview'.length);
 if(!entry && !/^\/(?:[\w.-]+\.(?:js|css)|assets\/[\w./%+-]+\.(?:webp|png|jpg|jpeg|gif|svg|avif))$/i.test(assetPath))return reply({error:'Not found.'},404);
 const url=new URL(request.url);
 url.pathname=entry?'/':assetPath;
 const asset=await env.ASSETS.fetch(new Request(url,request));
 const response=new Response(asset.body,asset);
 response.headers.set('Cache-Control',headers['Cache-Control']);
 response.headers.set('X-Content-Type-Options','nosniff');
 if(!entry || !asset.ok || request.method==='HEAD')return response;
 return new HTMLRewriter()
  .on('head',{element(element){element.append('<link rel="stylesheet" href="tour.css?v=live1">',{html:true});}})
  .on('body',{element(element){element.setAttribute('data-preview-deadline',String(preview.started_at+hour));element.append(dialogs,{html:true});}})
  .on('main',{element(element){element.setAttribute('id','previewWall');element.before(controls,{html:true});}})
  .on('label.search-box',{element(element){element.before('<div class="preview-search-tools">',{html:true});element.after('</div>',{html:true});}})
  .transform(response);
}

export async function previewRecords(db) {
 await setup(db);
 const [previews,help,survey]=await Promise.all([
  db.prepare('SELECT email,started_at FROM wall_previews ORDER BY started_at DESC LIMIT 200').all(),
  db.prepare('SELECT email,message,submitted_at FROM wall_preview_help ORDER BY submitted_at DESC LIMIT 100').all(),
  surveySummary(db)
 ]);
 return {previews:previews.results,help:help.results,survey};
}


async function setupEscapeRegistrations(db){
 await db.prepare(`CREATE TABLE IF NOT EXISTS escape_room_registrations(
  email TEXT PRIMARY KEY,name TEXT NOT NULL,newsletter_opt_in INTEGER NOT NULL DEFAULT 0,
  newsletter_prompted INTEGER NOT NULL DEFAULT 0,first_joined_at INTEGER NOT NULL,last_joined_at INTEGER NOT NULL
 )`).run();
}
export async function saveEscapeRoomContact(db,{email,name,newsletterOptIn,now=Date.now()}){
 await setupEscapeRegistrations(db);
 const cleanEmail=String(email||'').trim().toLowerCase(),cleanName=String(name||'').trim().slice(0,70);
 if(!cleanEmail||!cleanName)return;
 await db.prepare(`INSERT INTO escape_room_registrations(email,name,newsletter_opt_in,newsletter_prompted,first_joined_at,last_joined_at)
  VALUES (?,?,?,1,?,?) ON CONFLICT(email) DO UPDATE SET name=excluded.name,
  newsletter_opt_in=MAX(escape_room_registrations.newsletter_opt_in,excluded.newsletter_opt_in),
  newsletter_prompted=1,last_joined_at=excluded.last_joined_at`).bind(cleanEmail,cleanName,newsletterOptIn?1:0,now,now).run();
}
export async function newsletterContacts(db){
 await setup(db);await setupEscapeRegistrations(db);
 const [tours,live]=await Promise.all([
  db.prepare('SELECT email,started_at,newsletter_opt_in,newsletter_prompted FROM wall_previews ORDER BY started_at').all(),
  db.prepare('SELECT email,name,first_joined_at,last_joined_at,newsletter_opt_in,newsletter_prompted FROM escape_room_registrations ORDER BY first_joined_at').all()
 ]);
 return {tours:tours.results,live:live.results};
}

async function surveySummary(db) {
 const counts=await db.prepare('SELECT COUNT(*) AS started, COUNT(feedback) AS submitted FROM wall_previews').first();
 const {results}=await db.prepare(`
  WITH selections AS (
   SELECT preview.browser, json_extract(answer.value,'$[0]') AS question,
    json_extract(answer.value,'$[1]') AS choice
   FROM wall_previews AS preview
   JOIN json_each(CASE WHEN json_valid(preview.feedback) THEN preview.feedback ELSE '[]' END) AS answer
   WHERE answer.type='array'
  )
  SELECT question, CASE WHEN question IN ('other0','other1','other2') THEN 'Other' ELSE choice END AS label,
   COUNT(DISTINCT browser) AS picks
  FROM selections WHERE typeof(choice)='text' AND trim(choice)<>''
  GROUP BY question,label
 `).all();
 const picks=new Map(results.map(({question,label,picks})=>[JSON.stringify([question,label]),picks]));
 return {...counts,questions:questions.map(([title,options],index)=>({
  title,
  options:[...options.map(label=>({label,count:picks.get(JSON.stringify(['q'+index,label]))||0})),
   {label:'Other',count:picks.get(JSON.stringify(['other'+index,'Other']))||0}]
 }))};
}
