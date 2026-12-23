import {rehearsalRequest} from './api.mjs';
import {animals,games,stops,prizes,videoFile} from './config.mjs';
import {mountGame} from './games.mjs';

const screen=document.querySelector('#screen');
const prizeScreen=document.querySelector('#prize-screen');
const notice=document.querySelector('#notice');
const connection=document.querySelector('#connection');
const mode=new URLSearchParams(location.search).get('view')||'player';
const isHost=mode==='host'||mode==='project';
const storageKey='escape-player:'+location.pathname;
let token=sessionStorage.getItem(storageKey)||'';
let hostKey='';
let room, chosenAnimal=0, practice=null, openStop=false, lastView='', cleanup=()=>{}, polling=false, pending=false;
let playback=null;
if(isHost) document.body.classList.add(mode==='project'?'projection':'compact');

const safe=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const button=(text,action,style='',disabled=false)=>`<button class="btn ${style}" type="button" data-action="${action}" ${disabled?'disabled':''}>${safe(text)}</button>`;
const avatar=(index,playerName='')=>{
 const [animal,glyph]=animals[index]||animals[0];
 const label=playerName?` data-player-name="${safe(playerName)}" tabindex="0" aria-label="${safe(playerName)}, ${animal}"`:'';
 return `<span class="avatar" title="${safe(playerName||animal)}"${label}>${glyph}</span>`;
};
function message(text='') {
 notice.textContent=text;notice.hidden=!text;
}
async function api(action,details={}) {
 return rehearsalRequest(action,details,token,mode);
}
async function poll(){
 if(polling)return;
 polling=true;
 try {
  const current=await api(mode==='project'?'projection':'state');
  
  room=current;
  const liveBadge=document.querySelector('#live-status');
  if(liveBadge)liveBadge.textContent=room.isLive?'YOUR DIGITAL LEARNING WALL IS GOING LIVE · TEACHER WORKSHOP':'TEACHER ESCAPE ROOM WORKSHOP';
  connection.textContent=room.phase==='lobby'?'Lobby':room.phase==='prize'?'Prize Time':'Live';
  render();
 } catch(error) {
  connection.textContent=isHost?'Sign-in required':'Reconnecting…';
  if(isHost&&!room?.players){draw(`<section class="panel"><h2>${mode==='project'?'Projection access':'Host sign-in'}</h2><p>Sign in to Your Digital Learning Wall with the owner account, then return here and refresh.</p><div class="toolbar"><a class="btn gold" href="/account?mode=login">Sign in to the site</a><button class="btn ghost" type="button" onclick="location.reload()">Check access</button></div></section>`,'host-login');}
  else if(error?.message)message(error.message);
 } finally {polling=false;}
}
function draw(html,view) {
 if(lastView===view)return false;
 const playing=screen.querySelector('video');
 if(playing && room?.me) {
  playback={step:Number(playing.dataset.step),seconds:playing.currentTime,ended:playing.ended||!screen.querySelector('[data-action="advance"]')?.disabled};
  playing.pause();
 }
 cleanup();cleanup=()=>{};
 lastView=view;
 screen.innerHTML=html;
 
 return true;
}
const mapStops = [[18,13],[50,13],[82,13],[82,44],[50,44],[18,44],[18,75],[50,75],[82,75]];
const mapRoutes = [['wide','M 180 130 H 820 Q 880 130 880 200 V 370 Q 880 440 820 440 H 180 Q 120 440 120 510 V 680 Q 120 750 180 750 H 820']];
const jewels=['teal','gold','violet','coral','blue','teal','gold','violet'];
function board(step,players=null,won=false){
 const route=mapRoutes.map(([layout,path])=>`<svg class="treasure-route ${layout}" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><path class="route-outline" d="${path}"/><path class="route-dots" d="${path}"/></svg>`).join('');
 const stopsOnMap=[...stops,['Escape Door','All eight stations complete']];
 const markers=stopsOnMap.map(([name,description],index)=>{
  const [x,y]=mapStops[index];
  const current=!players && index===step && index<stops.length;
  const completed=!players && index<step;
  const me=room?.me;
  const atStop=players?players.filter(person=>person.step===index):step===index&&me?[me]:[];
  const names=atStop.map(person=>person.name).join(', ');
  const crew=atStop.length?`<span class="map-crew" aria-label="${safe(names)}" title="${safe(names)}">${atStop.slice(0,4).map(person=>avatar(person.avatar,person.name)).join('')}${atStop.length>4?`<span class="map-more">+${atStop.length-4}</span>`:''}</span>`:'';
  const finish=index===stops.length;
  const unlocked=finish&&(completed||step===stops.length||atStop.length>0);
  const locked=!players&&!current&&!completed&&!unlocked;
  const art=finish?(unlocked?'door-open':'door'):jewels[index];
  const status=finish?(unlocked?'Escaped':'Exit'):completed?'Complete':current?(won?'Video unlocked':'Play challenge'):players?'Station '+(index+1):'Locked';
  const label=current?`${name}. ${won?'Video unlocked':description}`:name;
  const marker=`<span class="map-art"><img class="map-jewel" src="/escape-room/art/${art}.webp" alt="" draggable="false">${!finish?`<span class="map-number">${completed?'✓':index+1}</span>`:''}${locked&&!finish?'<img class="map-lock" src="/escape-room/art/lock.webp" alt="">':''}</span><span class="map-label">${name}<small>${status}</small></span>${crew}`;
  return `<li class="map-stop ${current?'map-current':''} ${completed?'map-complete':''}  ${finish?'map-finish':''} ${unlocked?'map-escaped':''} ${locked?'map-locked':''}" style="--x:${x}%;--y:${y}%">${current?`<button type="button" class="map-pin" data-action="stop" aria-current="step" aria-label="${safe(label)}">${marker}</button>`:`<div class="map-pin" ${completed?'aria-label="'+safe(name)+', complete"':''}>${marker}</div>`}</li>`;
 }).join('');
 const roster=players?.length?`<details class="map-roster"><summary>See all explorers and their stops</summary><ul>${players.map(person=>`<li>${avatar(person.avatar)} <strong>${safe(person.name)}</strong> <span>· ${stopsOnMap[person.step]?.[0]??'Escape Door'}</span></li>`).join('')}</ul></details>`:'';
 return `<div class="treasure-map" role="region" aria-label="Escape room pathway">${route}<ol class="map-stops">${markers}</ol></div>${roster}`;
}
function render() {
 if(isHost){renderHost();return;}
 if(!room?.me){
  draw(`<section class="panel"><h2>Join the workshop</h2><p class="subtle">Enter your name and email, then choose your animal.</p>
  <form id="join"><div class="form-fields"><label>Name<input name="name" autocomplete="name" maxlength="70" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label></div><input type="hidden" name="newsletter" value="yes"><p class="subtle">By entering, you will receive the Your Digital Learning Wall newsletter, instructional resources and upcoming live-event announcements. Unsubscribe any time. <a href="/privacy">Privacy Policy</a>.</p><p class="subtle"><a href="/join">Join our educator community</a> for early event updates; preregistration is not required to play.</p><p class="subtle privacy-note">Your email is shared with the event host for registration and will not appear on the projected game board.</p>
  <h3 style="margin-top:1rem">Choose your animal</h3><div class="animals">${animals.map(([name],index)=>`<button type="button" class="animal-choice" data-animal="${index}" aria-pressed="${index===chosenAnimal}">${avatar(index)}${name}</button>`).join('')}</div>
  <button type="submit" class="btn gold">Enter the lobby</button></form></section><section class="panel"><h2>Explore the pathway</h2>${board(-1)}</section>`,'register');
  return;
 }
 const me=room.me;
 if(room.phase==='prize'){
  const key=room.round+':'+me.hand;
  if(prizeScreen.dataset.round!==key){
   screen.querySelector('video')?.pause();
   screen.hidden=true;
   prizeScreen.hidden=false;
   prizeScreen.dataset.round=key;
   prizeScreen.innerHTML=`<section class="panel pause"><p class="kicker">LIVE QUESTION</p><h2>Prize Time!</h2><p>${me.hand?'Hand raised. Listen for the host.':'Listen for the question, then raise your hand when you’re ready.'}</p>${button(me.hand?'Hand raised':'Raise my hand','hand','gold',me.hand)}</section>`;
  }
  return;
 }
 prizeScreen.hidden=true;
 screen.hidden=false;
 if(room.phase==='lobby'){
  draw(`<section class="panel"><div class="panel-head"><h2>The waiting chamber</h2><span class="pill">${avatar(me.avatar)} ${safe(me.name)}</span></div>
  <p class="subtle">Warm up with a practice challenge while the host prepares the room.</p><div class="toolbar">${games.map((name,index)=>button(name,'practice:'+index,'ghost')).join('')}</div>
  <div id="practice"></div><h3 style="margin-top:1.5rem">Your pathway</h3>${board(-1)}</section>`,'lobby');
  if(practice!==null && !screen.querySelector('.game-body')) renderGame(screen.querySelector('#practice'),practice,true);
  return;
 }
 if(me.step>=stops.length){
  draw(`<section class="panel completion"><div class="completion-heading"><img src="/escape-room/art/door-open.webp" alt=""><div><p class="kicker">ALL EIGHT STATIONS UNLOCKED</p><h2>You escaped!</h2><p>You unlocked all eight stations of the workshop.</p></div></div>${board(me.step)}</section>`,'finished');return;
 }
 const id='live:'+me.step+':'+me.won+':'+openStop;
 const stop=stops[me.step];
 if(!draw(`<section class="panel"><div class="panel-head"><h2>Your pathway</h2><span class="pill">${avatar(me.avatar)} ${me.step} / 8 complete</span></div>${board(me.step,null,me.won)}</section>
 ${openStop?`<section class="panel" id="activity"><h2>${stop[0]}</h2><p class="subtle">${stop[1]}</p></section>`:''}`,id))return;
 if(!openStop)return;
 const activity=screen.querySelector('#activity');
 if(!me.won){renderGame(activity,stop[2],false);activity.scrollIntoView({block:'nearest'});return;}
 activity.insertAdjacentHTML('beforeend',`<video data-step="${me.step}" controls playsinline preload="auto" src="${videoFile(me.step)}"></video>
 <p class="subtle video-instruction" data-video-status role="status" aria-live="polite">Preparing the video…</p>
 <button class="btn ghost" type="button" data-action="retry-video" hidden>Retry video loading</button>
 <p class="subtle">Watch this chapter to the end to open the next stop.</p>
 ${button(me.step===stops.length-1?'Finish the room':'Continue to the next stop','advance','gold',true)}`);
 const video=activity.querySelector('video');
 const advance=activity.querySelector('[data-action=advance]');
 const videoStatus=activity.querySelector('[data-video-status]');
 const retry=activity.querySelector('[data-action=retry-video]');
 video.addEventListener('loadedmetadata',()=>{videoStatus.textContent='Video connected. Loading playback…';},{once:true});
 video.addEventListener('canplay',()=>{videoStatus.textContent='';retry.hidden=true;});
 video.addEventListener('playing',()=>{videoStatus.textContent='';retry.hidden=true;});
 video.addEventListener('waiting',()=>{videoStatus.textContent='Buffering video…';});
 video.addEventListener('stalled',()=>{videoStatus.textContent='The video stream paused while loading. Check your connection or retry.';retry.hidden=false;});
 if(playback?.step===me.step){
  video.addEventListener('loadedmetadata',()=>{video.currentTime=Math.min(playback.seconds,video.duration);},{once:true});
  if(playback.ended)advance.disabled=false;
 }
 video.addEventListener('ended',()=>advance.disabled=false);
 video.addEventListener('error',()=>{videoStatus.textContent='This chapter could not load. Retry, or check your internet connection.';retry.hidden=false;});
 activity.scrollIntoView({block:'nearest'});
}
function renderGame(target,kind,isPractice){
 cleanup();
 target.insertAdjacentHTML('beforeend',`<div class="game"><div class="game-body"></div><p class="score" role="status" hidden></p>
 <div class="toolbar">${isPractice?'':button('Open video','win','gold',true)}</div></div>`);
 cleanup=mountGame(target,kind,()=>{
  if(isPractice) return;
  const status=target.querySelector('.score');
  status.textContent='Round won!';
  status.hidden=false;
  target.querySelector('[data-action=win]').disabled=false;
 },isPractice);
}
function renderHost(){
 if(!room?.players){
  draw(`<section class="panel"><h2>${mode==='project'?'Projection access':'Host sign-in'}</h2><p>Sign in to Your Digital Learning Wall with the owner account, then return here and refresh.</p><div class="toolbar"><a class="btn gold" href="/account?mode=login">Sign in to the site</a><button class="btn ghost" type="button" onclick="location.reload()">Check access</button></div></section>`,'host-login');return;
 }
 const {phase,players,hands,awards,remaining}=room;
 if(mode==='project'){
  draw(`<section class="panel ${phase==='prize'?'pause':''}"><h2>${phase==='prize'?'Prize Time!':'Live pathway'}</h2>
  ${phase==='prize'?`<p>The game ranked hands in the order they arrived:</p>${hands.length?`<ol class="queue">${hands.map((hand,index)=>`<li><span class="pill">#${index+1}</span><strong>${safe(hand.name)}</strong><span>${hand.result==='waiting'?'In line':hand.result==='correct'?'Winner': 'Passed'}</span></li>`).join('')}</ol>`:'<p>Waiting for raised hands.</p>'}`:`<p class="subtle">${players.length} registered</p>${board(null,players)}`}</section>`,JSON.stringify([phase,players.map(({name,avatar,step})=>[name,avatar,step])]));
  return;
 }
 const person=id=>players.find(player=>player.id===id);
 const next=hands.find(hand=>hand.result==='waiting');
 const winner=hands.find(hand=>hand.result==='correct');
 const assigned=awards.some(award=>award.round===room.round);
 const controls=phase==='lobby'?button('Start live game','start','gold'):phase==='live'?button('Pause for Prize Time','pause','gold'):button('Resume workshop','resume','gold');
 const line=entry=>`<li><span class="pill">#${hands.indexOf(entry)+1}</span><strong>${safe(person(entry.id)?.name)}</strong><span>${safe(entry.result)}</span>
 ${entry===next&&!winner?button('✓ Correct','correct:'+entry.id,'gold')+button('✕ Incorrect','incorrect:'+entry.id,'danger'):''}</li>`;
 draw(`<section class="panel"><div class="panel-head"><h2>Host controls</h2><span class="pill">${players.length} registered</span></div>
 <div class="toolbar">${controls}<a class="btn ghost" href="?view=project" target="_blank" rel="opener">Open projection ↗</a>${button('Copy teacher link','copy','ghost')}${button('Export roster & prizes','export','ghost')}${button('Download newsletter contacts','newsletter-export','ghost')}${button('Reset live room','reset','ghost')}</div>
 ${board(null,players)}</section>
 <section class="panel"><h2>Prize inventory</h2><div class="prizes">${prizes.map(([name,qty],index)=>`<span>${name} · ${remaining[index]} of ${qty} left</span>`).join('')}</div>
 ${phase==='prize'?`<h3>Raised hands · Round ${room.round}</h3>${hands.length?`<ol class="queue">${hands.map(line).join('')}</ol>`:'<p>Waiting for raised hands.</p>'}
 ${winner?`<h3>Winner · ${safe(person(winner.id)?.name)}</h3>${assigned?'<p>Prize recorded.</p>':`<div class="toolbar">${prizes.map(([name],index)=>button(name,'award:'+winner.id+':'+index,'gold',!remaining[index])).join('')}</div>`}`:''}`:''}
 ${awards.length?`<h3>Prize history</h3><ul>${awards.map(award=>`<li>${safe(person(award.id)?.name)} · ${prizes[award.prize][0]}</li>`).join('')}</ul>`:''}</section>
 <section class="panel"><h2>Private registration roster</h2><div class="scroll"><table class="roster"><thead><tr><th>Name</th><th>Email</th><th>Chapters complete</th></tr></thead><tbody>${players.map(player=>`<tr><td>${safe(player.name)}</td><td>${safe(player.email)}</td><td>${player.step} / 8</td></tr>`).join('')}</tbody></table></div></section>`,
 JSON.stringify([phase,players,hands,awards]));
}
screen.addEventListener('submit',async event=>{
 event.preventDefault();
 if(pending)return;
 pending=true;
 const fields=new FormData(event.target);
 message();
 try{
  if(event.target.id==='host'){
   location.href='/account?mode=login';
  }else{
   const registered=await api('join',{name:fields.get('name'),email:fields.get('email'),avatar:chosenAnimal,newsletterOptIn:fields.get('newsletter')==='yes'});
   token=registered.token;sessionStorage.setItem(storageKey,token);
  }
  await poll();
 }catch(error){message(error.message);}
 finally{pending=false;}
});
document.querySelector('main').addEventListener('click',async event=>{
 const choice=event.target.closest('[data-animal]');
 if(choice){
  chosenAnimal=Number(choice.dataset.animal);
  screen.querySelectorAll('[data-animal]').forEach(item=>item.setAttribute('aria-pressed',String(item===choice)));return;
 }
 const element=event.target.closest('[data-action]');
 if(!element || element.disabled || pending)return;
 const [action,arg,extra]=element.dataset.action.split(':');
 if(action==='retry-video'){
  const video=screen.querySelector('video');
  if(video){const status=screen.querySelector('[data-video-status]');if(status)status.textContent='Retrying video…';element.hidden=true;video.load();}
  return;
 }
 if(action==='stop'){openStop=true;render();screen.querySelector('#activity')?.scrollIntoView({block:'nearest'});return;}
 if(action==='practice'){
  practice=Number(arg);
  const target=screen.querySelector('#practice');
  target.replaceChildren();renderGame(target,practice,true);return;
 }
 if(action==='reset'&&!window.confirm('Clear the live room roster, progress, and prize history for everyone?'))return;
 if(action==='copy'){
  const link=new URL('./',location.href).href;
  try{await navigator.clipboard.writeText(link);message('Teacher link copied.');}
  catch{message('Teacher link · '+link);}return;
 }
 if(action==='newsletter-export'){
  pending=true;message();
  try{
   const response=await fetch('/api/dashboard/newsletter-contacts',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'});
   const data=await response.json().catch(()=>({error:'Could not load newsletter contacts.'}));
   if(!response.ok)throw new Error(data.error||'Could not load newsletter contacts.');
   const contacts=new Map();
   const add=(record,source,name='')=>{
    const email=String(record.email||'').trim().toLowerCase();if(!email)return;
    const item=contacts.get(email)||{name:name||record.name||'',email,sources:new Set(),optedIn:false,prompted:false,registeredAt:record.started_at||record.first_joined_at||record.last_joined_at||''};
    if(name||record.name)item.name=name||record.name;
    item.sources.add(source);
    item.optedIn=item.optedIn||Number(record.newsletter_opt_in)===1||record.newsletterOptIn===true;
    item.prompted=item.prompted||Number(record.newsletter_prompted)===1||record.newsletterPrompted===true;
    contacts.set(email,item);
   };
   for(const person of data.tours||[])add(person,'Word Wall tour');
   for(const person of data.live||[])add(person,'Live game',person.name);
   const cell=value=>'"'+String(value??'').replace(/^[=+@\-\t\r\n]/,char=>"'"+char).replaceAll('"','""')+'"';
   const rows=[['Name','Email','Sources','Newsletter status','Joined/started (UTC)'],...Array.from(contacts.values()).map(item=>[item.name,item.email,[...item.sources].join(' + '),item.optedIn?'Opted in':item.prompted?'Not opted in':'Not asked yet',item.registeredAt?new Date(Number(item.registeredAt)).toISOString():''])];
   const csv=rows.map(row=>row.map(cell).join(',')).join('\r\n');
   const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
   const link=document.createElement('a');link.href=url;link.download='newsletter-contacts.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
   message('Newsletter contact sheet downloaded. Review the opt-in status before importing.');
  }catch(error){message(error.message);}
  finally{pending=false;}
  return;
 }
 if(action==='export'){
  const cell=value=>'"'+String(value??'').replace(/^[=+@\-\t\r\n]/,"'$&").replaceAll('"','""')+'"';
  const csv=[['Name','Email','Chapters complete','Prizes'],...room.players.map(player=>[player.name,player.email,player.step,room.awards.filter(award=>award.id===player.id).map(award=>prizes[award.prize][0]).join(' / ')])].map(row=>row.map(cell).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  const link=document.createElement('a');link.href=url;link.download='escape-room-roster.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }
 pending=true;
 message();
 try{
  await api(action,{step:room?.me?.step,playerId:arg,prize:extra===undefined?undefined:Number(extra)});
  if(action==='advance')openStop=false;
  await poll();
 }catch(error){message(error.message);}
 finally{pending=false;}
});
poll();
setInterval(poll,1000);
window.addEventListener('storage',poll);

