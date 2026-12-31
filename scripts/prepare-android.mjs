import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit',shell:process.platform==='win32'});
const edit=(p,f)=>writeFileSync(p,f(readFileSync(p,'utf8')));
const {version,androidVersionCode}=JSON.parse(readFileSync('package.json','utf8'));
if(!/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(version)||!Number.isInteger(androidVersionCode)||androidVersionCode<1)throw Error('Invalid Android release metadata');
if(!readFileSync('www/index.html','utf8').includes(`<meta name="tafl-version" content="${version}">`))throw Error('Web version metadata differs from package.json');
mkdirSync('dist',{recursive:true});
cpSync('www','dist',{recursive:true});
edit('dist/index.html',html=>html.replace('href="icon.png"','href="icon.svg"').replaceAll('0.6.5','0.20.8.1').replace('</style>',`
/* Capacitor 8 SystemBars safe area fallback for older Android WebViews. */
:root{--tafl-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px));--tafl-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px));--tafl-left:var(--safe-area-inset-left,env(safe-area-inset-left,0px));--tafl-right:var(--safe-area-inset-right,env(safe-area-inset-right,0px))}
body{padding:var(--tafl-top) var(--tafl-right) var(--tafl-bottom) var(--tafl-left);background-color:var(--bg)}
main{min-height:calc(100dvh - var(--tafl-top) - var(--tafl-bottom))}
main.inGame{min-height:calc(100dvh - var(--tafl-top) - var(--tafl-bottom))}
.modal,#ruleModal{padding-top:calc(14px + var(--tafl-top));padding-bottom:calc(14px + var(--tafl-bottom))}
</style>`));
if(!existsSync('android'))run('npx',['cap','add','android']);
if(!readFileSync('android/app/build.gradle','utf8').includes('com.taflclub'))throw new Error('Generated Android project has stale package ID; remove generated android/ and regenerate.');
const firebase=JSON.parse(readFileSync('firebase/google-services.json','utf8'));for(const id of ['com.taflclub','com.taflclub.test'])if(!firebase.client.some(c=>c.client_info?.android_client_info?.package_name===id))throw new Error('Firebase client missing: '+id);
cpSync('firebase/google-services.json','android/app/google-services.json');
run('npx',['cap','sync','android']);
edit('android/app/build.gradle',s=>s.replace(/versionCode\s+\d+/,'versionCode '+androidVersionCode).replace(/versionName\s+["'][^"']+["']/,'versionName "'+version+'"'));
// Live units go only to the store package; the debug package keeps Google test units (native/TaflAds.java).
const admob=JSON.parse(readFileSync('config/admob.json','utf8'));
if(!['test','live'].includes(admob.mode))throw Error('Unknown AdMob mode');
const adUnits=['home_banner','undo_rewarded','hint_rewarded','games_interstitial','puzzles_interstitial'].map(k=>(admob.mode==='live'?admob.units:admob.test)[k]);
if(admob.mode==='live'&&(new Set(adUnits).size!==5||adUnits.some(u=>!new RegExp('^ca-app-'+admob.publisherId+'/\\d{10}$').test(u))))throw Error('Invalid live AdMob units');
edit('android/app/build.gradle',s=>s.includes('com.google.android.gms:play-services-ads:')?s:s.replace(/dependencies\s*\{/, 'dependencies {\n    implementation "com.google.android.gms:play-services-ads:25.5.0"'));
edit('android/app/build.gradle',s=>s.includes('com.google.android.ump:user-messaging-platform:')?s:s.replace(/dependencies\s*\{/, 'dependencies {\n    implementation "com.google.android.ump:user-messaging-platform:4.0.0"'));
edit('android/app/src/main/AndroidManifest.xml',s=>s.includes('com.google.android.gms.ads.APPLICATION_ID')?s.replace(/(<meta-data\s+android:name="com.google.android.gms.ads.APPLICATION_ID"\s+android:value=")[^"]+("\s*\/>)/,'$1'+admob.appId+'$2'):s.replace('</application>','<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="'+admob.appId+'"/></application>'));
edit('android/app/build.gradle',s=>s.includes('com.android.billingclient:billing:')?s:s.replace(/dependencies\s*\{/, 'dependencies {\n    implementation "com.android.billingclient:billing:8.3.0"'));
// Test variant installs beside the production app and never overwrites existing saves.
edit('android/app/build.gradle',s=>s.includes('applicationIdSuffix')?s:s.replace(/buildTypes\s*\{/, 'buildTypes {\n        debug { applicationIdSuffix ".test" }'));
mkdirSync('android/app/src/debug',{recursive:true});
writeFileSync('android/app/src/debug/AndroidManifest.xml', '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools"><application android:label="TAFL Club Test" tools:replace="android:label"/></manifest>');
const res='android/app/src/main/res';
// Apply the display name even when reusing an existing generated project.
edit(res+'/values/strings.xml',s=>s.replace(/(<string name="(?:app_name|title_activity_main)">)[^<]*(<\/string>)/g,'$1TAFL Club$2'));
mkdirSync(res+'/drawable',{recursive:true});

// Generate all launcher variants from the same editable crown artwork.
const iconSvg=readFileSync('www/icon.svg','utf8');
if(!iconSvg.includes('viewBox="0 0 108 108"'))throw Error('Unexpected icon viewport');
const art=[...iconSvg.matchAll(/<path\s+([^>]*?)\s*\/>/g)].map(m=>Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]])));
if(art.length!==3||art[0].d!=='M0 0H108V108H0Z')throw Error('Unexpected crown asset structure');
const bg=art[0].fill,crown=art.slice(1);
const ns='xmlns:android="http://schemas.android.com/apk/res/android"';
const names={d:'pathData',fill:'fillColor',stroke:'strokeColor','stroke-width':'strokeWidth','stroke-linecap':'strokeLineCap','stroke-linejoin':'strokeLineJoin'};
const path=attrs=>'<path '+Object.entries(attrs).map(([k,v])=>{
 if(!names[k])throw Error('Unsupported icon attribute '+k);
 return 'android:'+names[k]+'="'+(v==='none'?'#00000000':v)+'"';
}).join(' ')+'/>';
const vector=content=>'<vector '+ns+' android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n'+content+'\n</vector>\n';
const group=(scale,content)=>'<group android:pivotX="54" android:pivotY="54" android:scaleX="'+scale+'" android:scaleY="'+scale+'">\n'+content+'\n</group>';
const write=(file,xml)=>writeFileSync(res+'/'+file,xml);
const symbol=crown.map(path).join('\n');
// 0.72 × 66dp = 47.5dp total width: within the 66dp adaptive safe zone.
// No background or baked-in mask in foreground or monochrome layers.
write('drawable/tafl_crown_foreground.xml',vector(group(.72,symbol)));
write('drawable/tafl_crown_background.xml',vector(path(art[0])));
// Native AndroidX launch screen uses the same crown and dark background as the WebView.
const launchTile={d:'M24 0H84Q108 0 108 24V84Q108 108 84 108H24Q0 108 0 84V24Q0 0 24 0Z',fill:bg};
write('drawable/tafl_launch_crown.xml',vector(group(.62,path(launchTile)+'\n'+symbol)));
edit(res+'/values/styles.xml',s=>{
 const launch=/<style\s+name="AppTheme\.NoActionBarLaunch"[^>]*>[\s\S]*?<\/style>/;
 if(!launch.test(s))throw Error('Missing Android launch theme');
 return s.replace(launch,'<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">\n        <item name="windowSplashScreenBackground">#1f1d19</item>\n        <item name="windowSplashScreenAnimatedIcon">@drawable/tafl_launch_crown</item>\n        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>\n        <item name="android:windowBackground">#1f1d19</item>\n    </style>');
});
const mono=crown.map(a=>path({...a,fill:a.fill==='none'?'none':'#ffffff',stroke:'#ffffff'})).join('\n');
write('drawable/tafl_crown_monochrome.xml',vector(group(.72,mono)));
// Android 24/25 fallback: vectors are supported at our minSdk, including
// a separate round shape. Modern launchers receive adaptive icon resources.
for(const dir of ['mipmap-anydpi','mipmap-anydpi-v26','mipmap-anydpi-v33'])mkdirSync(res+'/'+dir,{recursive:true});
const round={d:'M54 0A54 54 0 1 1 54 108A54 54 0 1 1 54 0Z',fill:bg};
write('mipmap-anydpi/tafl_launcher.xml',vector(path(art[0])+'\n'+symbol));
write('mipmap-anydpi/tafl_launcher_round.xml',vector(path(round)+'\n'+group(.84,symbol)));
for(const api of [26,33]){
 const adaptive='<adaptive-icon '+ns+'>\n<background android:drawable="@drawable/tafl_crown_background"/>\n<foreground android:drawable="@drawable/tafl_crown_foreground"/>\n'+(api>=33?'<monochrome android:drawable="@drawable/tafl_crown_monochrome"/>\n':'')+'</adaptive-icon>\n';
 for(const name of ['tafl_launcher','tafl_launcher_round'])write('mipmap-anydpi-v'+api+'/'+name+'.xml',adaptive);
}
// Do not point the manifest at a flattened legacy drawable: that caused
// launcher normalization and extra backgrounds on modern Android.
edit('android/app/src/main/AndroidManifest.xml',s=>{
 const manifest=s.replace(/android:icon="[^"]*"/,'android:icon="@mipmap/tafl_launcher"').replace(/android:roundIcon="[^"]*"/,'android:roundIcon="@mipmap/tafl_launcher_round"');
 if(!manifest.includes('android:icon="@mipmap/tafl_launcher"')||!manifest.includes('android:roundIcon="@mipmap/tafl_launcher_round"'))throw Error('Missing launcher icon manifest attributes');
 // Android can restore old data after the first launch and close the running game.
 // Google players get progress from the cloud; guests start fresh after a reinstall.
 const withoutBackup=manifest.replace(/android:allowBackup="[^"]*"/,'android:allowBackup="false"');
 if(!withoutBackup.includes('android:allowBackup="false"'))throw Error('Missing allowBackup manifest attribute');
 return withoutBackup;
});
// The system browser handles Google OAuth. Debug and release use distinct callback schemes.
const javaDir='android/app/src/main/java/com/taflclub';
mkdirSync(javaDir,{recursive:true});
writeFileSync(javaDir+'/MainActivity.java',`package com.taflclub;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle savedInstanceState) {
  registerPlugin(TaflAuthBrowser.class);
  registerPlugin(TaflGoogleAuth.class);
  registerPlugin(TaflAds.class);
  registerPlugin(TaflBilling.class);
  registerPlugin(TaflTelemetry.class);
  registerPlugin(TaflStreakReminder.class);
  registerPlugin(TaflReview.class);
  super.onCreate(savedInstanceState);
 }
}
`);
writeFileSync(javaDir+'/TaflAds.java',['BANNER','REWARDED_UNDO','REWARDED_HINT','INTERSTITIAL_GAMES','INTERSTITIAL_PUZZLES'].reduce((s,k,i)=>s.replace('__TAFL_'+k+'__',adUnits[i]),readFileSync('native/TaflAds.java','utf8')));
cpSync('native/TaflGoogleAuth.java',javaDir+'/TaflGoogleAuth.java');
edit('android/app/build.gradle',s=>s.includes('androidx.credentials:credentials:')?s:s.replace(/dependencies\s*\{/,'dependencies {\n    implementation "androidx.credentials:credentials:1.5.0"\n    implementation "androidx.credentials:credentials-play-services-auth:1.5.0"\n    implementation "com.google.android.libraries.identity.googleid:googleid:1.1.1"'));
cpSync('native/TaflReview.java',javaDir+'/TaflReview.java');
edit('android/app/build.gradle',s=>s.includes('com.google.android.play:review:')?s:s.replace(/dependencies\s*\{/,'dependencies {\n    implementation "com.google.android.play:review:2.0.2"'));
for(const file of ['TaflStreakReceiver.java','TaflStreakReminder.java'])cpSync('native/'+file,javaDir+'/'+file);
writeFileSync(res+'/drawable/tafl_notification.xml','<vector '+ns+' android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#ffffff" android:pathData="M12,2 C15,7 20,10 20,15 C20,20 16,22 12,22 C8,22 4,20 4,15 C4,10 8,8 8,5 C9,7 10,9 11,9 C13,7 13,5 12,2 Z"/></vector>');
edit('android/app/src/main/AndroidManifest.xml',s=>{
 if(!s.includes('android:name="android.permission.RECEIVE_BOOT_COMPLETED"'))s=s.replace('<application','<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>\n    <application');
 if(!s.includes('android:name=".TaflStreakReceiver"'))s=s.replace('</application>','<receiver android:name=".TaflStreakReceiver" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED"/><action android:name="android.intent.action.TIME_SET"/><action android:name="android.intent.action.TIMEZONE_CHANGED"/></intent-filter></receiver></application>');
 return s;
});
const billing=JSON.parse(readFileSync('config/billing.json','utf8'));
if(billing.productId!=='remove_ads'||!/^[A-Za-z0-9+/=]*$/.test(billing.publicKey))throw Error('Invalid Play Billing config');
writeFileSync(javaDir+'/TaflBilling.java',readFileSync('native/TaflBilling.java','utf8').replace('__TAFL_PLAY_PUBLIC_KEY__',billing.publicKey).replace('__TAFL_SERVER_BILLING_ENABLED__',String(billing.serverEnabled===true)).replace('__TAFL_OFFLINE_PUBLIC_KEY__',billing.offlinePublicKey||'').replace('__TAFL_QA_PREMIUM_ENABLED__',String(admob.mode==='test'&&billing.qaPremiumEnabled===true)));
if(billing.offlinePublicKey&&!/^[A-Za-z0-9+/=]+$/.test(billing.offlinePublicKey))throw Error('Invalid offline signing public key');
if(billing.serverEnabled===true&&!billing.offlinePublicKey)throw Error('Server mode requires offline signing public key');
cpSync('native/TaflBillingServer.java',javaDir+'/TaflBillingServer.java');
cpSync('native/TaflOfflineGrant.java',javaDir+'/TaflOfflineGrant.java');
// Optional telemetry in production; initial collection remains disabled until consent.
const telemetry=JSON.parse(readFileSync('config/telemetry.json','utf8'));
if(telemetry.collectionEnabled!==true||telemetry.testCollectionEnabled!==true)throw Error('Unexpected telemetry rollout configuration');
if(telemetry.firebaseBom!=='35.3.0'||telemetry.crashlyticsPlugin!=='3.0.8')throw Error('Unexpected telemetry dependency pins');
edit('android/build.gradle',s=>{
 if(s.includes('com.google.firebase:firebase-crashlytics-gradle:'))return s;
 const anchor=/classpath\s+['"]com\.google\.gms:google-services:[^'"]+['"]/;
 if(!anchor.test(s))throw Error('Google services classpath missing');
 return s.replace(anchor,m=>m+"\n        classpath 'com.google.firebase:firebase-crashlytics-gradle:"+telemetry.crashlyticsPlugin+"'");
});
edit('android/app/build.gradle',s=>{
 if(!s.includes('com.google.firebase:firebase-bom:'))s=s.replace(/dependencies\s*\{/,'dependencies {\n    implementation platform("com.google.firebase:firebase-bom:'+telemetry.firebaseBom+'")\n    implementation "com.google.firebase:firebase-analytics"\n    implementation "com.google.firebase:firebase-crashlytics"');
 if(!s.includes("apply plugin: 'com.google.firebase.crashlytics'"))s+="\napply plugin: 'com.google.firebase.crashlytics'\n";
 return s;
});
const telemetryMeta={firebase_analytics_collection_deactivated:'false',firebase_analytics_collection_enabled:'false',firebase_crashlytics_collection_enabled:'false',google_analytics_adid_collection_enabled:'false',google_analytics_default_allow_ad_personalization_signals:'false',google_analytics_default_allow_analytics_storage:'false',google_analytics_default_allow_ad_storage:'false',google_analytics_default_allow_ad_user_data:'false'};
edit('android/app/src/main/AndroidManifest.xml',s=>{
 for(const [name,value] of Object.entries(telemetryMeta)){
  if(s.includes('android:name="'+name+'"'))throw Error('Duplicate telemetry metadata in generated manifest; regenerate android/');
  s=s.replace('</application>','<meta-data android:name="'+name+'" android:value="'+value+'"/></application>');
 }
 return s;
});
// Both variants start with collection disabled. The QA signal is package-gated.
writeFileSync(javaDir+'/TaflTelemetry.java',readFileSync('native/TaflTelemetry.java','utf8').replace('__TAFL_TELEMETRY_ENABLED__',String(telemetry.collectionEnabled)).replace('__TAFL_TELEMETRY_TEST_ENABLED__',String(telemetry.testCollectionEnabled)));

writeFileSync(javaDir+'/TaflAuthBrowser.java',`package com.taflclub;
import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name = "TaflAuthBrowser")
public class TaflAuthBrowser extends Plugin {
 @PluginMethod public void readRoomClipboard(PluginCall call) {
  getActivity().runOnUiThread(() -> {
   try {
    android.content.ClipboardManager clipboard = (android.content.ClipboardManager) getActivity().getSystemService(android.content.Context.CLIPBOARD_SERVICE);
    android.content.ClipData clip = clipboard == null ? null : clipboard.getPrimaryClip();
    CharSequence value = clip == null || clip.getItemCount() == 0 ? "" : clip.getItemAt(0).coerceToText(getActivity());
    com.getcapacitor.JSObject result = new com.getcapacitor.JSObject();
    result.put("text", value == null ? "" : value.toString()); call.resolve(result);
   } catch (Exception e) { call.reject("Cannot read clipboard"); }
  });
 }
 @PluginMethod public void openNotificationSettings(PluginCall call) {
  try {
   Intent intent = new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS);
   intent.putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, getActivity().getPackageName());
   getActivity().startActivity(intent); call.resolve();
  } catch (Exception e) { call.reject("Cannot open notification settings"); }
 }
 @PluginMethod public void openWebsite(PluginCall call) {
  try {
   String page = call.getString("page", "");
   String locale = call.getString("locale", "en");
   if (!("home".equals(page) || "delete".equals(page)) || !("en".equals(locale) || "ru".equals(locale) || "es".equals(locale))) {
    call.reject("Invalid website destination"); return;
   }
   String path = ("en".equals(locale) ? "" : locale + "/") + ("delete".equals(page) ? "delete-account/" : "");
   getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://taflclub.com/" + path))); call.resolve();
  } catch (Exception e) { call.reject("Cannot open website"); }
 }
 @PluginMethod public void openFeedback(PluginCall call) {
  try {
   Intent intent = new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:support.taflclub@gmail.com"));
   intent.putExtra(Intent.EXTRA_SUBJECT, "TAFL Club");
   getActivity().startActivity(intent); call.resolve();
  } catch (Exception e) { call.reject("Cannot open email app"); }
 }
 @PluginMethod public void open(PluginCall call) {
  try {
   Uri uri = Uri.parse(call.getString("url", ""));
   String host = uri.getHost();
   if (!"https".equals(uri.getScheme()) || !("accounts.google.com".equals(host) || "nzwzqodtaizvdvrafdul.supabase.co".equals(host))) {
    call.reject("Invalid OAuth URL"); return;
   }
   getActivity().startActivity(new Intent(Intent.ACTION_VIEW, uri));
   call.resolve();
  } catch (Exception e) { call.reject("Cannot open browser"); }
 }
}
`);
edit('android/app/src/main/AndroidManifest.xml',s=>{
 if(s.includes('android:host="auth-callback"'))return s;
 if(!s.includes('</activity>'))throw Error('Missing main activity');
 return s.replace('</activity>',`<intent-filter>
  <action android:name="android.intent.action.VIEW"/>
  <category android:name="android.intent.category.DEFAULT"/>
  <category android:name="android.intent.category.BROWSABLE"/>
  <data android:scheme="\${applicationId}" android:host="auth-callback"/>
 </intent-filter></activity>`);
});
console.log('Capacitor Android project prepared');
