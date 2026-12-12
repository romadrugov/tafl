package com.taflclub;
import android.content.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.TimeZone;
@CapacitorPlugin(name="TaflStreakReminder")
public class TaflStreakReminder extends Plugin {
 @PluginMethod public void schedule(PluginCall call){
  try{
   Context c=getContext();long now=System.currentTimeMillis();
   Long day=call.getLong("day"),at=call.getLong("at"),cutoff=call.getLong("cutoff");
   String channel=call.getString("channel",""),title=call.getString("title",""),body=call.getString("body","");
   if(day==null||at==null||cutoff==null||day<TaflStreakReceiver.localDay(now)||day>TaflStreakReceiver.localDay(now)+1||TaflStreakReceiver.localDay(at)!=day||TaflStreakReceiver.localDay(cutoff)!=day||cutoff<=at||cutoff<=now||at>now+172800000L||channel.length()>80||title.length()>100||body.length()>200||!TaflStreakReceiver.allowed(c)){TaflStreakReceiver.cancel(c);call.resolve();return;}
   SharedPreferences p=TaflStreakReceiver.prefs(c);
   if(p.getLong("sent",-2)==day){call.resolve();return;}
   if(p.getLong("day",-1)==day&&p.getLong("at",0)==at&&p.getLong("cutoff",0)==cutoff&&TimeZone.getDefault().getID().equals(p.getString("zone",""))&&title.equals(p.getString("title",""))&&body.equals(p.getString("body",""))){call.resolve();return;}
   TaflStreakReceiver.cancel(c);
   p.edit().putLong("day",day).putLong("at",at).putLong("cutoff",cutoff).putString("zone",TimeZone.getDefault().getID()).putString("channel",channel).putString("title",title).putString("body",body).commit();
   TaflStreakReceiver.arm(c);call.resolve();
  }catch(Exception ignored){call.resolve();}
 }
 @PluginMethod public void cancel(PluginCall call){try{TaflStreakReceiver.cancel(getContext());}catch(Exception ignored){}call.resolve();}
}
