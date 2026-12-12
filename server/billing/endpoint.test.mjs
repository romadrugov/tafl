import test from "node:test";
import assert from "node:assert/strict";
import {createVault} from "./vault.mjs";
import {tokenDigest,accountBinding} from "./verify.mjs";
import {makeHandler,makeSupabaseAuthenticator,RequestError} from "./endpoint.mjs";
import {makeStore} from "./store.mjs";
const user="11111111-1111-4111-8111-111111111111",other="22222222-2222-4222-8222-222222222222",key=Buffer.alloc(32,7).toString("base64"),secret="fixture-only-not-a-real-secret-12345",token="sample-purchase-token";
test("vault random nonce, roundtrip, wrong owner and corruption",()=>{
 const v=createVault(key),a=v.seal(token,user),b=v.seal(token,user);
 assert.notEqual(a,b);assert.ok(!a.includes(token));assert.equal(v.open(a,tokenDigest(token),user),token);
 assert.throws(()=>v.open(a,tokenDigest(token),other));assert.throws(()=>v.open(a,tokenDigest("wrong"),user));
 const p=a.split(".");const tag=Buffer.from(p[3],"base64url");tag[0]^=1;p[3]=tag.toString("base64url");
 assert.throws(()=>v.open(p.join("."),tokenDigest(token),user));assert.throws(()=>createVault("short"));
});
const request=(body,method="POST")=>new Request("https://example.invalid/billing",{method,headers:{"Content-Type":"application/json"},...(method==="POST"?{body:JSON.stringify(body)}:{})});
function fixture(overrides={}){
 const records=[];const handler=makeHandler({authenticate:async()=>({userId:user}),consumeQuota:async()=>true,bindingSecret:secret,play:{get:async()=>({obfuscatedExternalAccountId:accountBinding(user,secret),purchaseStateContext:{purchaseState:"CANCELLED"},productLineItem:[{productId:"remove_ads"}]})},storeFor:()=>({withTokenLock:async(_,fn)=>fn(),record:async(row)=>records.push(row)}),hasEntitlement:async(_,isTest)=>!isTest,...overrides});
 return {handler,records};
}
test("binding and aggregate entitlement",async()=>{
 const {handler,records}=fixture();
 assert.equal((await (await handler(request({action:"binding"}))).json()).accountBinding,accountBinding(user,secret));
 const r=await handler(request({action:"verify",purchaseToken:token}));assert.deepEqual(await r.json(),{state:"revoked",owned:true});assert.equal(records.length,1);
});
test("reject caller supplied user or test switch, unauthorized, quota, large body",async()=>{
 const {handler}=fixture();assert.equal((await handler(request({action:"status",allowTest:true}))).status,400);
 assert.equal((await handler(request({action:"binding",userId:other}))).status,400);
 assert.equal((await handler(request({action:"verify",purchaseToken:"a".repeat(9000)}))).status,413);
 assert.equal((await fixture({authenticate:async()=>{throw new RequestError(401,"unauthorized");}}).handler(request({action:"status"}))).status,401);
 assert.equal((await fixture({consumeQuota:async()=>false}).handler(request({action:"status"}))).status,429);
});
test("test grant only on explicit server allowance; internal error redacted",async()=>{
 const onlyTest=async(_,isTest)=>isTest;
 assert.deepEqual(await (await fixture({hasEntitlement:onlyTest}).handler(request({action:"status"}))).json(),{owned:false});
 assert.deepEqual(await (await fixture({hasEntitlement:onlyTest,allowTestFor:async()=>true}).handler(request({action:"status"}))).json(),{owned:true});
 const res=await fixture({hasEntitlement:async()=>{throw Error(token);}}).handler(request({action:"status"}));
 assert.equal(res.status,503);assert.equal(await res.text(),'{"error":"temporarily_unavailable"}');
});
test("auth checks validated user and live session",async()=>{
 const jwt="Bearer e30."+Buffer.from(JSON.stringify({sub:user,session_id:other,exp:Date.now()/1000+60,role:"authenticated"})).toString("base64url")+".fixture";
 let live=true;
 const auth=makeSupabaseAuthenticator({projectUrl:"https://nzwzqodtaizvdvrafdul.supabase.co",publishableKey:"fixture",liveSession:async(u,s)=>live&&u===user&&s===other,fetchImpl:async()=>Response.json({id:user})});
 const req=new Request("https://example.invalid",{headers:{Authorization:jwt}});
 assert.deepEqual(await auth(req),{userId:user,sessionId:other});live=false;await assert.rejects(auth(req),e=>e.status===401);
});
test("session store writes only encrypted token; always unlocks",async()=>{
 const events=[],vault=createVault(key);
 const s=makeStore({token,userId:user,vault,checkout:async()=>({query:async(q,p)=>{events.push([q,p]);return {rows:[{ok:true}]};},release:async(opts)=>events.push(["release",opts])})});
 await s.withTokenLock(tokenDigest(token),()=>s.record({tokenHash:tokenDigest(token),userId:user,productId:"remove_ads",isTest:false,state:"active"}));
 assert.equal(events.length,4);assert.ok(!JSON.stringify(events).includes(token));assert.equal(vault.open(events[1][1][5],tokenDigest(token),user),token);assert.deepEqual(events[3],["release",{destroy:false}]);
});

test("offline assertions only for production entitlement, not test purchases or unowned accounts",async()=>{
 const options={authenticate:async()=>({userId:user,sessionId:other}),offlineGrantFor:async(u,s)=>{assert.equal(u,user);assert.equal(s,other);return "signed-fixture";}};
 assert.deepEqual(await (await fixture(options).handler(request({action:"status"}))).json(),{owned:true,offlineGrant:"signed-fixture"});
 assert.deepEqual(await (await fixture({...options,hasEntitlement:async(_,t)=>t,allowTestFor:async()=>true}).handler(request({action:"status"}))).json(),{owned:true});
 assert.deepEqual(await (await fixture({...options,hasEntitlement:async()=>false}).handler(request({action:"status"}))).json(),{owned:false});
});
