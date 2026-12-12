// Staged deployment: refuses all billing calls until explicitly enabled.
// No test/production entitlements or credentials are exposed by this endpoint.
import postgres from "npm:postgres@3.4.7";
import {makePlayClient} from "./verify.mjs";
import {createVault} from "./vault.mjs";
import {makeStore} from "./store.mjs";
import {makeHandler,makeSupabaseAuthenticator} from "./endpoint.mjs";
import {makeGoogleTokenProvider,parseVerifierCredential} from "./google-auth.mjs";
import {makeOfflineSigner} from "./offline-grant.mjs";

const unavailable=()=>Response.json({error:"billing_not_enabled"},{status:503,headers:{"Cache-Control":"no-store"}});
let handler: ((req:Request)=>Promise<Response>)|null=null;
function initialize(){
 const env=(name:string)=>{const v=Deno.env.get(name);if(!v)throw Error("missing billing configuration");return v;};
 const uri=env("TAFL_BILLING_DB_URL");
 const db=new URL(uri);
 if(!["postgres:","postgresql:"].includes(db.protocol)||db.port!=="5432"||!db.username.startsWith("tafl_billing_backend")||db.searchParams.get("sslmode")==="disable")throw Error("invalid billing DB configuration");
 const pool=postgres(uri,{max:2,prepare:false,ssl:"require",connect_timeout:10,idle_timeout:10});
 const rows=async(q:string,p:unknown[])=>await pool.unsafe(q,p as never[]);
 const authenticate=makeSupabaseAuthenticator({
  projectUrl:"https://nzwzqodtaizvdvrafdul.supabase.co",
  publishableKey:env("SUPABASE_ANON_KEY"),
  liveSession:async(userId:string,sessionId:string)=>Boolean((await rows("select exists(select 1 from auth.sessions where id=$1::uuid and user_id=$2::uuid and (not_after is null or not_after>clock_timestamp())) as ok",[sessionId,userId]))[0]?.ok),
 });
 const vault=createVault(env("TAFL_BILLING_VAULT_KEY"));
 const play=makePlayClient({accessToken:makeGoogleTokenProvider(parseVerifierCredential(env("TAFL_BILLING_GOOGLE_CREDENTIALS")))});
 const signingPem=Deno.env.get("TAFL_BILLING_OFFLINE_PRIVATE_KEY");
 const offlineSigner=signingPem?makeOfflineSigner(signingPem):null;
 const testUsers=new Set((Deno.env.get("TAFL_BILLING_TEST_USERS")||"").split(",").map(s=>s.trim()).filter(Boolean));
 return makeHandler({
  authenticate,bindingSecret:env("TAFL_BILLING_BINDING_SECRET"),play,
  consumeQuota:async(userId:string)=>Boolean((await rows("select tafl_billing.consume_quota($1::uuid) as ok",[userId]))[0]?.ok),
  hasEntitlement:async(userId:string,isTest:boolean)=>Boolean((await rows("select tafl_billing.has_remove_ads($1::uuid,$2::boolean) as ok",[userId,isTest]))[0]?.ok),
  allowTestFor:async(userId:string)=>testUsers.has(userId),
  offlineGrantFor:offlineSigner?async(userId:string,sessionId:string)=>{
   const latest=(await rows("select floor(extract(epoch from max(verified_at)))::bigint as verified_at from tafl_billing.purchase_ledger where user_id=$1::uuid and product_id='remove_ads' and state='active' and not is_test",[userId]))[0]?.verified_at;
   return latest==null?null:offlineSigner({userId,sessionId,verifiedAt:Number(latest)});
  }:null,
  storeFor:(token:string,userId:string)=>makeStore({token,userId,vault,checkout:async()=>{
   const session=await pool.reserve();
   return {query:async(q:string,p:unknown[])=>({rows:await session.unsafe(q,p as never[])}),
     release:async({destroy}:{destroy:boolean})=>{if(destroy){await pool.end({timeout:0});handler=null;}else await session.release();}};
  }})
 });
}
Deno.serve(async(req)=>{
 if(Deno.env.get("TAFL_BILLING_ENABLED")!=="true")return unavailable();
 try{handler??=initialize();return await handler(req);}
 catch{return unavailable();}
});
