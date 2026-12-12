package com.taflclub;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.security.interfaces.RSAPublicKey;
import java.util.Base64;

// Pure JVM verifier: never trusts a locally stored Boolean or an unsigned claim.
final class TaflOfflineGrant {
 static final long MAX_SECONDS=86400L;
 static final String UUID="[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";
 static long expiry(String grant,String publicKey,String user,String session,long now){
  try{
   if(grant==null||grant.length()>4096||publicKey.isEmpty()||!user.matches(UUID)||!session.matches(UUID))return 0;
   String[] parts=grant.split("\\.",-1);if(parts.length!=2||!parts[0].matches("[A-Za-z0-9_-]+")||!parts[1].matches("[A-Za-z0-9_-]+"))return 0;
   byte[] payload=Base64.getUrlDecoder().decode(parts[0]),sig=Base64.getUrlDecoder().decode(parts[1]);
   if(payload.length>512)return 0;
   RSAPublicKey key=(RSAPublicKey)KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.getDecoder().decode(publicKey)));
   if(key.getModulus().bitLength()<2048||key.getModulus().bitLength()>4096)return 0;
   Signature verifier=Signature.getInstance("SHA256withRSA");verifier.initVerify(key);verifier.update(payload);
   if(!verifier.verify(sig))return 0;
   String[] fields=new String(payload,StandardCharsets.UTF_8).split("\\|",-1);
   if(fields.length!=7||!"v1".equals(fields[0])||!"com.taflclub".equals(fields[1])||!"remove_ads".equals(fields[2])||!user.equals(fields[3])||!session.equals(fields[4]))return 0;
   long issued=Long.parseLong(fields[5]),expires=Long.parseLong(fields[6]);
   if(issued<0||issued>now+60||expires<=now||expires<=issued||expires-issued>MAX_SECONDS)return 0;
   return expires;
  }catch(Exception e){return 0;}
 }
}
