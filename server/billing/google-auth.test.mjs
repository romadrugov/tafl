import test from "node:test";
import assert from "node:assert/strict";
import {generateKeyPairSync,verify} from "node:crypto";
import {makeGoogleTokenProvider} from "./google-auth.mjs";
test("signed Google assertion uses fixed audience, scope, expiry and caches token",async()=>{
 const {privateKey,publicKey}=generateKeyPairSync("rsa",{modulusLength:2048});
 const email="fixture@example.iam.gserviceaccount.com";
 let calls=0;
 const access=makeGoogleTokenProvider({email,privateKey:privateKey.export({type:"pkcs8",format:"pem"}),clock:()=>1700000000000,fetchImpl:async(url,init)=>{
  calls++;assert.equal(url,"https://oauth2.googleapis.com/token");const [h,p,s]=init.body.get("assertion").split(".");
  const claim=JSON.parse(Buffer.from(p,"base64url"));assert.equal(claim.iss,email);assert.equal(claim.aud,url);assert.equal(claim.scope,"https://www.googleapis.com/auth/androidpublisher");assert.equal(claim.exp-claim.iat,600);
  assert.ok(verify("RSA-SHA256",Buffer.from(h+"."+p),publicKey,Buffer.from(s,"base64url")));
  return Response.json({access_token:"fixture",token_type:"Bearer",expires_in:3600});
 }});
 assert.deepEqual(await Promise.all([access(),access()]),["fixture","fixture"]);assert.equal(await access(),"fixture");assert.equal(calls,1);
});
