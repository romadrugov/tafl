import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8'),calls=[];
const window={Capacitor:{isNativePlatform:()=>true,Plugins:{TaflTelemetry:{event:x=>calls.push(JSON.parse(JSON.stringify(x)))}}},addEventListener(){}};
const context=vm.createContext({window});vm.runInContext(read('www/telemetry.js'),context);
vm.runInContext("telemetryGame('game_end',{mode:'private-user-name',size:7,opponent:'ai',rated:true,level:2,win:2,human:2});",context);
assert.deepEqual(calls[0],{name:'game_end',params:{family:'custom',board_size:7,game_mode:'ai',rated:1,difficulty:2,outcome:'win'}});
vm.runInContext("const s={procedural:true,p:{id:'secret-id',mode:'brandubh'},e:{n:7},ratedEligible:true};telemetryPuzzle(s);telemetryPuzzle(s);telemetryPuzzle(s,'solved');telemetryPuzzle(s,'failed');",context);
assert.equal(calls.length,3);assert.ok(!JSON.stringify(calls).includes('secret-id'));
vm.runInContext("telemetryOnlineEnd({id:'private-room',variant:'tablut',winner:1},{n:9},2);telemetryOnlineEnd({id:'private-room',variant:'tablut',winner:1},{n:9},2);",context);
assert.equal(calls.length,4);assert.equal(calls[3].params.outcome,'loss');assert.ok(!JSON.stringify(calls).includes('private-room'));
assert.equal(JSON.parse(read('config/telemetry.json')).collectionEnabled,true);
assert.match(read('android/app/src/main/java/com/taflclub/TaflTelemetry.java'),/COLLECTION_ENABLED=true/);
const manifest=read('android/app/src/main/AndroidManifest.xml');
for(const [name,value] of [['firebase_analytics_collection_deactivated','false'],['firebase_analytics_collection_enabled','false'],['google_analytics_default_allow_analytics_storage','false'],['google_analytics_default_allow_ad_storage','false'],['google_analytics_default_allow_ad_user_data','false'],['firebase_crashlytics_collection_enabled','false'],['google_analytics_adid_collection_enabled','false']])assert.ok(manifest.includes('android:name="'+name+'" android:value="'+value+'"'));
assert.match(read('android/app/build.gradle'),/firebase-crashlytics/);
console.log('Telemetry event minimization, dedupe and disabled collection gates verified');

assert.equal(JSON.parse(read('config/telemetry.json')).testCollectionEnabled,true);
const native=read('android/app/src/main/java/com/taflclub/TaflTelemetry.java');
assert.match(native,/TEST_COLLECTION_ENABLED=true/);
assert.match(native,/getBoolean\("analytics",false\)/);
assert.match(native,/getBoolean\("crashes",false\)/);
assert.match(native,/com\.taflclub\.test/);
assert.match(native,/setCrashlyticsCollectionEnabled\(false\)/);
assert.match(native,/AD_PERSONALIZATION,FirebaseAnalytics.ConsentStatus.DENIED/);
assert.doesNotMatch(read('android/app/src/debug/AndroidManifest.xml'),/firebase_analytics_collection_enabled" android:value="true"/);
assert.match(native,/boolean test=TEST_COLLECTION_ENABLED&&"com.taflclub.test".equals/);
assert.match(read('www/telemetry.js'),/telemetryTest'\)\.hidden=!telemetryState.test/);
assert.match(read('www/guide.js'),/telemetryPrivacyPolicy/);

assert.match(native,/applyPreferences\(newCrashConsent\)/);assert.match(native,/if\(crashEnabled\(\)&&!discardCached\)c.sendUnsentReports\(\);else c.deleteUnsentReports\(\)/);const html=read('www/index.html');assert.ok(html.indexOf('id="telemetrySettings"')>html.indexOf('id="privacySettings"'));assert.doesNotMatch(html,/telemetryConsentModal/);assert.doesNotMatch(read('www/telemetry.js'),/telemetryMaybe|telemetryDecide/);assert.match(read('www/review.js'),/settingsModal/);

vm.runInContext("telemetryOnlineStart({id:'waiting-room',status:'waiting',family:'brandubh',board_size:7},null,1);telemetryOnlineStart({id:'finished-room',status:'paired',winner:2,family:'brandubh'}, {n:7},1);telemetryOnlineStart({id:'active-room',status:'paired',family:'copenhagen',board_size:11},null,2);telemetryOnlineStart({id:'active-room',status:'paired',family:'copenhagen',board_size:11},null,2);telemetryOnlineEnd({id:'active-room',winner:2,family:'copenhagen',board_size:11},null,2);",context);
assert.equal(calls.length,6);assert.deepEqual(calls[4],{name:'game_start',params:{family:'copenhagen',board_size:11,game_mode:'online',rated:0}});assert.deepEqual(calls[5],{name:'game_end',params:{family:'copenhagen',board_size:11,game_mode:'online',rated:0,outcome:'win'}});assert.doesNotMatch(JSON.stringify(calls),/active-room|waiting-room|finished-room/);
assert.match(read('www/online.js'),/telemetryOnlineStart\(r,eng,onlineSide\(\)\)/);
