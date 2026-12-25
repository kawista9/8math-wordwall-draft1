(function(){
"use strict";
const groups=[
["8.4B.01","Independent and dependent variables","Identify the quantities, their roles, and the correct coordinate axes."],
["8.4B.02","Rate and unit rate","Calculate the dependent quantity divided by the independent quantity, using the units requested."],
["8.4B.03","Equivalent ratios and tables","Organize equivalent coordinate pairs in a table and connect them to the situation."],
["8.4B.04","Graph scales and intervals","Read the actual coordinate values and units rather than counting grid spaces."],
["8.4B.05","Proportional relationships and the origin","Interpret the initial value and identify a constant-rate relationship through the origin."],
["8.4B.06","Coordinate selection and slope","Choose precise non-origin points and compare their y/x ratios with the unit rate."]];
const formats={single:"Multiple choice",multi:"Multiple selection",inline:"Inline choice / dropdown",match:"Matching table",drag:"Drag and drop",entry:"Numerical entry",graph:"Select points on a graph"};
const glossary={"independent variable":"The input quantity, usually on the horizontal x-axis.","dependent variable":"The output quantity, usually on the vertical y-axis, that depends on the input.","proportional relationship":"A relationship with a constant ratio of output to input; its straight-line model passes through the origin.","non-proportional relationship":"A relationship that does not have a constant ratio of output to input.","unit rate":"The amount of one quantity for one unit of another quantity.","rate of change":"The change in the dependent quantity for each unit change in the independent quantity.","slope":"The ratio of the vertical change to the horizontal change of a nonvertical line.","origin":"The point (0, 0), where the coordinate axes meet.","y-intercept":"The y-coordinate where a graph crosses the y-axis, at x = 0.","initial value":"The value of the dependent quantity when the independent quantity is zero.","interval":"The numerical difference between consecutive marks on an axis.","scale":"The values and units that each interval on an axis represents.","coordinate":"A numerical value describing a point's location.","coordinates":"The x- and y-values locating a point.","ordered pair":"Two coordinates written in order (x, y).","constant rate":"A rate that does not change.","varies directly":"One quantity is a constant multiple of another quantity.","models":"Represents a mathematical or real-world relationship.","equivalent ratios":"Ratios with the same value.","ratio":"A comparison of two quantities by division.","vertical axis":"The y-axis.","horizontal axis":"The x-axis.","per":"For each one unit.","discrete":"Separate individual values, such as number of items.","continuous":"Values that can exist between marked points, such as elapsed time.","numerator":"The top part of a fraction.","denominator":"The bottom part of a fraction."};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fr=(n,d)=>{if(!d)return "\\text{undefined}";if(d<0){n=-n;d=-d}let g=gcd(n,d);n/=g;d/=g;return d===1?String(n):(n<0?"-":"")+"\\frac{"+Math.abs(n)+"}{"+d+"}"};
const tex=x=>"\\("+x+"\\)";
const fmt=(n,d)=>tex(fr(n,d));
const pt=p=>tex("("+p.x+","+p.y+")");
const num=v=>Number(v.toFixed(8)).toString();
const formula=tex("\\frac{y}{x}");
const pointNames=["P","Q","R","S","T","U"];
function rand(seed){let a=seed>>>0;return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const contexts=[
["Water dispenser","Time (min)","Water (L)","minutes","liters","A dispenser releases","of water in",false],
["Cyclist","Time (h)","Distance (mi)","hours","miles","A cyclist travels","in",false],
["Printing","Time (min)","Ink (mL)","minutes","milliliters","A printer uses","of ink in",false],
["Fuel purchase","Gas (gal)","Cost ($)","gallons","dollars","A driver pays","for",false],
["Ribbon purchase","Ribbon (m)","Cost ($)","meters","dollars","A shopper pays","for",false],
["Notebook purchase","Notebooks","Cost ($)","notebooks","dollars","A store charges","for",true],
["Production","Time (h)","Mass (kg)","hours","kilograms","A machine produces","of material in",false],
["School lunches","Lunches","Cost ($)","lunches","dollars","A cafeteria charges","for",true]
];
// Grid intervals are selected independently of the rate. Use exact integer arithmetic
// to locate useful intersections and keep most correct lines off grid corners.
function qualityPoints(s){let a=[];for(let i=1;i<=10;i++){let x=i*s.sx, y=x*s.n/s.d,j=y/s.sy;if(j>=1&&j<=10+1e-9&&Math.abs(j-Math.round(j))<1e-9)a.push({x,y:num(y)*1});}return a}
function pickScale(n,d,r,{minPoints=2,maxPoints=3,preferOne=false,skip=false,small=false,scaled=false,exclude=null}={}){
 const xs=small?[1,2,3,4,5]:[1,2,3,4,5,6,8,10],ys=[1,2,3,4,5,6,7,8,10,12,15,20],c=[];
 for(const sx of xs)for(const sy of ys){
  if(scaled&&(sx===1||sy===1))continue;
  if(exclude&&sx===exclude.sx&&sy===exclude.sy)continue;
  const z={n,d,sx,sy,skip,xMax:sx*10,yMax:sy*10},a=qualityPoints(z),ratio=n*sx/(d*sy);
  if(a.length<minPoints||a.length>maxPoints||!a.some(p=>p.x<z.xMax&&p.y<z.yMax)||ratio<.22||ratio>2.8)continue;
  // At least one vertical gridline must pass through the interior of a cell.
  if(!Array.from({length:9},(_,i)=>(i+1)*ratio).some(v=>v>0&&v<10&&Math.abs(v-Math.round(v))>1e-9))continue;
  c.push({z,rank:(preferOne?(a.length===1?0:3):a.length===2?0:1)+(sx>5?2:0)+(sy>10?1:0)+(sx===3||sx===4?.4:0)+([1,2,5,10,20].includes(sy)?0:2)+r()*3});
 }
 if(!c.length&&scaled)return pickScale(n,d,r,{minPoints,maxPoints,preferOne,skip,small,scaled:false,exclude});
 if(!c.length&&minPoints>1)return pickScale(n,d,r,{minPoints:1,maxPoints,preferOne,skip,small,scaled,exclude});
 if(!c.length)throw Error("No readable scale for "+n+"/"+d);
 return c.sort((a,b)=>a.rank-b.rank)[0].z;
}
function rescale(s,opts={}){return {...s,...pickScale(s.n,s.d,s.r,{small:s.discrete,skip:s.skip,...opts})}}
function precise(s){const a=qualityPoints(s);return a.find(p=>p.x<s.xMax&&p.y<s.yMax)||a[0]}
function precisePair(s){s=rescale(s,{minPoints:2});let a=qualityPoints(s);if(a.length<2)throw Error("Need two readable points");return {s,a:a.slice(0,2)}}
function offPoint(s,p,dir=1){const dy=dir*s.sy;return {x:p.x,y:p.y+dy>=0&&p.y+dy<=s.yMax?p.y+dy:p.y-dy}}
function scenario(i,seed=0){let r=rand(i*39419+seed*7343+15847);let rates=[[2,3],[3,2],[4,5],[5,4],[3,5],[5,2],[7,4],[2,5],[3,4],[4,3],[7,5],[5,3],[6,1],[1,4],[8,5],[5,8]];let [n,d]=rates[i%rates.length];let [title,xl,yl,xu,yu,start,join,discrete]=contexts[(i+Math.floor(seed/7))%contexts.length];
if(yu==="dollars"){const prices=title==="Fuel purchase"?[[3,1],[9,4],[7,2],[15,4],[4,1]]:title==="School lunches"?[[3,1],[7,2],[15,4],[5,2],[9,4]]:[[4,5],[3,4],[5,4],[3,2],[7,4],[2,5],[5,2],[5,8]];[n,d]=prices[i%prices.length]}
let profile=(i+seed)%20;
const scale=pickScale(n,d,r,{minPoints:profile<4?1:2,maxPoints:3,preferOne:profile<4,skip:profile>=16,small:discrete});
let {sx,sy,skip,xMax,yMax}=scale;
let insideK=Math.floor(Math.min(xMax/d,yMax/n));
let k=profile<5?Math.max(insideK+1,2):Math.max(1,Math.min(insideK,2+Math.floor(r()*3)));
let x=d*k,y=n*k;
let statement=start+" "+quantity(y,yu)+" "+join+" "+quantity(x,xu)+". Assume the rate stays constant.";
return {n,d,title,xl,yl,xu,yu,discrete,sx,sy,skip,xMax,yMax,x,y,statement,r,m:fmt(n,d),outside:x>xMax||y>yMax}}
const singular=u=>({minutes:"minute",hours:"hour",miles:"mile",gallons:"gallon",meters:"meter",notebooks:"notebook",lunches:"lunch",liters:"liter",milliliters:"milliliter",kilograms:"kilogram",dollars:"dollar"})[u]||u;
const money=s=>s.yu==="dollars";
function terminating(n,d){let k=Math.abs(d/gcd(n,d));while(k%2===0)k/=2;while(k%5===0)k/=5;return k===1}
function rateValue(n,d,s){if(money(s))return "$"+(n/d).toFixed(2);return terminating(n,d)?num(n/d):fmt(n,d)}
function rateText(n,d,s){return rateValue(n,d,s)+(money(s)?"":" "+s.yu)+" per "+singular(s.xu)}
function quantity(v,u){return u==="dollars"?"$"+Number(v).toFixed(2):v+" "+(v===1?singular(u):u)}
function context(s){return "The graph models "+s.title.toLowerCase()+", comparing "+s.xu+" and "+s.yu+"."}
function graphVisual(s){return {token:graphToken(spec(s))}}
function rateWrong(s){let v=[[s.d,s.n,"Reverses the quantities in the division."],[s.n,s.d*10,"Moves the decimal one place too far left."],[s.n+s.d,s.d,"Adds one to the actual unit rate."]],seen=new Set([rateText(s.n,s.d,s)]),out=[];for(let [n,d,why] of v){let a=rateText(n,d,s);if(!seen.has(a)){seen.add(a);out.push([a,why,[skill(2)]])}}for(let i=2;out.length<3;i++){let a=rateText(s.n+i*s.d,s.d,s);if(!seen.has(a)){seen.add(a);out.push([a,"Uses an incorrect rate.",[skill(2)]])}}return out;}
function spec(s,m=s.n/s.d,b=0,extra={}){return {title:s.title,xl:s.xl,yl:s.yl,sx:s.sx,sy:s.sy,skip:s.skip,discrete:false,m,b,n:s.n,d:s.d,...extra}}
const graphToken=g=>"@graph:"+JSON.stringify(g);
const tableToken=(s,rows)=>"@table:"+JSON.stringify({xl:s.xl,yl:s.yl,rows});
const tbl=(s,m=s.n/s.d,b=0)=>tableToken(s,[0,...qualityPoints(s).map(p=>p.x)].map(x=>[x,num(m*x+b)]));
const skill=i=>groups[i-1][0];
const option=(value,reason="",codes=[])=>({value,reason,codes});
const base=(question,visual,correct,wrong,hints,explanation,extra={})=>({question,visual,correct,wrong,hints,explanation,...extra});
function mc(q,v,c,w,h,e,extra={}){return base(q,v,c,w.map(a=>option(a[0],a[1],a[2])),h,e,extra)}
const hints=s=>["Identify what is measured on each axis. What changes as the input changes?","Divide the output by the input using "+formula+". Then choose a precise non-origin point on a graph that passes through the origin.","The calculation "+tex(s.y+"\\div "+s.x)+" gives "+rateText(s.n,s.d,s)+". This is the output for one "+singular(s.xu)+"."]; 
const explain=s=>"Divide "+quantity(s.y,s.yu)+" by "+quantity(s.x,s.xu)+": "+tex("\\frac{"+s.y+"}{"+s.x+"}")+" = "+rateValue(s.n,s.d,s)+". The equivalent ratio compares "+quantity(s.n,s.yu)+" with "+quantity(s.d,s.xu)+". For one "+singular(s.xu)+", the unit rate is "+rateText(s.n,s.d,s)+". A matching proportional graph passes through the origin and has this same y/x ratio at every non-origin point.";
const scaleHint=s=>["Read the axis labels and find the value of one grid interval.","Do not treat every space as one unit. Read the horizontal and vertical values separately.","Each horizontal interval is "+s.sx+" and each vertical interval is "+s.sy+"."];
const originHint=s=>["What happens before any input is added?","If there is no initial charge or amount, the value at zero input is zero.","A proportional relationship has initial value zero and a constant rate; its model passes through "+pt({x:0,y:0})+"."];
const ratioWrong=s=>[[fmt(s.d,s.n),"Reverses the dependent and independent quantities.",[skill(2)]],[fmt(s.y,1),"Uses the total output as a unit rate.",[skill(2)]],[fmt(s.n+s.d,s.d),"Uses a rate that is one unit too high.",[skill(2)]]];
function rateChoices(s){let a=ratioWrong(s).filter(v=>v[0]!==s.m);for(let k=2;a.length<3;k++)if(!a.some(x=>x[0]===fmt(s.n+k*s.d,s.d)))a.push([fmt(s.n+k*s.d,s.d),"Does not divide the matching output by the input.",[skill(2)]]);if(a[0][0]===a[1][0])a[1]=[fmt(s.n,s.d*2),"Divides by twice the input.",[skill(2)]];return a}
function graphChoices(s,kind="mixed"){
 let m=s.n/s.d,rev=1/m,space=s.sy/s.sx,b=s.sy*2;
 const g=(v,b=0,extra={})=>graphToken(spec(s,v,b,extra));
 let cor=g(m),a=[];
 if(kind==="origin"){a.push([g(m,b),"Uses the correct rate but starts above zero.",[skill(5)]]);a.push([g(0,b,{discrete:false}),"Treats the total as a fixed output rather than a rate.",[skill(5),skill(2)]]);a.push([g(rev===m?m*2:rev),"Reverses the ratio or uses a different rate.",[skill(2),skill(6)]])}
 else if(kind==="point"){let {x:px,y:py}=precise(s);let shift=py/2;a.push([g(m/2,shift),"Matches one coordinate but the line has a nonzero initial value and a different rate.",[skill(5),skill(6)]]);a.push([g(m*1.5),"Chooses a different proportional rate.",[skill(6)]]);a.push([g(m/2),"Uses half the correct rate.",[skill(6)]])}
 else {a.push([g(rev),"Reverses y and x when interpreting the rate.",[skill(2),skill(6)]]);
 let actual=Math.abs(space-m)<1e-9?m*1.25:space;a.push([g(actual),space===m?"Uses a different rate even though the graph starts at zero.":"Uses the grid-square pattern without checking the coordinate values.",space===m?[skill(6)]:[skill(4),skill(6)]]);
 a.push([kind==="close"?g(m*0.8):g(m,b),kind==="close"?"Uses an incorrect rate even though the line passes through the origin.":"Uses the correct rate but a nonzero initial value.",kind==="close"?[skill(6)]:[skill(5)]])}
 let used=new Set([cor]);a=a.filter(w=>{if(used.has(w[0]))return false;used.add(w[0]);return true});for(let i=1;a.length<3;i++){let v=g(m*(1+i*.2));if(!used.has(v)){a.push([v,"Uses a different proportional rate.",[skill(6)]]);used.add(v)}}return {cor,a}
}
function graphMC(s,source="verbal",kind="mixed"){let {cor,a}=graphChoices(s,kind);let v=source==="table"?{token:tbl(s)}:null;return mc((source==="table"?"The table records "+s.xu+" and "+s.yu+" for "+s.title.toLowerCase()+" at a constant rate.":s.statement)+" Which graph best represents the relationship?",v,cor,a,hints(s),explain(s))}
function parts(q,v,arr,h,e,options){return base(q,v,arr.map(p=>p.correct),[],h,e,{parts:arr,...(options?{options}:{})})}
function p(label,correct,options,c){return {label,correct,options:[...new Set(options)],code:skill(c)}}
function sortParts(q,v,arr,h,e,options){return parts(q,v,arr.map(x=>p(x[0],x[1],options,x[2])),h,e,options)}
function multi(q,v,c,w,h,e){return base(q,v,c,w.map(a=>option(...a)),h,e,{options:[...c,...w.map(x=>x[0])]})}
const templates=[];
function add(g,title,format,stimulus,factory){let t=templates.filter(x=>x.group===g).length+1;templates.push({id:skill(g)+"-T"+String(t).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,factory})}
const axisType=["Independent variable","Dependent variable"];
add(1,"Identify the independent quantity","single","Verbal description and graph",s=>mc(s.statement+" On the graph, which quantity is represented by the x-axis?",graphVisual(s),s.xl,[[s.yl,"Reverses the input and output.",[skill(1)]],["The unit rate","Confuses the rate with a measured quantity.",[skill(1)]],["The total amount of both quantities","Does not identify the input.",[skill(1)]]],hints(s),s.xl+" is the independent variable on the x-axis; "+s.yl+" depends on it. "+explain(s)));
add(1,"Identify the dependent quantity","single","Verbal description and graph",s=>mc(s.statement+" Which quantity is the dependent variable on this graph?",graphVisual(s),s.yl,[[s.xl,"Identifies the horizontal input as the output.",[skill(1)]],["The scale","Confuses axis intervals with a quantity.",[skill(1)]],["The origin","Confuses a location with a variable.",[skill(1)]]],hints(s),s.yl+" is measured on the vertical y-axis. "+explain(s)));
add(1,"Connect quantity and coordinate","inline","Verbal description and graph",s=>parts(s.statement+" Read the graph and complete the statements.",graphVisual(s),[p("Horizontal axis (independent variable)",s.xl,[s.xl,s.yl],1),p("Vertical axis (dependent variable)",s.yl,[s.xl,s.yl],1),p("Unit rate represented by the slope",rateText(s.n,s.d,s),[rateText(s.n,s.d,s),...rateWrong(s).map(a=>a[0])],2)],hints(s),explain(s)));
add(1,"Match the axes to the variable roles","match","Graph with axis labels",s=>sortParts(context(s)+" Match each label to its variable role.",{token:graphToken(spec(s))},[[s.xl,axisType[0],1],[s.yl,axisType[1],1],["Horizontal axis",axisType[0],1],["Vertical axis",axisType[1],1]],hints(s),"The independent variable is x, and the dependent variable is y.",axisType));
add(1,"Sort input and output","drag","Verbal description and graph",s=>sortParts(s.statement+" Sort the quantities by the axis where each belongs.",graphVisual(s),[[quantity(s.x,s.xu),axisType[0],1],[quantity(s.y,s.yu),axisType[1],1],["x-coordinate",axisType[0],1],["y-coordinate",axisType[1],1]],hints(s),context(s)+" The input is "+s.xl+" and the output is "+s.yl+".",axisType));
add(1,"Identify two correct axis statements","multi","Graph with axis labels",s=>multi(context(s)+" Select two true statements about this graph.",{token:graphToken(spec(s))},["The horizontal axis measures "+s.xl+".","The dependent variable is "+s.yl+"."],[["The vertical axis measures "+s.xl+".","Reverses the axes.",[skill(1)]],["The independent variable is "+s.yl+".","Reverses the variable roles.",[skill(1)]]],hints(s),"The horizontal axis gives x; the vertical axis gives y."));
add(2,"Interpret a graph's unit rate","single","Verbal description and graph",s=>mc(s.statement+" Which statement best interprets the slope of the graph?",graphVisual(s),rateText(s.n,s.d,s),rateWrong(s),hints(s),explain(s)));
add(2,"Select the correct ratio","single","Verbal description and graph",s=>mc(s.statement+" Which expression calculates the slope of this proportional graph?",graphVisual(s),tex(s.y+"\\div "+s.x),[[tex(s.x+"\\div "+s.y),"Reverses the input and output.",[skill(2)]],[tex(s.y+"-"+s.x),"Subtracts instead of dividing.",[skill(2)]],[tex(s.y+"\\times "+s.x),"Multiplies instead of dividing.",[skill(2)]]],hints(s),explain(s)));
add(2,"Enter the unit rate","entry","Verbal description and graph",s=>base(s.statement+" What is the slope of the graph in "+s.yu+" per "+singular(s.xu)+"? Enter the numerical amount"+(terminating(s.n,s.d)? " as a decimal or whole number.":" as an exact fraction.") ,graphVisual(s),rateText(s.n,s.d,s),[],hints(s),explain(s),{numeric:[s.n,s.d]}));
add(2,"Scaffold the unit rate","inline","Verbal description and graph",s=>parts(s.statement+" Use the graph and calculate what one unit of the input represents.",graphVisual(s),[p("Numerator (y): output",quantity(s.y,s.yu),[quantity(s.y,s.yu),quantity(s.x,s.xu)],2),p("Denominator (x): input",quantity(s.x,s.xu),[quantity(s.x,s.xu),quantity(s.y,s.yu)],2),p("Divide the output by the input: numerical amount",rateValue(s.n,s.d,s),[rateValue(s.n,s.d,s),rateValue(s.d,s.n,s),rateValue(s.n,s.d*10,s),rateValue(s.n+s.d,s.d,s)],2),p("What does the slope mean in this situation?",rateText(s.n,s.d,s),[rateText(s.n,s.d,s),...rateWrong(s).map(a=>a[0])],6)],hints(s),explain(s)));
add(2,"Convert time units before dividing","single","Verbal description to graph with unit conversion",s=>{let h=2+(s.x%5),dist=s.n*h*60/s.d,t={...s,title:"Water pump",xl:"Time (min)",yl:"Water (L)",xu:"minutes",yu:"liters",discrete:false,n:s.n,d:s.d,x:h*60,y:dist,sx:10,sy:2,xMax:100,yMax:20,skip:false};t.statement="A pump moves "+dist+" liters in "+h+" hours at a constant rate.";return graphMC(rescale(t),"verbal","mixed")});
add(2,"Match units with the rate","match","Verbal description and graph",s=>sortParts(s.statement+" Match each expression to what it communicates about the relationship shown.",graphVisual(s),[[tex("\\frac{"+s.y+"}{"+s.x+"}"),rateText(s.n,s.d,s),2],[tex("\\frac{"+s.x+"}{"+s.y+"}"),"Input per unit of output",2],[quantity(s.y,s.yu),"Total output",2],[quantity(s.x,s.xu),"Total input",2]],hints(s),explain(s),[rateText(s.n,s.d,s),"Input per unit of output","Total output","Total input"]));
add(3,"Match a graph to a table","single","Verbal description, graph and table",s=>{s=precisePair(s).s;return mc(context(s)+" Which table contains coordinate pairs from the graph?",{token:graphToken(spec(s))},tbl(s),[[tbl(s,s.d/s.n),"Reverses the unit rate.",[skill(2),skill(3)]],[tbl(s,s.n/s.d,s.n),"Adds an initial amount that is not shown.",[skill(5),skill(3)]],[tbl(s,s.n/s.d*2),"Doubles the unit rate.",[skill(3)]]],hints(s),explain(s))});
add(3,"Complete a table of equivalent ratios","inline","Graph and table",s=>{let z=precisePair(s);s=z.s;let [a,b]=z.a;return parts(context(s)+" Complete the table using points on the graph.",{tokens:[graphToken(spec(s)),tableToken(s,[[0,0],[a.x,"?"],[b.x,"?"]])]},[p("When the input is "+quantity(a.x,s.xu),quantity(a.y,s.yu),[quantity(a.y,s.yu),quantity(b.y,s.yu),quantity(a.y+s.sy,s.yu)],3),p("When the input is "+quantity(b.x,s.xu),quantity(b.y,s.yu),[quantity(b.y,s.yu),quantity(a.y,s.yu),quantity(b.y+s.sy,s.yu)],3)],hints(s),explain(s))});
add(3,"Match a table to a graph","single","Table to graph",s=>graphMC(s,"table","origin"));
add(3,"Select equivalent coordinate pairs","multi","Verbal description and graph",s=>{let z=precisePair(s);s=z.s;let [a,b]=z.a;return multi(context(s)+" Which two ordered pairs lie on this graph?",graphVisual(s),[pt(a),pt(b)],[[pt({x:a.x,y:b.y}),"Changes only the output.",[skill(3)]],[pt({x:b.x,y:a.y}),"Changes only the input.",[skill(3)]]],hints(s),explain(s))});
add(3,"Sort coordinate pairs","drag","Verbal description and graph",s=>{let z=precisePair(s);s=z.s;let [a,b]=z.a;return sortParts(context(s)+" Sort the ordered pairs according to whether they lie on the graph.",graphVisual(s),[[pt(a),"On the graph",3],[pt(b),"On the graph",3],[pt({x:a.x,y:b.y}),"Not on the graph",3],[pt({x:b.x,y:a.y}),"Not on the graph",3]],hints(s),explain(s),["On the graph","Not on the graph"])});
add(3,"Match the input to output","match","Verbal description and graph",s=>{let z=precisePair(s);s=z.s;let a=[{x:0,y:0},...z.a];return sortParts(context(s)+" Use the graph to match each input to its output.",graphVisual(s),a.map(p=>[quantity(p.x,s.xu),quantity(p.y,s.yu),3]),hints(s),explain(s),a.map(p=>quantity(p.y,s.yu)))});
function scaleScenario(s){return rescale(s,{skip:true,scaled:true,minPoints:2})}
function scaleGraph(s){return spec(s)}
add(4,"Read the horizontal interval","single","Graph with partially labeled intervals",s=>{s=scaleScenario(s);return mc(context(s)+" What numerical value does one horizontal grid interval represent?",{token:graphToken(scaleGraph(s))},String(s.sx),[[String(s.sx===1?4:1),"Counts grid spaces as units.",[skill(4)]],[String(s.sx*2),"Treats two grid spaces as one interval.",[skill(4)]],[String(s.sx*3),"Misreads the labeled axis values.",[skill(4)]]],scaleHint(s),"One horizontal interval represents "+s.sx+" units.")});
add(4,"Read a labeled coordinate","single","Graph with different axis scales",s=>{s=scaleScenario(s);let g=scaleGraph(s),{x,y}=precise(s);g.mark={x,y,name:"P"};return mc(context(s)+" What are the coordinates of point P?",{token:graphToken(g)},pt({x,y}),[[pt({x:s.sx===1&&s.sy===1?x+2:x/s.sx,y:y/s.sy}),"Counts the grid spaces instead of reading both axes.",[skill(4)]],[pt({x:x+1,y}),"Misreads the x-coordinate.",[skill(4)]],[pt({x,y:y+1}),"Misreads the y-coordinate.",[skill(4)]]],scaleHint(s),"Point P has x-coordinate "+x+" and y-coordinate "+y+".")});
add(4,"Read both axes separately","inline","Graph with partially labeled intervals",s=>{s=scaleScenario(s);let g=scaleGraph(s);let a=precise(s);g.mark={...a,name:"P"};return parts(context(s)+" Read the coordinates of point P and the axis intervals.",{token:graphToken(g)},[p("Horizontal interval",String(s.sx),[...new Set([1,s.sx,s.sx*2])].map(String),4),p("Vertical interval",String(s.sy),[...new Set([1,s.sy,s.sy*2])].map(String),4),p("y-coordinate of P",String(a.y),[...new Set([a.y/s.sy,a.y,a.y+s.sy])].map(String),4)],scaleHint(s),"Use the numeric values of the axis labels, not the number of grid spaces.")});
add(4,"Grid spaces are not units","entry","Graph with different axis scales",s=>{s=scaleScenario(s);let g=scaleGraph(s),a=precise(s);return base(context(s)+" Find the rate in "+s.yu+" per "+singular(s.xu)+". Enter the numerical amount"+(terminating(s.n,s.d)?" as a decimal or whole number.":" as an exact fraction."),{token:graphToken(g)},rateText(s.n,s.d,s),[],scaleHint(s),"Read the precise point "+pt(a)+" and divide "+tex(a.y+"\\div "+a.x)+". The slope communicates "+rateText(s.n,s.d,s)+".",{numeric:[s.n,s.d]})});
add(4,"Select a precise plotted point","graph","Graph with partially labeled intervals",s=>{s=scaleScenario(s);let g=scaleGraph(s);let [a,b]=qualityPoints(s);let opts=[a,b,offPoint(s,a),offPoint(s,b,-1)];return base(context(s)+" Select two labeled points that are precisely on the line and at grid intersections.",{g,pointOptions:opts},["Two points on the line"],[],scaleHint(s),"P and Q are precise non-origin points on the line.",{graphOptions:opts,graphValid:[0,1],graphCount:2})});
add(4,"Compare scale values","match","Graph with different axis scales",s=>{s=scaleScenario(s);let g=scaleGraph(s);return sortParts(context(s)+" Match each quantity to its value.",{token:graphToken(g)},[["One horizontal interval",String(s.sx),4],["Two horizontal intervals",String(s.sx*2),4],["One vertical interval",String(s.sy),4],["Three vertical intervals",String(s.sy*3),4]],scaleHint(s),"Use axis labels and multiply by the number of intervals.",[...new Set([s.sx,s.sx*2,s.sy,s.sy*3,1])].map(String))});
add(5,"Initial value in context","single","Verbal description and graph",s=>mc(context(s)+" What does the origin represent in this situation?",graphVisual(s),"At zero "+s.xu+", there are zero "+s.yu+".",[[ "The starting output equals the total output shown.","Confuses the total with the initial value.",[skill(5)]],["The starting output equals the unit rate.","Confuses the slope with the y-intercept.",[skill(5)]],["The quantities never change.","Confuses the origin with a horizontal graph.",[skill(5)]]],originHint(s),"At zero "+s.xu+", the amount of "+s.yu+" is zero. "+explain(s)));
add(5,"Recognize the appropriate origin","single","Verbal description to graph",s=>graphMC(s,"verbal","origin"));
add(5,"Match graph to relationship","match","Continuous graphs",s=>sortParts("These graphs show possible relationships between "+s.xu+" and "+s.yu+" for "+s.title.toLowerCase()+". Match each graph to the type of relationship it models.",null,[[graphToken(spec(s)),"Proportional",5],[graphToken(spec(s,s.n/s.d,s.sy*2,{discrete:false})),"Non-proportional",5],[graphToken(spec(s,s.n/s.d*.5)),"Proportional",5]],originHint(s),"A proportional straight-line model goes through the origin.",["Proportional","Non-proportional"]));
add(5,"Sort initial values","drag","Contextual graphs",s=>sortParts(context(s)+" Sort the statements according to whether they describe the graph.",graphVisual(s),[["The graph starts at zero "+s.yu+".","Describes the graph",5],["The graph begins with a positive amount of "+s.yu+".","Does not describe the graph",5],["The output increases at a constant rate of "+rateText(s.n,s.d,s)+".","Describes the graph",5],["The graph shows a fixed output regardless of input.","Does not describe the graph",5]],originHint(s),explain(s),["Describes the graph","Does not describe the graph"]));
add(5,"Recognize the relationship conditions","multi","Verbal description and graph",s=>multi(context(s)+" Which two statements describe the relationship shown?",graphVisual(s),["It passes through the origin.","The slope represents "+rateText(s.n,s.d,s)+"."],[["Its initial value is greater than zero.","Misidentifies the y-intercept.",[skill(5)]],["The slope represents "+rateText(s.d,s.n,s)+".","Reverses the rate.",[skill(2),skill(5)]]],originHint(s),explain(s)));
add(5,"Same point is not enough","single","Verbal description to graph",s=>graphMC(s,"verbal","point"));
add(6,"Select an efficient coordinate","graph","Continuous graph with candidate points",s=>{let g=spec(s);let a=precise(s),opts=[{x:0,y:0},a,offPoint(s,a),{x: Math.min(s.xMax,a.x+s.sx),y: a.y}];return base(context(s)+" Select the labeled non-origin point that can be used to calculate the unit rate directly using "+formula+".",{g,pointOptions:opts},["One non-origin point on the line"],[],hints(s),"Q is a non-origin point on the line. The origin would give 0/0.",{graphOptions:opts,graphValid:[1],graphCount:1})});
add(6,"Match the graph to the scenario","single","Verbal description to graph",s=>graphMC(s,"verbal","mixed"));
add(6,"Compare candidate graphs","single","Verbal description to graph",s=>graphMC(s,"verbal","close"));
add(6,"Calculate slope from a proportional line","entry","Contextual graph",s=>{let g=spec(s);return base(context(s)+" Find the rate in "+s.yu+" per "+singular(s.xu)+". Enter the numerical amount"+(terminating(s.n,s.d)?" as a decimal or whole number.":" as an exact fraction."),{token:graphToken(g)},rateText(s.n,s.d,s),[],hints(s),explain(s),{numeric:[s.n,s.d]})});
add(6,"Connect scenario and graph calculation","inline","Verbal description and graph",s=>{let g=spec(s);g.mark={...precise(s),name:"P"};const rate=rateText(s.n,s.d,s);return parts(s.statement+" Complete the calculations to verify whether the graph matches.",{token:graphToken(g)},[p("Unit rate from the situation",rate,[rate,...rateWrong(s).map(x=>x[0])],2),p("Rate using the coordinates of point P",rate,[rate,...rateWrong(s).map(x=>x[0])],6),p("Does the graph model the situation?","Yes",["Yes","No"],6)],hints(s),explain(s))});
add(6,"Choose matching graph representations","multi","Table to graph",s=>{let alt=rescale(s,{exclude:s,skip:s.skip});let a=graphToken(spec(s)),b=graphToken(spec(alt));return multi("The table records "+s.xu+" and "+s.yu+" for "+s.title.toLowerCase()+". Select two graphs that represent the same rate and start at zero, even when the axis scales differ.",{token:tbl(s)},[a,b],[[graphToken(spec(alt,s.n/s.d*2)),"Uses twice the correct rate.",[skill(6)]],[graphToken(spec(s,s.n/s.d,s.sy*2)),"Has a nonzero initial value.",[skill(5)]]],hints(s),explain(s))});
const variantsPerTemplate=24;
function actualStimulus(q,t){const vs=[q.visual?.token,...(q.visual?.tokens||[])],choices=[...(typeof q.correct==="string"?[q.correct]:q.correct||[]),...(q.wrong||[]).map(w=>w.value),...(q.parts||[]).map(p=>p.label)];let g=q.visual?.g||vs.some(v=>typeof v==="string"&&v.startsWith("@graph:")),gt=choices.some(v=>typeof v==="string"&&v.startsWith("@graph:")),table=vs.concat(choices).some(v=>typeof v==="string"&&v.startsWith("@table:"));return table?(g?"Verbal description, graph and table":"Table to graph"):gt?"Contextual graph choices":g?(t.stimulus.includes("scale")||t.stimulus.includes("interval")?t.stimulus:"Verbal description and graph"):t.stimulus;}
function stimulusTags(q,t,s){
 let tags=[q.stimulus||t.stimulus],values=[q.visual?.token,...(q.visual?.tokens||[]),...(typeof q.correct==="string"?[q.correct]:q.correct||[]),...(q.wrong||[]).map(w=>w.value),...(q.parts||[]).map(p=>p.label)];let graph=values.find(v=>typeof v==="string"&&v.startsWith("@graph:"));let g=q.visual?.g||(graph?JSON.parse(graph.slice(7)):null);
 if(g){tags.push(g.skip?"Partially labeled intervals":"Fully labeled intervals",g.sx===g.sy?"Equal axis intervals":"Different axis intervals",g.discrete?"Discrete plotted points":"Continuous line");if(g.b===0&&Math.abs(g.m-g.n/g.d)<1e-9){const k=qualityPoints(g).length;tags.push(k===1?"One precise grid intersection":"Multiple precise grid intersections");}if(q.question.includes(s.statement))tags.push(s.x>g.sx*10||s.y>g.sy*10?"Given pair outside graph":"Given pair within graph");}
 return [...new Set(tags)];
}
function make(t,num,sessionSeed=0){let s=scenario(num+t.group*87+templates.indexOf(t)*31,sessionSeed);let q=t.factory(s);q.stimulus=actualStimulus(q,t);return {...q,id:t.id+"-V"+String(num+1).padStart(3,"0")+"-"+sessionSeed,template:t,code:t.code,format:t.format,stimulus:q.stimulus||t.stimulus,tags:stimulusTags(q,t,s)}}
const diagnosticTemplates=[];
function diag(g,title,format,stimulus,factory){diagnosticTemplates.push({id:"8.4B-D"+String(diagnosticTemplates.length+1).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,factory})}
diag(6,"Scenario to graph, mixed distractors","single","Verbal description to graph",s=>graphMC(s,"verbal","mixed"));
diag(2,"Rate with close alternatives","single","Verbal description to graph",s=>graphMC(s,"verbal","close"));
diag(5,"Initial value and rate","single","Verbal description to graph",s=>graphMC(s,"verbal","origin"));
diag(3,"Table to graph","single","Table to graph",s=>graphMC(s,"table","mixed"));
diag(4,"Compare graph scales","single","Verbal description to graph",s=>graphMC(scaleScenario(s),"verbal","mixed"));
diag(6,"Point agreement does not establish proportionality","single","Verbal description to graph",s=>graphMC(s,"verbal","point"));
diag(2,"Convert units then match a graph","single","Verbal description with unit conversion",s=>{let t={...s,title:"Water pump",xl:"Time (min)",yl:"Water (L)",xu:"minutes",yu:"liters",discrete:false,x:60*s.d,y:60*s.n};t.statement="A pump dispenses "+t.y+" liters of water in "+s.d+" hours at a constant rate.";return graphMC(t,"verbal","mixed")});
diag(1,"Interpret axis quantities","single","Graph with axis labels",s=>templates[1].factory(s));
diag(3,"Select equivalent table","single","Verbal description to table",s=>templates[12].factory(s));
diag(6,"Different scales, same rate","multi","Table to graph",s=>templates[35].factory(s));
diag(4,"Read coordinates despite scale","single","Graph with different axis scales",s=>templates[19].factory(s));
diag(2,"Rate reversal","single","Verbal description",s=>templates[6].factory(s));
diag(5,"Identify zero starting value","single","Verbal description",s=>templates[24].factory(s));
diag(3,"Match equivalent pairs","multi","Verbal description to coordinates",s=>templates[15].factory(s));
diag(1,"Recognize variables from graph","multi","Graph with axis labels",s=>templates[5].factory(s));
diag(6,"Find unit rate from a line","entry","Continuous graph",s=>templates[33].factory(s));
diag(4,"Calculate slope with nonunit axes","entry","Graph with different axis scales",s=>templates[21].factory(s));
diag(6,"Choose coordinate to verify slope","graph","Continuous graph with candidate points",s=>templates[30].factory(s));
diag(5,"Compare proportional and non-proportional graphs","match","Continuous graphs",s=>templates[26].factory(s));
diag(3,"Select graph from a distant given pair","single","Verbal description to graph",s=>{let k=Math.ceil(Math.max(s.xMax/s.d,s.yMax/s.n))+5,t={...s,x:s.d*k,y:s.n*k,outside:true};t.statement=contexts.find(x=>x[0]===s.title)[5]+" "+t.y+" "+t.yu+" "+contexts.find(x=>x[0]===s.title)[6]+" "+t.x+" "+t.xu+" at a constant rate.";return graphMC(t,"verbal","close")});
function makeDiagnostic(t,i,seed=0){const s=scenario(i+t.group*87+diagnosticTemplates.indexOf(t)*37,seed+947);const q=t.factory(s);return {...q,hints:[],id:t.id+"-"+seed+"-"+i,template:t,code:t.code,format:t.format,stimulus:q.stimulus||t.stimulus,tags:stimulusTags(q,t,s)}}

const termRegex=/(?!)/g;
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function rich(s,support=false){if(typeof s==="string"&&s.startsWith("@graph:"))return drawGraph(JSON.parse(s.slice(7)));if(typeof s==="string"&&s.startsWith("@table:"))return drawTable(JSON.parse(s.slice(7)));return String(s??"").split(/(\\\([\s\S]*?\\\))/g).map(p=>p.startsWith("\\(")?(()=>{try{return '<span class="math">'+katex.renderToString(p.slice(2,-2),{throwOnError:false})+'</span>'}catch{return esc(p)}})():support?esc(p).replace(termRegex,m=>'<button class="term" type="button" data-term="'+esc(m.toLowerCase())+'">'+m+'</button>'):esc(p)).join("")}

function uniq(a){return [...new Set(a)]}
function score(q,response){let wrong=q.wrong||[];if(response===null)return{correct:false,signals:[],unanswered:true};if(q.format==="entry"){let m=String(response).trim().replace(/−/g,"-").match(/^([+-]?\d+(?:\.\d+)?)(?:\s*\/\s*([+-]?\d+))?$/),val=m?Number(m[1])/(m[2]?Number(m[2]):1):NaN;return{correct:Number.isFinite(val)&&Math.abs(val-q.numeric[0]/q.numeric[1])<1e-9,signals:Number.isFinite(val)&&Math.abs(val-q.numeric[1]/q.numeric[0])<1e-9?[groups[1][0]]:[]}}
if(q.format==="graph"){return{correct:Array.isArray(response)&&response.length===q.graphCount&&response.every(x=>q.graphValid.includes(x)),signals:response.some(x=>!q.graphValid.includes(x))?[q.code]:[]}}
if(q.parts){let parts=q.parts.map((p,i)=>({correct:p.correct===response[i],code:p.code,response:response[i],expected:p.correct}));return{correct:parts.every(p=>p.correct),signals:uniq(parts.filter(p=>!p.correct).map(p=>p.code)),parts}}
if(q.format==="multi"){return{correct:response.length===q.correct.length&&q.correct.every(x=>response.includes(x)),signals:uniq(wrong.filter(w=>response.includes(w.value)).flatMap(w=>w.codes||[]))}}
let w=wrong.find(w=>w.value===response);return{correct:response===q.correct,signals:w?.codes||[],reason:w?.reason||""}}
function drawTable(d){return '<span class="dataTable"><table><thead><tr><th>'+esc(d.xl)+'</th><th>'+esc(d.yl)+'</th></tr></thead><tbody>'+d.rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></span>'}
function drawGraph(g,points=[],selected=[],interactive=false){
 const ox=48,oy=276,w=250,h=240,xmax=g.sx*10,ymax=g.sy*10,X=x=>ox+x/xmax*w,Y=y=>oy-y/ymax*h;
 let a='<svg class="diagram proportionGraph" viewBox="0 0 338 325" role="img" aria-label="'+esc(g.title+', horizontal axis '+g.xl+', vertical axis '+g.yl)+'"><rect width="338" height="325" rx="9" fill="#f7fafc"/><text x="173" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#152b48">'+esc(g.title)+'</text>';
 for(let i=0;i<=10;i++){let x=X(i*g.sx),y=Y(i*g.sy);a+='<line x1="'+x+'" x2="'+x+'" y1="'+Y(ymax)+'" y2="'+oy+'" stroke="'+(i?'#d0dbe6':'#213b57')+'" stroke-width="'+(i?1:1.8)+'"/><line x1="'+ox+'" x2="'+X(xmax)+'" y1="'+y+'" y2="'+y+'" stroke="'+(i?'#d0dbe6':'#213b57')+'" stroke-width="'+(i?1:1.8)+'"/>';if(!g.skip||i%2===0){a+='<text x="'+x+'" y="'+(oy+15)+'" text-anchor="middle" font-size="11" fill="#344b61">'+num(i*g.sx)+'</text>';if(i)a+='<text x="'+(ox-5)+'" y="'+(y+3)+'" text-anchor="end" font-size="11" fill="#344b61">'+num(i*g.sy)+'</text>'}}
 a+='<text x="173" y="314" font-size="12" fill="#152b48" text-anchor="middle">'+esc(g.xl)+'</text><text transform="translate(13 152) rotate(-90)" text-anchor="middle" font-size="12" fill="#152b48">'+esc(g.yl)+'</text><text x="306" y="274" font-size="12">x</text><text x="53" y="32" font-size="12">y</text>';
 if(g.discrete){let step=Math.max(1,Math.ceil(xmax/40));let lim=Math.min(xmax,g.m>0?(ymax-g.b)/g.m:xmax);let maxK=Math.floor(lim/step);for(let k=0;k<=maxK;k++){let x=k*step,y=g.m*x+g.b;if(y>=0&&y<=ymax)a+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="3.5" fill="#152b48"/>'}}
 else{let start=0,end=g.m>0?Math.min(xmax,(ymax-g.b)/g.m):xmax;if(end>=start){a+='<line x1="'+X(start)+'" y1="'+Y(g.b)+'" x2="'+X(end)+'" y2="'+Y(g.b+g.m*end)+'" stroke="#152b48" stroke-width="3" stroke-linecap="round"/>'}}
 if(g.mark)points=[{...g.mark,name:g.mark.name}];for(let i=0;i<points.length;i++){let p=points[i],sel=selected.includes(i),name=p.name||pointNames[i];a+='<g '+(interactive?'data-point="'+i+'" role="button" tabindex="0" aria-label="Point '+name+'"':'')+'><circle cx="'+X(p.x)+'" cy="'+Y(p.y)+'" r="'+(sel?7:5)+'" fill="'+(sel?'#e3ae28':'#152b48')+'" stroke="white" stroke-width="1.5"/><text x="'+(X(p.x)+7)+'" y="'+(Y(p.y)-7)+'" font-size="13" font-weight="700" fill="#152b48">'+name+'</text></g>'}
 return a+'</svg>';
}
function graph(q,s){if(!q.visual)return "";let v=q.visual;if(v.tokens)return v.tokens.map(t=>rich(t)).join("");if(v.token)return rich(v.token);if(!v.g)return "";let opts=v.pointOptions||[];return drawGraph(v.g,opts,s.response||[],q.format==="graph"&&!s.done)+(q.format==="graph"?'<div class="graphPoints">'+opts.map((p,i)=>'<button data-graph="'+i+'" class="'+(s.response.includes(i)?'selected':'')+'" '+(s.done?'disabled':'')+'>Point '+pointNames[i]+'</button>').join("")+'</div>':"")}

function calculate(raw){let a=raw.trim().replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/"),i=0;if(!/^[0-9.()+\-*/\s]+$/.test(a)||a.length>160)throw Error();const skip=()=>{while(/\s/.test(a[i]||""))i++};function factor(){skip();if(a[i]==="+"||a[i]==="-"){let sign=a[i++]==="-"?-1:1;return sign*factor()}if(a[i]==="("){i++;let v=expr();skip();if(a[i++]!==")")throw Error();return v}let m=a.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!m)throw Error();i+=m[0].length;return Number(m[0])}function term(){let x=factor();for(;;){skip();let c=a[i];if(c!=="*"&&c!=="/")return x;i++;let y=factor();x=c==="*"?x*y:x/y}}function expr(){let x=term();for(;;){skip();let c=a[i];if(c!=="+"&&c!=="-")return x;i++;let y=term();x=c==="+"?x+y:x-y}}let v=expr();skip();if(i!==a.length||!Number.isFinite(v))throw Error();return Number(v.toPrecision(12))}
window.Proportion84={groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph,calculate,pointNames,pt,rich};
})();
