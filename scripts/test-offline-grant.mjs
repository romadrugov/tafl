import {generateKeyPairSync} from 'node:crypto';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {makeOfflineSigner} from '../server/billing/offline-grant.mjs';
const dir=mkdtempSync(join(tmpdir(),'tafl-offline-'));
try{
 const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
 const sign=makeOfflineSigner(privateKey.export({type:'pkcs8',format:'pem'}));
 const user='11111111-1111-4111-8111-111111111111',session='22222222-2222-4222-8222-222222222222',now=1800000000;
 const grant=sign({userId:user,sessionId:session,verifiedAt:now-3600,now}),key=publicKey.export({type:'spki',format:'der'}).toString('base64');
 writeFileSync(join(dir,'GrantTest.java'),`package com.taflclub;
 public class GrantTest {
  static void check(boolean b){if(!b)throw new AssertionError();}
  public static void main(String[] a){
   String g=a[0],k=a[1],u=a[2],s=a[3];long now=1800000000L;
   check(TaflOfflineGrant.expiry(g,k,u,s,now)==now+82800);
   check(TaflOfflineGrant.expiry(g,k,s,u,now)==0);
   check(TaflOfflineGrant.expiry(g,k,u,u,now)==0);
   check(TaflOfflineGrant.expiry(g,k,u,s,now+82800)==0);
   check(TaflOfflineGrant.expiry(g,k,u,s,now-61)==0);
   check(TaflOfflineGrant.expiry((g.charAt(0)=='A'?"B":"A")+g.substring(1),k,u,s,now)==0);
   check(TaflOfflineGrant.expiry(g,"invalid",u,s,now)==0);
  }
 }`);
 execFileSync('javac',['-d',dir,'native/TaflOfflineGrant.java',join(dir,'GrantTest.java')],{stdio:'inherit'});
 execFileSync('java',['-cp',dir,'com.taflclub.GrantTest',grant,key,user,session],{stdio:'inherit'});
 console.log('Cross-language signed grant tests passed');
}finally{rmSync(dir,{recursive:true,force:true});}
