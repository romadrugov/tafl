// H5 Games Ads adapter. No Google script, ad requests or tracking by default.
// A reviewed deployment must supply an approved provider and certified consent integration.
// Never reward an unavailable/dismissed ad; the shared UI handles its normal fallback.
(()=>{
 'use strict';
 let provider=null,busy=false;
 const listeners=new Map();
 function configure(p){
  if(provider||!p||p.approved!==true||typeof p.adBreak!=='function'||typeof p.consent!=='function'||typeof p.privacy!=='function')return false;
  provider=p;return true;
 }
 async function consent(){try{const s=await provider?.consent();return {canRequestAds:s?.canRequestAds===true,privacyRequired:s?.privacyRequired===true}}catch{return {canRequestAds:false,privacyRequired:false}}}
 async function request(type,name,reward){
  if(busy||!provider||document.hidden||navigator.onLine===false)return {status:'unavailable'};
  busy=true;
  try{
   if(!(await consent()).canRequestAds)return {status:'unavailable'};
   return await new Promise(resolve=>{
    let earned=false,dismissed=false,finished=false;
    const finish=status=>{if(finished)return;finished=true;clearTimeout(timer);resolve({status})};
    const timer=setTimeout(()=>finish('unavailable'),120000);
    const placement={type,name,beforeAd:()=>{},afterAd:()=>{},adBreakDone:info=>{
     finish(reward?(earned?'earned':dismissed?'dismissed':'unavailable'):(info?.breakStatus==='viewed'?'shown':'unavailable'));
    }};
    if(reward)Object.assign(placement,{beforeReward:showAd=>{if(!finished)showAd()},adViewed:()=>{if(!finished)earned=true},adDismissed:()=>{dismissed=true}});
    try{provider.adBreak(placement)}catch{finish('unavailable')}
   });
  }finally{busy=false}
 }
 const adapter={
  startConsent:consent,showPrivacyOptions:async()=>{try{await provider.privacy();return await consent()}catch{return {status:'error',...(await consent())}}},
  addListener:async(name,fn)=>{if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn);return {remove:()=>listeners.get(name)?.delete(fn)}},
  // Reserve no banner space until a reviewed display-ad implementation is enabled.
  measureBanner:async()=>({height:0}),placeBanner:async()=>{},entitlementChanged:async()=>{},
  prepareRewarded:async()=>{},prepareInterstitial:async()=>{},
  showRewardedUndo:()=>request('reward','undo',true),
  showRewardedHint:()=>request('reward','puzzle_hint',true),
  showInterstitial:({placement})=>request('next',placement==='puzzles'?'puzzle_next':'game_next',false)
 };
 window.TAFL_WEB_ADS=Object.freeze({configure,bridge:()=>provider?adapter:null,refreshConsent:async()=>{const s=await consent();for(const fn of listeners.get('consentState')||[])fn(s)}});
})();
