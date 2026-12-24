import {serveLessonVideo} from './lesson-videos.mjs';
import {handleRequest as escapeRoomRequest,initialRoom as initialEscapeRoom} from './escape-room/room.mjs';
import {addPreviewCookie,previewAPI,previewAsset,previewRecords,newsletterContacts,saveEscapeRoomContact} from './preview-access.mjs';
import {entryHead,entryDialog} from './preview-entry.mjs';
import { verifyToken } from '@clerk/backend';
import Stripe from 'stripe';
import { hasAccess, sessionToken, sameOrigin, escapeHTML as esc } from './access.mjs';
import {complimentaryAccess,complimentaryTeacherAccess,complimentaryAPI} from './complimentary.mjs';
import {page} from './page.mjs';
import {privacyPage} from './privacy-page.mjs';
import {termsPage} from './terms-page.mjs';
import {countPageView,visitorTraffic} from './visitor-traffic.mjs';
import {publicNewsletter,newsletterAdmin,addNewsletterContact} from './newsletter.mjs';
import {dashboardPage} from './dashboard-page.mjs';
import {livePage} from './live-page.mjs';
import {liveAPI,reconcileBooking} from './live.mjs';
import {subscriptionRecord,completeTeacherSetup,validatePrices,cancelSubscription,SEAT_LIMIT,TEACHER_OFFER} from './billing.mjs';
import {createJoinLink,joinClass,classCode,ensureRosterTables,uploadRoster} from './roster.mjs';
import {autoEnroll,removeLearner,rosterWithStatus} from './roster-enrollment.mjs';
import {youtubePublicData,refreshYoutube} from './youtube.mjs';
const json = (data, status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
async function escapeRoomAsset(req,env,key,type) {
 if(!env.LESSON_VIDEOS)return json({error:'Video storage is unavailable.'},503);
 const meta=await env.LESSON_VIDEOS.head(key);if(!meta)return json({error:'Escape room media not found.'},404);
 const size=meta.size,raw=req.headers.get('Range')||'';let range=null,status=200;
 if(raw){
  if(!raw.startsWith('bytes='))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
  const parts=raw.slice(6).split('-');const start=Number(parts[0]);const end=Math.min(parts[1]?Number(parts[1]):size-1,size-1);
  if(parts.length!==2||!parts[0]||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
  range={offset:start,length:end-start+1};status=206;
 }
 const object=await env.LESSON_VIDEOS.get(key,range?{range}:undefined);if(!object)return json({error:'Escape room media not found.'},404);
 const headers=new Headers({'Content-Type':type,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff','Content-Length':String(range?range.length:size)});
 if(range)headers.set('Content-Range','bytes '+range.offset+'-'+(range.offset+range.length-1)+'/'+size);
 return new Response(req.method==='HEAD'?null:object.body,{status,headers});
}
function stripeClient(env) { return new Stripe(env.STRIPE_SECRET_KEY,{httpClient:Stripe.createFetchHttpClient(),maxNetworkRetries:2}); }
async function identity(req,env) {
 const token = sessionToken(req);
 if (!token) return null;
 try {
  const claims = await verifyToken(token,{jwtKey:env.CLERK_JWT_KEY,authorizedParties:[env.SITE_URL]});
  if (claims.iss !== env.CLERK_ISSUER || !claims.sub || !claims.sid) return null;
  return claims.sub;
 } catch { return null; }
}
async function ownAccess(user,env,plan) {
 const rows=await env.DB.prepare('SELECT status,access_until,plan FROM subscriptions WHERE user_id=?').bind(user).all();
 return hasAccess(rows.results.filter(row=>!plan || row.plan===plan));
}
async function teacherActive(user,env){return await ownAccess(user,env,'teacher') || !!await complimentaryTeacherAccess(user,env);}
async function allowed(user,env) {
 if(env.OWNER_USER_ID && user===env.OWNER_USER_ID)return true;
 if(await ownAccess(user,env)||await complimentaryAccess(user,env))return true;
 const rows=await env.DB.prepare("SELECT s.status,s.access_until FROM learners l JOIN subscriptions s ON s.user_id=l.teacher_id WHERE l.learner_id=? AND s.plan='teacher'").bind(user).all();
 if(hasAccess(rows.results))return true;
 const teachers=await env.DB.prepare('SELECT teacher_id FROM learners WHERE learner_id=?').bind(user).all();
 for(const teacher of teachers.results)if(await complimentaryTeacherAccess(teacher.teacher_id,env))return true;
 return false;
}
async function syncCustomer(customer,user,env,stripe) {
 // A Checkout return URL grants nothing: retrieve the completed session server-side.
 const offer=await env.DB.prepare('SELECT * FROM teacher_offers WHERE user_id=?').bind(user).first();
 if(offer && !offer.used){
  const session=await stripe.checkout.sessions.retrieve(offer.checkout_id);
  if(session.status==='complete')await completeTeacherSetup(session,user,env,stripe);
 }
 const list=await stripe.subscriptions.list({customer,status:'all',limit:100});
 if(list.has_more)throw new Error('Subscription reconciliation needs pagination');
 const statements=[env.DB.prepare('DELETE FROM subscriptions WHERE user_id=?').bind(user)];
 for(const sub of list.data){
  const row=subscriptionRecord(sub,env);
  if(row)statements.push(env.DB.prepare('INSERT INTO subscriptions(subscription_id,user_id,status,access_until,plan,canceling) VALUES (?,?,?,?,?,?)').bind(row.id,user,row.status,row.until,row.plan,Number(row.canceling)));
 }
 await env.DB.batch(statements);
}
async function customerFor(user,env,stripe) {
 let row=await env.DB.prepare('SELECT customer_id FROM customers WHERE user_id=?').bind(user).first();
 if (row) return row.customer_id;
 const customer=await stripe.customers.create({metadata:{word_wall_user_id:user}},{idempotencyKey:`word-wall-customer-${user}`});
 await env.DB.prepare('INSERT OR IGNORE INTO customers(user_id,customer_id) VALUES (?,?)').bind(user,customer.id).run();
 row=await env.DB.prepare('SELECT customer_id FROM customers WHERE user_id=?').bind(user).first();
 return row.customer_id;
}
function configured(env) { return ['DB','SITE_URL','CLERK_PUBLISHABLE_KEY','CLERK_ISSUER','CLERK_JWT_KEY','STRIPE_SECRET_KEY','STRIPE_PUBLISHABLE_KEY','STRIPE_INDIVIDUAL_PRICE_ID','STRIPE_TEACHER_PRICE_ID','STRIPE_TEACHER_INTRO_PRICE_ID','STRIPE_WEBHOOK_SECRET'].every(k=>!!env[k]); }
export class EscapeRoomRoom {
 constructor(ctx,env){this.ctx=ctx;this.env=env;}
 fetch(request){
  return escapeRoomRequest(request,null,(update,write)=>this.ctx.storage.transaction(async tx=>{
   const state=(await tx.get('room'))??initialEscapeRoom();
   const result=update(state);
   if(write&&result.status===200)await tx.put('room',state);
   return result;
  }));
 }
}
export default {
 async scheduled(event,env,ctx) {
  ctx.waitUntil(refreshYoutube(env).catch(error=>console.error('Scheduled YouTube check failed',error.name)));
 },
 async fetch(req,env,ctx) {
  const url=new URL(req.url), path=url.pathname;
  try {
   if(['/join','/join/','/newsletter/unsubscribe'].includes(path))return await publicNewsletter(path,req,env);
   if(path==='/escape-room/api') {
    if(req.method!=='POST')return json({error:'Method not allowed.'},405);
    if(!env.ESCAPE_ROOM)return json({error:'The live room is not configured yet.'},503);
    let payload;try{payload=await req.clone().json();}catch{return json({error:'Invalid request.'},400);}
    const headers=new Headers(req.headers);headers.delete('X-Escape-Host');
    const hostView=payload.view==='host'||payload.view==='project';
    const hostAction=['start','pause','resume','correct','incorrect','award','reset','projection','set-live'].includes(payload.action);
    if(hostView||hostAction){if(!sameOrigin(req,env.SITE_URL))return json({error:'Invalid request origin.'},403);const hostUser=await identity(req,env);if(!env.OWNER_USER_ID||hostUser!==env.OWNER_USER_ID)return json({error:'Sign in with the site owner account to use host controls.'},403);headers.set('X-Escape-Host','1');}
    const liveRoom=await env.ESCAPE_ROOM.get(env.ESCAPE_ROOM.idFromName('teacher-escape-room')).fetch(new Request(req,{headers}));
    if(payload.action==='join'&&liveRoom.ok){try{await saveEscapeRoomContact(env.DB,{email:payload.email,name:payload.name,newsletterOptIn:payload.newsletterOptIn===true});if(payload.newsletterOptIn===true)await addNewsletterContact(env.DB,{email:payload.email,name:String(payload.name||'').slice(0,70),source:'Live event'});}catch(error){console.error('Escape room contact archive failed',error.name);}}
    return liveRoom;
   }
   if(path==='/escape-room')return Response.redirect(env.SITE_URL+'/escape-room/',308);
   const videoFile=path.startsWith('/escape-room/media/')?path.slice('/escape-room/media/'.length):'';
   if(['01.mp4','02.mp4','03.mp4','04.mp4','05.mp4','06.mp4','07.mp4','08.mp4'].includes(videoFile)&&['GET','HEAD'].includes(req.method))return escapeRoomAsset(req,env,videoFile,'video/mp4');
   if(path==='/escape-room/treasure-islands.webp'&&['GET','HEAD'].includes(req.method))return escapeRoomAsset(req,env,'treasure-islands.webp','image/webp');
   if(path.startsWith('/escape-room/')){if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed.'},405);const asset=await env.ASSETS.fetch(req);const response=new Response(asset.body,asset);response.headers.set('Cache-Control','public, max-age=300');response.headers.set('X-Content-Type-Options','nosniff');return response;}
   if (['/assets/guides/teacher-guide.pdf','/assets/guides/learner-guide.pdf'].includes(path) && ['GET','HEAD'].includes(req.method)) {
    const asset=await env.ASSETS.fetch(req);const response=new Response(asset.body,asset);
    if(asset.ok){response.headers.set('Content-Type','application/pdf');response.headers.set('Content-Disposition','inline');}
    response.headers.set('X-Content-Type-Options','nosniff');return response;
   }
   if (['/terms','/terms/','/terms-of-service'].includes(path) && ['GET','HEAD'].includes(req.method)) return new Response(req.method==='HEAD'?null:termsPage(),{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
   if (['/privacy','/privacy/','/privacy-policy'].includes(path) && ['GET','HEAD'].includes(req.method)) return new Response(req.method==='HEAD'?null:privacyPage(),{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
   if (['/membership-client.js','/roster-csv.mjs','/live-client.js','/live-badge.js','/live-indicator.gif','/brand-logo.svg','/brand.css','/memory-matrix.js','/memory-matrix.css','/pidoku.js','/pidoku.css','/match-lab.js','/match-lab.css','/game-celebration.js','/real-number-challenge.js','/real-number-challenge.css','/order-real-numbers-8-2d.png'].includes(path) && req.method==='GET') return env.ASSETS.fetch(req);
   if (path==='/api/config' && req.method==='GET') return json({publishableKey:env.CLERK_PUBLISHABLE_KEY || '',stripePublishableKey:env.STRIPE_PUBLISHABLE_KEY || '',configured:configured(env)});
   if (['/preview-entry.css','/preview-entry.js'].includes(path) && req.method==='GET')return env.ASSETS.fetch(req);
   if (env.DB && path.startsWith('/api/preview/')){
    const signup=path==='/api/preview/start'&&req.method==='POST'?req.clone():null;
    const response=await previewAPI(path,req,env);
    if(signup&&response.ok){try{const fields=await signup.formData();if(fields.get('newsletter')==='yes')await addNewsletterContact(env.DB,{email:fields.get('email'),source:'Guided tour'});}catch(error){console.error('Newsletter contact archive failed',error.name);}}
    return response;
   }
   if (env.DB && (path==='/preview'||path.startsWith('/preview/')))return await previewAsset(path,req,env);
   if (path==='/account' && req.method==='GET') {
    countPageView(req,env,ctx);
    const accountHeaders=new Headers({'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
    addPreviewCookie(req,accountHeaders);
    return new Response(page(env).replace('</head>',entryHead+'</head>').replace('</body>',entryDialog+'</body>'),{headers:accountHeaders});
   }
   if(path==='/live' && req.method==='GET')return new Response(livePage(),{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
   if(path==='/api/live/public' && req.method==='GET')return json(await youtubePublicData(env));
   if (!configured(env)) return json({error:'Membership setup is still in progress. Please check back soon.'},503);
   const stripe=stripeClient(env);
   if (path==='/api/stripe/webhook' && req.method==='POST') {
    let event;
    try { event=await stripe.webhooks.constructEventAsync(await req.text(),req.headers.get('stripe-signature'),env.STRIPE_WEBHOOK_SECRET,undefined,Stripe.createSubtleCryptoProvider()); }
    catch { return json({error:'Invalid webhook signature'},400); }
    if (event.type.startsWith('customer.subscription.') || event.type==='checkout.session.completed' || event.type==='invoice.paid' || event.type==='invoice.payment_failed') {
     const obj=event.data.object;
     if(obj.metadata?.tutoring_booking){const booking=await env.DB.prepare('SELECT * FROM tutoring_bookings WHERE id=?').bind(obj.metadata.tutoring_booking).first();await reconcileBooking(booking,env,stripe);return json({received:true});}
     const customer=typeof obj.customer==='string'?obj.customer:obj.customer?.id;
     const row=customer && await env.DB.prepare('SELECT user_id FROM customers WHERE customer_id=?').bind(customer).first();
     if (row) await syncCustomer(customer,row.user_id,env,stripe);
    }
    return json({received:true});
   }
   const user=await identity(req,env);
   if (!user) {
    if(path.startsWith('/api/')) return json({error:'Please sign in.'},401);
    if(req.headers.get('sec-fetch-dest')==='document' || path==='/' || path==='/index.html' || path==='/diagnostic' || path==='/diagnostic/' || path==='/diagnostic/index.html') return Response.redirect(`${env.SITE_URL}/account`,302);
    return json({error:'Sign in required'},401);
   }
   if(path==='/dashboard' && req.method==='GET'){
    if(!env.OWNER_USER_ID || user!==env.OWNER_USER_ID)return new Response('Owner access required.',{status:403});
    return new Response(dashboardPage(),{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
   }
   if(path.startsWith('/api/live/question-image/')&&req.method==='GET'){
    if(!await allowed(user,env))return json({error:'An active membership or teacher class enrollment is required.'},403);
    const id=decodeURIComponent(path.slice('/api/live/question-image/'.length));
    const question=await env.DB.prepare('SELECT user_id,image_key FROM live_questions WHERE id=? AND removed=0').bind(id).first();
    if(!question?.image_key||(!env.OWNER_USER_ID||user!==env.OWNER_USER_ID)&&question.user_id!==user)return json({error:'Image not found.'},404);
    if(!env.QUESTION_IMAGES)return json({error:'Image storage is not available.'},503);
    const object=await env.QUESTION_IMAGES.get(question.image_key);
    if(!object)return json({error:'Image not found.'},404);
    const type=object.httpMetadata?.contentType;
    if(!['image/jpeg','image/png','image/webp'].includes(type))return json({error:'Image unavailable.'},404);
    return new Response(object.body,{headers:{'Content-Type':type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
   }
   if(path.startsWith('/api/')) {
    if(req.method!=='POST') return json({error:'Method not allowed'},405);
    if(!sameOrigin(req,env.SITE_URL)) return json({error:'Invalid request origin'},403);
    if(path.startsWith('/api/dashboard/newsletter/')){
     if(!env.OWNER_USER_ID||user!==env.OWNER_USER_ID)return json({error:'Owner access required.'},403);
     return await newsletterAdmin(path,req,env);
    }
    if(path==='/api/dashboard/newsletter-contacts'){
     if(!env.OWNER_USER_ID || user!==env.OWNER_USER_ID)return json({error:'Owner access required.'},403);
     return json(await newsletterContacts(env.DB));
    }
    if(path==='/api/dashboard/previews'){
     if(!env.OWNER_USER_ID || user!==env.OWNER_USER_ID)return json({error:'Owner access required.'},403);
     return json(await previewRecords(env.DB));
    }
    if(path==='/api/dashboard/traffic'){
     if(!env.OWNER_USER_ID || user!==env.OWNER_USER_ID)return json({error:'Owner access required.'},403);
     return json(await visitorTraffic(env.DB));
    }
    if(path==='/api/dashboard'){
     if(!env.OWNER_USER_ID || user!==env.OWNER_USER_ID)return json({error:'Owner access required.'},403);
     const [subscriptions,learners,grants]=await Promise.all([env.DB.prepare('SELECT user_id,status,access_until,plan,canceling FROM subscriptions ORDER BY access_until DESC LIMIT 500').all(),env.DB.prepare('SELECT teacher_id,learner_id,display_name,joined_at FROM learners ORDER BY joined_at DESC LIMIT 500').all(),env.DB.prepare('SELECT user_id,label,expires_at,revoked FROM complimentary_access ORDER BY created_at DESC LIMIT 500').all()]);
     const counts=await env.DB.prepare("SELECT (SELECT COUNT(DISTINCT user_id) FROM subscriptions WHERE status IN ('active','trialing') AND access_until>?) AS members,(SELECT COUNT(*) FROM learners) AS learners").bind(Math.floor(Date.now()/1000)).first();
     return json({subscriptions:subscriptions.results,learners:learners.results,grants:grants.results,counts});
    }
    if(path.startsWith('/api/complimentary/'))return await complimentaryAPI(path,await req.json(),user,env);
    if(path.startsWith('/api/live/')||path.startsWith('/api/tutoring/')){
     let body;
     if(path==='/api/live/question'&&req.headers.get('content-type')?.toLowerCase().includes('multipart/form-data')){
      const form=await req.formData(),imageFile=form.get('image');
      body={kind:form.get('kind'),body:form.get('body'),imageFile:imageFile&&typeof imageFile==='object'?imageFile:null};
     }else body=await req.json();
     return await liveAPI(path,body,user,env,stripe,allowed,customerFor);
    }
    if(path==='/api/status') {
     const customer=await env.DB.prepare('SELECT customer_id FROM customers WHERE user_id=?').bind(user).first();
     if(customer)await syncCustomer(customer.customer_id,user,env,stripe);
     const rows=await env.DB.prepare('SELECT status,access_until,plan,canceling FROM subscriptions WHERE user_id=?').bind(user).all();
     const activeRows=rows.results.filter(row=>hasAccess([row]));
     const offer=await env.DB.prepare('SELECT used FROM teacher_offers WHERE user_id=?').bind(user).first();
     const enrollment=await autoEnroll(user,env,teacherActive);
     const complimentary=await complimentaryAccess(user,env),freeTeacher=!!await complimentaryTeacherAccess(user,env);
     return json({enrollment,owner:!!env.OWNER_USER_ID && user===env.OWNER_USER_ID,active:await allowed(user,env),hasCustomer:!!customer,teacher:freeTeacher || activeRows.some(row=>row.plan==='teacher'),complimentary:!!complimentary,complimentaryTeacher:freeTeacher,ownMembership:activeRows.length>0,canceling:activeRows.some(row=>row.canceling),accessUntil:activeRows.length?Math.max(...activeRows.map(r=>r.access_until)):null,teacherOfferUsed:!!offer?.used});
    }
    if(path==='/api/checkout') {
     const body=await req.json();
     if(!['individual','teacher'].includes(body.plan) || body.accepted!==true)return json({error:'Choose a membership and agree to its payment schedule.'},400);
     const lock=crypto.randomUUID();
     const now=Math.floor(Date.now()/1000);
     const acquired=await env.DB.prepare('INSERT INTO checkout_locks(user_id,token,expires_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET token=excluded.token,expires_at=excluded.expires_at WHERE checkout_locks.expires_at < ?').bind(user,lock,now+120,now).run();
     if(!acquired.meta?.changes && !acquired.changes)return json({error:'A checkout is already being prepared. Please try again shortly.'},409);
     try {
     await validatePrices(stripe,env);
     const customer=await customerFor(user,env,stripe);
     await syncCustomer(customer,user,env,stripe);
     const subscriptions=await stripe.subscriptions.list({customer,status:'all',limit:100});
     if(subscriptions.has_more || subscriptions.data.some(sub=>subscriptionRecord(sub,env) && !['canceled','incomplete_expired'].includes(sub.status)))return json({error:'You already have a subscription. Manage or cancel it before starting another.'},409);
     const offer=await env.DB.prepare('SELECT * FROM teacher_offers WHERE user_id=?').bind(user).first();
     const promo=body.plan==='teacher' && !offer?.used;
     const variant=promo?'teacher_offer':body.plan;
     const sessions=await stripe.checkout.sessions.list({customer,status:'open',limit:100});
     const existing=sessions.data.find(s=>s.metadata?.word_wall_user_id===user && s.metadata?.plan===variant);
     if(existing?.ui_mode==='embedded_page'){const session=await stripe.checkout.sessions.retrieve(existing.id);return json({clientSecret:session.client_secret});}
     // Expire old open sessions before switching plans so a learner cannot buy both.
     for(const session of sessions.data)if(session.metadata?.word_wall_user_id===user)await stripe.checkout.sessions.expire(session.id);
     const common={customer,client_reference_id:user,metadata:{word_wall_user_id:user,plan:variant},ui_mode:'embedded_page',redirect_on_completion:'never',managed_payments:{enabled:false}};
     const params=promo?{...common,mode:'setup',currency:'usd',setup_intent_data:{metadata:{word_wall_user_id:user,offer:'teacher_launch_v1'}},custom_text:{submit:{message:`Teacher membership: ${TEACHER_OFFER} One teacher and up to 150 learners. By saving your card you authorize these automatic charges.`}}}:{...common,mode:'subscription',line_items:[{price:body.plan==='teacher'?env.STRIPE_TEACHER_PRICE_ID:env.STRIPE_INDIVIDUAL_PRICE_ID,quantity:1}],subscription_data:{metadata:{word_wall_user_id:user,plan:body.plan}}};
     const checkout=await stripe.checkout.sessions.create(params,{idempotencyKey:`checkout-${user}-${lock}`});
     if(promo)await env.DB.prepare('INSERT INTO teacher_offers(user_id,checkout_id) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET checkout_id=excluded.checkout_id WHERE teacher_offers.used=0').bind(user,checkout.id).run();
     return json({clientSecret:checkout.client_secret});
     } finally {await env.DB.prepare('DELETE FROM checkout_locks WHERE user_id=? AND token=?').bind(user,lock).run();}
    }
    if(path==='/api/cancel') {
     const body=await req.json();
     if(body.confirm!==true)return json({error:'Confirm cancellation first.'},400);
     const mapping=await env.DB.prepare('SELECT customer_id FROM customers WHERE user_id=?').bind(user).first();
     if(!mapping)return json({error:'No subscription found.'},404);
     await syncCustomer(mapping.customer_id,user,env,stripe);
     const list=await stripe.subscriptions.list({customer:mapping.customer_id,status:'all',limit:100});
     for(const sub of list.data)if(subscriptionRecord(sub,env) && ['active','trialing','past_due','unpaid'].includes(sub.status))await cancelSubscription(sub,stripe);
     await syncCustomer(mapping.customer_id,user,env,stripe);
     return json({canceling:true});
    }
    if(path==='/api/join') {
     const result=await joinClass(user,await req.json(),env,teacherActive);
     return json(result,result.status || 200);
    }
    if(['/api/roster','/api/class-link','/api/class-code','/api/roster-upload','/api/remove-learner'].includes(path)) {
     if(!await teacherActive(user,env))return json({error:'An active teacher membership is required.'},403);
     if(path==='/api/class-code'){const body=await req.json();return json({code:await classCode(user,env,body.rotate===true)});}
     if(path==='/api/roster-upload'){const text=await req.text();if(text.length>100000)return json({error:'Roster file is too large.'},413);const result=await uploadRoster(user,JSON.parse(text),env);return json(result,result.status || 200);}
     if(path==='/api/class-link')return json({url:await createJoinLink(user,env)});
     if(path==='/api/remove-learner'){
      const body=await req.json();
      if(typeof body.learnerId!=='string')return json({error:'Choose a learner.'},400);
      await removeLearner(user,body.learnerId,env);
      return json({removed:true});
     }
     const rows=await env.DB.prepare('SELECT learner_id,display_name FROM learners WHERE teacher_id=? ORDER BY joined_at').bind(user).all();
     await ensureRosterTables(env);
     const uploaded=await rosterWithStatus(user,env);
     return json({learners:rows.results,uploaded,autoEnrollmentConfigured:!!env.CLERK_SECRET_KEY,limit:SEAT_LIMIT,code:await classCode(user,env)});
    }
    if(path==='/api/portal') {
     const row=await env.DB.prepare('SELECT customer_id FROM customers WHERE user_id=?').bind(user).first();
     if(!row) return json({error:'No subscription account yet.'},404);
     const portal=await stripe.billingPortal.sessions.create({customer:row.customer_id,return_url:`${env.SITE_URL}/account`});
     return json({url:portal.url});
    }
    return json({error:'Not found'},404);
   }
   if(!['GET','HEAD'].includes(req.method)) return json({error:'Method not allowed'},405);
   if(!await allowed(user,env)) {
    if(req.headers.get('sec-fetch-dest')==='document' || path==='/' || path==='/index.html') return Response.redirect(`${env.SITE_URL}/account`,302);
    return json({error:'An active membership is required.'},403);
   }
   const diagnosticRoute=path==='/diagnostic'||path.startsWith('/diagnostic/');
   const teacherDiagnostic= /^\/diagnostic\/teacher(?:\.html|\.js|\.css)?\/?$/.test(path);
   let diagnosticTeacher=false;
   if(teacherDiagnostic){
    diagnosticTeacher=user===env.OWNER_USER_ID||await teacherActive(user,env);
    if(!diagnosticTeacher)return json({error:'Teacher membership is required for the sample teacher dashboard.'},403);
   }
   const lessonVideo=await serveLessonVideo(req,env.LESSON_VIDEOS);
   if(lessonVideo)return lessonVideo;
   const asset=await env.ASSETS.fetch(req);
   const response=new Response(asset.body,asset);
   response.headers.set('Cache-Control','private, no-store');
   response.headers.set('Vary','Cookie, Authorization');
   response.headers.set('X-Content-Type-Options','nosniff');
   if(response.headers.get('Content-Type')?.includes('text/html')) {
    if(diagnosticRoute && response.ok){
     diagnosticTeacher=diagnosticTeacher || user===env.OWNER_USER_ID || await teacherActive(user,env);
     const accountScope=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ydlw-diagnostic-v1:'+user))),b=>b.toString(16).padStart(2,'0')).join('');
     return new HTMLRewriter().on('head',{element(el){el.append('<script src="/membership-client.js?v=lesson-session-1" defer></script>',{html:true});}}).on('body',{element(el){el.setAttribute('data-diagnostic-account',accountScope);el.setAttribute('data-diagnostic-teacher',diagnosticTeacher?'1':'0');}}).transform(response);
    }
    if(req.method==='GET' && response.ok && user!==env.OWNER_USER_ID)countPageView(req,env,ctx);
    return new HTMLRewriter().on('head',{element(el){el.append('<script src="/membership-client.js?v=lesson-session-1" defer></script><script src="/live-badge.js?v=20261014-center-pulse" defer></script>',{html:true});}}).on('body',{element(el){el.append('<footer style="padding:24px;text-align:center"><a href="/privacy" style="color:inherit">Privacy Policy</a> · <a href="/terms" style="color:inherit">Terms of Service</a></footer>',{html:true});}}).on('.header-actions',{element(el){el.prepend('<a href="/join" style="color:inherit;margin-right:12px">Join educator newsletter</a><a href="/live" style="color:inherit;margin-right:12px">Live &amp; past tutorials</a><a href="/account" style="color:inherit;margin-right:12px">My account</a>',{html:true});}}).transform(response);
   }
   return response;
  } catch(error) {
   console.error('Membership request failed',error.name);
   if(error instanceof SyntaxError)return json({error:'Invalid request body.'},400);
   return json({error:'We could not complete that request. Please try again shortly.'},503);
  }
 }
};


