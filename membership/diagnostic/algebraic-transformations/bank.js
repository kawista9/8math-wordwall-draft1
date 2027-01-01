"use strict";
const standard="8.10C",names=[
["Read and plot ordered pairs","Give an unmarked four-quadrant plane and coordinates. Plot each vertex, read another learner's points, then verify x first and y second."],
["Connect horizontal and vertical movement to coordinates","Draw left/right on the x-axis and up/down on the y-axis. Use a tabletop grid and slide one point."],
["Choose the correct translation operation","Use a number line: right/up increases, left/down decreases. Apply the actual slide, then write the rule."],
["Distinguish reflections across the axes","Perform both reflections with a transparent overlay. Notice horizontal change across the y-axis and vertical change across the x-axis."],
["Preserve perpendicular distance in a reflection","Count units from the original vertex to the mirror axis, then the same distance on the other side. Repeat for each vertex."],
["Differentiate transformation families","Use mixed transformation cards. Perform a slide, flip and turn. Compare their rules and their effects; don't rely on one point alone."],
["Apply rotation coordinate order and signs","Use the Rotation Tango: every quarter turn alternates coordinate order. Perform the turn on a transparent overlay and track each original coordinate's sign."],
["Interpret rotation direction and equivalent turns","Rotate the same cutout 90° clockwise and 270° counterclockwise. Compare final positions. Repeat 180° and 360° in both directions."],
["Predict the resulting quadrant","Use the teacher-only quadrant reference. Choose a nonzero example point, apply every rule, then identify the quadrant."],
["Interpret transformation vocabulary","Unpack vertex, ordered pair, pre-image, image, same set and NOT. Have learners point to each term on a diagram before answering."],
["Compare the entire set of vertices","Use a centered square. Transform all vertices, then compare the set of positions instead of requiring each named vertex to stay in place."]
];
const groups=names.map((g,i)=>[standard+"."+String(i+1).padStart(2,"0"),...g]),skill=i=>groups[i-1][0];
const formats={single:"Multiple choice",multi:"Multiple selection",inline:"Inline choice / dropdown",match:"Match table grid",perform:"Plot and compare"};
const glossary={"pre-image":"The original figure before a transformation.","image":"The figure after a transformation.","vertices":"Corner points of a figure.","vertex":"A corner point of a figure.","ordered pair":"Two coordinates written (x, y). x describes horizontal position and y describes vertical position.","coordinate pairs":"Ordered pairs of x- and y-coordinates.","corresponding":"Matching parts of the pre-image and image.","translation":"A slide that moves every point the same distance and direction.","reflection":"A flip across a line; each point and its image are the same perpendicular distance from that line.","rotation":"A turn about a fixed point.","dilation":"A change of scale about a center.","quadrant":"One of four regions separated by the coordinate axes.","clockwise":"The direction in which the hands of a clock move.","counterclockwise":"The direction opposite the hands of a clock.","origin":"The point (0, 0).","algebraic rule":"A rule that describes how coordinates change.","same set":"All the same coordinate pairs, even when the vertex names trade positions.","perpendicular":"Meeting at a right angle."};
const num=x=>String(+x.toFixed(4)),tex=x=>"\\("+String(x)+"\\)",pri=s=>s.letters.join(""),im=s=>s.letters.map(x=>x+"′").join(""),vtx=(s,j,p=false)=>s.letters[j]+(p?"′":""),point=p=>tex("("+p.join(",")+")"),key=p=>p.join(",");
function rand(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const types=["Translation","Reflection","Rotation"],add=(x,n)=>n===0?x:x+(n>0?"+"+n:n);
const defs={
tx:{type:0},rx:{type:1,axis:0},ry:{type:1,axis:1},cw:{type:2,angle:-90},ccw:{type:2,angle:90},half:{type:2,angle:180},full:{type:2,angle:360}
};
function scene(i,seed,kind,force){
 let r=rand(seed+71*i),pick=a=>a[Math.floor(r()*a.length)],type=force??pick(["tx","rx","ry","cw","ccw","half","full"]),shape=i%3;
 let base=[[[1,1],[4,2],[2,5]],[[1,1],[5,1],[4,4],[1,3]],[[1,1],[4,1],[5,3],[3,5],[1,4]]][shape];
 let sx=pick([-1,1]),sy=pick([-1,1]),dx=pick([-4,-3,-2,-1,1,2,3,4]),dy=pick([-3,-2,-1,1,2,3]),vx=pick([-1,0,0,1]),vy=pick([-1,0,0,1]);
 if(i%4===0)dy=0;if(i%4===1)dx=0;
 let pre=base.map(([x,y])=>[x*sx+vx,y*sy+vy]);let s={...defs[type],kind,key:type,shape:["triangle","quadrilateral","pentagon"][shape],pre,letters:pick(["ABCDE","PQRST","JKLMN","VWXYZ"]).slice(0,pre.length).split(""),dx,dy};
 if(s.type===2){s.clockwise=pick([true,false]);let norm=(s.angle+360)%360;s.degrees=norm===0?360:s.clockwise?(360-norm)%360:norm;s.angle=(s.clockwise?-1:1)*s.degrees}
 s.img=transform(s,1);return s;
}
function transform(s,t){return s.pre.map(([x,y])=>{if(s.type===0)return[x+t*s.dx,y+t*s.dy];if(s.type===1)return s.axis===0?[x,y*(1-2*t)]:[x*(1-2*t),y];let a=s.angle*Math.PI/180*t;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)].map(v=>t===1?Math.round(v):v)})}
function withType(s,k){let v={...s,...defs[k],key:k};if(v.type===2){v.clockwise=v.angle<0;v.degrees=Math.abs(v.angle)}v.img=transform(v,1);return v}
const norm=s=>(s.angle%360+360)%360;
const ruleCoords=s=>s.type===0?add("x",s.dx)+","+add("y",s.dy):s.type===1?s.axis===0?"x,-y":"-x,y":({0:"x,y",90:"-y,x",180:"-x,-y",270:"y,-x"})[norm(s)];
const rule=s=>tex("(x,y)\\rightarrow("+ruleCoords(s)+")");
const ruleStr=(a)=>tex("(x,y)\\rightarrow("+a+")");
const action=s=>s.type===0?"translated "+[s.dx?Math.abs(s.dx)+" units "+(s.dx>0?"right":"left"):"",s.dy?Math.abs(s.dy)+" units "+(s.dy>0?"up":"down"):""].filter(Boolean).join(" and "):s.type===1?"reflected across the "+(s.axis===0?"x":"y")+"-axis":"rotated "+s.degrees+"° "+(s.clockwise?"clockwise":"counterclockwise")+" about the origin";
const actionLabel=s=>action(s).replace(/^./,c=>c.toUpperCase());
const reason=s=>s.type===0?"Every vertex moves "+[s.dx?Math.abs(s.dx)+" units "+(s.dx>0?"right":"left"):"",s.dy?Math.abs(s.dy)+" units "+(s.dy>0?"up":"down"):""].filter(Boolean).join(" and ")+".":s.type===1?(s.axis===0?"The reflection makes a vertical change: x stays the same and the y-coordinate reverses sign.":"The reflection makes a horizontal change: y stays the same and the x-coordinate reverses sign.")+" Each point is the same perpendicular distance from the mirror axis.":norm(s)===0?"A 360° rotation is a full turn. Each vertex returns to its starting position.":norm(s)===180?"A 180° turn keeps the coordinate order and reverses both signs.":"A quarter-turn or three-quarter-turn switches coordinate order. Perform the turn to track the sign of each original coordinate.";
const equivalent=s=>s.type!==2?"":norm(s)===0?"Remember: 360 degrees clockwise and 360 degrees counterclockwise are both one complete turn.":norm(s)===180?"Remember: 180 degrees clockwise produces the same result as 180 degrees counterclockwise.":norm(s)===90?"Remember: 90 degrees counterclockwise produces the same result as 270 degrees clockwise.":"Remember: 90 degrees clockwise produces the same result as 270 degrees counterclockwise.";
const hintsFor=s=>s.type===0?["Sketch a number line. Left and right affect x; up and down affect y.","Right and up increase the coordinate; left and down decrease it.","Perform the same slide for every vertex."]:s.type===1?["Count the perpendicular distance from a vertex to the mirror axis.","Count that same number of units on the other side. The coordinate along the mirror axis stays unchanged.",s.axis===1?"A reflection across the y-axis causes horizontal change, so the x-coordinate reverses sign.":"A reflection across the x-axis causes vertical change, so the y-coordinate reverses sign."]:[equivalent(s),"Try the Rotation Tango: after one quarter-turn the coordinate order switches; after two it returns. Perform the turn on graph paper.",norm(s)===0?"One full turn returns every vertex to its starting point.":"Track each original coordinate through the turn and observe its sign in the new position."];
const w=(value,reason,...codes)=>({value,reason,codes:codes.map(skill)}),visual=(s,ind,staticMode="pre",interactive=false)=>({transformation:s,static:staticMode,interactive:!ind&&interactive});
function mc(question,correct,wrong,explanation,hints,visual=null){return{question,correct,wrong,explanation,hints,visual}}
function part(label,correct,wrong,c){return{label,correct,options:[correct,...wrong.map(x=>x.value)],wrong,code:skill(c)}}
function parts(question,ps,explanation,hints,visual=null){return{question,correct:ps.map(p=>p.correct),parts:ps,wrong:[],options:[...new Set(ps.flatMap(p=>p.options))],explanation,hints,visual}}
const quadNames=["Quadrant I","Quadrant II","Quadrant III","Quadrant IV"];
function quadrant([x,y]){return x===0||y===0?"On an axis":quadNames[x>0?(y>0?0:3):(y>0?1:2)]}
function coordinateChoices(p){let [x,y]=p;return [...new Set([[y,x],[-x,y],[x,-y],[-x,-y],[x+1,y],[x,y+1],[x-1,y],[x,y-1],[y,-x]].map(key))].filter(a=>a!==key(p)).slice(0,3).map(a=>point(a.split(",").map(Number)))}
function readPoint(s,ind){let j=Math.abs(s.dx+s.dy)%s.pre.length,p=s.pre[j];return mc("What are the coordinates of vertex "+s.letters[j]+"?",point(p),coordinateChoices(p).map(a=>w(a,"Move horizontally to x first, then vertically to y.",1)),"Read x first and y second: "+point(p)+".",["Start at the origin.","Move horizontally first. Then move vertically.","Read the x-coordinate followed by the y-coordinate."],visual(s,ind))}
function ruleQuestion(s,ind,group,graph=false){let correct=rule(s),alts=s.type===0?[ruleStr(add("x",-s.dx)+","+add("y",-s.dy)),ruleStr(add("x",s.dy)+","+add("y",s.dx)),ruleStr(add("x",-s.dy)+","+add("y",s.dx)),ruleStr("-x,y"),ruleStr("x,-y")]:s.type===1?[ruleStr(s.axis===0?"-x,y":"x,-y"),ruleStr("-x,-y"),ruleStr("y,x"),ruleStr("y,-x")]:[ruleStr("x,-y"),ruleStr("-x,y"),ruleStr("y,x"),ruleStr(norm(s)===90?"y,-x":"-y,x"),ruleStr("-x,-y"),ruleStr("x,y")];
 let wrong=[...new Set(alts)].filter(a=>a!==correct).slice(0,3).map(a=>w(a,"Perform the transformation and track the coordinate positions and signs.",group));
 return mc("The "+s.shape+" "+pri(s)+" is "+action(s)+". Which algebraic rule describes this transformation?",correct,wrong,reason(s)+" "+correct,hintsFor(s),graph?visual(s,ind,"pre",!ind):null)}
function imagePoint(s,ind,group,asRule=false){let j=Math.abs(s.dx+s.dy)%s.pre.length,p=s.pre[j],z=s.img[j];return mc("Vertex "+s.letters[j]+" is at "+point(p)+". Apply "+(asRule?rule(s):"the transformation: "+action(s))+". What are the coordinates of "+vtx(s,j,true)+"?",point(z),coordinateChoices(z).map(a=>w(a,"Plot the original point and perform the given transformation.",group)),reason(s)+" The image vertex is "+point(z)+".",hintsFor(s),null)}
function classify(s,ind){let c=types[s.type];return mc("Which transformation is represented by "+rule(s)+"?",c,[...types,"Dilation"].filter(x=>x!==c).map(x=>w(x,"Apply the rule to an example figure and observe the motion.",6)),c+". "+reason(s),hintsFor(s),null)}
function graphMatch(s,ind){let wrongKeys=["tx","rx","ry","cw","ccw","half"].filter(x=>x!==s.key),all=[s,...wrongKeys.map(k=>withType(s,k))],seen=new Set(),opts=[];for(let v of all){let k=v.img.map(key).join(";");if(seen.has(k))continue;seen.add(k);opts.push(v);if(opts.length===4)break}let bound=Math.max(6,...opts.flatMap(v=>[...v.pre,...v.img]).map(p=>Math.ceil(Math.hypot(...p))))+1;opts.forEach(v=>v.boundOverride=bound);let opt=v=>"graph:"+v.key;return {...mc("The "+s.shape+" shown is transformed using "+rule(s)+". Which graph shows "+im(s)+"?",opt(s),opts.slice(1).map(v=>w(opt(v),"Apply the rule to every labeled vertex. A change of quadrant alone does not prove a rotation or reflection.",6,4)),reason(s),hintsFor(s),visual(s,ind)),graphChoices:Object.fromEntries(opts.map(v=>[opt(v),v]))}}
function axisDistance(s,ind){let j=Math.abs(s.dx)%s.pre.length,p=s.pre[j],v=s.axis===0?Math.abs(p[1]):Math.abs(p[0]);if(v===0){j=s.pre.findIndex(a=>a[s.axis===0?1:0]!==0);p=s.pre[j];v=Math.abs(p[s.axis===0?1:0])}return mc("Vertex "+s.letters[j]+" is at "+point(p)+". It is reflected across the "+(s.axis===0?"x":"y")+"-axis. How far is the image vertex from that axis?",v+" units",[...new Set([v*2,v+1,v+2,0])].filter(x=>x!==v).slice(0,3).map(x=>w(x+" units","The original and image have equal perpendicular distances from the axis.",5)),"Both corresponding vertices are "+v+" units from the mirror axis.",hintsFor(s),visual(s,ind))}
function quadrantQuestion(s,ind,i){let start=i%4,end=(start+(i%2?1:3))%4,p=[[3,2],[-3,2],[-3,-2],[3,-2]][start];let a=["rx","ry","cw","ccw","half"].map(k=>withType({...s,pre:[p]},k));let good=a.filter(v=>quadrant(v.img[0])===quadNames[end]).map(rule),bad=a.filter(v=>quadrant(v.img[0])!==quadNames[end]).map(v=>w(rule(v),"Choose a nonzero point in the starting quadrant, perform the rule, and check the new quadrant.",9));return{question:"One vertex is in "+quadNames[start]+". After a single transformation the corresponding vertex is in "+quadNames[end]+". Which rules could describe it? Select TWO.",correct:good,wrong:bad,options:[...good,...bad.map(x=>x.value)],explanation:"Apply each rule to an example point such as "+point(p)+". The rules that produce points in "+quadNames[end]+" are "+good.join(" and ")+".",hints:["Choose your own example point in the starting quadrant, using unequal nonzero coordinate magnitudes.","Apply each rule separately.","Compare the resulting quadrant for each answer choice."],visual:{quadrants:true}}}
function equivalentQ(s,ind){let normed=norm(s),correct=normed===0?"360° "+(s.clockwise?"counterclockwise":"clockwise"):s.clockwise?(360-s.degrees)+"° counterclockwise":(360-s.degrees)+"° clockwise";if(normed===180)correct="180° "+(s.clockwise?"counterclockwise":"clockwise");let options=["90° clockwise","90° counterclockwise","180° clockwise","180° counterclockwise","270° clockwise","270° counterclockwise","360° clockwise","360° counterclockwise"];let shown=s.degrees+"° "+(s.clockwise?"clockwise":"counterclockwise");let opposite=s.clockwise?"counterclockwise":"clockwise";let wrong=options.filter(x=>x!==correct&&x!==shown&&x.endsWith(" "+opposite)).slice(0,3).map(x=>w(x,"Compare the final positions after both turns.",8));return mc("Which rotation about the origin produces the same result as "+shown+"?",correct,wrong,equivalent(s),hintsFor(s),null)}
function symmetryQ(s,ind,i){let a=2+i%3;let v={...s,pre:[[-a,a],[a,a],[a,-a],[-a,-a]],letters:["A","B","C","D"],shape:"square",dx:2,dy:-1};v=withType(v,"tx");let wrong=["rx","ry","half","cw","ccw"].slice(i%2,i%2+3).map(k=>withType(v,k));return mc("Which transformation does NOT produce a square with vertices at the same set of coordinate pairs?",rule(v),wrong.map(x=>w(rule(x),"For this centered square, the set of four positions is unchanged, even if the vertex labels move.",11,10)),"The translation moves the square to a different set of positions. These rotations and reflections permute the same four vertices of this centered square.",["Read same SET: the vertex names may move but the set of four positions can remain unchanged.","Apply each rule to all four vertices.","Compare the resulting coordinate sets, not just one vertex."],visual(v,ind))}
function matchRules(s,ind,i){let a=["tx",i%2?"rx":"ry",["cw","ccw","half"][i%3]].map(k=>withType(s,k));let ps=a.map(v=>part(rule(v),types[v.type],types.filter(x=>x!==types[v.type]).map(x=>w(x,"Perform a transformation on an example point and observe the motion.",6)),6));return {...parts("Match each algebraic rule to the transformation it describes.",ps,"A translation adds a fixed amount, an axis reflection reverses one coordinate sign, and rotations describe a turn about the origin.",["Try a nonzero example point for each rule.","Compare the motion of multiple vertices.","For the rules in this question, a rotation changes coordinate order or both signs."],null),matchGrid:true}}
function matchDescriptions(s,ind,i){let a=[withType(s,i%2?"rx":"ry"),withType(s,i%3===0?"half":i%3===1?"cw":"ccw")];return parts("Choose the algebraic rule for each transformation.",a.map(v=>part(actionLabel(v),rule(v),["rx","ry","cw","ccw","half"].map(k=>rule(withType(v,k))).filter(x=>x!==rule(v)).slice(0,3).map(x=>w(x,"Perform that transformation and track both coordinates.",v.type===1?4:7)),v.type===1?4:7)),a.map(v=>actionLabel(v)+": "+rule(v)).join(". "),["Perform the reflection and turn separately.","Remember: 90 degrees clockwise is the same as 270 degrees counterclockwise.","Compare coordinate order and signs."],null)}
function verbalVariable(s,ind,i){let x=s.pre[0][0],y=s.pre[0][1],a=i%2?"right":"left",b=i%3?"down":"up",sign1=a==="right"?"+":"-",sign2=b==="up"?"+":"-",correct=tex("("+x+sign1+"p,"+y+sign2+"v)");return mc("A circle has its center at "+point([x,y])+". It is translated p units "+a+" and v units "+b+". Which ordered pair describes the image center?",correct,[[sign1,sign2==="+"?"-":"+"],[sign1==="+"?"-":"+",sign2],[sign1==="+"?"-":"+",sign2==="+"?"-":"+"]].map(([a,b])=>w(tex("("+x+a+"p,"+y+b+"v)"),"Left/right affects x; up/down affects y.",2,3)),"Translate the x-coordinate "+a+" and y-coordinate "+b+". "+correct,["Identify the horizontal movement first.","Identify the vertical movement.","Use the variables for distance instead of numerical values."],null)}
function perform(s,ind,group){
 let c=types[s.type],observations=["Every vertex moves the same distance and direction.","Corresponding vertices are mirrored across an axis.","The figure turns about the origin."];
 let a=part("Which description explains the specified transformation?",observations[s.type],observations.filter((_,i)=>i!==s.type).map(x=>w(x,"Compare the motion of the complete figures, not only their quadrant.",6)),6);
 let b;
 if(s.type===1)b=part("If this were a translation instead of a reflection, what would have to be true?",observations[0],[w("Each vertex would be equally far from the mirror axis on opposite sides.","That describes a reflection.",6),w("Every vertex would turn around the origin.","That describes a rotation.",6)],6);
 else if(s.type===0)b=part("If the figure were reflected across an axis instead of translated, which observation would you expect?",observations[1],[w(observations[0],"That describes a translation.",6),w(observations[2],"That describes a rotation.",6)],6);
 else b=part("If the figure were translated instead of rotated, what would be true?",observations[0],[w(observations[1],"That describes a reflection.",6),w(observations[2],"That describes a rotation.",6)],6);
 let rules=ruleQuestion(s,true,s.type===0?3:s.type===1?4:7);
 let ps=[a,b,part("Which algebraic rule represents the transformation you performed?",rule(s),rules.wrong,s.type===0?3:s.type===1?4:7)];
 let plotCode=s.type===0?3:s.type===1?4:7;
 return {...parts("Plot "+s.shape+" "+pri(s)+" using the given coordinates. Then perform the specified transformation and compare.",ps,reason(s)+" "+rule(s)+". "+equivalent(s),hintsFor(s)),perform:true,visual:visual(s,ind,"none",false),plotCode:skill(plotCode),correct:[...s.pre.map(key),...s.img.map(key),...ps.map(p=>p.correct)]};
}
const templates=[],diagnosticTemplates=[],stimNames={verbal:"Verbal description",graph:"Coordinate plane",rule:"Algebraic rule",mixed:"Rules and descriptions",plot:"Coordinates and interactive grid",quadrant:"Quadrant diagram"};
function addT(bank,c,title,format,kind,factory,force){bank.push({id:standard+(bank===templates?"-P":"-D")+String(bank.length+1).padStart(2,"0"),code:skill(c),group:c,title,format,kind,stimulus:stimNames[kind],factory,force})}
const p=(...a)=>addT(templates,...a),d=(...a)=>addT(diagnosticTemplates,...a);
for(let g=1;g<=11;g++){let ks=[["tx","rx"],["tx","tx"],["tx","tx"],["rx","ry"],["rx","ry"],["tx","cw"],["cw","ccw"],["half","full"],["cw","ry"],["rx","ccw"],["half","tx"]][g-1];for(let k of ks)p(g,"Perform and compare "+types[defs[k].type],"perform","plot",(s,i)=>perform(s,i,g),k)}
p(1,"Read a vertex on the coordinate plane","single","graph",readPoint);
p(1,"Apply a rule to a given coordinate pair","single","rule",(s,i)=>imagePoint(s,i,1,true));
p(2,"Identify a horizontal or vertical translation","single","verbal",(s,i)=>ruleQuestion(s,i,2),"tx");
p(2,"Translate using variables","single","verbal",verbalVariable,"tx");
p(3,"Choose the signs in a translation","single","verbal",(s,i)=>ruleQuestion(s,i,3),"tx");
p(3,"Apply a translation to a point","single","rule",(s,i)=>imagePoint(s,i,3),"tx");
p(4,"Choose an axis reflection rule","single","verbal",(s,i)=>ruleQuestion(s,i,4),"rx");
p(4,"Choose a reflected image","single","graph",graphMatch,"ry");
p(5,"Compare perpendicular distances","single","graph",axisDistance,"rx");
p(5,"Apply a reflection to a point","single","rule",(s,i)=>imagePoint(s,i,5),"ry");
p(6,"Identify transformation families — rotation","single","rule",classify,"cw");p(6,"Identify transformation families — reflection","single","rule",classify,"rx");p(6,"Identify transformation families — translation","single","rule",classify,"tx");
p(6,"Sort rules by transformation","match","mixed",matchRules);
p(6,"Choose a transformed graph","single","graph",graphMatch,"cw");
p(7,"Choose a rotation rule","single","verbal",(s,i)=>ruleQuestion(s,i,7,true),"cw");
p(7,"Apply a rotation rule to a point","single","rule",(s,i)=>imagePoint(s,i,7,true),"ccw");
p(7,"Compare reflection and rotation rules","inline","mixed",matchDescriptions);
p(8,"Recognize equivalent quarter turns","single","verbal",equivalentQ,"cw");
p(8,"Recognize half-turn equivalence","single","verbal",equivalentQ,"half");
p(8,"Recognize full-turn equivalence","single","verbal",equivalentQ,"full");
p(9,"Predict the ending quadrant","multi","quadrant",quadrantQuestion);
p(9,"Choose applicable rules from quadrants","multi","quadrant",quadrantQuestion);
p(10,"Interpret vertices and corresponding coordinates","single","graph",readPoint);
p(10,"Interpret the image in a verbal description","single","verbal",verbalVariable,"tx");
p(11,"Compare the set of image vertices","single","graph",symmetryQ);
p(11,"Compare symmetry under transformations","single","graph",symmetryQ);
d(1,"Read a coordinate point","single","graph",readPoint);
d(1,"Apply rule to a coordinate pair","single","rule",(s,i)=>imagePoint(s,i,1,true),"ry");
d(2,"Translate right/left or up/down","single","verbal",(s,i)=>ruleQuestion(s,i,2),"tx");
d(2,"Translate a center with variables","single","verbal",verbalVariable,"tx");
d(3,"Choose the translation rule","single","verbal",(s,i)=>ruleQuestion(s,i,3),"tx");
d(4,"Choose an axis reflection rule","single","verbal",(s,i)=>ruleQuestion(s,i,4),"rx");
d(4,"Identify the reflected image graph","single","graph",graphMatch,"ry");
d(5,"Determine a reflected coordinate","single","graph",(s,i)=>imagePoint(s,i,5),"rx");
d(6,"Identify transformation from a rule","single","rule",classify,"cw");
d(6,"Match rules and transformation families","match","mixed",matchRules);
d(7,"Identify rotation rule from description","single","verbal",(s,i)=>ruleQuestion(s,i,7),"cw");
d(7,"Identify rotation rule from graph and description","single","graph",(s,i)=>ruleQuestion(s,i,7,true),"ccw");
d(7,"Match reflections and rotations to rules","inline","mixed",matchDescriptions);
d(8,"Recognize equivalent rotations","single","verbal",equivalentQ,"cw");
d(8,"Recognize 180 or 360 degree rotation","single","verbal",(s,i,k)=>ruleQuestion(withType(s,k%2?"half":"full"),i,8),"half");
d(9,"Predict quadrants from multiple rules","multi","quadrant",quadrantQuestion);
d(9,"Select rules with the correct ending quadrant","multi","quadrant",quadrantQuestion);
d(10,"Interpret corresponding image vertex","single","rule",(s,i)=>imagePoint(s,i,10,true),"ccw");
d(11,"Compare the entire set of vertices","single","graph",symmetryQ);
d(11,"Choose an image after a rotation","single","graph",graphMatch,"half");
const variantsPerTemplate=24,count=templates.length*variantsPerTemplate;
function generate(t,i,seed,ind=false){let idx=(ind?diagnosticTemplates:templates).indexOf(t),s=scene(i+idx*31,seed+(ind?947:0),t.kind,t.force),q=t.factory(s,ind,i);return{...q,hints:ind?[]:q.hints,id:t.id+"-V"+i+"-"+seed,template:t,code:t.code,format:t.format,stimulus:t.stimulus,tags:[t.stimulus,...(q.perform?["Pre-image plotting","Image plotting","Transformation comparison"]:[])]}}
const make=(t,i,seed=0)=>generate(t,i,seed),makeDiagnostic=(t,i,seed=0)=>generate(t,i,seed,true);
