// Learner reports are computed directly from the saved, independent response record.
// No new assessments, fabricated scores, or writes to diagnostic history occur here.
const reportShort={
 '8.2A':['Number group relationships','Diagrams with missing subsets','Decimal vocabulary and notation','Perfect and non-perfect square roots','Classification by actual value','All, some and not all'],
 '8.2B':['Rounding and place value','Perfect-square benchmarks','Estimating square roots','Square area and side length','Choosing the operation','Multistep measurement','Reading a number line','Matching a point to a square root','Squared equations','Using π before rounding','Inverse operations','Diagram to equation'],
 '8.2C':['Purpose and magnitude','Coefficient','Base of 10','Decimal-place movements','Exponent sign','Meaning of negative exponents','Converting both directions'],
 '8.2D':['Equivalent forms','Square-root magnitude','Negative numbers','Context and direction','Ordering words and inequalities','Close decimal place values','Mixed real-number ordering']
};
const reportTitle=std=>stds.find(x=>x[0]===std)?.[1]||std;
const reportPcnt=(n,d)=>d?Math.round(n/d*100):null;
function learnerEvidence(r,std){
 const res=sliceRecord(r,std).res;
 return catalog[std].map((_,i)=>{
  const related=res.filter(x=>x.q.groups?.includes(i)||x.q.options?.some(o=>o.errors?.includes(i))||x.selected?.errors?.includes(i));
  const answered=related.filter(x=>x.selected),correct=answered.filter(x=>x.correct).length,signals=answered.filter(x=>!x.correct&&x.selected.errors?.includes(i)),other=answered.length-correct-signals.length;
  return {std,i,code:codeFor(std,i),name:reportShort[std][i],topic:topics[std][i],total:related.length,attempted:answered.length,correct,linked:signals.length,other,unanswered:related.length-answered.length,signals};
 });
}
function learnerStatus(e){
 if(e.linked>=2)return ['repeat','Repeated clue'];
 if(e.linked===1)return ['signal','Possible gap'];
 if(e.attempted<2)return ['limited','Limited evidence'];
 if(e.other)return ['review','Keep checking'];
 return ['good','Showing understanding'];
}
function learnerDataSentence(e){
 if(!e.total)return 'This diagnostic did not include a related question. We need more evidence before drawing a conclusion.';
 if(!e.attempted)return 'You did not answer any of the '+e.total+' related question'+(e.total===1?'':'s')+'. The result is unknown, not a zero for understanding.';
 let message='You answered '+e.attempted+' of '+e.total+' related question'+(e.total===1?'':'s')+' and got '+e.correct+' correct.';
 if(e.linked) message+=' '+e.linked+' incorrect '+(e.linked===1?'choice gives a clue':'choices give clues')+' that you may need help with '+e.topic.skill+'. '+(e.linked>1?'This pattern is worth checking in more practice.':'One clue is not enough to confirm a gap.');
 else if(e.other)message+=' Some answers need review, but none specifically identified this misconception.';
 else if(e.attempted<2)message+=' That is a good start, but one question is not enough to establish consistent understanding.';
 else message+=' These answers show understanding on the questions you saw. Keep checking the skill in new situations.';
 if(e.unanswered)message+=' '+e.unanswered+' related '+(e.unanswered===1?'question was':'questions were')+' left unanswered.';
 return message;
}
function learnerNext(e){
 if(e.linked||e.other||e.attempted<2)return e.topic.action;
 return 'Keep this skill fresh with a few mixed review questions. '+e.topic.action;
}
function learnerBars(parts,total,label){
 return '<div class="learner-bar" role="img" aria-label="'+esc(label)+'">'+(total?parts.filter(p=>p[0]>0).map(([n,kind])=>'<span class="lb-'+kind+'" style="width:'+100*n/total+'%"></span>').join(''):'<span class="lb-empty"></span>')+'</div>';
}
function learnerLegend(full=true){return '<div class="learner-legend"><span><i class="lb-correct"></i>Correct</span>'+(full?'<span><i class="lb-signal"></i>Gap clue</span><span><i class="lb-other"></i>Other incorrect</span>':'<span><i class="lb-other"></i>Incorrect</span>')+'<span><i class="lb-skip"></i>Unanswered</span></div>'}
function learnerScoreChart(r){
 return '<div class="learner-score-list">'+recordStds(r).map(std=>{const part=sliceRecord(r,std),answered=part.res.filter(x=>x.selected).length;return '<div class="learner-score-row"><div class="row between"><strong>'+std+' · '+esc(reportTitle(std))+'</strong><span class="score-label">'+part.score+' / '+part.total+' correct</span></div>'+learnerBars([[part.score,'correct'],[answered-part.score,'other'],[part.total-answered,'skip']],part.total,part.score+' correct, '+(answered-part.score)+' incorrect, '+(part.total-answered)+' unanswered')+'<div class="muted score-caption">'+answered+' of '+part.total+' answered</div></div>'}).join('')+'</div>'+learnerLegend(false);
}
function learnerRank(rows){return rows.filter(e=>e.linked>0).sort((a,b)=>b.linked-a.linked||b.linked/Math.max(1,b.attempted)-a.linked/Math.max(1,a.attempted)||a.std.localeCompare(b.std)||a.i-b.i)}
function learnerFocusCard(r,rows){
 const priority=learnerRank(rows).slice(0,3),unconfirmed=rows.filter(e=>e.other>0&&!e.linked).sort((a,b)=>b.other-a.other),limited=rows.filter(e=>e.attempted<2&&!e.linked);
 const chosen=priority.length?priority:unconfirmed.length?unconfirmed.slice(0,2):limited.slice(0,2);
 let heading=priority.length?'Start with these learning gaps':unconfirmed.length?'Review these ideas next':limited.length?'Gather a little more evidence':'Keep your understanding growing';
 let intro=priority.length?'These are the strongest clues from your answers. Start here, then use mixed practice to keep other skills fresh.':unconfirmed.length?'Some related answers were incorrect, but they do not tell us the exact misconception. Review these ideas and explain your thinking.':limited.length?'You have too little independent evidence on some skills. Try a few questions before deciding whether you understand them.':'No specific misconception appeared in your submitted answers. Keep practicing with a variety of questions.';
 return '<section class="card learner-focus"><div class="learner-section-heading"><h3>'+heading+'</h3><p>'+intro+'</p></div>'+chosen.map(e=>{let [status,name]=learnerStatus(e);return '<div class="learner-next-item"><div class="row between"><strong>'+e.code+' · '+esc(e.name)+'</strong><span class="learner-pill lp-'+status+'">'+(e.linked?e.linked+' gap '+(e.linked===1?'clue':'clues'):name)+'</span></div><p>'+esc(learnerDataSentence(e))+'</p><p class="learner-action"><strong>Try this:</strong> '+math(learnerNext(e))+'</p><button class="learner-small-button" onclick="openSkillPractice(\''+e.std+'\','+e.i+')">Practice this skill</button></div>'}).join('')+'<div class="row learner-focus-actions"><button class="primary" onclick="openSuggestedPractice()">Practice my learning gaps</button><button onclick="showHistory()">Assessment history</button></div></section>';
}
function learnerSkillRows(r,std){
 return learnerEvidence(r,std).map(e=>{
 const [status,badge]=learnerStatus(e),example=e.signals[0],line=e.total?e.correct+' / '+e.total+' correct · '+e.linked+' '+(e.linked===1?'gap clue':'gap clues')+(e.unanswered?' · '+e.unanswered+' unanswered':''):'Not assessed on this form';
 return '<article class="learner-skill"><div class="learner-skill-top"><div><span class="learner-code">'+e.code+'</span><h4>'+esc(e.name)+'</h4></div><span class="learner-pill lp-'+status+'">'+badge+'</span></div>'+
 learnerBars([[e.correct,'correct'],[e.linked,'signal'],[e.other,'other'],[e.unanswered,'skip']],e.total,line)+'<div class="learner-counts">'+esc(line)+(e.other?' · '+e.other+' other incorrect':'')+'</div>'+
 '<details class="learner-skill-detail"><summary>What this means &amp; what to do next</summary><p>'+esc(learnerDataSentence(e))+'</p><p><strong>Next step:</strong> '+math(learnerNext(e))+'</p>'+
 (example?'<div class="learner-clue-example"><strong>One of your responses</strong><p>'+math(example.q.question)+'</p>'+example.q.visual+'<p>You chose: '+math(example.selected.text)+'</p><p>Correct idea: '+math(example.q.explanation)+'</p></div>':'')+
 '<button class="learner-small-button" onclick="openSkillPractice(\''+std+'\','+e.i+')">Practice this skill</button></details></article>';
 }).join('');
}
function learnerSkillChart(r,std,combined=false,expanded=false){
 const heading=std+' · '+reportTitle(std);
 if(combined){const rows=learnerEvidence(r,std),count=rows.filter(e=>e.linked>0).length;return '<section class="card learner-cluster"><details '+(expanded?'open':'')+'><summary><span><strong>'+esc(heading)+'</strong><small>'+count+' of '+rows.length+' skills have gap clues</small></span><span class="learner-more">View skills</span></summary>'+learnerLegend()+'<div class="learner-skill-list">'+learnerSkillRows(r,std)+'</div><button onclick="renderStandardResult(\''+std+'\')">Open full '+std+' report</button></details></section>'}
 return '<section class="card learner-skill-card"><div class="learner-section-heading"><h3>Performance by misconception skill</h3><p>Read each bar using the counts beneath it. A gap clue means an answer choice specifically matched a possible misconception.</p></div>'+learnerLegend()+'<div class="learner-skill-list">'+learnerSkillRows(r,std)+'</div><p class="muted learner-note">One question can relate to several skills, so the skill totals may overlap. Correct answers are evidence on the questions you saw, not proof of mastery. An unanswered question or a skill not assessed is not evidence of a gap.</p></section>';
}
function learnerStimulus(r){
 let a=interpret(r),rows=a.s.filter(e=>e.attempted>0);
 return '<section class="card"><h3>How the question was presented</h3><p class="muted">This shows correct answers by the way the question was written or displayed. Presentation is separate from the misconception itself.</p>'+rows.map(e=>'<div class="learner-score-row"><div class="row between"><strong>'+esc(e.name)+'</strong><span>'+e.correct+' / '+e.attempted+' correct</span></div>'+learnerBars([[e.correct,'correct'],[e.attempted-e.correct,'other']],e.attempted,e.correct+' correct of '+e.attempted+' answered')+'</div>').join('')+'<p class="learner-note">'+esc(a.comparison)+'</p></section>';
}
function learnerResponseReview(r){
 return '<section class="card"><h3>Review your responses</h3><p class="muted">Open a question to see your choice and the correct reasoning.</p>'+r.res.map((x,i)=>{
 let reason=x.selected?.why?(stdOf(r)==='8.2A'?plainErrors[x.selected.why]:x.selected.why):null;
 return '<details><summary>Question '+(i+1)+' · '+(x.correct?'Correct':x.selected?'Review':'Unanswered')+'</summary><p>'+math(x.q.question)+'</p>'+x.q.visual+'<p>Your answer: '+(x.selected?math(x.selected.text):'No answer')+'</p><p>Correct answer: '+math(x.q.options.find(o=>o.correct).text)+'</p><p>Why: '+math(x.q.explanation)+'</p>'+(reason?'<p>Your choice may suggest difficulty with '+esc(reason)+'.</p>':'')+'</details>'}).join('')+'</section>';
}
function learnerHeader(r,full){
 const list=recordStds(r),a=r.res.filter(x=>x.selected).length,combined=recordStds(full).length>1&&list.length===1;
 return '<section class="card learner-hero"><div class="row between"><div><p class="learner-date">'+esc(new Date(r.time).toLocaleString())+'</p><h2>Your diagnostic results</h2><p class="muted">'+(list.length===1?list[0]+' · '+esc(reportTitle(list[0])):list.join(' · '))+'</p></div><button onclick="'+(combined?'result(reportFull)':'home()')+'">'+(combined?'Combined results':'Home')+'</button></div><div class="learner-hero-stats"><div><span>Correct without help</span><strong>'+r.score+'<small> / '+r.total+'</small></strong></div><div><span>Questions answered</span><strong>'+a+'<small> / '+r.total+'</small></strong></div><div><span>Unanswered</span><strong>'+(r.total-a)+'</strong></div></div><p class="learner-hero-message">Your results are a guide to your next step, not a judgment of your ability.</p></section>';
}
function openSuggestedPractice(){practiceSetup(true)}
function openSkillPractice(std,i){
 const code=codeFor(std,i),available=fullPractice.filter(v=>v.code===code).length;
 if(!available){app.innerHTML='<div class="card"><h2>Practice '+esc(reportShort[std][i])+'</h2><p>There are no available practice questions for this skill yet. '+math(topics[std][i].action)+'</p><button onclick="renderStandardResult(\''+std+'\')">Back to results</button></div>'+footer;return}
 practiceAssessment=sliceRecord(reportFull,std);
 app.innerHTML='<div class="card"><div class="row between"><h2>Practice '+esc(reportShort[std][i])+'</h2><button onclick="renderStandardResult(\''+std+'\')">Back to results</button></div><p>'+code+' · '+math(topics[std][i].action)+'</p><p>Try each question first. Graduated hints and explanations are available after an attempt.</p><input type="checkbox" name="concept" value="'+code+'" checked hidden><label>Questions <select id="practiceLen">'+[5,10,15].filter(n=>n<=available).concat(available<5?[available]:[]).map(n=>'<option>'+n+'</option>').join('')+'</select></label><button class="primary" onclick="practiceStart(false)">Start focused practice</button></div>'+footer;
}
result=function(r){
 reportFull=r;reportAssessment=r;const list=recordStds(r);if(list.length===1)return renderStandardResult(list[0]);
 const rows=list.flatMap(std=>learnerEvidence(r,std));
 app.innerHTML=learnerHeader(r,r)+'<section class="card"><h3>Performance by standard</h3>'+learnerScoreChart(r)+'</section>'+learnerFocusCard(r,rows)+'<section class="card learner-cluster-intro"><h3>Performance by misconception skill</h3><p>Open each standard to see individual skills, how you performed, and what to practice. One question may contribute to several skills. Unanswered questions and skills not assessed are not evidence of a misconception.</p></section>'+list.map((std,i)=>learnerSkillChart(r,std,true,i===0)).join('')+footer;
};
renderStandardResult=function(std){
 const r=sliceRecord(reportFull,std),a=interpret(r),rows=learnerEvidence(r,std);reportAssessment=r;
 app.innerHTML=learnerHeader(r,reportFull)+'<section class="card report"><h3>What your answers tell us</h3><p>'+esc(a.summary)+'</p></section>'+learnerSkillChart(r,std)+learnerFocusCard(r,rows)+learnerStimulus(r)+'<section class="card"><details><summary>Teacher instructional notes</summary><p>'+esc(a.teacher)+'</p></details></section>'+learnerResponseReview(r)+footer;
};
if(new URLSearchParams(location.search).get('results')==='1'&&history.length)result(history.at(-1));
