// Runs the real tafl-premium Edge Function with Google's key swapped for a test key.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,createSign,generateKeyPairSync} from 'node:crypto';
import {stripTypeScriptTypes} from 'node:module';
const source=readFileSync('supabase/functions/tafl-premium/index.ts','utf8'),real=JSON.parse(readFileSync('config/billing.json','utf8')).publicKey;
assert.equal(source.split(real).length,2,'the Edge Function must use the key from config/billing.json');
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const code=stripTypeScriptTypes(source.replace(real,publicKey.export({type:'spki',format:'der'}).toString('base64')));
const worker='f'.repeat(64),calls=[];let handler;
globalThis.Deno={env:{get:k=>({SUPABASE_URL:'https://db.test',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'service',TAFL_ADVERTISING_WRITE_TOKEN:worker})[k]},serve:fn=>{handler=fn}};
globalThis.fetch=async(url,init)=>{
 if(url.endsWith('/auth/v1/user'))return init.headers.Authorization==='Bearer player'?Response.json({id:'user-1'}):new Response('{}',{status:401});
 calls.push([url.split('/').pop(),JSON.parse(init.body)]);return Response.json({owned:true,state:'linked'});
};
const dir=mkdtempSync(join(tmpdir(),'tafl-premium-'));
try{writeFileSync(join(dir,'index.mjs'),code);await import(join(dir,'index.mjs'))}finally{rmSync(dir,{recursive:true})}
const post=async(token,body)=>{const r=await handler(new Request('https://db.test',{method:'POST',headers:token?{Authorization:'Bearer '+token}:{},body:JSON.stringify(body)}));return [r.status,await r.json()]};
const sign=text=>createSign('RSA-SHA1').update(text).sign(privateKey,'base64');
const buy=(change={})=>{const receipt=JSON.stringify({orderId:'GPA.1',packageName:'com.taflclub',productId:'remove_ads',purchaseState:0,purchaseToken:'token-1',...change});return {receipt,signature:sign(receipt)}};
const hash=t=>createHash('sha256').update(t).digest('hex');
assert.deepEqual(await post('player',buy()),[200,{owned:true,state:'linked'}]);
assert.deepEqual(calls.pop(),['tafl_premium_claim',{p_user:'user-1',p_hash:hash('token-1')}]);
for(const bad of [{packageName:'com.other'},{productId:'other'},{purchaseState:4},{purchaseToken:''}])assert.equal((await post('player',buy(bad)))[0],400);
const forged=buy();forged.receipt=forged.receipt.replace('token-1','token-2');
assert.equal((await post('player',forged))[0],400);
assert.equal((await post('player',{}))[0],400);
assert.equal((await post('stranger',buy()))[0],401);
assert.equal((await post('',buy()))[0],401);
assert.equal(calls.length,0,'nothing may reach the database after a refusal');
assert.deepEqual(await post(worker,{voided:[hash('token-1')]}),[200,{ok:true}]);
assert.deepEqual(calls.pop(),['tafl_premium_void',{p_hashes:[hash('token-1')]}]);
assert.equal((await post('0'.repeat(64),{voided:[]}))[0],401);
assert.equal((await post(worker,{voided:['token-1']}))[0],400);
console.log('Premium receipts, forgeries and refunds: server checks passed.');
