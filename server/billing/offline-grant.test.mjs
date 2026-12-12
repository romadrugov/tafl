import test from "node:test";
import assert from "node:assert/strict";
import {generateKeyPairSync,verify} from "node:crypto";
import {makeOfflineSigner,MAX_OFFLINE_SECONDS} from "./offline-grant.mjs";
const {privateKey,publicKey}=generateKeyPairSync("rsa",{modulusLength:2048});
const signer=makeOfflineSigner(privateKey.export({format:"pem",type:"pkcs8"}));
const userId="11111111-1111-4111-8111-111111111111",sessionId="22222222-2222-4222-8222-222222222222",now=1800000000;
test("signed grant is scoped and expires from actual verification",()=>{
 const grant=signer({userId,sessionId,verifiedAt:now-7200,now});
 const [p,s]=grant.split(".").map(v=>Buffer.from(v,"base64url"));
 assert.ok(verify("RSA-SHA256",p,publicKey,s));
 assert.deepEqual(p.toString().split("|"),["v1","com.taflclub","remove_ads",userId,sessionId,String(now),String(now-7200+MAX_OFFLINE_SECONDS)]);
});
test("stale verification, future timestamps and invalid identity never produce assertion",()=>{
 for(const args of [{verifiedAt:now-86400},{verifiedAt:now+61},{userId:"invalid"},{sessionId:"invalid"}])assert.equal(signer({userId,sessionId,verifiedAt:now,now,...args}),null);
});
test("weak signing keys are rejected",()=>{
 const {privateKey}=generateKeyPairSync("rsa",{modulusLength:1024});
 assert.throws(()=>makeOfflineSigner(privateKey.export({format:"pem",type:"pkcs8"})));
});
