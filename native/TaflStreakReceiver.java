package com.taflclub;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import java.util.*;

public class TaflStreakReceiver extends BroadcastReceiver {
 static final String PREFS="tafl_streak_reminder_v1",CHANNEL="tafl_streak",ACTION="com.taflclub.STREAK_REMINDER";
 static final int ID=7340;
 static SharedPreferences prefs(Context c){return c.getSharedPreferences(PREFS,Context.MODE_PRIVATE);}
 static long localDay(long millis){
  Calendar d=Calendar.getInstance();d.setTimeInMillis(millis);
  Calendar utc=Calendar.getInstance(TimeZone.getTimeZone("UTC"));utc.clear();utc.set(d.get(Calendar.YEAR),d.get(Calendar.MONTH),d.get(Calendar.DAY_OF_MONTH));
  return utc.getTimeInMillis()/86400000L;
 }
 static boolean allowed(Context c){
  return (Build.VERSION.SDK_INT<33||c.checkSelfPermission("android.permission.POST_NOTIFICATIONS")==PackageManager.PERMISSION_GRANTED)
   &&c.getSystemService(NotificationManager.class).areNotificationsEnabled();
 }
 static PendingIntent alarm(Context c){
  return PendingIntent.getBroadcast(c,ID,new Intent(c,TaflStreakReceiver.class).setAction(ACTION),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
 }
 static void cancel(Context c){
  prefs(c).edit().remove("day").remove("at").remove("cutoff").remove("zone").remove("channel").remove("title").remove("body").commit();
  c.getSystemService(AlarmManager.class).cancel(alarm(c));
  c.getSystemService(NotificationManager.class).cancel(ID);
 }
 static void arm(Context c){
  SharedPreferences p=prefs(c);long now=System.currentTimeMillis(),day=p.getLong("day",-1),at=p.getLong("at",0),cutoff=p.getLong("cutoff",0);
  if(day<localDay(now)||day>localDay(now)+1||p.getLong("sent",-2)==day||cutoff<=now||!TimeZone.getDefault().getID().equals(p.getString("zone",""))||!allowed(c)){cancel(c);return;}
  c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,Math.max(now+1000,at),alarm(c));
 }
 @Override public void onReceive(Context c,Intent i){
  String action=i.getAction();
  if(Intent.ACTION_BOOT_COMPLETED.equals(action)||Intent.ACTION_TIME_CHANGED.equals(action)||Intent.ACTION_TIMEZONE_CHANGED.equals(action)){arm(c);return;}
  if(!ACTION.equals(action))return;
  SharedPreferences p=prefs(c);long now=System.currentTimeMillis(),day=p.getLong("day",-1);
  if(!allowed(c)||day!=localDay(now)||p.getLong("sent",-2)==day||now>=p.getLong("cutoff",0)||!TimeZone.getDefault().getID().equals(p.getString("zone",""))){cancel(c);return;}
  if(now<p.getLong("at",0)){arm(c);return;}
  NotificationManager manager=c.getSystemService(NotificationManager.class);
  String channel=p.getString("channel","Streak reminders");
  if(Build.VERSION.SDK_INT>=26){manager.createNotificationChannel(new NotificationChannel(CHANNEL,channel,NotificationManager.IMPORTANCE_DEFAULT));}
  Intent launch=c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());if(launch==null){cancel(c);return;}
  PendingIntent open=PendingIntent.getActivity(c,ID,launch,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  int icon=c.getResources().getIdentifier("tafl_notification","drawable",c.getPackageName());
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,CHANNEL):new Notification.Builder(c);
  b.setSmallIcon(icon==0?android.R.drawable.ic_dialog_info:icon).setContentTitle(p.getString("title","TAFL Club")).setContentText(p.getString("body","")).setContentIntent(open).setAutoCancel(true);
  // Record once before showing; never start a daily recurring alarm.
  p.edit().putLong("sent",day).remove("at").remove("cutoff").remove("day").commit();
  try{manager.notify(ID,b.build());}catch(SecurityException ignored){}
 }
}
