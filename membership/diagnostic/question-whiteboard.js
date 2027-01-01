/* Shared on-question annotation layer. Marks are local, ungraded and scoped to the active question. */
(function(){
'use strict';
const colors=[['Navy','#17324d'],['Black','#111111'],['Red','#c52b35'],['Blue','#1463c4'],['Green','#16834a'],['Purple','#814cad'],['Yellow','#f4c523']];
let dispose=null;
function html(){return '<section class="question-annotation" aria-label="Question whiteboard"><div class="wb-heading"><button type="button" class="wb-toggle" data-wb="toggle" aria-pressed="false" aria-expanded="false">Whiteboard: Off</button><span class="wb-status" aria-live="polite">Turn on to mark up the question.</span></div><div class="wb-tray" hidden><div class="wb-tools" role="group" aria-label="Drawing tools">'+[['pen','Pen'],['highlight','Highlighter'],['line','Straight line'],['eraser','Eraser']].map(([k,t])=>'<button type="button" data-tool="'+k+'" aria-pressed="false">'+t+'</button>').join('')+'<button type="button" data-wb="undo">Undo</button><button type="button" data-wb="redo">Redo</button><button type="button" data-wb="clear">Clear</button></div><div class="wb-colors" role="group" aria-label="Ink colors"><span>Color</span>'+colors.map(([name,c])=>'<button type="button" class="wb-color" data-color="'+c+'" style="--ink:'+c+'" title="'+name+'" aria-label="'+name+' ink" aria-pressed="false"></button>').join('')+'</div></div></section>'}
function open(){return '<div class="wb-surface">'}
function close(){return '</div>'}
function mount(root,state){
 if(dispose)dispose();const board=root.querySelector('.question-annotation'),surface=root.querySelector('.wb-surface');if(!board||!surface)return;
 const canvas=document.createElement('canvas');canvas.className='wb-canvas';canvas.setAttribute('aria-label','Drawing layer over the question');surface.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return;
 state.strokes??=[];state.redo??=[];state.active??=false;state.tool??='pen';state.color??=colors[0][1];state.highlightColor??=colors[6][1];
 const toggle=board.querySelector('[data-wb="toggle"]'),tray=board.querySelector('.wb-tray'),status=board.querySelector('.wb-status'),undo=board.querySelector('[data-wb="undo"]'),redo=board.querySelector('[data-wb="redo"]'),clear=board.querySelector('[data-wb="clear"]');
 let width=1,height=1,dpr=1,current=null,pointer=null,observer=null,raf=0;
 function controls(){
  toggle.textContent=state.active?'Whiteboard: On':'Whiteboard: Off';toggle.setAttribute('aria-pressed',String(state.active));toggle.setAttribute('aria-expanded',String(state.active));tray.hidden=!state.active;
  status.textContent=state.active?'Draw on the question. Turn off to select answers or scroll.':'Turn on to mark up the question.';
  surface.classList.toggle('wb-active',state.active);canvas.style.cursor=state.tool==='eraser'?'cell':'crosshair';
  board.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===state.tool)));
  board.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===(state.tool==='highlight'?state.highlightColor:state.color))));
  undo.disabled=!state.strokes.length;redo.disabled=!state.redo.length;clear.disabled=!state.strokes.length;
 }
 function anchors(){return [...surface.querySelectorAll('[data-annotation-anchor]')]}
 function point(e){
  let r=surface.getBoundingClientRect(),x=Math.max(0,Math.min(r.width,e.clientX-r.left)),y=Math.max(0,Math.min(r.height,e.clientY-r.top)),p={x:x/Math.max(1,r.width),y:y/Math.max(1,r.height)};
  let a=anchors().find(a=>{let b=a.getBoundingClientRect();return e.clientY>=b.top&&e.clientY<=b.bottom&&e.clientX>=b.left&&e.clientX<=b.right});
  if(a){let b=a.getBoundingClientRect();p.anchor=a.dataset.annotationAnchor;p.ax=(e.clientX-b.left)/Math.max(1,b.width);p.ay=(e.clientY-b.top)/Math.max(1,b.height)}return p;
 }
 function geometry(){let r=surface.getBoundingClientRect(),map=new Map();anchors().forEach(a=>{let b=a.getBoundingClientRect();map.set(a.dataset.annotationAnchor,[b.left-r.left,b.top-r.top,b.width,b.height])});return map}
 function coords(p,map){let a=map.get(p.anchor);return a?[a[0]+p.ax*a[2],a[1]+p.ay*a[3]]:[p.x*width,p.y*height]}
 function draw(s,map){
  if(s.tool==='clear'){ctx.clearRect(0,0,width,height);return}if(!s.points?.length)return;
  let pts=s.points.map(p=>coords(p,map));ctx.save();ctx.globalCompositeOperation=s.tool==='eraser'?'destination-out':'source-over';ctx.globalAlpha=s.tool==='highlight'?.32:1;
  ctx.strokeStyle=ctx.fillStyle=s.color||colors[0][1];ctx.lineWidth=s.tool==='eraser'?24:s.tool==='highlight'?16:3;ctx.lineJoin=ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(...pts[0]);if(pts.every(p=>Math.hypot(p[0]-pts[0][0],p[1]-pts[0][1])<.3)){ctx.beginPath();ctx.arc(pts[0][0],pts[0][1],ctx.lineWidth/2,0,Math.PI*2);ctx.fill()}else{pts.slice(1).forEach(p=>ctx.lineTo(...p));ctx.stroke()}ctx.restore();
 }
 function redraw(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);let map=geometry();state.strokes.forEach(s=>draw(s,map));if(current)draw(current,map)}
 function queue(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;redraw()})}
 function resize(){let r=surface.getBoundingClientRect();let w=Math.max(1,r.width),h=Math.max(1,r.height),scale=Math.min(2,window.devicePixelRatio||1,8192/Math.max(w,h),Math.sqrt(12000000/(w*h)));if(w!==width||h!==height||scale!==dpr){width=w;height=h;dpr=scale;canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr))}redraw()}
 function finish(e){if(pointer===null||(e&&pointer!==e.pointerId))return;if(current){if(e?.type==='pointerup'){let p=point(e);if(current.tool==='line')current.points=[current.points[0],p];else current.points.push(p)}state.strokes.push(current);state.redo=[]}let id=pointer;current=null;pointer=null;if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);redraw();controls()}
 canvas.addEventListener('pointerdown',e=>{if(!state.active||pointer!==null||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture?.(pointer);current={tool:state.tool,color:state.tool==='highlight'?state.highlightColor:state.color,points:[point(e)]};queue()});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!current)return;e.preventDefault();if(current.tool==='line')current.points=[current.points[0],point(e)];else{let events=e.getCoalescedEvents?.()||[];if(!events.length)events=[e];for(let item of events)current.points.push(point(item))}queue()});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finish);
 canvas.addEventListener('click',e=>{e.stopPropagation();e.preventDefault()});
 toggle.onclick=()=>{finish();state.active=!state.active;controls();resize()};
 board.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{finish();state.tool=b.dataset.tool;controls()});
 board.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{finish();if(state.tool==='highlight')state.highlightColor=b.dataset.color;else state.color=b.dataset.color;controls()});
 undo.onclick=()=>{finish();if(state.strokes.length)state.redo.push(state.strokes.pop());redraw();controls()};
 redo.onclick=()=>{finish();if(state.redo.length)state.strokes.push(state.redo.pop());redraw();controls()};
 clear.onclick=()=>{finish();state.strokes.push({tool:'clear',points:[]});state.redo=[];redraw();controls()};
 controls();resize();
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(resize);observer.observe(surface);anchors().forEach(a=>observer.observe(a))}
 dispose=()=>{observer?.disconnect();if(raf)cancelAnimationFrame(raf);dispose=null};
}
window.QuestionWhiteboard={html,open,close,mount};
})();
