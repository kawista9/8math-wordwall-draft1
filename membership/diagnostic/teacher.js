'use strict';
// Synthetic data only. Never import or modify learner diagnostic history in this dashboard.
const seedRandom=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
let teacherStandard="8.2A";
let teacherCodes=codes,teacherTopics=plainTopics;
function demoStudents(){
 const original=Math.random;Math.random=seedRandom(8242026+stds.findIndex(x=>x[0]===teacherStandard)*100);
 try{
 const profiles=shuffle([...Array(29).fill('strong'),...Array(24).fill('verbal'),...Array(24).fill('decimal'),...Array(20).fill('root'),...Array(22).fill('relationship'),...Array(15).fill('value'),...Array(10).fill('mixed'),...Array(6).fill('incomplete')]);
 const students=profiles.map((profile,i)=>{
  let primary={verbal:[0,5],decimal:[2],root:[3],relationship:[0,1,5],value:[4],mixed:[0,1,2,3,4,5],incomplete:[1,2,4],strong:[]}[profile];
  if(teacherStandard!=="8.2A")primary=profile==="strong"?[]:profile==="mixed"?teacherCodes.map((_,i)=>i):[i%teacherCodes.length,(i+3)%teacherCodes.length];
  const res=shuffle(makeClusterBank(teacherStandard)).map(q=>{
    const correct=q.options.find(o=>o.correct), wrong=q.options.filter(o=>!o.correct);
    if(profile==='incomplete'&&Math.random()<.38)return {q,selected:null,correct:false};
    const match=wrong.filter(o=>o.errors.some(k=>primary.includes(k)));
    let chance=profile==='strong'?.045:.13;
    if(match.length){chance=profile==='mixed'?.65:profile==='incomplete'?.46:.68}
    if(profile==='verbal'&&teacherStandard==='8.2A'){chance=q.s===0&&match.length?.92:q.s===4?.035:q.s===1?.1:.09;}
    if(teacherStandard==='8.2A'&&profile==='relationship'&&q.s===4)chance=.83;
    if(teacherStandard==='8.2A'&&profile==='decimal'&&q.id==='T18')chance=.88;
    if(teacherStandard==='8.2A'&&profile==='root'&&['T04','T07','T12','T16'].includes(q.id))chance=.84;
    const selected=Math.random()<chance?pick(match.length?match:wrong):correct;
    return {q,selected,correct:selected.correct};
  });
  const r={standard:teacherStandard,time:new Date(2026,11,21,8,0,0).getTime()+i*60000,total:20,score:res.filter(x=>x.correct).length,res};
  const a=aggregate(r);
  // A correct or incorrect completed item can be evidence in more than one category.
  const specific=a.g.map(g=>({...g,specific:res.filter(x=>x.selected&&!x.correct&&x.selected.errors?.[0]===g.i).length}));
  for(const g of specific)g.opportunities=res.filter(x=>x.selected&&(x.q.groups.includes(g.i)||x.q.options.some(o=>o.errors.includes(g.i)))).length;
  const candidates=specific.filter(g=>g.signals>=2).sort((a,b)=>b.signals/Math.max(2,b.opportunities)-a.signals/Math.max(2,a.opportunities)||b.specific-a.specific||b.signals-a.signals||a.i-b.i);
  // Do not prioritize a group on an incomplete form; get more evidence first.
  const answered=res.filter(x=>x.selected).length,group=answered<16?-2:candidates.length?candidates[0].i:-1;
  const matched=pairIds(teacherStandard).map(([v,t])=>[res.find(z=>z.q.id===v),res.find(z=>z.q.id===t)]).filter(([a,b])=>a?.selected&&b?.selected);
  const vb=matched.some(([a,b])=>a.correct&&!b.correct),wb=matched.some(([a,b])=>!a.correct&&b.correct);
  return {formatPattern:vb&&!wb?'diagram':wb&&!vb?'words':matched.length?'mixed':'limited',id:i+1,label:'Learner '+String(i+1).padStart(3,'0'),period:Math.floor(i/30)+1,r,a,answered,group};
 });
 return students;
 }finally{Math.random=original}
}
let sample=demoStudents();
let topicTitles=['Which number groups fit inside each other','Reading diagrams with missing number groups','Repeating, terminating and nonrepeating decimals','Finding and classifying square roots','Classifying a number by its actual value','Understanding all, some and not all'];
let shorter=['Number group relationships','Partial number diagrams','Decimal symbols and vocabulary','Square roots','Classification by value','Directional statements'];
let teachingFocus=[
 'Use the gift bags and tabletop number-set chart. Ask learners which smaller bags can fit inside larger bags, and use number cards to explain which groups never overlap.',
 'Show a full diagram, then cover or remove number groups. Ask learners to reconstruct the missing relationships with the bags and explain why an omitted group still exists.',
 'Have learners sort decimals that stop, repeat or continue without a repeating pattern. Reveal the laminated definitions when needed and ask learners to explain the repeating bar and ellipsis.',
 'Ask learners to build a square, label its area and side length, then compare a perfect square and a non-perfect square. Have them evaluate a signed radical before placing it in the appropriate number group.',
 'Have learners rewrite a fraction, a decimal with a trailing zero and a square root before sorting the cards. Ask why different notation can describe the same value.',
 'Have learners test statements using the bags and number cards. Ask whether both directions are true, then build a counterexample for a false “all” statement.'
];
let checkFocus=[
 'Choose the correct diagram and explain why a number group fits inside another or remains separate.',
 'Interpret a partial diagram without filling in the missing groups for the learner.',
 'Classify a decimal from its notation without a written definition.',
 'Classify a perfect-square or non-perfect-square root, including a negative sign where appropriate.',
 'Choose the smallest set after evaluating an expression written in an unfamiliar form.',
 'Choose the true statement about two number groups and explain why the reverse statement is not always true.'
];
const original_topicTitles=topicTitles;
const original_shorter=shorter;
const original_teachingFocus=teachingFocus;
const original_checkFocus=checkFocus;
let periodFilter=0,teacherView='overview',rosterTopic=null,currentGroup=null,confirmedGroups={},searchTerm='';
const teacherFooter='<footer>Simulated instructional planning data only.</footer>';
function visibleStudents(){return sample.filter(s=>!periodFilter||s.period===periodFilter)}
const percent=(n,d)=>d?Math.round(100*n/d):0;
const fmt=n=>n.toLocaleString();
function statsFor(students){
 let rows=teacherCodes.map((name,i)=>{let repeat=0,single=0,none=0,limited=0;for(const x of students){let g=x.a.g[i];if(g.signals>=2)repeat++;else if(g.signals===1)single++;else if(g.attempted>=2)none++;else limited++;}return {i,name,repeat,single,none,limited}});
 let bands=[{name:'18–20 correct',value:0},{name:'14–17 correct',value:0},{name:'10–13 correct',value:0},{name:'0–9 correct',value:0},{name:'Incomplete (under 16 answered)',value:0}];
 for(const x of students){if(x.answered<16)bands[4].value++;else if(x.r.score>=18)bands[0].value++;else if(x.r.score>=14)bands[1].value++;else if(x.r.score>=10)bands[2].value++;else bands[3].value++}
 let visBetter=0,wordsBetter=0,both=0,notComparable=0;
 for(const x of students){
  let matches=pairIds(teacherStandard).map(([v,t])=>[x.r.res.find(z=>z.q.id===v),x.r.res.find(z=>z.q.id===t)]).filter(([a,b])=>a?.selected&&b?.selected);
  if(!matches.length){notComparable++;continue;}
  const vb=matches.some(([a,b])=>a.correct&&!b.correct),wb=matches.some(([a,b])=>!a.correct&&b.correct);
  if(vb&&!wb)visBetter++;else if(wb&&!vb)wordsBetter++;else both++;
 }
 let formats=stim.map((name,i)=>{let a=students.reduce((p,x)=>({correct:p.correct+x.a.s[i].correct,attempted:p.attempted+x.a.s[i].attempted}),{correct:0,attempted:0});return {name,...a}});
 let groups=teacherCodes.map((_,i)=>({i,students:students.filter(x=>x.group===i)})).sort((a,b)=>b.students.length-a.students.length||a.i-b.i);
 return {rows,bands,visBetter,wordsBetter,both,notComparable,formats,groups,needGroup:students.filter(x=>x.group>=0).length,needEvidence:students.filter(x=>x.group===-2).length,maintenance:students.filter(x=>x.group===-1).length};
}
function nav(view=teacherView){
 return '<div class="demo"><strong>Demo data · 150 fictional learners</strong> — Five sample class periods of 30 students. No real student records or teacher assignments are connected.</div><div class="teacher-toolbar"><div><h2>'+teacherStandard+' · '+esc(stds.find(x=>x[0]===teacherStandard)[1])+'</h2><label>Standard <select onchange="changeStandard(this.value)">'+stds.map(([id,label])=>'<option value="'+id+'" '+(teacherStandard===id?'selected':'')+'>'+id+' · '+esc(label)+'</option>').join('')+'</select></label><span class="muted">Initial diagnostic · simulated class results</span></div><label>Class period <select id="periodFilter" onchange="changePeriod(this.value)"><option value="0">All classes · 150</option>'+[1,2,3,4,5].map(i=>'<option value="'+i+'" '+(periodFilter===i?'selected':'')+'>Period '+i+' · 30</option>').join('')+'</select></label></div><div class="teacher-tabs"><button class="'+(view==='overview'?'active':'')+'" onclick="teacherOverview()">Class overview</button><button class="'+(view==='groups'?'active':'')+'" onclick="teacherGroups()">Small-group planner</button><button class="'+(view==='students'?'active':'')+'" onclick="teacherRoster()">Learner results</button></div>';
}
function changePeriod(value){periodFilter=+value;currentGroup=null;if(teacherView==='groups')teacherGroups();else if(teacherView==='students')teacherRoster(true);else teacherOverview()}
function metric(label,value,sub,priority=false){return '<div class="metric '+(priority?'priority':'')+'"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong><span>'+esc(sub)+'</span></div>'}
function chartSegments(row,n){
 return '<div class="stacked" role="img" aria-label="'+row.repeat+' repeated evidence, '+row.single+' one signal, '+row.none+' no observed signal, '+row.limited+' limited evidence">'+[['repeat',row.repeat],['single',row.single],['none',row.none],['limited',row.limited]].map(([c,v])=>'<span class="'+c+'" style="width:'+100*v/n+'%"></span>').join('')+'</div>'
}
function teacherOverview(){
 teacherView='overview';const students=visibleStudents(),n=students.length,st=statsFor(students),rows=st.rows.slice().sort((a,b)=>b.repeat-a.repeat||b.single-a.single),top=rows[0],second=rows[1],group=st.groups[0];
 app.innerHTML=nav()+ '<div class="metric-grid">'+metric('Learners assessed',n,'20 questions per diagnostic')+metric('Suggested for small group',st.needGroup,percent(st.needGroup,n)+'% with repeated evidence',true)+metric('Need more evidence',st.needEvidence,'Incomplete diagnostic')+metric('Monitor / independent practice',st.maintenance,'No repeated group priority')+'</div>'+
 '<div class="card"><h3>Where to start</h3><div class="insight"><strong>'+top.repeat+' of '+n+' learners repeatedly chose answers linked to '+esc(shorter[top.i].toLowerCase())+'.</strong><p>'+(top.repeat/n>=.5?'This is widespread '+(periodFilter?'in this period':'across the selected classes')+'. '+(periodFilter?'Consider a brief whole-class check and mini-reteach before regrouping.':'Check each period before deciding whether a brief whole-class mini-reteach is appropriate.'):'Begin with a targeted small-group check.')+' Focus on '+esc(teacherTopics[top.i].skill)+'. '+esc(second.repeat+' learners showed repeated evidence around '+shorter[second.i].toLowerCase()+'.')+'</p></div>'+
 '<div class="insight"><strong>'+st.visBetter+' learners answered a matched visual question correctly but missed its verbal counterpart, without the reverse pattern.</strong><p>Ask these learners to sketch or organize the information when a question is written only in words. Treat this as a clue to check, not proof of a vocabulary gap.</p><button class="link" onclick="showEvidence(-3)">See these learners</button></div>'+
 '<div class="nextstep"><strong>You do not need to read every learner’s report.</strong><p>Personalized practice already uses each learner’s diagnostic results to select questions. Your role is to bring learners with common needs together, check their thinking, and teach the shared gap.</p><button class="primary" onclick="teacherGroups()">Plan my small groups</button></div></div>'+
 '<div class="teacher-split"><div class="card"><h3>Misconceptions across the class</h3><p class="muted">Counts of learners, not counts of wrong answers. A learner can appear in more than one row.</p><div class="legend"><span><i class="repeat"></i>Repeated evidence</span><span><i class="single"></i>One signal</span><span><i class="none"></i>No observed signal</span><span><i class="limited"></i>Limited evidence</span></div>'+
 rows.map(r=>'<div class="chart-row"><div class="row between"><button class="chart-title" onclick="showEvidence('+r.i+')">'+esc(topicTitles[r.i])+'</button><span class="chart-num">'+r.repeat+' repeated</span></div>'+chartSegments(r,n)+'<p class="chart-caption">'+r.repeat+' repeated · '+r.single+' one signal · '+r.none+' no observed signal · '+r.limited+' limited</p></div>').join('')+
 '<p class="small-help">Two or more answer-choice signals flag a possible pattern. “No observed signal” does not establish mastery. Select a skill name to view learners with repeated evidence.</p></div>'+
 '<div><div class="card"><h3>Independent performance</h3><p class="muted">Number of learners by correct responses. These are descriptive bands, not Texas STAAR performance levels.</p>'+st.bands.map((b,i)=>'<div class="row between"><span>'+esc(b.name)+'</span><strong>'+b.value+'</strong></div><div class="bar-line"><b class="'+(i===3?'low':'')+'" style="width:'+100*b.value/n+'%"></b></div>').join('')+'</div>'+
 '<div class="card"><h3>Question presentation</h3><p class="muted">Correct answers out of all answered questions in each format, not student percentages.</p>'+st.formats.map((f,i)=>'<div class="row between"><span>'+esc(['Words only','Partial visuals','Complete visuals / tables','Numbers and symbols','Choose a visual'][i])+'</span><strong>'+percent(f.correct,f.attempted)+'%</strong></div><div class="bar-line"><b style="width:'+percent(f.correct,f.attempted)+'%"></b></div><p class="chart-caption" style="margin-top:-10px;margin-bottom:13px">'+f.correct+' / '+f.attempted+' correct</p>').join('')+'<p class="small-help">Different formats assess different skills. Matched questions provide a stronger comparison.</p></div></div></div>'+
 '<div class="card"><h3>Suggested small-group priorities</h3><p>For planning, each learner with repeated evidence has one first proposed focus. They may have additional needs. Group counts here do not overlap.</p>'+st.groups.filter(x=>x.students.length).slice(0,3).map(x=>'<div class="group-card"><div class="row between"><strong>'+esc(shorter[x.i])+'</strong><span class="badge">'+x.students.length+' learners</span></div><p>'+esc(teachingFocus[x.i])+'</p><button onclick="openPlanner('+x.i+')">Review group candidates</button></div>').join('')+'<button class="primary" onclick="teacherGroups()">See all suggested groups</button></div>'+teacherFooter;
}
function teacherGroups(){
 teacherView='groups';currentGroup=null;const students=visibleStudents(),st=statsFor(students);
 app.innerHTML=nav()+'<div class="card"><h3>Small-group planning</h3><p>Pull learners with a shared possible misconception. The first priority below is based on the frequency of repeated answer-choice evidence relative to the opportunities to observe it, not a decision about permanent placement. You can review and confirm who actually attends.</p><div class="notice">'+(periodFilter?'You are planning for Period '+periodFilter+'. Suggested rosters are capped at six learners per group.':'Select a class period before confirming a roster; group candidates from different periods should not be pulled together.')+'</div></div>'+
 '<div class="grid">'+st.groups.filter(g=>g.students.length).map(g=>'<div class="card group-card"><div class="row between"><span class="badge">'+g.students.length+' learners</span><span class="tag">'+codeFor(teacherStandard,g.i)+'</span></div><h3 style="margin-top:10px">'+esc(shorter[g.i])+'</h3><p>'+esc(teachingFocus[g.i])+'</p><p class="small-help"><strong>Check at the end:</strong> '+esc(checkFocus[g.i])+'</p>'+(!periodFilter?'<div class="period-strip">'+[1,2,3,4,5].map(p=>'<span>P'+p+' · '+g.students.filter(s=>s.period===p).length+'</span>').join('')+'</div>':'')+'<button class="primary" onclick="openPlanner('+g.i+')">Review suggested roster</button></div>').join('')+'</div>'+
 '<div class="card"><h3>Other next steps</h3><p><strong>'+st.needEvidence+' learners:</strong> collect more independent evidence before choosing a group. Their assessments were incomplete.</p><p><strong>'+st.maintenance+' learners:</strong> continue personalized practice, monitor their progress and check any single signals again. This is not a mastery designation.</p></div>'+teacherFooter;
}
function showEvidence(topic){teacherView='students';rosterTopic=topic;teacherRoster(true)}
function teacherRoster(keep=false){
 teacherView='students';currentGroup=null;if(!keep){rosterTopic=null;searchTerm=''}const students=visibleStudents();
 app.innerHTML=nav()+'<div class="card"><h3>Learner results</h3><p>Open an individual report only when you need more details. Use the class overview and small-group planner for the day-to-day instructional decisions.</p><div class="row"><input type="search" id="learnerSearch" value="'+esc(searchTerm)+'" placeholder="Search learner number" oninput="searchTerm=this.value;renderRows()"><label>Filter <select id="topicFilter" onchange="rosterTopic=this.value===\'all\'?null:Number(this.value);renderRows()"><option value="all">All learners</option><option value="-3" '+(rosterTopic===-3?'selected':'')+'>Visual correct, verbal missed</option>'+shorter.map((t,i)=>'<option value="'+i+'" '+(rosterTopic===i?'selected':'')+'>'+esc(t)+' — repeated evidence</option>').join('')+'</select></label></div><p id="learnerCount" class="muted"></p><div class="scroll"><table><thead><tr><th>Learner</th><th>Period</th><th>Independent score</th><th>Suggested first focus</th><th>Details</th></tr></thead><tbody id="learnerRows"></tbody></table></div></div>'+teacherFooter;renderRows()
}
function renderRows(){
 const rows=visibleStudents().filter(s=>(rosterTopic===null||(rosterTopic===-3?s.formatPattern==='diagram':s.a.g[rosterTopic].signals>=2))&&(!searchTerm||s.label.toLowerCase().includes(searchTerm.toLowerCase().trim())));
 document.querySelector('#learnerCount').textContent='Showing '+rows.length+' of '+visibleStudents().length+' learners.';
 document.querySelector('#learnerRows').innerHTML=rows.map(s=>'<tr><td><strong>'+s.label+'</strong></td><td>'+s.period+'</td><td>'+s.r.score+' / 20'+(s.answered<16?' <span class="tag">Incomplete</span>':'')+'</td><td>'+esc(s.group>=0?shorter[s.group]:s.group===-2?'More evidence needed':'Monitor and practice')+'</td><td><button class="student-link" onclick="teacherStudent('+s.id+')">View report</button></td></tr>').join('');
}
function teacherStudent(id){
 const s=sample.find(x=>x.id===id),a=interpret(s.r);teacherView='students';
 app.innerHTML=nav()+'<div class="card report"><div class="row between"><h2>'+s.label+' · Period '+s.period+'</h2><button onclick="teacherRoster(true)">Back to learners</button></div><div class="stats"><div class="stat">Independent responses<strong>'+s.r.score+' / 20</strong></div><div class="stat">Answered<strong>'+s.answered+' / 20</strong></div></div><h3>What the responses suggest</h3><p>'+esc(a.summary)+'</p><h3>Question presentation</h3><p>'+esc(a.comparison)+'</p><h3>Suggested instruction</h3><p>'+esc(a.teacher)+'</p><details><summary>Question-by-question evidence</summary>'+s.r.res.map((x,i)=>'<details><summary>Question '+(i+1)+' · '+(x.correct?'Correct':x.selected?'Review':'Unanswered')+'</summary><p>'+math(x.q.question)+'</p>'+x.q.visual+'<p>Selected: '+(x.selected?math(x.selected.text):'No answer')+'</p><p>'+math(x.q.explanation)+'</p>'+(x.selected?.why&&(teacherStandard==='8.2A'?plainErrors[x.selected.why]:x.selected.why)?'<p>Possible need: '+esc((teacherStandard==='8.2A'?plainErrors[x.selected.why]:x.selected.why))+'.</p>':'')+'</details>').join('')+'</details></div>'+teacherFooter;
}
function openPlanner(topic,p=periodFilter,batch=0){
 teacherView='groups';const pool=sample.filter(s=>s.group===topic&&(!p||s.period===p)).sort((a,b)=>a.period-b.period||b.a.g[topic].signals-a.a.g[topic].signals||a.id-b.id);
 if(!p){app.innerHTML=nav()+'<div class="card"><h3>'+esc(shorter[topic])+'</h3><p>'+pool.length+' learners have this as their first suggested focus across all class periods. Choose the period you are planning for.</p><div class="grid">'+[1,2,3,4,5].map(n=>{let count=pool.filter(x=>x.period===n).length;return '<button '+(!count?'disabled':'')+' onclick="openPlanner('+topic+','+n+',0)">Period '+n+' · '+count+' learners</button>'}).join('')+'</div><button style="margin-top:12px" onclick="teacherGroups()">Back to all groups</button></div>'+teacherFooter;return}
 periodFilter=p;const batches=Math.ceil(pool.length/6);const chosen=pool.slice(batch*6,batch*6+6);currentGroup={topic,p,batch,chosen};const key=teacherStandard+'-'+p+'-'+topic+'-'+batch,prior=confirmedGroups[key];const roster=prior?.ids||chosen.map(x=>x.id);
 app.innerHTML=nav()+'<div class="card"><div class="row between"><h2>'+esc(shorter[topic])+'</h2><button onclick="teacherGroups()">Back to groups</button></div><p class="muted">Period '+p+' · '+pool.length+' candidates · Suggested group '+(batch+1)+' of '+batches+'</p><p>Confirm who is actually at your table. These are suggestions based on repeated evidence, not permanent groups.</p><div class="roster-grid">'+chosen.map(s=>'<label class="roster-item"><input type="checkbox" name="groupMember" value="'+s.id+'" '+(roster.includes(s.id)?'checked':'')+'><span><strong>'+s.label+'</strong><br><span class="small-help">'+s.a.g[topic].signals+' related signals</span></span></label>').join('')+'</div><div class="row" style="margin-top:15px"><label>Time available <select id="groupMinutes">'+[15,20,30].map(t=>'<option '+(prior?.minutes===t?'selected':'')+'>'+t+'</option>').join('')+'</select> minutes</label><button class="primary" onclick="confirmDemoGroup()">Confirm sample roster</button></div><p id="confirmStatus" class="muted">'+(prior?'Demo roster confirmed: '+prior.ids.length+' learners, '+prior.minutes+' minutes.':'No roster confirmed yet.')+'</p><div class="row"><button '+(!batch?'disabled':'')+' onclick="openPlanner('+topic+','+p+','+(batch-1)+')">Previous group</button><button '+(batch+1>=batches?'disabled':'')+' onclick="openPlanner('+topic+','+p+','+(batch+1)+')">Next group</button></div></div><div class="card"><h3>What to address at the table</h3><p>'+esc(teachingFocus[topic])+'</p><h3>Evidence to look for</h3><p>'+esc(checkFocus[topic])+'</p><p class="muted">The teaching focus is an example aligned to your approved teaching priorities; this is not yet an adaptive lesson or exit-ticket generator. Independent practice remains learner-directed.</p></div>'+teacherFooter;
}
function confirmDemoGroup(){
 const {p,topic,batch}=currentGroup,ids=[...document.querySelectorAll('input[name=groupMember]:checked')].map(x=>+x.value),minutes=+document.querySelector('#groupMinutes').value;
 if(!ids.length){document.querySelector('#confirmStatus').textContent='Select at least one learner before confirming.';return}
 confirmedGroups[teacherStandard+'-'+p+'-'+topic+'-'+batch]={ids,minutes};document.querySelector('#confirmStatus').textContent='Sample roster confirmed: '+ids.length+' learners for '+minutes+' minutes. No real assignment or student record was changed.';
}
function changeStandard(std){teacherStandard=std;teacherCodes=catalog[std];teacherTopics=topics[std];topicTitles=std==='8.2A'?original_topicTitles:teacherCodes;shorter=std==='8.2A'?original_shorter:teacherCodes;teachingFocus=std==='8.2A'?original_teachingFocus:teacherTopics.map(t=>t.teacher);checkFocus=std==='8.2A'?original_checkFocus:teacherTopics.map(t=>'Ask the learner to independently demonstrate '+t.skill+' in a new question.');sample=demoStudents();periodFilter=0;rosterTopic=null;searchTerm='';currentGroup=null;teacherOverview()}
teacherOverview();
