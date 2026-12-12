package com.taflclub;
import android.content.Context;
import android.content.SharedPreferences;
import android.app.Activity;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;
@CapacitorPlugin(name="TaflReview")
public class TaflReview extends Plugin {
 private static final long COOLDOWN=90L*86400000L;
 private boolean active=false,foreground=true;
 @Override protected void handleOnResume(){foreground=true;}
 @Override protected void handleOnPause(){foreground=false;}
 @PluginMethod public void request(PluginCall call){
  Activity activity=getActivity();
  if(activity==null){call.resolve();return;}
  activity.runOnUiThread(()->{
   try{
    if(active||!foreground||activity.isFinishing()||activity.isDestroyed()||!activity.hasWindowFocus()||!"com.taflclub".equals(activity.getPackageName())){call.resolve();return;}
    // Only Google Play installations. APK sideload and debug are excluded.
    if(!"com.android.vending".equals(activity.getPackageManager().getInstallerPackageName(activity.getPackageName()))){call.resolve();return;}
    SharedPreferences prefs=activity.getSharedPreferences("tafl_review_v1",Context.MODE_PRIVATE);
    long now=System.currentTimeMillis(),last=prefs.getLong("last_attempt",0);
    if(last>0&&(now<last||now-last<COOLDOWN)){call.resolve();return;}
    active=true;
    // Record an attempt, not a review: Play never reports whether one was shown.
    if(!prefs.edit().putLong("last_attempt",now).commit()){active=false;call.resolve();return;}
    ReviewManager manager=ReviewManagerFactory.create(activity);
    manager.requestReviewFlow().addOnCompleteListener(task->{
     try{
      if(!task.isSuccessful()||!foreground||activity.isFinishing()||activity.isDestroyed()||!activity.hasWindowFocus()){active=false;call.resolve();return;}
      manager.launchReviewFlow(activity,task.getResult()).addOnCompleteListener(result->{active=false;call.resolve();});
     }catch(Exception ignored){active=false;call.resolve();}
    });
   }catch(Exception ignored){active=false;call.resolve();}
  });
 }
}
