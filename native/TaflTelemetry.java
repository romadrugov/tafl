package com.taflclub;
import android.os.Bundle;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.firebase.analytics.FirebaseAnalytics;
import com.google.firebase.crashlytics.FirebaseCrashlytics;
import org.json.JSONObject;
import java.util.*;

@CapacitorPlugin(name="TaflTelemetry")
public class TaflTelemetry extends Plugin {
 private static final boolean COLLECTION_ENABLED=__TAFL_TELEMETRY_ENABLED__;
 private static final boolean TEST_COLLECTION_ENABLED=__TAFL_TELEMETRY_TEST_ENABLED__;
 private static final String PREFS="tafl_telemetry_consent_v1";
 private long lastWebError=0;
 private boolean permitted(){
  String name=getContext().getPackageName();
  return ("com.taflclub".equals(name)&&COLLECTION_ENABLED)||("com.taflclub.test".equals(name)&&TEST_COLLECTION_ENABLED);
 }
 private android.content.SharedPreferences prefs(){return getContext().getSharedPreferences(PREFS,android.content.Context.MODE_PRIVATE);}
 private boolean analyticsEnabled(){return permitted()&&prefs().getBoolean("analytics",false);}
 private boolean crashEnabled(){return permitted()&&prefs().getBoolean("crashes",false);}
 private JSObject preferences(){JSObject o=new JSObject();o.put("available",permitted());o.put("analytics",analyticsEnabled());o.put("crashes",crashEnabled());o.put("test",TEST_COLLECTION_ENABLED&&"com.taflclub.test".equals(getContext().getPackageName()));o.put("decided",prefs().getBoolean("decided",false)||prefs().contains("analytics")||prefs().contains("crashes"));return o;}
 private void applyPreferences(boolean discardCached){
  FirebaseAnalytics a=FirebaseAnalytics.getInstance(getContext());
  java.util.Map<FirebaseAnalytics.ConsentType,FirebaseAnalytics.ConsentStatus> consent=new java.util.EnumMap<>(FirebaseAnalytics.ConsentType.class);
  consent.put(FirebaseAnalytics.ConsentType.ANALYTICS_STORAGE,analyticsEnabled()?FirebaseAnalytics.ConsentStatus.GRANTED:FirebaseAnalytics.ConsentStatus.DENIED);
  consent.put(FirebaseAnalytics.ConsentType.AD_STORAGE,FirebaseAnalytics.ConsentStatus.DENIED);
  consent.put(FirebaseAnalytics.ConsentType.AD_USER_DATA,FirebaseAnalytics.ConsentStatus.DENIED);
  consent.put(FirebaseAnalytics.ConsentType.AD_PERSONALIZATION,FirebaseAnalytics.ConsentStatus.DENIED);
  a.setConsent(consent);a.setAnalyticsCollectionEnabled(analyticsEnabled());
  // Crash reports are queued locally; only opted-in installs submit them.
  FirebaseCrashlytics c=FirebaseCrashlytics.getInstance();
  c.setCrashlyticsCollectionEnabled(false);
  if(crashEnabled()&&!discardCached)c.sendUnsentReports();else c.deleteUnsentReports();
 }
 @Override public void load(){try{applyPreferences(false);}catch(Exception ignored){}}
 @PluginMethod public void preferences(PluginCall call){call.resolve(preferences());}
 @PluginMethod public void setPreference(PluginCall call){
  String key=call.getString("key","");Boolean value=call.getBoolean("enabled");
  if(!permitted()||value==null||!("analytics".equals(key)||"crashes".equals(key))){call.resolve(preferences());return;}
  try{
   boolean newCrashConsent="crashes".equals(key)&&value&&!crashEnabled();
   if(prefs().edit().putBoolean(key,value).putBoolean("decided",true).commit()){
    applyPreferences(newCrashConsent);
    if("analytics".equals(key)&&!value)FirebaseAnalytics.getInstance(getContext()).resetAnalyticsData();
   }
  }catch(Exception ignored){}
  call.resolve(preferences());
 }
 @PluginMethod public void decide(PluginCall call){
  Boolean value=call.getBoolean("enabled");
  if(!permitted()||value==null||prefs().getBoolean("decided",false)||prefs().contains("analytics")||prefs().contains("crashes")){call.resolve(preferences());return;}
  try{
   if(prefs().edit().putBoolean("analytics",value).putBoolean("crashes",value).putBoolean("decided",true).commit())applyPreferences(value);
  }catch(Exception ignored){}
  call.resolve(preferences());
 }
 @PluginMethod public void testSignal(PluginCall call){
  boolean test=TEST_COLLECTION_ENABLED&&"com.taflclub.test".equals(getContext().getPackageName());
  if(test){
   try{
    if(analyticsEnabled())FirebaseAnalytics.getInstance(getContext()).logEvent("qa_check",new Bundle());
    if(crashEnabled())FirebaseCrashlytics.getInstance().recordException(new IllegalStateException("TAFL QA nonfatal signal"));
   }catch(Exception ignored){}
  }
  call.resolve(preferences());
 }
 private static final Set<String> FAMILIES=new HashSet<>(Arrays.asList("brandubh","tablut","hnefatafl","copenhagen","historical","ardri","tawlbwrdd","magpie","berserk","custom"));
 private static boolean oneOf(Object v,String... allowed){return v instanceof String&&Arrays.asList(allowed).contains(v);}
 private static boolean integer(Object v,int min,int max){return v instanceof Number&&Double.isFinite(((Number)v).doubleValue())&&((Number)v).doubleValue()==((Number)v).intValue()&&((Number)v).intValue()>=min&&((Number)v).intValue()<=max;}
 static Bundle validate(String event,JSONObject p){
  if(p==null||event==null)return null;
  Bundle out=new Bundle();
  Set<String> allowed=new HashSet<>();
  boolean game=oneOf(event,"game_start","game_end"),puzzle=oneOf(event,"puzzle_start","puzzle_end");
  if(game||puzzle){
   if(!FAMILIES.contains(p.opt("family"))||!integer(p.opt("board_size"),0,19)||!integer(p.opt("rated"),0,1))return null;
   Collections.addAll(allowed,"family","board_size","rated");
   out.putString("family",p.optString("family"));out.putLong("board_size",p.optInt("board_size"));out.putLong("rated",p.optInt("rated"));
   if(game){
    if(!oneOf(p.opt("game_mode"),"ai","local","online"))return null;
    allowed.add("game_mode");out.putString("game_mode",p.optString("game_mode"));
    if(p.has("difficulty")){if(!"ai".equals(p.optString("game_mode"))||!integer(p.opt("difficulty"),0,3))return null;allowed.add("difficulty");out.putLong("difficulty",p.optInt("difficulty"));}
   }
   if(event.endsWith("_end")){
    if(game?!oneOf(p.opt("outcome"),"win","loss","draw","attack","defend"):!oneOf(p.opt("outcome"),"solved","assisted","failed"))return null;
    allowed.add("outcome");out.putString("outcome",p.optString("outcome"));
   }
  }else if(!oneOf(event,"tutorial_start","tutorial_complete"))return null;
  Iterator<String> keys=p.keys();while(keys.hasNext())if(!allowed.contains(keys.next()))return null;
  return out;
 }
 @PluginMethod public void event(PluginCall call){
  try{if(analyticsEnabled()){String name=call.getString("name","");Bundle params=validate(name,call.getObject("params"));if(params!=null)FirebaseAnalytics.getInstance(getContext()).logEvent(name,params);}}catch(Exception ignored){}
  call.resolve();
 }
 @PluginMethod public void webError(PluginCall call){
  try{long now=android.os.SystemClock.elapsedRealtime();if(crashEnabled()&&(lastWebError==0||now-lastWebError>=60000)){lastWebError=now;FirebaseCrashlytics.getInstance().recordException(new IllegalStateException("TAFL WebView runtime error"));}}catch(Exception ignored){}
  call.resolve();
 }
}
