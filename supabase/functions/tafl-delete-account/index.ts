// Only the verified owner can request hard deletion. Never accept a target ID.
const url=Deno.env.get('SUPABASE_URL')!;
const anon=Deno.env.get('SUPABASE_ANON_KEY')!;
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
function sessionId(token:string){try{const b=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');const c=JSON.parse(atob(b.padEnd(Math.ceil(b.length/4)*4,'=')));return typeof c.session_id==='string'&&/^[0-9a-f-]{36}$/i.test(c.session_id)?c.session_id:null}catch{return null}}
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST')return reply({error:'INVALID_ACTION'},405);
 try{
  const token=(req.headers.get('Authorization')||'').match(/^Bearer ([^ ]+)$/i)?.[1];if(!token)return reply({error:'AUTH_REQUIRED'},401);
  const body=await req.json().catch(()=>null);if(body?.confirm!=='DELETE_ACCOUNT')return reply({error:'CONFIRM_REQUIRED'},400);
  const userRes=await fetch(url+'/auth/v1/user',{headers:{apikey:anon,Authorization:'Bearer '+token}});if(!userRes.ok)return reply({error:userRes.status===401||userRes.status===403?'AUTH_REQUIRED':'DELETE_FAILED'},userRes.status===401||userRes.status===403?401:503);
  const user=await userRes.json(),sid=sessionId(token);if(!user.id||!sid)return reply({error:'AUTH_REQUIRED'},401);
  const headers={apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'};
  const check=await fetch(url+'/rest/v1/rpc/tafl_deletion_session',{method:'POST',headers,body:JSON.stringify({u:user.id,s:sid})});if(!check.ok)return reply({error:'DELETE_FAILED'},503);if(await check.json()!==true)return reply({error:'REAUTH_REQUIRED'},403);
  const deleted=await fetch(url+'/auth/v1/admin/users/'+encodeURIComponent(user.id),{method:'DELETE',headers,body:JSON.stringify({should_soft_delete:false})});
  if(!deleted.ok)return reply({error:'DELETE_FAILED'},503);
  return reply({ok:true});
 }catch{return reply({error:'DELETE_FAILED'},503)}
});
