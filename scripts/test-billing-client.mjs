import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const source=read('native/TaflBilling.java'),prepared=read('android/app/src/main/java/com/taflclub/TaflBilling.java'),transport=read('native/TaflBillingServer.java');
assert.equal(JSON.parse(read('config/billing.json')).serverEnabled,false);
assert.match(prepared,/SERVER_MODE=false/);
assert.match(source,/if\(binding.isEmpty\(\)\)\{remember\(p\);acknowledge\(p\);return true;\}/);
assert.match(source,/if\(SERVER_MODE&&binding.equals\(serverBinding\)\)/);
assert.match(source,/if\(epoch==serverEpoch\)/);
assert.match(source,/resetGrant\(\);serverReady=false;serverBinding="";serverTokens.clear\(\)/);
assert.match(source,/flow.setObfuscatedAccountId\(serverBinding\)/);
assert.match(source,/boolean grantOwned=Boolean.TRUE.equals\(confirmedOwned\)/);
assert.match(transport,/setInstanceFollowRedirects\(false\)/);
assert.match(transport,/tafl-billing"/);
assert.match(read('www/online.js'),/billingSessionChanged\(\)/);
assert.match(read('www/account.js'),/billingSessionChanged\(\)/);
console.log('Staged Android billing wiring checks passed; device behavior still requires QA.');

assert.match(source,/serverAuthRequired=expired&&access.equals\(serverAccess\)/);
assert.match(source,/cancelServerRetry\(\);serverEpoch\+\+/);
assert.match(source,/handleOnPause\(\)\{serverForeground=false;cancelServerRetry\(\);\}/);
assert.match(source,/serverTokens.removeAll\(completed\)/);
assert.match(read('www/ads.js'),/window.addEventListener\('online',\(\)=>billingRecover\(\)\)/);
assert.match(read('www/ads.js'),/if\(!current\?\.access_token\|\|!current.refresh_token\)return/);
assert.match(transport,/throw new HttpError\(status\)/);

assert.match(source,/TaflOfflineGrant.expiry\(confirmedGrant/);
assert.match(source,/SystemClock.elapsedRealtime\(\)<serverOwnedElapsedUntil/);
assert.match(source,/if\(!initial\)grantPrefs\(\).edit\(\).clear\(\).apply\(\)/);
assert.equal(JSON.parse(read('config/billing.json')).offlinePublicKey,'');

const metadata=JSON.parse(read('package.json'));
assert.equal(metadata.version,'0.21.14');
assert.match(read('www/index.html'),/<meta name="tafl-version" content="0\.21\.12">/);
assert.match(read('scripts/prepare-android.mjs'),/versionCode 152/);
assert.match(read('.github/workflows/android.yml'),/versionCode='152' versionName='0\.21\.12'/);
assert.match(read('.github/workflows/android.yml'),/if: needs.build.outputs.version == '0\.21\.7'/);
assert.equal(JSON.parse(read('config/admob.json')).mode,'test');
assert.match(source,/if\(!SERVER_MODE\)return/);
assert.match(source,/return localOwns\(context\)\|\|\(SERVER_MODE&&serverOwned/);

assert.match(prepared,/QA_TEST_BUILD=true/);
assert.match(source,/private static boolean qaAllowed\(Context context\)\{return QA_TEST_BUILD;\}/);
assert.doesNotMatch(source,/getInstallerPackageName|com\.android\.vending/);
assert.match(source,/if\(!qaAllowed\(getActivity\(\)\)\|\|busy\)/);
assert.match(source,/return realOwns\(context\)\|\|qaOwned\(context\)/);
assert.match(source,/getSharedPreferences\(QA_PREFS,Context.MODE_PRIVATE\)/);
assert.match(read('scripts/prepare-android.mjs'),/admob.mode==='test'&&billing.qaPremiumEnabled===true/);
assert.match(read('www/guide.js'),/billingBindTestPremium\(version\)/);
// Exercise gesture timing and cancellation without a device, Play, or real purchases.
const {runInNewContext}=await import('node:vm');
const script=read('www/ads.js'),gesture=script.slice(script.indexOf('function billingBindTestPremium(version)'));
let allowed=true,enabled=false,toggles=0,seq=0;
const callbacks=new Map(),handlers={},version={dataset:{},textContent:'Version 0.21.14',isConnected:true,setAttribute(){},addEventListener(name,fn){handlers[name]=fn}};
const bridge={async toggleTestPremium(){toggles++;enabled=!enabled;return {qaEnabled:enabled,realOwned:false}}};
const context={version,lang:'en',billingTestAllowed:true,billingBridge:()=>bridge,billingAccept:()=>{},setTimeout(fn,ms){const id=++seq;callbacks.set(id,{fn,ms});return id},clearTimeout(id){callbacks.delete(id)}};
runInNewContext(gesture+'\nbillingBindTestPremium(version);',context);
const press=()=>handlers.pointerdown({button:0,isPrimary:true,pointerId:1,clientX:0,clientY:0});
const hold=async()=>{const entry=[...callbacks].find(([,v])=>v.ms===800);assert(entry);callbacks.delete(entry[0]);await entry[1].fn()};
press();handlers.pointerup();assert.equal(callbacks.size,0);assert.equal(toggles,0);
press();handlers.pointermove({pointerId:1,clientX:30,clientY:0});assert.equal(callbacks.size,0);
press();handlers.pointercancel();assert.equal(callbacks.size,0);
press();await hold();assert.equal(toggles,1);assert.equal(version.textContent,'Test premium enabled');handlers.pointerup();
press();await hold();assert.equal(toggles,2);assert.equal(version.textContent,'Test premium disabled');
context.billingTestAllowed=false;press();assert.equal([...callbacks.values()].filter(v=>v.ms===800).length,0);
console.log('QA premium gesture timing, cancellation and native build flag verified.');

assert.ok(read('android/app/src/main/res/values/styles.xml').includes('name="windowSplashScreenAnimatedIcon">@drawable/tafl_launch_crown</item>'));
assert.ok(read('android/app/src/main/res/values/styles.xml').includes('name="windowSplashScreenBackground">#1f1d19</item>'));
