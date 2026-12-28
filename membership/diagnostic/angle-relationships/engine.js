(function(){
'use strict';
const standard='8.8D',reverse=false;
const names=[
['Identify parallel lines and transversals','Find the two lines that never intersect, then identify the line crossing both.'],
['Distinguish alternate, same-side, interior and exterior positions','Use the transversal for same or opposite sides; use the parallel lines for inside or outside.'],
['Identify corresponding angles','Look for the same relative corner at each intersection.'],
['Determine congruent and supplementary angles','Four acute angles share a measure, four obtuse angles share a measure, and one of each adds to 180°. Perpendicular lines create right angles.'],
['Recognize relationships in rotated diagrams','Turn the page mentally; angle relationships stay the same when a diagram rotates.'],
['Apply the triangle interior angle sum','Add the three interior angles to get 180°.'],
['Apply the exterior angle theorem','Extend one side. The two nonadjacent interior angles control the exterior angle, like a remote control.'],
['Match corresponding vertices and similarity statements','Turn the triangles to the same orientation, then match the corresponding vertices in order.'],
['Justify triangle similarity using AA','Two pairs of congruent corresponding angles are enough to establish similarity.'],
['Combine multiple angle relationships','Isolate simpler parts of the diagram, use any valid angle relationships, and verify your results.']];
const groups=names.map((a,i)=>[standard+'.'+String(i+1).padStart(2,'0'),...a]),skill=i=>groups[i-1][0];
const formats={single:'Multiple choice',multi:'Multiple selection',inline:'Inline choice / dropdown',match:'Matching',drag:'Drag and drop',entry:'Numerical entry'};
const glossary={'parallel lines':'Coplanar lines that never intersect.','transversal':'A line that intersects two or more lines at different points.','alternate':'On opposite sides of the transversal.','same-side':'On the same side of the transversal.','interior':'Between the parallel lines, or inside a triangle.','exterior':'Outside the parallel lines, or outside a triangle at an extended side.','corresponding angles':'Angles in the same relative position at the two intersections.','congruent':'Equal in measure.','supplementary':'Two angles whose measures add to 180 degrees.','complementary':'Two angles whose measures add to 90 degrees.','remote interior angles':'The two interior angles of a triangle that are not adjacent to the exterior angle.','adjacent':'Sharing a vertex and side, without overlapping interiors.','perpendicular':'Intersecting to form right angles.','similar':'Same shape; corresponding angles are congruent and corresponding side lengths are proportional.','vertex':'A point where two sides or rays meet.','AA':'Angle-angle similarity: two pairs of corresponding angles are congruent.'};
const tex=x=>'\\('+x+'\\)',num=x=>String(+x.toFixed(9)),frac=num,deg=x=>tex(x+'^{\\circ}'),ang=x=>tex('\\angle '+x),w=(value,reason,...c)=>({value,reason,codes:c.map(skill)});
function rand(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function unique(c,ws){let seen=new Set([c]);return ws.filter(o=>!seen.has(o.value)&&(seen.add(o.value),true))}
function mc(question,correct,wrong,explanation,hints,visual){let ws=unique(correct,wrong);if(ws.length<3)throw Error('insufficient choices: '+question);return {question,correct,wrong:ws.slice(0,3),explanation,hints,visual}}
function part(label,correct,wrong,code){let ws=unique(correct,wrong);return {label,correct,options:[correct,...ws.map(x=>x.value)],wrong:ws,code:skill(code)}}
function parts(question,ps,explanation,hints,visual,extra={}){return{question,parts:ps,correct:ps.map(p=>p.correct),wrong:[],explanation,hints,visual,...extra}}
const ph=['Find the two parallel lines.','Decide whether the angles are inside or outside the parallel lines, then check their sides of the transversal.','Angles in matching relative positions or alternate positions are congruent; same-side interior or exterior angles are supplementary.'];
const th=['The three interior angles add to 180°.','Find the two remote interior angles: neither shares the exterior angle’s vertex.','The exterior angle equals the sum of those two remote interior angles.'];
const sh=['Match the vertices by their angle markings.','Keep the corresponding vertices in the same order.','Two pairs of congruent angles establish similarity by AA.'];
const ch=['Redraw the two transversals separately if helpful.','Use the right angle and the triangle angle sum, or use a straight angle and alternate angles.','Check that congruent angles match and supplementary angles add to 180°.'];
const types=['Alternate interior','Alternate exterior','Same-side interior','Same-side exterior','Corresponding'];
const pairs=[[[1,7],[2,8]],[[3,5],[4,6]],[[1,8],[2,7]],[[3,6],[4,5]],[[1,5],[2,6],[3,7],[4,8]]];
function pv(s,rotate=false,labels={}){return {kind:'parallel',theta:s.theta,rotation:rotate?s.rot:0,labels,interactive:false}}
function pairQuestion(s,k,mode='type',rotate=false){let i=s.i%5,p=pairs[i][s.i%pairs[i].length],v=pv(s,rotate);if(mode==='correspond') {i=4;p=pairs[4][s.i%4]}
let e='Angles '+p.join(' and ')+' are '+types[i].toLowerCase()+'. '+(i===2||i===3?'They are supplementary.':'They are congruent.');
if(mode==='identify'||mode==='correspond'){let target=p[0],correct=ang(p[1]);let candidates=[...Array(8)].map((_,j)=>j+1).filter(j=>j!==target&&j!==p[1]);let wrong=candidates.filter(j=>Math.floor((j-1)/4)!==Math.floor((target-1)/4)).map(j=>w(ang(j),'Chooses an angle in a different relative position.',k));return mc('Which angle is '+types[i].toLowerCase()+' to '+ang(target)+'?',correct,wrong,e,ph,v)}
if(mode==='relation'){let ok=i===2||i===3?'Supplementary':'Congruent';return mc('Which statement describes angles '+p.join(' and ')+'?',ok, [w(ok==='Congruent'?'Supplementary':'Congruent','Confuses equal angles with angles that add to 180°.',4),w('Complementary','Confuses 90° and 180°.',4),w('Neither congruent nor supplementary','Does not recognize the angle relationship.',4)],e,ph,v)}
return mc('What type of angle pair is formed by '+ang(p[0])+' and '+ang(p[1])+'?',types[i],types.filter((_,j)=>j!==i).map(t=>w(t,'Misidentifies the relative positions of the angles.',k)),e,ph,v)}
function lineQ(s,mode,rotate=true){let v=pv(s,rotate);v.lineNames=s.i%2?['g','h','t']:['k','m','r'];let [a,b,c]=v.lineNames;let prompt='The diagram shows two parallel lines cut by a transversal.';if(mode==='multi')return {question:prompt+' Select both parallel lines.',correct:[a,b],options:[a,b,c,'None of the lines'],wrong:[w(c,'Selects the line that crosses the parallel lines.',1),w('None of the lines','Does not recognize the parallel markings.',1)],explanation:a+' and '+b+' are parallel; '+c+' intersects both.',hints:ph,visual:v};return mc(prompt+' Which line is the transversal?',c,[w(a,'Confuses a parallel line with the transversal.',1),w(b,'Confuses a parallel line with the transversal.',1),w(a+' and '+b,'Identifies the parallel pair rather than the crossing line.',1)],c+' intersects both '+a+' and '+b+'.',ph,v)}
function measure(s,k,mode='single',rotate=true){let i=s.i%5,p=pairs[i][s.i%pairs[i].length],m=(p[0]-1)%2===0?s.theta:180-s.theta,x=i===2||i===3?180-m:m;let v=pv(s,rotate,{[p[0]]:m+'°',[p[1]]:'x'}),q='Lines shown are parallel. What is the value of '+tex('x')+' in degrees?',e='The angles are '+types[i].toLowerCase()+'. '+(x===m?'They have equal measures.':'Their measures add to 180°. '+deg(180)+' − '+deg(m)+' = '+deg(x)+'.');let wrong=[w(deg(x===m?180-m:m),'Confuses congruent and supplementary angles.',4),w(deg(Math.abs(90-m)),'Uses 90° instead of 180°.',4),w(deg(m/2),'Halves an angle without an angle bisector.',4),w(deg(90),'Treats the transversal as perpendicular without a right-angle mark.',k)];return mode==='entry'?{question:q,correct:deg(x),numeric:[x,1],wrong:[],explanation:e,hints:ph,visual:v}:mc(q,deg(x),wrong,e,ph,v)}
function allAngles(s,mode){let v=pv(s,true,{1:s.theta+'°'}),correct=[ang(3),ang(5),ang(7)],wrong=[2,4,6,8].map(n=>w(ang(n),'Selects a supplementary rather than congruent angle.',4));if(mode==='multi')return {question:'Select all other angles congruent to angle 1.',correct,wrong,options:[...correct,...wrong.map(w=>w.value)],explanation:'Angles 1, 3, 5 and 7 are congruent. The other four angles are supplementary to these.',hints:ph,visual:v};let ps=[1,2,3,4,5,6,7,8].map(n=>part('Angle '+n,n%2?'Acute':'Obtuse',[w(n%2?'Obtuse':'Acute','Confuses acute and obtuse angle measures.',4)],4));return parts('Classify each angle.',ps,'All four acute angles are congruent, as are all four obtuse angles.',ph,v,{options:['Acute','Obtuse']})}
function triangle(s,mode){let a=24+(s.i*7%45),b=35+(s.i*11%50),c=180-a-b,v={kind:'triangle',angles:[a,b,c],rotation:s.rot,labels:[a+'°',b+'°','x'],ext:false};if(mode==='remote'||mode==='exterior'||mode==='reverse'){v.ext=true;v.labels=[a+'°','',b+'°'];v.angles=[a,c,b];v.extLabel='x';let x=a+b;if(mode==='remote'){return {question:'Select the two remote interior angles for the marked exterior angle.',correct:[ang('P'),ang('R')],options:[ang('P'),ang('Q'),ang('R'),'Exterior angle x'],wrong:[w(ang('Q'),'Selects the adjacent interior angle.',7),w('Exterior angle x','Selects the exterior rather than an interior angle.',7)],explanation:'P and R do not share a vertex with the exterior angle at Q.',hints:th,visual:v}}
if(mode==='reverse'){v.labels=['x','',b+'°'];v.extLabel=x+'°';return mc('Find the missing remote interior angle x.',deg(a),[w(deg(x-b/2),'Subtracts only half the known remote interior angle.',7),w(deg(c),'Finds the adjacent interior instead.',7),w(deg(x),'Reports the exterior angle.',7),w(deg(b),'Assumes remote angles are equal.',7)],'The exterior angle is the sum of the remote interior angles. Subtract '+deg(b)+' from '+deg(x)+'.',th,v)}
return mc('What is the measure of the marked exterior angle x?',deg(x),[w(deg(c),'Finds the adjacent interior angle instead.',7),w(deg(a),'Uses only one remote angle.',7),w(deg(b),'Uses only the other remote angle.',7),w(deg(180-a),'Uses one remote angle as a linear pair.',7)],deg(a)+' + '+deg(b)+' = '+deg(x)+'.',th,v)}
let e=deg(180)+' − '+deg(a)+' − '+deg(b)+' = '+deg(c)+'.';return mode==='entry'?{question:'Find the missing interior angle x in degrees.',correct:deg(c),numeric:[c,1],wrong:[],explanation:e,hints:th,visual:v}:mc('What is the measure of the missing interior angle x?',deg(c),[w(deg(a+b),'Adds known angles without subtracting from 180°.',6),w(deg(180-a),'Subtracts just one known angle.',6),w(deg(180-b),'Subtracts just the other known angle.',6),w(deg(90-a),'Uses a right angle rather than the triangle sum.',6)],e,th,v)}
function similarity(s,mode){let l=['P','Q','R'],r=['U','V','W'], permutation=shuffle(r,rand(s.i*8191+123)),v={kind:'similar',angles:[38+s.i%12,58+s.i%13,0],left:l,right:permutation,rotation:s.rot,color:mode==='color'||mode==='colorMatch'};v.angles[2]=180-v.angles[0]-v.angles[1];let statement=(a,b)=>tex('\\triangle '+a.join('')+'\\sim\\triangle '+b.join(''));let correct=statement(l,permutation),wrong=[[1,0,2],[2,1,0],[0,2,1],[1,2,0]].map(p=>w(statement(l,p.map(i=>permutation[i])),'Pairs vertices in a different order; corresponding angles do not match.',8));if(mode==='match'||mode==='colorMatch'){let ps=l.map((n,i)=>part('Vertex '+n,permutation[i],permutation.filter((_,j)=>j!==i).map(x=>w(x,'Matches a noncorresponding vertex.',8)),8));return parts('Match the corresponding vertices of the two similar triangles.',ps,'Matching angle marks identify corresponding vertices.',sh,v)}
if(mode==='aa'){return mc('Which statement explains why the two triangles are similar?', 'Two pairs of corresponding angles are congruent.',[w('One pair of corresponding angles is congruent.','Assumes one angle is sufficient.',9),w('The triangles have the same area.','Confuses similarity with equal area.',9),w('All corresponding side lengths must be equal.','Confuses similarity with congruence.',9)],'Two congruent corresponding angle pairs establish AA similarity. The third angle pair must also be congruent.',sh,v)}
if(mode==='selectAA'){return {question:'Select the two pairs of marked corresponding angles that establish similarity by AA.',correct:[ang(l[0])+ ' and '+ang(permutation[0]),ang(l[1])+' and '+ang(permutation[1])],options:[ang(l[0])+' and '+ang(permutation[0]),ang(l[1])+' and '+ang(permutation[1]),ang(l[0])+' and '+ang(permutation[1]),ang(l[1])+' and '+ang(permutation[0])],wrong:[w(ang(l[0])+' and '+ang(permutation[1]),'Matches angles with different measures.',9),w(ang(l[1])+' and '+ang(permutation[0]),'Matches angles with different measures.',9)],explanation:'The marked angle pairs have equal measures; AA establishes similarity.',hints:sh,visual:v}}
return mc('Which similarity statement is true?',correct,wrong,'The corresponding vertices are '+l.map((n,i)=>n+' ↔ '+permutation[i]).join(', ')+'. Keep the order consistent.',sh,v)}
function complex(s,mode){let t=24+s.i%35;if(t===45)t=46;let y=90-t,x=180-y,z=y,v={kind:'complex',theta:y,top:t};let expl=deg(90)+' − '+deg(t)+' = '+deg(y)+'. The alternate interior angles y and z are congruent. The linear pair x and y adds to 180°, so x = '+deg(x)+'. An equivalent approach uses the straight angle at the top first.';if(mode==='parts'){let ps=[part('Measure of x',deg(x),[w(deg(y),'Uses the acute angle instead of its supplement.',4,10),w(deg(t),'Uses the given top angle.',10),w(deg(180-t),'Supplements the wrong angle.',10)],10),part('Measure of y',deg(y),[w(deg(x),'Uses the obtuse supplement.',4,10),w(deg(t),'Copies the other acute angle.',6,10),w(deg(180-t),'Ignores the right angle.',6,10)],10),part('Measure of z',deg(z),[w(deg(x),'Confuses alternate interior angles with supplementary angles.',2,4,10),w(deg(t),'Copies the given angle.',10),w(deg(180-t),'Ignores the perpendicular segment.',10)],10)];return parts('Find the three angle measures. The horizontal lines are parallel, and the marked segment is perpendicular.',ps,expl,ch,v)}
return mc('The horizontal lines are parallel. What is the measure of x?',deg(x),[w(deg(y),'Finds the adjacent acute angle instead.',4,10),w(deg(t),'Copies the angle at the top.',10),w(deg(180-t),'Uses a supplementary relationship without accounting for the right angle.',6,10)],expl,ch,v)}
const templates=[],diagnosticTemplates=[];function add(bank,k,title,format,stimulus,factory){bank.push({id:'88D'+(bank===templates?'P':'D')+String(bank.length+1).padStart(2,'0'),code:skill(k),title,format,stimulus,factory})}
const P=templates,D=diagnosticTemplates,L='Parallel-line diagram',R='Rotated parallel-line diagram',T='Triangle diagram',E='Exterior angle diagram',S='Similar triangles',C='Combined geometric diagram';
const specs=[
[1,'Identify the transversal','single',R,s=>lineQ(s)],[1,'Identify both parallel lines','multi',R,s=>lineQ(s,'multi')],[1,'Identify the crossing line','single',L,s=>lineQ(s,'single',false)],[1,'Distinguish parallel lines from a transversal','multi',L,s=>lineQ(s,'multi',false)],
[2,'Name an angle pair','single',L,s=>pairQuestion(s,2)],[2,'Find the matching position','single',R,s=>pairQuestion(s,2,'identify',true)],[2,'Identify alternate or same-side relationships','single',R,s=>pairQuestion(s,2,'type',true)],[2,'Match an angle-pair position','single',L,s=>pairQuestion(s,2,'identify')],
[3,'Identify corresponding angles','single',L,s=>pairQuestion(s,3,'correspond')],[3,'Recognize corresponding angles after rotation','single',R,s=>pairQuestion(s,3,'correspond',true)],[3,'Find a corresponding angle measure','entry',R,s=>measure({...s,i:4+5*s.i},3,'entry')],[3,'Find a corresponding angle','single',L,s=>measure({...s,i:4+5*s.i},3,'single',false)],
[4,'Decide congruent or supplementary','single',L,s=>pairQuestion(s,4,'relation')],[4,'Select all congruent angles','multi',R,s=>allAngles(s,'multi')],[4,'Classify angle families','drag',R,s=>allAngles(s,'drag')],[4,'Find an angle measure','single',L,s=>measure(s,4,'single',false)],
[5,'Name angle pairs in rotated diagrams','single',R,s=>pairQuestion(s,5,'type',true)],[5,'Find rotated angle measures','entry',R,s=>measure(s,5,'entry')],[5,'Choose an angle in a rotated diagram','single',R,s=>pairQuestion(s,5,'identify',true)],[5,'Determine a rotated angle relationship','single',R,s=>measure(s,5)],
[6,'Find a missing triangle angle','single',T,s=>triangle(s,'sum')],[6,'Enter the missing angle','entry',T,s=>triangle(s,'entry')],[6,'Apply angle sum to a rotated triangle','single',T,s=>triangle(s,'sum')],[6,'Practice angle sum independently','entry',T,s=>triangle(s,'entry')],
[7,'Identify the remote interior angles','multi',E,s=>triangle(s,'remote')],[7,'Find an exterior angle','single',E,s=>triangle(s,'exterior')],[7,'Find a remote interior angle','single',E,s=>triangle(s,'reverse')],[7,'Apply the exterior theorem in a rotated figure','single',E,s=>triangle(s,'exterior')],
[8,'Match color-coded vertices','match',S,s=>similarity(s,'colorMatch')],[8,'Read a color-coded similarity statement','single',S,s=>similarity(s,'color')],[8,'Write a similarity statement without color','single',S,s=>similarity(s,'statement')],[8,'Match corresponding vertices independently','inline',S,s=>similarity(s,'match')],
[9,'Explain AA similarity','single',S,s=>similarity(s,'aa')],[9,'Select the two matching angle pairs','multi',S,s=>similarity(s,'selectAA')],[9,'Identify the sufficient similarity condition','single',S,s=>similarity(s,'aa')],[9,'Choose valid pairs for AA','multi',S,s=>similarity(s,'selectAA')],
[10,'Find three measures in a complex diagram','inline',C,s=>complex(s,'parts')],[10,'Find a missing measure with two transversals','single',C,s=>complex(s,'single')],[10,'Connect triangle and parallel-line relationships','inline',C,s=>complex(s,'parts')],[10,'Solve an unfamiliar compound angle diagram','single',C,s=>complex(s,'single')]];
for(let spec of specs)add(P,...spec);
for(let [k,title,f,st,fn] of [
[1,'Identify lines in a diagram','single',R,s=>lineQ(s)],[1,'Select parallel lines','multi',L,s=>lineQ(s,'multi',false)],
[2,'Identify an angle pair','single',R,s=>pairQuestion(s,2,'type',true)],[2,'Identify matching angles','single',L,s=>pairQuestion(s,2,'identify')],
[3,'Identify corresponding angle','single',R,s=>pairQuestion(s,3,'correspond',true)],[3,'Determine corresponding angle measure','single',L,s=>measure({...s,i:4+5*s.i},3,'single',false)],
[4,'Determine missing measure','single',L,s=>measure(s,4,'single',false)],[4,'Identify congruent angles','multi',R,s=>allAngles(s,'multi')],
[5,'Determine rotated angle','single',R,s=>measure(s,5)],[5,'Find rotated angle measure','entry',R,s=>measure(s,5,'entry')],
[6,'Find triangle angle','entry',T,s=>triangle(s,'entry')],[6,'Use triangle angle sum','single',T,s=>triangle(s,'sum')],
[7,'Determine exterior angle','single',E,s=>triangle(s,'exterior')],[7,'Determine missing remote angle','single',E,s=>triangle(s,'reverse')],
[8,'Choose similarity statement','single',S,s=>similarity(s,'statement')],[8,'Match vertices without color','inline',S,s=>similarity(s,'match')],
[9,'Justify similarity','single',S,s=>similarity(s,'aa')],[9,'Choose AA angle pairs','multi',S,s=>similarity(s,'selectAA')],
[10,'Determine three angle measures','inline',C,s=>complex(s,'parts')],[10,'Determine missing angle','single',C,s=>complex(s,'single')]])add(D,k,title,f,st,fn);

// Practice-only bridge to 8.8C. All expressions are constructed from a known
// positive angle configuration and a unique integer solution.
function linearText(a,b){return (a===0?'':a===1?'x':a===-1?'-x':a+'x')+(b===0?(a===0?'0':''):a===0?String(b):b>0?'+'+b:String(b))}
const exprAngle=(a,b)=>tex('('+linearText(a,b)+')^{\\circ}'),eqText=(a,b)=>tex(a+'='+b);
function expressionPractice(s,kind){
 const x=5+s.i%11, a=2+s.i%4, b=a+1+s.i%2;
 let v,code,rel,left,right,wrongEq,angleName,measure,expr,description,termsL,termsR,geometry;
 const F=(m,n)=>[m,n-m*x], f=p=>linearText(...p), sum=ps=>ps.reduce((acc,p)=>[acc[0]+p[0],acc[1]+p[1]],[0,0]), k=p=>p[0]*x+p[1];
 const key=(name,p)=>[name,p[0]?exprAngle(...p):deg(p[1])];
 if(kind<=2){
   let theta=38+s.i%35, p=kind===0?[1,5]:kind===1?[1,7]:[1,8], m=theta,n=kind===2?180-m:m;
   let A=F(a,m),B=F(b,n);v=pv({...s,theta},kind!==0);v.angleMeasures=[key('∠'+p[0],A),key('∠'+p[1],B)];
   code=kind===0?3:kind===1?2:4;rel=kind===2?'The two angle measures add to 180°.':'The two angle measures are equal.';
   left=kind===2?f(A)+'+('+f(B)+')':f(A);right=kind===2?'180':f(B);
   termsL=kind===2?sum([A,B]):A;termsR=kind===2?[0,180]:B;
   wrongEq=kind===2?[eqText(f(A),f(B)),eqText(left,'90')]:[eqText(f(A)+'+('+f(B)+')','180'),eqText(f(A)+'+('+f(B)+')','90')];
   angleName='angle '+p[1];measure=n;expr=B;
   description='The two marked parallel lines are cut by a transversal. Use the given angle expressions to find x and the measure of '+angleName+'.';
   geometry=kind===0?'Corresponding angles are congruent.':kind===1?'Alternate interior angles are congruent.':'Same-side interior angles are supplementary.';
 }else if(kind===3||kind===4){
   let Adeg=42+s.i%20,Bdeg=52+s.i%16,Cdeg=180-Adeg-Bdeg,A=F(a,Adeg),B=kind===3?[0,Bdeg]:F(b,Bdeg),C=kind===3?[0,Cdeg]:F(1,Cdeg);
   v={kind:'triangle',angles:[Adeg,Bdeg,Cdeg],rotation:s.rot,labels:['','',''],ext:false,angleMeasures:[key('∠P',A),key('∠Q',B),key('∠R',C)]};
   code=6;rel='The three interior angle measures add to 180°.';left=f(A)+'+('+f(B)+')+('+f(C)+')';right='180';termsL=sum([A,B,C]);termsR=[0,180];
   wrongEq=[eqText(left,'90'),eqText(f(A)+'+('+f(B)+')','180')];angleName='angle P';measure=Adeg;expr=A;
   description='The three interior angle measures of triangle PQR are given. Find x and the measure of angle P.';geometry='The sum of the interior angles in any triangle is 180°.';
 }else if(kind===5||kind===6){
   let Adeg=35+s.i%28,Cdeg=42+s.i%25,Bdeg=180-Adeg-Cdeg, Edeg=Adeg+Cdeg,A=F(a,Adeg),C=kind===5?[0,Cdeg]:F(1,Cdeg),E=kind===5?F(b,Edeg):F(a+b,Edeg);
   v={kind:'triangle',angles:[Adeg,Bdeg,Cdeg],rotation:s.rot,labels:['','',''],ext:true,extLabel:'E',angleMeasures:[key('∠P',A),key('∠R',C),key('Exterior ∠E',E)]};
   code=7;rel='The two remote interior angles add to the exterior angle.';left=f(A)+'+('+f(C)+')';right=f(E);termsL=sum([A,C]);termsR=E;
   wrongEq=[eqText(f(A),f(E)),eqText(left,'180')];angleName='exterior angle E';measure=Edeg;expr=E;
   description='One side of triangle PQR is extended to form exterior angle E. Use the given expressions to find x and the measure of exterior angle E.';geometry='The two remote interior angles P and R control the exterior angle at Q. Their sum equals its measure.';
 }else{
   let y=37+s.i%25,top=90-y,X=F(a,180-y),Y=F(b,y);v={kind:'complex',theta:y,top,algebraLabels:true,angleMeasures:[key('∠U',X),key('∠V',Y)]};
   code=10;rel='The adjacent angles U and V add to 180°.';left=f(X)+'+('+f(Y)+')';right='180';termsL=sum([X,Y]);termsR=[0,180];wrongEq=[eqText(f(X),f(Y)),eqText(left,'90')];angleName='angle W';measure=y;expr=Y;
   description='The horizontal lines are parallel and the marked segment is perpendicular. Find x, then find angle W using any valid angle relationship.';geometry='Angles U and V form a linear pair. Angle W is alternate interior to angle V, so they are congruent.';
 }
 const eq=eqText(left,right),d=termsL[0]-termsR[0],e=termsR[1]-termsL[1];
 if(!d||e/d!==x)throw Error('Invalid constructed equation');
 const relationWrong=(code===6?['The three interior angle measures add to 90°.','The three interior angle measures are always equal.']:code===7?['The exterior angle equals just one remote interior angle.','The two remote interior angles add to 180°.']:['The two angle measures add to 90°.',rel.includes('equal')?'The two angle measures add to 180°.':'The two angle measures are equal.']).map(t=>w(t,'Chooses the wrong geometric relationship.',code));
 // Equation-choice distractors reflect the wrong geometry; subsequent distractors
 // reflect sign/computation/substitution errors from 8.8C.
 const simplified=eqText(linearText(d,0),String(e));
 const ps=[
   part('Step 1 — Which relationship lets you write an equation?',rel,relationWrong,code),
   part('Step 2 — Which equation models that relationship?',eq,wrongEq.map(q=>w(q,'Uses the wrong angle relationship to form the equation.',code)),code),
   part('Step 3 — Combine like terms and get variable terms on one side and constants on the other.',simplified,[w(eqText(linearText(d,0),String(-e)),'Changes the sign of the constant when moving it.'),w(eqText(linearText(termsL[0]+termsR[0],0),String(e)),'Adds rather than subtracts variable coefficients when grouping terms.'),w(eqText(linearText(d,0),String(e+Math.abs(d))),'Makes an error combining signed constants.')],code),
   part('Step 4 — What is the value of x?',tex(String(x)),[w(tex(String(-x)),'Loses the sign when dividing.'),w(tex(String(e)),'Stops before dividing by the coefficient.'),w(tex(String(x+1)),'Makes an arithmetic error when isolating x.'),w(tex(String(x-1)),'Makes an arithmetic error when isolating x.')],code),
   part('Step 5 — Substitute x. What is the measure of '+angleName+'?',deg(measure),[w(deg(x),'Reports x rather than the angle measure.'),w(deg(180-measure),'Reports the supplementary angle instead of the requested angle.',code),w(deg(expr[0]*x),'Multiplies by the coefficient but leaves out the signed constant.'),w(deg(measure+expr[0]),'Substitutes an incorrect value of x.')],code)
 ];
 const explanation=geometry+' Write '+eq+'. Box the signed variable terms and circle the signed constants. Use inverse operations on both sides to obtain '+simplified+'. Divide both sides by '+tex(String(d))+': '+tex('x='+x)+'. Substitute into the original expression '+exprAngle(...expr)+': '+deg(measure)+'. Check that the original angle relationship is true.';
 let result=parts(description,ps,explanation,[geometry,'Write the equation from the angle relationship. Box each variable term and circle each constant, keeping its sign.','Combine like terms, use inverse operations, and divide to isolate x. Substitute x back into the angle expression and verify the relationship.'],v,{algebraBridge:true,algebraCheck:{x,d,e,termsL,termsR,measure,expr,kind}});
 return result;
}
for(const [k,title,stim,kind] of [
 [3,'Angle expressions: corresponding angles',L,0],
 [2,'Angle expressions: alternate interior angles',R,1],
 [4,'Angle expressions: same-side interior angles',R,2],
 [6,'Angle expressions: one unknown interior angle',T,3],
 [6,'Angle expressions: three interior expressions',T,4],
 [7,'Angle expressions: exterior angle and remote interior angles',E,5],
 [7,'Angle expressions: variable terms on both sides',E,6],
 [10,'Angle expressions: compound geometric diagram',C,7]
]) {add(P,k,title,'inline',stim,s=>expressionPractice(s,kind));P.at(-1).algebraBridge=true;}
const variantsPerTemplate=24;
function generate(t,i,seed,ind){let idx=(ind?D:P).indexOf(t),r=rand((i+1)*7919+(idx+1)*104729+seed*3517+(ind?993:97)),s={i:i+idx*37+seed%71,theta:34+Math.floor(r()*42),rot:[-35,-20,20,35,90][Math.floor(r()*5)]};let q=t.factory(s);return {...q,hints:ind?[]:q.hints,id:t.id+'-V'+i+'-'+seed,template:t,code:t.code,format:t.format,stimulus:t.stimulus,tags:t.algebraBridge?[t.stimulus,'Algebraic angle expressions']: [t.stimulus]}}
const make=(t,i,seed=0)=>generate(t,i,seed,false),makeDiagnostic=(t,i,seed=0)=>generate(t,i,seed,true);

const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const termRegex=new RegExp("\\b("+Object.keys(glossary).sort((a,b)=>b.length-a.length).join("|")+")\\b","gi");
function rich(s,support=false){if(typeof s==="string"&&s.startsWith("@sea:"))return seaVisual();if(typeof s==="string"&&s.startsWith("@graph:"))return drawGraph(JSON.parse(s.slice(7)));if(typeof s==="string"&&s.startsWith("@table:"))return drawTable(JSON.parse(s.slice(7)));return String(s??"").split(/(\\\([\s\S]*?\\\))/g).map(p=>p.startsWith("\\(")?(()=>{try{return '<span class="math">'+katex.renderToString(p.slice(2,-2),{throwOnError:false})+'</span>'}catch{return esc(p)}})():support?esc(p).replace(termRegex,m=>'<button class="term" type="button" data-term="'+esc(m.toLowerCase())+'">'+m+'</button>'):esc(p)).join("")}

function uniq(a){return [...new Set(a)]}
function score(q,response){let wrong=q.wrong||[];if(response===null)return{correct:false,signals:[],unanswered:true};if(q.format==="entry"){let m=String(response).trim().replace(/°$/,"").trim().replace(/−/g,"-").match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:\s*\/\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)))?$/),val=m?Number(m[1])/(m[2]?Number(m[2]):1):NaN;return{correct:Number.isFinite(val)&&Math.abs(val-q.numeric[0]/q.numeric[1])<1e-9,signals:Number.isFinite(val)?(q.wrong||[]).filter(w=>w.value===tex(frac(val))).flatMap(w=>w.codes||[]):[]}}
if(q.format==="graph"){return scoreBuilder(q,response)}
if(q.parts){let parse=v=>{let a=String(v??"").trim().replace(/−/g,"-").match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:\s*\/\s*([+-]?\d+(?:\.\d+)?))?$/);return a?Number(a[1])/(a[2]?Number(a[2]):1):NaN};let parts=q.parts.map((p,i)=>({correct:q.numericSlots&&i!==2?Math.abs(parse(response[i])-Number(p.correct.slice(2,-2)))<1e-8:p.correct===response[i],code:p.code,response:response[i],expected:p.correct,...(q.algebraBridge?{reason:p.wrong?.find(w=>w.value===response[i])?.reason||""}: {})}));return{correct:parts.every(p=>p.correct),signals:uniq(parts.flatMap((p,i)=>p.correct?[]:(q.parts[i].wrong?.find(w=>w.value===p.response)?.codes|| (p.response===null?[]:[p.code])))),parts}}
if(q.format==="multi"){return{correct:response.length===q.correct.length&&q.correct.every(x=>response.includes(x)),signals:uniq(wrong.filter(w=>response.includes(w.value)).flatMap(w=>w.codes||[])),partial:response.some(x=>q.correct.includes(x)),matched:q.correct.filter(x=>response.includes(x)).length}}
let w=wrong.find(w=>w.value===response);return{correct:response===q.correct,signals:w?.codes||[],reason:w?.reason||""}}

'use strict';
function geomSVG(v){
const pi=Math.PI,rad=a=>a*pi/180, polar=(p,d,r)=>[p[0]+r*Math.cos(rad(d)),p[1]+r*Math.sin(rad(d))], fmt=p=>p.map(x=>+x.toFixed(2)).join(' '), ink='#152b48', blue='#246b9d';
let shapes=[],labels=[],bounds=[];
const line=(a,b,c=ink,w=2.3)=>{shapes.push('<path d="M '+fmt(a)+' L '+fmt(b)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>');bounds.push(a,b)};
const label=(p,t,c=ink,size=13)=>{labels.push({p,t,c,size});bounds.push([p[0]-13,p[1]-10],[p[0]+13,p[1]+10])};
const arc=(p,a,b,r=12,c=blue)=>{let u=polar(p,a,r),w=polar(p,b,r);shapes.push('<path d="M '+fmt(u)+' A '+r+' '+r+' 0 '+((b-a+360)%360>180?1:0)+' 1 '+fmt(w)+'" fill="none" stroke="'+c+'" stroke-width="1.7"/>')};
const parallelMark=(x,y)=>{line([x-5,y-5],[x,y],ink,1.7);line([x,y],[x-5,y+5],ink,1.7)};
let rotation=0, cx=0,cy=0;
if(v.kind==='parallel'){
 let t=v.theta,h=70,d=h/Math.tan(rad(t)),p=[-d/2,-h/2],q=[d/2,h/2],n=v.lineNames||['k','m','t'];rotation=v.rotation||0;
 line([-116,p[1]],[116,p[1]]);line([-116,q[1]],[116,q[1]]);line(polar(p,t+180,42),polar(q,t,42));parallelMark(-98,p[1]);parallelMark(-98,q[1]);
 label([133,p[1]],n[0]);label([133,q[1]],n[1]);label(polar(q,t,55),n[2]);
 let angles=[0,t,180,180+t,360];
 [p,q].forEach((pt,i)=>angles.slice(0,4).forEach((a,j)=>{let b=angles[j+1],k=i*4+j+1;arc(pt,a,b,10);let r=j%2===0?30:24;label(polar(pt,(a+b)/2,r),v.labels?.[k]??String(k),v.labels?.[k]?'#174e77':ink,13)}));
}
function tri(a,b,c,origin,base,rotation,names,markLabels,colors,ext=false,extLabel=''){
 let h=base*Math.sin(rad(a))*Math.sin(rad(b))/Math.sin(rad(a+b)),off=h/Math.tan(rad(a));let raw=[[0,0],[base,0],[off,-h]],center=[base/2,-h/2],rot=p=>{let x=p[0]-center[0],y=p[1]-center[1];return[origin[0]+x*Math.cos(rad(rotation))-y*Math.sin(rad(rotation)),origin[1]+x*Math.sin(rad(rotation))+y*Math.cos(rad(rotation))]};let ps=raw.map(rot);for(let i=0;i<3;i++)line(ps[i],ps[(i+1)%3]);if(ext)line(ps[1],rot([base+55,0]));
 let dirs=[[360-a,360],[180,180+b],[b,a+180]].map(([u,w])=>[u+rotation,w+rotation]); // apex sector actually down-right b then down-left 180-a
 dirs[2]=[b+rotation,180-a+rotation];
 for(let i=0;i<3;i++){let [u,w]=dirs[i];if(i===0){u=360-a+rotation;w=360+rotation}if(i===1){u=180+rotation;w=180+b+rotation} if(markLabels[i]!==''||colors){arc(ps[i],u,w,13,colors?.[i]||blue);if(markLabels[i])label(polar(ps[i],(u+w)/2,29),markLabels[i],colors?.[i]||ink,11.5)}
 let mid=(u+w)/2;label(polar(ps[i],mid+180,16),names[i],colors?.[i]||ink,13);}
 if(ext){arc(ps[1],180+b+rotation,360+rotation,17);label(polar(ps[1],(540+b)/2+rotation,40),extLabel||'x',blue,13)}
}
if(v.kind==='triangle'){let [a,b,c]=v.angles;tri(a,b,c,[0,0],155,v.rotation||0,['P','Q','R'],v.labels,null,v.ext,v.extLabel);}
if(v.kind==='similar'){let [a,b,c]=v.angles;let colors=v.color?['#b33e38','#28785d','#315caa']:null;tri(a,b,c,[-92,0],113,-15,v.left,[a+'°',b+'°',''],colors);tri(a,b,c,[88,0],93,145+(v.rotation||0),v.right,[a+'°',b+'°',''],colors); }
if(v.kind==='complex'){
 let y=v.theta,h=76,d=h/Math.tan(rad(y)),u=[-d/2,h/2],b=[d/2,h/2],t=[d/2,-h/2];let L=Math.max(112,d/2+50);
 line([-L,-h/2],[L,-h/2]);line([-L,h/2],[L,h/2]);parallelMark(-L+12,-h/2);parallelMark(-L+12,h/2);line(polar(u,180-y,24),polar(t,360-y,24));line(t,b);line([b[0]-10,b[1]],[b[0]-10,b[1]-10],blue,1.6);line([b[0]-10,b[1]-10],[b[0],b[1]-10],blue,1.6);
 arc(u,180,360-y,15);arc(u,360-y,360,12);arc(t,90,180-y,12);arc(t,180-y,180,13);
 label(polar(u,(180+360-y)/2,34),v.algebraLabels?'U':'x',blue);label(polar(u,360-y/2,37),v.algebraLabels?'V':'y',blue);label(polar(t,180-y/2,40),v.algebraLabels?'W':'z',blue);label(polar(t,(90+180-y)/2,39),v.top+'°',ink,12);
 // perpendicular mark at top on the right
 line([t[0]+10,t[1]],[t[0]+10,t[1]+10],blue,1.5);line([t[0]+10,t[1]+10],[t[0],t[1]+10],blue,1.5);
}
let transform=p=>[p[0]*Math.cos(rad(rotation))-p[1]*Math.sin(rad(rotation)),p[0]*Math.sin(rad(rotation))+p[1]*Math.cos(rad(rotation))];
let bp=bounds.map(transform);let x0=Math.min(...bp.map(p=>p[0]))-12,x1=Math.max(...bp.map(p=>p[0]))+12,y0=Math.min(...bp.map(p=>p[1]))-12,y1=Math.max(...bp.map(p=>p[1]))+12;
let svg='<svg class="angleDiagram" viewBox="'+[x0,y0,x1-x0,y1-y0].join(' ')+'" role="img" aria-label="'+(v.kind==='parallel'?'Two marked parallel lines intersected by a transversal with angle labels':v.kind==='similar'?'Two triangles with corresponding angle measures':v.kind==='complex'?'Parallel lines with diagonal and perpendicular transversals, marked angles x, y and z':'Triangle with labeled angles and vertices')+'"><g transform="rotate('+rotation+')">'+shapes.join('')+'</g>'+labels.map(({p,t,c,size})=>{let [x,y]=transform(p);return '<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="middle" font-size="'+size+'" font-weight="600" fill="'+c+'">'+esc(t)+'</text>'}).join('')+'</svg>';
return svg+(v.angleMeasures?'<div class="angleExpressionKey" aria-label="Given angle measures">'+v.angleMeasures.map(([n,e])=>'<div><span>'+esc(n)+'</span><strong>'+rich(e)+'</strong></div>').join('')+'</div>':'');
}

function graph(q,s){return q.visual?geomSVG(q.visual):""}
window.Angles88={groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph,rich};
})();
