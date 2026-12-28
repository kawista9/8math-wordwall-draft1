(function(){
"use strict";
const standard="8.3A",names=[
["Understand equal corresponding-side ratios","Divide each pair of corresponding lengths in the same direction. The quotients agree because one figure is a scaled copy of the other."],
["Identify corresponding sides and vertices","Align the figures mentally or redraw them facing the same way. Trace around both figures in the same order."],
["Use angle markings and similarity statements","Matching angle arcs show congruent angles. In a similarity statement, vertices in the same position correspond."],
["Construct ratios of corresponding sides","Label larger sides with capital letters and smaller corresponding sides with the matching lowercase letters. Compare the intended sides."],
["Maintain consistent ratio order","Keep the same numerator and denominator roles on both sides of the equal sign."],
["Recognize equivalent proportions and correct errors","Check both the side correspondence and the order. Reversing both ratios works; reversing just one generally does not."],
["Extract similar figures from embedded geometry and real-world illustrations","Trace each complete figure, then sketch them separately and transfer the measurements before writing the proportion."]];
const groups=names.map((g,i)=>[standard+"."+String(i+1).padStart(2,"0"),...g]),skill=i=>groups[i-1][0];
const formats={single:"Multiple choice",multi:"Multiple selection",inline:"Inline choice / dropdown",drag:"Drag and drop / sorting"};
const glossary={"similar":"Same shape; corresponding angles are congruent and corresponding side lengths are proportional.","corresponding":"Matching positions on the two figures.","ratio":"A comparison of two quantities by division.","proportion":"An equation stating that two ratios are equal.","scale factor":"The multiplier from an original length to its corresponding new length.","congruent":"Having the same measure.","vertex":"A corner where two sides meet.","vertices":"Corners where sides meet.","numerator":"The top of a fraction.","denominator":"The bottom of a fraction.","embedded":"Contained within or overlapping another figure.","dilation":"A transformation that enlarges or reduces a figure by a scale factor.","hexagon":"A polygon with six sides.","pentagon":"A polygon with five sides.","quadrilateral":"A polygon with four sides."};
const num=x=>String(+x.toFixed(6)),tex=x=>"\\("+x+"\\)",fmt=x=>tex(num(x)),frac=(a,b)=>"\\frac{"+a+"}{"+b+"}",prop=(a,b,c,d)=>tex(frac(a,b)+"="+frac(c,d)),w=(value,reason,...codes)=>({value,reason,codes:codes.map(skill)});
function rand(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function unique(c,ws){let seen=new Set([c]);return ws.filter(o=>!seen.has(o.value)&&(seen.add(o.value),true))}
function mc(question,correct,wrong,explanation,hints,visual){let ws=unique(correct,wrong);if(ws.length<3)throw Error("Too few choices "+question);return{question,correct,wrong:ws.slice(0,3),explanation,hints,visual}}
function part(label,correct,wrong,code){let ws=unique(correct,wrong);return{label,correct,options:[correct,...ws.map(x=>x.value)],wrong:ws,code:skill(code)}}
function parts(question,ps,explanation,hints,visual){return{question,correct:ps.map(p=>p.correct),parts:ps,wrong:[],explanation,hints,visual}}
const polys={3:[[0,0],[4,0],[4,3]],4:[[0,0],[6,0],[6,4],[3,4]],5:[[0,0],[12,0],[12,3],[8,6],[0,6]],6:[[0,0],[24,0],[24,7],[12,12],[3,12],[0,8]]};
const sideLetters="ABCDEF",largeV="PQRSTU",smallV="JKLMNO",polyName={3:"triangles",4:"quadrilaterals",5:"pentagons",6:"hexagons"};
const hintBase=["Identify two corresponding sides. If the figures face different directions, mentally rotate them or sketch them separately.","Label the larger sides with capital letters and matching smaller sides with lowercase letters.","Check that the numerator and denominator positions stay consistent across both ratios."];
const orderReason="May have found matching sides but reversed only one comparison.";
const withinReason="May compare sides within each figure but change the order of the corresponding sides.";
const pairReason="May pair sides that do not correspond, even though the comparison direction appears consistent.";
function scene(i,seed,kind,n,mode){
 const r=rand((seed+1)*65537+(i+1)*8191),pick=a=>a[Math.floor(r()*a.length)];
 if(kind==="embedded"||kind==="context")n=3;
 n=n||pick([3,4,5,6]);let points=polys[n],base=points.map((p,j)=>Math.hypot(p[0]-points[(j+1)%n][0],p[1]-points[(j+1)%n][1]));
 let unit=pick([1,1.5,2,2.5,3]),small=base.map(x=>x*unit);
 // Each side measurement must identify exactly one side across BOTH figures.
 // Filter on the displayed values, not just raw floats, to avoid ambiguity after rounding.
 let factors=[1.25,1.5,1.75,2,2.25,2.5,3,4].filter(f=>new Set([...small,...small.map(x=>x*f)].map(num)).size===2*n);
 if(!factors.length)throw Error("No collision-free scale factor");
 let k=pick(factors),large=small.map(x=>x*k);
 let inds=shuffle(base.map((_,j)=>j),r),a=inds[0],b=inds.find(j=>Math.abs(base[j]-base[a])>0.01),c=inds.find(j=>j!==a&&j!==b);
 // Select unequal side lengths and avoid accidental equality of either erroneous cross product.
 if(Math.abs(small[a]*large[a]-small[b]*large[b])<1e-8)throw Error("equal sides");
 let turns=kind==="rotated"||kind==="angle"||kind==="named"?pick([1,2,3]):0,reflect=kind==="rotated"&&i%3===0;
 if(kind==="embedded"||kind==="context"){a=0;b=1;c=2;small=base.map(x=>x*unit);large=small.map(x=>x*k);}
 return {n,points,small,large,k,a,b,c,kind,mode,turns,reflect,unknown:mode==="numeric"&&i%3!==0,context:pick(["building","flagpole","tree"]),marks:kind==="angle"||kind==="rotated"&&i%2===0};
}
function seg(f,j,n){let v=f==="L"?largeV:smallV;return v[j]+v[(j+1)%n]}
function side(s,f,j,mode=s.mode){if(mode==="letters")return f==="L"?sideLetters[j]:sideLetters[j].toLowerCase();if(mode==="named")return seg(f,j,s.n);if(s.unknown&&f==="S"&&j===s.b)return "x";return num((f==="L"?s.large:s.small)[j])}
function vis(s,opts={}){return{similar:{...s,...opts}}}
function intro(s){if(s.kind==="context")return "The diagram shows a "+s.context+" and a shorter upright object. The slanted segment and the ground form two similar right triangles. ";if(s.kind==="embedded")return "The two right triangles shown are similar. ";if(s.mode==="named")return "Figure "+largeV.slice(0,s.n)+" is similar to figure "+smallV.slice(0,s.n)+". ";return "The two "+polyName[s.n]+" shown are similar. "}
function explain(s){return "Matching sides are proportional. For these two pairs, "+prop(side(s,"L",s.a),side(s,"S",s.a),side(s,"L",s.b),side(s,"S",s.b))+". Reversing both fractions or comparing the same two sides within each figure also works."}
function ratioItems(s,mode=s.mode){
 let A=side(s,"L",s.a,mode),a=side(s,"S",s.a,mode),B=side(s,"L",s.b,mode),b=side(s,"S",s.b,mode);
 let good=[prop(A,a,B,b),prop(a,A,b,B),prop(A,B,a,b),prop(B,A,b,a)];
 let bad=[w(prop(A,a,b,B),orderReason,5),w(prop(a,b,B,A),withinReason,5),w(prop(A,b,B,a),pairReason,2,4),w(prop(A,b,a,B),"May mix both correspondence and comparison direction.",4,5),w(prop(B,b,a,A),orderReason,5),w(prop(a,A,B,b),orderReason,5)];
 // Every displayed proportion uses the same four distinct side identities; test symbolic values too.
 let C=side(s,"L",s.c,mode),c=side(s,"S",s.c,mode); let values={[A]:s.large[s.a],[a]:s.small[s.a],[B]:s.large[s.b],[b]:s.small[s.b],[C]:s.large[s.c],[c]:s.small[s.c]}; bad.splice(3,0,w(prop(A,a,B,c),"May choose a nearby side instead of the corresponding side.",2,4));
 let parsed=q=>{let v=[...q.matchAll(/\\frac\{([^}]+)\}\{([^}]+)\}/g)].flatMap(m=>[m[1],m[2]]);return v.length===4?Math.abs(values[v[0]]*values[v[3]]-values[v[1]]*values[v[2]])<1e-7:false};
 // Numeric overlap can make a wrong arrangement accidentally true; remove it.
 bad=bad.filter(x=>!parsed(x.value));return {good:[...new Set(good)],bad,parsed,A,a,B,b};
}
function ratioQ(s,style=0){let z=ratioItems(s),correct=z.good[style%z.good.length],wrong=style===1?[...z.bad.filter(x=>x.codes.length===1),...z.bad]:style===2?[...z.bad.filter(x=>x.codes.includes(skill(4))),...z.bad]:[...z.bad];return mc(intro(s)+"Which proportion must be true?",correct,wrong,explain(s),hintBase,vis(s))}
function concept(s){s={...s,unknown:false,mode:"numeric",turns:0,reflect:false};let A=s.large[s.a],a=s.small[s.a],B=s.large[s.b],b=s.small[s.b],k=s.k;return parts("Divide the larger side length by its corresponding smaller side length. Compare the two results.",[part(tex(frac(num(A),num(a))),fmt(k),[w(fmt(1/k),"May reverse the comparison direction.",5),w(fmt(A-a),"May subtract instead of divide.",1)],1),part(tex(frac(num(B),num(b))),fmt(k),[w(fmt(1/k),"May reverse the comparison direction.",5),w(fmt(B-b),"May subtract instead of divide.",1)],1),part("Why do these ratios agree?","The same scale factor multiplies every corresponding side.",[w("The figures have the same side lengths.","Confuses similar and congruent.",1),w("Every pair of side lengths has the same difference.","Uses addition rather than multiplication.",1)],1)],"Both quotients equal "+fmt(k)+". The same multiplier relates all corresponding lengths.",hintBase,vis(s))}
function label(s){s={...s,unknown:false,mode:"numeric",turns:0,reflect:false};let a=s.a,b=s.b;return parts("Use capital letters for the larger figure and matching lowercase letters for the smaller figure. Label the requested smaller sides.",[a,b].map(j=>part("The smaller side of length "+fmt(s.small[j])+" corresponds to the larger side labeled "+sideLetters[j]+". Choose its label.",sideLetters[j].toLowerCase(),[w(sideLetters[(j+1)%s.n].toLowerCase(),"May mismatch corresponding sides.",2),w(sideLetters[j],"May not distinguish the larger and smaller figures.",4),w(sideLetters[(j+2)%s.n].toLowerCase(),"May mismatch corresponding sides.",2)],2)),"The same letter identifies corresponding sides; case distinguishes the figures.",hintBase,vis(s,{labelLarge:true}))}
function correspond(s){s={...s,mode:"named"};let correct=tex(seg("S",s.a,s.n)),wrong=[...Array(s.n).keys()].filter(j=>j!==s.a).map(j=>w(tex(seg("S",j,s.n)),pairReason,2,3));wrong.push(w(tex(seg("L",s.a,s.n)),"May select the original side instead of its corresponding side.",2));return mc(intro(s)+"Which side of the smaller figure corresponds to "+tex(seg("L",s.a,s.n))+"?",correct,wrong,"The matching vertex positions in the similarity statement identify "+correct+". Matching angle markings, when shown, also help align the figures.",hintBase,vis(s))}
function markings(s){s={...s,mode:"named",marks:true};return mc(intro(s)+"What do matching angle arc markings communicate?","The marked angles have equal measures.",[w("The marked angles have equal side lengths.","Confuses angle measures with lengths.",3),w("All side lengths are equal.","Confuses similarity and congruence.",1,3),w("The figures must face the same direction.","Confuses orientation with similarity.",2,3)],"Matching angle markings show congruent angles. Use them to identify corresponding vertices and orient the figures.",hintBase,vis(s))}
function letterRatio(s,style=0){s={...s,mode:"letters",turns:0,reflect:false};return ratioQ(s,style)}
function complete(s){s={...s,mode:"letters",turns:0,reflect:false};let z=ratioItems(s);return parts("Complete each proportion. Use the same comparison pattern in the second fraction.",[
part(tex(frac(z.A,z.a)+"=")+" Complete the second fraction.",tex(frac(z.B,z.b)),[w(tex(frac(z.b,z.B)),orderReason,5),w(tex(frac(z.B,z.a)),pairReason,4)],5),
part(tex(frac(z.a,z.b)+"=")+" Complete the second fraction.",tex(frac(z.A,z.B)),[w(tex(frac(z.B,z.A)),withinReason,5),w(tex(frac(z.A,z.b)),pairReason,4)],5)
],explain(s),hintBase,vis(s))}
function sort(s){s={...s,mode:"letters",turns:0,reflect:false};let z=ratioItems(s),good=z.good.slice(0,3),bad=z.bad.slice(0,3);let cards=shuffle([...good.map(label=>({label,correct:"Must be true"})),...bad.map(x=>({label:x.value,correct:"Not necessarily true",signal:x}))],rand(s.n*89+s.a*13+s.b));let opts=["Must be true","Not necessarily true"];let ps=cards.map(p=>({...p,options:opts,code:skill(6),wrong:[w(opts.find(x=>x!==p.correct),p.signal?.reason||"May reject an equivalent valid proportion.",...(p.signal?.codes.map(x=>+x.slice(-2))||[6]))]}));return {...parts("Sort each proportion according to whether it must be true for the corresponding sides.",ps,explain(s),hintBase,vis(s)),options:opts}}
function multi(s){s={...s,mode:"letters",turns:0,reflect:false};let z=ratioItems(s),good=z.good,bad=z.bad.slice(0,3);return{question:"Select all proportions that must be true.",correct:good,options:[...good,...bad.map(x=>x.value)],wrong:bad,explanation:"All four valid arrangements maintain corresponding side order; switching both ratios is valid.",hints:hintBase,visual:vis(s)}}
function repair(s){s={...s,mode:"letters",turns:0,reflect:false};let z=ratioItems(s);return mc("A learner wrote "+prop(z.A,z.a,z.b,z.B)+". Which change corrects the proportion while keeping the first fraction exactly the same?",prop(z.A,z.a,z.B,z.b),[w(prop(z.A,z.a,z.b,z.B),orderReason,5),w(prop(z.A,z.a,z.B,z.a),pairReason,4),w(prop(z.A,z.a,z.A,z.b),pairReason,4)],"Keep the first ratio large to small. Change the second ratio to compare the corresponding large side to the smaller side.",hintBase,vis(s))}
function extract(s){s={...s,unknown:false,mode:"numeric"};return parts(intro(s)+"Identify the measurements of each complete triangle before writing a proportion.",[part("Base of smaller triangle",fmt(s.small[0]),[w(fmt(s.large[0]),"May use the full base instead of the smaller base.",7),w(fmt(s.small[1]),"May confuse base and height.",7)],7),part("Base of larger triangle",fmt(s.large[0]),[w(fmt(s.small[0]),"May use only part of the full base.",7),w(fmt(s.large[0]-s.small[0]),"May use only the portion outside the smaller triangle.",7)],7),part("Which ratio compares the larger height to the smaller height?",tex(frac(num(s.large[1]),num(s.small[1]))),[w(tex(frac(num(s.small[1]),num(s.large[1]))),orderReason,5),w(tex(frac(num(s.large[0]),num(s.small[1]))),pairReason,4)],4)],"Sketch each complete triangle separately. Use the whole base of each and its corresponding height.",hintBase,vis(s))}
const templates=[],diagnosticTemplates=[];
function add(code,title,format,kind,factory,n,mode="numeric",diag=false){let bank=diag?diagnosticTemplates:templates;bank.push({id:standard+(diag?"-D":"-P")+String(bank.length+1).padStart(2,"0"),code:skill(code),group:code,title,format,kind,n,mode,stimulus:({aligned:"Aligned figures",rotated:"Differently oriented figures",angle:"Angle markings",named:"Similarity statements",embedded:"Embedded figures",context:"Real-world illustrations"})[kind],factory})}
const p=(...x)=>add(...x),d=(code,title,kind,factory,n,mode="numeric")=>add(code,title,"single",kind,factory,n,mode,true);
p(1,"Compare numerical ratios","inline","aligned",concept,3);p(1,"Compare scale factors with quadrilaterals","inline","aligned",concept,4);p(1,"Compare ratios for pentagons","inline","aligned",concept,5);p(1,"Identify an equal proportion","single","aligned",ratioQ,6);
p(2,"Label corresponding sides","inline","aligned",label,3);p(2,"Label matching quadrilateral sides","inline","aligned",label,4);p(2,"Match sides after rotating","single","rotated",correspond,4,"named");p(2,"Match sides of rotated hexagons","single","rotated",correspond,6,"named");
p(3,"Read matching angle marks","single","angle",markings,4,"named");p(3,"Use angle markings and vertex order","single","angle",correspond,6,"named");p(3,"Interpret the similarity statement","single","named",correspond,5,"named");p(3,"Compare named sides","single","named",ratioQ,5,"named");
p(4,"Write a letter ratio","single","aligned",letterRatio,3,"letters");p(4,"Build corresponding ratios","inline","aligned",complete,4,"letters");p(4,"Transfer the strategy to numbers","single","aligned",s=>ratioQ(s,2),4);p(4,"Use numerical sides after rotating","single","rotated",s=>ratioQ(s,2),5);
p(5,"Maintain order with uppercase and lowercase","single","aligned",s=>letterRatio(s,1),3,"letters");p(5,"Complete ratio order","inline","aligned",complete,3,"letters");p(5,"Identify consistent direction","single","aligned",s=>ratioQ(s,1),3);p(5,"Identify consistent within-figure order","single","aligned",s=>ratioQ(s,3),4);p(5,"Handle a rotated figure","single","rotated",s=>ratioQ(s,1),4);
p(6,"Sort true and not necessarily true proportions","drag","aligned",sort,4,"letters");p(6,"Select all equivalent proportions","multi","aligned",multi,5,"letters");p(6,"Correct an invalid proportion","single","aligned",repair,4,"letters");p(6,"Evaluate proportions using named sides","single","named",ratioQ,6,"named");
p(7,"Separate embedded triangles","inline","embedded",extract,3);p(7,"Extract figures from a real-world illustration","inline","context",extract,3);p(7,"Construct the proportion from nested figures","single","embedded",ratioQ,3);p(7,"Construct a real-world proportion","single","context",ratioQ,3);p(7,"Compare corresponding legs in a picture","single","context",s=>ratioQ(s,1),3);
// Independent diagnostic: all released-style questions require identifying a proportion, with no supplemental labels.
d(1,"Equal corresponding ratios","aligned",ratioQ,3);d(1,"Proportional quadrilateral side lengths","aligned",s=>ratioQ(s,2),4);
d(2,"Rotated quadrilaterals","rotated",s=>ratioQ(s,2),4);d(2,"Rotated pentagons","rotated",s=>ratioQ(s,2),5);d(2,"Reflected or rotated hexagons","rotated",s=>ratioQ(s,2),6);
d(3,"Marked angles on rotated polygons","angle",ratioQ,4);d(3,"Named pentagons","named",ratioQ,5,"named");d(3,"Named hexagons with congruent angles","angle",ratioQ,6,"named");
d(4,"Select corresponding numerical sides","rotated",s=>ratioQ(s,2),4);d(4,"Matching named sides","named",s=>ratioQ(s,2),5,"named");d(4,"Numerical pentagon side lengths","aligned",s=>ratioQ(s,2),5);
d(5,"Triangles: consistent ratio order","aligned",s=>ratioQ(s,1),3);d(5,"Triangles: compare within each figure","aligned",s=>ratioQ(s,3),3);d(5,"Quadrilaterals: maintain comparison direction","aligned",s=>ratioQ(s,1),4);d(5,"Rotated figures: consistent direction","rotated",s=>ratioQ(s,1),4);
d(6,"Recognize a valid reciprocal arrangement","named",s=>ratioQ(s,1),6,"named");d(6,"Identify a valid within-figure comparison","angle",s=>ratioQ(s,3),5,"named");
d(7,"Embedded triangles","embedded",ratioQ,3);d(7,"Real-world illustration","context",ratioQ,3);d(7,"Real-world nested right triangles","context",s=>ratioQ(s,1),3);
const variantsPerTemplate=24;
function generate(t,i,seed,ind=false){let idx=(ind?diagnosticTemplates:templates).indexOf(t),s=scene(i+idx*31,seed+(ind?947:0),t.kind,t.n,t.mode),q=t.factory(s),v=q.visual.similar;return{...q,hints:ind?[]:q.hints,id:t.id+"-V"+i+"-"+seed,template:t,code:t.code,format:t.format,stimulus:t.stimulus,tags:[...new Set([t.stimulus,v.mode==="named"?"Named sides":v.mode==="letters"?"Supplemental lettering":"Numerical side lengths",polyName[v.n],...(v.marks?["Angle markings"]:[]),...(v.mode==="named"?["Similarity statements"]:[]),...(["context","embedded"].includes(v.kind)?["Embedded figures"]:[])]) ]}}
const make=(t,i,seed=0)=>generate(t,i,seed),makeDiagnostic=(t,i,seed=0)=>generate(t,i,seed,true);

const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const termRegex=new RegExp("\\b("+Object.keys(glossary).sort((a,b)=>b.length-a.length).join("|")+")\\b","gi");
function rich(s,support=false){return String(s??"").split(/(\\\([\s\S]*?\\\))/g).map(p=>p.startsWith("\\(")?(()=>{try{return '<span class="math">'+katex.renderToString(p.slice(2,-2),{throwOnError:false})+'</span>'}catch{return esc(p)}})():support?esc(p).replace(termRegex,m=>'<button class="term" type="button" data-term="'+esc(m.toLowerCase())+'">'+m+'</button>'):esc(p)).join("")}
function uniq(a){return [...new Set(a)]}
function score(q,response){let wrong=q.wrong||[];if(response===null)return{correct:false,signals:[],unanswered:true};if(q.format==="entry"){let m=String(response).trim().replace(/−/g,"-").match(/^([+-]?\d+(?:\.\d+)?)(?:\s*\/\s*([+-]?\d+))?$/),val=m?Number(m[1])/(m[2]?Number(m[2]):1):NaN;return{correct:Number.isFinite(val)&&Math.abs(val-q.numeric[0]/q.numeric[1])<1e-9,signals:Number.isFinite(val)?(q.wrong||[]).filter(w=>w.value===fmt(val)).flatMap(w=>w.codes):[]}}
if(q.format==="graph"){return scoreBuilder(q,response)}
if(q.parts){let parts=q.parts.map((p,i)=>({correct:p.correct===response[i],code:p.code,response:response[i],expected:p.correct}));return{correct:parts.every(p=>p.correct),signals:uniq(parts.flatMap((p,i)=>p.correct?[]:(q.parts[i].wrong?.find(w=>w.value===p.response)?.codes|| (p.response===null?[]:[p.code])))),parts}}
if(q.format==="multi"){return{correct:response.length===q.correct.length&&q.correct.every(x=>response.includes(x)),signals:uniq(wrong.filter(w=>response.includes(w.value)).flatMap(w=>w.codes||[])),partial:response.some(x=>q.correct.includes(x)),matched:q.correct.filter(x=>response.includes(x)).length}}
let w=wrong.find(w=>w.value===response);return{correct:response===q.correct,signals:w?.codes||[],reason:w?.reason||""}}
function diagramPair(v,s={}){
 let embedded=["embedded","context"].includes(v.kind);
 let svg=(w,h,body,desc)=>'<svg class="similarDiagram" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(desc)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
 let stroke='#152b48',fill='#e8f0f7';
 let txt=(x,y,val,opts='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="middle" font-size="11.5" fill="'+stroke+'" stroke="#f7fafc" stroke-width="2.5" paint-order="stroke" '+opts+'>'+esc(val)+'</text>';
 let shape=(f)=>{let n=v.n,turn=f==="S"?((v.turns+(s.turn||0))%4):0,reflect=f==="S"&&v.reflect&&!s.unreflect,theta=turn*Math.PI/2;
 let pts=v.points.map(([x,y])=>{y=-y;if(reflect)x=-x;return[x*Math.cos(theta)-y*Math.sin(theta),x*Math.sin(theta)+y*Math.cos(theta)]}),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
 let factor=(f==="L"?126:92)/Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));pts=pts.map(([x,y])=>[108+(x-cx)*factor,105+(y-cy)*factor]);
 let center=pts.reduce((acc,p)=>[acc[0]+p[0]/n,acc[1]+p[1]/n],[0,0]),out='<polygon points="'+pts.map(p=>p.join(",")).join(" ")+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.8" stroke-linejoin="round"/>';
 for(let j=0;j<n;j++){let p=pts[j],q=pts[(j+1)%n],pr=pts[(j+n-1)%n],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2],dx=q[0]-p[0],dy=q[1]-p[1],h=Math.hypot(dx,dy),nx=dy/h,ny=-dx/h;if((mid[0]-center[0])*nx+(mid[1]-center[1])*ny<0){nx=-nx;ny=-ny}
  if(v.mode!=="named"){let label=side(v,f,j);if(v.labelLarge&&f==="L")label=sideLetters[j]+": "+label;out+=txt(mid[0]+nx*15,mid[1]+ny*15,label);}
  if(v.mode==="named"||v.marks){let ux=p[0]-center[0],uy=p[1]-center[1],dist=Math.hypot(ux,uy)||1;out+=txt(p[0]+ux/dist*14,p[1]+uy/dist*14,(f==="L"?largeV:smallV)[j],'font-weight="700"');}
  if(v.marks&&(j===1||j===3&&n>3)){let unit=(a,b)=>{let d=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/d,(b[1]-a[1])/d]};let [u,z]=[unit(p,pr),unit(p,q)];for(let k=0;k<(j===1?1:2);k++){let rr=10+k*4,start=[p[0]+u[0]*rr,p[1]+u[1]*rr],end=[p[0]+z[0]*rr,p[1]+z[1]*rr],c=[p[0]+(u[0]+z[0])*rr*.82,p[1]+(u[1]+z[1])*rr*.82];out+='<path d="M'+start.join(" ")+' Q'+c.join(" ")+' '+end.join(" ")+'" fill="none" stroke="'+stroke+'" stroke-width="1.2"/>'}}
 }
 return svg(216,210,out,(f==="L"?"Larger":"Smaller")+" "+polyName[v.n].slice(0,-1)+": "+Array.from({length:n},(_,j)=>v.mode==="named"?seg(f,j,n):side(v,f,j)).join(", "));
 };
 if(embedded&&!s.separate){let x0=32,y=170,H=110,X=165,x=x0+(X-x0)/v.k,sy=y-H/v.k;
 let body='<path d="M'+x0+' '+y+'H'+X+'V'+(y-H)+'Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.8"/><path d="M'+x+' '+y+'V'+sy+'" stroke="'+stroke+'" stroke-width="1.8"/>';
 // Real-world objects are kept outside the mathematical measurements and lines.
 if(v.kind==="context"){let h=H;if(v.context==="building"){body+='<rect x="'+X+'" y="'+(y-h)+'" width="80" height="'+h+'" fill="#e7edf3" stroke="'+stroke+'"/>';for(let row=0;row<3;row++)for(let col=0;col<2;col++)body+='<rect x="'+(X+12+col*34)+'" y="'+(y-h+14+row*30)+'" width="18" height="18" fill="#fff" stroke="#879caf"/>'}else if(v.context==="flagpole"){body+='<path d="M'+X+' '+(y-h)+'h48l-8 14h-40Z" fill="#e9bb43" stroke="'+stroke+'"/>'}else body+='<path d="M'+X+' '+y+'v-'+(h-22)+'" stroke="#80613e" stroke-width="5"/><circle cx="'+(X+6)+'" cy="'+(y-h+18)+'" r="21" fill="#c6dfd0" stroke="#325a45"/>';
 body+='<circle cx="'+(x+7)+'" cy="'+(sy+6)+'" r="4" fill="'+stroke+'"/><path d="M'+(x+7)+' '+(sy+10)+'V'+(y-9)+'m0 9l-4 9m4 -9l4 9" stroke="'+stroke+'" stroke-width="2" fill="none"/>'}
 body+='<path d="M'+(X-8)+' '+y+'v-8h8 M'+(x-6)+' '+y+'v-6h6" fill="none" stroke="'+stroke+'"/>';
 const dim=(a,b,Y,label)=>'<path d="M'+a+' '+(Y-4)+'v8M'+b+' '+(Y-4)+'v8M'+a+' '+Y+'H'+b+'" stroke="'+stroke+'" stroke-width="1" fill="none"/>'+txt((a+b)/2,Y+12,label);
 body+=dim(x0,x,181,side(v,"S",0)+" ft")+dim(x0,X,207,side(v,"L",0)+" ft")+txt(x+26,(sy+y)/2,side(v,"S",1)+" ft")+txt(X+((v.kind==="context"&&v.context==="building")?100:35),y-H/2,side(v,"L",1)+" ft");
 if(v.kind==="context")body+=txt(154,17,v.context[0].toUpperCase()+v.context.slice(1)+' and shorter object','font-weight="700"');
 return '<div class="contextDiagram">'+svg(300,228,body,"Two nested right triangles. Small base "+side(v,"S",0)+", small height "+side(v,"S",1)+", large base "+side(v,"L",0)+", large height "+side(v,"L",1))+'</div><p class="muted diagramNote">Not drawn to scale.</p>';
 }
 return '<div class="similarPair"><div><strong>Larger figure</strong>'+shape("L")+'</div><div><strong>Smaller figure</strong>'+shape("S")+'</div></div><p class="muted diagramNote">Not drawn to scale.</p>';
}

function graph(q,s){return q.visual?.similar?'<div class="figureWrap">'+diagramPair(q.visual.similar,{})+'</div>':""}
window.Similar83={groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph,rich};
})();
