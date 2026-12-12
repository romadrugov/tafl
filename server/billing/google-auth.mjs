import { Buffer } from "node:buffer";
import { createPrivateKey, sign } from "node:crypto";
export function makeGoogleTokenProvider({email,privateKey,fetchImpl=fetch,clock=()=>Date.now()}){
  if(typeof email!=="string"||!email.endsWith(".iam.gserviceaccount.com"))throw Error("invalid Google identity");
  const key=createPrivateKey(privateKey);
  if(key.asymmetricKeyType!=="rsa"||key.asymmetricKeyDetails?.modulusLength<2048)throw Error("invalid Google key");
  let cached=null,inflight=null;
  return async function accessToken(){
    if(cached&&cached.expiresAt>clock()+60000)return cached.token;
    if(inflight)return inflight;
    inflight=(async()=>{
      const now=Math.floor(clock()/1000);
      const enc=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
      const endpoint="https://oauth2.googleapis.com/token";
      const content=enc({alg:"RS256",typ:"JWT"})+"."+enc({iss:email,scope:"https://www.googleapis.com/auth/androidpublisher",aud:endpoint,iat:now,exp:now+600});
      const assertion=content+"."+sign("RSA-SHA256",Buffer.from(content),key).toString("base64url");
      const res=await fetchImpl(endpoint,{method:"POST",redirect:"error",signal:AbortSignal.timeout(10000),headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion})});
      if(!res.ok)throw Error("Google authentication unavailable");
      const result=await res.json();
      if(typeof result.access_token!=="string"||!result.access_token||result.token_type?.toLowerCase()!=="bearer"||!Number.isFinite(result.expires_in)||result.expires_in<=0)throw Error("invalid Google token response");
      cached={token:result.access_token,expiresAt:clock()+Math.min(result.expires_in,3600)*1000};
      return cached.token;
    })();
    try{return await inflight;}finally{inflight=null;}
  };
}

// Accept only the dedicated verifier's downloaded service-account JSON.
export function parseVerifierCredential(raw){
  let value;
  try{value=JSON.parse(raw);}catch{throw Error("invalid verifier credential");}
  if(value?.type!=="service_account"||value.project_id!=="tafl-publishing"||value.client_email!=="tafl-billing-verifier@tafl-publishing.iam.gserviceaccount.com"||typeof value.private_key!=="string"||!value.private_key.startsWith("-----BEGIN PRIVATE KEY-----"))throw Error("unexpected verifier identity");
  return {email:value.client_email,privateKey:value.private_key};
}
