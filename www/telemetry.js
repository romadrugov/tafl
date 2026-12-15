// Minimal low-cardinality product metrics; never send identifiers, arbitrary text or board data.
const telemetryFamilies=new Set(['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk']);
function telemetryFamily(value){return telemetryFamilies.has(value)?value:'custom'}
function telemetrySend(event,params={}){
 try{
  const bridge=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflTelemetry:null;
  if(bridge?.event)Promise.resolve(bridge.event({name:event,params})).catch(()=>{});
 }catch{}
}
function telemetryGame(event,{mode,size,opponent,rated=false,level,win,human}){
 const p={family:telemetryFamily(mode),board_size:Number.isInteger(size)&&size>=5&&size<=19?size:0,game_mode:['ai','local','online'].includes(opponent)?opponent:'local',rated:rated?1:0};
 if(opponent==='ai'&&Number.isInteger(level)&&level>=0&&level<=3)p.difficulty=level;
 if(event==='game_end')p.outcome=win===3?'draw':opponent==='local'?(win===1?'attack':'defend'):win===human?'win':'loss';
 telemetrySend(event,p);
}
const telemetryPuzzleStarts=new WeakSet(),telemetryPuzzleEnds=new WeakSet();
function telemetryPuzzle(s,outcome=null){
 if(!s?.procedural)return;
 const seen=outcome===null?telemetryPuzzleStarts:telemetryPuzzleEnds;
 if(seen.has(s))return;seen.add(s);
 const p={family:telemetryFamily(s.p.mode),board_size:Number.isInteger(s.e.n)&&s.e.n>=5&&s.e.n<=19?s.e.n:0,rated:s.ratedEligible?1:0};
 if(outcome!==null)p.outcome=['solved','assisted','failed'].includes(outcome)?outcome:'failed';
 telemetrySend(outcome===null?'puzzle_start':'puzzle_end',p);
}
// Online events describe this client's observed match activity, not unique global matches.
// Room IDs stay in bounded in-memory dedupe sets; never include them in SDK parameters.
const telemetryOnlineStarts=new Set(),telemetryOnlineEnds=new Set();
function telemetryMarkOnline(seen,id){if(seen.has(id))return false;seen.add(id);if(seen.size>256)seen.delete(seen.values().next().value);return true}
function telemetryOnlineStart(r,e,side){
 if(!r?.id||r.status!=='paired'||r.winner||![1,2].includes(side)||!telemetryMarkOnline(telemetryOnlineStarts,r.id))return;
 telemetryGame('game_start',{mode:r.family||r.variant||r.mode,size:e?.n||r.board_size,opponent:'online'});
}
function telemetryOnlineEnd(r,e,side){
 if(!r?.id||![1,2,3].includes(r.winner)||![1,2].includes(side)||!telemetryMarkOnline(telemetryOnlineEnds,r.id))return;
 telemetryGame('game_end',{mode:r.family||r.variant||r.mode,size:e?.n||r.board_size,opponent:'online',win:r.winner,human:side});
}
// No messages, URLs, stacks or exception values are sent from WebView.
window.addEventListener('error',ev=>{
 if(typeof ErrorEvent==='undefined'||!(ev instanceof ErrorEvent))return;
 try{const bridge=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflTelemetry:null;if(bridge?.webError)Promise.resolve(bridge.webError()).catch(()=>{})}catch{}
});

// Separate optional consent; native preferences are the source of truth.
const telemetryCopy={"en":["Usage analytics","Crash reports","Send test signal"],"ru":["Аналитика использования","Отчёты об ошибках","Отправить тестовый сигнал"],"es":["Análisis de uso","Informes de errores","Enviar señal de prueba"],"de":["Nutzungsanalyse","Absturzberichte","Testsignal senden"],"fr":["Statistiques d’utilisation","Rapports de plantage","Envoyer un signal de test"],"sv":["Användningsanalys","Kraschrapporter","Skicka testsignal"],"nb":["Bruksanalyse","Krasjrapporter","Send testsignal"],"da":["Brugsanalyse","Nedbrudsrapporter","Send testsignal"],"pl":["Analiza użycia","Raporty awarii","Wyślij sygnał testowy"],"uk":["Аналітика використання","Звіти про збої","Надіслати тестовий сигнал"]};
const telemetryDescriptions={"en":["Share optional usage statistics with Google Firebase.","Send diagnostic reports to Google Firebase."],"ru":["Разрешить отправку статистики использования в Google Firebase.","Разрешить отправку диагностических отчётов в Google Firebase."],"es":["Compartir estadísticas opcionales de uso con Google Firebase.","Enviar informes de diagnóstico a Google Firebase."],"de":["Optionale Nutzungsstatistiken an Google Firebase senden.","Diagnoseberichte an Google Firebase senden."],"fr":["Partager des statistiques facultatives avec Google Firebase.","Envoyer des rapports de diagnostic à Google Firebase."],"sv":["Dela frivillig användningsstatistik med Google Firebase.","Skicka diagnostikrapporter till Google Firebase."],"nb":["Del valgfri bruksstatistikk med Google Firebase.","Send diagnoserapporter til Google Firebase."],"da":["Del frivillig brugsstatistik med Google Firebase.","Send diagnostikrapporter til Google Firebase."],"pl":["Udostępniaj opcjonalne statystyki Google Firebase.","Wysyłaj raporty diagnostyczne do Google Firebase."],"uk":["Дозволити надсилання статистики в Google Firebase.","Надсилати діагностичні звіти до Google Firebase."]};
const telemetryPrivacyCopy={"en":"Privacy","ru":"Конфиденциальность","es":"Privacidad","de":"Datenschutz","fr":"Confidentialité","sv":"Integritet","nb":"Personvern","da":"Privatliv","pl":"Prywatność","uk":"Конфіденційність"};
let telemetryState={available:false,analytics:false,crashes:false},telemetrySettingsBusy=false;
function telemetryPrivacyLabel(){return typeof profileNew==='function'?profileNew(11):telemetryPrivacyCopy[lang]||telemetryPrivacyCopy.en}
function telemetryBridge(){return window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflTelemetry:null}
function telemetryRender(){
 const root=$('telemetrySettings');if(!root)return;
 const labels=telemetryCopy[lang]||telemetryCopy.en;
 root.hidden=!telemetryState.available;$('settingsPrivacy').hidden=!telemetryState.available&&!(typeof accountGuestDataAvailable==='function'&&accountGuestDataAvailable());$('settingsPrivacyLabel').textContent=telemetryPrivacyLabel();
 for(const [i,k] of ['analytics','crashes'].entries()){
  $('telemetryLabel_'+k).textContent=labels[i];$('telemetryDescription_'+k).textContent=(telemetryDescriptions[lang]||telemetryDescriptions.en)[i];$('telemetryPref_'+k).checked=telemetryState[k]===true;$('telemetryPref_'+k).disabled=telemetrySettingsBusy;
 }
 $('telemetryTest').textContent=labels[2];
 $('telemetryTest').hidden=!telemetryState.test;
 $('telemetryTest').disabled=telemetrySettingsBusy||!telemetryState.analytics&&!telemetryState.crashes;
}
async function initTelemetrySettings(){
 const bridge=telemetryBridge();if(!bridge?.preferences)return;
 const accept=s=>{if(s)telemetryState=s;telemetryRender()};
 try{accept(await bridge.preferences())}catch{}
 for(const k of ['analytics','crashes'])$('telemetryPref_'+k).onchange=async()=>{
  if(telemetrySettingsBusy)return;const enabled=$('telemetryPref_'+k).checked;telemetrySettingsBusy=true;
  try{accept(await bridge.setPreference({key:k,enabled}))}catch{}finally{telemetrySettingsBusy=false;telemetryRender()}
 };
 $('telemetryTest').onclick=async()=>{if(telemetrySettingsBusy)return;telemetrySettingsBusy=true;telemetryRender();try{accept(await bridge.testSignal())}catch{}finally{telemetrySettingsBusy=false;telemetryRender()}};
}
