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
const telemetryOnlineSeen=new Set();
function telemetryOnlineEnd(r,e,side){
 if(!r?.id||![1,2,3].includes(r.winner)||![1,2].includes(side)||telemetryOnlineSeen.has(r.id))return;
 telemetryOnlineSeen.add(r.id);
 if(telemetryOnlineSeen.size>256)telemetryOnlineSeen.delete(telemetryOnlineSeen.values().next().value);
 telemetryGame('game_end',{mode:r.variant||r.mode,size:e?.n,opponent:'online',win:r.winner,human:side});
}
// No messages, URLs, stacks or exception values are sent from WebView.
window.addEventListener('error',ev=>{
 if(typeof ErrorEvent==='undefined'||!(ev instanceof ErrorEvent))return;
 try{const bridge=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflTelemetry:null;if(bridge?.webError)Promise.resolve(bridge.webError()).catch(()=>{})}catch{}
});

// Separate optional consent; native preferences are the source of truth.
const telemetryCopy={"en":["Usage analytics","Crash reports","Send test signal"],"ru":["Аналитика использования","Отчёты об ошибках","Отправить тестовый сигнал"],"es":["Análisis de uso","Informes de errores","Enviar señal de prueba"],"de":["Nutzungsanalyse","Absturzberichte","Testsignal senden"],"fr":["Statistiques d’utilisation","Rapports de plantage","Envoyer un signal de test"],"sv":["Användningsanalys","Kraschrapporter","Skicka testsignal"],"nb":["Bruksanalyse","Krasjrapporter","Send testsignal"],"da":["Brugsanalyse","Nedbrudsrapporter","Send testsignal"],"pl":["Analiza użycia","Raporty awarii","Wyślij sygnał testowy"],"uk":["Аналітика використання","Звіти про збої","Надіслати тестовий сигнал"]};
const telemetryDescriptions={"en":["Share optional usage statistics with Google Firebase.","Send diagnostic reports to Google Firebase."],"ru":["Разрешить отправку статистики использования в Google Firebase.","Разрешить отправку диагностических отчётов в Google Firebase."],"es":["Compartir estadísticas opcionales de uso con Google Firebase.","Enviar informes de diagnóstico a Google Firebase."],"de":["Optionale Nutzungsstatistiken an Google Firebase senden.","Diagnoseberichte an Google Firebase senden."],"fr":["Partager des statistiques facultatives avec Google Firebase.","Envoyer des rapports de diagnostic à Google Firebase."],"sv":["Dela frivillig användningsstatistik med Google Firebase.","Skicka diagnostikrapporter till Google Firebase."],"nb":["Del valgfri bruksstatistikk med Google Firebase.","Send diagnoserapporter til Google Firebase."],"da":["Del frivillig brugsstatistik med Google Firebase.","Send diagnostikrapporter til Google Firebase."],"pl":["Udostępniaj opcjonalne statystyki Google Firebase.","Wysyłaj raporty diagnostyczne do Google Firebase."],"uk":["Дозволити надсилання статистики в Google Firebase.","Надсилати діагностичні звіти до Google Firebase."]};
const telemetryConsentCopy={"en":["Privacy","Help improve TAFL Club","Allow Google Firebase to collect optional usage statistics and crash reports to improve the game? You can change this in Privacy settings.","Allow","No thanks"],"ru":["Конфиденциальность","Помоги улучшить TAFL Club","Разрешить Google Firebase собирать статистику использования и отчёты об ошибках для улучшения игры? Выбор можно изменить в настройках конфиденциальности.","Разрешить","Нет, спасибо"],"es":["Privacidad","Ayudanos a mejorar TAFL Club","¿Permitís que Google Firebase recopile estadísticas de uso e informes de errores para mejorar el juego? Podés cambiar tu elección en los ajustes de privacidad.","Permitir","No, gracias"],"de":["Datenschutz","Hilf, TAFL Club zu verbessern","Darf Google Firebase optionale Nutzungsstatistiken und Absturzberichte zur Verbesserung des Spiels erfassen? Du kannst dies in den Datenschutzeinstellungen ändern.","Erlauben","Nein, danke"],"fr":["Confidentialité","Aide à améliorer TAFL Club","Autoriser Google Firebase à collecter des statistiques d’utilisation et des rapports de plantage facultatifs pour améliorer le jeu ? Tu peux modifier ce choix dans les paramètres de confidentialité.","Autoriser","Non merci"],"sv":["Integritet","Hjälp oss förbättra TAFL Club","Tillåter du att Google Firebase samlar in frivillig användningsstatistik och kraschrapporter för att förbättra spelet? Du kan ändra detta i integritetsinställningarna.","Tillåt","Nej tack"],"nb":["Personvern","Hjelp oss å forbedre TAFL Club","Tillater du at Google Firebase samler inn frivillig bruksstatistikk og krasjrapporter for å forbedre spillet? Du kan endre valget i personverninnstillingene.","Tillat","Nei takk"],"da":["Privatliv","Hjælp os med at forbedre TAFL Club","Må Google Firebase indsamle frivillig brugsstatistik og nedbrudsrapporter for at forbedre spillet? Du kan ændre valget i privatlivsindstillingerne.","Tillad","Nej tak"],"pl":["Prywatność","Pomóż ulepszyć TAFL Club","Czy zezwalasz Google Firebase na zbieranie opcjonalnych statystyk użycia i raportów awarii w celu ulepszania gry? Możesz zmienić wybór w ustawieniach prywatności.","Zezwól","Nie, dziękuję"],"uk":["Конфіденційність","Допоможи покращити TAFL Club","Дозволити Google Firebase збирати необов’язкову статистику використання та звіти про збої для покращення гри? Вибір можна змінити в налаштуваннях конфіденційності.","Дозволити","Ні, дякую"]};
let telemetryState={available:false,analytics:false,crashes:false,decided:false},telemetrySettingsBusy=false,telemetryReady=false,telemetryPromptTimer=null,telemetryPromptAttempted=false;
function telemetryPrivacyLabel(){return (telemetryConsentCopy[lang]||telemetryConsentCopy.en)[0]}
function telemetryPromptLabels(){const c=telemetryConsentCopy[lang]||telemetryConsentCopy.en;$('settingsPrivacyLabel').textContent=c[0];$('telemetryConsentTitle').textContent=c[1];$('telemetryConsentText').textContent=c[2];$('telemetryAccept').textContent=c[3];$('telemetryDecline').textContent=c[4]}
function telemetryCanPrompt(){return telemetryReady&&telemetryState.available&&!telemetryState.test&&!telemetryState.decided&&!telemetryPromptAttempted&&!document.hidden&&stage==='gallery'&&$('game').hidden&&$('puzzlePage').hidden&&$('tutorialPage').hidden&&$('constructorPage').hidden&&$('statsPage').hidden&&$('settingsModal').hidden&&($('guidePage')?.hidden!==false)&&!onlineVisible()&&!document.querySelector('.modal:not([hidden])')&&!accountBusy&&!accountResetting&&!pushTask&&!reviewBusy}
function telemetryMaybe(){if(!telemetryReady||!telemetryState.available||telemetryState.test||telemetryState.decided||telemetryPromptAttempted||telemetryPromptTimer!==null)return;telemetryPromptTimer=setTimeout(()=>{telemetryPromptTimer=null;if(!telemetryCanPrompt())return;telemetryPromptAttempted=true;telemetryPromptLabels();$('telemetryConsentModal').hidden=false;$('telemetryDecline').focus({preventScroll:true})},1800)}
async function telemetryDecide(enabled){if(telemetrySettingsBusy||$('telemetryConsentModal').hidden)return;telemetrySettingsBusy=true;$('telemetryAccept').disabled=$('telemetryDecline').disabled=true;try{const s=await telemetryBridge()?.decide({enabled});if(s)telemetryState=s}catch{}finally{telemetrySettingsBusy=false;$('telemetryAccept').disabled=$('telemetryDecline').disabled=false;$('telemetryConsentModal').hidden=true;telemetryRender();$('settingsBtn').focus({preventScroll:true})}}

function telemetryBridge(){return window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflTelemetry:null}
function telemetryRender(){
 const root=$('telemetrySettings');if(!root)return;
 const labels=telemetryCopy[lang]||telemetryCopy.en;
 root.hidden=!telemetryState.available;$('settingsPrivacy').hidden=!telemetryState.available;telemetryPromptLabels();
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
 try{accept(await bridge.preferences());telemetryReady=true}catch{}
 $('telemetryAccept').onclick=()=>telemetryDecide(true);$('telemetryDecline').onclick=()=>telemetryDecide(false);document.addEventListener('visibilitychange',()=>{if(!document.hidden)telemetryMaybe()});telemetryMaybe();
 for(const k of ['analytics','crashes'])$('telemetryPref_'+k).onchange=async()=>{
  if(telemetrySettingsBusy)return;const enabled=$('telemetryPref_'+k).checked;telemetrySettingsBusy=true;
  try{accept(await bridge.setPreference({key:k,enabled}))}catch{}finally{telemetrySettingsBusy=false;telemetryRender()}
 };
 $('telemetryTest').onclick=async()=>{if(telemetrySettingsBusy)return;telemetrySettingsBusy=true;telemetryRender();try{accept(await bridge.testSignal())}catch{}finally{telemetrySettingsBusy=false;telemetryRender()}};
}
