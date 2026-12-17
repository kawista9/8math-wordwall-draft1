import {TRAFFIC_DAYS} from './visitor-traffic.mjs';
import {usVisitorMap} from './us-visitor-map.mjs';
import {livePage} from './live-page.mjs';
export function dashboardPage(){
 let html=livePage().replace('/live-client.js','/live-client.js?v=preview-survey-v1').replace('<title>Math Help Live • 8th Grade Math Word Wall</title>','<title>Owner Dashboard • Your Digital Learning Wall</title>');
 const start=html.indexOf('<main>'), bodyEnd=html.indexOf('</main>');
 let content=html.slice(start+6,bodyEnd);
 content=content.slice(content.indexOf('<div class="panel">'));
 content=content.replace('<h2>Request private tutoring</h2>','<h2 id="tutoring-heading">Tutoring &amp; appointments</h2>').replace('<p>Request a daytime or evening hour at least 48 hours ahead. The instructor will approve a time before you pay. Payment is separate from website access.</p>','<p>Review requests, approve a suitable hour, and add private lesson links after payment.</p>');
 content=content.replace('<h2>Instructor controls</h2>','<h2>Live lesson &amp; learner access</h2>');
 const shell=`<div class="dashboard-layout"><aside class="sidebar"><a class="brand" href="/dashboard"><img src="/brand-logo.svg" alt="Myelinated Melanin logo"><span>Your Digital<br>Learning Wall<small>OWNER WORKSPACE</small></span></a><nav><a href="#overview">Overview</a><a href="#preview-survey">Survey insights</a><a href="#preview-records">Preview signups</a><a href="#visitor-traffic">Visitor traffic</a><a href="#memberships">Memberships &amp; learners</a><a href="#questions">Question queue</a><a href="#requests">Tutoring requests</a><a href="#live-settings">Live lesson</a><a href="#escape-room-live">Escape room live sign</a><a href="#complimentary-form">Complimentary access</a></nav><small>YOUR LEARNING SPACE</small><nav><a href="/">Open word wall ↗</a><a href="/live">View learner page ↗</a></nav></aside><main class="dashboard-main"><div class="dash-top"><span class="eyebrow">YOUR DIGITAL LEARNING WALL / DASHBOARD</span><div id="dashboard-user"></div></div><section id="overview" class="welcome"><p class="eyebrow">OWNER WORKSPACE</p><h1>Your work. Their next breakthrough.</h1><p>Welcome back, Karista. Bring your learners, lessons, and requests together in one place.</p><a class="button" href="#requests">Review tutoring requests</a></section><section id="escape-room-live" class="panel"><h2>Teacher Escape Room live sign</h2><p>Turn this on only when you are actually live. It controls the public invitation on your word wall and the escape room page.</p><p id="escape-room-live-status" role="status">Checking the live sign…</p><button id="escape-room-live-toggle" type="button" disabled>Loading live setting…</button></section><div class="metrics"><div class="metric"><b id="metric-members">—</b><span>Active paid / trial accounts</span></div><div class="metric"><b id="metric-learners">—</b><span>Class enrollments</span></div><div class="metric"><b id="metric-requests">—</b><span>Tutoring requests awaiting review</span></div><div class="metric"><b id="metric-questions">—</b><span>Questions awaiting review</span></div></div><section id="memberships" class="panel"><h2>Memberships &amp; learners</h2><p><small>The latest 500 membership and enrollment records from your site. For all registered accounts, use Clerk. Subscription status updates when Stripe events arrive or members refresh their accounts.</small></p><div id="dashboard-records">Loading your records…</div><a class="button" href="https://dashboard.clerk.com/" target="_blank" rel="noopener noreferrer">Open Clerk users ↗</a><a class="button" href="https://dashboard.stripe.com/" target="_blank" rel="noopener noreferrer">Open Stripe billing ↗</a></section>`;
 const traffic = `<style>
  #traffic-map{display:block;width:100%;height:auto;max-width:760px;margin-inline:auto}
  #traffic-map path{fill:#29364a;stroke:#9aa8bb;stroke-width:.7;stroke-linejoin:round}
  #traffic-map path[role=button]{cursor:pointer}
  #traffic-map path[role=button]:is(:hover,:focus-visible,[aria-pressed=true]){stroke:#fff;stroke-width:2}
  #traffic-map text{fill:#aab7ca;font:14px system-ui;pointer-events:none}
  #traffic-report{margin-top:1rem}
  #traffic-table{margin-top:.75rem}
  #traffic-table caption{text-align:left;padding:.5rem 0}
  #traffic-table th,#traffic-table td{white-space:nowrap}
 </style><section class="panel" id="visitor-traffic" aria-labelledby="traffic-heading">
  <h2 id="traffic-heading">Visitor traffic</h2>
  <p>U.S. page views for today and the previous ${TRAFFIC_DAYS - 1} days, Central time. Repeat visits count again. Locations are approximate.</p>
  <p id="traffic-status" role="status">Loading visitor traffic…</p>
  ${usVisitorMap()}
  <p><small>Gold indicates recorded page views. Select a highlighted state to see its cities.</small></p>
  <div id="traffic-report" hidden>
   <label for="traffic-state">See cities in a state</label>
   <select id="traffic-state"><option value="">All states</option></select>
   <div class="table-wrap" id="traffic-table"></div>
  </div>
 </section>`;
 const previewRecords = `<section class="panel" id="preview-records"><h2>Preview signups</h2><div id="preview-email-list">Loading preview signups…</div><h3>Preview help messages</h3><div id="preview-help-list"></div></section>`;
 const survey = `<style>
 #preview-survey .survey-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px}
 #preview-survey .survey-chart{margin:0;border:1px solid #627087;border-radius:10px;padding:12px}
 #preview-survey .survey-chart h3{margin:0 0 10px;font-size:1rem}
 #preview-survey .survey-label{display:flex;justify-content:space-between;gap:.6rem;font-size:.875rem}
 #preview-survey .survey-value{flex-shrink:0;font-variant-numeric:tabular-nums}
 #preview-survey .survey-bar{height:8px;background:#3c465c;border-radius:6px;margin:4px 0 10px;overflow:hidden}
 #preview-survey .survey-bar span{display:block;height:100%;background:#edb5e6;border-radius:inherit}
 </style><section class="panel" id="preview-survey"><h2>Preview survey insights</h2><div id="preview-survey-results" aria-live="polite">Loading survey insights…</div></section>`;
 return html.slice(0,start)+shell+survey+previewRecords+traffic+content+"<script>(()=>{const button=document.getElementById('escape-room-live-toggle'),status=document.getElementById('escape-room-live-status');if(!button||!status)return;let isLive=false;const call=async payload=>{const response=await fetch('/escape-room/api',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const data=await response.json().catch(()=>({error:'Could not read the live setting.'}));if(!response.ok)throw new Error(data.error||'Could not update the live setting.');return data;};const show=value=>{isLive=value===true;button.disabled=false;button.textContent=isLive?'Turn the live sign off':'Turn the live sign on';status.textContent=isLive?'The public live sign is showing. Turn it off when you are done.':'The public live sign is off.';};const refresh=async()=>{try{show((await call({action:'status'})).isLive);}catch(error){button.disabled=true;button.textContent='Live setting unavailable';status.textContent=error.message;}};button.addEventListener('click',async()=>{button.disabled=true;status.textContent='Updating the public live sign…';try{show((await call({action:'set-live',isLive:!isLive})).isLive);}catch(error){status.textContent=error.message;button.disabled=false;}});refresh();setInterval(refresh,10000);})();</script>"+'</main></div>'+html.slice(bodyEnd+7);
}
