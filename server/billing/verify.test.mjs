import test from "node:test";
import assert from "node:assert/strict";
import {accountBinding,tokenDigest,classify,makePlayClient,verifyPurchase,PlayApiError} from "./verify.mjs";
const userId="11111111-1111-4111-8111-111111111111", other="22222222-2222-4222-8222-222222222222", bindingSecret="server-only-test-fixture-not-a-real-secret";
const expected=accountBinding(userId,bindingSecret);
const ack="ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED";
const waiting="ACKNOWLEDGEMENT_STATE_PENDING";
const make=()=>({obfuscatedExternalAccountId:expected,purchaseStateContext:{purchaseState:"PURCHASED"},acknowledgementState:ack,productLineItem:[{productId:"remove_ads",productOfferDetails:{purchaseOptionId:"buy",quantity:1,refundableQuantity:1,consumptionState:"CONSUMPTION_STATE_YET_TO_BE_CONSUMED"}}]});
test("account binding stable and distinct",()=>{assert.equal(expected.length,64);assert.notEqual(expected,accountBinding(other,bindingSecret));assert.throws(()=>accountBinding(userId,"short"));assert.throws(()=>tokenDigest("bad token"));});
test("valid acknowledged purchase",()=>assert.equal(classify(make(),expected).state,"active"));
test("pending, cancelled, refunded and consumed purchases",()=>{
 for (const [state,wanted] of [["PENDING","pending"],["CANCELLED","revoked"]]) {const p=make();p.purchaseStateContext.purchaseState=state;assert.equal(classify(p,expected).state,wanted);}
 const p=make();p.productLineItem[0].productOfferDetails.refundableQuantity=0;assert.equal(classify(p,expected).state,"revoked");
 const q=make();q.productLineItem[0].productOfferDetails.consumptionState="CONSUMPTION_STATE_CONSUMED";assert.equal(classify(q,expected).state,"revoked");
});
test("wrong product, wrong account, test and legacy cannot grant",()=>{
 const p=make();p.productLineItem[0].productId="premium";assert.equal(classify(p,expected).state,"denied");
 assert.equal(classify(make(),accountBinding(other,bindingSecret)).state,"denied");
 const q=make();delete q.obfuscatedExternalAccountId;assert.equal(classify(q,expected).state,"legacy");
 const r=make();r.testPurchaseContext={fopType:"TEST"};assert.equal(classify(r,expected).state,"denied");assert.equal(classify(r,expected,{allowTest:true}).state,"active");
});
test("malformed responses do not grant",()=>{assert.equal(classify(null,expected).state,"unknown");const p=make();delete p.acknowledgementState;assert.equal(classify(p,expected).state,"unknown");});
function fixture(){
 const events=[],records=[];let p=make();p.acknowledgementState=waiting;
 const play={get:async()=>{events.push("get");return p;},acknowledge:async()=>{events.push("ack");p.acknowledgementState=ack;}};
 const store={withTokenLock:async(hash,fn)=>{events.push("lock");return fn();},record:async(row)=>{records.push(row);events.push(row.state);}};
 return {play,store,events,records};
}
test("durable ownership record before acknowledgement; recheck before grant",async()=>{
 const f=fixture();const result=await verifyPurchase({userId,bindingSecret,token:"purchase-token",...f});assert.equal(result.owned,true);assert.deepEqual(f.events,["lock","get","verified_unacknowledged","ack","get","active"]);assert.equal(f.records[0].tokenHash,tokenDigest("purchase-token"));assert.equal("token" in f.records[0],false);
});
test("failed ownership write blocks acknowledgement",async()=>{
 const f=fixture();f.store.record=async()=>{throw Error("conflict");};await assert.rejects(verifyPurchase({userId,bindingSecret,token:"purchase-token",...f}),/conflict/);assert.equal(f.events.includes("ack"),false);
});
test("Google outage does not clear grant",async()=>{
 const f=fixture();f.play.get=async()=>{throw new PlayApiError(503);};await assert.rejects(verifyPurchase({userId,bindingSecret,token:"purchase-token",...f}),/503/);assert.equal(f.records.length,0);
});
test("ack failure never grants",async()=>{
 const f=fixture();f.play.acknowledge=async()=>{throw Error("offline");};await assert.rejects(verifyPurchase({userId,bindingSecret,token:"purchase-token",...f}),/offline/);assert.deepEqual(f.records.map(r=>r.state),["verified_unacknowledged"]);
});
test("fixed package and SKU; URLs encode token and never log it",async()=>{
 const urls=[];const play=makePlayClient({accessToken:async()=>"fixture",fetchImpl:async(url,init)=>{urls.push([url,init.method]);return {ok:true,json:async()=>make()};}});
 await play.get("a/b?c");await play.acknowledge("a/b?c");assert.deepEqual(urls,[
 ["https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.taflclub/purchases/productsv2/tokens/a%2Fb%3Fc","GET"],
 ["https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.taflclub/purchases/products/remove_ads/tokens/a%2Fb%3Fc:acknowledge","POST"]]);
});

test("test receipts are explicitly marked in the ledger",async()=>{
 const f=fixture();const purchase=make();purchase.testPurchaseContext={fopType:"TEST"};
 f.play.get=async()=>purchase;
 const result=await verifyPurchase({userId,bindingSecret,token:"test-token",...f,allowTest:true});
 assert.equal(result.owned,true);assert.equal(f.records[0].isTest,true);
});
