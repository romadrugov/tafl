import { Buffer } from "node:buffer";
import {accountBinding,tokenDigest,verifyPurchase} from "./verify.mjs";
export class RequestError extends Error {
  constructor(status,code){super(code);this.status=status;this.code=code;}
}
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const reply=(status,data)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
async function readJson(req){
  if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))throw new RequestError(415,"json_required");
  const reader=req.body?.getReader();if(!reader)throw new RequestError(400,"invalid_body");
  const chunks=[];let length=0;
  try{
    while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>8192){await reader.cancel();throw new RequestError(413,"body_too_large");}chunks.push(Buffer.from(value));}
    const data=JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if(!data||typeof data!=="object"||Array.isArray(data))throw Error("body");
    return data;
  }catch(e){if(e instanceof RequestError)throw e;throw new RequestError(400,"invalid_body");}
  finally{reader.releaseLock();}
}
export function makeSupabaseAuthenticator({projectUrl,publishableKey,liveSession,fetchImpl=fetch}){
  const origin=new URL(projectUrl);
  if(origin.protocol!=="https:"||origin.hostname!=="nzwzqodtaizvdvrafdul.supabase.co"||origin.pathname!=="/"||origin.username||origin.password)throw Error("unexpected auth project");
  if(!publishableKey||typeof liveSession!=="function")throw Error("missing auth config");
  return async(req)=>{
    const header=req.headers.get("authorization")||"";
    if(!/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(header)||header.length>8192)throw new RequestError(401,"unauthorized");
    const res=await fetchImpl(origin.origin+"/auth/v1/user",{headers:{apikey:publishableKey,Authorization:header},redirect:"error",signal:AbortSignal.timeout(10000)});
    if(res.status===401||res.status===403)throw new RequestError(401,"unauthorized");
    if(!res.ok)throw Error("auth unavailable");
    const user=await res.json();
    // Parse claims only AFTER Supabase Auth validated this very token.
    let claims;try{claims=JSON.parse(Buffer.from(header.slice(7).split(".")[1],"base64url").toString("utf8"));}catch{throw new RequestError(401,"unauthorized");}
    if(!uuid.test(user.id||"")||claims.sub!==user.id||!uuid.test(claims.session_id||"")||!Number.isFinite(claims.exp)||claims.exp<=Date.now()/1000||claims.role!=="authenticated")throw new RequestError(401,"unauthorized");
    if(!(await liveSession(user.id,claims.session_id)))throw new RequestError(401,"unauthorized");
    return {userId:user.id,sessionId:claims.session_id};
  };
}
// Auth, rate limiting and test eligibility are server-injected, never client supplied.
export function makeHandler({authenticate,consumeQuota,bindingSecret,play,storeFor,hasEntitlement,allowTestFor=async()=>false,offlineGrantFor=null}){
  for(const fn of [authenticate,consumeQuota,storeFor,hasEntitlement,allowTestFor])if(typeof fn!=="function")throw Error("missing backend adapter");
  return async(req)=>{
    try{
      if(req.method!=="POST")throw new RequestError(405,"method_not_allowed");
      const {userId,sessionId}=await authenticate(req);
      if(!uuid.test(userId||""))throw new RequestError(401,"unauthorized");
      const body=await readJson(req);
      const action=body.action;
      if(!["binding","status","verify"].includes(action))throw new RequestError(400,"unknown_action");
      const allowed=action==="verify"?["action","purchaseToken"]:["action"];
      if(Object.keys(body).some(k=>!allowed.includes(k)))throw new RequestError(400,"unexpected_field");
      if(!(await consumeQuota(userId,action)))throw new RequestError(429,"rate_limited");
      if(action==="binding")return reply(200,{accountBinding:accountBinding(userId,bindingSecret)});
      const allowTest=Boolean(await allowTestFor(userId));
      const owned=async()=>Boolean(await hasEntitlement(userId,false))||(allowTest&&Boolean(await hasEntitlement(userId,true)));
      if(action==="status"){
        const production=Boolean(await hasEntitlement(userId,false));
        const isOwned=production||(allowTest&&Boolean(await hasEntitlement(userId,true)));
        const offlineGrant=production&&offlineGrantFor?await offlineGrantFor(userId,sessionId):null;
        return reply(200,{owned:isOwned,...(offlineGrant?{offlineGrant}:{})});
      }
      try{tokenDigest(body.purchaseToken);}catch{throw new RequestError(400,"invalid_token");}
      const verdict=await verifyPurchase({userId,bindingSecret,token:body.purchaseToken,play,store:storeFor(body.purchaseToken,userId),allowTest});
      // Effective entitlement is computed from all valid receipts, not the last checked token.
      return reply(200,{state:verdict.state,owned:await owned()});
    }catch(e){
      if(e instanceof RequestError)return reply(e.status,{error:e.code});
      // Never echo raw exceptions (may contain sensitive token or SQL parameters).
      return reply(503,{error:"temporarily_unavailable"});
    }
  };
}
