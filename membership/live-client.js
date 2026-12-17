(async()=>{
 const el=id=>document.getElementById(id),show=text=>el('message').textContent=text;
 let currentVideo='',api,apiUpload,owner=false,checkout=null,payBooking,selectedReplay=null,lastPublic=null,replaySignature='',liveExpiry=null;
 const questionImageUrls=new Map();
 const dashboard=location.pathname==='/dashboard';
 function trafficElement(tag, label) {
  const element=document.createElement(tag);
  element.textContent=label;
  return element;
 }
 async function loadTraffic(){
  const {days,rows}=await api('/api/dashboard/traffic');
  const status=el('traffic-status');
  status.textContent=rows.length?'':'No U.S. page views were recorded in this period.';
  const stateSelect=el('traffic-state');
  const totals=new Map(), stateDays=new Map(), cityDays=new Map(), cities=new Map();
  for(const {day,state,city,views} of rows){
   totals.set(state,(totals.get(state)||0)+views);
   const stateDay=day+'|'+state;
   stateDays.set(stateDay,(stateDays.get(stateDay)||0)+views);
   if(!cities.has(state))cities.set(state,new Set());
   cities.get(state).add(city);
   cityDays.set(stateDay+'|'+city,views);
  }
  const states=[...totals.keys()].sort();
  const map=el('traffic-map');
  const names=new Map();
  const max=Math.max(0,...totals.values());
  const activePaths=[];
  for(const path of map.querySelectorAll('[data-state]')){
   const state=path.dataset.state;
   const title=path.querySelector('title');
   names.set(state,title.textContent);
   const views=totals.get(state)||0;
   title.textContent+=': '+views+' page views';
   if(!views)continue;
   activePaths.push(path);
   path.style.fill='rgba(255,215,108,'+(.35+.65*Math.sqrt(views/max))+')';
   path.tabIndex=0;
   path.setAttribute('role','button');
   path.setAttribute('aria-label',title.textContent);
   const selectState=()=>{stateSelect.value=state;renderTable();};
   path.addEventListener('click',selectState);
   path.addEventListener('keydown',event=>{
    if(event.key!=='Enter' && event.key!==' ')return;
    event.preventDefault();
    selectState();
   });
  }
  const stateName=state=>names.get(state)||state;
  states.sort((a,b)=>stateName(a).localeCompare(stateName(b)));
  for(const state of states)stateSelect.add(new Option(stateName(state),state));
  stateSelect.disabled=!states.length;
  function renderTable(){
   const state=stateSelect.value;
   for(const path of activePaths)path.setAttribute('aria-pressed',String(path.dataset.state===state));
   const columns=state?[...cities.get(state)].sort((a,b)=>a.localeCompare(b)):states;
   const table=document.createElement('table');
   table.createCaption().textContent=state?'Daily page views by city in '+stateName(state):'Daily page views by state';
   const header=table.createTHead().insertRow();
   for(const label of ['Date',...columns.map(column=>state?(column||'Unknown city'):stateName(column))]){
    const th=trafficElement('th',label);
    th.scope='col';
    header.append(th);
   }
   const body=table.createTBody();
   for(const day of days){
    const row=body.insertRow();
    const date=trafficElement('th',day);
    date.scope='row';
    row.append(date);
    for(const column of columns){
     const count=state?cityDays.get(day+'|'+state+'|'+column):stateDays.get(day+'|'+column);
     row.append(trafficElement('td',String(count||0)));
    }
   }
   el('traffic-table').replaceChildren(table);
  }
  stateSelect.onchange=renderTable;
  renderTable();
  el('traffic-report').hidden=false;
 }
 function renderPreviewSurvey({started,submitted,questions}){
  const box=el('preview-survey-results');
  const percent=(count,total)=>total?Math.round(100*count/total):0;
  function bar(value){
   const track=trafficElement('div','');
   track.className='survey-bar';
   track.setAttribute('aria-hidden','true');
   const fill=track.appendChild(trafficElement('span',''));
   fill.style.width=value+'%';
   return track;
  }
  const rate=percent(submitted,started);
  box.replaceChildren(trafficElement('p',submitted+' surveys submitted out of '+started+' previews started ('+rate+'%).'),bar(rate));
  if(!submitted){box.append(trafficElement('p','Charts will appear after the first survey submission.'));return;}
  box.append(trafficElement('p','Each bar shows the share of survey respondents who selected that answer. People can select more than one answer.'));
  const grid=trafficElement('div','');
  grid.className='survey-grid';
  for(const {title,options} of questions){
   const card=trafficElement('section','');
   card.className='survey-chart';
   card.append(trafficElement('h3',title));
   for(const {label,count} of [...options].sort((a,b)=>b.count-a.count)){
    const share=percent(count,submitted);
    const row=trafficElement('div','');
    row.className='survey-label';
    const value=trafficElement('span',count+' · '+share+'%');
    value.className='survey-value';
    row.append(trafficElement('span',label),value);
    card.append(row,bar(share));
   }
   grid.append(card);
  }
  box.append(grid);
 }
 async function loadPreviewRecords(){
  const {previews,help,survey}=await api('/api/dashboard/previews');
  const list=el('preview-email-list'), messages=el('preview-help-list');
  list.replaceChildren();
  messages.replaceChildren();
  const date=time=>new Date(time).toLocaleString();
  for(const entry of previews)item(list,entry.email+' · '+date(entry.started_at));
  renderPreviewSurvey(survey);
  for(const entry of help)item(messages,entry.email+' · '+date(entry.submitted_at)+' · '+entry.message);
  if(!previews.length)item(list,'No preview signups yet.');
  if(!help.length)item(messages,'No help messages yet.');
 }
 async function dashboardStatus(){if(!dashboard)return;const d=await api('/api/dashboard');const now=Math.floor(Date.now()/1000);el('metric-members').textContent=d.counts.members;el('metric-learners').textContent=d.counts.learners;const box=el('dashboard-records');box.replaceChildren();const wrap=document.createElement('div');wrap.className='table-wrap';const table=document.createElement('table');const head=document.createElement('tr');for(const label of ['Account','Plan','Status','Access until']){const th=document.createElement('th');th.textContent=label;head.append(th);}table.append(head);for(const r of d.subscriptions){const row=document.createElement('tr');for(const value of [r.user_id,r.plan,r.status,r.access_until?new Date(r.access_until*1000).toLocaleDateString():'—']){const td=document.createElement('td');td.textContent=value;row.append(td);}table.append(row);}if(d.subscriptions.length){wrap.append(table);box.append(wrap);}else item(box,'No membership records yet. New subscriptions will appear here.');for(const r of d.learners)item(box,(r.display_name||r.learner_id)+' · Teacher: '+r.teacher_id);if(!d.learners.length)item(box,'No class enrollments yet.');}
 async function script(src,key){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';if(key)s.dataset.clerkPublishableKey=key;s.onload=resolve;s.onerror=reject;document.head.append(s);});}
 function player(video){
  const id=video?.video_id || '',liveNow=video?.state==='live',embed=!!video?.embeddable||liveNow,key=id+':'+embed;
  el('watch-title').textContent=video?.title || 'Watch and learn';
  el('video-help').textContent=!id?'The next tutorial will be posted here. Explore previous lessons below.':liveNow?'The live lesson is loading in the player above.':embed?'Watch the lesson in the player above.':'This video is not currently available for playback on this site. Please choose another tutorial or contact the instructor.';
  if(currentVideo===key)return;currentVideo=key;el('video').replaceChildren();
  if(id && embed){const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id);frame.title=video.title || 'Math tutorial';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';el('video').append(frame);}
 }
 function renderSettings(s){
  const live=s?.is_live===1 && (Number(s.checked_at)+90)*1000>Date.now();
  el('live-status').textContent=live?'● Live right now':s?.state==='upcoming'?'Upcoming live tutorial':'Watch tutorials anytime';
  el('live-status').classList.toggle('is-live',live);
  el('next-time').textContent=s?.starts_at && !live?'Next lesson: '+new Date(s.starts_at*1000).toLocaleString():'';
  el('chat-send').disabled=!live;el('watch-current').hidden=!live || !selectedReplay;
  clearTimeout(liveExpiry);
  if(live)liveExpiry=setTimeout(()=>renderSettings({...s,is_live:0}),Math.max(0,(s.checked_at+90)*1000-Date.now()));
 }
 function renderPublic(data){
  lastPublic=data;renderSettings(data.settings);
  const videos=data.replays || [];
  if(selectedReplay)selectedReplay=videos.find(v=>v.video_id===selectedReplay.video_id) || null;
  const current=data.settings?.video_id?data.settings:null;
  player(selectedReplay || (current && ['live','upcoming'].includes(current.state)?current:videos[0] || current));
  el('watch-current').onclick=()=>{selectedReplay=null;player(lastPublic.settings);renderSettings(lastPublic.settings);};
  const signature=JSON.stringify([owner,videos]);if(signature===replaySignature)return;replaySignature=signature;
  el('replay-grid').replaceChildren();el('replay-empty').hidden=videos.length>0;
  for(const video of videos){
   const card=document.createElement('article');card.className='replay-card';
   const image=document.createElement('img');image.src='https://i.ytimg.com/vi/'+encodeURIComponent(video.video_id)+'/hqdefault.jpg';image.alt='';image.loading='lazy';
   const details=document.createElement('div');details.className='replay-details';const title=document.createElement('h3');title.textContent=video.title;
   details.append(title);
   if(video.starts_at){const date=document.createElement('time');date.dateTime=new Date(video.starts_at*1000).toISOString();date.textContent=new Date(video.starts_at*1000).toLocaleDateString();details.append(date);}
   const watch=document.createElement('button');watch.textContent='Watch tutorial';watch.onclick=()=>{selectedReplay=video;player(video);renderSettings(lastPublic.settings);el('video').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});el('video').focus({preventScroll:true});};details.append(watch);
   if(owner){const remove=document.createElement('button');remove.textContent='Remove from website';remove.onclick=async()=>{if(!confirm('Hide this tutorial from the website? The video stays on YouTube.'))return;remove.disabled=true;try{await api('/api/live/replay-hide',{videoId:video.video_id});await liveStatus();}catch(e){show(e.message);remove.disabled=false;}};details.append(remove);}
   card.append(image,details);el('replay-grid').append(card);
  }
 }
 function item(container,text){const p=document.createElement('div');p.className='item';p.textContent=text;container.append(p);return p;}
 async function renderQuestionImage(question,container){if(!question.image_url)return;const image=document.createElement('img');image.alt='Image attached to this math question';image.loading='lazy';image.style.cssText='display:block;max-width:min(100%,420px);max-height:420px;object-fit:contain;border:1px solid #425573;border-radius:10px;margin:12px 0';container.append(image);try{let url=questionImageUrls.get(question.id);if(!url){const token=await window.Clerk.session.getToken(),r=await fetch(question.image_url,{headers:{Authorization:'Bearer '+token},cache:'no-store'});if(!r.ok)throw Error();url=URL.createObjectURL(await r.blob());questionImageUrls.set(question.id,url);}image.src=url;}catch{image.alt='Attached image could not be loaded.';}}
 async function publicStatus(){const r=await fetch('/api/live/public',{cache:'no-store'});if(r.ok)renderPublic(await r.json());else {renderSettings(null);el('live-status').textContent='Live status is temporarily unavailable.';}}
 async function liveStatus(){const d=await api('/api/live/status');owner=d.owner;if(owner)el('youtube-setup-status').textContent=!d.detection?.configured?'Connect the YouTube API key to enable automatic live detection and tutorials.':d.detection.state==='error'?'YouTube could not be checked. The live indicator stays off until the connection recovers.':'YouTube is connected. The live indicator follows your saved broadcast automatically.';if(dashboard){el('metric-questions').textContent=d.questions.length;}renderPublic(d);el('members').hidden=false;el('instructor').hidden=!owner;el('questions-title').textContent=owner?'Learner question queue':'Your submitted questions';el('questions').replaceChildren();for(const q of d.questions){const p=item(el('questions'),(q.kind==='chat'?'Live question':'Advance question')+' · '+new Date(q.created_at*1000).toLocaleString()+'\n'+q.body);if(q.image_url)renderQuestionImage(q,p);if(owner){const b=document.createElement('button');b.textContent='Mark handled / remove';b.onclick=async()=>{try{await api('/api/live/remove',{id:q.id});await liveStatus();}catch(e){show(e.message);}};p.append(b);}}if(!d.questions.length)item(el('questions'),'No questions awaiting review.');if(owner&&!el('live-settings').contains(document.activeElement)){el('video-id').value=d.settings?.video_id||'';el('channel-url').value=d.channel_url||'';const date=d.settings?.starts_at?new Date(d.settings.starts_at*1000):null;el('live-time').value=date?new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16):'';}}
 async function tutoringStatus(){
  const d=await api('/api/tutoring/status');
  if(dashboard)el('metric-requests').textContent=d.requests.filter(r=>r.state==='requested').length;

  el('tutoring-price').textContent='$'+(d.amount/100).toFixed(2)+' / one hour';
  el('requests-title').textContent=d.owner?'Tutoring request queue':'Your tutoring requests';el('requests').replaceChildren();
  for(const r of d.requests){const p=item(el('requests'),new Date(r.starts_at*1000).toLocaleString()+' · '+r.state+'\n'+r.topic+(r.alternatives?'\nOther options: '+r.alternatives:'')+(d.owner?'\nContact: '+r.contact_email:''));
   if(d.owner&&r.state==='requested'){
    const input=document.createElement('input');input.type='datetime-local';input.setAttribute('aria-label','Approved appointment time');const date=new Date(r.starts_at*1000);input.value=new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
    const approve=document.createElement('button');approve.textContent='Approve this hour';approve.onclick=async()=>{approve.disabled=true;try{await api('/api/tutoring/approve',{id:r.id,startsAt:Math.floor(new Date(input.value).getTime()/1000)});await tutoringStatus();show('Approved. The learner can now pay for this hour.');}catch(e){show(e.message);approve.disabled=false;}};
    const decline=document.createElement('button');decline.textContent='Decline';decline.onclick=async()=>{if(!confirm('Decline this tutoring request?'))return;try{await api('/api/tutoring/decline',{id:r.id});await tutoringStatus();}catch(e){show(e.message);}};p.append(input,approve,decline);
   }
  }
  if(!d.requests.length)item(el('requests'),'No tutoring requests yet.');
  el('bookings-title').textContent=d.owner?'Approved tutoring appointments':'Your approved appointments';el('bookings').replaceChildren();
  for(const b of d.bookings){const label=b.state==='paid'?'Confirmed — payment received':['approved','pending'].includes(b.state)?'Approved — awaiting payment':b.state;const p=item(el('bookings'),new Date(b.starts_at*1000).toLocaleString()+' · '+label+' · $'+(b.amount/100).toFixed(2)+'\n'+b.topic+(d.owner?'\nContact: '+(b.contact_email||'Awaiting payment'):''));
   if(!d.owner&&['approved','pending'].includes(b.state)){const pay=document.createElement('button');pay.textContent='Accept this time and pay $'+(b.amount/100).toFixed(2);pay.onclick=()=>payBooking(b.id,pay);p.append(pay);}
   if(b.lesson_url){const link=document.createElement('a');link.href=b.lesson_url;link.textContent='Open private lesson';link.className='button';link.target='_blank';link.rel='noopener noreferrer';p.append(link);}
   if(d.owner&&b.state==='paid'){const button=document.createElement('button');button.textContent='Set private lesson link';button.onclick=async()=>{const url=prompt('HTTPS link for this private lesson',b.lesson_url||'');if(!url)return;try{await api('/api/tutoring/details',{id:b.id,url});await tutoringStatus();}catch(e){show(e.message);}};p.append(button);}
  }
  if(!d.bookings.length)item(el('bookings'),'No approved appointments yet.');
 }

 async function complimentaryStatus(){
  const d=await api('/api/complimentary/list');el('complimentary-list').replaceChildren();if(!d.grants.length)item(el('complimentary-list'),'No complimentary access grants yet.');
  for(const g of d.grants){const expired=g.expires_at!==null&&g.expires_at<=Math.floor(Date.now()/1000);const p=item(el('complimentary-list'),(g.label||g.user_id)+' · '+(g.plan==='teacher'?'Teacher':'Individual')+' · '+(g.revoked?'Revoked':expired?'Expired':g.expires_at?'Free until '+new Date(g.expires_at*1000).toLocaleString():'Ongoing free access')+'\n'+g.user_id);
   if(!g.revoked){const b=document.createElement('button');b.textContent='Revoke free access';b.onclick=async()=>{if(!confirm('Revoke complimentary access for this learner? Existing paid or class access will continue.'))return;b.disabled=true;try{await api('/api/complimentary/revoke',{userId:g.user_id});await complimentaryStatus();show('Complimentary access revoked.');}catch(e){show(e.message);b.disabled=false;}};p.append(b);}
  }
 }

 try{
  await publicStatus();
  const config=await(await fetch('/api/config')).json();
  if(!config.configured){show('Registration is being set up.');return;}
  const domain=atob(config.publishableKey.split('_')[2]).replace(/\$$/,'');
  await script(`https://${domain}/npm/@clerk/ui@1/dist/ui.browser.js`);
  await script(`https://${domain}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`,config.publishableKey);
  await window.Clerk.load({ui:{ClerkUI:window.__internal_ClerkUICtor}});
  const clerk=window.Clerk;
  if(!clerk.isSignedIn){show('Sign in with an active membership or teacher class account to submit questions and book tutoring.');clerk.mountSignIn(el('auth'),{routing:'hash',withSignUp:true,forceRedirectUrl:'/live',signUpForceRedirectUrl:'/live'});setInterval(()=>publicStatus().catch(()=>{}),30000);return;}
  api=async(path,data={})=>{const token=await clerk.session.getToken();const r=await fetch(path,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data)});const b=await r.json();if(!r.ok)throw Error(b.error||'Please try again.');return b;};
  apiUpload=async(kind,body,file)=>{const token=await clerk.session.getToken(),form=new FormData();form.append('kind',kind);form.append('body',body);if(file)form.append('image',file);const r=await fetch('/api/live/question',{method:'POST',headers:{Authorization:'Bearer '+token},body:form});const data=await r.json();if(!r.ok)throw Error(data.error||'Please try again.');return data;};
  await api('/api/status');
  await liveStatus();
  if(dashboard){if(!owner){location.replace('/account');return;}clerk.mountUserButton(el('dashboard-user'));await dashboardStatus();loadPreviewRecords().catch(()=>{el('preview-email-list').textContent='Preview records could not be loaded.';el('preview-survey-results').textContent='Survey insights could not be loaded.';});loadTraffic().catch(()=>{el('traffic-status').textContent='Visitor traffic is temporarily unavailable.';});}
  if(owner){
   el('preview-live').onclick=()=>{window.dispatchEvent(new Event('wordwall:preview-live'));show('Preview shown for 30 seconds in this browser only. Learners will not see a live indicator unless YouTube confirms a live broadcast.');};
   el('complimentary-ongoing').onchange=()=>{el('complimentary-until').disabled=el('complimentary-ongoing').checked;el('complimentary-until').required=!el('complimentary-ongoing').checked;};
   const grantMessage=text=>{el('complimentary-message').textContent=text;};
   el('complimentary-form').onsubmit=async e=>{e.preventDefault();el('complimentary-save').disabled=true;try{await api('/api/complimentary/grant',{plan:el('complimentary-teacher').checked?'teacher':'individual',userId:el('complimentary-user').value.trim(),label:el('complimentary-label').value,expiresAt:el('complimentary-ongoing').checked?null:Math.floor(new Date(el('complimentary-until').value).getTime()/1000)});grantMessage('Free '+(el('complimentary-teacher').checked?'teacher':'individual')+' access granted. Ask the account holder to refresh their membership page.');await complimentaryStatus();}catch(error){grantMessage(error.message);}finally{el('complimentary-save').disabled=false;}};
   await complimentaryStatus().catch(e=>show(e.message));
  }
  await tutoringStatus();
  for(const kind of ['advance','chat'])el(kind+'-form').onsubmit=async e=>{e.preventDefault();const b=e.submitter,file=el(kind+'-image').files[0];b.disabled=true;try{if(file&&file.size>5*1024*1024)throw Error('Choose one image smaller than 5 MB.');await apiUpload(kind,el(kind+'-body').value,file);el(kind+'-body').value='';el(kind+'-image').value='';await liveStatus();show('Question submitted. I’ll review it for the lesson.');}catch(error){show(error.message);}finally{b.disabled=false;if(kind==='chat')await publicStatus();}};
  el('live-settings').onsubmit=async e=>{e.preventDefault();try{await api('/api/live/settings',{videoId:el('video-id').value.trim(),channelUrl:el('channel-url').value.trim(),startsAt:el('live-time').value?Math.floor(new Date(el('live-time').value).getTime()/1000):null});await liveStatus();show('Live lesson updated.');}catch(error){show(error.message);}};
  el('replay-form').onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;try{await api('/api/live/replay-save',{videoId:el('replay-url').value.trim()});el('replay-url').value='';await liveStatus();show('Tutorial added for checking. Available recordings will appear below after YouTube confirms them.');}catch(error){show(error.message);}finally{button.disabled=false;}};
  async function close(){if(checkout){checkout.destroy();checkout=null;}el('tutoring-checkout').hidden=true;el('booking-form').hidden=false;el('checkout-container').replaceChildren();}
  el('checkout-back').onclick=async()=>{await close();await tutoringStatus().catch(e=>show(e.message));};
  el('tutoring-email').value=clerk.user.primaryEmailAddress?.emailAddress||'';
  el('booking-form').onsubmit=async e=>{e.preventDefault();el('book').disabled=true;try{await api('/api/tutoring/request',{startsAt:Math.floor(new Date(el('requested-time').value).getTime()/1000),alternatives:el('alternatives').value,email:el('tutoring-email').value,topic:el('tutoring-topic').value});el('tutoring-topic').value='';await tutoringStatus();show('Request sent. Check this page for approval before paying.');}catch(error){show(error.message);}finally{el('book').disabled=false;}};
  payBooking=async(id,button)=>{button.disabled=true;try{const d=await api('/api/tutoring/checkout',{bookingId:id});if(!window.Stripe)await script('https://js.stripe.com/clover/stripe.js');await close();el('tutoring-checkout').hidden=false;el('booking-form').hidden=true;checkout=await window.Stripe(config.stripePublishableKey).createEmbeddedCheckoutPage({fetchClientSecret:async()=>d.clientSecret,onComplete:async()=>{await close();await tutoringStatus();show('Payment checked. Look above for your confirmed appointment.');}});checkout.mount('#checkout-container');el('tutoring-checkout').scrollIntoView({behavior:'smooth'});}catch(error){await close();show(error.message);}finally{button.disabled=false;}};
  setInterval(()=>{liveStatus().catch(e=>show(e.message));if(!checkout)tutoringStatus().catch(e=>show(e.message));},15000);
 }catch(e){show(e.message||'We could not load the lesson. Please refresh.');}
})();

