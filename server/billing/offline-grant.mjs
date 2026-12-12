import {Buffer} from "node:buffer";
import {createPrivateKey,sign} from "node:crypto";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export const MAX_OFFLINE_SECONDS=86400;
// Only recent, verified production ownership may produce an offline grant.
// A status request cannot renew the lifetime of a stale ledger entry.
export function makeOfflineSigner(privatePem){
 const key=createPrivateKey(privatePem);
 if(key.asymmetricKeyType!=="rsa"||key.asymmetricKeyDetails.modulusLength<2048||key.asymmetricKeyDetails.modulusLength>4096)throw Error("invalid offline signing key");
 return ({userId,sessionId,verifiedAt,now=Math.floor(Date.now()/1000)})=>{
  if(!uuid.test(userId)||!uuid.test(sessionId)||!Number.isSafeInteger(now)||!Number.isSafeInteger(verifiedAt)||verifiedAt>now+60)return null;
  const expires=Math.min(now+MAX_OFFLINE_SECONDS,verifiedAt+MAX_OFFLINE_SECONDS);
  if(expires<=now)return null;
  const payload=Buffer.from(["v1","com.taflclub","remove_ads",userId,sessionId,now,expires].join("|"),"utf8");
  return payload.toString("base64url")+"."+sign("RSA-SHA256",payload,key).toString("base64url");
 };
}
