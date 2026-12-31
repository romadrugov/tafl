package com.taflclub;
import android.view.View;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentDebugSettings;
import android.content.pm.ApplicationInfo;
import android.content.Intent;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;
@CapacitorPlugin(name="TaflAds")
public class TaflAds extends Plugin {
 // Real units only in the store package. The debug package always gets Google's test units.
 private static final String[] LIVE={"__TAFL_BANNER__","__TAFL_REWARDED_UNDO__","__TAFL_REWARDED_HINT__","__TAFL_INTERSTITIAL_GAMES__","__TAFL_INTERSTITIAL_PUZZLES__"};
 private static final String TEST_BANNER="ca-app-pub-3940256099942544/9214589741";
 private static final String TEST_REWARDED="ca-app-pub-3940256099942544/5224354917";
 private static final int BANNER=0,REWARDED=1,INTERSTITIAL=3;
 private static final long BANNER_RETRY=60000L;
 private final RewardedAd[] rewardedAds=new RewardedAd[2];
 private static final String TEST_INTERSTITIAL="ca-app-pub-3940256099942544/1033173712";
 private final InterstitialAd[] interstitialAds=new InterstitialAd[2];
 private final boolean[] interstitialLoading=new boolean[2];
 private final long[] interstitialLoadedAt=new long[2], interstitialRetryAt=new long[2];
 private final boolean[] rewardedLoading=new boolean[2];
 private boolean fullScreen=false, destroyed=false;
 private final long[] rewardedLoadedAt=new long[2], rewardedRetryAt=new long[2];
 private ConsentInformation consentInformation;
 private boolean consentStarted=false,consentSettled=false,privacyFormOpen=false;
 private int consentEpoch=0;
 private AdView banner;
 private int bannerWidth=0;
 private long bannerRetryAt=0;
 private boolean ready=false, initializing=false, requested=false, loaded=false, failed=false, foreground=true, desired=false;
 private double scale(PluginCall call) {
  Double viewport=call.getDouble("viewportWidth",0.0);
  return viewport>0 ? getBridge().getWebView().getWidth()/viewport : 0;
 }
 private String unit(int index){
  boolean store="com.taflclub".equals(getActivity().getPackageName())&&(getActivity().getApplicationInfo().flags&ApplicationInfo.FLAG_DEBUGGABLE)==0;
  return store?LIVE[index]:index==BANNER?TEST_BANNER:index<INTERSTITIAL?TEST_REWARDED:TEST_INTERSTITIAL;
 }
 private AdSize size(int width) { return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(getActivity(),width); }
 private int widthDp(PluginCall call,double scale) {
  return (int)Math.floor(call.getDouble("width",0.0)*scale/getActivity().getResources().getDisplayMetrics().density);
 }
 @PluginMethod public void measureBanner(PluginCall call) {
  getActivity().runOnUiThread(()->{
   try {
    double scale=scale(call); int w=widthDp(call,scale);
    JSObject result=new JSObject(); result.put("height",scale>0&&w>=200?Math.ceil(size(w).getHeightInPixels(getActivity())/scale):0);
    call.resolve(result);
   } catch(Exception e){call.reject("Cannot measure banner");}
  });
 }
 private void destroyBanner(){
  if(banner!=null){if(banner.getParent() instanceof ViewGroup)((ViewGroup)banner.getParent()).removeView(banner);banner.destroy();banner=null;}
  loaded=false;requested=false;failed=false;bannerWidth=0;
 }
 private void updateVisibility(){if(banner!=null)banner.setVisibility(loaded&&foreground&&desired&&!fullScreen&&canRequestAds()?View.VISIBLE:View.INVISIBLE);}
 private void loadIfReady(){
  if(!canRequestAds()||!ready||banner==null||requested||failed||!desired||!foreground)return;
  requested=true;banner.loadAd(new AdRequest.Builder().build());
 }
 @PluginMethod public void placeBanner(PluginCall call) {
  getActivity().runOnUiThread(()->{
   try {
    desired=Boolean.TRUE.equals(call.getBoolean("visible",false));
    if(!desired||!canRequestAds()){updateVisibility();call.resolve();return;}
    double scale=scale(call);int w=widthDp(call,scale);
    if(scale<=0||w<200){desired=false;updateVisibility();call.resolve();return;}
    FrameLayout root=getActivity().findViewById(android.R.id.content);
    if(root==null){call.reject("No banner container");return;}
    int[] web=new int[2],parent=new int[2];getBridge().getWebView().getLocationOnScreen(web);root.getLocationOnScreen(parent);
    int x=web[0]-parent[0]+(int)Math.round(call.getDouble("x",0.0)*scale),y=web[1]-parent[1]+(int)Math.round(call.getDouble("y",0.0)*scale);
    AdSize adSize=size(w);int pxW=adSize.getWidthInPixels(getActivity()),pxH=adSize.getHeightInPixels(getActivity());
    int available=(int)Math.floor(call.getDouble("height",0.0)*scale);
    if(pxH<=0||pxH>available+1||x<0||y<0||x+pxW>root.getWidth()+1||y+pxH>root.getHeight()+1){desired=false;updateVisibility();call.resolve();return;}
    if(banner==null||bannerWidth!=w){
     destroyBanner();bannerWidth=w;banner=new AdView(getActivity());banner.setAdUnitId(unit(BANNER));banner.setAdSize(adSize);
     final AdView current=banner;banner.setAdListener(new AdListener(){
      @Override public void onAdLoaded(){if(banner!=current)return;loaded=true;updateVisibility();}
      @Override public void onAdFailedToLoad(LoadAdError error){if(banner!=current)return;failed=true;loaded=false;bannerRetryAt=android.os.SystemClock.elapsedRealtime()+BANNER_RETRY;updateVisibility();notifyListeners("bannerUnavailable",new JSObject());}
     });
     banner.setVisibility(View.INVISIBLE);root.addView(banner,new FrameLayout.LayoutParams(pxW,pxH));
    }
    FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(pxW,pxH,Gravity.TOP|Gravity.LEFT);lp.leftMargin=x;lp.topMargin=y;
    banner.setLayoutParams(lp);updateVisibility();
    // No ad to show is ordinary: ask again after a pause.
    if(failed&&android.os.SystemClock.elapsedRealtime()>=bannerRetryAt){failed=false;requested=false;}
    ensureInitialized();
    loadIfReady();call.resolve();
   }catch(Exception e){desired=false;updateVisibility();call.reject("Cannot display banner");}
  });
 }
 private boolean canRequestAds(){return !TaflBilling.owns(getActivity())&&!destroyed&&consentSettled&&!privacyFormOpen&&consentInformation!=null&&consentInformation.canRequestAds();}
 private boolean privacyRequired(){return consentInformation!=null&&consentInformation.getPrivacyOptionsRequirementStatus()==ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;}
 private JSObject consentState(String status){JSObject data=new JSObject();data.put("status",status);data.put("canRequestAds",canRequestAds());data.put("privacyRequired",privacyRequired());return data;}
 private void publishConsent(){notifyListeners("consentState",consentState("ok"));updateVisibility();}
 private void invalidateAds(){
  consentEpoch++;destroyBanner();
  for(int slot=0;slot<2;slot++){rewardedAds[slot]=null;interstitialAds[slot]=null;rewardedLoading[slot]=false;interstitialLoading[slot]=false;rewardedRetryAt[slot]=0;interstitialRetryAt[slot]=0;}
 }
 // Test geography is available only on the separate debuggable .test package.
 // Release builds never honor these launch arguments.
 private ConsentRequestParameters consentParameters(){
  ConsentRequestParameters.Builder builder=new ConsentRequestParameters.Builder();
  if(!"com.taflclub.test".equals(getActivity().getPackageName())||(getActivity().getApplicationInfo().flags&ApplicationInfo.FLAG_DEBUGGABLE)==0)return builder.build();
  Intent intent=getActivity().getIntent();if(intent==null)return builder.build();
  String region=intent.getStringExtra("tafl_ump_test_region"),device=intent.getStringExtra("tafl_ump_test_device");
  int geography;
  if("eea".equals(region))geography=ConsentDebugSettings.DebugGeography.DEBUG_GEOGRAPHY_EEA;
  else if("us".equals(region))geography=ConsentDebugSettings.DebugGeography.DEBUG_GEOGRAPHY_REGULATED_US_STATE;
  else if("other".equals(region))geography=ConsentDebugSettings.DebugGeography.DEBUG_GEOGRAPHY_OTHER;
  else return builder.build();
  ConsentDebugSettings.Builder debug=new ConsentDebugSettings.Builder(getActivity()).setDebugGeography(geography);
  if(device!=null&&device.matches("(?i)[a-f0-9]{32}"))debug.addTestDeviceHashedId(device.toUpperCase(java.util.Locale.ROOT));
  if(intent.getBooleanExtra("tafl_ump_reset",false))consentInformation.reset();
  return builder.setConsentDebugSettings(debug.build()).build();
 }
 private void completeConsent(PluginCall call,String status){
  if(destroyed)return;consentSettled=true;privacyFormOpen=false;publishConsent();
  if(canRequestAds()){ensureInitialized();loadRewarded(0);loadRewarded(1);loadInterstitial(0);loadInterstitial(1);}
  call.resolve(consentState(status));
 }
 @PluginMethod public void startConsent(PluginCall call){
  getActivity().runOnUiThread(()->{
   if(consentStarted){call.resolve(consentState(consentSettled?"ok":"pending"));return;}
   consentStarted=true;
   try{
    consentInformation=UserMessagingPlatform.getConsentInformation(getActivity());
    consentInformation.requestConsentInfoUpdate(getActivity(),consentParameters(),
     ()->{if(destroyed)return;privacyFormOpen=true;try{UserMessagingPlatform.loadAndShowConsentFormIfRequired(getActivity(),error->completeConsent(call,error==null?"ok":"error"));}catch(Exception e){completeConsent(call,"error");}},
     error->completeConsent(call,"error"));
   }catch(Exception e){completeConsent(call,"error");}
  });
 }
 @PluginMethod public void showPrivacyOptions(PluginCall call){
  getActivity().runOnUiThread(()->{
   if(destroyed||!foreground||fullScreen||privacyFormOpen||!privacyRequired()){call.resolve(consentState("error"));return;}
   privacyFormOpen=true;invalidateAds();publishConsent();
   try{UserMessagingPlatform.showPrivacyOptionsForm(getActivity(),error->completeConsent(call,error==null?"ok":"error"));}
   catch(Exception e){completeConsent(call,"error");}
  });
 }
 private void ensureInitialized(){
  if(destroyed||!canRequestAds()||ready||initializing)return;
  initializing=true;
  // The game is rated for everyone, so its ads must be too.
  MobileAds.setRequestConfiguration(new RequestConfiguration.Builder().setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G).build());
  MobileAds.initialize(getActivity(),status->getActivity().runOnUiThread(()->{
   if(destroyed)return;
   ready=true;initializing=false;loadIfReady();loadRewarded(0);loadRewarded(1);loadInterstitial(0);loadInterstitial(1);
  }));
 }
 private void loadRewarded(int slot){
  if(destroyed||!canRequestAds()||!ready||rewardedLoading[slot]||fullScreen||!foreground)return;
  long now=android.os.SystemClock.elapsedRealtime();
  if(rewardedAds[slot]!=null&&now-rewardedLoadedAt[slot]<50*60*1000L)return;
  rewardedAds[slot]=null;if(now<rewardedRetryAt[slot])return;rewardedLoading[slot]=true;final int epoch=consentEpoch;
  try{
   RewardedAd.load(getActivity(),unit(REWARDED+slot),new AdRequest.Builder().build(),new RewardedAdLoadCallback(){
    @Override public void onAdLoaded(RewardedAd ad){if(epoch!=consentEpoch)return;rewardedLoading[slot]=false;if(destroyed)return;rewardedAds[slot]=ad;rewardedLoadedAt[slot]=android.os.SystemClock.elapsedRealtime();}
    @Override public void onAdFailedToLoad(LoadAdError error){if(epoch!=consentEpoch)return;rewardedLoading[slot]=false;rewardedAds[slot]=null;rewardedRetryAt[slot]=android.os.SystemClock.elapsedRealtime()+30000L;}
   });
  }catch(Exception e){rewardedLoading[slot]=false;rewardedRetryAt[slot]=now+30000L;}
 }
 private void rewardResult(PluginCall call,String status){JSObject data=new JSObject();data.put("status",status);call.resolve(data);}
 @PluginMethod public void prepareRewarded(PluginCall call){
  getActivity().runOnUiThread(()->{try{ensureInitialized();loadRewarded(0);loadRewarded(1);call.resolve();}catch(Exception e){call.reject("Rewarded unavailable");}});
 }
 @PluginMethod public void showRewardedUndo(PluginCall call){showRewarded(call,0);}
 @PluginMethod public void showRewardedHint(PluginCall call){showRewarded(call,1);}
 private void showRewarded(PluginCall call,int slot){
  getActivity().runOnUiThread(()->{
   if(fullScreen){rewardResult(call,"busy");return;}
   try{
    if(destroyed||!canRequestAds()||!foreground||rewardedAds[slot]==null||android.os.SystemClock.elapsedRealtime()-rewardedLoadedAt[slot]>=50*60*1000L){ensureInitialized();loadRewarded(slot);rewardResult(call,"unavailable");return;}
    RewardedAd ad=rewardedAds[slot];rewardedAds[slot]=null;fullScreen=true;updateVisibility();
    final boolean[] earned={false},settled={false};
    java.util.function.Consumer<String> finish=status->{
     if(settled[0])return;settled[0]=true;fullScreen=false;updateVisibility();rewardResult(call,status);loadRewarded(slot);
    };
    ad.setFullScreenContentCallback(new FullScreenContentCallback(){
     @Override public void onAdDismissedFullScreenContent(){finish.accept(earned[0]?"earned":"cancelled");}
     @Override public void onAdFailedToShowFullScreenContent(AdError error){finish.accept("unavailable");}
    });
    try{ad.setImmersiveMode(false);ad.show(getActivity(),reward->{earned[0]=true;});}catch(Exception e){finish.accept("unavailable");}
   }catch(Exception e){fullScreen=false;updateVisibility();rewardResult(call,"unavailable");}
  });
 }
 private void loadInterstitial(int slot){
  if(destroyed||!canRequestAds()||!ready||interstitialLoading[slot]||fullScreen||!foreground)return;
  long now=android.os.SystemClock.elapsedRealtime();
  if(interstitialAds[slot]!=null&&now-interstitialLoadedAt[slot]<50*60*1000L)return;
  interstitialAds[slot]=null;if(now<interstitialRetryAt[slot])return;interstitialLoading[slot]=true;final int epoch=consentEpoch;
  try{InterstitialAd.load(getActivity(),unit(INTERSTITIAL+slot),new AdRequest.Builder().build(),new InterstitialAdLoadCallback(){
   @Override public void onAdLoaded(InterstitialAd ad){if(epoch!=consentEpoch)return;interstitialLoading[slot]=false;if(destroyed)return;interstitialAds[slot]=ad;interstitialLoadedAt[slot]=android.os.SystemClock.elapsedRealtime();}
   @Override public void onAdFailedToLoad(LoadAdError error){if(epoch!=consentEpoch)return;interstitialLoading[slot]=false;interstitialAds[slot]=null;interstitialRetryAt[slot]=android.os.SystemClock.elapsedRealtime()+30000L;}
  });}catch(Exception e){interstitialLoading[slot]=false;interstitialRetryAt[slot]=now+30000L;}
 }
 @PluginMethod public void prepareInterstitial(PluginCall call){
  getActivity().runOnUiThread(()->{try{ensureInitialized();loadInterstitial(0);loadInterstitial(1);call.resolve();}catch(Exception e){call.reject("Interstitial unavailable");}});
 }
 @PluginMethod public void showInterstitial(PluginCall call){
  getActivity().runOnUiThread(()->{
   int slot="puzzles".equals(call.getString("placement"))?1:0;
   if(fullScreen){rewardResult(call,"busy");return;}
   try{
    if(destroyed||!canRequestAds()||!foreground||interstitialAds[slot]==null||android.os.SystemClock.elapsedRealtime()-interstitialLoadedAt[slot]>=50*60*1000L){ensureInitialized();loadInterstitial(slot);rewardResult(call,"unavailable");return;}
    InterstitialAd ad=interstitialAds[slot];interstitialAds[slot]=null;fullScreen=true;updateVisibility();
    final boolean[] settled={false};
    java.util.function.Consumer<String> finish=status->{
     if(settled[0])return;settled[0]=true;fullScreen=false;updateVisibility();rewardResult(call,status);loadInterstitial(slot);
    };
    ad.setFullScreenContentCallback(new FullScreenContentCallback(){
     @Override public void onAdDismissedFullScreenContent(){finish.accept("shown");}
     @Override public void onAdFailedToShowFullScreenContent(AdError error){finish.accept("unavailable");}
    });
    try{ad.setImmersiveMode(false);ad.show(getActivity());}catch(Exception e){finish.accept("unavailable");}
   }catch(Exception e){fullScreen=false;updateVisibility();rewardResult(call,"unavailable");}
  });
 }
 @PluginMethod public void entitlementChanged(PluginCall call){getActivity().runOnUiThread(()->{if(TaflBilling.owns(getActivity()))invalidateAds();else if(canRequestAds()){ensureInitialized();loadRewarded(0);loadRewarded(1);loadInterstitial(0);loadInterstitial(1);}updateVisibility();call.resolve();});}
 @Override protected void handleOnPause(){foreground=false;if(banner!=null){banner.pause();updateVisibility();}}
 @Override protected void handleOnResume(){foreground=true;desired=false;if(banner!=null){banner.resume();updateVisibility();}notifyListeners("bannerResume",new JSObject());loadRewarded(0);loadRewarded(1);loadInterstitial(0);loadInterstitial(1);}
 @Override protected void handleOnDestroy(){destroyed=true;rewardedAds[0]=null;rewardedAds[1]=null;interstitialAds[0]=null;interstitialAds[1]=null;destroyBanner();}
}
