import {tokenDigest} from "./verify.mjs";
import {RequestError} from "./endpoint.mjs";
// Driver-neutral contract: checkout() returns a dedicated PostgreSQL SESSION
// with query(text,params) -> {rows}, release({destroy:boolean}).
// Do not use a transaction-mode pooler for session advisory locks.
export function makeStore({checkout,vault,token,userId}){
  const digest=tokenDigest(token);
  let session=null,locked=false;
  return {
    async withTokenLock(hash,run){
      if(hash!==digest||session)throw Error("invalid lock");
      session=await checkout();let destroy=false;
      try{
        const q=await session.query("select pg_try_advisory_lock(hashtextextended($1::text, 741927)) as ok",[hash]);
        if(q.rows[0]?.ok!==true)throw new RequestError(409,"verification_in_progress");
        locked=true;return await run();
      }catch(e){if(!locked&&!(e instanceof RequestError))destroy=true;throw e;}
      finally{
        if(locked){try{const q=await session.query("select pg_advisory_unlock(hashtextextended($1::text, 741927)) as ok",[hash]);if(q.rows[0]?.ok!==true)destroy=true;}catch{destroy=true;}}
        const s=session;locked=false;session=null;await s.release({destroy});
      }
    },
    async record(row){
      if(!session||!locked||row.tokenHash!==digest||row.userId!==userId)throw Error("invalid write scope");
      const encrypted=vault.seal(token,userId);
      // One autocommitted statement: ledger row + ciphertext are durable before ack.
      await session.query("select tafl_billing.record_encrypted_purchase($1,$2::uuid,$3,$4::boolean,$5,$6)",
        [digest,userId,row.productId,row.isTest,row.state,encrypted]);
    }
  };
}
