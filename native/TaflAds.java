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
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.LoadAdError;
@CapacitorPlugin(name="TaflAds")
public class TaflAds extends Plugin {
 private static final String TEST_BANNER="ca-app-pub-3940256099942544/9214589741";
 private AdView banner;
 private int bannerWidth=0;
 private boolean ready=false, initializing=false, requested=false, loaded=false, failed=false, foreground=true, desired=false;
 private double scale(PluginCall call) {
  Double viewport=call.getDouble("viewportWidth",0.0);
  return viewport>0 ? getBridge().getWebView().getWidth()/viewport : 0;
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
   } catch(Exception e){call.reject("Cannot measure test banner");}
  });
 }
 private void destroyBanner(){
  if(banner!=null){if(banner.getParent() instanceof ViewGroup)((ViewGroup)banner.getParent()).removeView(banner);banner.destroy();banner=null;}
  loaded=false;requested=false;failed=false;bannerWidth=0;
 }
 private void updateVisibility(){if(banner!=null)banner.setVisibility(loaded&&foreground&&desired?View.VISIBLE:View.INVISIBLE);}
 private void loadIfReady(){
  if(!ready||banner==null||requested||failed||!desired||!foreground)return;
  requested=true;banner.loadAd(new AdRequest.Builder().build());
 }
 @PluginMethod public void placeBanner(PluginCall call) {
  getActivity().runOnUiThread(()->{
   try {
    desired=Boolean.TRUE.equals(call.getBoolean("visible",false));
    if(!desired){updateVisibility();call.resolve();return;}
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
     destroyBanner();bannerWidth=w;banner=new AdView(getActivity());banner.setAdUnitId(TEST_BANNER);banner.setAdSize(adSize);
     final AdView current=banner;banner.setAdListener(new AdListener(){
      @Override public void onAdLoaded(){if(banner!=current)return;loaded=true;updateVisibility();}
      @Override public void onAdFailedToLoad(LoadAdError error){if(banner!=current)return;failed=true;loaded=false;updateVisibility();notifyListeners("bannerUnavailable",new JSObject());}
     });
     banner.setVisibility(View.INVISIBLE);root.addView(banner,new FrameLayout.LayoutParams(pxW,pxH));
    }
    FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(pxW,pxH,Gravity.TOP|Gravity.LEFT);lp.leftMargin=x;lp.topMargin=y;
    banner.setLayoutParams(lp);updateVisibility();
    if(!ready&&!initializing){initializing=true;MobileAds.initialize(getActivity(),status->getActivity().runOnUiThread(()->{ready=true;initializing=false;loadIfReady();}));}
    loadIfReady();call.resolve();
   }catch(Exception e){desired=false;updateVisibility();call.reject("Cannot display test banner");}
  });
 }
 @Override protected void handleOnPause(){foreground=false;if(banner!=null){banner.pause();updateVisibility();}}
 @Override protected void handleOnResume(){foreground=true;desired=false;if(banner!=null){banner.resume();updateVisibility();}notifyListeners("bannerResume",new JSObject());}
 @Override protected void handleOnDestroy(){destroyBanner();}
}
