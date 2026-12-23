import { animals, stops, prizes } from './public/config.mjs';

export function initialRoom() {
 return {phase:'lobby', round:0, players:[], hands:[], awards:[], isLive:false};
}

export function roomResponse(state, request, authorized) {
 const {action, token, name, email, avatar, step, playerId, prize, newsletterOptIn, isLive} = request;
 const player = state.players.find(person => person.token === token);
 const deny = (error, status=400) => ({status, body:{error}});
 const ok = body => ({status:200, body});
 if (action === 'join') {
  if (player) return ok({token:player.token});
  if (state.players.length >= 250) return deny('This room is full.',409);
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!cleanName || cleanName.length>70 || cleanEmail.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !Number.isInteger(avatar) || !animals[avatar]) return deny('Enter a name, valid email, and an animal.');
  if (state.players.some(person => person.email === cleanEmail)) return deny('That email is registered. Reopen this room in your original browser.',409);
  const person={id:crypto.randomUUID(),token:crypto.randomUUID(),name:cleanName,email:cleanEmail,avatar,step:0,won:false,newsletterOptIn:newsletterOptIn===true,newsletterPrompted:true};
  state.players.push(person);
  return ok({token:person.token});
 }
 if (action === 'status') return ok({isLive:state.isLive===true});
 if (action === 'state' || action === 'projection') {
  const response={phase:state.phase,round:state.round,count:state.players.length,isLive:state.isLive===true};
  if(player) response.me={name:player.name,avatar:player.avatar,step:player.step,won:player.won,hand:state.hands.some(hand=>hand.id===player.id)};
  if(authorized) {
   response.players=state.players.map(({id,name,email,avatar,step,won,newsletterOptIn,newsletterPrompted})=>
    action==='projection'?{name,avatar,step}:{id,name,email,avatar,step,won,newsletterOptIn,newsletterPrompted});
   if(action==='projection') { response.hands=state.hands.map(hand=>({name:state.players.find(person=>person.id===hand.id)?.name||'Participant',result:hand.result})); return ok(response); }
   response.hands=state.hands;
   response.awards=state.awards;
   response.remaining=prizes.map(([,count],index)=>count-state.awards.filter(award=>award.prize===index).length);
  }
  return ok(response);
 }
 if (action === 'hand') {
  if (!player || state.phase !== 'prize') return deny('Wait for Prize Time.',409);
  if (!state.hands.some(hand=>hand.id===player.id)) state.hands.push({id:player.id,result:'waiting'});
  return ok({});
 }
 if(action==='reset' && authorized) { const wasLive=state.isLive===true; Object.assign(state,initialRoom(),{isLive:wasLive}); return ok({reset:true}); }
 if(action==='set-live' && authorized) { state.isLive=isLive===true; return ok({isLive:state.isLive}); }
 if(action==='win' || action==='advance') {
  if (!player || state.phase!=='live') return deny('The room is paused or waiting to start.',409);
  if (player.step !== step || step>=stops.length) return deny('Refresh your progress.',409);
  if(action==='win') player.won=true;
  else {
   if(!player.won) return deny('Win your game first.',409);
   player.step++;
   player.won=false;
  }
  return ok({});
 }
 if(!authorized) return deny('Host key required.',403);
 if(action==='start' && state.phase==='lobby') state.phase='live';
 else if(action==='pause' && state.phase==='live') {
  state.phase='prize';
  state.round++;
  state.hands=[];
 } else if(action==='resume' && state.phase==='prize') state.phase='live';
 else if((action==='correct' || action==='incorrect') && state.phase==='prize') {
  const hand=state.hands.find(item=>item.result==='waiting');
  if (!hand || hand.id!==playerId) return deny('Select the first waiting hand.',409);
  if(state.hands.some(item=>item.result==='correct')) return deny('This round already has a winner.',409);
  hand.result=action;
 } else if(action==='award' && state.phase==='prize') {
  if(!Number.isInteger(prize) || !prizes[prize] || !state.hands.some(hand=>hand.id===playerId && hand.result==='correct')) return deny('Mark a correct answer before assigning a prize.',409);
  if(state.awards.some(award=>award.round===state.round)) return deny('A prize was already assigned this round.',409);
  if(state.awards.filter(award=>award.prize===prize).length>=prizes[prize][1]) return deny('That prize is sold out.',409);
  state.awards.push({id:playerId,prize,round:state.round});
 } else return deny('That action is unavailable.',409);
 return ok({});
}

export async function handleRequest(request, hostKey, transact) {
 if(request.method!=='POST') return new Response(null,{status:405});
 const origin=request.headers.get('Origin');
 if(origin && origin!==new URL(request.url).origin) return new Response(null,{status:403});
 let payload;
 try {const raw=await request.text(); if(raw.length>4096) throw new Error(); payload=JSON.parse(raw); if(!payload || typeof payload!=='object') throw new Error();}
 catch {return Response.json({error:'Invalid request.'},{status:400});}
 const authorized=request.headers.get('X-Escape-Host')==='1' || Boolean(hostKey && request.headers.get('Authorization')==='Bearer '+hostKey);
 const {status,body}=await transact(state=>roomResponse(state,payload,authorized),!['state','projection','status'].includes(payload.action));
 return Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
}
