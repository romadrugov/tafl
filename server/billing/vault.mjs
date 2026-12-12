import { Buffer } from "node:buffer";
import {createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
import {tokenDigest} from "./verify.mjs";
const aad=(hash,userId)=>Buffer.from("tafl:play:token:v1:"+hash+":"+userId.toLowerCase(),"utf8");
export function createVault(encodedKey) {
  if(typeof encodedKey!=="string" || !/^[A-Za-z0-9+/]{43}=$/.test(encodedKey)) throw Error("invalid vault configuration");
  const key=Buffer.from(encodedKey,"base64");
  if(key.length!==32 || key.toString("base64")!==encodedKey) throw Error("invalid vault key");
  return {
    seal(token,userId){
      const hash=tokenDigest(token), iv=randomBytes(12);
      const cipher=createCipheriv("aes-256-gcm",key,iv);
      cipher.setAAD(aad(hash,userId));
      const data=Buffer.concat([cipher.update(token,"utf8"),cipher.final()]);
      return ["v1",iv.toString("base64url"),data.toString("base64url"),cipher.getAuthTag().toString("base64url")].join(".");
    },
    open(envelope,hash,userId){
      const parts=envelope.split(".");
      if(parts.length!==4 || parts[0]!=="v1") throw Error("invalid token envelope");
      const [iv,data,tag]=parts.slice(1).map(x=>Buffer.from(x,"base64url"));
      if(iv.length!==12||tag.length!==16||data.length>4096*4) throw Error("invalid token envelope");
      const decipher=createDecipheriv("aes-256-gcm",key,iv);
      decipher.setAAD(aad(hash,userId));decipher.setAuthTag(tag);
      const token=Buffer.concat([decipher.update(data),decipher.final()]).toString("utf8");
      if(tokenDigest(token)!==hash)throw Error("token hash mismatch");
      return token;
    }
  };
}
