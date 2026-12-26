(function(){
"use strict";
const groups=[
["8.5A.01","Origin and starting value","Identify the output when the input is zero. A proportional line passes through the origin."],
["8.5A.02","Independent and dependent variables","Connect each quantity to its variable, axis, table column and coordinate order."],
["8.5A.03","Constant of proportionality","Find the rate for one unit using the change in output divided by the change in input."],
["8.5A.04","Consistent multiplicative relationship","Maintain the same rate across every table row, even when input intervals change."],
["8.5A.05","Coefficient, sign and magnitude","Interpret what the coefficient in a proportional equation tells you about direction and rate."],
["8.5A.06","Equivalent representations","Verify that tables, graphs, equations and descriptions represent the same proportional relationship."],
["8.5A.07","Constructing a proportional graph","Plot two distinct points on the correct line using the actual axis labels and coordinate order."]];
const formats={single:"Multiple choice",multi:"Multiple selection",inline:"Inline choice / dropdown",match:"Matching table",drag:"Drag and drop",entry:"Numerical entry",graph:"Interactive graphing"};
const glossary={"proportional relationship":"A relationship with a constant output-to-input ratio; its graph passes through the origin.","constant of proportionality":"The number k that multiplies the input in y = kx.","unit rate":"The amount of output for one unit of input.","rate of change":"The change in output divided by the change in input.","origin":"The point (0, 0) where the axes intersect.","starting value":"The output when the input is zero.","y-intercept":"The point where a graph crosses the y-axis.","independent variable":"The input, usually x.","dependent variable":"The output, usually y, which depends on the input.","ordered pair":"A location written as (x, y), horizontal coordinate first.","function":"A relationship with exactly one output for each input.","coefficient":"A number multiplying a variable.","coordinate plane":"A grid with horizontal x-axis and vertical y-axis.","slope":"The change in y divided by the change in x.","scale":"The numeric change represented by each grid space.","equation":"A mathematical statement that two expressions are equal.","substitute":"Replace a variable with its known value.","non-proportional relationship":"A relationship that does not have a constant output-to-input ratio.","interval":"The numerical distance between grid markings or values."};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),fr=(n,d=1)=>{if(d<0){n=-n;d=-d}let g=gcd(n,d);n/=g;d/=g;return d===1?String(n):(n<0?"-":"")+"\\frac{"+Math.abs(n)+"}{"+d+"}"},tex=x=>"\\("+x+"\\)",fmt=(n,d=1)=>tex(fr(n,d)),num=v=>Number(v.toFixed(8)).toString(),pt=(x,y)=>tex("("+num(x)+","+num(y)+")"),pointNames=["P","Q","R","S","T","U"],skill=i=>groups[i-1][0];
const graphToken=g=>"@graph:"+JSON.stringify(g),tableToken=(rows,xl="x",yl="y")=>"@table:"+JSON.stringify({rows,xl,yl}),w=(value,reason,...codes)=>({value,reason,codes:codes.map(skill)});
function rand(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const formula=tex("k=\\frac{y_2-y_1}{x_2-x_1}=\\frac{\\Delta y}{\\Delta x}");
const pairs=[[2,3],[3,2],[-2,3],[-3,2],[3,4],[-5,2],[5,2],[2,1],[-3,1],[4,5],[-4,5],[5,4],[7,3],[-7,3],[3,1],[5,1],[1,4],[-1,4],[7,2],[-7,2],[4,3],[-4,3],[3,5],[6,5]];
function scenario(i,seed,kind="math"){
 let r=rand(seed*3793+i*977+7831),pick=a=>a[Math.floor(r()*a.length)], [n,d]=pairs[((i+seed)%pairs.length+pairs.length)%pairs.length];let ctx=kind==="context";
 let xl="x",yl="y",title="Proportional relationship",xvar="x",yvar="y",xname="input",yname="output",unit="",statement="",base=2+i%4;
 if(ctx){[n,d]=[[3,4],[5,2],[7,4],[4,5],[9,2],[3,2],[7,2],[6,1],[5,4],[8,5],[11,4],[13,2]][((i+seed)%12+12)%12];let c=pick([["Notebooks","Total cost ($)","notebooks","total cost in dollars","dollars per notebook","A store charges"],["Minutes","Water collected (L)","minutes","water collected in liters","liters per minute","A pump delivers"],["Hours","Distance (km)","hours","distance in kilometers","kilometers per hour","A cyclist travels"],["Bags","Mass (kg)","bags","total mass in kilograms","kilograms per bag","Identical bags have"]]);[xl,yl,xname,yname,unit]=c;title=c[0]+" and "+c[1];let x=d*base,y=n*base;
 statement=c[0]==="Notebooks"?"A store sells "+x+" notebooks for $"+y.toFixed(2)+". Each notebook costs the same.":c[0]==="Minutes"?"A pump collects "+y+" liters of water in "+x+" minutes at a constant rate, starting with no water.":c[0]==="Hours"?"A cyclist travels "+y+" kilometers in "+x+" hours at a constant rate, starting at kilometer zero.":"The total mass of "+x+" identical bags is "+y+" kilograms.";
 }
 const m=n/d,x1=d*base,y1=n*base,x2=d*(base+2),y2=n*(base+2);const rows=[1,2,4,5].map(k=>[d*k,n*k]);let sx=d,sy=2*Math.abs(n),xlim=3*d,ylim=4*Math.abs(n);
 // Independently scaled axes with a few exact lattice intersections.
 if(i%3===1){sx=2*d;sy=Math.abs(n);xlim=4*d;ylim=5*Math.abs(n)}
 if(i%3===2){sx=d;sy=Math.abs(n)*3;xlim=4*d;ylim=6*Math.abs(n)}
 if(ctx){sx=d;sy=2*Math.abs(n);xlim=5*d;ylim=6*Math.abs(n)}
 let g={title,xl,yl,sx,sy,xmin:ctx?0:-xlim,xmax:xlim,ymin:ctx?0:-ylim,ymax:ylim,m,b:0,skip:false,points:[]};
 return {i,seed,n,d,m,rate:fmt(n,d),rows,x1,y1,x2,y2,g,ctx,xname,yname,unit,statement,base};
}
const eq=(n,d,b=0)=>tex("y="+(n===d?"":n===-d?"-":fr(n,d))+"x"+(b>0?"+"+b:b<0?b:""));
const tv=s=>({token:tableToken(s.rows,s.g.xl,s.g.yl)}),gv=s=>({token:graphToken(s.g)});
const rateText=s=>s.ctx?(s.unit.startsWith("dollars")?"$"+s.m.toFixed(2)+" per notebook":num(s.m)+" "+s.unit):s.rate;
function hints(s){return ["Identify the input and the output. A proportional relationship starts at "+pt(0,0)+".","Calculate the rate using "+formula+". Then verify that the output equals the rate times the input.","The rate is "+rateText(s)+". The relationship is "+eq(s.n,s.d)+". Check that every point or row satisfies the equation."]}
const explain=s=>"The relationship starts at "+pt(0,0)+". The constant of proportionality is "+rateText(s)+", so "+eq(s.n,s.d)+".";
function distinct(c,ws){let seen=new Set([c]);return ws.filter(z=>!seen.has(z.value)&&(seen.add(z.value),true))}
function mc(question,visual,correct,wrong,s,explanation=explain(s)){wrong=distinct(correct,wrong);if(wrong.length<3)throw Error("Not enough distinct choices");return {question,visual,correct,wrong:wrong.slice(0,3),hints:hints(s),explanation}}
function p(label,correct,wrong,code){wrong=distinct(correct,wrong);return {label,correct,options:[correct,...wrong.map(x=>x.value)],wrong,code:skill(code)}}
function parts(question,visual,ps,s,options){return {question,visual,parts:ps,correct:ps.map(p=>p.correct),wrong:[],hints:hints(s),explanation:explain(s),...(options?{options}:{})}}
function multi(question,visual,correct,wrong,s){return {question,visual,correct,wrong,options:[...correct,...wrong.map(x=>x.value)],hints:hints(s),explanation:explain(s)}}
function entry(question,visual,s){return {question,visual,correct:s.rate,numeric:[s.n,s.d],wrong:[],hints:hints(s),explanation:explain(s)}}
const rateWrong=s=>[w(fmt(s.d,s.n),"Divides the input change by the output change.",2,3),w(fmt(-s.n,s.d),"Reverses the sign of the rate.",5),w(fmt(s.n*2,s.d),"Uses twice the rate rather than the change for one input unit.",3),w(fmt(s.n,s.d*2),"Divides by twice the input change.",3),w(fmt(s.y1),"Uses a total output as the unit rate.",3),w(fmt(s.x1),"Uses the input as the rate.",2,3)];
const eqWrong=s=>[w(eq(s.d,s.n),"Reverses input and output in the constant of proportionality.",2,3),w(eq(-s.n,s.d),"Uses the opposite sign of the coefficient.",5),w(eq(s.n,s.d,Math.abs(s.n)),"Uses the correct rate but a nonzero starting value.",1),w(eq(s.n*2,s.d),"Uses the wrong rate.",3),w(eq(s.n,s.d*2),"Uses half the rate.",3)];
const table=s=>tableToken(s.rows,s.g.xl,s.g.yl);
const tbls=(s)=>{let R=s.rows;return [w(tableToken(R.map(([x,y])=>[y,x]),s.g.xl,s.g.yl),"Switches independent and dependent quantities.",2),w(tableToken(R.map(([x,y],i)=>[x,i?R[0][1]+(x-R[0][0])*s.n/(2*s.d):y]),s.g.xl,s.g.yl),"Matches the first row but changes the rate across the table.",4,3),w(tableToken(R.map(([x,y])=>[x,y+s.n]),s.g.xl,s.g.yl),"Uses a nonzero starting value.",1),w(tableToken(R.map(([x,y])=>[x,-y]),s.g.xl,s.g.yl),"Reverses the coefficient sign.",5)]};
const gph=s=>graphToken(s.g);
const grWrong=s=>[s.ctx?w(graphToken({...s.g,m:2*s.m}),"Doubles the actual unit rate while retaining a zero starting value.",3,6):w(graphToken({...s.g,m:-s.m}),"Uses the opposite direction of slope.",5),w(graphToken({...s.g,m:s.m,b:Math.abs(s.n)}),"Maintains the rate but starts above the origin.",1),w(graphToken({...s.g,m:s.m/2}),"Uses half the actual rate, possibly misreading the axis scale.",3,6)];
const originChoices=s=>[w(pt(0,s.n),"Uses a nonzero starting value.",1),w(pt(s.d,0),"Moves along the x-axis instead of starting where both variables are zero.",1,2),w(pt(s.d,s.n),"Uses a later point as the initial point.",1)];
function origin(s,kind="graph"){return mc("Which ordered pair represents the starting value of the proportional relationship?",kind==="table"?tv(s):gv(s),pt(0,0),originChoices(s),s)}
function vars(s,kind="table"){let vis=kind==="graph"?gv(s):tv(s);return parts(s.statement+" Identify the quantities in this relationship.",vis,[p("Independent variable",s.g.xl,[w(s.g.yl,"Switches the input and output.",2)],2),p("Dependent variable",s.g.yl,[w(s.g.xl,"Switches the input and output.",2)],2)],s)}
function rate(s,kind="table"){let question="What is the constant of proportionality?";return mc(question,kind==="graph"?gv(s):tv(s),s.rate,rateWrong(s),s)}
function contextRate(s){let rr=rateText(s),label=v=>s.unit.startsWith("dollars")?"$"+v.toFixed(2)+" per notebook":num(v)+" "+s.unit;return mc(s.statement+" What is the unit rate?",null,rr,[w(label(s.y1),"Uses the total instead of dividing by the number of input units.",3),w(label(s.x1),"Uses the input quantity as the unit rate.",2,3),w(label(s.x1*s.y1),"Multiplies instead of dividing.",3),w(label(s.m*2),"Doubles the rate.",3)],s)}
function tableMatch(s,kind="equation"){let phrase=kind==="context"?s.statement:kind==="graph"?"Which table represents the graph?":"Which table represents "+eq(s.n,s.d)+"?";return mc(phrase+(kind==="context"?" Which table represents the relationship?":""),kind==="graph"?gv(s):null,table(s),tbls(s),s)}
function graphMatch(s,kind="equation"){return mc(kind==="context"?s.statement+" Which graph represents this relationship?":kind==="table"?"Which graph represents the relationship shown in the table?":"Which graph represents "+eq(s.n,s.d)+"?",kind==="table"?tv(s):null,gph(s),grWrong(s),s)}
function equation(s,kind="table"){return mc(kind==="context"?s.statement+" Let x represent "+s.xname+" and y represent "+s.yname+". Which equation represents the relationship?":"Which equation represents the relationship?",kind==="context"?null:kind==="graph"?gv(s):tv(s),eq(s.n,s.d),eqWrong(s),s)}
function mixed(s){let cor=gph(s),ws=[grWrong(s)[0],w(tableToken(s.rows.map(([x,y])=>[x,(s.n>0?1:-1)*x])),"Matches negative direction or a familiar pattern but not the coefficient.",5,6),w(tableToken(s.rows.map(([x,y])=>[x,y*2])),"Uses twice the actual rate.",3,4,6)];return mc("Which graph or table represents "+eq(s.n,s.d)+"?",null,cor,ws,s)}
function tableCell(s){let x=s.d*3,y=s.n*3;return mc("The table represents "+eq(s.n,s.d)+". What value completes the missing output?",{token:tableToken([[s.d,s.n],[s.d*2,s.n*2],[x,"?"],[s.d*5,s.n*5]])},fmt(y),[w(fmt(s.n*2+s.d),"Adds the input difference instead of multiplying by the rate.",4),w(fmt(-y),"Uses the wrong sign.",5),w(fmt(s.n*2),"Repeats the previous output.",4),w(fmt(s.n*4),"Uses the next output.",4)],s)}
function tableParts(s){return parts("Complete each row of the proportional table. Use "+eq(s.n,s.d)+".",null,[1,3,5].map(j=>p("When "+tex("x="+s.d*j)+", "+tex("y="),fmt(s.n*j),[w(fmt(-s.n*j),"Changes the coefficient sign.",5),w(fmt(s.n*(j+1)),"Uses the next multiple.",4),w(fmt(s.n*j+s.d),"Adds the input interval instead of using the rate.",4)],4)),s)}
function sortTables(s,drag=false){let yes="Proportional",no="Non-proportional";let items=[table(s),tbls(s)[2].value,tbls(s)[1].value,tableToken(s.rows.map(([x,y])=>[x,2*y]))];return parts("Classify each table by whether it represents a proportional relationship.",null,items.map((x,i)=>p(x,i===0||i===3?yes:no,[w(i===0||i===3?no:yes,"Misidentifies whether the output is a constant multiple of input.",1,4)],4)),s,[yes,no])}
function slopeSign(s){let c=s.n>0?"Positive":"Negative";return mc("What does the coefficient in "+eq(s.n,s.d)+" tell you about the direction of its graph?",null,c,[w(c==="Positive"?"Negative":"Positive","Reverses the coefficient sign.",5),w("Zero","Confuses a zero starting value with zero slope.",1,5),w("Undefined","Confuses the proportional line with a vertical line.",5)],s,"The coefficient is "+s.rate+". As x increases, y "+(s.n>0?"increases":"decreases")+". The graph passes through the origin.")}
function signMatch(s){let c=s.n>0?"Positive slope":"Negative slope",o=c==="Positive slope"?"Negative slope":"Positive slope";return parts("Match each equation to its graph direction.",null,[p(eq(s.n,s.d),c,[w(o,"Reverses sign.",5)],5),p(eq(-s.n,s.d),o,[w(c,"Reverses sign.",5)],5)],s,[c,o])}
function signMulti(s){return multi("Select all statements that describe "+eq(s.n,s.d)+".",null,["The line passes through the origin.","The slope is "+s.rate+"."],[w("The starting value is "+s.rate+".","Confuses rate and starting value.",1,5),w("The slope is "+fmt(-s.n,s.d)+".","Reverses the sign.",5),w("The slope is "+fmt(s.d,s.n)+".","Reverses the ratio.",2,3)],s)}
function scaffold(s){return parts("Use the table to write the equation of the proportional relationship.",tv(s),[p("Starting value",fmt(0),[w(fmt(s.n),"Uses a later output.",1),w(fmt(s.d),"Uses an input as the initial value.",1,2)],1),p("Constant of proportionality",s.rate,rateWrong(s),3),p("Equation",eq(s.n,s.d),eqWrong(s),6)],s)}
function coordinate(s){return mc("The proportional relationship is represented by "+eq(s.n,s.d)+". Which ordered pair represents the relationship when "+tex("x="+s.d*2)+"?",null,pt(s.d*2,s.n*2),[w(pt(s.n*2,s.d*2),"Reverses the ordered pair.",2),w(pt(s.d*2,-s.n*2),"Reverses the sign of the output.",5),w(pt(s.d*2,s.n),"Uses the first multiple instead of the requested input.",4)],s)}
function coordinateParts(s){return parts("Use "+eq(s.n,s.d)+" to identify coordinates on its graph.",null,[p("When "+tex("x=0")+", the ordered pair is",pt(0,0),originChoices(s),1),p("When "+tex("x="+s.d*2)+", the ordered pair is",pt(s.d*2,s.n*2),[w(pt(s.n*2,s.d*2),"Reverses coordinates.",2),w(pt(s.d*2,-s.n*2),"Reverses sign.",5)],7)],s)}
function graphBuild(s,kind="equation"){let sx=1,sy=1;if(s.i%3===1){sx=s.d;sy=1}else if(s.i%3===2){sx=1;sy=Math.abs(s.n)}
 let xmax=sx*Math.ceil(Math.max(5,s.d*2)/sx),ymax=sy*Math.ceil(Math.max(5,Math.abs(s.n)*2)/sy);
 // 9–15 intervals per axis for readable touch targets; larger-scale axes still land on exact points.
 if(xmax/sx>8){sx=s.d;xmax=sx*5}if(ymax/sy>8){sy=Math.abs(s.n);ymax=sy*5}
 let g={title:"Coordinate plane",xl:"x",yl:"y",sx,sy,xmin:-xmax,xmax,ymin:-ymax,ymax,m:null,b:0,points:[],skip:false};
 let prompt=kind==="pair"?"A proportional relationship has "+tex("y="+s.n)+" when "+tex("x="+s.d)+". Plot two distinct points that represent the relationship.":kind==="table"?"Plot two distinct points to represent the proportional relationship in the table.":"Plot two distinct points to graph "+eq(s.n,s.d)+".";
 return {question:prompt,visual:{g,...(kind==="table"?{token:tableToken([[s.d,s.n],[s.d*2,s.n*2],[s.d*3,s.n*3]])}:{})},correct:[pt(0,0),pt(s.d,s.n)],wrong:[],hints:["Think about the output when the input is zero. Which point represents that starting value?","Choose a second input and find its output using the constant of proportionality. Read the actual axis values.","For example, plot "+pt(0,0)+" and "+pt(s.d,s.n)+". Any two distinct points on the same correct line are valid."],explanation:explain(s)+" One valid pair is "+pt(0,0)+" and "+pt(s.d,s.n)+".",graphCount:2,graphSlope:[s.n,s.d],builder:true};
}
const templates=[],diagnosticTemplates=[];
function add(g,title,format,stimulus,factory,kind="math"){let i=templates.filter(t=>t.group===g).length+1;templates.push({id:skill(g)+"-T"+String(i).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,factory,kind})}
function diag(g,title,format,stimulus,factory,kind="math"){diagnosticTemplates.push({id:"8.5A-D"+String(diagnosticTemplates.length+1).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,factory,kind})}
add(1,"Starting point on a graph","single","Graph",origin);
add(1,"Starting point without a zero row","single","Table",s=>origin(s,"table"));
add(1,"Zero input and coordinate","inline","Equation",coordinateParts);
add(1,"Proportional or not","drag","Table",sortTables);
add(1,"Identify valid characteristics","multi","Equation",signMulti);
add(2,"Input and output columns","match","Contextual table",vars,"context");
add(2,"Input and output axes","inline","Contextual graph",s=>vars(s,"graph"),"context");
add(2,"Coordinate order","single","Equation",coordinate);
add(2,"Identify the correct ordered pairs","inline","Equation",coordinateParts);
add(2,"Translate context to table","single","Verbal description → Table",s=>tableMatch(s,"context"),"context");
add(3,"Compute rate from a table","single","Table",rate);
add(3,"Compute rate from a graph","single","Graph",s=>rate(s,"graph"));
add(3,"Enter a constant rate","entry","Table",s=>entry("Enter the constant of proportionality.",tv(s),s));
add(3,"Unit rate in context","single","Verbal description",contextRate,"context");
add(3,"Rate and equation steps","inline","Table → Equation",scaffold);
add(4,"Complete a missing table cell","single","Table",tableCell);
add(4,"Fill outputs for varying inputs","inline","Equation → Table",tableParts);
add(4,"Categorize proportional tables","drag","Tables",sortTables);
add(4,"Select matching table","single","Equation → Table",tableMatch);
add(4,"Connect graph to table","single","Graph → Table",s=>tableMatch(s,"graph"));
add(5,"Direction of the slope","single","Equation",slopeSign);
add(5,"Match slope direction","match","Equations",signMatch);
add(5,"Select properties of rate","multi","Equation",signMulti);
add(5,"Compare graphs of signed rates","single","Equation → Graph",graphMatch);
add(5,"Write signed coefficient","single","Table → Equation",equation);
add(6,"Choose graph or table","single","Equation → Mixed representations",mixed);
add(6,"Graph to equation","single","Graph → Equation",s=>equation(s,"graph"));
add(6,"Table to graph","single","Table → Graph",s=>graphMatch(s,"table"));
add(6,"Context to equation","single","Verbal description → Equation",s=>equation(s,"context"),"context");
add(6,"Context to graph","single","Verbal description → Graph",s=>graphMatch(s,"context"),"context");
add(6,"Represent using all relationships","inline","Table → Equation",scaffold);
add(7,"Construct from given coordinates","graph","Blank coordinate grid",s=>graphBuild(s,"pair"));
add(7,"Construct from an equation","graph","Equation → Blank coordinate grid",graphBuild);
add(7,"Construct from a table","graph","Table → Blank coordinate grid",s=>graphBuild(s,"table"));
add(7,"Prepare points for plotting","inline","Equation",coordinateParts);
add(7,"Plot from a signed equation","graph","Equation → Blank coordinate grid",graphBuild);
diag(1,"Select graph with correct origin","single","Equation → Graph",graphMatch);
diag(1,"Determine a proportional table","single","Equation → Table",tableMatch);
diag(2,"Translate context to table","single","Verbal description → Table",s=>tableMatch(s,"context"),"context");
diag(2,"Ordered pair","single","Equation",coordinate);
diag(3,"Determine unit rate","single","Verbal description",contextRate,"context");
diag(3,"Determine equation from context","single","Verbal description → Equation",s=>equation(s,"context"),"context");
diag(3,"Enter constant of proportionality","entry","Table",s=>entry("Enter the constant of proportionality.",tv(s),s));
diag(4,"Select consistent table from scenario","single","Verbal description → Table",s=>tableMatch(s,"context"),"context");
diag(4,"Complete table","inline","Equation → Table",tableParts);
diag(4,"Classify tables","match","Tables",sortTables);
diag(5,"Signed relationship","single","Equation → Graph",graphMatch);
diag(5,"Interpret coefficient","multi","Equation",signMulti);
diag(5,"Choose equation from graph","single","Graph → Equation",s=>equation(s,"graph"));
diag(6,"Choose among graph and table","single","Equation → Mixed representations",mixed);
diag(6,"Connect context to graph","single","Verbal description → Graph",s=>graphMatch(s,"context"),"context");
diag(6,"Select graph from table","single","Table → Graph",s=>graphMatch(s,"table"));
diag(6,"Graph to table","single","Graph → Table",s=>tableMatch(s,"graph"));
diag(7,"Plot given proportional relationship","graph","Blank coordinate grid",s=>graphBuild(s,"pair"));
diag(7,"Plot from equation","graph","Equation → Blank coordinate grid",graphBuild);
diag(7,"Plot from table","graph","Table → Blank coordinate grid",s=>graphBuild(s,"table"));
const variantsPerTemplate=24;
function generate(t,i,seed,ind=false){let idx=(ind?diagnosticTemplates:templates).indexOf(t);let s=scenario(i+idx*31,seed+(ind?947:0),t.kind),q=t.factory(s);let tags=[t.stimulus];if(t.stimulus.includes("Table"))tags.push("Table");if(t.stimulus.includes("Graph")||q.builder)tags.push(q.builder?"Graph construction":"Graph");if(t.stimulus.includes("Equation"))tags.push("Equation");if(t.kind==="context")tags.push("Real-world context");if(q.builder||t.stimulus.includes("Graph")){let g=q.builder?q.visual.g:s.g;tags.push(g.sx===g.sy?"Equal axis intervals":"Different axis intervals",g.xmin<0?"All four quadrants":"First quadrant")};return {...q,hints:ind?[]:q.hints,id:t.id+"-V"+i+"-"+seed,template:t,code:t.code,format:t.format,stimulus:t.stimulus,tags:[...new Set(tags)]}}
const make=(t,i,seed=0)=>generate(t,i,seed),makeDiagnostic=(t,i,seed=0)=>generate(t,i,seed,true);

const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const termRegex=new RegExp("\\b("+Object.keys(glossary).sort((a,b)=>b.length-a.length).join("|")+")\\b","gi");
function rich(s,support=false){if(typeof s==="string"&&s.startsWith("@sea:"))return seaVisual();if(typeof s==="string"&&s.startsWith("@graph:"))return drawGraph(JSON.parse(s.slice(7)));if(typeof s==="string"&&s.startsWith("@table:"))return drawTable(JSON.parse(s.slice(7)));return String(s??"").split(/(\\\([\s\S]*?\\\))/g).map(p=>p.startsWith("\\(")?(()=>{try{return '<span class="math">'+katex.renderToString(p.slice(2,-2),{throwOnError:false})+'</span>'}catch{return esc(p)}})():support?esc(p).replace(termRegex,m=>'<button class="term" type="button" data-term="'+esc(m.toLowerCase())+'">'+m+'</button>'):esc(p)).join("")}

function uniq(a){return [...new Set(a)]}
function score(q,response){let wrong=q.wrong||[];if(response===null)return{correct:false,signals:[],unanswered:true};if(q.format==="entry"){let m=String(response).trim().replace(/−/g,"-").match(/^([+-]?\d+(?:\.\d+)?)(?:\s*\/\s*([+-]?\d+))?$/),val=m?Number(m[1])/(m[2]?Number(m[2]):1):NaN;return{correct:Number.isFinite(val)&&Math.abs(val-q.numeric[0]/q.numeric[1])<1e-9,signals:Number.isFinite(val)&&Math.abs(val-q.numeric[1]/q.numeric[0])<1e-9?[skill(2),skill(3)]:[]}}
if(q.format==="graph"){return scoreBuilder(q,response)}
if(q.parts){let parts=q.parts.map((p,i)=>({correct:p.correct===response[i],code:p.code,response:response[i],expected:p.correct}));return{correct:parts.every(p=>p.correct),signals:uniq(parts.flatMap((p,i)=>p.correct?[]:(q.parts[i].wrong?.find(w=>w.value===p.response)?.codes|| (p.response===null?[]:[p.code])))),parts}}
if(q.format==="multi"){return{correct:response.length===q.correct.length&&q.correct.every(x=>response.includes(x)),signals:uniq(wrong.filter(w=>response.includes(w.value)).flatMap(w=>w.codes||[]))}}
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
 const [n,d]=q.graphSlope,g=q.visual.g,ps=response.map(v=>String(v).split(",").map(Number));
 if(ps.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)||x<g.xmin||x>g.xmax||y<g.ymin||y>g.ymax||Math.abs(x/g.sx-Math.round(x/g.sx))>1e-8||Math.abs(y/g.sy-Math.round(y/g.sy))>1e-8))return {correct:false,signals:[skill(7)]};
 let [a,b]=ps,dx=b[0]-a[0],dy=b[1]-a[1],correct=ps.every(([x,y])=>Math.abs(d*y-n*x)<1e-8),signals=[];
 if(correct)return {correct:true,signals:[]};
 if(dx===0)return {correct:false,signals:[skill(7)],reason:"Both points have the same x-coordinate; this produces a vertical line."};
 if(Math.abs(d*dy-n*dx)<1e-8){signals.push(skill(1));return {correct:false,signals,reason:"The two points make a line with the correct rate, but that line does not pass through the origin."}}
 if(Math.abs(n*dy-d*dx)<1e-8)signals.push(skill(2));
 if(dy*dx*n<0)signals.push(skill(5));
 if(Math.abs(a[1]*dx-a[0]*dy)>1e-8)signals.push(skill(1));
 signals.push(skill(3),skill(7));
 return {correct:false,signals:uniq(signals),reason:"The line does not match the required proportional relationship. Check the coordinate order, actual axis intervals and rate."};
}
function graph(q,s){if(!q.visual)return "";let v=q.visual;if(q.builder){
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

window.Model85={groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph,pointNames,pt:(p)=>pt(p.x,p.y),rich};

})();