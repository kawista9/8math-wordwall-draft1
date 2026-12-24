/* 8.4A approved bank: shared standard selection, independent evidence, and full-format practice. */
(function(){
'use strict';
const E=window.Slope84, STD='8.4A', url='slope/index.html';
const actions=[
 'Choose two distinct points on the same line and check that both point pairs give the same slope.',
 'Compare the slopes of the hypotenuses of differently sized right triangles on the same line.',
 'Choose convenient points on the line; do not use a right-angle vertex that is off the line.',
 'Substitute corresponding y-coordinate differences over x-coordinate differences in the same endpoint order.',
 'Compare the direction of the line with the sign of the calculated slope.',
 'Keep the subtraction signs fixed and substitute signed coordinates inside parentheses.',
 'Calculate the actual slope first, then verify each ratio against it.',
 'Calculate the slope from the given line and test candidate endpoints using the given on-line point.'
];
stds.push([STD,'Slope and similar right triangles']);
catalog[STD]=E.groups.map(g=>g[1]);
topics[STD]=E.groups.map((g,i)=>({skill:g[1].toLowerCase(),action:actions[i],teacher:actions[i]+' Ask the learner to explain how they know.'}));
reportShort[STD]=E.groups.map(g=>g[1]);
const oldLatex=window.renderLatexText;
window.renderLatexText=(text,prose)=>String(text??'').split(/(\\\([\s\S]*?\\\))/g).map(x=>x.startsWith('\\(')?'<span class="tex-expression">'+katex.renderToString(x.slice(2,-2),{throwOnError:false,trust:false})+'</span>':oldLatex(x,prose)).join('');
const skillIndex=code=>E.groups.findIndex(g=>g[0]===code);
const indices=codes=>[...new Set(codes.map(skillIndex).filter(i=>i>=0))];
const stimIndex=s=>s==='Complete visual'?2:s==='Partial visual'||s==='Line only'?1:s==='Numerical / symbolic'?3:0;
if(!stim.includes('Line only'))stim.push('Line only');
const answerText=(raw,v)=>{
 if(v==null)return 'Unanswered';
 if(raw.format==='graph')return Array.isArray(v)?v.map(i=>E.pointNames[i+(raw.visual.kind==='missing-select'?1:0)]+' '+E.pt(raw.graphOptions[i])).join('; '):String(v);
 if(raw.parts)return raw.parts.map((p,i)=>p.label+': '+(v[i]??'Unanswered')).join('; ');
 return Array.isArray(v)?v.join('; '):String(v);
};
const expectedText=raw=>raw.format==='graph'?'Any two of '+answerText(raw,raw.graphValid):answerText(raw,raw.correct);
function adapt(raw){
 let idx=skillIndex(raw.code),right={text:expectedText(raw),correct:true,errors:[],why:'',visual:''};
 let options=[right,...(raw.wrong||[]).map(w=>({text:w.value,correct:false,errors:indices(w.codes||[]),why:w.reason||'',visual:''}))];
 let visual=E.graph({...raw,format:'display'},{response:[],done:true});
 return {id:raw.id,standard:STD,question:raw.question,s:raw.stimulus==='Line only'?stim.indexOf('Line only'):stimIndex(raw.stimulus),groups:[idx],format:E.formats[raw.format],options,explanation:raw.explanation,visual,slope:raw,choiceOrder:raw.format==='single'?E.shuffle([raw.correct,...raw.wrong.map(w=>w.value)]):raw.format==='multi'?E.shuffle(raw.options):[],partOrder:raw.parts?.map(p=>E.shuffle(p.options||raw.options))};
}
const baseBank=makeClusterBank;
makeClusterBank=function(std){
 if(std!==STD)return baseBank(std);
 const seed=Math.floor(Math.random()*1000000)+1;
 // The first eight families include one primary target for every misconception.
 return E.diagnosticTemplates.map(t=>adapt(E.makeDiagnostic(t,Math.floor(Math.random()*24),seed)));
};
const baseUpdate=updateSelection;
updateSelection=function(){
 const boxes=[...document.querySelectorAll('input[name=standard]')];
 if(boxes.filter(b=>b.checked).length>4){boxes.filter(b=>b.checked).slice(4).forEach(b=>b.checked=false)}
 baseUpdate();
 const full=chosenStds.length===4;boxes.forEach(b=>{b.disabled=full&&!b.checked});
};
const oldRender=renderQ;
const complete=(raw,v)=>v!=null&&(raw.format==='graph'?v.length===raw.graphCount:raw.parts?v.every(x=>x!=null):raw.format==='multi'?v.length>0:String(v).trim()!=='');
function write(v){
 const q=active.qs[idx];(active.slopeDraft??={})[idx]=v;
 if(complete(q.slope,v))active.answers[idx]=v;else delete active.answers[idx];
}
function slopeChoiceButton(v,j,chosen,multi){
 const checked=multi?chosen.includes(v):chosen===v;
 return '<button class="choice '+(checked?'selected':'')+'" data-slope-choice="'+j+'" aria-pressed="'+checked+'"><span class="letter">'+(multi?(checked?'✓':'□'):String.fromCharCode(65+j))+'</span><span>'+math(v)+'</span></button>';
}
renderQ=function(){
 const q=active.qs[idx];if(!q.slope)return oldRender();
 const raw=q.slope,v=active.slopeDraft?.[idx]??(raw.parts?raw.parts.map(()=>null):['graph','multi'].includes(raw.format)?[]:null),i=idx;
 const body=E.graph(raw,{response:v||[],done:false});
 let control='';
 if(raw.format==='single'||raw.format==='multi')control=q.choiceOrder.map((a,j)=>slopeChoiceButton(a,j,v,raw.format==='multi')).join('');
 else if(raw.parts)control=raw.parts.map((p,j)=>'<div><p><strong>'+math(p.label)+'</strong></p><details><summary class="choice">'+(v[j]==null?'Choose a response':math(v[j]))+'</summary>'+q.partOrder[j].map((o,k)=>'<button class="choice" data-slope-part="'+j+'" data-slope-opt="'+k+'">'+math(o)+'</button>').join('')+'</details></div>').join('');
 else if(raw.format==='entry')control='<label for="slopeEntry">Your answer</label><input id="slopeEntry" style="display:block;width:100%;padding:12px;border:1px solid #aebed0;border-radius:9px" type="text" autocomplete="off" placeholder="Integer or fraction, e.g. -2/3" value="'+esc(v??'')+'">';
 app.innerHTML='<div class="card"><div class="row between"><span class="badge">'+STD+' · '+q.format+'</span><span class="tag">Question '+(i+1)+' of '+active.qs.length+'</span></div><div class="progress"><b style="width:'+Object.keys(active.answers).length/active.qs.length*100+'%"></b></div><h2 style="margin-top:18px">'+math(q.question)+'</h2>'+body+control+'<details><summary>Scratch space</summary><canvas id="board" width="800" height="240" aria-label="Blank drawing space"></canvas><button onclick="clearScratch()">Clear drawing</button><textarea id="notes" placeholder="Optional scratch notes" oninput="active.notes[idx]=this.value">'+esc(active.notes[i]||'')+'</textarea></details><details><summary>Calculator</summary><input id="slopeCalc" style="width:100%;padding:12px" placeholder="(3-(-1))/(5-(-1))"><button id="slopeCalculate">Calculate</button> <output id="slopeCalcResult"></output></details><div class="row"><button onclick="go(-1)" '+(i===0?'disabled':'')+'>Previous</button><button onclick="flag()">'+(active.flags[i]?'Remove flag':'Flag for review')+'</button><button class="primary" onclick="go(1)">'+(i===active.qs.length-1?'Review answers':'Next / skip')+'</button></div></div><div class="card"><div class="row between"><h3>Question review</h3><span>'+Object.keys(active.answers).length+' of '+active.qs.length+' answered</span></div><div class="navgrid">'+active.qs.map((_,j)=>'<button class="'+(active.answers[j]!==undefined?'answered ':'')+(j===i?'current ':'')+(active.flags[j]?'flagged':'')+'" onclick="jump('+j+')">'+(j+1)+'</button>').join('')+'</div><button onclick="review()">Review &amp; submit</button></div>'+footer;
 initCanvas();
 app.querySelectorAll('[data-slope-choice]').forEach(b=>b.onclick=()=>{const val=q.choiceOrder[+b.dataset.slopeChoice];write(raw.format==='multi'?(v.includes(val)?v.filter(z=>z!==val):[...v,val]):val);renderQ()});
 app.querySelectorAll('[data-slope-part]').forEach(b=>b.onclick=()=>{const a=[...v];a[+b.dataset.slopePart]=q.partOrder[+b.dataset.slopePart][+b.dataset.slopeOpt];write(a);renderQ()});
 app.querySelectorAll('[data-point],[data-graph]').forEach(b=>{const toggle=()=>{const j=+(b.dataset.point??b.dataset.graph);write(v.includes(j)?v.filter(z=>z!==j):v.length<raw.graphCount?[...v,j]:v);renderQ()};b.onclick=toggle;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}});
 const entry=document.querySelector('#slopeEntry');if(entry)entry.oninput=()=>write(entry.value);
 document.querySelector('#slopeCalculate').onclick=()=>{try{document.querySelector('#slopeCalcResult').textContent=String(E.calculate(document.querySelector('#slopeCalc').value))}catch{document.querySelector('#slopeCalcResult').textContent='Enter a valid arithmetic expression.'}};
};
submit=function(){
 const res=active.qs.map((q,i)=>{
  const v=active.answers[i];
  if(!q.slope){const o=q.options[v];return {q,selected:o??null,correct:!!o?.correct}}
  if(v===undefined)return {q,selected:null,correct:false};
  const sc=E.score(q.slope,v),errors=indices(sc.signals||[]);
  // Specific distractor selections are clues, not conclusions. Preserve all selected component responses.
  const reasons=(q.slope.wrong||[]).filter(w=>Array.isArray(v)?v.includes(w.value):v===w.value).map(w=>w.reason);
  return {q,selected:{text:answerText(q.slope,v),correct:sc.correct,errors,why:sc.reason||reasons.join(' ')||(errors.length?'The response may indicate difficulty with '+errors.map(j=>catalog[STD][j].toLowerCase()).join(', ')+'.':'')},correct:!!sc.correct};
 });
 const r={time:Date.now(),total:res.length,score:res.filter(x=>x.correct).length,res};history.push(r);save();active=null;result(r);
};
const originalPractice=practiceSetup, originalSkill=openSkillPractice, originalHome=home;
function slopeLink(r){
 let priority=r?recordStds(r).includes(STD)?learnerEvidence(r,STD).filter(e=>e.linked>0||e.other>0).sort((a,b)=>b.linked-a.linked).map(e=>e.code):[]:[];
 return url+(priority.length?'?priority='+priority.join(','):'');
}
practiceSetup=function(personal){
 const assessment=reportAssessment||history.at(-1),hasSlope=!personal||!assessment||recordStds(assessment).includes(STD);
 if(personal&&assessment&&recordStds(assessment).every(s=>s===STD)){location.assign(slopeLink(assessment));return}
 originalPractice(personal);
 // 8.4A keeps its approved interactive practice controls instead of degrading them to multiple choice.
 app.querySelectorAll('input[name=concept][value^="8.4A."]').forEach(el=>el.closest('details')?.remove());
 if(hasSlope){const panel=document.createElement('section');panel.className='card';panel.innerHTML='<h3>8.4A · Slope and similar right triangles</h3><p>Practice with seven question types, graduated hints, vocabulary definitions and reassessment.</p><a class="slope-launch" href="'+esc(slopeLink(personal?assessment:null))+'">Open 8.4A practice</a>';app.prepend(panel)}
};
openSkillPractice=function(std,i){if(std===STD){location.assign(url+'?focus='+encodeURIComponent(codeFor(STD,i)));return}return originalSkill(std,i)};
home=function(){originalHome();const panel=document.createElement('section');panel.className='card';panel.innerHTML='<h3>8.4A · Slope and similar right triangles</h3><p>Practice the eight misconception skills with interactive questions.</p><a class="slope-launch" href="'+url+'">Open 8.4A question bank</a>';app.insertBefore(panel,app.querySelector('footer'))};
const initial=new URLSearchParams(location.search);
if(initial.get('standard')===STD){chosenStds=[STD];setup()}else if(initial.get('results')==='1'&&history.length)result(history.at(-1));else home();
})();
