(function(){
"use strict";
const groups=[
["8.5E.01","Recognizing proportionality language and starting value","Connect direct variation, directly proportional, constant ratio and constant multiple to a starting value of zero; distinguish a constant rate alone from proportionality."],
["8.5E.02","Identifying dependent and independent quantities","Use the sentence ___ depends on ___ to determine the dependent variable y and independent variable x."],
["8.5E.03","Organizing consistent word and numerical ratios","Write the word ratio first and keep corresponding quantities in the same numerator or denominator."],
["8.5E.04","Finding and interpreting the constant of proportionality","Calculate the amount per one unit using y divided by x; connect k, slope and rate of change in a proportional relationship."],
["8.5E.05","Solving direct variation problems","Use equivalent ratios, cross multiplication and division to find either unknown quantity; confirm using the rate."],
["8.5E.06","Maintaining consistent measurement units","Translate time and measurements into compatible units before comparing or scaling."],
["8.5E.07","Connecting and verifying proportional relationships","Use tables, equations, graphs and the constant ratio to verify predictions and reject nonproportional representations."]];
const formats={single:"Multiple choice",multi:"Multiple selection",inline:"Inline choice / dropdown",match:"Matching table",drag:"Drag and drop",entry:"Numerical entry"};
const glossary={"direct variation":"A proportional relationship of the form y = kx.","varies directly":"Changes in direct proportion to another quantity.","directly proportional":"Two quantities have a constant ratio for nonzero inputs.","proportional":"A relationship where the output equals a fixed multiple of the input.","constant ratio":"The same quotient for every pair of corresponding nonzero input values.","constant multiple":"A fixed number multiplying a quantity.","starting value":"The output when the input is zero.","dependent variable":"The quantity whose value depends on the input, usually y.","independent variable":"The input quantity, usually x.","word ratio":"A ratio written with the names of the two quantities before inserting numbers.","equivalent ratios":"Ratios representing the same quotient.","numerator":"The top quantity in a fraction or ratio.","denominator":"The bottom quantity in a fraction or ratio.","constant of proportionality":"The fixed number k that multiplies x in y = kx.","unit rate":"The amount of one quantity for exactly one unit of another.","rate of change":"How much the output changes per one unit of input.","slope":"The rate of change along a straight line.","cross multiply":"For equal fractions, multiply diagonally to create an equation.","corresponding":"Values that belong to the same pair.","origin":"The point (0, 0).","half an hour":"30 minutes.","quarter of an hour":"15 minutes.","per":"For each one unit."};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),num=v=>String(+v.toFixed(8)),tex=x=>"\\("+x+"\\)",fr=(n,d=1)=>{let g=gcd(n,d);n/=g;d/=g;return d===1?String(n):"\\frac{"+n+"}{"+d+"}"},fmt=(n,d=1)=>tex(fr(n,d)),val=x=>tex(num(x)),pt=(x,y)=>tex("("+num(x)+","+num(y)+")"),skill=i=>groups[i-1][0],pointNames=["P","Q","R","S","T","U"];
const graphToken=g=>"@graph:"+JSON.stringify(g),tableToken=(rows,xl="x",yl="y")=>"@table:"+JSON.stringify({rows,xl,yl}),w=(value,reason,...codes)=>({value,reason,codes:codes.map(skill)});
function rand(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const ctxs=[
["earnings in dollars","hours worked","dollars","hour","hours","A worker's earnings", "the hours worked","Earnings ($)","Hours"],
["distance in kilometers","hours traveled","kilometers","hour","hours","A cyclist's distance","the hours traveled","Distance (km)","Hours"],
["total cost in dollars","number of notebooks","dollars","notebook","notebooks","The total cost of notebooks","the number of notebooks","Cost ($)","Notebooks"],
["water in liters","minutes elapsed","liters","minute","minutes","The amount of water dispensed","the minutes elapsed","Water (L)","Minutes"],
["number of beads","number of bracelets","beads","bracelet","bracelets","The number of beads used","the number of bracelets made","Beads","Bracelets"],
["mass in grams","number of packages","grams","package","packages","The mass of identical packages","the number of packages","Mass (g)","Packages"]
];
function scenario(i,seed,kind="context"){
 let j=((i+seed)%ctxs.length+ctxs.length)%ctxs.length, c=ctxs[j],r=rand(i*8971+seed*7717+13),k=j===4?2+Math.floor(r()*19):[.6,.75,.8,1.25,1.5,2.4,3.5,4.25,6,7.5,12,13.5,15,20][Math.floor(r()*14)];
 let a=4*(2+(i%24)),b=k*a, target=4*(1+(i%24))+8;if(target===a)target+=4;let out=k*target,fee=2+(i%9),words=["varies directly with","is directly proportional to","is proportional to","is a constant multiple of"],phrase=words[(i+seed)%4];
 let [y,x,yu,xu,xus,subject,object,yl,xl]=c;
 let statement=subject+" "+phrase+" "+object+". "; statement+=["The worker earns $"+num(b)+" in "+a+" hours.","The cyclist travels "+num(b)+" kilometers in "+a+" hours.","A purchase of "+a+" notebooks costs $"+num(b)+".","The machine dispenses "+num(b)+" liters in "+a+" minutes.","Making "+a+" bracelets requires "+num(b)+" beads.","The mass of "+a+" packages is "+num(b)+" grams."][j];
 let eq=tex("y="+num(k)+"x"),wordRatio=tex("\\frac{\\text{"+y+"}}{\\text{"+x+"}}"),reverse=tex("\\frac{\\text{"+x+"}}{\\text{"+y+"}}");
 return {i,k,a,b,target,out,fee,y,x,yu,xu,xus,subject,object,yl,xl,phrase,statement,eq,wordRatio,reverse,rows:[a,a+4,a+12].map(x=>[x,k*x])};
}
const distinct=(c,ws)=>{let seen=new Set([c]);return ws.filter(z=>!seen.has(z.value)&&(seen.add(z.value),true))};
function hints(s){return ["Read the two quantities. Ask: which quantity depends on the other? The dependent quantity belongs on top.","Write the word ratio "+s.wordRatio+" and replace the words with matching values. For equal ratios, cross multiply and divide.","The known ratio is "+tex("\\frac{"+num(s.b)+"}{"+num(s.a)+"}")+". Each "+s.xu+" corresponds to "+num(s.k)+" "+s.yu+". Use that rate to confirm your answer."]}
function explain(s){return "The "+s.y+" depends on the "+s.x+". The constant of proportionality is "+tex("k=\\frac{"+num(s.b)+"}{"+num(s.a)+"}="+num(s.k))+", or "+num(s.k)+" "+s.yu+" per "+s.xu+". The relationship starts at zero."}
function mc(question,visual,correct,wrong,s,explanation=explain(s),hs=hints(s)){wrong=distinct(correct,wrong);if(wrong.length<3)throw Error("Not enough distinct choices: "+question);return {question,visual,correct,wrong:wrong.slice(0,3),hints:hs,explanation}}
function p(label,correct,wrong,code){wrong=distinct(correct,wrong);return {label,correct,options:[correct,...wrong.map(x=>x.value)],wrong,code:skill(code)}}
function parts(question,visual,ps,s,explanation=explain(s),options){return {question,visual,parts:ps,correct:ps.map(p=>p.correct),wrong:[],hints:hints(s),explanation,...(options?{options}:{})}}
function multi(question,visual,correct,wrong,s,explanation=explain(s)){return {question,visual,correct,wrong,options:[...correct,...wrong.map(z=>z.value)],hints:hints(s),explanation}}
function entry(question,visual,value,s,explanation=explain(s)){return {question,visual,correct:val(value),numeric:[value,1],wrong:[],hints:hints(s),explanation}}
const startWrong=s=>[w(val(s.b),"Uses the given output as the starting value even though the input is not zero.",1),w(val(s.k),"Confuses the rate with the initial value.",1,4),w(val(s.a),"Uses the input as the starting value.",1,2),w(val(s.fee),"Assumes a fixed fee that was not stated.",1)];
const rateWrong=s=>[w(val(1/s.k),"Reverses the ratio and divides input by output.",3,4),w(val(s.b),"Uses total output instead of the amount per one unit.",4),w(val(s.a),"Uses the given input as the rate.",2,4),w(val(s.k+1),"Miscomputes the rate.",4)];
function predictionWrong(s,back=false){let correct=back?s.target:s.out;return [w(val(back?s.out*s.k:s.target/s.k),"Reverses the rate when solving.",3,5),w(val(back?s.a+(s.out-s.b):s.b+(s.target-s.a)),"Adds equal amounts instead of scaling the ratio.",5),w(val(back?s.out:s.target),"Reports the given quantity rather than the requested one.",2,5),w(val(correct+s.k),"Finds the value for a different input.",5),w(val(correct+1),"Miscomputes the prediction.",5)]}
function start(s){return mc(s.statement+" What is the starting value of this relationship?",null,val(0),startWrong(s),s)}
function lang(s){let fee=s.fee,prop=s.i%2===0;return mc(prop?s.statement+" Which statement is true?":s.subject+" starts at "+fee+" "+s.yu+" when the input is zero, and increases by "+num(s.k)+" "+s.yu+" per "+s.xu+". Which statement is true?",null,prop?"The relationship is proportional and starts at zero.":"The relationship has a constant rate but is not proportional.",[w(prop?"The relationship has a constant rate but is not proportional.":"The relationship is proportional and starts at zero.","Confuses a zero starting value with a nonzero starting value.",1),w("The starting value is the same as the rate of change.","Confuses the rate and starting value.",1,4),w("The relationship does not have a constant rate.","Does not recognize a fixed amount of change.",1,4)],s,prop?explain(s):"The starting value is "+fee+", not zero. A constant rate alone does not make a linear relationship proportional.",["Find the words that tell you whether the quantities vary directly.","Ask what the output is when the input equals zero.","A proportional relationship has a constant ratio and starts at zero. A nonzero starting value prevents proportionality."])}
function languageParts(s){return parts(s.statement+" Identify what the situation tells you.",null,[p("Type of relationship","Proportional",[w("Nonproportional","Does not recognize direct-variation language.",1)],1),p("Starting value",val(0),startWrong(s),1),p("Phrase that identifies the relationship",s.phrase,[w(num(s.a)+" "+s.xus,"Chooses an input rather than relationship language.",1),w(num(s.b)+" "+s.yu,"Chooses an output rather than relationship language.",1)],1)],s)}
function dependencies(s){return parts(s.statement+" Decide which quantity depends on the other.",null,[p("Which dependency sentence makes sense?",s.y+" depends on "+s.x,[w(s.x+" depends on "+s.y,"Reverses the direction of dependence.",2)],2),p("Dependent variable (y)",s.y,[w(s.x,"Swaps dependent and independent quantities.",2)],2),p("Independent variable (x)",s.x,[w(s.y,"Swaps dependent and independent quantities.",2)],2)],s)}
function variable(s){return mc(s.statement+" Which quantity is the dependent variable?",null,s.y,[w(s.x,"Reverses the dependency relationship.",2),w(num(s.k)+" "+s.yu+" per "+s.xu,"Confuses the rate with the variable.",2,4),w(num(s.b)+" "+s.yu,"Chooses one value rather than the quantity that varies.",2)],s)}
function ratioQuestions(s){return parts(s.statement+" Set up a consistent word ratio, then insert the values.",null,[p("Word ratio for "+tex("k=\\frac{y}{x}"),s.wordRatio,[w(s.reverse,"Reverses output and input.",2,3)],3),p("Numerical ratio for the known pair",tex("\\frac{"+num(s.b)+"}{"+num(s.a)+"}"),[w(tex("\\frac{"+num(s.a)+"}{"+num(s.b)+"}"),"Reverses input and output.",3),w(tex("\\frac{"+num(s.b)+"}{"+num(s.target)+"}"),"Uses quantities from different pairs.",3),w(tex("\\frac{"+num(s.a)+"}{"+num(s.target)+"}"),"Compares two input amounts instead of output to input.",3)],3)],s)}
function ratioMC(s,back=false){let unknown=back?"?":num(s.target),right=back?tex("\\frac{"+num(s.out)+"}{x}"):tex("\\frac{y}{"+unknown+"}"),known="\\frac{"+num(s.b)+"}{"+num(s.a)+"}",correct=tex(known+"="+right.slice(2,-2));return mc(s.statement+(back?" How many "+s.xus+" correspond to "+num(s.out)+" "+s.yu+"?":" How many "+s.yu+" correspond to "+num(s.target)+" "+s.xus+"?")+" Which proportion represents the situation?",null,correct,[w(tex("\\frac{"+num(s.a)+"}{"+num(s.b)+"}="+right.slice(2,-2)),"Reverses one side of the proportion only.",3),w(tex(known+"="+(back?"\\frac{x}{"+num(s.out)+"}":"\\frac{"+num(s.target)+"}{y}")),"Places the unknown in the wrong position.",3,5),w(tex("\\frac{"+num(s.b)+"}{"+num(s.target)+"}="+right.slice(2,-2)),"Pairs a given output with the wrong input.",3)],s)}
function rate(s,kind="verbal"){let visual=kind==="table"?{token:tableToken(s.rows,s.xl,s.yl)}:null;return mc((kind==="verbal"?s.statement+" ":"")+"What amount of "+s.yu+" corresponds to one "+s.xu+"?",visual,val(s.k),rateWrong(s),s)}
function rateMeaning(s){return mc(s.statement+" What does the constant of proportionality represent?",null,num(s.k)+" "+s.yu+" per "+s.xu,[w(num(1/s.k)+" "+s.yu+" per "+s.xu,"Divides input by output.",3,4),w(num(s.k)+" "+s.xus+" per unit of "+s.y,"Swaps the units of the rate.",2,4),w(num(s.b)+" "+s.yu+" per "+s.xu,"Confuses total output with amount per one unit.",4)],s)}
function rateWords(s){return multi("For "+s.eq+", select THREE expressions that describe "+tex("k")+".",null,["Constant of proportionality","Slope","Rate of change"],[w("Starting value","Confuses rate with the y-intercept.",1,4),w("Independent variable","Confuses the coefficient with x.",2,4)],s)}
function predict(s,back=false,format="single"){let q=s.statement+" "+(back?"How many "+s.xus+" correspond to "+num(s.out)+" "+s.yu+"?":"How many "+s.yu+" correspond to "+num(s.target)+" "+s.xus+"?");let correct=back?s.target:s.out,ex=explain(s)+" "+(back?tex(num(s.out)+"\\div "+num(s.k)+"="+num(correct)):tex(num(s.k)+"\\times "+num(s.target)+"="+num(correct)))+".";return format==="entry"?entry(q,null,correct,s,ex):mc(q,null,val(correct),predictionWrong(s,back),s,ex)}
function predictionParts(s,back=false){let a=ratioQuestions(s).parts,correct=back?s.target:s.out,unknown=back?"x":"y",equ=back?tex(num(s.b)+"x="+num(s.a*s.out)):tex(num(s.a)+"y="+num(s.b*s.target));let q=parts(s.statement+(back?" Find the number of "+s.xus+" for "+num(s.out)+" "+s.yu+".":" Find the number of "+s.yu+" for "+num(s.target)+" "+s.xus+"."),null,[...a,p("Cross multiply: choose the equation",equ,[w(back?tex(num(s.a)+"x="+num(s.b*s.out)):tex(num(s.b)+"y="+num(s.a*s.target)),"Cross multiplies without matching corresponding quantities.",3,5),w(tex(unknown+"="+num(back?s.out:s.target)),"Does not solve the proportion.",5)],5),p("Divide to find the unknown",val(correct),predictionWrong(s,back),5),p("Confirm the amount per one "+s.xu,val(s.k),rateWrong(s),4)],s,explain(s)+" The unknown equals "+num(correct)+" "+(back?s.xus:s.yu)+".");return q}
function timeScenario(s){let choices=[[30,"half an hour"],[15,"a quarter of an hour"],[60,"one hour"],[90,"one and a half hours"]], [minutes,word]=choices[s.i%4],a=[2,3,5,6][s.i%4],k=2+(s.i%24),b=k*a;return {minutes,word,a,k,b,out:k*minutes}}
function timeQ(s,format="single"){let t=timeScenario(s),q="A machine produces "+t.b+" bottles every "+t.a+" minutes at a constant rate, starting from zero. How many bottles will it produce in "+t.word+"?",ex=t.word[0].toUpperCase()+t.word.slice(1)+" is "+t.minutes+" minutes. The machine produces "+t.k+" bottles per minute. "+tex(t.k+"\\times "+t.minutes+"="+t.out)+".",ws=[w(val(t.k*(t.minutes/60)),"Treats hours as minutes without converting.",6),w(val(t.b*t.minutes),"Treats the given production over several minutes as production per minute.",4,6),w(val(t.k*(t.minutes-1)),"Uses the wrong number of minutes.",6),w(val(t.b),"Uses the original amount without scaling.",5,6)];if(format==="inline")return parts(q,null,[p("Number of minutes in "+t.word,val(t.minutes),[w(val(t.minutes/60),"Uses hours instead of minutes.",6),w(val(t.minutes+15),"Misinterprets the duration.",6)],6),p("Bottles per minute",val(t.k),[w(val(t.b),"Uses the total rather than the per-minute rate.",4),w(val(1/t.k),"Reverses the ratio.",3,4)],4),p("Total number of bottles",val(t.out),ws,5)],s,ex);if(format==="entry")return entry(q,null,t.out,s,ex);return mc(q,null,val(t.out),ws,s,ex,["Translate the requested time into minutes.","Find the scale factor between the given minutes and requested minutes, or find bottles per minute.","Multiply "+t.k+" bottles per minute by "+t.minutes+" minutes."])}
function measure(s){let a=2+s.i%12,k=3+s.i%7,b=a*k,t=100*(2+s.i%8),out=t/100*k;return mc("A ribbon costs $"+b+" for "+a+" meters. What is the cost of "+t+" centimeters of ribbon? The cost varies directly with length.",null,val(out),[w(val(t*k),"Uses centimeters as meters.",6),w(val(t/10*k),"Converts using 10 rather than 100 centimeters per meter.",6),w(val(t/100/k),"Divides by the rate instead of multiplying.",5),w(val(out+1),"Miscomputes the cost.",5)],s,"There are 100 centimeters in a meter. "+t+" centimeters is "+(t/100)+" meters. At $"+k+" per meter, the cost is $"+out+".",["Convert centimeters to meters first.","Determine the cost per meter.","Divide "+t+" by 100 and multiply by "+k+"."])}
function tableQ(s){let table=tableToken([[s.a,s.b],[s.target,"?"],[s.target+4,s.k*(s.target+4)]],s.xl,s.yl);return mc("The table represents a direct variation. What is the missing value?",{token:table},val(s.out),predictionWrong(s),s)}
function equation(s){return mc(s.statement+" Which equation represents the relationship, where x is "+s.x+" and y is "+s.y+"?",null,s.eq,[w(tex("y="+num(1/s.k)+"x"),"Reverses the rate.",3,4),w(tex("y="+num(s.k)+"x+"+s.fee),"Adds an initial value to a proportional situation.",1,7),w(tex("y="+num(s.b)+"x"),"Uses the total output as the rate.",4),w(tex("y="+num(s.k+1)+"x"),"Miscomputes the coefficient.",4)],s)}
function graphQ(s){let sx=4,sy=s.k*8;let g={title:s.yl+" and "+s.xl,xl:s.xl,yl:s.yl,sx,sy,xmin:0,xmax:32,ymin:0,ymax:sy*5,m:s.k,b:0,skip:false,points:[]};return mc("Which graph represents "+s.eq+"? Here x represents "+s.x+" and y represents "+s.y+".",null,graphToken(g),[w(graphToken({...g,m:s.k/2}),"Chooses half the correct rate.",4,7),w(graphToken({...g,b:sy}),"Chooses a nonzero starting value.",1,7),w(graphToken({...g,m:s.k*2}),"Chooses twice the correct rate.",4,7)],s)}
function tableChoose(s){let xs=[s.a,s.target,s.target+4],mk=(f)=>tableToken(xs.map(x=>[x,+f(x).toFixed(8)]),s.xl,s.yl);return mc(s.statement+" Which table represents this relationship?",null,mk(x=>s.k*x),[w(mk(x=>s.k*x+s.fee),"Adds a nonzero starting value.",1,7),w(mk(x=>x/s.k),"Reverses the rate.",3,7),w(mk(x=>s.b+x-s.a),"Assumes an additive relationship instead of a constant ratio.",5,7)],s)}
function selectPairs(s){let correct=[pt(s.a,s.b),pt(s.target,s.out)],wrong=[w(pt(s.target,s.out+s.fee),"Adds an initial amount to an otherwise proportional pair.",1,7),w(pt(s.target,s.target/s.k),"Reverses the rate.",3,7),w(pt(s.a,s.b+s.fee),"Chooses an output with a nonproportional offset.",7)];return multi("Select TWO ordered pairs that satisfy "+s.eq+".",null,correct,wrong,s)}
function classify(s){let yes="Proportional",no="Nonproportional",labels=[s.eq,tex("y="+num(s.k)+"x+"+s.fee),tableToken([[0,0],[s.a,s.b],[s.target,s.out]]),tableToken([[0,s.fee],[s.a,s.b+s.fee],[s.target,s.out+s.fee]])];return parts("Classify each representation.",null,labels.map((x,i)=>p(x,i%2?no:yes,[w(i%2?yes:no,"Confuses constant rate with a zero starting value.",1,7)],1)),s,"Proportional relationships all start at zero. A constant rate with a nonzero starting value is nonproportional.",[yes,no])}
function matchVars(s){return parts(s.statement+" Match each quantity to its role.",null,[p(s.y,"Dependent variable",[w("Independent variable","Reverses the dependency.",2)],2),p(s.x,"Independent variable",[w("Dependent variable","Reverses the dependency.",2)],2)],s,explain(s),["Dependent variable","Independent variable"])}
const templates=[],diagnosticTemplates=[];
function register(bank,g,title,format,stimulus,factory){let count=bank===templates?bank.filter(t=>t.group===g).length+1:bank.length+1;bank.push({id:(bank===templates?skill(g)+"-T":"8.5E-D")+String(count).padStart(2,"0"),group:g,code:skill(g),title,format,stimulus,factory,kind:"context"})}
const add=(...a)=>register(templates,...a),diag=(...a)=>register(diagnosticTemplates,...a);
add(1,"Recognize direct variation language","inline","Verbal description",languageParts);
add(1,"Distinguish proportionality from constant rate","single","Verbal description",lang);
add(1,"Identify starting value","single","Verbal description",start);
add(1,"Sort proportional and nonproportional representations","drag","Equations and tables",classify);
add(1,"Starting-value checkpoint","inline","Verbal description",languageParts);
add(2,"Complete the depends-on sentence","inline","Verbal description",dependencies);
add(2,"Match quantities to variables","match","Verbal description",matchVars);
add(2,"Identify dependent quantity","single","Verbal description",variable);
add(2,"Interpret the quantities","inline","Verbal description",dependencies);
add(3,"Word ratio before numbers","inline","Verbal description → Ratio",ratioQuestions);
add(3,"Proportion with unknown output","single","Verbal description → Ratio",ratioMC);
add(3,"Proportion with unknown input","single","Verbal description → Ratio",s=>ratioMC(s,true));
add(3,"Set up the word and numerical ratios","inline","Verbal description → Ratio",ratioQuestions);
add(4,"Amount per one unit","single","Verbal description",rate);
add(4,"Interpret constant of proportionality","single","Verbal description",rateMeaning);
add(4,"Equivalent vocabulary for k","multi","Equation",rateWords);
add(4,"Find the rate from a table","single","Table",s=>rate(s,"table"));
add(4,"Enter the rate","entry","Verbal description",s=>entry(s.statement+" Enter the amount of "+s.yu+" per "+s.xu+".",null,s.k,s));
add(5,"Scaffold cross multiplication: output","inline","Verbal description → Ratio",predictionParts);
add(5,"Scaffold cross multiplication: input","inline","Verbal description → Ratio",s=>predictionParts(s,true));
add(5,"Predict an output","single","Verbal description",predict);
add(5,"Predict an input","single","Verbal description",s=>predict(s,true));
add(5,"Enter unknown output","entry","Verbal description",s=>predict(s,false,"entry"));
add(5,"Enter unknown input","entry","Verbal description",s=>predict(s,true,"entry"));
add(6,"Convert hours to minutes then solve","inline","Verbal description",s=>timeQ(s,"inline"));
add(6,"Predict with time conversion","single","Verbal description",timeQ);
add(6,"Convert metric units","single","Verbal description",measure);
add(6,"Enter converted-time prediction","entry","Verbal description",s=>timeQ(s,"entry"));
add(7,"Complete a proportional table","single","Table",tableQ);
add(7,"Choose the proportional equation","single","Verbal description → Equation",equation);
add(7,"Choose the proportional graph","single","Equation → Graph",graphQ);
add(7,"Choose the proportional table","single","Verbal description → Table",tableChoose);
add(7,"Verify two corresponding pairs","multi","Equation → Ordered pairs",selectPairs);
add(7,"Confirm proportionality","drag","Equations and tables",classify);
diag(1,"Identify proportional relationship","single","Verbal description",lang);
diag(1,"Starting value","single","Verbal description",start);
diag(2,"Dependent quantity","single","Verbal description",variable);
diag(3,"Choose correct proportion","single","Verbal description → Ratio",ratioMC);
diag(3,"Choose proportion with unknown input","single","Verbal description → Ratio",s=>ratioMC(s,true));
diag(4,"Interpret rate","single","Verbal description",rateMeaning);
diag(4,"Rate from table","single","Table",s=>rate(s,"table"));
diag(5,"Predict output","single","Verbal description",predict);
diag(5,"Predict input","single","Verbal description",s=>predict(s,true));
diag(5,"Enter prediction","entry","Verbal description",s=>predict(s,false,"entry"));
diag(5,"Enter unknown input","entry","Verbal description",s=>predict(s,true,"entry"));
diag(6,"Time conversion and prediction","single","Verbal description",timeQ);
diag(6,"Metric conversion and prediction","single","Verbal description",measure);
diag(6,"Enter prediction with time units","entry","Verbal description",s=>timeQ(s,"entry"));
diag(7,"Predict missing table value","single","Table",tableQ);
diag(7,"Match equation to scenario","single","Verbal description → Equation",equation);
diag(7,"Match graph to equation","single","Equation → Graph",graphQ);
diag(7,"Choose appropriate table","single","Verbal description → Table",tableChoose);
diag(7,"Verify two ordered pairs","multi","Equation → Ordered pairs",selectPairs);
diag(4,"Determine per-unit quantity","single","Verbal description",rate);
const variantsPerTemplate=24;
function generate(t,i,seed,ind=false){let idx=(ind?diagnosticTemplates:templates).indexOf(t),s=scenario(i+idx*31,seed+(ind?947:0)),q=t.factory(s);
if(t.factory===rateWords){q.hints=["Look at the number multiplying x.","In a proportional relationship, the same number tells how much y changes as x increases by one.","Constant of proportionality, slope and rate of change all describe k in y = kx."];q.explanation="In "+s.eq+", k = "+num(s.k)+". It is the constant of proportionality, slope, and rate of change. The starting value is zero."}
if(t.factory===classify){q.hints=["Check whether each representation starts at zero.","For every nonzero input, divide the output by the input. Is the ratio constant?","A linear relationship with a nonzero starting value is not proportional."];}
if(t.factory===graphQ||t.factory===selectPairs){q.hints=["Identify the coefficient multiplying x.","Multiply an input by that coefficient to find its corresponding output. Check the axis labels or ordered pair.","The line has slope "+num(s.k)+" and starts at the origin. Every valid pair satisfies "+s.eq+"."];q.explanation="Every valid representation of "+s.eq+" has a starting value of zero and rate of "+num(s.k)+". Verify by multiplying each input by "+num(s.k)+".";}
if(t.title.toLowerCase().includes("time")||t.title.includes("hours to minutes")){let a=timeScenario(s);q.hints=["Translate "+a.word+" into minutes.","Divide the given bottle count by the given number of minutes, or compare the two durations using a scale factor.","Use "+a.minutes+" minutes and "+a.k+" bottles per minute. Multiply to predict the total."];}
if(t.factory===measure&&t.format==="single"){} 
let tags=[t.stimulus];for(let key of ["Table","Graph","Equation","Ratio","Ordered pairs","Verbal description"])if(t.stimulus.toLowerCase().includes(key.toLowerCase()))tags.push(key);return {...q,hints:ind?[]:q.hints,id:t.id+"-V"+i+"-"+seed,template:t,code:t.code,format:t.format,stimulus:t.stimulus,tags:[...new Set(tags)]}}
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


window.Direct85={groups,formats,templates,diagnosticTemplates,make,makeDiagnostic,shuffle,score,graph,pointNames,pt:(p)=>pt(p.x,p.y),rich};
})();
