'use strict';
function geomSVG(v){
const pi=Math.PI,rad=a=>a*pi/180, polar=(p,d,r)=>[p[0]+r*Math.cos(rad(d)),p[1]+r*Math.sin(rad(d))], fmt=p=>p.map(x=>+x.toFixed(2)).join(' '), ink='#152b48', blue='#246b9d';
let shapes=[],labels=[],bounds=[];
const line=(a,b,c=ink,w=2.3)=>{shapes.push('<path d="M '+fmt(a)+' L '+fmt(b)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>');bounds.push(a,b)};
const label=(p,t,c=ink,size=13)=>{labels.push({p,t,c,size});bounds.push([p[0]-13,p[1]-10],[p[0]+13,p[1]+10])};
const arc=(p,a,b,r=12,c=blue)=>{let u=polar(p,a,r),w=polar(p,b,r);shapes.push('<path d="M '+fmt(u)+' A '+r+' '+r+' 0 '+((b-a+360)%360>180?1:0)+' 1 '+fmt(w)+'" fill="none" stroke="'+c+'" stroke-width="1.7"/>')};
const parallelMark=(x,y)=>{line([x-5,y-5],[x,y],ink,1.7);line([x,y],[x-5,y+5],ink,1.7)};
let rotation=0, cx=0,cy=0;
if(v.kind==='parallel'){
 let t=v.theta,h=70,d=h/Math.tan(rad(t)),p=[-d/2,-h/2],q=[d/2,h/2],n=v.lineNames||['k','m','t'];rotation=v.rotation||0;
 line([-116,p[1]],[116,p[1]]);line([-116,q[1]],[116,q[1]]);line(polar(p,t+180,42),polar(q,t,42));parallelMark(-98,p[1]);parallelMark(-98,q[1]);
 label([133,p[1]],n[0]);label([133,q[1]],n[1]);label(polar(q,t,55),n[2]);
 let angles=[0,t,180,180+t,360];
 [p,q].forEach((pt,i)=>angles.slice(0,4).forEach((a,j)=>{let b=angles[j+1],k=i*4+j+1;arc(pt,a,b,10);let r=j%2===0?30:24;label(polar(pt,(a+b)/2,r),v.labels?.[k]??String(k),v.labels?.[k]?'#174e77':ink,13)}));
}
function tri(a,b,c,origin,base,rotation,names,markLabels,colors,ext=false,extLabel=''){
 let h=base*Math.sin(rad(a))*Math.sin(rad(b))/Math.sin(rad(a+b)),off=h/Math.tan(rad(a));let raw=[[0,0],[base,0],[off,-h]],center=[base/2,-h/2],rot=p=>{let x=p[0]-center[0],y=p[1]-center[1];return[origin[0]+x*Math.cos(rad(rotation))-y*Math.sin(rad(rotation)),origin[1]+x*Math.sin(rad(rotation))+y*Math.cos(rad(rotation))]};let ps=raw.map(rot);for(let i=0;i<3;i++)line(ps[i],ps[(i+1)%3]);if(ext)line(ps[1],rot([base+55,0]));
 let dirs=[[360-a,360],[180,180+b],[b,a+180]].map(([u,w])=>[u+rotation,w+rotation]); // apex sector actually down-right b then down-left 180-a
 dirs[2]=[b+rotation,180-a+rotation];
 for(let i=0;i<3;i++){let [u,w]=dirs[i];if(i===0){u=360-a+rotation;w=360+rotation}if(i===1){u=180+rotation;w=180+b+rotation} if(markLabels[i]!==''||colors){arc(ps[i],u,w,13,colors?.[i]||blue);if(markLabels[i])label(polar(ps[i],(u+w)/2,29),markLabels[i],colors?.[i]||ink,11.5)}
 let mid=(u+w)/2;label(polar(ps[i],mid+180,16),names[i],colors?.[i]||ink,13);}
 if(ext){arc(ps[1],180+b+rotation,360+rotation,17);label(polar(ps[1],(540+b)/2+rotation,40),extLabel||'x',blue,13)}
}
if(v.kind==='triangle'){let [a,b,c]=v.angles;tri(a,b,c,[0,0],155,v.rotation||0,['P','Q','R'],v.labels,null,v.ext,v.extLabel);}
if(v.kind==='similar'){let [a,b,c]=v.angles;let colors=v.color?['#b33e38','#28785d','#315caa']:null;tri(a,b,c,[-92,0],113,-15,v.left,[a+'°',b+'°',''],colors);tri(a,b,c,[88,0],93,145+(v.rotation||0),v.right,[a+'°',b+'°',''],colors); }
if(v.kind==='complex'){
 let y=v.theta,h=76,d=h/Math.tan(rad(y)),u=[-d/2,h/2],b=[d/2,h/2],t=[d/2,-h/2];let L=Math.max(112,d/2+50);
 line([-L,-h/2],[L,-h/2]);line([-L,h/2],[L,h/2]);parallelMark(-L+12,-h/2);parallelMark(-L+12,h/2);line(polar(u,180-y,24),polar(t,360-y,24));line(t,b);line([b[0]-10,b[1]],[b[0]-10,b[1]-10],blue,1.6);line([b[0]-10,b[1]-10],[b[0],b[1]-10],blue,1.6);
 arc(u,180,360-y,15);arc(u,360-y,360,12);arc(t,90,180-y,12);arc(t,180-y,180,13);
 label(polar(u,(180+360-y)/2,34),v.algebraLabels?'U':'x',blue);label(polar(u,360-y/2,37),v.algebraLabels?'V':'y',blue);label(polar(t,180-y/2,40),v.algebraLabels?'W':'z',blue);label(polar(t,(90+180-y)/2,39),v.top+'°',ink,12);
 // perpendicular mark at top on the right
 line([t[0]+10,t[1]],[t[0]+10,t[1]+10],blue,1.5);line([t[0]+10,t[1]+10],[t[0],t[1]+10],blue,1.5);
}
let transform=p=>[p[0]*Math.cos(rad(rotation))-p[1]*Math.sin(rad(rotation)),p[0]*Math.sin(rad(rotation))+p[1]*Math.cos(rad(rotation))];
let bp=bounds.map(transform);let x0=Math.min(...bp.map(p=>p[0]))-12,x1=Math.max(...bp.map(p=>p[0]))+12,y0=Math.min(...bp.map(p=>p[1]))-12,y1=Math.max(...bp.map(p=>p[1]))+12;
let svg='<svg class="angleDiagram" viewBox="'+[x0,y0,x1-x0,y1-y0].join(' ')+'" role="img" aria-label="'+(v.kind==='parallel'?'Two marked parallel lines intersected by a transversal with angle labels':v.kind==='similar'?'Two triangles with corresponding angle measures':v.kind==='complex'?'Parallel lines with diagonal and perpendicular transversals, marked angles x, y and z':'Triangle with labeled angles and vertices')+'"><g transform="rotate('+rotation+')">'+shapes.join('')+'</g>'+labels.map(({p,t,c,size})=>{let [x,y]=transform(p);return '<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="middle" font-size="'+size+'" font-weight="600" fill="'+c+'">'+esc(t)+'</text>'}).join('')+'</svg>';
return svg+(v.angleMeasures?'<div class="angleExpressionKey" aria-label="Given angle measures">'+v.angleMeasures.map(([n,e])=>'<div><span>'+esc(n)+'</span><strong>'+rich(e)+'</strong></div>').join('')+'</div>':'');
}
function explorer(){return '<details class="teacherItem" id="explorer"><summary>Explore movable parallel lines and a transversal</summary><p>Move the transversal and rotate the diagram. Compare the angle positions and measures.</p><div id="exploreDiagram"></div><label>Transversal angle <input type="range" id="transAngle" min="34" max="90" value="55"></label><label>Rotate diagram <input type="range" id="transRotate" min="-90" max="90" value="0"></label><p id="exploreNote"></p></details>'}
function bindExplorer(){let a=by('transAngle'),b=by('transRotate');if(!a||!b)return;let update=()=>{let t=+a.value;by('exploreDiagram').innerHTML=geomSVG({kind:'parallel',theta:t,rotation:+b.value,labels:Object.fromEntries(Array.from({length:8},(_,i)=>[i+1,(i%2?180-t:t)+'°']))});by('exploreNote').textContent=t===90?'All eight angles are right angles.': 'Four angles measure '+t+'° and four measure '+(180-t)+'°. One of each adds to 180°.'};a.oninput=b.oninput=update;update()}
