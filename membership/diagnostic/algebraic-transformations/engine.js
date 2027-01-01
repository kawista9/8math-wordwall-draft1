(function(){
"use strict";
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

const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const termRegex=new RegExp("\\b("+Object.keys(glossary).sort((a,b)=>b.length-a.length).join("|")+")\\b","gi");
function rich(s,support=false){return String(s??"").split(/(\\\([\s\S]*?\\\))/g).map(p=>p.startsWith("\\(")?(()=>{try{return '<span class="math">'+katex.renderToString(p.slice(2,-2),{throwOnError:false})+'</span>'}catch{return esc(p)}})():support?esc(p).replace(termRegex,m=>'<button class="term" type="button" data-term="'+esc(m.toLowerCase())+'">'+m+'</button>'):esc(p)).join("")}
function uniq(a){return [...new Set(a)]}
function score(q,response){if(q.perform)return scorePerformance(q,response);let wrong=q.wrong||[];if(response===null)return{correct:false,signals:[],unanswered:true};if(q.format==="plot")return{correct:response===q.correct,signals:response===q.correct?[]:[q.code],reason:response===q.correct?"":"Read the original coordinates and multiply both by the factor, including 1."};
if(q.format==="entry"){let a=q.numeric[0],b=q.numeric[1],expected=a/b;
 const parse=v=>{let m=String(v).trim().replace(/−/g,"-").match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(?:\s*\/\s*([+-]?\d+(?:\.\d+)?))?$/);return m?Number(m[1])/(m[2]?Number(m[2]):1):NaN};
 let vals=q.entryRule?response.map(parse):[parse(response)],matched=vals.filter(v=>Number.isFinite(v)&&Math.abs(v-expected)<1e-9).length,correct=matched===vals.length,signals=correct?[]:uniq([q.code,...(vals.some(v=>Math.abs(v-1/expected)<1e-9)?[skill(4)]:[]),...(q.entryRule&&matched===1?[skill(3)]:[])]);
 return{correct,signals,partial:matched>0,matched,reason:correct?"":"Find the multiplier by dividing corresponding image and original values. Apply the same scale factor to both coordinates."}}
if(q.format==="graph"){return scoreBuilder(q,response)}
if(q.parts){let parts=q.parts.map((p,i)=>({correct:p.correct===response[i],code:p.code,response:response[i],expected:p.correct}));return{correct:parts.every(p=>p.correct),partial:parts.some(p=>p.correct),signals:uniq(parts.flatMap((p,i)=>p.correct?[]:(q.parts[i].wrong?.find(w=>w.value===p.response)?.codes|| (p.response===null?[]:[p.code])))),parts}}
if(q.format==="multi"){return{correct:response.length===q.correct.length&&q.correct.every(x=>response.includes(x)),signals:uniq([...wrong.filter(w=>response.includes(w.value)).flatMap(w=>w.codes||[]),...(q.correct.some(x=>!response.includes(x))?[q.code]:[])]),partial:response.some(x=>q.correct.includes(x)),matched:q.correct.filter(x=>response.includes(x)).length}}
let w=wrong.find(w=>w.value===response);return{correct:response===q.correct,signals:w?.codes||[],reason:w?.reason||""}}
function area(p){return Math.abs(p.reduce((a,v,i)=>{let z=p[(i+1)%p.length];return a+v[0]*z[1]-z[0]*v[1]},0))/2}
function perimeter(p){return p.reduce((a,v,i)=>{let z=p[(i+1)%p.length];return a+Math.hypot(v[0]-z[0],v[1]-z[1])},0)}
// Keep the numerical coordinates beside their axes, as on released STAAR grids.
function coordinateAxes(bound,X,Y,step=1){
 let out='<path d="M34 180H330 M180 326V30" stroke="#385268" stroke-width="1.8"/><path d="M325 176L331 180L325 184 M176 35L180 29L184 35" stroke="#385268" stroke-width="1.5" fill="none"/><text x="337" y="177" font-size="12">x</text><text x="186" y="24" font-size="12">y</text>';
 const style=' font-size="10" fill="#43586b" stroke="#f8fafb" stroke-width="2.5" paint-order="stroke" stroke-linejoin="round"';
 for(let n=-bound;n<=bound;n++){
  if(n===0||n%step!==0)continue;
  out+='<path d="M'+X(n)+' 177V183 M177 '+Y(n)+'H183" stroke="#385268" stroke-width=".9"/>';
  out+='<text class="x-axis-number" x="'+X(n)+'" y="193" text-anchor="middle"'+style+'>'+n+'</text><text class="y-axis-number" x="172" y="'+(Y(n)+3)+'" text-anchor="end"'+style+'>'+n+'</text>';
 }
 return out+'<text class="origin-number" x="172" y="193" text-anchor="end"'+style+'>0</text>';
}
function vertexLabelPosition(px,py,prime){
 // Labels on or near an axis stay clear of the numerical scale.
 const nearY=Math.abs(px-180)<17,nearX=Math.abs(py-180)<17;
 return [px+(nearY?10:prime?9:-9),py+(nearX?-10:prime?12:-8)];
}
function diagram(v,t,grid=true,animate=false,plot=null,primeOnly=false){
 let all=[...v.pre,...v.img],bound=v.boundOverride||Math.max(6,...all.map(p=>Math.ceil(Math.hypot(...p))))+1,step=bound>18?4:bound>10?2:1;bound=Math.ceil(bound/step)*step;
 let X=x=>180+x*146/bound,Y=y=>180-y*146/bound;
 let out='<svg '+(plot?'id="plotGrid" tabindex="0" data-x0="'+(-bound)+'" data-y0="'+(-bound)+'" data-span="'+(bound*2)+'" ':"")+'class="dilationDiagram transformationDiagram" viewBox="0 0 360 360" role="img" aria-label="Original figure'+(t!==null?' and transformed figure':'')+'"><rect x="34" y="34" width="292" height="292" fill="#f8fafb" stroke="#d5dfe7"/>';
 if(grid){for(let n=-bound;n<=bound;n+=(plot?1:step)){out+='<path d="M'+X(n)+' 34V326 M34 '+Y(n)+'H326" stroke="#d6dfe8" stroke-width=".8"/>';}
 out+=coordinateAxes(bound,X,Y,step);if(animate&&v.type===1)out+='<path d="'+(v.axis===0?'M34 180H326':'M180 34V326')+'" stroke="#ba8616" stroke-width="2" stroke-dasharray="5 4"/>'}
 function poly(pts,prime){let color=prime?"#a76705":"#163751",id=prime?' data-moving="true"':'';return '<g'+id+'><polygon points="'+pts.map(([x,y])=>X(x)+","+Y(y)).join(" ")+'" fill="'+(prime?"#f4c65a":"#8aacc5")+'" fill-opacity=".24" stroke="'+color+'" stroke-width="2.5" '+(prime?'stroke-dasharray="5 3"':'')+'/>'+pts.map(([x,y],i)=>'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="3" fill="'+color+'"/><text x="'+vertexLabelPosition(X(x),Y(y),prime)[0]+'" y="'+vertexLabelPosition(X(x),Y(y),prime)[1]+'" font-size="12" text-anchor="middle" stroke="#f8fafb" stroke-width="3" paint-order="stroke" font-weight="700" fill="'+color+'">'+esc(vtx(v,i,prime))+'</text>').join("")+'</g>'}
 if(primeOnly)out+=poly(v.img,true);else{out+=poly(v.pre,false);if(t!==null)out+=poly(transform(v,t),true);}if(plot&&typeof plot.response==='string'&&plot.response.includes(',')){let [x,y]=plot.response.split(',').map(Number);out+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="#b4871b" stroke="#fff" stroke-width="1.5"/>'}return out+'</svg>';
}
function choiceDiagram(v){return diagram(v,null,true,false,null,true)}
function compareMetrics(v){return '<div class="dataTable"><table><thead><tr><th>Pre-image</th><th>Image</th></tr></thead><tbody>'+v.pre.map((p,i)=>'<tr><td>'+esc(v.letters[i]+' ('+p.join(', ')+')')+'</td><td>'+esc(v.letters[i]+'′ ('+v.img[i].join(', ')+')')+'</td></tr>').join("")+'</tbody></table></div><p class="notice">'+esc(reason(v))+'</p>'}
function animatePanel(v,s){return '<div class="transformSupport"><div class="row between"><strong>Investigate the transformation</strong><span class="label">Practice support</span></div><p>'+esc(action(v))+'.</p><div data-transform-stage>'+diagram(v,s.played?1:null,true,true)+'</div><div class="dilationLegend"><span><i></i>Pre-image</span><span><i class="dashed"></i>Image</span></div><div class="row"><button data-play class="gold">Play transformation</button><button data-reset>Reset</button></div><div data-compare aria-live="polite">'+(s.played?compareMetrics(v):'')+'</div></div>'}
function bindAnimation(v,s,root,onplay){let stage=root.querySelector("[data-transform-stage]"),play=root.querySelector("[data-play]"),reset=root.querySelector("[data-reset]"),metrics=root.querySelector("[data-compare]");if(!stage||!play)return;let token=0;play.onclick=()=>{let id=++token,start=performance.now();s.played=false;metrics.innerHTML="";play.disabled=true;function step(now){if(id!==token||!stage.isConnected)return;let t=Math.min(1,(now-start)/850);stage.innerHTML=diagram(v,t,true,true);if(t<1)requestAnimationFrame(step);else{s.played=true;play.disabled=false;metrics.innerHTML=compareMetrics(v);onplay()}}requestAnimationFrame(step)};reset.onclick=()=>{token++;s.played=false;stage.innerHTML=diagram(v,null,true,true);metrics.innerHTML="";play.disabled=false}}
function graph(q,s){if(q.visual?.quadrants)return quadrantDiagram(false);let v=q.visual?.transformation;if(!v)return "";let vis=q.visual,html="";if(vis.plot)return diagram(v,null,true,false,s)+'<div class="row"><span>'+(s.response?'Selected point: ('+esc(s.response)+')':'Tap a grid intersection to plot the image vertex.')+'</span><button id="clearPoint" '+(s.done?'disabled':'')+'>Clear point</button></div><details><summary>Keyboard alternative</summary><div class="row"><label>x <input id="px" type="number" step="1"></label><label>y <input id="py" type="number" step="1"></label><button id="setPoint" '+(s.done?'disabled':'')+'>Plot point</button></div></details>';if(vis.static==="table")html='<div class="dataTable"><table><thead><tr><th>Pre-image vertex</th><th>Image vertex</th></tr></thead><tbody>'+v.pre.map((p,i)=>'<tr><td>'+esc(v.letters[i]+' ('+p.map(num).join(", ")+')')+'</td><td>'+esc(v.letters[i]+'′ ('+v.img[i].map(num).join(", ")+')')+'</td></tr>').join("")+'</tbody></table></div>';else if(vis.static!=="none")html=diagram(v,vis.static==="both"?1:null,vis.static!=="figures");if(vis.static==="figures")html=diagram(v,1,false);return html+(vis.interactive?animatePanel(v,s):"")}
function matchProperty(label,support=false){
 const source=String(label??"");
 const match=source.match(/^\\\((\(x,y\)\\rightarrow)(\([\s\S]+\))\\\)$/);
 if(!match)return rich(label,support);
 return '<span class="stacked-rule"><span class="rule-line">'+rich('\\('+match[1]+'\\)')+'</span><span class="rule-line">'+rich('\\('+match[2]+'\\)')+'</span></span>';
}
function hasQuestionPlane(q){let v=q.visual;return !!(q.perform||q.graphChoices||v?.quadrants||v?.plot||(v?.transformation&&(v.static!=="none"&&v.static!=="table"&&v.static!=="figures"))||v?.interactive)}
function blankCoordinatePlane(){let bound=10,X=x=>180+x*146/bound,Y=y=>180-y*146/bound;let out='<div class="blank-coordinate-plane" data-annotation-anchor="blank-grid"><p class="muted">Coordinate plane for your work</p><svg viewBox="0 0 360 360" role="img" aria-label="Blank coordinate plane from negative ten to ten on both axes"><rect x="34" y="34" width="292" height="292" fill="#f8fafb" stroke="#d5dfe7"/>';for(let n=-bound;n<=bound;n++)out+='<path d="M'+X(n)+' 34V326 M34 '+Y(n)+'H326" stroke="#d6dfe8" stroke-width=".8"/>';return out+coordinateAxes(bound,X,Y,2)+'</svg></div>'}
function quadrantDiagram(reference){
 let out='<svg class="transformationDiagram" viewBox="0 0 360 360" role="img" aria-label="Four coordinate quadrants"><rect x="34" y="34" width="292" height="292" fill="#f8fafb"/>';
 for(let k=0;k<=12;k++){let a=34+k*292/12;out+='<path d="M'+a+' 34V326 M34 '+a+'H326" stroke="#d6dfe8"/>'}
 out+=coordinateAxes(6,x=>180+x*146/6,y=>180-y*146/6);
 [[250,95,"I","(+, +)"],[110,95,"II","(−, +)"],[110,250,"III","(−, −)"],[250,250,"IV","(+, −)"]].forEach(([x,y,label,sign])=>{out+='<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="19" font-weight="bold" fill="#19354a">'+label+'</text>';if(reference)out+='<text x="'+x+'" y="'+(y+28)+'" text-anchor="middle" font-size="17" fill="#19354a">'+sign+'</text>'});
 return out+'</svg>';
}
function scorePerformance(q,response){
 if(!Array.isArray(response))return {correct:false,signals:[],unanswered:true};
 let v=q.visual.transformation,n=v.pre.length,parts=q.correct.map((exp,i)=>{let isPlot=i<2*n,code=i<n?skill(1):i<2*n?q.plotCode:q.parts[i-2*n].code,label=i<n?'Plot '+v.letters[i]:i<2*n?'Plot '+v.letters[i-n]+'′':q.parts[i-2*n].label;
 return {label,correct:exp===response[i],code,response:response[i]??null,expected:exp}});
 return {correct:parts.every(p=>p.correct),partial:parts.some(p=>p.correct)&&parts.some(p=>!p.correct),signals:uniq(parts.filter(p=>!p.correct&&p.response!==null).map(p=>p.code)),parts};
}

window.AlgebraicTransform810={groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph:(q,s)=>graph({...q,visual:q.visual?{...q.visual,interactive:false}:null},s),rich,choiceDiagram,matchProperty,hasQuestionPlane,blankCoordinatePlane};
})();
