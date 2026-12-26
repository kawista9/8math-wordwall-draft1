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
