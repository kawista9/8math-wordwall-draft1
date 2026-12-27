(function(){
"use strict";
const groups=[
["8.5I.01","Identify the independent and dependent variables","Ask what changes in response to what: the total cost depends on the quantity. The independent variable is the input; the dependent variable is the output."],
["8.5I.02","Translate mathematical language","Translate each phrase into a term. Each, every and per indicate multiplication by the corresponding quantity; decrease indicates a negative rate."],
["8.5I.03","Distinguish fixed, recurring and total amounts","Separate the amount paid once from the amount per unit and the total at a particular input."],
["8.5I.04","Recognize coordinate pairs in a situation","Organize the input and corresponding output in a table before calculating. Keep the units with each column."],
["8.5I.05","Determine the signed rate of change","Choose convenient points and divide the change in output by the change in input, keeping subtraction order consistent."],
["8.5I.06","Find the starting value","Look for the output when the input is zero. If it is missing, work backward using the rate or substitute a point into y = mx + b."],
["8.5I.07","Read graph scales and intercepts","Read the actual axis labels, not the number of boxes. The y-intercept has x = 0; the x-intercept has y = 0."],
["8.5I.08","Recognize equivalent fractions and decimals","Divide numerator by denominator to recognize equivalent slope and starting values."],
["8.5I.09","Combine fixed and recurring amounts","Combine fees paid once; combine amounts charged per unit only when they refer to the same input."],
["8.5I.10","Construct the linear model","Put the signed rate on the independent variable and the starting value in the constant term. Check a given input and output."]];
const formats={single:"Multiple choice",multi:"Multiple selection",inline:"Inline choice / dropdown",match:"Matching",drag:"Drag and drop",entry:"Numerical entry"};
const glossary={"independent variable":"The input quantity; it does not depend on the output.","dependent variable":"The output quantity; its value depends on the input.","input":"The independent variable, usually x.","output":"The dependent variable, usually y.","slope-intercept form":"An equation y = mx + b, where m is the rate of change and b is the starting value.","rate of change":"Change in output divided by change in input.","unit rate":"Amount of output for one unit of input.","slope":"Change in y divided by change in x.","y-intercept":"The point on the graph where x is zero. Its y-coordinate is the starting value b.","x-intercept":"The point on the graph where y is zero.","starting value":"Output when the input equals zero.","fixed cost":"A cost paid once or a starting cost, rather than a cost per item.","one-time":"Occurs once, not for each unit.","per":"For each one unit of the quantity named.","each":"For every one of the items.","every":"For each recurring unit of a quantity.","total":"The entire combined amount.","coordinate pair":"An ordered input and its corresponding output, written (x, y).","ordered pair":"An input and its corresponding output written (x, y).","linear relationship":"A relationship with a constant rate of change, represented by a straight line.","constant":"A value that does not change.","coefficient":"The number multiplying a variable.","equivalent":"Having the same mathematical value.","decrease":"Become less; in a linear model the rate of change is negative.","increase":"Become greater; in a linear model the rate of change is positive.","scale":"The numerical value represented by an interval on an axis.","proportional":"A linear relationship of the form y = kx, with starting value zero.","substitute":"Replace a variable with its known value.","corresponding":"Belonging to the same input-output pair."};
const num=x=>String(+x.toFixed(8)),tex=x=>"\\("+x+"\\)",val=x=>tex(num(x)),pt=(x,y)=>tex("("+num(x)+","+num(y)+")"),skill=i=>groups[i-1][0],pointNames=["P","Q","R","S","T","U"],money=x=>"$"+x.toFixed(2);
const graphToken=g=>"@graph:"+JSON.stringify(g),tableToken=(rows,xl="x",yl="y")=>"@table:"+JSON.stringify({rows,xl,yl}),w=(value,reason,...codes)=>({value,reason,codes:codes.map(skill)});
function rand(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function gcd(a,b){return b?gcd(b,a%b):Math.abs(a)}
function frac(x){let sign=x<0?"-":"";x=Math.abs(x);for(let d=1;d<=100;d++){let n=Math.round(x*d);if(Math.abs(n/d-x)<1e-7)return d===1?sign+n:sign+"\\frac{"+n+"}{"+d+"}"}return sign+num(x)}
function line(m,b=0,x="x",y="y",f=false){let c=m===1?"":m===-1?"-":f?frac(m):num(m);return tex(y+"="+(m?c+x+(b>0?"+"+(f?frac(b):num(b)):b<0?(f?frac(b):num(b)):""):(f?frac(b):num(b))))}
function unique(correct,wr){let seen=new Set([correct]);return wr.filter(z=>!seen.has(z.value)&&(seen.add(z.value),true))}
function mc(question,visual,correct,wrong,explanation,hints){wrong=unique(correct,wrong);if(wrong.length<3)throw Error("not enough choices "+question);return {question,visual,correct,wrong:wrong.slice(0,3),explanation,hints}}
function part(label,correct,wrong,code){wrong=unique(correct,wrong);return {label,correct,options:[correct,...wrong.map(x=>x.value)],wrong,code:skill(code)}}
function parts(question,visual,ps,explanation,hints,options){return {question,visual,parts:ps,correct:ps.map(p=>p.correct),wrong:[],explanation,hints,...(options?{options}:{})}}
function multi(question,visual,correct,wrong,explanation,hints){wrong=wrong.filter(z=>!correct.includes(z.value));return {question,visual,correct,wrong,options:[...correct,...wrong.map(z=>z.value)],hints,explanation}}
function entry(question,visual,value,explanation,hints){return {question,visual,correct:val(value),numeric:[value,1],wrong:[],explanation,hints}}
const H={
variables:["Read the question. Which quantity is the input?","Use the sentence: ___ depends on ___. The first blank is the output.","Put the independent quantity on the horizontal axis or first column."],
verbal:["Identify what is measured and what the question asks.","Identify the amount at zero and the amount per unit. Use a negative rate when the amount decreases.","Write the recurring amount times the input, then include the fixed amount."],
table:["Look for an input of zero. If it appears, read its corresponding output.","Choose two convenient pairs and compute change in output divided by change in input.","If zero is not shown, substitute one pair and your slope into y = mx + b, or work backward along the table."],
graph:["Start at the y-axis. Read the numerical value where the line crosses it, if visible.","Look at the line from left to right to predict the sign of the slope. Choose two precise grid intersections.","Calculate change in y divided by change in x using axis values, not the number of grid boxes."],
pairs:["Write the two input-output pairs in a table.","Subtract the outputs in the same order as the inputs, then divide.","Substitute either pair into y = mx + b and solve for b. You can verify in a TI-84 or Desmos table using linear regression."],
combo:["Underline each amount and its unit.","Separate amounts paid once from amounts per item. If a price is given for several items, divide by their number.","Combine the fixed amounts and the per-unit amounts separately, then write the equation."],
equiv:["Identify which value represents m and which represents b.","Divide the numerator by the denominator to compare a fraction with a decimal.","The coefficient belongs with the input. The standalone number is the output at zero."]};
function scenario(i,seed){let r=rand(i*9113+seed*3517+123),int=n=>1+Math.floor(r()*n),slopes=[-3,-2.5,-1.5,-.75,-.25,.25,.5,.75,1.25,1.5,2.5,3,4,5],m=slopes[(i+int(14))%14],b=[-8,-6,-4,-2.5,-1.5,0,2,3.5,5,6,8,10][(i+int(12))%12],x1=1+int(5),dx=2+int(5),fee=6+int(25),fee2=2+int(7),rate=[.5,.75,1.25,1.5,2.25,2.75,3.5,4.25][(i+int(8))%8],qty=3+int(6),item=["notebooks","stickers","plants","tickets","prints","folders","pens","candles"][(i+int(8))%8];return {i,seed,r,int,m,b,x1,dx,fee,fee2,rate,qty,item}}
const explain=(m,b,x="x",y="y")=>"The rate is "+val(m)+" and the starting value is "+val(b)+". The model is "+line(m,b,x,y)+".";
function eqWrong(m,b,x="x",y="y",f=false){return [
 w(line(b,m,x,y,f),"Interchanges slope and starting value.",10,3),
 w(line(-m,b,x,y,f),"Reverses the direction of change.",5,2),
 w(line(m,-b,x,y,f),"Uses the opposite starting value.",6,10),
 w(line(m,0,x,y,f),"Assumes proportionality and omits the fixed starting value.",3,6),
 w(line(1/m,b,x,y,f),"Reverses change in output and change in input.",5),
 w(line(m,b+m,x,y,f),"Uses an output at a nonzero input as the starting value.",6),
 w(line(m+1,b,x,y,f),"Uses an incorrect rate.",5)];}
function eqMC(q,v,m,b,h,x="x",y="y",f=false,extra=[]){return mc(q,v,line(m,b,x,y,f),[...extra,...eqWrong(m,b,x,y,f)],explain(m,b,x,y),h)}
function eqParts(q,v,m,b,h,x="x",y="y",f=false){let vnum=n=>tex(f?frac(n):num(n));return parts(q,v,[part("Rate of change (m)",vnum(m),[w(vnum(-m),"Reverses the sign.",5),w(vnum(1/m),"Reverses rise and run.",5),w(vnum(b),"Confuses the starting value with the slope.",10)],5),part("Starting value (b)",vnum(b),[w(vnum(-b),"Reverses the sign of the starting value.",6),w(vnum(m),"Uses slope as starting value.",10),w(vnum(b+m),"Uses the output at input 1.",6)],6),part("Write the equation.",line(m,b,x,y,f),eqWrong(m,b,x,y,f),10)],explain(m,b,x,y),h)}
function variable(s){let q="A printing shop charges "+money(s.fee)+" to set up a print order and "+money(s.rate)+" per print. Let p represent the number of prints and c represent total cost.";return mc(q+" Which statement describes the variables?",null,"p is the independent variable; c is the dependent variable.",[w("c is the independent variable; p is the dependent variable.","Reverses the input and output.",1),w("Both p and c are independent variables.","Does not identify the dependent quantity.",1),w("p represents cost; c represents quantity.","Misreads the variables defined in the question.",1)],"Total cost depends on the number of prints.",H.variables)}
function story(s,negative=false){let m=negative?-s.rate:s.rate,b=negative?20+s.fee*5:s.fee,x=negative?"w":"p",y=negative?"t":"c",q=negative?"A tank initially contains "+b+" gallons. Its water decreases by "+num(s.rate)+" gallons every week. Let w be the number of weeks and t the gallons remaining.":"A shop charges a one-time fee of "+money(b)+" plus "+money(m)+" per poster. Let p be the number of posters and c be total cost.";return {m,b,x,y,q}}
function storyQ(s,negative=false,form="single"){let {m,b,x,y,q}=story(s,negative);return form==="inline"?eqParts(q+" Identify the information and construct the model.",null,m,b,H.verbal,x,y):eqMC(q+" Which equation models this relationship?",null,m,b,H.verbal,x,y)}
function infoQ(s){let q="A workshop charges "+money(s.fee)+" once. The total cost for "+s.qty+" participants is "+money(s.fee+s.rate*s.qty)+". Let x be the number of participants and y the total cost.";return mc(q+" What information is directly given?",null,"The starting value and one coordinate pair.",[w("The rate and starting value.","Confuses total cost with a unit rate.",3,4),w("Only the rate of change.","Treats the fixed fee as a rate.",3),w("Two nonzero coordinate pairs.","Does not distinguish the starting value from a nonzero input.",4)],"The starting value is the fixed charge. The total for the given number of participants gives one nonzero pair.",H.combo)}
function combined(s,form="single"){let m=s.rate,b=s.fee+s.fee2,q="An art studio charges "+money(s.fee)+" for a frame and "+money(s.fee2)+" for mounting a photograph. Extra prints cost "+money(m*s.qty)+" for "+s.qty+". Let x be the number of extra prints and y the total cost of one framed photograph with those prints.";let ex=[w(line(m*s.qty,b),"Uses the total price of several prints as the unit rate.",3,5),w(line(m,s.fee),"Ignores the mounting charge.",9),w(line(m+s.fee2,s.fee),"Treats a one-time mounting charge as a per-print charge.",9,3)];if(form==="inline")return parts(q+" Build the equation.",null,[part("Combined fixed cost",val(b),[w(val(s.fee),"Omits mounting.",9),w(val(s.fee2),"Omits frame.",9),w(val(m*s.qty),"Uses print total as fixed cost.",3)],9),part("Cost per extra print",val(m),[w(val(m*s.qty),"Does not divide by the number of prints.",5),w(val(1/m),"Reverses the division.",5),w(val(s.fee),"Uses the fixed fee.",3)],5),part("Equation",line(m,b),[...ex,...eqWrong(m,b)],10)],explain(m,b),H.combo);return eqMC(q+" Which equation models the total?",null,m,b,H.combo,"x","y",false,ex)}
function twoStory(s,form="single",given=false){let m=s.rate,b=s.fee*3,a=s.qty,c=a+s.dx,y1=b+m*a,y2=b+m*c,q="A delivery service charges a fixed fee plus an amount per package. "+(given?"The fixed fee is "+money(b)+". ":"")+"A delivery of "+a+" packages costs "+money(y1)+". A delivery of "+c+" packages costs "+money(y2)+". Let x represent packages and y represent total cost.";let v={token:tableToken([[a,money(y1)],[c,money(y2)]],"Packages","Total cost")};if(form==="inline")return parts(q+" Organize the situation and construct the equation.",null,[part("First coordinate pair",pt(a,y1),[w(pt(y1,a),"Reverses variables.",1,4),w(pt(a,y2),"Pairs the wrong values.",4)],4),part("Second coordinate pair",pt(c,y2),[w(pt(y2,c),"Reverses variables.",1,4),w(pt(c,y1),"Pairs the wrong values.",4)],4),part("Rate",val(m),[w(val(y1/a),"Divides a total by its input, assuming zero fixed fee.",5,3),w(val(y2-y1),"Uses only change in output.",5)],5),part("Equation",line(m,b),eqWrong(m,b),10)],explain(m,b),H.pairs);
return eqMC(q+" Which equation represents this situation?",null,m,b,H.pairs,"x","y",false,[w(line(y1/a,0),"Divides total cost by package count and assumes proportionality.",3,5),w(line(y2/c,0),"Divides a different total cost by its input, assuming zero starting value.",3,5)])}
function linearTable(s,zero=false,form="single",context=false){let {m,b,x1,dx}=s;if(context){m=-s.rate*100;b=2000+s.fee*100;x1=1;dx=1}let xs=zero?[-dx,0,dx,2*dx]:[x1,x1+dx,x1+2*dx,x1+3*dx],rs=xs.map(x=>[x,num(m*x+b)]),v={token:tableToken(rs,context?"Hours":"x",context?"Tickets remaining":"y")},q=(context?"The table shows the number of tickets remaining after sales began.":"The table shows a linear relationship between x and y.");if(form==="entry")return entry(q+" What is the starting value?",v,b,explain(m,b),H.table);if(form==="inline"||form==="match")return eqParts(q+" Determine the slope and starting value, then write the model.",v,m,b,H.table);return eqMC(q+" Which equation represents the relationship?",v,m,b,H.table)}
function pairQ(s,form="single",blank=false){let {m,b,x1,dx}=s,x2=x1+dx,y1=m*x1+b,y2=m*x2+b;if(blank){x1=-2;x2=4;y1=m*x1+b;y2=m*x2+b}let q="A linear function passes through the points "+pt(x1,y1)+" and "+pt(x2,y2)+".",v=blank?{token:graphToken({title:"Coordinate grid",xl:"x",yl:"y",sx:1,sy:2,xmin:-6,xmax:6,ymin:-30,ymax:30,m:null,b:0,points:[]})}:null;if(form==="entry")return entry(q+" What is the slope?",v,m,explain(m,b),H.pairs);if(form==="inline")return eqParts(q+" Create an equation in slope-intercept form.",v,m,b,H.pairs,"x","y",true);return eqMC(q+" Which equation represents the function?",v,m,b,H.pairs,"x","y",true)}
function graphQ(s,scaled=false,form="single",prop=false){let m=scaled?([-.5,-.25,.25,.5][s.i%4])*10:[-.75,-.5,.5,.75,1.5,2][s.i%6],b=prop?0:scaled?20+(s.i%4)*10:([-6,-4,-2,2,4,6][s.i%6]);let g=scaled?{title:"Tank water level",xl:"Time (min)",yl:"Water (L)",sx:2,sy:10,xmin:0,xmax:12,ymin:0,ymax:100,m,b,skip:false,points:[]}:{title:"Linear relationship",xl:"x",yl:"y",sx:1,sy:1,xmin:-8,xmax:8,ymin:-10,ymax:10,m,b,skip:true,points:[]};if(scaled&&m<0)b=g.b=60+(s.i%3)*10;let v={token:graphToken(g)},q="The graph shows a linear relationship.";if(form==="inline")return eqParts(q+" Find the slope and y-intercept, then construct the equation.",v,m,b,H.graph,"x","y",true);return eqMC(q+" Which equation represents the graph?",v,m,b,H.graph,"x","y",true,[...(scaled?[w(line(m/5,b,"x","y",true),"Counts grid spaces instead of numerical changes.",7,5),w(line(m,b/10,"x","y",true),"Uses the number of grid intervals instead of the intercept value.",7,6)]:b!==0?[w(line(m,-b/m,"x","y",true),"Uses the x-intercept as the starting value.",7,6)]:[])])}
function equivalents(s,form="single"){let m=[.25,.5,.75,1.25,1.5,2.5,-.25,-.75][s.i%8],b=[2.5,3.5,-1.5,4.25][(s.i+s.seed)%4],q="A model has slope "+val(m)+" and starting value "+val(b)+". Which equation represents these values in fraction form?";return eqMC(q,null,m,b,H.equiv,"x","y",true)}
function multiQ(s){let {m,b}=s,v={token:tableToken([[0,num(b)],[2,num(2*m+b)],[4,num(4*m+b)]])};return multi("Select TWO statements that correctly describe the relationship.",v,["The rate of change is "+val(m)+".","The starting value is "+val(b)+"."],[w("The rate of change is "+val(-m)+".","Reverses slope sign.",5),w("The starting value is "+val(b+m)+".","Uses an output at input 1 as the intercept.",6),w("The equation is "+line(m,b+2)+".","Uses an incorrect starting value.",10)],explain(m,b),H.table)}
function sortQ(s){let {m,b}=story(s),opts=["Rate of change","Starting value","Output at a nonzero input"],ps=[part("Cost per poster: "+money(m),opts[0],[w(opts[1],"Treats recurring amount as a fixed fee.",3),w(opts[2],"Confuses rate with output.",3)],3),part("One-time fee: "+money(b),opts[1],[w(opts[0],"Treats fixed fee as recurring.",3),w(opts[2],"Confuses fixed fee with total.",3)],3),part("Total for "+s.qty+" posters: "+money(b+m*s.qty),opts[2],[w(opts[0],"Treats total as unit rate.",3),w(opts[1],"Treats total as starting value.",3)],3)];return parts("Match each amount to what it represents in the cost model.",null,ps,explain(m,b),H.combo,opts)}
function matchQ(s){let {m,b}=s;let ps=[part("Slope",val(m),[w(val(-m),"Wrong sign.",5),w(val(b),"Interchanges values.",10)],5),part("Starting value",val(b),[w(val(b+m),"Uses nonzero input.",6),w(val(m),"Interchanges values.",10)],6)];return parts("Match each feature to the correct value.",{token:tableToken([[0,b],[2,num(b+2*m)],[4,num(b+4*m)]])},ps,explain(m,b),H.table)}
function givenModel(s){let {m,b}=s,q="A relationship has a rate of change of "+val(m)+" and a starting value of "+val(b)+". Which equation models the relationship?";return eqMC(q,null,m,b,H.equiv)}
function diagnosticSlots(s){let {m,b,x1,dx}=s,rs=[[x1,num(m*x1+b)],[x1+dx,num(m*(x1+dx)+b)],[x1+2*dx,num(m*(x1+2*dx)+b)]],v={token:tableToken(rs)},f=n=>tex(frac(n)),options=[...new Set([f(m),f(b),f(-m),f(1/m),f(b+m),f(-b),f(b+2)])],assign=(label,correct,code)=>({label,correct,options,code:skill(code),wrong:options.filter(z=>z!==correct).map(z=>w(z,z===f(code===5?b:m)?"Swaps the slope and starting value.":"Uses an incorrect value for this part of the equation.",code,10))});return {...parts("Create an equation in slope-intercept form that models the table.",v,[assign("Coefficient of x",f(m),5),assign("Constant term",f(b),6)],explain(m,b),H.table),equationSlots:true}}
const templates=[],diagnosticTemplates=[];
function add(code,title,format,stimulus,factory){templates.push({id:"P"+(templates.length+1),code:skill(code),title,format,stimulus,factory})}
function diag(code,title,format,stimulus,factory){diagnosticTemplates.push({id:"D"+(diagnosticTemplates.length+1),code:skill(code),title,format,stimulus,factory})}
add(1,"Identify input and output","single","Verbal description",variable);
add(1,"Use variables other than x and y","single","Direct verbal description",s=>storyQ(s));
add(1,"Organize input-output pairs","inline","Embedded coordinate pairs",s=>twoStory(s,"inline"));
add(1,"Identify the variables in a decreasing situation","single","Direct verbal description",s=>storyQ(s,true));
add(2,"Translate recurring and fixed language","single","Direct verbal description",s=>storyQ(s));
add(2,"Translate decrease into a signed rate","single","Direct verbal description",s=>storyQ(s,true));
add(2,"Construct the model in steps","inline","Direct verbal description",s=>storyQ(s,true,"inline"));
add(2,"Interpret a combined-cost situation","single","Multi-step verbal scenario",combined);
add(3,"Identify given and missing information","single","Embedded coordinate pairs",infoQ);
add(3,"Sort amounts by their meaning","drag","Multi-step verbal scenario",sortQ);
add(3,"Recognize a fixed fee in a cost model","single","Embedded coordinate pairs",s=>twoStory(s,"single",true));
add(3,"Match amounts to their meaning","match","Multi-step verbal scenario",sortQ);
add(4,"Recognize the given coordinate pairs","inline","Embedded coordinate pairs",s=>twoStory(s,"inline"));
add(4,"Model a situation with two embedded pairs","single","Embedded coordinate pairs",twoStory);
add(4,"Use a fixed fee and two totals","single","Embedded coordinate pairs",s=>twoStory(s,"single",true));
add(4,"Use a list of ordered pairs","single","Ordered pairs",pairQ);
add(5,"Calculate the slope from two points","entry","Ordered pairs",s=>pairQ(s,"entry"));
add(5,"Determine signed rate from a table","inline","Table without zero",s=>linearTable(s,false,"inline"));
add(5,"Determine slope from a blank grid and given pairs","single","Blank grid and given points",s=>pairQ(s,"single",true));
add(5,"Find the rate from two real-world totals","single","Embedded coordinate pairs",twoStory);
add(6,"Read the starting value","entry","Table containing zero",s=>linearTable(s,true,"entry"));
add(6,"Calculate a missing starting value","entry","Table without zero",s=>linearTable(s,false,"entry"));
add(6,"Solve for the starting value with a given pair","inline","Ordered pairs",s=>pairQ(s,"inline"));
add(6,"Determine the intercept in a declining context","single","Real-world table",s=>linearTable(s,false,"single",true));
add(7,"Read the graph and select precise points","single","Graph without labeled points",graphQ);
add(7,"Account for different scales","single","Graph with different scales",s=>graphQ(s,true));
add(7,"Find slope and intercept from the graph","inline","Graph without labeled points",s=>graphQ(s,false,"inline"));
add(7,"Interpret a graph with a real-world context","inline","Real-world graph",s=>graphQ(s,true,"inline"));
add(8,"Translate decimals into fraction coefficients","single","Equation",equivalents);
add(8,"Write a fractional model from coordinates","single","Ordered pairs",pairQ);
add(8,"Compare values in multiple forms","inline","Ordered pairs",s=>pairQ(s,"inline"));
add(8,"Identify equivalent slope and intercept","single","Table containing zero",s=>linearTable(s,true));
add(9,"Combine the fixed costs and find a unit rate","single","Multi-step verbal scenario",combined);
add(9,"Build the cost model step by step","inline","Multi-step verbal scenario",s=>combined(s,"inline"));
add(9,"Categorize given amounts","drag","Multi-step verbal scenario",sortQ);
add(9,"Check the cost model using hidden coordinate pairs","single","Embedded coordinate pairs",twoStory);
add(10,"Construct the equation from the given values","single","Numerical values",givenModel);
add(10,"Match slope and starting value","match","Table containing zero",matchQ);
add(10,"Select two correct mathematical features","multi","Table containing zero",multiQ);
add(10,"Write a proportional equation from a graph","single","Graph through origin",s=>graphQ(s,false,"single",true));
diag(1,"Identify the variables and relationship","single","Direct verbal description",variable);
diag(1,"Model a cost using different variables","single","Direct verbal description",s=>storyQ(s));
diag(2,"Translate a decreasing quantity","single","Direct verbal description",s=>storyQ(s,true));
diag(2,"Translate a recurring price and fixed fee","single","Direct verbal description",s=>storyQ(s));
diag(3,"Recognize fixed versus recurring costs","single","Embedded coordinate pairs",s=>twoStory(s,"single",true));
diag(3,"Find the correct cost relationship","single","Multi-step verbal scenario",combined);
diag(4,"Model a verbal situation with two totals","single","Embedded coordinate pairs",twoStory);
diag(4,"Use coordinate pairs provided in a problem","single","Ordered pairs",pairQ);
diag(5,"Find slope from a pair of signed coordinates","single","Blank grid and given points",s=>pairQ(s,"single",true));
diag(5,"Determine the rate","entry","Ordered pairs",s=>pairQ(s,"entry"));
diag(6,"Create an equation from a table","inline","Table without zero",diagnosticSlots);
diag(6,"Determine the starting value in a declining situation","single","Real-world table",s=>linearTable(s,false,"single",true));
diag(7,"Find the equation of a graph with different scales","single","Graph with different scales",s=>graphQ(s,true));
diag(7,"Find the equation from a coordinate graph","single","Graph without labeled points",graphQ);
diag(8,"Interpret fractional coefficients and constants","single","Equation",equivalents);
diag(8,"Read a table with decimal values","single","Table containing zero",s=>linearTable(s,true));
diag(9,"Combine costs and compute per-unit price","single","Multi-step verbal scenario",combined);
diag(9,"Interpret two totals and a one-time fee","single","Embedded coordinate pairs",s=>twoStory(s,"single",true));
diag(10,"Select the correct properties of a model","multi","Table containing zero",multiQ);
diag(10,"Model a proportional graph","single","Graph through origin",s=>graphQ(s,false,"single",true));
const variantsPerTemplate=24;
function generate(t,i,seed,ind=false){let idx=(ind?diagnosticTemplates:templates).indexOf(t),s=scenario(i+idx*31,seed+(ind?947:0)),q=t.factory(s);let tags=[t.stimulus];if(t.stimulus.includes("verbal")||t.stimulus==="Embedded coordinate pairs")tags.push("Verbal description");if(t.stimulus.toLowerCase().includes("graph")||t.stimulus.includes("grid"))tags.push("Graph");if(t.stimulus.toLowerCase().includes("table"))tags.push("Table");return {...q,hints:ind?[]:q.hints,id:t.id+"-V"+i+"-"+seed,template:t,code:t.code,format:t.format,stimulus:t.stimulus,tags:[...new Set(tags)]}}
const make=(t,i,seed=0)=>generate(t,i,seed),makeDiagnostic=(t,i,seed=0)=>generate(t,i,seed,true);

const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const termRegex=new RegExp("\\b("+Object.keys(glossary).sort((a,b)=>b.length-a.length).join("|")+")\\b","gi");
function rich(s,support=false){if(typeof s==="string"&&s.startsWith("@sea:"))return seaVisual();if(typeof s==="string"&&s.startsWith("@graph:"))return drawGraph(JSON.parse(s.slice(7)));if(typeof s==="string"&&s.startsWith("@table:"))return drawTable(JSON.parse(s.slice(7)));return String(s??"").split(/(\\\([\s\S]*?\\\))/g).map(p=>p.startsWith("\\(")?(()=>{try{return '<span class="math">'+katex.renderToString(p.slice(2,-2),{throwOnError:false})+'</span>'}catch{return esc(p)}})():support?esc(p).replace(termRegex,m=>'<button class="term" type="button" data-term="'+esc(m.toLowerCase())+'">'+m+'</button>'):esc(p)).join("")}

function uniq(a){return [...new Set(a)]}
function score(q,response){let wrong=q.wrong||[];if(response===null)return{correct:false,signals:[],unanswered:true};if(q.format==="entry"){let m=String(response).trim().replace(/−/g,"-").match(/^([+-]?\d+(?:\.\d+)?)(?:\s*\/\s*([+-]?\d+))?$/),val=m?Number(m[1])/(m[2]?Number(m[2]):1):NaN;return{correct:Number.isFinite(val)&&Math.abs(val-q.numeric[0]/q.numeric[1])<1e-9,signals:Number.isFinite(val)&&Math.abs(val-q.numeric[1]/q.numeric[0])<1e-9?[skill(5)]:[]}}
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
 if(g.vertical!==undefined)a+='<line x1="'+X(g.vertical)+'" x2="'+X(g.vertical)+'" y1="'+t+'" y2="'+(t+h)+'" stroke="#152b48" stroke-width="3"/>';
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
window.Equation85={groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph,pointNames,pt:(p)=>pt(p.x,p.y),rich};
})();
