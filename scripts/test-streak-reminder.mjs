import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8');
const ctx=vm.createContext({Date,window:{}});vm.runInContext(read('www/streak.js')+'\n'+read('www/streak-reminder.js'),ctx);
function plan(year,month,day,hour,minute,current,done){
 return vm.runInContext(`streakReminderPlan({today:streakLocalDay(new Date(${year},${month},${day})),current:${current},done:${done}},new Date(${year},${month},${day},${hour},${minute}))`,ctx);
}
assert.equal(plan(2026,11,12,10,0,0,false),null);
assert.equal(plan(2026,11,12,10,0,2,false).at,new Date(2026,11,12,20).getTime());
assert.equal(plan(2026,11,12,10,0,2,true).at,new Date(2026,11,13,20).getTime());
assert.equal(plan(2026,11,12,21,0,2,false).at,new Date(2026,11,12,21).getTime()+1000);
assert.equal(plan(2026,11,12,22,0,2,false),null);
assert.equal(plan(2026,11,31,23,0,2,true).at,new Date(2027,0,1,20).getTime());
assert.equal(vm.runInContext('Object.keys(streakReminderCopy).length',ctx),10);
const manifest=read('android/app/src/main/AndroidManifest.xml');
assert.match(manifest,/TaflStreakReceiver/);assert.match(manifest,/RECEIVE_BOOT_COMPLETED/);assert.doesNotMatch(manifest,/SCHEDULE_EXACT_ALARM|USE_EXACT_ALARM/);
const receiver=read('native/TaflStreakReceiver.java');
assert.match(receiver,/setAndAllowWhileIdle/);assert.match(receiver,/putLong\("sent",day\)/);assert.match(receiver,/now>=p.getLong\("cutoff",0\)/);
assert.match(read('www/push.js'),/p.streak=\$\('pushPref_streak'\).checked/);
console.log('Streak reminder schedule, quiet hours, localization and native wiring tests passed');
