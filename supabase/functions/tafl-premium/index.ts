// Links a Google Play purchase to the signed-in game account (deploy with verify_jwt=false).
// Players send the receipt that Google signed; the refund workflow sends hashes of voided purchases.
// Purchase tokens are hashed here and are never stored or logged.
// Same public key as config/billing.json; scripts/test-premium-server.mjs compares them.
const PLAY_KEY='MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqeZETkdObGwdag1Igb2QvU8F98eKlxT/5c7SZ5fnNbCcM75UwbwMEgWrClGYcThbNAjBI4rZdWRUfb1Gdc4eVTW2Y/0xTecXHPPfS1MVZLeQc2o8iBqkWWuX+EzSWahAF1pPsfWr8j8fyNESlXKUXFQPVcAdmqrvQ0BX7XjO1nH4F81D5M5RmHJrSXPU1EsYvh8TAKxk5xCb6J0oTLFoRWQ2sRZogRWROlsvSNFYhRX29MoLZreYVUPUuYZwzyS8baiEvpVU07+ukxUkVtsXcuTQMV677wzua+llP62Wpi4W2R3PjBOBRgt/DSuMumCdumgMdeEFCG8Mt47nfkCJ1wIDAQAB';
const PACKAGE='com.taflclub',PRODUCT='remove_ads';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const bytes=(s:string)=>new TextEncoder().encode(s);
const decode=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const sha256=async(s:string)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function same(a:string,b:string){const x=await sha256(a),y=await sha256(b);let d=0;for(let i=0;i<x.length;i++)d|=x.charCodeAt(i)^y.charCodeAt(i);return d===0}
// Returns the hash of the purchase token, or null when the receipt is not a paid Premium purchase of this app.
async function receiptHash(receipt:unknown,signature:unknown):Promise<string|null>{
 if(typeof receipt!=='string'||typeof signature!=='string'||receipt.length>8192||signature.length>1024)return null;
 try{
  // Google Play signs receipts with SHA1withRSA.
  const key=await crypto.subtle.importKey('spki',decode(PLAY_KEY),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-1'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(signature),bytes(receipt)))return null;
  const p=JSON.parse(receipt),products=Array.isArray(p.productIds)?p.productIds:[p.productId],token=p.token||p.purchaseToken;
  // 4 is a payment that is still pending.
  if(p.packageName!==PACKAGE||!products.includes(PRODUCT)||p.purchaseState===4||typeof token!=='string'||!token)return null;
  return await sha256(token);
 }catch{return null}
}
async function readBody(req:Request):Promise<Record<string,unknown>|null>{
 if(Number(req.headers.get('content-length')||0)>131072)return null;
 const text=await req.text();if(text.length>131072)return null;
 try{const b=JSON.parse(text);return b&&typeof b==='object'&&!Array.isArray(b)?b:null}catch{return null}
}
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST')return reply({error:'INVALID_ACTION'},405);
 try{
  const url=Deno.env.get('SUPABASE_URL')!,anon=Deno.env.get('SUPABASE_ANON_KEY')!,service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const rpc=async(name:string,args:unknown)=>{
   const r=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify(args)});
   if(!r.ok)throw Error('rpc');return await r.json();
  };
  const token=(req.headers.get('Authorization')||'').match(/^Bearer ([^ ]+)$/i)?.[1];if(!token)return reply({error:'AUTH_REQUIRED'},401);
  if(/^[a-f0-9]{64}$/.test(token)){
   // The GitHub workflow already shares this secret with the advertising function.
   const worker=Deno.env.get('TAFL_ADVERTISING_WRITE_TOKEN')?.trim();
   if(!worker||!await same(token,worker))return reply({error:'AUTH_REQUIRED'},401);
   const voided=(await readBody(req))?.voided;
   if(!Array.isArray(voided)||voided.length>1000||!voided.every(h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h)))return reply({error:'INVALID_BATCH'},400);
   await rpc('tafl_premium_void',{p_hashes:voided});return reply({ok:true});
  }
  const userRes=await fetch(url+'/auth/v1/user',{headers:{apikey:anon,Authorization:'Bearer '+token}});
  if(!userRes.ok)return userRes.status===401||userRes.status===403?reply({error:'AUTH_REQUIRED'},401):reply({error:'UNAVAILABLE'},503);
  const user=await userRes.json();if(!user?.id)return reply({error:'AUTH_REQUIRED'},401);
  const body=await readBody(req),hash=await receiptHash(body?.receipt,body?.signature);
  if(!hash)return reply({error:'INVALID_RECEIPT'},400);
  return reply(await rpc('tafl_premium_claim',{p_user:user.id,p_hash:hash}));
 }catch{return reply({error:'UNAVAILABLE'},503)}
});
