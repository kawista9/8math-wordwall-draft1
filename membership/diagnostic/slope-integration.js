/* 8.4A approved bank: shared standard selection, independent evidence, and full-format practice. */
(function(){
'use strict';
const definitions={'8.10D':{engine:window.Measurement810,title:'Effects of dilations on area and perimeter',url:'dilation-measurements/index.html'},'8.3A':{engine:window.Similar83,title:'Similar figures and proportions',url:'similar-figures/index.html'},'8.3B':{engine:window.Dilation83,title:'Dilations on a coordinate plane',url:'dilations/index.html'},'8.3C':{engine:window.AlgebraicDilation83,title:'Algebraic representations of dilations',url:'algebraic-dilations/index.html'},'8.4A':{engine:window.Slope84,title:'Slope and similar right triangles',url:'slope/index.html'},'8.4B':{engine:window.Proportion84,title:'Proportional relationships and slope',url:'proportional/index.html'},'8.4C':{engine:window.Linear84,title:'Slope, rate of change and y-intercept',url:'linear/index.html'},'8.5A':{engine:window.Model85,title:'Proportional relationships',url:'proportional-model/index.html'},'8.5B':{engine:window.NonProp85,title:'Non-proportional relationships',url:'nonproportional-model/index.html'},'8.5C':{engine:window.Scatter85C,title:'Linear and nonlinear relationships',url:'scatterplots/c/index.html'},'8.5D':{engine:window.Scatter85D,title:'Scatterplots and predictions',url:'scatterplots/d/index.html'},'8.5E':{engine:window.Direct85,title:'Direct variation',url:'direct-variation/index.html'},'8.5F':{engine:window.Recognize85,title:'Proportional and nonproportional recognition',url:'proportional-recognition/index.html'},'8.5G':{engine:window.Function85,title:'Identifying functions',url:'functions/index.html'},'8.5H':{engine:window.Context85,title:'Proportional reasoning in context',url:'proportional-context/index.html'},'8.5I':{engine:window.Equation85,title:'Writing linear equations',url:'linear-equations/index.html'},'8.8A':{engine:window.Write88,title:'Writing equations and inequalities',url:'equations-inequalities/a/index.html'},'8.8B':{engine:window.Read88,title:'Situations from equations and inequalities',url:'equations-inequalities/b/index.html'},'8.8C':{engine:window.Solve88,title:'Modeling and solving equations',url:'solving-equations/index.html'},'8.8D':{engine:window.Angles88,title:'Angles and triangle similarity',url:'angle-relationships/index.html'},'8.9A':{engine:window.Systems89,title:'Systems of linear equations',url:'systems-of-equations/index.html'},'8.10A':{engine:window.TransformProperties810,title:'Properties of transformations',url:'transformation-properties/index.html'},'8.10B':{engine:window.Congruence810,title:'Transformations and congruence',url:'transformation-congruence/index.html'},'8.10C':{engine:window.AlgebraicTransform810,title:'Algebraic transformations',url:'algebraic-transformations/index.html'}};
const isScatter=s=>s==='8.5C'||s==='8.5D';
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
const propActions=[
 'Identify the input and output quantities and read the axis labels, then match them to the situation.',
 'Divide the output by the input and explain the amount for one unit in the real-world context.',
 'Organize equivalent coordinate pairs in a table, then match the table to the graph.',
 'Read the numerical intervals on each axis and select a precise grid intersection.',
 'Start at the origin and explain what zero input means for the output in context.',
 'Find a precise non-origin point and compare its y/x ratio with the unit rate from the situation.'
];
for(const [std,d] of Object.entries(definitions)){
 const E=d.engine,acts=std==='8.4A'?actions:std==='8.4B'?propActions:E.groups.map(g=>g[2]);
 stds.push([std,d.title]);catalog[std]=E.groups.map(g=>g[1]);
 topics[std]=E.groups.map((g,i)=>({skill:g[1].toLowerCase(),action:acts[i],teacher:acts[i]+' Ask the learner to explain how they know.'}));
 reportShort[std]=E.groups.map(g=>g[1]);
}
const oldLatex=window.renderLatexText;
window.renderLatexText=(text,prose)=>typeof text==='string'&&text.startsWith('@relation:')?window.Function85.rich(text):typeof text==='string'&&text.startsWith('@scatter:')?window.Scatter85C.rich(text):typeof text==='string'&&(/^@(graph|table):/.test(text))?(text.startsWith('@graph:')&&JSON.parse(text.slice(7)).vertical!==undefined?window.Recognize85.rich(text):window.Proportion84.rich(text)):String(text??'').split(/(\\\([\s\S]*?\\\))/g).map(x=>x.startsWith('\\(')?'<span class="tex-expression">'+katex.renderToString(x.slice(2,-2),{throwOnError:false,trust:false})+'</span>':oldLatex(x,prose)).join('');
const skillIndex=(E,code)=>E.groups.findIndex(g=>g[0]===code);
const indices=(E,codes)=>[...new Set(codes.map(c=>skillIndex(E,c)).filter(i=>i>=0))];
const stimIndex=s=>s==='Complete visual'?2:s==='Partial visual'||s==='Line only'?1:s==='Numerical / symbolic'?3:0;
if(!stim.includes('Line only'))stim.push('Line only');
if(!stim.includes('Geometric diagram'))stim.push('Geometric diagram');
for(const E of [window.Similar83,window.Dilation83,window.AlgebraicDilation83,window.TransformProperties810,window.Congruence810,window.AlgebraicTransform810,window.Measurement810,window.Proportion84,window.Linear84,window.Model85,window.NonProp85,window.Scatter85C,window.Scatter85D,window.Direct85,window.Recognize85,window.Function85,window.Context85,window.Equation85,window.Write88,window.Read88,window.Solve88,window.Angles88,window.Systems89])for(const t of E.diagnosticTemplates){if(!stim.includes(t.stimulus))stim.push(t.stimulus)}
const displayAnswer=v=>typeof v==='string'&&v.startsWith('@relation:')?(()=>{const d=JSON.parse(v.slice(10));return d.shape?d.kind+': '+d.shape.replace(/:/g,' '):d.kind+': '+d.rows.map(r=>'('+r.join(', ')+')').join('; ')})():typeof v==='string'&&v.startsWith('@graph:')?(()=>{const g=JSON.parse(v.slice(7));return g.vertical!==undefined?'Vertical line at x = '+g.vertical:g.title+' graph, slope '+Number(g.m.toFixed(4))+' and initial value '+g.b})():typeof v==='string'&&v.startsWith('@table:')?(()=>{const t=JSON.parse(v.slice(7));return 'Table: '+t.rows.map(r=>'('+r.join(', ')+')').join('; ')})():v;
const answerText=(E,raw,v)=>{
 if(v==null)return 'Unanswered';
 if(raw.entryRule)return '(x,y) → ('+v[0]+'x, '+v[1]+'y)';
 if(raw.plot)return '('+v+')';
 if(raw.graphChoices&&raw.graphChoices[v]){const g=raw.graphChoices[v];return 'Image: '+g.img.map((p,i)=>g.letters[i]+"′ ("+p.join(', ')+')').join('; ')}
 if(raw.builder)return Array.isArray(v)?v.map(z=>'('+z+')').join('; '):String(v);
 if(raw.format==='graph')return Array.isArray(v)?v.map(i=>E.pointNames[i+(raw.visual.kind==='missing-select'?1:0)]+' '+E.pt(raw.graphOptions[i])).join('; '):String(v);
 if(raw.parts)return raw.parts.map((p,i)=>(String(p.label).startsWith('@scatter:')?'Scatterplot '+(i+1):displayAnswer(p.label))+': '+displayAnswer(v[i]??'Unanswered')).join('; ');
 return Array.isArray(v)?v.map(displayAnswer).join('; '):String(displayAnswer(v));
};
const expectedText=(E,raw)=>raw.builder?raw.correct.join('; '):raw.format==='graph'?answerText(E,raw,raw.graphValid):answerText(E,raw,raw.correct);
function adapt(raw,STD){
 
 const E=definitions[STD].engine;let idx=skillIndex(E,raw.code),right={text:expectedText(E,raw),correct:true,errors:[],why:'',visual:''};
 let options=[right,...(raw.wrong||[]).map(w=>({text:w.value,correct:false,errors:indices(E,w.codes||[]),why:w.reason||'',visual:''}))];
 let visual=E.graph({...raw,format:'display'},{response:raw.builder?['0,'+(raw.graphIntercept??0),raw.graphSlope[1]+','+(raw.graphSlope[0]+(raw.graphIntercept??0))]:[],done:true});
 return {id:raw.id,standard:STD,question:raw.question,s:STD!=='8.4A'?stim.indexOf(raw.stimulus):raw.stimulus==='Line only'?stim.indexOf('Line only'):stimIndex(raw.stimulus),groups:[idx],tags:raw.tags||[raw.stimulus],format:raw.numericSlots?"Equation editor":E.formats[raw.format],options,explanation:raw.explanation,visual,slope:raw,choiceOrder:raw.format==='single'?E.shuffle([raw.correct,...raw.wrong.map(w=>w.value)]):raw.format==='multi'?E.shuffle(raw.options):[],partOrder:raw.parts?.map(p=>E.shuffle(p.options||raw.options))};
}
const baseBank=makeClusterBank;
makeClusterBank=function(std){
 if(!definitions[std])return baseBank(std);const E=definitions[std].engine;
 const seed=Math.floor(Math.random()*1000000)+1;
 // The first eight families include one primary target for every misconception.
 const templates=["8.10D","8.10C","8.10B","8.10A","8.3C","8.3B","8.3A","8.5A","8.5B","8.5C","8.5D","8.5E","8.5F","8.5G","8.5H","8.5I","8.8A","8.8B","8.8C","8.8D","8.9A"].includes(std)?[...E.groups.map(g=>E.diagnosticTemplates.find(t=>t.code===g[0])),...E.diagnosticTemplates.filter(t=>E.groups.every(g=>E.diagnosticTemplates.find(x=>x.code===g[0])!==t))]:E.diagnosticTemplates;
 const ordered=["8.10D","8.10C","8.10B","8.10A","8.3C","8.3B","8.3A","8.8C","8.8D","8.9A"].includes(std)?[...E.shuffle(templates.slice(0,E.groups.length)),...E.shuffle(templates.slice(E.groups.length))]:templates;
 return ordered.map(t=>adapt(E.makeDiagnostic(t,Math.floor(Math.random()*24),seed),std));
};
const baseUpdate=updateSelection;
updateSelection=function(){
 const boxes=[...document.querySelectorAll('input[name=standard]')];
 if(boxes.filter(b=>b.checked).length>4){boxes.filter(b=>b.checked).slice(4).forEach(b=>b.checked=false)}
 baseUpdate();
 const full=chosenStds.length===4;boxes.forEach(b=>{b.disabled=full&&!b.checked});
};
const oldRender=renderQ;
const complete=(raw,v)=>v!=null&&(raw.entryRule?Array.isArray(v)&&v.length===2&&v.every(x=>String(x??'').trim()!==''):raw.format==='graph'?v.length===raw.graphCount:raw.parts?v.every(x=>x!=null&&String(x).trim()!==''):raw.format==='multi'?v.length>0:String(v).trim()!=='');
function write(v){
 const q=active.qs[idx];(active.slopeDraft??={})[idx]=v;
 if(complete(q.slope,v))active.answers[idx]=v;else delete active.answers[idx];
}
function slopeChoiceButton(v,j,chosen,multi,renderer=math){
 const checked=multi?chosen.includes(v):chosen===v;
 return '<button class="choice '+(checked?'selected':'')+'" data-slope-choice="'+j+'" aria-pressed="'+checked+'"><span class="letter">'+(multi?(checked?'✓':'□'):String.fromCharCode(65+j))+'</span><span>'+renderer(v)+'</span></button>';
}
renderQ=function(){
 const q=active.qs[idx];if(!q.slope)return oldRender();
 const STD=q.standard,E=definitions[STD].engine,raw=q.slope,v=active.slopeDraft?.[idx]??(raw.entryRule?['','']:raw.parts?raw.parts.map(()=>null):['graph','multi'].includes(raw.format)?[]:null),i=idx;
 const plotState=isScatter(STD)?((active.scatterInk??={})[i]??={done:false}):null;
 const body=E.graph(raw,plotState||{response:raw.plot?v:(v||[]),done:false}),renderValue=STD==='8.10D'||STD==='8.10C'||STD==='8.10B'||STD==='8.10A'||STD==='8.3C'||STD==='8.3B'||STD==='8.3A'||STD==='8.5B'||STD==='8.5E'||STD==='8.5F'||STD==='8.5G'||STD==='8.5H'||STD==='8.5I'||STD==='8.8A'||STD==='8.8B'||STD==='8.8C'||STD==='8.8D'||STD==='8.9A'||isScatter(STD)?E.rich:math;
 let control='';
 if(raw.format==='single'||raw.format==='multi')control=q.choiceOrder.map((a,j)=>slopeChoiceButton(a,j,v,raw.format==='multi',raw.graphChoices?x=>E.choiceDiagram(raw.graphChoices[x]):renderValue)).join('');
 else if(raw.predictionTable){const choices=j=>'<div class="prediction-choices">'+q.partOrder[j].map((o,k)=>'<button class="choice" draggable="true" data-slope-part="'+j+'" data-slope-opt="'+k+'">'+renderValue(o)+'</button>').join('')+'</div>';control='<p class="muted">Drag an estimate into its blank or tap an answer.</p><div class="dataTable"><table><thead><tr><th>'+esc(raw.tableLabels[0])+'</th><th>'+esc(raw.tableLabels[1])+'</th></tr></thead><tbody><tr><td data-pred-drop="0"><b>'+esc(v[0]??'Choose estimate')+'</b>'+choices(0)+'</td><td>'+esc(raw.givenY)+'</td></tr><tr><td>'+esc(raw.givenX)+'</td><td data-pred-drop="1"><b>'+esc(v[1]??'Choose estimate')+'</b>'+choices(1)+'</td></tr></tbody></table></div>';}
 else if(raw.tableBuild)control='<div class="dataTable"><table><thead><tr><th>'+esc(raw.tableLabels[0])+'</th><th>'+esc(raw.tableLabels[1])+'</th></tr></thead><tbody>'+raw.parts.map((p,j)=>'<tr><td>'+esc(String(raw.tableBuild[j]))+'</td><td><details><summary class="choice">'+(v[j]==null?'Choose output':renderValue(v[j]))+'</summary>'+q.partOrder[j].map((o,k)=>'<button class="choice" data-slope-part="'+j+'" data-slope-opt="'+k+'">'+renderValue(o)+'</button>').join('')+'</details></td></tr>').join('')+'</tbody></table></div>';
 else if(raw.matchGrid){const cols=STD==='8.10C'?['Translation','Reflection','Rotation']:STD==='8.10B'?['Preserves congruence','Does not preserve congruence']:['Proportional','Non-proportional'];control='<div class="matchGrid '+(STD==='8.10C'?'ruleMatch':'')+'"><table><thead><tr><th>'+(STD==='8.10C'?'Property':STD==='8.10B'?'Transformation':'Situation')+'</th>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+raw.parts.map((p,j)=>'<tr><td>'+(STD==='8.10C'?E.matchProperty(p.label):renderValue(p.label))+'</td>'+cols.map(c=>'<td><button class="choice gridSelect '+(v[j]===c?'selected':'')+'" data-slope-part="'+j+'" data-slope-opt="'+q.partOrder[j].indexOf(c)+'" aria-label="'+esc(c)+'" aria-pressed="'+(v[j]===c)+'">'+(v[j]===c?'✓':'○')+'</button></td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
 else if(raw.comparisonSlots){const slot=j=>{let p=raw.parts[j];if(raw.numericSlots&&j!==2)return '<input type="text" inputmode="decimal" autocomplete="off" data-compare-num="'+j+'" aria-label="'+esc(p.label)+'" value="'+esc(v[j]??'')+'" placeholder="Value">';return '<details class="equationSlot"><summary class="choice" aria-label="'+esc(p.label)+'">'+(v[j]==null?'Choose':renderValue(v[j]))+'</summary>'+q.partOrder[j].map((o,k)=>'<button class="choice" data-slope-part="'+j+'" data-slope-opt="'+k+'">'+renderValue(o)+'</button>').join('')+'</details>'};control='<div class="compareBuild"><div class="compareSide"><b>'+esc(raw.left)+'</b><div class="compareTerm">'+slot(0)+math('\\(x+\\)')+slot(1)+'</div></div><div class="compareSymbol">'+slot(2)+'</div><div class="compareSide"><b>'+esc(raw.right)+'</b><div class="compareTerm">'+slot(3)+math('\\(x+\\)')+slot(4)+'</div></div></div>';}
 else if(raw.equationSlots){const slot=(p,j)=>'<details class="equationSlot"><summary class="choice" aria-label="'+esc(p.label)+'">'+(v[j]==null?'Choose':renderValue(v[j]))+'</summary>'+q.partOrder[j].map((o,k)=>'<button class="choice" data-slope-part="'+j+'" data-slope-opt="'+k+'">'+renderValue(o)+'</button>').join('')+'</details>';control='<div class="row equationSlots">'+math('\\(y=\\)')+slot(raw.parts[0],0)+math('\\(x+(\\)')+slot(raw.parts[1],1)+math('\\()\\)')+'</div>';}
 else if(raw.parts)control=raw.parts.map((p,j)=>'<div><p><strong>'+math(p.label)+'</strong></p><details><summary class="choice">'+(v[j]==null?'Choose a response':math(v[j]))+'</summary>'+q.partOrder[j].map((o,k)=>'<button class="choice" data-slope-part="'+j+'" data-slope-opt="'+k+'">'+math(o)+'</button>').join('')+'</details></div>').join('');
 else if(raw.entryRule)control='<p>Enter each coefficient as a fraction or exact decimal.</p><div class="row eq83c">'+math('\\((x,y)\\rightarrow(\\)')+'<input data-rule-coeff="0" aria-label="x coefficient" autocomplete="off" placeholder="Coefficient" value="'+esc(v[0]??'')+'"> x, <input data-rule-coeff="1" aria-label="y coefficient" autocomplete="off" placeholder="Coefficient" value="'+esc(v[1]??'')+'"> y )</div>';
 else if(raw.format==='entry')control='<label for="slopeEntry">Your answer</label><input id="slopeEntry" style="display:block;width:100%;padding:12px;border:1px solid #aebed0;border-radius:9px" type="text" autocomplete="off" placeholder="Integer or fraction, e.g. -2/3" value="'+esc(v??'')+'">';
 app.innerHTML='<div class="card"><div class="row between"><span class="badge">'+STD+' · '+q.format+'</span><span class="tag">Question '+(i+1)+' of '+active.qs.length+'</span></div><div class="progress"><b style="width:'+Object.keys(active.answers).length/active.qs.length*100+'%"></b></div>'+(['8.10C','8.10D'].includes(STD)?QuestionWhiteboard.html()+QuestionWhiteboard.open()+'<div data-annotation-anchor="prompt"><h2 style="margin-top:18px">'+math(q.question)+'</h2></div><div data-annotation-anchor="stimulus">'+body+'</div>'+(!E.hasQuestionPlane(raw)?E.blankCoordinatePlane():'')+'<div data-annotation-anchor="answers">'+control+'</div>'+QuestionWhiteboard.close():'<h2 style="margin-top:18px">'+math(q.question)+'</h2>'+body+ScratchWhiteboard.html()+control)+(['8.10D','8.10C','8.10B','8.10A','8.3C','8.3B','8.3A','8.4C','8.5A','8.5B','8.5C','8.5D','8.5E','8.5F','8.5G','8.5H','8.5I','8.8A','8.8B','8.8C','8.8D','8.9A'].includes(STD)?'':'<details><summary>Calculator</summary><input id="slopeCalc" style="width:100%;padding:12px" placeholder="(3-(-1))/(5-(-1))"><button id="slopeCalculate">Calculate</button> <output id="slopeCalcResult"></output></details>')+'<div class="row"><button onclick="go(-1)" '+(i===0?'disabled':'')+'>Previous</button><button onclick="flag()">'+(active.flags[i]?'Remove flag':'Flag for review')+'</button><button class="primary" onclick="go(1)">'+(i===active.qs.length-1?'Review answers':'Next / skip')+'</button></div></div><div class="card"><div class="row between"><h3>Question review</h3><span>'+Object.keys(active.answers).length+' of '+active.qs.length+' answered</span></div><div class="navgrid">'+active.qs.map((_,j)=>'<button class="'+(active.answers[j]!==undefined?'answered ':'')+(j===i?'current ':'')+(active.flags[j]?'flagged':'')+'" onclick="jump('+j+')">'+(j+1)+'</button>').join('')+'</div><button onclick="review()">Review &amp; submit</button></div>'+footer;
 if(['8.10C','8.10D'].includes(STD)){active.questionInk??={};QuestionWhiteboard.mount(app,active.questionInk[i]??={})}else initCanvas();
 if(plotState)E.mountInk(plotState,app);
 if(raw.predictionTable){app.querySelectorAll('[data-slope-part]').forEach(b=>b.ondragstart=e=>e.dataTransfer.setData('text/plain',q.partOrder[+b.dataset.slopePart][+b.dataset.slopeOpt]));app.querySelectorAll('[data-pred-drop]').forEach(b=>{b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();let j=+b.dataset.predDrop,o=e.dataTransfer.getData('text/plain');if(!raw.parts[j].options.includes(o))return;let a=[...v];a[j]=o;write(a);renderQ()}})}
 app.querySelectorAll('[data-slope-choice]').forEach(b=>b.onclick=()=>{const val=q.choiceOrder[+b.dataset.slopeChoice];write(raw.format==='multi'?(v.includes(val)?v.filter(z=>z!==val):[...v,val]):val);renderQ()});
 app.querySelectorAll('[data-compare-num]').forEach(b=>b.oninput=()=>{const a=[...(active.slopeDraft?.[idx]??v)];a[+b.dataset.compareNum]=b.value;write(a)});
 app.querySelectorAll('[data-slope-part]').forEach(b=>b.onclick=()=>{const a=[...(active.slopeDraft?.[idx]??v)];a[+b.dataset.slopePart]=q.partOrder[+b.dataset.slopePart][+b.dataset.slopeOpt];write(a);renderQ()});
 app.querySelectorAll('[data-point],[data-graph]').forEach(b=>{const toggle=()=>{const j=+(b.dataset.point??b.dataset.graph);write(v.includes(j)?v.filter(z=>z!==j):v.length<raw.graphCount?[...v,j]:v);renderQ()};b.onclick=toggle;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}});
 if(raw.builder){
  const grid=document.querySelector('#plotGrid'),g=raw.visual.g;
  const toggle=(x,y)=>{const val=Number(x.toFixed(8))+','+Number(y.toFixed(8));write(v.includes(val)?v.filter(z=>z!==val):v.length<2?[...v,val]:v);renderQ()};
  grid.onclick=e=>{let box=grid.createSVGPoint();box.x=e.clientX;box.y=e.clientY;let rel=box.matrixTransform(grid.getScreenCTM().inverse());if(rel.x<43||rel.x>313||rel.y<22||rel.y>286)return;let x=Math.round((g.xmin+(rel.x-48)/260*(g.xmax-g.xmin))/g.sx)*g.sx,y=Math.round((g.ymax-(rel.y-27)/254*(g.ymax-g.ymin))/g.sy)*g.sy;if(x>=g.xmin&&x<=g.xmax&&y>=g.ymin&&y<=g.ymax)toggle(x,y)};
  document.querySelector('#clearPlot').onclick=()=>{write([]);renderQ()};
  document.querySelector('#addPlot').onclick=()=>toggle(+document.querySelector('#plotX').value,+document.querySelector('#plotY').value);
 }
 app.querySelectorAll('[data-rule-coeff]').forEach(b=>b.oninput=()=>{const a=[...(active.slopeDraft?.[idx]??v)];a[+b.dataset.ruleCoeff]=b.value;write(a)});
 if(raw.plot){
  const grid=document.querySelector('#plotGrid'),x0=+grid.dataset.x0,y0=+grid.dataset.y0,span=+grid.dataset.span;
  const place=(x,y)=>{if(!Number.isInteger(x)||!Number.isInteger(y)||x<x0||x>x0+span||y<y0||y>y0+span)return;write(x+','+y);renderQ()};
  grid.onclick=e=>{let pt=grid.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;let rel=pt.matrixTransform(grid.getScreenCTM().inverse());if(STD==='8.10C'){if(rel.x<33||rel.x>327||rel.y<33||rel.y>327)return;place(Math.round(x0+(rel.x-34)/292*span),Math.round(y0+(326-rel.y)/292*span))}else{if(rel.x<43||rel.x>345||rel.y<29||rel.y>331)return;place(Math.round(x0+(rel.x-46)/296*span),Math.round(y0+(328-rel.y)/296*span))}};
  document.querySelector('#clearPoint').onclick=()=>{write(null);renderQ()};
  document.querySelector('#setPoint').onclick=()=>{let px=document.querySelector('#px'),py=document.querySelector('#py');if(px.value!==''&&py.value!=='')place(+px.value,+py.value)};
 }
 const entry=document.querySelector('#slopeEntry');if(entry)entry.oninput=()=>write(entry.value);
 if(!['8.10D','8.10C','8.10B','8.10A','8.3C','8.3B','8.3A','8.4C','8.5A','8.5B','8.5C','8.5D','8.5E','8.5F','8.5G','8.5H','8.5I','8.8A','8.8B','8.8C','8.8D','8.9A'].includes(STD))document.querySelector('#slopeCalculate').onclick=()=>{try{document.querySelector('#slopeCalcResult').textContent=String(E.calculate(document.querySelector('#slopeCalc').value))}catch{document.querySelector('#slopeCalcResult').textContent='Enter a valid arithmetic expression.'}};
};
submit=function(){
 const res=active.qs.map((q,i)=>{
  const v=active.answers[i];
  if(!q.slope){const o=q.options[v];return {q,selected:o??null,correct:!!o?.correct}}
  if(v===undefined)return {q,selected:null,correct:false};
  const STD=q.standard,E=definitions[STD].engine,sc=E.score(q.slope,v),errors=indices(E,sc.signals||[]);
  // Specific distractor selections are clues, not conclusions. Preserve all selected component responses.
  const reasons=(q.slope.wrong||[]).filter(w=>Array.isArray(v)?v.includes(w.value):v===w.value).map(w=>w.reason);
  return {q,selected:{text:answerText(E,q.slope,v),correct:sc.correct,errors,why:sc.reason||reasons.join(' ')||(sc.partial&&!sc.correct?'Some correct selections were made; verify the remaining representations.':'')||(errors.length?'The response may indicate difficulty with '+errors.map(j=>catalog[STD][j].toLowerCase()).join(', ')+'.':'')},correct:!!sc.correct};
 });
 const r={time:Date.now(),total:res.length,score:res.filter(x=>x.correct).length,res};history.push(r);save();active=null;result(r);
};
const originalPractice=practiceSetup, originalSkill=openSkillPractice, originalHome=home;
function slopeLink(std,r){
 let priority=r&&recordStds(r).includes(std)?learnerEvidence(r,std).filter(e=>e.linked>0||e.other>0).sort((a,b)=>b.linked-a.linked).map(e=>e.code):[];
 return definitions[std].url+(priority.length?'?priority='+priority.join(','):'');
}
practiceSetup=function(personal){
 const assessment=reportAssessment||history.at(-1);
 if(personal&&assessment&&recordStds(assessment).length===1&&definitions[recordStds(assessment)[0]]){location.assign(slopeLink(recordStds(assessment)[0],assessment));return}
 originalPractice(personal);
 for(const [std,d] of Object.entries(definitions)){
  app.querySelectorAll('input[name=concept][value^="'+std+'."]').forEach(el=>el.closest('details')?.remove());
  if(!personal||!assessment||recordStds(assessment).includes(std)){const panel=document.createElement('section');panel.className='card';panel.innerHTML='<h3>'+std+' · '+d.title+'</h3><p>Practice with multiple question types, graduated hints, vocabulary definitions and reassessment.</p><a class="slope-launch" href="'+esc(slopeLink(std,personal?assessment:null))+'">Open '+std+' practice</a>';app.prepend(panel)}
 }
};
openSkillPractice=function(std,i){if(definitions[std]){location.assign(definitions[std].url+'?focus='+encodeURIComponent(codeFor(std,i)));return}return originalSkill(std,i)};
home=function(){originalHome();for(const [std,d] of Object.entries(definitions)){const panel=document.createElement('section');panel.className='card';panel.innerHTML='<h3>'+std+' · '+d.title+'</h3><p>Practice the '+d.engine.groups.length+' misconception skills with interactive questions.</p><a class="slope-launch" href="'+d.url+'">Open '+std+' question bank</a>';app.insertBefore(panel,app.querySelector('footer'))}};
const initial=new URLSearchParams(location.search);
if(definitions[initial.get('standard')]){chosenStds=[initial.get('standard')];setup()}else if(initial.get('results')==='1'&&history.length)result(history.at(-1));else home();
})();
