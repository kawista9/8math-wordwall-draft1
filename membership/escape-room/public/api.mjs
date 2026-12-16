export async function rehearsalRequest(action,details,token,view) {
 const response=await fetch('/escape-room/api',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token,view,...details})});
 const payload=await response.json().catch(()=>({error:'The room could not be reached.'}));
 if(!response.ok)throw new Error(payload.error||'The room could not be reached.');
 return payload;
}
