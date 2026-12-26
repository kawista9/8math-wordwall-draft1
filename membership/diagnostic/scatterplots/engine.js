(function(){
function makeEngine(STD){
"use strict";
const C=STD==="8.5C";
const groups=(C?[
["Recognizing linear patterns","Recognize points distributed around a straight line without requiring exact alignment."],
["Direction of linear relationships","Recognize positive, negative, and nearly horizontal straight patterns."],
["Recognizing curved patterns","Distinguish a curved pattern from a straight-line pattern."],
["Identifying data with no apparent trend","Distinguish an unstructured cloud of points from a recognizable pattern."],
["Constructing representative trend lines","Draw through the center of the data, follow its direction, and explain why."],
["Extending existing linear patterns","Select additional points that support the overall straight-line pattern."]
]:[
["Constructing a trend line","Use a straight line through the center, not a zigzag connecting observations."],
["Using the trend line rather than individual data points","Estimate using the overall pattern, not a nearby observation."],
["Interpolation","Make estimates within the observed data range."],
["Extrapolation","Extend the trend beyond the observed range."],
["Extending graph boundaries","Extend the graph scale beyond the displayed grid when needed."],
["Direction of prediction","Determine whether the given value is x or y and read the other axis."],
["Graph scales, intervals and axis breaks","Read axis labels and actual numerical intervals, including truncated axes."],
["Understanding predictions as estimates","Distinguish a reasonable estimate from an exact or guaranteed value."]
]).map(([name,desc],i)=>[STD+"."+String(i+1).padStart(2,"0"),name,desc]);
const formats={single:"Multiple choice",multi:"Multiple selection",inline:"Inline choice / dropdown",match:"Matching table",drag:"Drag and drop",entry:"Numerical entry",reflect:"Draw and reflect"};
const glossary={"scatterplot":"A graph of paired observations plotted as points.","bivariate data":"Data that records two quantities for each observation.","trend line":"A straight line that approximates the overall linear pattern in a scatterplot.","linear relationship":"A relationship whose pattern can be represented by a straight line.","nonlinear relationship":"A relationship that follows a pattern other than a straight line.","positive slope":"A line that rises as x increases.","negative slope":"A line that falls as x increases.","horizontal":"Level, with zero slope.","interpolation":"Making an estimate within the observed range.","extrapolation":"Making an estimate outside the observed range.","prediction":"An estimate based on available information, not a guarantee.","estimate":"An approximate value.","axis break":"A mark indicating that part of an axis scale has been omitted.","interval":"The difference between adjacent labeled or marked values.","scale":"The numerical value represented by each interval.","coordinate":"A number that identifies a position on a graph.","slope":"The change in y divided by the change in x along a nonvertical line.","y-intercept":"The y-value where a line crosses the y-axis.","suggests":"Provides evidence for an idea without proving it."};
const skill=i=>groups[i-1][0],tex=s=>"\\("+s+"\\)",num=v=>String(+v.toFixed(4)),pt=(x,y)=>tex("("+num(x)+","+num(y)+")");
function rand(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const w=(value,reason,...codes)=>({value,reason,codes:codes.map(skill)});
const graphToken=g=>"@scatter:"+JSON.stringify(g);
const tableToken=(rows,xl="x",yl="y")=>"@table:"+JSON.stringify({rows,xl,yl});
const contexts=[["Garden plants","Weeks","Height (cm)","height in centimeters","weeks",1,10],["Reading club","Days","Pages read","pages read","days",2,10],["Market sales","Visitors","Items sold","items sold","visitors",10,5],["Cycling practice","Weeks","Distance (km)","distance in kilometers","weeks",1,2],["School fundraiser","Donors","Amount ($)","amount in dollars","donors",5,20],["Water tank","Minutes","Water (L)","water in liters","minutes",2,5],["Travel time","Distance (km)","Time (min)","time in minutes","kilometers",5,10],["Temperature readings","Day","Temperature (°F)","temperature in degrees Fahrenheit","days",1,2]];
function sc(i,seed,kind="positive",context=false){
 let r=rand(i*3761+seed*1723+831),k=(i+seed)%contexts.length,ctx=contexts[k],sx=context?ctx[5]:[1,2,5,10][(i+seed)%4],sy=context?ctx[6]:[1,2,5,10][(i*3+seed+1)%4];
 let xmin=(i+seed)%4===0?2*sx:0,ymin=(i+seed)%3===0?3*sy:0,xmax=xmin+10*sx,ymax=ymin+10*sy;
 if(context&&kind==="negative"){ctx=["Water remaining","Minutes","Water remaining (L)","water remaining in liters","minutes",sx,sy]}
 let a=kind==="negative"?-.65:kind==="horizontal"?0:[.48,.65,.78][(i+seed)%3],b=kind==="negative"?9.3:kind==="horizontal"?5.2:1.5;
 let zs=[1,1.7,2.5,3.3,4.1,4.9,5.7,6.4,7.2,7.8];let jitt=shuffle([-.55,.52,-.76,.66,-.42,.82,-.63,.43,-.28,.19],r);
 let local=zs.map((x,j)=>{let y=kind==="curve"?1+0.12*x*x+jitt[j]*.4:kind==="none"?[7.4,2.1,8.2,4.2,1.8,7.5,3.1,8.9,5.0,2.9][j]+r()*.3:a*x+b+jitt[j];return [x,y]});
 let points=local.map(([x,y])=>[xmin+x*sx,ymin+y*sy]);
 let xm=points.reduce((z,p)=>z+p[0],0)/points.length,ym=points.reduce((z,p)=>z+p[1],0)/points.length;
 let m=points.reduce((z,p)=>z+(p[0]-xm)*(p[1]-ym),0)/points.reduce((z,p)=>z+(p[0]-xm)**2,0),inter=ym-m*xm;
 let g={points,xmin,xmax,ymin,ymax,sx,sy,title:context?ctx[0]:"Scatterplot",xl:context?ctx[1]:"x",yl:context?ctx[2]:"y"};
 return {g,m,b:inter,kind,ctx,context,sx,sy,xmin,xmax,ymin,ymax,r,at:x=>m*x+inter};
}
const hintsC=["Look at the overall pattern rather than one point.","Imagine a straight line through the middle. Does the data follow that direction?","A representative straight line follows the overall direction and stays near the center of the points."];
const hintsD=["Identify which quantity is given and which quantity is requested.","Draw a straight trend line through the center. Follow a guideline from the given axis to that line.","Read the meeting point on the other axis. Extend the scale using the same intervals if necessary."];
function mc(question,visual,correct,wrong,explanation,hints=C?hintsC:hintsD){let seen=new Set([correct]);wrong=wrong.filter(o=>!seen.has(o.value)&&seen.add(o.value));if(wrong.length!==3)throw Error("Choices not distinct: "+question);return {question,visual,correct,wrong,explanation,hints}}
function part(label,correct,wrong,g){return {label,correct,options:[correct,...wrong.map(z=>z.value)],wrong,code:skill(g)}}
function parts(question,visual,ps,explanation,hints=C?hintsC:hintsD){return {question,visual,parts:ps,correct:ps.map(p=>p.correct),wrong:[],explanation,hints}}
function multi(question,visual,correct,wrong,explanation){return {question,visual,correct,wrong,options:[...correct,...wrong.map(x=>x.value)],explanation,hints:C?hintsC:hintsD}}
function asVis(s,more={}){return {token:graphToken({...s.g,...more})}}
const kinds=["positive","negative","horizontal","curve","none"];
const labels={positive:"Increasing linear pattern",negative:"Decreasing linear pattern",horizontal:"Approximately horizontal pattern",curve:"Curved pattern",none:"No apparent pattern"};
function pattern(s,g){return mc("Which description best matches the pattern in the scatterplot?",asVis(s),labels[s.kind],kinds.filter(k=>k!==s.kind).slice(0,3).map(k=>w(labels[k],"Misidentifies the overall pattern.",g)), "The data show "+labels[s.kind].toLowerCase()+". A curved pattern is not linear; an unstructured cloud does not suggest a relationship.")}
function classification(s,g){let yes=["positive","negative","horizontal"].includes(s.kind),correct=yes?"Approximately straight pattern":s.kind==="curve"?"Curved, nonlinear pattern":"No apparent relationship";return mc("Which statement best describes the scatterplot?",asVis(s),correct,[...["Approximately straight pattern","Curved, nonlinear pattern","No apparent relationship"].filter(x=>x!==correct).map(x=>w(x,"Confuses the shapes of the patterns.",g)),w("Every data point must be connected to the next.","Treats plotted observations as a connected path.",1)],"The points "+(yes?"are distributed around a straight line.":s.kind==="curve"?"follow a curve rather than a straight line.":"do not form a clear pattern."))}
function lineChoice(s){let g=s.g, xmid=(g.xmin+g.xmax)/2,ym=s.at(xmid),line=(m,b)=>graphToken({...g,line:{m,b}});
return mc("Which trend line best represents the data?",null,line(s.m,s.b),[w(line(s.m,s.b+1.65*s.sy),"Positions the line above the center.",C?5:1),w(line(s.m,s.b-1.65*s.sy),"Positions the line below the center.",C?5:1),w(line(-s.m,ym+s.m*xmid),"Reverses the direction of the trend.",C?2:1)],"The best choice follows the direction and passes through the center of the data. The other choices are shifted above or below the points, or have the wrong direction.")}
function reflect(s,g){let linear=["positive","negative","horizontal"].includes(s.kind);
let correct=labels[s.kind],ps=[part("What overall pattern do you see?",correct,kinds.filter(k=>k!==s.kind).map(k=>w(labels[k],"Misreads the pattern.",C?g:1)),C?g:1),part("Would a straight trend line reasonably represent this pattern?",linear?"Yes":"No",[w(linear?"No":"Yes","Misjudges whether a straight-line model is appropriate.",C?3:1)],C?3:1),part("Which reason best supports your decision?",linear?"A straight line can follow the overall direction through the middle.":s.kind==="curve"?"The points follow a curve.":"There is no clear overall pattern.",[w("A line must connect every point.","Connects the observations instead of approximating the pattern.",C?5:1),w("The line must pass through the origin.","Assumes every linear pattern starts at zero.",C?5:1),w("The first and last points always determine the best line.","Ignores the distribution of the other points.",C?5:1)],C?5:1)];
return {...parts("Draw a representative trend line directly on the graph if a straight line makes sense. If not, leave it blank and explain your observations.",asVis(s),ps,"Your explanations are assessed; your drawing and counts are evidence for review, not automatically marked right or wrong. A straight trend line should follow the overall pattern and run near the center."),reflection:true}}
function added(s){let x1=s.xmin+8.5*s.sx,x2=s.xmin+9.5*s.sx,y1=s.at(x1),y2=s.at(x2),pair=(a,b)=>pt(x1,a)+" and "+pt(x2,b);
return mc("Which pair of additional points best supports the linear relationship?",asVis(s),pair(y1,y2),[w(pair(y1+2*s.sy,y2+2*s.sy),"Places both points above the trend.",6),w(pair(y1-2*s.sy,y2-2*s.sy),"Places both points below the trend.",6),w(pair(y2+1.5*s.sy,y1-1.5*s.sy),"Does not follow the direction of the trend.",6)],"Extend the trend and choose both points closest to that straight-line pattern.")}
function selectGraphs(s,g,mode="linear"){let seed=Math.round(s.sx*33+s.sy*17+s.g.points[0][1]*100),v=["positive","negative","curve","none"].map((k,i)=>sc(seed+i,seed,k));let correct=v[mode==="linear"?0:2];let ws=mode==="linear"?[v[2],v[3],sc(seed+5,seed,"curve")]:[v[0],v[1],sc(seed+5,seed,"horizontal")];return mc(mode==="linear"?"Which scatterplot suggests a straight-line relationship?":"Which scatterplot suggests a curved, nonlinear relationship?",null,graphToken(correct.g),ws.map(z=>w(graphToken(z.g),"Confuses straight, curved, and unstructured patterns.",g)),"Inspect the overall pattern rather than whether points perfectly line up.")}
function trendBehavior(s,g=C?5:1){return mc("Which method would provide the best estimate from this scatterplot?",asVis(s),"Draw a straight line through the middle of the data and use that line.",[w("Connect the data points in order with short line segments.","Connects observations in a zigzag.",g),w("Use the nearest plotted point without considering the other data.","Uses a single observed value.",C?5:2),w("Draw a line from the origin to the last point.","Assumes the trend must start at zero.",g)],"A trend line approximates the whole data pattern; it does not connect every observation.")}
function pred(s,g,mode="inside",reverse=false,format="single",show=false){
 let axis=reverse?"y":"x", other=reverse?"x":"y",x=s.xmin+(mode==="inside"?4.4:mode==="beyond"?11.5:9)*s.sx, y=s.at(x),step=reverse?s.sx:s.sy;let given=reverse?Math.round(y/(s.sy/2))*(s.sy/2):x;
 let target=reverse?(given-s.b)/s.m:s.at(given),rounded=Math.round(target/step*2)*step/2;
 // Use the closest estimate, with choices separated well beyond trend uncertainty.
 let dec=n=>num(n),nearPoint=s.g.points.reduce((a,b)=>Math.abs(b[reverse?1:0]-given)<Math.abs(a[reverse?1:0]-given)?b:a),near=Math.round(nearPoint[reverse?0:1]/step*2)*step/2;
 let wrongVals=[near,rounded+1.5*step,rounded-1.5*step,rounded+3*step,rounded-3*step],seen=new Set([dec(rounded)]),ws=[];
 for(let j=0;j<wrongVals.length&&ws.length<3;j++){let v=wrongVals[j];if(v<0||Math.abs(v-rounded)<step*.9||seen.has(dec(v)))continue;seen.add(dec(v));ws.push(w(dec(v),j===0?"Uses the nearest observed point instead of the overall trend.":v>rounded?"Overestimates the target value or misreads the scale.":"Underestimates the target value or misreads the scale.",j===0?2:g,7))}
 if(ws.length<3){let f=4;while(ws.length<3){let v=rounded+f++*step;if(!seen.has(dec(v)))ws.push(w(dec(v),"Misreads the prediction or the scale.",g,7))}}
 let q=s.context?"Based on the scatterplot, what is the best estimate of "+(reverse?s.g.xl:s.g.yl).toLowerCase()+" when "+(reverse?s.g.yl:s.g.xl).toLowerCase()+" is "+dec(given)+"?":"Based on the scatterplot, what is the best estimate of "+tex(other)+" when "+tex(axis+"="+dec(given))+"?";
 let exp="Follow the trend line from "+axis+" = "+dec(given)+" to the other axis. A reasonable estimate is "+dec(rounded)+". It is an estimate, not a guaranteed observation.";
 let h=[...hintsD.slice(0,2),"Extend the trend as needed. A line through the middle gives an estimate near "+dec(rounded)+"."];
 let vis=asVis(s,show?{line:{m:s.m,b:s.b}}:{});
 if(format==="entry")return {question:q+" Enter a reasonable numerical estimate.",visual:vis,correct:dec(rounded),numeric:[rounded,1],tolerance:step*.65,wrong:[],explanation:exp,hints:h};
 if(format==="inline"){let p1=part("Which axis contains the given value?",axis,[w(other,"Starts on the wrong axis.",6)],6),p2=part("Best estimate of "+other,dec(rounded),ws,g);return parts(q,vis,[p1,p2],exp,h)}
 return mc(q,vis,dec(rounded),ws,exp,h);
}
function predictionTable(s){let q1=pred(s,3,"inside",true),q2=pred(s,5,"beyond",false),extract=q=>q.question.match(/when .*?([\d.]+)(?:\\\))?\?$/)?.[1]||"";let y=s.at(s.xmin+4.4*s.sx),givenY=Math.round(y/(s.sy/2))*(s.sy/2),givenX=s.xmin+11.5*s.sx;
let ps=[part("When y = "+num(givenY)+", estimate x.",q1.correct,q1.wrong,6),part("When x = "+num(givenX)+", estimate y.",q2.correct,q2.wrong,5)];let options=[...new Set(ps.flatMap(p=>p.options))];ps.forEach(p=>{p.options=options;p.wrong=[...p.wrong,...options.filter(v=>v!==p.correct&&!p.wrong.some(w=>w.value===v)).map(v=>({value:v,reason:"Uses an estimate for a different quantity or scale.",codes:[p.code,skill(6)]}))]});return {...parts("Complete the table with the best estimates.",asVis(s),ps,q1.explanation+" "+q2.explanation),tableBuild:[num(givenY),num(givenX)],predictionTable:true,tableLabels:[s.g.xl,s.g.yl],givenY:num(givenY),givenX:num(givenX),options:[...new Set(ps.flatMap(p=>p.options))]}}
function scaleQuestion(s){let x=s.xmin+3*s.sx,y=s.ymin+4*s.sy;return mc("What numerical change does one horizontal grid interval represent?",asVis(s),num(s.sx),[...new Set([s.sy,1,s.sx*2,s.sx*3,s.sx+1,s.sx*4,s.sx*5].filter(v=>v!==s.sx))].slice(0,3).map(v=>w(num(v),"Reads the wrong axis or counts spaces instead of numerical intervals.",7)),"Subtract two neighboring x-axis labels. One horizontal interval represents "+num(s.sx)+".")}
function estimateConcept(s){return mc("Which statement correctly describes a prediction from a trend line?",asVis(s),"It is a reasonable estimate, not a guaranteed result.",[w("It is the exact next value that must occur.","Treats a prediction as certain.",8),w("It is valid only at a plotted observation.","Confuses predictions and data observations.",2),w("The trend will continue forever without changing.","Assumes the model is valid far beyond the observed data.",8)],"A prediction is approximate and may become less reliable farther outside the observed range.")}
function addEquation(s){let x=s.xmin+9*s.sx,m=+s.m.toFixed(3),b=+s.b.toFixed(2),v=m*x+b,step=s.sy;return mc("An approximate trend line is "+tex("y="+num(m)+"x"+(b>=0?"+":"")+num(b))+". Which is the best estimate of y when "+tex("x="+num(x))+"?",asVis(s),num(Math.round(v)),[w(num(Math.round(v+2*step)),"Overestimates the value.",4),w(num(Math.round(v-2*step)),"Underestimates the value.",4),w(num(Math.round(v+4*step)),"Does not substitute the input correctly.",4)],"Substitute the given x into the approximate equation and evaluate. This is an optional calculation strategy.")}
const templates=[],diagnosticTemplates=[];
function add(g,title,format,stimulus,fn,kind="positive",ctx=false){templates.push({id:skill(g)+"-T"+String(templates.filter(t=>t.group===g).length+1).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,fn,kind,ctx})}
function diag(g,title,format,stimulus,fn,kind="positive",ctx=false){diagnosticTemplates.push({id:STD+"-D"+String(diagnosticTemplates.length+1).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,fn,kind,ctx})}
if(C){
 for(let g=1;g<=4;g++){
  const ks=g===1?["positive","negative","horizontal"]:g===2?["negative","positive","horizontal"]:g===3?["curve","positive","negative"]:["none","curve","positive"];
  for(let j=0;j<3;j++)add(g,"Recognize "+ks[j]+" pattern","single","Scatterplot",s=>pattern(s,g),ks[j]);
  add(g,"Classify relationship","single","Scatterplot",s=>classification(s,g),ks[0]);
  add(g,"Compare four scatterplots","single","Graph choices",s=>selectGraphs(s,g,g===3?"curve":"linear"),ks[0]);
  add(g,"Explain the pattern","reflect","Scatterplot and reflection",s=>reflect(s,g),ks[0]);
 }
 for(let k of ["positive","negative"]){add(5,"Select representative trend line","single","Graph choices",lineChoice,k);add(5,"Draw and explain a trend line","reflect","Scatterplot and reflection",s=>reflect(s,5),k);add(5,"Choose a good trend-line strategy","single","Scatterplot",trendBehavior,k);add(6,"Select additional coordinate pair","single","Scatterplot",added,k)}
 add(5,"Recognize when not to draw a line","reflect","Scatterplot and reflection",s=>reflect(s,5),"curve");
 add(6,"Support the trend with two points","multi","Scatterplot",s=>{let x=s.xmin+8.4*s.sx,z=s.xmin+9.3*s.sx;return multi("Select TWO points that support the existing linear pattern.",asVis(s),[pt(x,s.at(x)),pt(z,s.at(z))],[w(pt(x,s.at(x)+2*s.sy),"Above the trend.",6),w(pt(z,s.at(z)-2*s.sy),"Below the trend.",6),w(pt(x,s.at(x)-2.4*s.sy),"Below the trend.",6)],"The selected points are near an extension of the trend line.")},"positive");
 add(6,"Support the decreasing trend","multi","Scatterplot",s=>{let x=s.xmin+8*s.sx,z=s.xmin+9*s.sx;return multi("Select TWO points that support the existing linear pattern.",asVis(s),[pt(x,s.at(x)),pt(z,s.at(z))],[w(pt(x,s.at(x)+2*s.sy),"Above the trend.",6),w(pt(z,s.at(z)+2*s.sy),"Above the trend.",6),w(pt(x,s.at(x)-2*s.sy),"Below the trend.",6)],"Choose points close to the decreasing trend.")},"negative");
 add(6,"Match new points to the pattern","inline","Scatterplot",s=>{let x=s.xmin+8.5*s.sx,z=s.xmin+9.5*s.sx;let p=(t)=>part("When x = "+num(t)+", which y best supports the trend?",num(s.at(t)),[w(num(s.at(t)+2*s.sy),"Above the trend.",6),w(num(s.at(t)-2*s.sy),"Below the trend.",6)],6);return parts("Complete the possible new observations.",asVis(s),[p(x),p(z)],"Extend the line through the center of the existing data.")},"positive");
 add(3,"Match patterns to categories","match","Multiple scatterplots",s=>{let ks=["positive","curve","none"],ps=ks.map((k,i)=>{let z=sc(i+Math.round(s.g.points[0][1]*100),42,k);let correct=k==="positive"?"Straight pattern":k==="curve"?"Curved pattern":"No apparent pattern";return part(graphToken(z.g),correct,["Straight pattern","Curved pattern","No apparent pattern"].filter(x=>x!==correct).map(x=>w(x,"Misreads the pattern.",3)),3)});return parts("Classify each scatterplot.",null,ps,"Look for the overall shape.")});
 for(let i=0;i<20;i++){let g=[1,2,3,4,5,6,1,2,3,4,5,6,1,2,3,4,5,6,5,6][i],k=g===3?"curve":g===4?"none":i%3===0?"negative":g===2&&i%2?"horizontal":"positive";let fn=g===6?added:g===5?(i%2?lineChoice:trendBehavior):i%2?classification:pattern;if(g===5&&k==="horizontal")k="positive";diag(g,"Independent pattern analysis","single",g===5&&fn===lineChoice?"Graph choices":"Scatterplot",s=>fn(s,g),k)}
}else{
 for(let k of ["positive","negative"]){add(1,"Select a good trend line","single","Graph choices",lineChoice,k);add(1,"Draw and explain","reflect","Scatterplot and reflection",s=>reflect(s,1),k);add(1,"Choose a prediction strategy","single","Scatterplot",s=>trendBehavior(s,1),k)}
 for(let g=2;g<=7;g++){
  let mode=g===3?"inside":g===5?"beyond":g===2?"inside":"outside",rev=g===6;
  for(let j=0;j<4;j++){let k=j%2?"negative":"positive";add(g,j===0?"Estimate unknown value":j===1?"Estimate with decreasing trend":j===2?"Estimate with axis intervals":"Estimate in context","single","Scatterplot"+(j===3?" and verbal context":""),s=>g===7&&j===0?scaleQuestion(s):pred(s,g,mode,rev,"single",g===2&&j===0),k,j===3)}
  add(g,"Explain prediction steps","inline","Scatterplot",s=>pred(s,g,mode,rev,"inline"),"positive",true);
  add(g,"Enter a reasonable estimate","entry","Scatterplot",s=>pred(s,g,mode,rev,"entry"),"positive",true);
 }
 add(6,"Complete a prediction table","drag","Scatterplot and table",predictionTable,"positive",true);
 add(4,"Complete two predictions","drag","Scatterplot and table",predictionTable,"positive",true);
 add(4,"Optional equation strategy","single","Scatterplot and equation",addEquation,"positive");
 for(let k of ["positive","negative"]){add(8,"Interpret meaning of prediction","single","Scatterplot",estimateConcept,k,true);add(8,"Select accurate statements","multi","Scatterplot",s=>multi("Select TWO statements about predictions from a trend line.",asVis(s),["A prediction is an estimate.","A prediction can be less reliable farther beyond the observed data."],[w("A prediction guarantees the exact outcome.","Treats an estimate as certain.",8),w("Every plotted point must be on the trend line.","Misunderstands trend lines.",1)],"Predictions are estimates based on the data and are not guaranteed."),k)}
 for(let i=0;i<20;i++){let g=[3,4,5,6,2,3,4,5,6,7,8,1,4,5,6,4,3,7,5,6][i];let k=i%4===1?"negative":"positive",ctx=i%3!==0;if(i===8||i===19){diag(6,"Complete prediction table","drag","Scatterplot and table",predictionTable,"positive",true);continue}let mode=g===3||g===2?"inside":g===5?"beyond":"outside";diag(g,"Independent prediction","single",ctx?"Scatterplot and verbal context":"Scatterplot",s=>g===8?estimateConcept(s):g===1?trendBehavior(s,1):pred(s,g,mode,g===6,"single"),k,ctx)}
}
if(C){
 let t=templates.find(t=>t.group===6&&t.format==="multi");diagnosticTemplates[17]={...diagnosticTemplates[17],fn:t.fn,format:"multi",title:"Select two supporting points",stimulus:"Scatterplot",kind:"positive"};
 let match=templates.find(t=>t.format==="match");diagnosticTemplates[15]={...diagnosticTemplates[15],fn:match.fn,format:"match",title:"Match scatterplot patterns",stimulus:"Multiple scatterplots",group:3,code:skill(3)};
}
const variantsPerTemplate=24;
function generate(t,i,seed=0,ind=false){let idx=(ind?diagnosticTemplates:templates).indexOf(t),s=sc(i+idx*29,seed+(ind?947:0),t.kind,t.ctx),q=t.fn(s);let tags=[t.stimulus,s.kind==="positive"?"Increasing trend":s.kind==="negative"?"Decreasing trend":labels[s.kind],s.xmin||s.ymin?"Truncated axis":"Axes starting at zero",s.sx===s.sy?"Equal axis intervals":"Different axis intervals"];if(t.ctx)tags.push("Real-world context");return {...q,format:t.format,code:t.code,stimulus:t.stimulus,tags,id:t.id+"-V"+i+"-"+seed,template:t,hints:ind?[]:q.hints}}
const make=(t,i,seed=0)=>generate(t,i,seed),makeDiagnostic=(t,i,seed=0)=>generate(t,i,seed,true);

const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const termRegex=new RegExp("\\b("+Object.keys(glossary).sort((a,b)=>b.length-a.length).join("|")+")\\b","gi");
function rich(s,support=false){if(typeof s==="string"&&s.startsWith("@scatter:"))return scatterGraph(JSON.parse(s.slice(9)));if(typeof s==="string"&&s.startsWith("@sea:"))return seaVisual();if(typeof s==="string"&&s.startsWith("@graph:"))return drawGraph(JSON.parse(s.slice(7)));if(typeof s==="string"&&s.startsWith("@table:"))return drawTable(JSON.parse(s.slice(7)));return String(s??"").split(/(\\\([\s\S]*?\\\))/g).map(p=>p.startsWith("\\(")?(()=>{try{return '<span class="math">'+katex.renderToString(p.slice(2,-2),{throwOnError:false})+'</span>'}catch{return esc(p)}})():support?esc(p).replace(termRegex,m=>'<button class="term" type="button" data-term="'+esc(m.toLowerCase())+'">'+m+'</button>'):esc(p)).join("")}
function uniq(a){return [...new Set(a)]}
function score(q,response){let wrong=q.wrong||[];if(response===null)return{correct:false,signals:[],unanswered:true};if(q.format==="entry"){let m=String(response).trim().replace(/−/g,"-").match(/^([+-]?\d+(?:\.\d+)?)(?:\s*\/\s*([+-]?\d+))?$/),val=m?Number(m[1])/(m[2]?Number(m[2]):1):NaN;return{correct:Number.isFinite(val)&&Math.abs(val-q.numeric[0]/q.numeric[1])<=(q.tolerance??1e-9),signals:Number.isFinite(val)&&Math.abs(val-q.numeric[1]/q.numeric[0])<1e-9?[skill(2),skill(3)]:[]}}
if(q.format==="graph"){return scoreBuilder(q,response)}
if(q.parts){let parts=q.parts.map((p,i)=>({correct:p.correct===response[i],code:p.code,response:response[i],expected:p.correct}));return{correct:parts.every(p=>p.correct),signals:uniq(parts.flatMap((p,i)=>p.correct?[]:(q.parts[i].wrong?.find(w=>w.value===p.response)?.codes|| (p.response===null?[]:[p.code])))),parts}}
if(q.format==="multi"){return{correct:response.length===q.correct.length&&q.correct.every(x=>response.includes(x)),signals:uniq(wrong.filter(w=>response.includes(w.value)).flatMap(w=>w.codes||[])),partial:response.some(x=>q.correct.includes(x)),matched:q.correct.filter(x=>response.includes(x)).length}}
let w=wrong.find(w=>w.value===response);return{correct:response===q.correct,signals:w?.codes||[],reason:w?.reason||""}}
function drawTable(d){return '<span class="dataTable"><table><thead><tr><th>'+esc(d.xl)+'</th><th>'+esc(d.yl)+'</th></tr></thead><tbody>'+d.rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></span>'}
function seaVisual(){return '<div class="notice"><svg viewBox="0 0 320 126" role="img" aria-label="Reference illustration showing sea level and above and below it" style="width:100%;max-height:175px"><rect width="320" height="49" fill="#dceffc"/><rect y="49" width="320" height="77" fill="#71b3d8"/><path d="M0 49H320" stroke="#235778" stroke-width="2"/><text x="12" y="29" fill="#173b52" font-size="13">Above sea level</text><text x="12" y="45" fill="#173b52" font-size="12">Sea level (0)</text><text x="12" y="82" fill="#173b52" font-size="13">Below sea level</text><circle cx="238" cy="90" r="7" fill="#f4bd45"/><path d="M238 83L248 73M238 90L254 99M238 90L224 97" stroke="#173b52" stroke-width="4" stroke-linecap="round"/></svg></div>'}
function drawGraph(g,points=[],selected=[],interactive=false){
 const l=48,t=27,w=260,h=254, X=x=>l+(x-g.xmin)/(g.xmax-g.xmin)*w,Y=y=>t+(g.ymax-y)/(g.ymax-g.ymin)*h;
 let a='<svg class="diagram proportionGraph" viewBox="0 0 338 327" role="img" aria-label="'+esc(g.title+', horizontal axis '+g.xl+', vertical axis '+g.yl)+'"><rect width="338" height="327" rx="9" fill="#f7fafc"/><text x="177" y="17" text-anchor="middle" font-size="12" font-weight="700" fill="#152b48">'+esc(g.title)+'</text>';
 let xaxis=Math.max(g.ymin,Math.min(0,g.ymax)),yaxis=Math.max(g.xmin,Math.min(0,g.xmax));
 for(let x=Math.ceil(g.xmin/g.sx)*g.sx;x<=g.xmax+1e-8;x+=g.sx){a+='<line x1="'+X(x)+'" x2="'+X(x)+'" y1="'+t+'" y2="'+(t+h)+'" stroke="'+(x===0?'#203b54':'#d0dbe6')+'" stroke-width="'+(x===0?1.8:1)+'"/>';if(!g.skip||Math.round(x/g.sx)%2===0)a+='<text x="'+X(x)+'" y="'+(Y(xaxis)+(xaxis===g.ymin?13:-5))+'" text-anchor="middle" font-size="10" fill="#344b61">'+num(x)+'</text>'}
 for(let y=Math.ceil(g.ymin/g.sy)*g.sy;y<=g.ymax+1e-8;y+=g.sy){a+='<line x1="'+l+'" x2="'+(l+w)+'" y1="'+Y(y)+'" y2="'+Y(y)+'" stroke="'+(y===0?'#203b54':'#d0dbe6')+'" stroke-width="'+(y===0?1.8:1)+'"/>';if(y!==0&&(!g.skip||Math.round(y/g.sy)%2===0))a+='<text x="'+(X(yaxis)-5)+'" y="'+(Y(y)+3)+'" text-anchor="end" font-size="10" fill="#344b61">'+num(y)+'</text>'}
 let x0=g.xmin,x1=g.xmax;if(g.m!==null&&g.m!==0){let a0=(g.ymin-g.b)/g.m,a1=(g.ymax-g.b)/g.m;x0=Math.max(x0,Math.min(a0,a1));x1=Math.min(x1,Math.max(a0,a1))}if(g.m!==null&&x1-x0>1e-8&&g.m*x0+g.b>=g.ymin-1e-7&&g.m*x0+g.b<=g.ymax+1e-7)a+='<line x1="'+X(x0)+'" y1="'+Y(g.m*x0+g.b)+'" x2="'+X(x1)+'" y2="'+Y(g.m*x1+g.b)+'" stroke="#152b48" stroke-width="3" stroke-linecap="round"/>';
 a+='<text x="178" y="316" text-anchor="middle" font-size="12" fill="#152b48">'+esc(g.xl)+'</text><text transform="translate(13 156) rotate(-90)" text-anchor="middle" font-size="12" fill="#152b48">'+esc(g.yl)+'</text>';
 let ps=points.length?points:g.points||[];ps.forEach((p,i)=>{let name=p.name||pointNames[i],sel=selected.includes(i);a+='<g '+(interactive?'data-point="'+i+'" role="button" tabindex="0" aria-label="Point '+name+'"':'')+'><circle cx="'+X(p.x)+'" cy="'+Y(p.y)+'" r="'+(sel?6:4.5)+'" fill="'+(sel?'#e3ae28':'#152b48')+'" stroke="white" stroke-width="1.4"/><text x="'+(X(p.x)+(p.x>g.xmax-g.sx?-6:6))+'" y="'+(Y(p.y)-8)+'" text-anchor="'+(p.x>g.xmax-g.sx?'end':'start')+'" font-size="11" font-weight="700" fill="#152b48">'+name+(p.show?' ('+num(p.x)+', '+num(p.y)+')':'')+'</text></g>'});return a+'</svg>';
}
function scoreBuilder(q,response){
 if(!Array.isArray(response)||response.length!==2||response[0]===response[1])return {correct:false,signals:[],unanswered:true};
 const [n,d]=q.graphSlope,g=q.visual.g,b=q.graphIntercept,ps=response.map(v=>String(v).split(",").map(Number));
 if(ps.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)||x<g.xmin||x>g.xmax||y<g.ymin||y>g.ymax||Math.abs(x/g.sx-Math.round(x/g.sx))>1e-8||Math.abs(y/g.sy-Math.round(y/g.sy))>1e-8))return {correct:false,signals:[skill(7)]};
 let [a,c]=ps,dx=c[0]-a[0],dy=c[1]-a[1],correct=ps.every(([x,y])=>Math.abs(d*(y-b)-n*x)<1e-8),signals=[];
 if(correct)return {correct:true,signals:[]};
 if(dx===0)return {correct:false,signals:[skill(7)],reason:"Both points have the same x-coordinate; this creates a vertical line."};
 let starting=a[1]-dy/dx*a[0];
 if(Math.abs(d*dy-n*dx)<1e-8)return {correct:false,signals:Math.abs(starting+b)<1e-8?[skill(1),skill(5)]:[skill(1)],reason:"Your line has the correct rate, but the starting value does not match."};
 if(dy*dx*n<0)signals.push(skill(5));
 if(Math.abs(starting-b)>1e-8)signals.push(skill(1));
 signals.push(skill(2),skill(7));return {correct:false,signals:uniq(signals),reason:"The line does not match the required relationship. Check the starting value, rate, and actual axis intervals."};
}
function graph(q,s){if(!q.visual)return "";if(q.visual.token?.startsWith("@scatter:")){let base=rich(q.visual.token);if(!s||s.done)return base;return '<div class="annotated-plot"><div class="plot-toolbar row" role="group" aria-label="Graph drawing tools"><button type="button" id="plotPen" aria-pressed="'+((s.inkTool||"pen")==="pen")+'" '+(s.done?"disabled":"")+'>Freehand</button><button type="button" id="plotStraight" aria-pressed="'+(s.inkTool==="straight")+'" '+(s.done?"disabled":"")+'>Straightedge</button><button type="button" id="plotUndo" '+(s.done?"disabled":"")+'>Undo</button><button type="button" id="plotClear" '+(s.done?"disabled":"")+'>Clear</button></div><p class="muted">Choose Freehand to draw freely, or Straightedge to draw a perfectly straight line. Touch or click where you want your line to begin, then drag to where you want it to end.</p><div class="plot-wrap">'+base+'<canvas class="plot-ink" aria-label="Draw on scatterplot using the selected drawing tool"></canvas></div><p class="muted">Extend the axes in the surrounding white space when needed.</p></div>';}let v=q.visual;if(q.builder){
 let ps=(s.response||[]).map(z=>String(z).split(",").map(Number)),g=v.g;
 let shown={...g,m:null,b:0};if(ps.length===2&&ps[0][0]!==ps[1][0]){shown.m=(ps[1][1]-ps[0][1])/(ps[1][0]-ps[0][0]);shown.b=ps[0][1]-shown.m*ps[0][0]}
 let svg=drawGraph(shown).replace('<svg class="diagram proportionGraph"','<svg id="plotGrid" class="diagram proportionGraph plotGrid"');
 const X=x=>48+(x-g.xmin)/(g.xmax-g.xmin)*260,Y=y=>27+(g.ymax-y)/(g.ymax-g.ymin)*254;
 let overlay="";if(ps.length===2&&ps[0][0]===ps[1][0])overlay+='<line x1="'+X(ps[0][0])+'" x2="'+X(ps[0][0])+'" y1="27" y2="281" stroke="#152b48" stroke-width="3"/>';
 ps.forEach(([x,y])=>overlay+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5.5" fill="#e3ae28" stroke="#152b48" stroke-width="1.5"/>');
 svg=svg.replace("</svg>",overlay+"</svg>");
 let xs=[],ys=[];for(let x=g.xmin;x<=g.xmax;x+=g.sx)xs.push(x);for(let y=g.ymin;y<=g.ymax;y+=g.sy)ys.push(y);
 return (v.token?rich(v.token):"")+'<p class="muted">Tap two grid intersections to draw the line. Tap a selected point again to remove it.</p>'+svg+'<div class="row selectedCoords"><b>Selected points:</b> '+(ps.length?ps.map(([x,y])=>rich(pt(x,y))).join(" and "):"None")+'</div>'+(!s.done?'<div class="row"><button id="clearPlot" type="button">Clear points</button></div><details class="coordinateEntry"><summary>Enter coordinates instead</summary><div class="row"><label>x <select id="plotX">'+xs.map(x=>'<option '+(x===0?'selected':'')+'>'+num(x)+'</option>').join("")+'</select></label><label>y <select id="plotY">'+ys.map(y=>'<option '+(y===0?'selected':'')+'>'+num(y)+'</option>').join("")+'</select></label><button id="addPlot" type="button">Add point</button></div></details>':"");
 }if(v.tokens)return v.tokens.map(t=>rich(t)).join("");if(v.token)return rich(v.token);if(!v.g)return "";return drawGraph(v.g)}
function scatterGraph(g){
 const W=380,H=345,L=62,R=315,T=43,B=280,X=x=>L+(x-g.xmin)/(g.xmax-g.xmin)*(R-L),Y=y=>B-(y-g.ymin)/(g.ymax-g.ymin)*(B-T),f=n=>Number(n.toFixed(4)).toString();
 let out='<svg class="scatter diagram" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(g.title)+' scatterplot"><rect x="0" y="0" width="'+W+'" height="'+H+'" rx="8" fill="#f8fafc"/><text x="190" y="20" text-anchor="middle" font-size="13" font-weight="bold" fill="#152b48">'+esc(g.title)+'</text>';
 for(let i=0;i<=10;i++){let x=L+i*(R-L)/10,y=B-i*(B-T)/10;out+='<path d="M'+x+' '+T+'V'+B+' M'+L+' '+y+'H'+R+'" fill="none" stroke="#d4dee7" stroke-width=".8"/>';if(i%2===0||i===10){out+='<text x="'+x+'" y="'+(B+15)+'" text-anchor="middle" font-size="10" fill="#42566b">'+esc(f(g.xmin+i*g.sx))+'</text><text x="'+(L-7)+'" y="'+(y+3)+'" text-anchor="end" font-size="10" fill="#42566b">'+esc(f(g.ymin+i*g.sy))+'</text>'}}
 out+='<path d="M'+L+' '+T+'V'+B+'H'+R+'" fill="none" stroke="#152b48" stroke-width="1.7"/>';
 if(g.xmin)out+='<path d="M'+(L+3)+' '+(B-4)+'l4 8 4 -8 4 8" fill="none" stroke="#152b48" stroke-width="1.5"/>';
 if(g.ymin)out+='<path d="M'+(L-4)+' '+(B-6)+'l8 -4 -8 -4 8 -4" fill="none" stroke="#152b48" stroke-width="1.5"/>';
 if(g.line){let a=g.xmin,b=g.xmax,m=g.line.m,c=g.line.b;if(m!==0){let x1=(g.ymin-c)/m,x2=(g.ymax-c)/m;a=Math.max(a,Math.min(x1,x2));b=Math.min(b,Math.max(x1,x2))}if(a<=b&&m*a+c>=g.ymin-1e-8&&m*a+c<=g.ymax+1e-8)out+='<line x1="'+X(a)+'" y1="'+Y(m*a+c)+'" x2="'+X(b)+'" y2="'+Y(m*b+c)+'" stroke="#2679ae" stroke-width="2.4"/>'}
 for(let [x,y] of g.points){if(x>=g.xmin&&x<=g.xmax&&y>=g.ymin&&y<=g.ymax)out+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="3.2" fill="#172f49"/>'}
 out+='<text x="'+((L+R)/2)+'" y="'+(H-29)+'" text-anchor="middle" font-size="12" font-weight="bold" fill="#152b48">'+esc(g.xl)+'</text><text transform="translate(18 '+((T+B)/2)+') rotate(-90)" text-anchor="middle" font-size="12" font-weight="bold" fill="#152b48">'+esc(g.yl)+'</text></svg>';return out;
}
function mountInk(s,app){
 const by=id=>app.querySelector("#"+id);let cv=app.querySelector(".plot-ink");if(!cv)return;
 let ctx=cv.getContext("2d");s.ink??=[];s.inkTool??="pen";
 let active=null,pointer=null,strokeTool="pen";
 const controls=()=>{by("plotPen").setAttribute("aria-pressed",String(s.inkTool==="pen"));by("plotStraight").setAttribute("aria-pressed",String(s.inkTool==="straight"));by("plotUndo").disabled=by("plotClear").disabled=s.done||!s.ink.length};
 function redraw(){let b=cv.getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1);cv.width=Math.max(1,b.width*d);cv.height=Math.max(1,b.height*d);ctx.setTransform(d,0,0,d,0,0);ctx.strokeStyle="#1976ad";ctx.lineWidth=2.5;ctx.lineCap="round";ctx.lineJoin="round";for(let stroke of s.ink){if(!stroke.length)continue;ctx.beginPath();stroke.forEach(([x,y],i)=>i?ctx.lineTo(x*b.width,y*b.height):ctx.moveTo(x*b.width,y*b.height));ctx.stroke()}}
 function pt(e){let b=cv.getBoundingClientRect();return[Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))]}
 function extend(e){const p=pt(e);if(strokeTool==="straight")active[1]=p;else active.push(p)}
 cv.onpointerdown=e=>{if(s.done||pointer!==null||(e.pointerType==="mouse"&&e.button!==0))return;e.preventDefault();pointer=e.pointerId;cv.setPointerCapture(pointer);strokeTool=s.inkTool;active=[pt(e)];s.ink.push(active);controls()};
 cv.onpointermove=e=>{if(e.pointerId!==pointer||!active)return;e.preventDefault();extend(e);redraw()};
 cv.onpointerup=e=>{if(e.pointerId!==pointer||!active)return;extend(e);pointer=null;active=null;redraw();controls()};
 cv.onpointercancel=cv.onlostpointercapture=e=>{if(e.pointerId!==pointer)return;pointer=null;active=null;redraw();controls()};
 by("plotPen").onclick=()=>{s.inkTool="pen";controls()};by("plotStraight").onclick=()=>{s.inkTool="straight";controls()};
 by("plotUndo").onclick=()=>{s.ink.pop();redraw();controls()};by("plotClear").onclick=()=>{s.ink=[];redraw();controls()};redraw();controls();
 if(window.ResizeObserver){let observer=new ResizeObserver(()=>{if(!cv.isConnected){observer.disconnect();return}redraw()});observer.observe(cv)}
}


return {groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph,rich,mountInk};}
window.Scatter85C=makeEngine("8.5C");window.Scatter85D=makeEngine("8.5D");
})();
