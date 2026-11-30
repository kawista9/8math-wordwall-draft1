(() => {
 const dialog=document.getElementById('visitor-preview');
 const status=document.getElementById('preview-entry-status');
 const params=new URLSearchParams(location.search);
 const start=document.getElementById('preview-start');
 const support=document.getElementById('preview-support');
 function show(form){
  start.hidden=form!=='start';
  support.hidden=form!=='support';
  status.textContent='';
  dialog.querySelector('form:not([hidden]) input')?.focus();
 }
 function open(form){if(!dialog.open)dialog.showModal();show(form);}
 dialog.querySelectorAll('[data-preview-form]').forEach(button=>button.onclick=()=>show(button.dataset.previewForm));
 dialog.querySelectorAll('.preview-dismiss,.preview-keep').forEach(button=>button.onclick=()=>dialog.close());
 document.getElementById('preview-reopen').onclick=()=>open();
 for(const form of [start,support])form.onsubmit=async event=>{
  event.preventDefault();
  const button=form.querySelector('[type=submit]');
  button.disabled=true;
  try{
   const res=await fetch(form.action,{method:'POST',body:new URLSearchParams(new FormData(form))});
   const data=await res.json();
   if(!res.ok)throw Error(data.error);
   if(form===start)location.assign('/preview/');
   else{form.reset();status.textContent='Your message was received.';}
  }catch(error){status.textContent=error.message||'Please try again.';}
  finally{button.disabled=false;}
 };
 if(location.hash==='#preview-help')open('support');
 else if(!params.has('mode')&&!sessionStorage.getItem('word-wall-entry-seen')){
  sessionStorage.setItem('word-wall-entry-seen','1');
  open();
 }
})();
