(function(){
"use strict";
const groups=[
["8.5B.01","Identifying and interpreting the starting value","Identify the output when the input is zero, even if the table does not show zero."],
["8.5B.02","Distinguishing rate of change from starting value","Separate what changes per unit from what was already there."],
["8.5B.03","Translating mathematical language into equations","Translate both expressions first. Start with the expression after more than or less than."],
["8.5B.04","Applying operations in the correct order","Multiply or divide the input first, then add or subtract the starting value."],
["8.5B.05","Interpreting signed slopes and starting values","Connect the slope sign to increasing or decreasing outputs and the initial value to the y-intercept."],
["8.5B.06","Matching equivalent representations","Create a table and compare corresponding pairs, or verify that the slope and starting value agree."],
["8.5B.07","Constructing a non-proportional graph","Plot two distinct points that satisfy the equation, reading numerical axis intervals accurately."]];
const formats={single:"Multiple choice",multi:"Multiple selection",inline:"Inline choice / dropdown",match:"Matching table",drag:"Drag and drop",entry:"Numerical entry",graph:"Interactive graphing"};
const glossary={"non-proportional relationship":"A relationship whose output-to-input ratio is not constant. A non-proportional straight line does not pass through the origin.","linear relationship":"A relationship with a constant rate of change.","starting value":"The output when the input is zero.","initial value":"The starting output, when x is zero.","y-intercept":"The point where a graph crosses the y-axis; its y-coordinate is b.","rate of change":"The amount the output changes per unit increase in input.","slope":"Change in y divided by change in x.","coefficient":"A number multiplying a variable.","opposite":"A number with the opposite sign, such as -x for x.","twice":"Multiply by two.","three times":"Multiply by three.","quotient":"The result of dividing one quantity by another.","more than":"Add an amount to the quantity named after this phrase.","less than":"Subtract an amount from the quantity named after this phrase.","one-time fee":"A charge paid only once, not for each item.","discount":"An amount taken off a price.","corresponding":"Values that belong together in a relationship.","ordered pair":"A location written as (x, y).","independent variable":"The input, usually x.","dependent variable":"The output, usually y.","origin":"The point (0, 0).","interval":"The numerical distance between grid markings or table values.","scale":"The numeric change represented by each grid space.","substitute":"Replace a variable with a known value.","equivalent":"Describing the same relationship or value.","increase":"Become greater.","decrease":"Become smaller.","per unit":"For every one unit.","negative":"Less than zero.","positive":"Greater than zero."};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),fr=(n,d=1)=>{if(d<0){n=-n;d=-d}let g=gcd(n,d);n/=g;d/=g;return d===1?String(n):(n<0?"-":"")+"\\frac{"+Math.abs(n)+"}{"+d+"}"},tex=x=>"\\("+x+"\\)",fmt=(n,d=1)=>tex(fr(n,d)),num=v=>Number(v.toFixed(8)).toString(),pt=(x,y)=>tex("("+num(x)+","+num(y)+")"),pointNames=["P","Q","R","S","T","U"],skill=i=>groups[i-1][0];
const graphToken=g=>"@graph:"+JSON.stringify(g),tableToken=(rows,xl="x",yl="y")=>"@table:"+JSON.stringify({rows,xl,yl}),w=(value,reason,...codes)=>({value,reason,codes:codes.map(skill)});
function rand(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pairs=[[2,3],[3,2],[-2,3],[-3,2],[3,4],[-5,2],[5,2],[2,1],[-3,1],[4,5],[-4,5],[5,4],[7,3],[-7,3],[3,1],[5,1],[1,4],[-1,4],[7,2],[-7,2],[4,3],[-4,3],[3,5],[6,5]];
const langPairs=[[2,1],[-2,1],[3,1],[-3,1],[1,2],[-1,2],[1,3],[-1,3]];
const expr=(n,d=1)=>n===d?"x":n===-d?"-x":fr(n,d)+"x";
const eq=(n,d,b)=>tex("y="+expr(n,d)+(b>0?"+"+num(b):b<0?num(b):""));
const formula=tex("m=\\frac{y_2-y_1}{x_2-x_1}=\\frac{\\Delta y}{\\Delta x}");
function scenario(i,seed,kind="math"){
 let r=rand(seed*3793+i*977+7831),k=(i+seed)%24, [n,d]=pairs[k],b=(2+(i+seed*3)%7)*(Math.floor((i+seed)/2)%2?-1:1),ctx=kind==="context",language=kind==="language";
 let xl="x",yl="y",title="Linear relationship",statement="",unit="",phrase="";
 if(!ctx&&!language)b=Math.abs(n)*(2+2*((i+seed)%2))*Math.sign(b);
 if(language){[n,d]=langPairs[(i+seed)%langPairs.length];let abs=Math.abs(n);phrase=d===1?(abs===2?"twice":"three times")+" "+(n<0?"the opposite of ":"")+"x":"the quotient of "+(n<0?"the opposite of x":"x")+" and "+d;statement="The value of y is "+Math.abs(b)+(b>0?" more than ":" less than ")+phrase+"."}
 if(ctx){
   let j=(i+seed)%6;[n,d]=[[3,2],[7,4],[4,5],[5,2],[3,1],[7,2]][j];b=Number((2+(i+seed)%7).toFixed(2));
   const mode=(i+seed)%4;
   if(mode===0){xl="Items";yl="Total cost ($)";unit="dollars per item";statement="A shop charges $"+(n/d).toFixed(2)+" per item plus a one-time fee of $"+b.toFixed(2)+"."}
   if(mode===1){xl="Items";yl="Total cost ($)";b=-b;unit="dollars per item";statement="Each item costs $"+(n/d).toFixed(2)+". A one-time discount of $"+Math.abs(b).toFixed(2)+" is taken off the total price."}
   if(mode===2){xl="Hours";yl="Net earnings ($)";b=-b;unit="dollars per hour";statement="A project begins with a debt of $"+Math.abs(b).toFixed(2)+". It earns $"+(n/d).toFixed(2)+" each hour."}
   if(mode===3){xl="Minutes";yl="Water (L)";b=20+(i+seed)%11;n=-n;unit="liters per minute";statement="A tank starts with "+b+" liters and drains "+num(Math.abs(n/d))+" liters each minute at a constant rate until empty."}
   title=xl+" and "+yl;
 }
 let m=n/d,ys=x=>Number((m*x+b).toFixed(8)),x0=ctx&&xl==="Items"&&b<0?d*Math.max(2,Math.ceil(-b/n)+1):d;
 let xs=ctx?[x0+1,x0+d+1,x0+3*d+2,x0+4*d+3]:[d,2*d,4*d,5*d];
 if(ctx&&n<0) {let max=Math.floor(b/Math.abs(n));xs=[0,1,2,3].map(j=>j*Math.min(d,Math.max(1,Math.floor(b/(3*Math.abs(m))))));}
 let rows=xs.map(x=>[x,ys(x)]);
 // Axis intervals vary independently; choose a shared, readable window for competing lines.
 let sx=d,sy=Math.max(1,Math.abs(n)); if(i%3===1){sx=2*d;sy=Math.max(1,Math.abs(n))}if(i%3===2){sx=d;sy=Math.max(1,Math.abs(n)*2)}
 let xlim=sx*Math.ceil(Math.max(4*d,...xs)/sx),ylim=sy*Math.ceil((Math.abs(b)+Math.abs(m)*xlim*1.25+sy)/sy);
 if(ctx&&n<0)xlim=sx*Math.max(2,Math.floor((b/Math.abs(m))/sx));
 // Prefer grids that expose a small number of exact intersections (not every grid corner).
 // Mathematical graphs use a b value aligned with the y-axis scale.
 if(!ctx&&!language){sx=d;sy=2*Math.abs(n);xlim=d*5;ylim=sy*Math.ceil((Math.abs(b)+Math.abs(m)*xlim*1.25+sy)/sy);}
 if(ctx||language){
   let best=null;
   for(let test=1;test<=Math.max(4,Math.abs(n)*3);test++){
     let hits=0,nn=0;for(let x=ctx?0:-xlim;x<=xlim+1e-8;x+=sx){let y=m*x+b;if(Math.abs(y/test-Math.round(y/test))<1e-8){hits++;if(x!==0)nn++}}
     if(nn>=2){let cost=Math.abs(hits-3)*5+Math.abs(ylim/test-7)*.3;if(best===null||cost<best.cost)best={cost,test}}
   }
   if(best){sy=best.test;ylim=sy*Math.ceil(ylim/sy)}
 }

 let g={title,xl,yl,sx,sy,xmin:ctx?0:-xlim,xmax:xlim,ymin:ctx&&b>=0&&n>0?0:-ylim,ymax:ylim,m,b,skip:false,points:[]};
 return {i,seed,n,d,b,m,rows,ys,g,ctx,language,phrase,statement,unit,xl,yl};
}
const table=s=>tableToken(s.rows,s.xl,s.yl),tv=s=>({token:table(s)}),gv=s=>({token:graphToken(s.g)}),gph=s=>graphToken(s.g);
const val=x=>tex(num(x)),start=s=>val(s.b),rate=s=>fmt(s.n,s.d),equationText=s=>eq(s.n,s.d,s.b);
function hints(s){return ["Identify the starting value: what is the output when the input is zero? Identify the amount of change for one input unit.","Use "+formula+". When building a table, multiply each input by the rate, then add or subtract the starting value.","The rate is "+rate(s)+" and the starting value is "+start(s)+". The relationship is "+equationText(s)+". Compare corresponding table values or graph points."]}
const explain=s=>"The slope is "+rate(s)+" and the starting value is "+start(s)+". At zero input the output is "+start(s)+". Therefore "+equationText(s)+".";
function distinct(c,ws){let seen=new Set([c]);return ws.filter(z=>!seen.has(z.value)&&(seen.add(z.value),true))}
function mc(question,visual,correct,wrong,s,explanation=explain(s)){wrong=distinct(correct,wrong);if(wrong.length<3)throw Error("Not enough distinct choices: "+question);return {question,visual,correct,wrong:wrong.slice(0,3),hints:hints(s),explanation}}
function p(label,correct,wrong,code){wrong=distinct(correct,wrong);return {label,correct,options:[correct,...wrong.map(x=>x.value)],wrong,code:skill(code)}}
function parts(question,visual,ps,s,options){return {question,visual,parts:ps,correct:ps.map(p=>p.correct),wrong:[],hints:hints(s),explanation:explain(s),...(options?{options}:{})}}
function multi(question,visual,correct,wrong,s){wrong=wrong.filter(z=>!correct.includes(z.value));return {question,visual,correct,wrong,options:[...correct,...wrong.map(x=>x.value)],hints:hints(s),explanation:explain(s)}}
function entry(question,visual,s,which="b"){return {question,visual,correct:which==="b"?start(s):rate(s),numeric:which==="b"?[s.b,1]:[s.n,s.d],wrong:[],hints:hints(s),explanation:explain(s)}}
const bWrong=s=>[w(val(-s.b),"Reverses the starting value sign.",5,1),w(rate(s),"Uses the rate instead of the starting value.",2),w(val(0),"Assumes a proportional relationship starts at zero.",1),w(val(s.rows[0][1]),"Uses the first displayed output as the initial value even though the input is not zero.",1),w(val(s.b+1),"Misreads the starting value.",1)];
const rateWrong=s=>[w(fmt(s.d,s.n),"Divides the input change by the output change.",2),w(val(s.b),"Uses the initial value as the rate.",2),w(fmt(-s.n,s.d),"Reverses slope sign.",5),w(fmt(s.n*2,s.d),"Doubles the rate.",2),w(val(0),"Treats the rate as zero.",2)];
const eqWrong=s=>[w(eq(s.n,s.d,-s.b),"Reverses the starting value sign.",3,5),w(eq(s.n,s.d,0),"Leaves out the starting value.",1,4),w(eq(-s.n,s.d,s.b),"Reverses the slope sign.",3,5),w(eq(s.b,1,s.m),"Switches the slope and starting value.",2),w(eq(s.n*2,s.d,s.b),"Doubles the slope.",2),w(eq(s.d,s.n,s.b),"Reverses the rate.",2)];
function languageWrong(s){
 let a=Math.abs(s.b),ops=[w(eq(s.n,s.d,-s.b),"Reverses more than and less than.",3,4,5),w(eq(-s.n,s.d,s.b),"Misinterprets opposite or the sign of the rate.",3,5),w(eq(s.n,s.d,0),"Drops the more than or less than term.",1,3),w(eq(s.n,s.d,s.b*s.m),"Combines the constant with x before multiplying or dividing.",3,4)];
 // five less than expression: wrong order produces 5 - expression.
 if(s.b<0)ops.unshift(w(eq(-s.n,s.d,a),"Subtracts the expression from the amount instead of starting with the expression after less than.",3,4));
 return ops;
}
function tableWrong(s){let mk=f=>tableToken(s.rows.map(([x])=>[x,Number(f(x).toFixed(8))]),s.xl,s.yl);return [w(mk(x=>s.m*x-s.b),"Uses the correct rate but reverses the starting value sign.",5,1),w(mk(x=>s.m*x),"Ignores the starting value.",1,4),w(mk(x=>s.m*(x+s.b)),"Adds or subtracts the starting value before multiplying.",4),w(mk(x=>s.b*x+s.m),"Switches initial value and rate of change.",2),w(mk(x=>x/s.m+s.b),"Divides by the rate rather than multiplying.",4,2),w(mk(x=>-s.m*x+s.b),"Reverses the slope.",5)]}
function graphWrong(s){let mk=(m,b)=>graphToken({...s.g,m,b});return [w(mk(s.m,-s.b),"Correct rate but reverses the sign of the y-intercept.",1,5),w(mk(s.m,0),"Correct rate but starts at the origin.",1),w(mk(s.m*2,s.b),"Correct initial value but doubles the slope.",2),w(mk(-s.m,s.b),"Correct initial value but reverses the line direction.",5),w(mk(s.m/2,s.b),"Correct initial value but halves the rate.",2)];}
function origin(s,kind="graph"){return mc("What is the starting value of the linear relationship?",kind==="graph"?gv(s):tv(s),start(s),bWrong(s),s)}
function intercept(s,kind="graph"){return mc("Which ordered pair is the y-intercept?",kind==="graph"?gv(s):tv(s),pt(0,s.b),[w(pt(s.b,0),"Confuses x- and y-intercepts.",1),w(pt(0,-s.b),"Reverses the sign of the starting value.",5),w(pt(0,0),"Assumes the line starts at the origin.",1),w(pt(s.rows[0][0],s.rows[0][1]),"Uses a later point as the initial point.",1)],s)}
function rateQuestion(s,kind="graph"){return mc("What is the rate of change?",kind==="graph"?gv(s):tv(s),rate(s),rateWrong(s),s)}
function mb(s,kind="table"){return parts("Identify the slope and starting value of the relationship.",kind==="graph"?gv(s):tv(s),[p("Slope",rate(s),rateWrong(s),2),p("Starting value",start(s),bWrong(s),1),p("Equation",equationText(s),eqWrong(s),6)],s)}
function contextParts(s){return parts(s.statement+" Identify how each quantity is used.",null,[p("Rate of change",rate(s),rateWrong(s),2),p("Starting value",start(s),bWrong(s),1),p("Equation",equationText(s),eqWrong(s),6)],s)}
function languageMC(s){let q=mc(s.statement+" Which equation represents this relationship?",null,equationText(s),languageWrong(s),s);q.hints=["Translate the amount before the phrase and the expression after the phrase separately.","Start with "+tex(expr(s.n,s.d))+", the expression after "+(s.b>0?"more than":"less than")+". "+(s.b>0?"Add ":"Subtract ")+Math.abs(s.b)+".","The equation is "+equationText(s)+"."];return q}
function languageScaffold(s){let rel=s.b>0?"more than":"less than",left=val(Math.abs(s.b)),right=tex(expr(s.n,s.d));let q=parts(s.statement+" Translate both expressions, then put them in the correct order.",null,[
 p("First expression (before the phrase)",left,[w(val(-Math.abs(s.b)),"Treats the amount as negative before choosing an operation.",3),w(right,"Swaps the expressions.",3)],3),
 p("Second expression (after the phrase)",right,[w(tex(expr(-s.n,s.d)),"Misinterprets opposite.",3,5),w(tex(expr(s.d,s.n)),"Reverses multiplication and division.",3),w(left,"Swaps the expressions.",3)],3),
 p("Which expression should you start with?",right,[w(left,"Starts with the amount before "+rel+".",3,4)],3),
 p("Which operation follows?",s.b>0?"Add":"Subtract",[w(s.b>0?"Subtract":"Add","Misinterprets "+rel+".",3,4)],4),
 p("Complete equation",equationText(s),languageWrong(s),3)
 ],s);q.languageScaffold=rel;q.hints=languageMC(s).hints;q.explanation="Translate the amount "+left+" and the expression "+right+". For "+rel+", start with "+right+" and "+(s.b>0?"add":"subtract")+" "+left+". "+equationText(s)+".";return q}
function verbalMulti(s){return multi(s.statement+" Select TWO representations of the relationship.",null,[equationText(s),gph(s)],[graphWrong(s)[0],tableWrong(s)[2],tableWrong(s)[0]],s)}
function tableMatch(s,kind="equation"){let question=kind==="context"||kind==="language"?s.statement+" Which table represents the relationship?":kind==="graph"?"Which table represents the graph?":"Which table represents "+equationText(s)+"?";return mc(question,kind==="graph"?gv(s):null,table(s),tableWrong(s),s)}
function graphMatch(s,kind="equation"){let question=kind==="context"||kind==="language"?s.statement+" Which graph represents this relationship?":kind==="table"?"Which graph represents the table?":"Which graph represents "+equationText(s)+"?";let ws=graphWrong(s);if(s.ctx&&s.b>0&&s.m>0)ws=[ws[1],ws[2],ws[4]];return mc(question,kind==="table"?tv(s):null,gph(s),ws,s)}
function equation(s,kind="table"){return mc(kind==="context"||kind==="language"?s.statement+" Which equation represents the relationship?":"Which equation represents the relationship?",kind==="context"||kind==="language"?null:kind==="graph"?gv(s):tv(s),equationText(s),kind==="language"?languageWrong(s):eqWrong(s),s)}
function outputParts(s){let ps=s.rows.slice(0,3).map(([x,y])=>p("When "+tex("x="+num(x))+", "+tex("y="),val(y),[w(val(s.m*x),"Leaves out the initial value.",1,4),w(val(s.m*(x+s.b)),"Adds the initial value before multiplying.",4),w(val(s.m*x-s.b),"Uses the wrong sign of the starting value.",5),w(val(y+1),"Miscomputes the output.",4)],4));let q=parts((s.ctx?s.statement:"The relationship is "+equationText(s)+".")+" Build the table of corresponding values.",null,ps,s);q.tableBuild=s.rows.slice(0,3).map(r=>r[0]);q.tableLabels=[s.xl,s.yl];q.hints=["Choose the input values from the table, or generate your own table using the same inputs.","Multiply by the rate, then add or subtract the starting value. You may use your TI-84 table feature to check.","The equation is "+equationText(s)+". Compare each calculated output with the corresponding input."];return q}
function tableCell(s){let [x,y]=s.rows[1];return mc("The table represents "+equationText(s)+". Find the missing output.",{token:tableToken(s.rows.map((r,i)=>i===1?[x,"?"]:r),s.xl,s.yl)},val(y),[w(val(s.m*x),"Ignores the starting value.",1,4),w(val(s.m*(x+s.b)),"Adds before multiplying.",4),w(val(s.m*x-s.b),"Uses the wrong starting value sign.",5),w(val(y+1),"Miscomputes the output.",4)],s)}
function signMulti(s){return multi("Select TWO statements that describe "+equationText(s)+".",null,[s.m>0?"The line increases from left to right.":"The line decreases from left to right.","The y-intercept is "+pt(0,s.b)+"."],[w(s.m>0?"The line decreases from left to right.":"The line increases from left to right.","Reverses slope direction.",5),w("The y-intercept is "+pt(0,-s.b)+".","Reverses initial-value sign.",5),w("The line passes through the origin.","Treats a non-proportional relationship as proportional.",1)],s)}
function classify(s){const yes="Proportional",no="Non-proportional";let items=[equationText(s),eq(s.n,s.d,0),eq(-s.n,s.d,-s.b),eq(-s.n,s.d,0)];return parts("Classify each equation by the kind of linear relationship it represents.",null,items.map((x,i)=>p(x,i%2?yes:no,[w(i%2?no:yes,"Confuses zero and nonzero starting values.",1,6)],1)),s,[yes,no])}
function matchSigns(s){let yes="Positive slope",no="Negative slope";return parts("Match each equation to its slope direction.",null,[p(equationText(s),s.m>0?yes:no,[w(s.m>0?no:yes,"Reverses slope sign.",5)],5),p(eq(-s.n,s.d,s.b),s.m>0?no:yes,[w(s.m>0?yes:no,"Reverses slope sign.",5)],5)],s,[yes,no])}
function pointParts(s){let x=s.d*2,y=s.ys(x);return parts("Find two points that represent "+equationText(s)+".",null,[p("When x = 0",pt(0,s.b),[w(pt(s.b,0),"Switches coordinate order.",1),w(pt(0,0),"Ignores the starting value.",1)],1),p("When "+tex("x="+x),pt(x,y),[w(pt(x,s.m*x),"Ignores the starting value.",4),w(pt(y,x),"Reverses coordinates.",7),w(pt(x,s.m*x-s.b),"Uses the opposite initial value.",5)],7)],s)}
function graphBuild(s,kind="equation"){
 let sx=s.i%3===0?1:s.d,sy=1,xmax=sx*Math.max(4,Math.ceil(2*s.d/sx)),ymax=Math.max(5,Math.abs(s.b)+Math.abs(s.n)*2);
 // Include b and b +/- n at selectable grid intersections even on unequal axes.
 if(xmax/sx>8){sx=s.d;xmax=sx*5}
 if(ymax>12){sy=gcd(Math.abs(s.b),Math.abs(s.n));if(sy===1){ymax=Math.abs(s.b)+Math.abs(s.n);xmax=sx*Math.max(3,Math.ceil(s.d/sx))}ymax=sy*Math.ceil(ymax/sy)}
 let g={title:"Coordinate plane",xl:"x",yl:"y",sx,sy,xmin:-xmax,xmax,ymin:-ymax,ymax,m:null,b:0,points:[],skip:ymax/sy>9};
 let prompt=kind==="table"?"Plot two distinct points to represent the linear relationship in the table.":kind==="pair"?"A line passes through "+pt(0,s.b)+" and "+pt(s.d,s.ys(s.d))+". Plot two distinct points to represent this relationship.":"Plot two distinct points to graph "+equationText(s)+".";
 return {question:prompt,visual:{g,...(kind==="table"?{token:tableToken([[s.d,s.ys(s.d)],[2*s.d,s.ys(2*s.d)],[3*s.d,s.ys(3*s.d)]])}:{})},correct:[pt(0,s.b),pt(s.d,s.ys(s.d))],wrong:[],hints:["What is the output when x is zero? Plot the starting value.","Choose another input and calculate the output using the slope and starting value. Read the numerical axis values.","For example, plot "+pt(0,s.b)+" and "+pt(s.d,s.ys(s.d))+". Any two distinct points on the correct line are accepted."],explanation:explain(s)+" One valid pair is "+pt(0,s.b)+" and "+pt(s.d,s.ys(s.d))+".",graphCount:2,graphSlope:[s.n,s.d],graphIntercept:s.b,builder:true}}
const templates=[],diagnosticTemplates=[];
function add(g,title,format,stimulus,factory,kind="math"){let i=templates.filter(t=>t.group===g).length+1;templates.push({id:skill(g)+"-T"+String(i).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,factory,kind})}
function diag(g,title,format,stimulus,factory,kind="math"){diagnosticTemplates.push({id:"8.5B-D"+String(diagnosticTemplates.length+1).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,factory,kind})}
add(1,"Starting value from graph","single","Graph",origin);
add(1,"Starting value without zero input","single","Table",s=>origin(s,"table"));
add(1,"Identify y-intercept as a point","single","Graph",intercept);
add(1,"Proportional versus non-proportional","drag","Equations",classify);
add(1,"Enter the starting value","entry","Table",s=>entry("Enter the starting value.",tv(s),s));
add(2,"Rate from graph","single","Graph",rateQuestion);
add(2,"Rate from table","single","Table",s=>rateQuestion(s,"table"));
add(2,"Rate and starting value from table","inline","Table → Equation",mb);
add(2,"Context: rate and starting value","inline","Verbal description → Equation",contextParts,"context");
add(2,"Enter slope from table","entry","Table",s=>entry("Enter the rate of change.",tv(s),s,"m"));
add(3,"Translate more than and less than","inline","Mathematical verbal description",languageScaffold,"language");
add(3,"Translate the relationship","single","Mathematical verbal description → Equation",languageMC,"language");
add(3,"Mathematical language to table","single","Mathematical verbal description → Table",s=>tableMatch(s,"language"),"language");
add(3,"Select two equivalent representations","multi","Mathematical verbal description → Mixed representations",verbalMulti,"language");
add(3,"Mathematical language to graph","single","Mathematical verbal description → Graph",s=>graphMatch(s,"language"),"language");
add(4,"Build a table of outputs","inline","Equation → Table",outputParts);
add(4,"Find missing output","single","Equation → Table",tableCell);
add(4,"Build a contextual table","inline","Verbal description → Table",outputParts,"context");
add(4,"One-time fee or discount","single","Verbal description → Table",s=>tableMatch(s,"context"),"context");
add(4,"Operation order in verbal equations","single","Mathematical verbal description → Equation",languageMC,"language");
add(5,"Select direction and intercept","multi","Equation",signMulti);
add(5,"Match signs of slopes","match","Equations",matchSigns);
add(5,"Identify signed starting point","single","Graph",intercept);
add(5,"Choose signed graph","single","Equation → Graph",graphMatch);
add(5,"Interpret signed equation from graph","single","Graph → Equation",s=>equation(s,"graph"));
add(6,"Match equation to table","single","Equation → Table",tableMatch);
add(6,"Match equation to graph","single","Equation → Graph",graphMatch);
add(6,"Match contextual graph","single","Verbal description → Graph",s=>graphMatch(s,"context"),"context");
add(6,"Graph to table","single","Graph → Table",s=>tableMatch(s,"graph"));
add(6,"Table to graph","single","Table → Graph",s=>graphMatch(s,"table"));
add(6,"Select two representations","multi","Mathematical verbal description → Mixed representations",verbalMulti,"language");
add(7,"Construct from equation","graph","Equation → Blank coordinate grid",graphBuild);
add(7,"Construct from table","graph","Table → Blank coordinate grid",s=>graphBuild(s,"table"));
add(7,"Construct from two points","graph","Blank coordinate grid",s=>graphBuild(s,"pair"));
add(7,"Find points for plotting","inline","Equation",pointParts);
add(7,"Construct signed line","graph","Equation → Blank coordinate grid",graphBuild);
diag(1,"Starting value from graph","single","Graph",origin);
diag(2,"Context to equation","single","Verbal description → Equation",s=>equation(s,"context"),"context");
diag(3,"Translate mathematical statement","single","Mathematical verbal description → Equation",languageMC,"language");
diag(4,"Select matching table from scenario","single","Verbal description → Table",s=>tableMatch(s,"context"),"context");
diag(5,"Signed slope and intercept","multi","Equation",signMulti);
diag(6,"Mixed representation selection","multi","Mathematical verbal description → Mixed representations",verbalMulti,"language");
diag(7,"Construct from equation","graph","Equation → Blank coordinate grid",graphBuild);
diag(1,"Identify starting value without zero row","entry","Table",s=>entry("Enter the starting value.",tv(s),s));
diag(2,"Rate from table","single","Table",s=>rateQuestion(s,"table"));
diag(3,"Translate quotient or opposite","single","Mathematical verbal description → Table",s=>tableMatch(s,"language"),"language");
diag(4,"Complete missing output","single","Equation → Table",tableCell);
diag(4,"Complete contextual table","inline","Verbal description → Table",outputParts,"context");
diag(5,"Graph sign interpretation","single","Equation → Graph",graphMatch);
diag(5,"Signed y-intercept point","single","Graph",intercept);
diag(6,"Choose table from graph","single","Graph → Table",s=>tableMatch(s,"graph"));
diag(6,"Choose graph from table","single","Table → Graph",s=>graphMatch(s,"table"));
diag(6,"Choose contextual equation","single","Verbal description → Equation",s=>equation(s,"context"),"context");
diag(6,"Select matching graph from scenario","single","Verbal description → Graph",s=>graphMatch(s,"context"),"context");
diag(7,"Graph from table","graph","Table → Blank coordinate grid",s=>graphBuild(s,"table"));
diag(7,"Graph from given coordinates","graph","Blank coordinate grid",s=>graphBuild(s,"pair"));
const variantsPerTemplate=24;
function generate(t,i,seed,ind=false){let idx=(ind?diagnosticTemplates:templates).indexOf(t),s=scenario(i+idx*31,seed+(ind?947:0),t.kind),q=t.factory(s);let tags=[t.stimulus];if(t.stimulus.toLowerCase().includes("table"))tags.push("Table");if(t.stimulus.toLowerCase().includes("graph")||q.builder)tags.push(q.builder?"Graph construction":"Graph");if(t.stimulus.toLowerCase().includes("equation"))tags.push("Equation");if(t.kind==="context")tags.push("Real-world context");if(t.kind==="language")tags.push("Mathematical verbal description");if(t.stimulus.includes("Mixed representations"))tags.push("Graph","Table","Equation");if(q.builder||t.stimulus.toLowerCase().includes("graph")||t.stimulus.includes("Mixed representations")){let g=q.builder?q.visual.g:s.g;tags.push(g.sx===g.sy?"Equal axis intervals":"Different axis intervals",g.xmin<0?"All four quadrants":"First or fourth quadrant")}return {...q,hints:ind?[]:q.hints,id:t.id+"-V"+i+"-"+seed,template:t,code:t.code,format:t.format,stimulus:t.stimulus,tags:[...new Set(tags)]}}
const make=(t,i,seed=0)=>generate(t,i,seed),makeDiagnostic=(t,i,seed=0)=>generate(t,i,seed,true);

const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const termRegex=new RegExp("\\b("+Object.keys(glossary).sort((a,b)=>b.length-a.length).join("|")+")\\b","gi");
function rich(s,support=false){if(typeof s==="string"&&s.startsWith("@sea:"))return seaVisual();if(typeof s==="string"&&s.startsWith("@graph:"))return drawGraph(JSON.parse(s.slice(7)));if(typeof s==="string"&&s.startsWith("@table:"))return drawTable(JSON.parse(s.slice(7)));return String(s??"").split(/(\\\([\s\S]*?\\\))/g).map(p=>p.startsWith("\\(")?(()=>{try{return '<span class="math">'+katex.renderToString(p.slice(2,-2),{throwOnError:false})+'</span>'}catch{return esc(p)}})():support?esc(p).replace(termRegex,m=>'<button class="term" type="button" data-term="'+esc(m.toLowerCase())+'">'+m+'</button>'):esc(p)).join("")}

function uniq(a){return [...new Set(a)]}
function score(q,response){let wrong=q.wrong||[];if(response===null)return{correct:false,signals:[],unanswered:true};if(q.format==="entry"){let m=String(response).trim().replace(/−/g,"-").match(/^([+-]?\d+(?:\.\d+)?)(?:\s*\/\s*([+-]?\d+))?$/),val=m?Number(m[1])/(m[2]?Number(m[2]):1):NaN;return{correct:Number.isFinite(val)&&Math.abs(val-q.numeric[0]/q.numeric[1])<1e-9,signals:Number.isFinite(val)&&Math.abs(val-q.numeric[1]/q.numeric[0])<1e-9?[skill(2),skill(3)]:[]}}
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

window.NonProp85={groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph,pointNames,pt:(p)=>pt(p.x,p.y),rich};

})();