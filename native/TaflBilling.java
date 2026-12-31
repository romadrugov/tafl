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
 private static final boolean QA_TEST_BUILD=__TAFL_QA_PREMIUM_ENABLED__;
 private static final String QA_PREFS="tafl_premium_qa";
 // Premium of the signed-in game account, confirmed by the server (see www/ads.js).
 // It only adds to what Google Play reports on this device and never takes it away.
 private static final String ACCOUNT_PREFS="tafl_premium_account_v1";
 private static final long ACCOUNT_MAX_MS=30L*86400000L;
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
 private static boolean localOwns(Context context){
  try{SharedPreferences p=prefs(context);Purchase receipt=new Purchase(p.getString("receipt",""),p.getString("signature",""));return verified(context,receipt);}catch(Exception e){return false;}
 }
 private static SharedPreferences accountPrefs(Context context){return context.getSharedPreferences(ACCOUNT_PREFS,Context.MODE_PRIVATE);}
 private static boolean accountOwns(Context context){
  long until=accountPrefs(context).getLong("until",0),now=System.currentTimeMillis();
  return until>now&&until<=now+ACCOUNT_MAX_MS+86400000L;
 }
 private static boolean realOwns(Context context){return localOwns(context)||accountOwns(context);}
 // Temporary closed-testing feature. The build flag, not the installation source,
 // controls access; it must be disabled before public distribution.
 // This override never writes a purchase receipt or a server entitlement.
 private static boolean qaAllowed(Context context){return QA_TEST_BUILD;}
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
  remember(p);acknowledge(p);return true;
 }
 // until=0 when signed out or when the game account has no Premium.
 @PluginMethod public void setAccountPremium(PluginCall call){getActivity().runOnUiThread(()->{
  Object value=call.getData().opt("until");
  long until=value instanceof Number?((Number)value).longValue():0;
  accountPrefs(getActivity()).edit().putLong("until",Math.min(until,System.currentTimeMillis()+ACCOUNT_MAX_MS)).apply();
  publish();call.resolve(state());
 });}
 // The receipt signed by Google, for linking the purchase to the signed-in game account.
 @PluginMethod public void receipt(PluginCall call){getActivity().runOnUiThread(()->{
  JSObject r=new JSObject();
  if(localOwns(getActivity())){SharedPreferences p=prefs(getActivity());r.put("receipt",p.getString("receipt",""));r.put("signature",p.getString("signature",""));}
  call.resolve(r);
 });}
 private void remember(Purchase p){prefs(getActivity()).edit().putString("receipt",p.getOriginalJson()).putString("signature",p.getSignature()).apply();}
 private void clear(){prefs(getActivity()).edit().clear().apply();}
 private JSObject state(){
  JSObject s=new JSObject();s.put("owned",owns(getActivity()));s.put("qaAllowed",qaAllowed(getActivity()));s.put("qaEnabled",qaOwned(getActivity()));s.put("realOwned",realOwns(getActivity()));s.put("playOwned",localOwns(getActivity()));s.put("available",configured()&&details!=null&&offer!=null);s.put("price",offer==null?"":offer.getFormattedPrice());s.put("busy",busy);s.put("status",status);return s;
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
   if(!paid)clear();publish();
   final String next=paid?(restore?"restored":"owned"):pending?"pending":restore?"empty":"ready";
   QueryProductDetailsParams.Product product=QueryProductDetailsParams.Product.newBuilder().setProductId(PRODUCT).setProductType(BillingClient.ProductType.INAPP).build();
   client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(product)).build(),(r,products)->getActivity().runOnUiThread(()->{
    if(destroyed)return;details=null;offer=null;
    if(r.getResponseCode()==BillingClient.BillingResponseCode.OK){for(ProductDetails d:products.getProductDetailsList())if(PRODUCT.equals(d.getProductId())){List<ProductDetails.OneTimePurchaseOfferDetails> offers=d.getOneTimePurchaseOfferDetailsList();if(offers!=null&&!offers.isEmpty()){details=d;offer=offers.get(0);}break;}}
    finish(!paidState(next)&&offer==null&&"ready".equals(next)?"unavailable":next);
   }));
  }));
 }
 private boolean paidState(String value){return "owned".equals(value)||"restored".equals(value);}
 @PluginMethod public void refresh(PluginCall call){getActivity().runOnUiThread(()->refreshInternal(call,false));}
 @PluginMethod public void restore(PluginCall call){getActivity().runOnUiThread(()->refreshInternal(call,true));}
 @PluginMethod public void buy(PluginCall call){getActivity().runOnUiThread(()->{
  try{
   if(busy||owns(getActivity())||!configured()||client==null||!client.isReady()||details==null||offer==null){status="unavailable";call.resolve(state());return;}
   BillingFlowParams.ProductDetailsParams product=BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(details).setOfferToken(offer.getOfferToken()).build();
   BillingResult result=client.launchBillingFlow(getActivity(),BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(product)).build());
   busy=result.getResponseCode()==BillingClient.BillingResponseCode.OK;status=busy?"launching":"error";call.resolve(state());publish();
   if(result.getResponseCode()==BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED)refreshInternal(null,true);
  }catch(Exception e){busy=false;status="error";call.resolve(state());publish();}
 });}
 @Override protected void handleOnResume(){if(!busy)refreshInternal(null,false);}
 @Override protected void handleOnDestroy(){destroyed=true;if(client!=null)client.endConnection();waiting.clear();}
}
