package com.taflclub;
import android.content.Context;
import android.content.SharedPreferences;
import android.util.Base64;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.android.billingclient.api.*;
import java.util.*;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import org.json.JSONObject;
@CapacitorPlugin(name="TaflBilling")
public class TaflBilling extends Plugin {
 private static final String PRODUCT="remove_ads";
 private static final String PUBLIC_KEY="__TAFL_PLAY_PUBLIC_KEY__";
 // Disabled in committed configuration until server and device QA pass.
 private static final boolean SERVER_MODE=__TAFL_SERVER_BILLING_ENABLED__;
 private static final boolean QA_TEST_BUILD=__TAFL_QA_PREMIUM_ENABLED__;
 private static final String QA_PREFS="tafl_premium_qa";
 private static final String OFFLINE_PUBLIC_KEY="__TAFL_OFFLINE_PUBLIC_KEY__";
 private static final String GRANT_PREFS="tafl_billing_offline_v1";
 private static volatile boolean serverOwned=false;
 private static volatile long serverOwnedWallUntil=0,serverOwnedElapsedUntil=0;
 private String serverSessionId="";
 private final Runnable expireGrant=()->publish();
 private void resetGrant(){
  serverOwned=false;serverOwnedWallUntil=0;serverOwnedElapsedUntil=0;retryHandler.removeCallbacks(expireGrant);
 }
 private SharedPreferences grantPrefs(){return getActivity().getSharedPreferences(GRANT_PREFS,Context.MODE_PRIVATE);}
 private void applyGrant(String grant,boolean onlineOwned){
  resetGrant();
  long now=System.currentTimeMillis()/1000L;
  long expiry=TaflOfflineGrant.expiry(grant,OFFLINE_PUBLIC_KEY,serverSubject,serverSessionId,now);
  if(onlineOwned||expiry>now){
   // Unsigned online/test grants are memory-only and short-lived.
   long end=expiry>now?expiry:now+900;
   serverOwnedWallUntil=end*1000L;serverOwnedElapsedUntil=android.os.SystemClock.elapsedRealtime()+(end-now)*1000L;
   serverOwned=true;
   retryHandler.postDelayed(expireGrant,(end-now)*1000L+100L);
  }
 }
 private void restoreOffline(){
  SharedPreferences p=grantPrefs();String grant=p.getString("grant","");
  long now=System.currentTimeMillis()/1000L;
  long lastWall=p.getLong("last_wall",0);
  if(now+60<lastWall){p.edit().clear().apply();return;}
  applyGrant(grant,false);
  if(!serverOwned)p.edit().clear().apply();
 }

 private final java.util.concurrent.ExecutorService serverExecutor=java.util.concurrent.Executors.newSingleThreadExecutor();
 private String serverAccess="",serverSubject="",serverBinding="";
 private int serverEpoch=0;
 private boolean serverChecking=false;
 private boolean serverRetry=false;
 private boolean serverReady=false;
 private boolean serverAuthRequired=false,serverForeground=true;
 private int serverFailures=0;
 private final android.os.Handler retryHandler=new android.os.Handler(android.os.Looper.getMainLooper());
 private final Runnable retryServer=()->syncServer();
 private void cancelServerRetry(){retryHandler.removeCallbacks(retryServer);}
 private void scheduleServerRetry(){
  cancelServerRetry();
  if(!SERVER_MODE||destroyed||!serverForeground||serverAccess.isEmpty()||serverAuthRequired)return;
  int delay=Math.min(300000,5000*(1<<Math.min(serverFailures,6)));
  retryHandler.postDelayed(retryServer,delay);
 }
 private final LinkedHashSet<String> serverTokens=new LinkedHashSet<>();
 private static final String PREFS="tafl_play_purchase_v1";
 private BillingClient client;
 private ProductDetails details;
 private ProductDetails.OneTimePurchaseOfferDetails offer;
 private boolean connecting=false,refreshing=false,busy=false,destroyed=false;
 private String status="unavailable";
 private final ArrayList<PluginCall> waiting=new ArrayList<>();
 private static boolean configured(){return !PUBLIC_KEY.isEmpty();}
 private static SharedPreferences prefs(Context context){return context.getSharedPreferences(PREFS,Context.MODE_PRIVATE);}
 private static boolean verified(Context context,Purchase purchase){
  try{
   if(!configured()||purchase.getPurchaseState()!=Purchase.PurchaseState.PURCHASED||!purchase.getProducts().contains(PRODUCT))return false;
   if(!context.getPackageName().equals(new JSONObject(purchase.getOriginalJson()).optString("packageName")))return false;
   PublicKey key=KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(PUBLIC_KEY,Base64.DEFAULT)));
   Signature verifier=Signature.getInstance("SHA1withRSA");verifier.initVerify(key);verifier.update(purchase.getOriginalJson().getBytes(java.nio.charset.StandardCharsets.UTF_8));
   return verifier.verify(Base64.decode(purchase.getSignature(),Base64.DEFAULT));
  }catch(Exception e){return false;}
 }
 private static String bindingOf(Purchase p){
  AccountIdentifiers a=p.getAccountIdentifiers();return a==null||a.getObfuscatedAccountId()==null?"":a.getObfuscatedAccountId();
 }
 private static boolean localOwns(Context context){
  try{SharedPreferences p=prefs(context);Purchase receipt=new Purchase(p.getString("receipt",""),p.getString("signature",""));return verified(context,receipt)&&bindingOf(receipt).isEmpty();}catch(Exception e){return false;}
 }
 private static boolean realOwns(Context context){return localOwns(context)||(SERVER_MODE&&serverOwned&&System.currentTimeMillis()<serverOwnedWallUntil&&android.os.SystemClock.elapsedRealtime()<serverOwnedElapsedUntil);}
 // The QA override is device-local, never a receipt or server grant. Play installations cannot enable it.
 @SuppressWarnings("deprecation")
 private static boolean qaAllowed(Context context){
  if(!QA_TEST_BUILD)return false;
  try{
   if((context.getApplicationInfo().flags&android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE)!=0)return true;
   String installer=context.getPackageManager().getInstallerPackageName(context.getPackageName());
   return !"com.android.vending".equals(installer);
  }catch(Exception e){return false;}
 }
 private static SharedPreferences qaPrefs(Context context){return context.getSharedPreferences(QA_PREFS,Context.MODE_PRIVATE);}
 private static boolean qaOwned(Context context){return qaAllowed(context)&&qaPrefs(context).getBoolean("enabled",false);}
 public static boolean owns(Context context){return realOwns(context)||qaOwned(context);}
 @PluginMethod public void toggleTestPremium(PluginCall call){getActivity().runOnUiThread(()->{
  if(!qaAllowed(getActivity())||busy){call.reject("Test premium unavailable");return;}
  qaPrefs(getActivity()).edit().putBoolean("enabled",!qaOwned(getActivity())).apply();
  publish();call.resolve(state());
 });}
 private boolean acceptPurchase(Purchase p){
  if(!verified(getActivity(),p))return false;
  String binding=bindingOf(p);
  if(binding.isEmpty()){remember(p);acknowledge(p);return true;}
  // Bound purchases are never granted or acknowledged locally, even during rollback.
  if(SERVER_MODE&&binding.equals(serverBinding)){serverTokens.add(p.getPurchaseToken());syncServer();}
  return false;
 }
 private String claimOf(String access,String claim){
  try{String[] parts=access.split("\\.");if(parts.length!=3)return "";String s=new JSONObject(new String(Base64.decode(parts[1],Base64.URL_SAFE|Base64.NO_WRAP|Base64.NO_PADDING),java.nio.charset.StandardCharsets.UTF_8)).optString(claim);return s.matches(TaflOfflineGrant.UUID)?s:"";}catch(Exception e){return "";}
 }
 private void updateServerSession(String access){
  if(!SERVER_MODE)return;
  String subject=claimOf(access,"sub"),session=claimOf(access,"session_id");
  if(subject.isEmpty()||session.isEmpty()){subject="";session="";access="";}
  if(!subject.equals(serverSubject)||!session.equals(serverSessionId)){
   boolean initial=serverSubject.isEmpty()&&serverSessionId.isEmpty()&&!subject.isEmpty();
   serverEpoch++;resetGrant();serverReady=false;serverBinding="";serverTokens.clear();serverRetry=false;
   if(!initial)grantPrefs().edit().clear().apply();
   serverSubject=subject;serverSessionId=session;serverAccess=access;serverFailures=0;serverAuthRequired=false;cancelServerRetry();
   if(initial)restoreOffline();
   publish();
  }else if(!access.equals(serverAccess)){serverAccess=access;serverAuthRequired=false;serverFailures=0;cancelServerRetry();}
  if(!access.isEmpty())syncServer();
 }
 private void syncServer(){
  if(!SERVER_MODE||destroyed||!serverForeground||serverAccess.isEmpty()||serverAuthRequired)return;
  cancelServerRetry();
  if(serverChecking){serverRetry=true;return;}
  serverChecking=true;serverRetry=false;
  final int epoch=serverEpoch;final String access=serverAccess;
  final String priorBinding=serverBinding;
  final ArrayList<String> tokens=new ArrayList<>(serverTokens);
  serverExecutor.execute(()->{
   String binding=priorBinding,grant="";Boolean owned=null;boolean ok=false,authError=false;
   ArrayList<String> completed=new ArrayList<>();
   try{
    if(binding.isEmpty())binding=TaflBillingServer.request(access,"binding",null).optString("accountBinding");
    if(!binding.matches("[0-9a-f]{64}"))throw new IllegalStateException("binding");
    for(String token:tokens){
     JSONObject verdict=TaflBillingServer.request(access,"verify",token);
     String state=verdict.optString("state");
     if("active".equals(state)||"revoked".equals(state)||"denied".equals(state)||"legacy".equals(state))completed.add(token);
    }
    JSONObject state=TaflBillingServer.request(access,"status",null);
    if(!(state.opt("owned") instanceof Boolean))throw new IllegalStateException("state");
    owned=state.getBoolean("owned");grant=state.optString("offlineGrant","");ok=true;
   }catch(TaflBillingServer.HttpError e){authError=e.status==401;}catch(Exception ignored){}
   final String confirmedBinding=binding,confirmedGrant=grant;final Boolean confirmedOwned=owned;final boolean success=ok,expired=authError;
   getActivity().runOnUiThread(()->{
    if(destroyed)return;serverChecking=false;
    if(epoch==serverEpoch){
     if(success){
      boolean first=serverBinding.isEmpty();serverBinding=confirmedBinding;serverReady=true;serverAuthRequired=false;serverFailures=0;
      boolean grantOwned=Boolean.TRUE.equals(confirmedOwned);
      long now=System.currentTimeMillis()/1000L;
      long signedExpiry=TaflOfflineGrant.expiry(confirmedGrant,OFFLINE_PUBLIC_KEY,serverSubject,serverSessionId,now);
      if(grantOwned&&signedExpiry>now)grantPrefs().edit().putString("grant",confirmedGrant).putLong("last_wall",now).apply();
      else grantPrefs().edit().clear().apply();
      applyGrant(grantOwned?confirmedGrant:"",grantOwned);serverTokens.removeAll(completed);
      if(owns(getActivity()))status="owned";publish();if(first)refreshInternal(null,false);
      if(!serverTokens.isEmpty())scheduleServerRetry();
     }else{
      serverReady=false;serverFailures=Math.min(7,serverFailures+1);
      serverAuthRequired=expired&&access.equals(serverAccess);if(serverAuthRequired){resetGrant();grantPrefs().edit().clear().apply();}publish();scheduleServerRetry();
     }
    }
    // Retry once when a session or receipt changed during the previous request.
    if(serverRetry||epoch!=serverEpoch)syncServer();
   });
  });
 }
 @PluginMethod public void setServerSession(PluginCall call){getActivity().runOnUiThread(()->{
  updateServerSession(call.getString("accessToken",""));call.resolve(state());
 });}
 @PluginMethod public void serverRefresh(PluginCall call){getActivity().runOnUiThread(()->{syncServer();call.resolve(state());});}

 private void remember(Purchase p){prefs(getActivity()).edit().putString("receipt",p.getOriginalJson()).putString("signature",p.getSignature()).apply();}
 private void clear(){prefs(getActivity()).edit().clear().apply();}
 private JSObject state(){
  JSObject s=new JSObject();s.put("owned",owns(getActivity()));s.put("qaAllowed",qaAllowed(getActivity()));s.put("qaEnabled",qaOwned(getActivity()));s.put("realOwned",realOwns(getActivity()));s.put("available",configured()&&details!=null&&offer!=null&&(!SERVER_MODE||serverReady));s.put("price",offer==null?"":offer.getFormattedPrice());s.put("busy",busy);s.put("status",status);s.put("serverMode",SERVER_MODE);s.put("serverAuthRequired",SERVER_MODE&&serverAuthRequired);return s;
 }
 private void publish(){if(!destroyed)notifyListeners("billingState",state());}
 private void finish(String value){status=value;refreshing=false;connecting=false;JSObject s=state();for(PluginCall c:waiting)c.resolve(s);waiting.clear();publish();}
 private void acknowledge(Purchase p){
  if(p.isAcknowledged()||!verified(getActivity(),p))return;
  client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),r->{if(r.getResponseCode()!=BillingClient.BillingResponseCode.OK)android.util.Log.w("TaflBilling","Acknowledgement needs retry");});
 }
 private void createClient(){
  if(client!=null)return;
  client=BillingClient.newBuilder(getActivity()).setListener((r,purchases)->getActivity().runOnUiThread(()->{
   if(destroyed)return;busy=false;
   if(r.getResponseCode()==BillingClient.BillingResponseCode.OK&&purchases!=null){
    boolean paid=false,pending=false;
    for(Purchase p:purchases){if(acceptPurchase(p)){paid=true;}else if(p.getProducts().contains(PRODUCT)&&p.getPurchaseState()==Purchase.PurchaseState.PENDING)pending=true;}
    status=paid?"purchased":pending?"pending":"error";publish();refreshInternal(null,false);
   }else if(r.getResponseCode()==BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED){refreshInternal(null,true);}
   else{status=r.getResponseCode()==BillingClient.BillingResponseCode.USER_CANCELED?"cancelled":"error";publish();}
  })).enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).enableAutoServiceReconnection().build();
 }
 private void refreshInternal(PluginCall call,boolean restore){
  if(call!=null)waiting.add(call);
  if(refreshing||connecting)return;
  if(!configured()){finish("setup");return;}
  if(!"com.taflclub".equals(getActivity().getPackageName())){finish("unavailable");return;}
  try{
   createClient();
   if(client.isReady()){query(restore);return;}
   connecting=true;
   client.startConnection(new BillingClientStateListener(){
    @Override public void onBillingSetupFinished(BillingResult result){getActivity().runOnUiThread(()->{if(destroyed)return;connecting=false;if(result.getResponseCode()==BillingClient.BillingResponseCode.OK)query(restore);else finish("unavailable");});}
    @Override public void onBillingServiceDisconnected(){getActivity().runOnUiThread(()->{if(!destroyed&&(connecting||refreshing))finish("unavailable");});}
   });
  }catch(Exception e){finish("error");}
 }
 private void query(boolean restore){
  refreshing=true;
  client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),(result,purchases)->getActivity().runOnUiThread(()->{
   if(destroyed)return;
   if(result.getResponseCode()!=BillingClient.BillingResponseCode.OK){finish("unavailable");return;}
   boolean paid=false,pending=false;
   for(Purchase p:purchases){if(acceptPurchase(p)){paid=true;}else if(p.getProducts().contains(PRODUCT)&&p.getPurchaseState()==Purchase.PurchaseState.PENDING)pending=true;}
   if(!paid)clear();publish();if(SERVER_MODE)syncServer();
   final String next=paid?(restore?"restored":"owned"):pending?"pending":restore?"empty":"ready";
   QueryProductDetailsParams.Product product=QueryProductDetailsParams.Product.newBuilder().setProductId(PRODUCT).setProductType(BillingClient.ProductType.INAPP).build();
   client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(product)).build(),(r,products)->getActivity().runOnUiThread(()->{
    if(destroyed)return;details=null;offer=null;
    if(r.getResponseCode()==BillingClient.BillingResponseCode.OK){for(ProductDetails d:products.getProductDetailsList())if(PRODUCT.equals(d.getProductId())){List<ProductDetails.OneTimePurchaseOfferDetails> offers=d.getOneTimePurchaseOfferDetailsList();if(offers!=null&&!offers.isEmpty()){details=d;offer=null;for(ProductDetails.OneTimePurchaseOfferDetails candidate:offers){if(!SERVER_MODE||"buy".equals(candidate.getPurchaseOptionId())){offer=candidate;break;}}}break;}}
    finish(!paidState(next)&&offer==null&&"ready".equals(next)?"unavailable":next);
   }));
  }));
 }
 private boolean paidState(String value){return "owned".equals(value)||"restored".equals(value);}
 @PluginMethod public void refresh(PluginCall call){getActivity().runOnUiThread(()->refreshInternal(call,false));}
 @PluginMethod public void restore(PluginCall call){getActivity().runOnUiThread(()->refreshInternal(call,true));}
 @PluginMethod public void buy(PluginCall call){getActivity().runOnUiThread(()->{
  try{
   if(busy||owns(getActivity())||!configured()||client==null||!client.isReady()||details==null||offer==null||(SERVER_MODE&&(!serverReady||serverBinding.isEmpty()))){status="unavailable";call.resolve(state());return;}
   BillingFlowParams.ProductDetailsParams product=BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(details).setOfferToken(offer.getOfferToken()).build();
   BillingFlowParams.Builder flow=BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(product));if(SERVER_MODE)flow.setObfuscatedAccountId(serverBinding);
   BillingResult result=client.launchBillingFlow(getActivity(),flow.build());
   busy=result.getResponseCode()==BillingClient.BillingResponseCode.OK;status=busy?"launching":"error";call.resolve(state());publish();
   if(result.getResponseCode()==BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED)refreshInternal(null,true);
  }catch(Exception e){busy=false;status="error";call.resolve(state());publish();}
 });}
 @Override protected void handleOnResume(){serverForeground=true;if(SERVER_MODE)publish();if(!busy)refreshInternal(null,false);if(SERVER_MODE)syncServer();}
 @Override protected void handleOnPause(){serverForeground=false;cancelServerRetry();}
 @Override protected void handleOnDestroy(){destroyed=true;cancelServerRetry();serverEpoch++;resetGrant();serverAccess="";serverTokens.clear();serverExecutor.shutdownNow();if(client!=null)client.endConnection();waiting.clear();}
}
