import test from "node:test";
import assert from "node:assert/strict";
import {accountBinding,tokenDigest,PlayApiError} from "./verify.mjs";
import {createVault} from "./vault.mjs";
import {reconcileBatch,makeRecheckQueue} from "./reconcile.mjs";
const uid="11111111-1111-4111-8111-111111111111",bindingSecret="fixture-secret-for-unit-tests-only-123",token="fixture-token";
function fixture(){
 const vault=createVault(Buffer.alloc(32,7).toString("base64"));
 const hash=tokenDigest(token),row={token_hash:hash,user_id:uid,is_test:false,token_envelope:vault.seal(token,uid)};
 const writes=[],finishes=[],calls=[];
 const purchase={obfuscatedExternalAccountId:accountBinding(uid,bindingSecret),purchaseStateContext:{purchaseState:"PURCHASED"},acknowledgementState:"ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED",productLineItem:[{productId:"remove_ads",productOfferDetails:{purchaseOptionId:"buy",quantity:1,refundableQuantity:1,consumptionState:"CONSUMPTION_STATE_YET_TO_BE_CONSUMED"}}]};
 const args={bindingSecret,vault,claim:async(lease,limit)=>{calls.push(["claim",lease,limit]);return [row]},finish:async(...a)=>{finishes.push(a);return true},play:{get:async()=>purchase,acknowledge:async()=>{throw Error("unexpected ack")}},storeFor:()=>({withTokenLock:async(h,fn)=>{assert.equal(h,hash);return fn()},record:async(r)=>writes.push(r)})};
 return {args,row,purchase,writes,finishes,calls};
}
test("confirmed active is scheduled again, identifiers not returned",async()=>{const f=fixture();const r=await reconcileBatch(f.args);assert.equal(r.active,1);assert.equal(f.writes[0].state,"active");assert.equal(f.finishes[0][2],"ok");assert.equal(f.finishes[0][1],f.calls[0][1]);assert.ok(!JSON.stringify(r).includes(token));});
test("explicit full refund or cancellation revokes via existing verifier",async()=>{for(const state of ["CANCELLED","REFUND"]){const f=fixture();if(state==="REFUND")f.purchase.productLineItem[0].productOfferDetails.refundableQuantity=0;else f.purchase.purchaseStateContext.purchaseState=state;assert.equal((await reconcileBatch(f.args)).revoked,1);assert.equal(f.writes[0].state,"revoked");}});
test("temporary API errors and missing token do not revoke",async()=>{for(const status of [401,403,404,429,500,503]){const f=fixture();f.args.play.get=async()=>{throw new PlayApiError(status)};const r=await reconcileBatch(f.args);assert.equal(r.retry,1);assert.equal(f.writes.length,0);assert.equal(f.finishes[0][2],"retry");}});
test("unknown purchase state, wrong binding and damaged envelope retry",async()=>{for(const kind of ["unknown","binding","envelope"]){const f=fixture();if(kind==="unknown")f.purchase.purchaseStateContext.purchaseState="UNEXPECTED";if(kind==="binding")f.purchase.obfuscatedExternalAccountId="0".repeat(64);if(kind==="envelope")f.row.token_envelope="v1.bad";assert.equal((await reconcileBatch(f.args)).retry,1);assert.equal(f.writes.length,0);}});
test("pending purchase gets short retry",async()=>{const f=fixture();f.purchase.purchaseStateContext.purchaseState="PENDING";assert.equal((await reconcileBatch(f.args)).pending,1);assert.equal(f.finishes[0][2],"pending");});
test("test receipts require allowlist",async()=>{const f=fixture();f.row.is_test=true;f.purchase.testPurchaseContext={};assert.equal((await reconcileBatch(f.args)).retry,1);assert.equal(f.writes.length,0);f.args.allowTestFor=async()=>true;assert.equal((await reconcileBatch(f.args)).active,1);assert.equal(f.writes[0].isTest,true);});
test("lost lease does not fail remaining work",async()=>{const f=fixture();f.args.finish=async()=>false;assert.equal((await reconcileBatch(f.args)).leaseLost,1);});
test("invalid limits rejected and queue uses parameterized SQL",async()=>{const f=fixture();await assert.rejects(reconcileBatch({...f.args,limit:5}));const calls=[];const q=makeRecheckQueue({query:async(...a)=>{calls.push(a);return {rows:[{ok:true}]}}});await q.claim("lease",2);assert.equal(await q.finish("hash","lease","retry"),true);assert.deepEqual(calls[1][1],["hash","lease","retry"]);});
