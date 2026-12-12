import {randomUUID} from "node:crypto";
import {verifyPurchase,tokenDigest} from "./verify.mjs";

// Worker only: no HTTP route or scheduler is enabled by this module.
// Uses the same per-token lock, durable record and Play verification as the client endpoint.
export async function reconcileBatch({claim,finish,vault,play,storeFor,bindingSecret,allowTestFor=async()=>false,limit=2}){
 if(!Number.isInteger(limit)||limit<1||limit>4)throw Error("invalid batch limit");
 const lease=randomUUID();
 const rows=await claim(lease,limit);
 if(!Array.isArray(rows)||rows.length>limit)throw Error("invalid claimed batch");
 const totals={claimed:rows.length,active:0,revoked:0,pending:0,retry:0,leaseLost:0};
 for(const row of rows){
  let outcome="retry",bucket="retry";
  try{
   // Do not process test purchases outside the server-side test allowlist.
   const allowTest=row.is_test===true&&await allowTestFor(row.user_id);
   if(row.is_test===true&&!allowTest)throw Error("test not enabled");
   const token=vault.open(row.token_envelope,row.token_hash,row.user_id);
   if(tokenDigest(token)!==row.token_hash)throw Error("hash mismatch");
   const verdict=await verifyPurchase({
    userId:row.user_id,bindingSecret,token,play,allowTest,
    store:storeFor(token,row.user_id)
   });
   if(verdict.state==="active"||verdict.state==="revoked"){outcome="ok";bucket=verdict.state;}
   else if(verdict.state==="pending"||verdict.state==="verified_unacknowledged"){outcome="pending";bucket="pending";}
   // 401/403/404, network failures, unknown states and mismatches are retries,
   // not evidence of a refund. Explicit revocations are persisted by verifyPurchase.
  }catch{}
  totals[bucket]++;
  try{if(!(await finish(row.token_hash,lease,outcome)))totals.leaseLost++;}
  catch{totals.leaseLost++;} // lease expires; later run can recover
 }
 return totals; // counts only; never raw identifiers, tokens or error bodies
}
export function makeRecheckQueue({query}){
 return {
  claim:async(lease,limit)=>(await query("select * from tafl_billing.claim_rechecks($1::uuid,$2::integer)",[lease,limit])).rows,
  finish:async(hash,lease,outcome)=>(await query("select tafl_billing.finish_recheck($1,$2::uuid,$3) as ok",[hash,lease,outcome])).rows[0]?.ok===true
 };
}
