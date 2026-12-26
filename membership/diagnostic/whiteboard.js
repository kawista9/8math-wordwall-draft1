/* Shared handwritten scratch workspace. Strokes live only in the active question/session. */
(function(){
'use strict';
const HEIGHT=340, BIG_HEIGHT=680;
let observer=null;
function html(){return '<section class="math-whiteboard" aria-label="Scratch whiteboard"><div class="wb-heading"><strong>Scratch whiteboard</strong><span>Draw with your finger, stylus, or mouse.</span></div><div class="wb-tools" role="group" aria-label="Drawing tools"><button type="button" data-tool="pen" aria-pressed="true">Pen</button><button type="button" data-tool="eraser" aria-pressed="false">Eraser</button><button type="button" data-wb="undo">Undo</button><button type="button" data-wb="clear">Clear</button><button type="button" data-wb="expand" aria-expanded="false">More space</button></div><canvas class="wb-canvas" aria-label="Blank whiteboard for handwritten calculations"></canvas></section>'}
function mount(root,state){
 if(observer){observer.disconnect();observer=null}
 const board=root.querySelector('.math-whiteboard');if(!board)return;
 const canvas=board.querySelector('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
 state.strokes??=[];state.tool??='pen';state.expanded??=false;
 const pen=board.querySelector('[data-tool="pen"]'),eraser=board.querySelector('[data-tool="eraser"]'),undo=board.querySelector('[data-wb="undo"]'),clear=board.querySelector('[data-wb="clear"]'),expand=board.querySelector('[data-wb="expand"]');
 let width=1,height=HEIGHT,dpr=1,current=null,pointer=null;
 function controls(){
  pen.setAttribute('aria-pressed',String(state.tool==='pen'));eraser.setAttribute('aria-pressed',String(state.tool==='eraser'));
  undo.disabled=clear.disabled=!state.strokes.length;expand.textContent=state.expanded?'Less space':'More space';expand.setAttribute('aria-expanded',String(state.expanded));
  canvas.style.cursor=state.tool==='eraser'?'cell':'crosshair';
 }
 function line(stroke,from,to){
  ctx.save();ctx.globalCompositeOperation=stroke.tool==='eraser'?'destination-out':'source-over';
  ctx.strokeStyle='#18324d';ctx.fillStyle='#18324d';ctx.lineWidth=stroke.tool==='eraser'?22:3;ctx.lineCap='round';ctx.lineJoin='round';
  const x=from[0]*width,y=from[1],xx=to[0]*width,yy=to[1];
  if(x===xx&&y===yy){ctx.beginPath();ctx.arc(x,y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill()}
  else{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()}ctx.restore();
 }
 function redraw(){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  for(const s of state.strokes){if(!s.points.length)continue;line(s,s.points[0],s.points[0]);for(let i=1;i<s.points.length;i++)line(s,s.points[i-1],s.points[i])}
 }
 function resize(){
  height=state.expanded?BIG_HEIGHT:HEIGHT;canvas.style.height=height+'px';
  width=Math.max(1,canvas.clientWidth||canvas.getBoundingClientRect().width||1);dpr=Math.min(3,window.devicePixelRatio||1);
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);redraw();controls();
 }
 function point(e){let rect=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-rect.left)/Math.max(1,rect.width))),Math.max(0,Math.min(height,(e.clientY-rect.top)*height/Math.max(1,rect.height)))]}
 canvas.addEventListener('pointerdown',e=>{if(pointer!==null||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture?.(pointer);let p=point(e);current={tool:state.tool,points:[p]};state.strokes.push(current);line(current,p,p);controls()});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!current)return;e.preventDefault();let events=e.getCoalescedEvents?.()||[];if(!events.length)events=[e];for(let item of events){let p=point(item),prev=current.points.at(-1);current.points.push(p);line(current,prev,p)}});
 function finish(e){if(e.pointerId!==pointer)return;current=null;pointer=null;controls()}
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,finish);
 pen.onclick=()=>{state.tool='pen';controls()};eraser.onclick=()=>{state.tool='eraser';controls()};
 undo.onclick=()=>{state.strokes.pop();redraw();controls()};
 clear.onclick=()=>{state.strokes.length=0;redraw();controls()};
 expand.onclick=()=>{state.expanded=!state.expanded;resize()};
 resize();
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(()=>{const w=canvas.clientWidth;if(w&&Math.abs(w-width)>1)resize()});observer.observe(canvas)}
}
window.ScratchWhiteboard={html,mount};
})();
