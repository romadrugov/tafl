// Local one-shot reminder: derived from exactly the same streak as the header.
const streakReminderCopy={
 "en": [
  "Streak reminders",
  "Keep your streak going",
  "Play a game or solve a puzzle today."
 ],
 "ru": [
  "Напоминания о серии",
  "Продолжи свою серию",
  "Сыграй партию или реши головоломку сегодня."
 ],
 "es": [
  "Recordatorios de racha",
  "Mantené tu racha",
  "Jugá una partida o resolvé un desafío hoy."
 ],
 "de": [
  "Serien-Erinnerungen",
  "Setze deine Serie fort",
  "Spiele heute eine Partie oder löse ein Rätsel."
 ],
 "fr": [
  "Rappels de série",
  "Continue ta série",
  "Joue une partie ou résous une énigme aujourd’hui."
 ],
 "sv": [
  "Svitpåminnelser",
  "Håll din svit vid liv",
  "Spela ett parti eller lös ett pussel i dag."
 ],
 "nb": [
  "Påminnelser om rekken",
  "Hold rekken i gang",
  "Spill et parti eller løs en oppgave i dag."
 ],
 "da": [
  "Påmindelser om stime",
  "Hold din stime i gang",
  "Spil et parti eller løs en opgave i dag."
 ],
 "pl": [
  "Przypomnienia o serii",
  "Podtrzymaj swoją serię",
  "Rozegraj dziś partię lub rozwiąż łamigłówkę."
 ],
 "uk": [
  "Нагадування про серію",
  "Продовж свою серію",
  "Зіграй партію або розв’яжи головоломку сьогодні."
 ]
};
function streakReminderLabel(){return (streakReminderCopy[lang]||streakReminderCopy.en)[0]}
function streakReminderPlan(info,now=new Date()){
 if(!info||!Number.isInteger(info.today)||info.current<=0)return null;
 const target=new Date(now.getFullYear(),now.getMonth(),now.getDate()+(info.done?1:0),20,0,0,0);
 const cutoff=new Date(target.getFullYear(),target.getMonth(),target.getDate(),22,0,0,0);
 if(now>=cutoff)return null;
 return {day:streakLocalDay(target),at:Math.max(target.getTime(),now.getTime()+1000),cutoff:cutoff.getTime()};
}
let streakReminderTask=Promise.resolve();
function streakReminderUpdate(info=null){
 const bridge=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflStreakReminder:null;
 if(!bridge)return;
 const prefs=pushPrefs(),enabled=prefs.enabled&&prefs.streak;
 const active=info||streakSummary(readResults(),new Date(),Object.values(proceduralStore.ledger),onlineStreakDays());
 const plan=enabled?streakReminderPlan(active):null;
 const words=streakReminderCopy[lang]||streakReminderCopy.en;
 // Serialize writes so a late callback cannot restore an obsolete schedule.
 const payload=plan?{...plan,channel:words[0],title:words[1],body:words[2]}:null;
 streakReminderTask=streakReminderTask.catch(()=>{}).then(()=>payload?bridge.schedule(payload):bridge.cancel()).catch(()=>{});
}
function streakReminderCancel(){
 const bridge=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflStreakReminder:null;
 if(bridge)streakReminderTask=streakReminderTask.catch(()=>{}).then(()=>bridge.cancel()).catch(()=>{});
 return streakReminderTask;
}
