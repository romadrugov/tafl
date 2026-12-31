import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const source=read('native/TaflBilling.java'),prepared=read('android/app/src/main/java/com/taflclub/TaflBilling.java');
assert.doesNotMatch(prepared,/__TAFL_/);
// The account only adds Premium; the purchase known to Google Play keeps working on its own.
assert.match(source,/return localOwns\(context\)\|\|accountOwns\(context\)/);
assert.match(source,/Math.min\(until,System.currentTimeMillis\(\)\+ACCOUNT_MAX_MS\)/);
assert.match(read('www/online.js'),/billingSessionChanged\(\)/);
assert.match(read('www/account.js'),/billingSessionChanged\(\)/);

const metadata=JSON.parse(read('package.json'));
assert.match(metadata.version,/^\d+\.\d+\.\d+(?:\.\d+)?$/);
assert(Number.isInteger(metadata.androidVersionCode)&&metadata.androidVersionCode>0);
assert(read('www/index.html').includes('<meta name="tafl-version" content="'+metadata.version+'">'));
const gradle=read('android/app/build.gradle');
assert.equal(Number(gradle.match(/versionCode\s+(\d+)/)?.[1]),metadata.androidVersionCode);
assert.equal(gradle.match(/versionName\s+["']([^"']+)["']/)?.[1],metadata.version);
assert.match(read('.github/workflows/android-build.yml'),/androidVersionCode/);
assert.doesNotMatch(read('.github/workflows/android-build.yml'),/androidpublisher|setup-play-remove-ads\.py\s*$/m);
const admob=JSON.parse(read('config/admob.json')),ads=read('android/app/src/main/java/com/taflclub/TaflAds.java');
assert.equal(admob.mode,'live');
assert.doesNotMatch(ads,/__TAFL_/);
assert(ads.includes('LIVE={"'+['home_banner','undo_rewarded','hint_rewarded','games_interstitial','puzzles_interstitial'].map(k=>admob.units[k]).join('","')+'"}'));
assert.match(ads,/"com.taflclub".equals\(getActivity\(\).getPackageName\(\)\)&&\(getActivity\(\).getApplicationInfo\(\).flags&ApplicationInfo.FLAG_DEBUGGABLE\)==0/);

assert.match(prepared,/QA_TEST_BUILD=false/);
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
const callbacks=new Map(),handlers={},version={dataset:{},textContent:'Version '+metadata.version,isConnected:true,setAttribute(){},addEventListener(name,fn){handlers[name]=fn}};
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

// Follow one purchase through sign-in, another account, a dead server and a refund.
{
 const ads=read('www/ads.js'),premium=ads.slice(ads.indexOf('let billingInitialized'),ads.indexOf('function billingWord(k)'));
 const jwt=sub=>'x.'+Buffer.from(JSON.stringify({sub})).toString('base64url')+'.x';
 const store=new Map(),owners=new Map(),calls=[];let play=true,down=false,refunded=false,native=0;
 const c={window:{},atob,Date,Math,JSON,navigator:{onLine:true},onlineSession:null,accountUser:null,accountBusy:false,accountDeleting:false,accountResetting:false,billingOwned:false,
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},onlineStored:()=>null,billingRender(){},
  accountLinked:()=>!!c.accountUser&&!c.accountUser.is_anonymous,onlineAuth:async()=>c.onlineSession,
  billingBridge:()=>({setAccountPremium:async({until})=>{native=until;return {owned:play||until>0,playOwned:play}},receipt:async()=>play?{receipt:'r',signature:'s'}:{}}),
  billingAccept(state){c.billingOwned=state.owned},
  onlineFetch:async(path,body,token)=>{
   calls.push(path);if(down)throw Error('NETWORK');const user=JSON.parse(atob(token.split('.')[1])).sub,owned=()=>!refunded&&owners.get('r')===user;
   if(path.endsWith('status'))return {owned:owned()};
   if(!owners.has('r'))owners.set('r',user);return {owned:owned(),state:refunded?'voided':owners.get('r')===user?'linked':'other_account'};
  }};
 runInNewContext(premium+'\n;globalThis.api={sync:premiumSync,changed:billingSessionChanged,play:v=>{billingPlayOwned=v},link:()=>premiumLink}',c);
 const as=async(id,guest=false)=>{c.onlineSession=id?{access_token:jwt(id)}:null;c.accountUser=id?{id,is_anonymous:guest}:null;c.api.changed();await c.api.sync(true);await new Promise(r=>setImmediate(r))};
 c.api.play(true);
 await as('guest',true);assert.equal(calls.length,0,'a guest never links a purchase');assert.equal(c.billingOwned,true);
 await as('anna');assert.equal(owners.get('r'),'anna');assert(native>Date.now());
 await as('boris');assert.equal(c.api.link(),'other_account');assert.equal(native,0);assert.equal(c.billingOwned,true,'the buying device keeps Premium');
 // Another Google Play account on the phone: no purchase there, the game account still has it.
 play=false;c.api.play(false);c.billingAccept({owned:native>0}); // Google Play reports the change itself
 await as('boris');assert.equal(c.billingOwned,false);
 await as('anna');assert.equal(c.billingOwned,true);
 down=true;await as('anna');assert.equal(c.billingOwned,true,'an unreachable server never removes Premium');
 down=false;const before=calls.length;await c.api.sync();assert.equal(calls.length,before,'checks are paced');
 refunded=true;await as('anna');assert.equal(c.billingOwned,false);
 refunded=false;await as('anna');assert.equal(c.billingOwned,true);
 await as(null);assert.equal(c.billingOwned,false,'signing out ends account Premium');
 console.log('Premium follows the game account, not the Google Play account.');
}
