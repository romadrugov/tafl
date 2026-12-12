package com.taflclub;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

// Native-only transport. Never return purchase tokens, access tokens or HTTP error bodies to WebView.
final class TaflBillingServer {
 private static final String URL="https://nzwzqodtaizvdvrafdul.supabase.co/functions/v1/tafl-billing";
 private static final String API_KEY="sb_publishable_pFWzlqMccClxqMzHUMr99Q_TU514c0k";
 static final class HttpError extends IOException { final int status; HttpError(int status){super("billing_unavailable");this.status=status;} }
 static JSONObject request(String access,String action,String token) throws Exception{
  if(access==null||access.length()>8192||!access.matches("[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+"))throw new IOException("session");
  if(!("status".equals(action)||"binding".equals(action)||"verify".equals(action)))throw new IOException("action");
  JSONObject payload=new JSONObject();payload.put("action",action);
  if("verify".equals(action)){if(token==null||token.isEmpty()||token.length()>4096)throw new IOException("token");payload.put("purchaseToken",token);}
  HttpsURLConnection c=(HttpsURLConnection)new URI(URL).toURL().openConnection();
  try{
   c.setInstanceFollowRedirects(false);c.setConnectTimeout(10000);c.setReadTimeout(20000);
   c.setRequestMethod("POST");c.setRequestProperty("Authorization","Bearer "+access);c.setRequestProperty("apikey",API_KEY);c.setRequestProperty("Content-Type","application/json");c.setDoOutput(true);
   byte[] data=payload.toString().getBytes(StandardCharsets.UTF_8);c.setFixedLengthStreamingMode(data.length);
   try(OutputStream out=c.getOutputStream()){out.write(data);}
   int status=c.getResponseCode();if(status!=200)throw new HttpError(status);
   ByteArrayOutputStream result=new ByteArrayOutputStream();
   try(InputStream in=c.getInputStream()){byte[] buffer=new byte[1024];int n;while((n=in.read(buffer))!=-1){if(result.size()+n>16384)throw new IOException("response");result.write(buffer,0,n);}}
   return new JSONObject(result.toString("UTF-8"));
  }finally{c.disconnect();}
 }
}
