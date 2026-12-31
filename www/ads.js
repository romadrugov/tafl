// Android banner, shared across the three home tabs.
let adsSlot=null,adsFrame=0,adsMeasureKey='',adsHeight=0,adsBusy=false,adsPending=false,adsLast='',adsFailed=false;
function adsBridge(){return window.Capacitor?.isNativePlatform?.()?window.Capacitor?.Plugins?.TaflAds:window.TAFL_WEB?.enabled?window.TAFL_WEB_ADS?.bridge()||null:null}
function adsVisible(el){return !!el&&!el.hidden&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'}
function adsHome(){
 if(document.documentElement.dataset.startup)return false;
 const nav=$('bottomNav');if(document.hidden||!adsVisible(nav))return false;
 if([...document.querySelectorAll('.modal,#ruleModal,[role="dialog"][aria-modal="true"]')].some(adsVisible))return false;
 if(adsVisible($('puzzlePage')))return adsVisible($('puzzleHubView'))&&!adsVisible($('puzzleMatchHeader'));
 if(adsVisible($('onlinePage')))return $('onlinePage').dataset.view==='hub';
 return adsVisible($('galleryStage'))&&!adsVisible($('setupStage'))&&!adsVisible($('game'));
}
function adsSchedule(){if(adsFrame)return;adsFrame=requestAnimationFrame(()=>{adsFrame=0;adsUpdate()})}
async function adsUpdate(){
 const bridge=adsBridge();if(!bridge||!adsSlot)return;
 if(adsBusy){adsPending=true;return}
 adsBusy=true;try{
  const nav=$('bottomNav'),home=adsHome()&&!adsFailed&&adsConsentAllowed!==false&&!billingOwned;
  if(!home){if(!adsSlot.hidden)adsSlot.hidden=true;if(adsLast!=='hidden'){adsLast='hidden';await bridge.placeBanner({visible:false})}return}
  if(adsSlot.parentElement!==nav.parentElement||adsSlot.nextElementSibling!==nav)nav.before(adsSlot);
  const width=Math.min(480,Math.floor(nav.getBoundingClientRect().width-20)),viewportWidth=document.documentElement.clientWidth;
  if(width<200||innerHeight<420){adsSlot.hidden=true;adsLast='hidden';await bridge.placeBanner({visible:false});return}
  const measureKey=width+':'+viewportWidth+':'+innerHeight;
  if(adsMeasureKey!==measureKey){const result=await bridge.measureBanner({width,viewportWidth});adsMeasureKey=measureKey;adsHeight=Number(result?.height)||0}
  if(!adsHome()||adsFailed||!adsHeight||billingOwned||adsConsentAllowed===false){adsSlot.hidden=true;adsLast='hidden';await bridge.placeBanner({visible:false});return}
  adsSlot.style.width=width+'px';adsSlot.style.height=adsHeight+'px';adsSlot.hidden=false;
  const rect=adsSlot.getBoundingClientRect();const data={visible:true,x:rect.left,y:rect.top,width:rect.width,height:rect.height,viewportWidth};const key=JSON.stringify(data);
  if(key!==adsLast){adsLast=key;await bridge.placeBanner(data)}
 }catch{adsFailed=true;adsSlot.hidden=true;try{await bridge.placeBanner({visible:false})}catch{}}finally{adsBusy=false;if(adsPending){adsPending=false;adsSchedule()}}
}
function initAds(){
 const bridge=adsBridge();if(!bridge)return;
 adsConsentAllowed=false;billingInit();adsInitConsent(bridge);
 adsSlot=document.createElement('div');adsSlot.id='homeAdSlot';adsSlot.hidden=true;adsSlot.setAttribute('aria-hidden','true');$('bottomNav').before(adsSlot);
 const observer=new MutationObserver(()=>adsSchedule());observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','data-view','class','aria-current']});
 window.addEventListener('resize',adsSchedule);document.addEventListener('visibilitychange',adsSchedule);window.addEventListener('scroll',adsSchedule,true);
 bridge.addListener('bannerUnavailable',()=>{adsFailed=true;adsSchedule();setTimeout(()=>{adsFailed=false;adsLast='';adsSchedule()},65000)});bridge.addListener('bannerResume',()=>{adsLast='';adsSchedule()});adsSchedule();
}

const adsUndoCopy={"Undo move?":{"ru":"Отменить ход?","es":"¿Deshacer jugada?"},"Watch an ad to undo your last move.":{"ru":"Посмотри рекламу, чтобы отменить последний ход.","es":"Mirá un anuncio para deshacer tu última jugada."},"Watch ad to undo":{"ru":"Смотреть рекламу для отмены","es":"Ver anuncio para deshacer"}};
function adsWord(k){return adsUndoCopy[k]?.[lang]||previewText(k)}
let adsUndoUsed=0,adsUndoPending=false;
function adsRestoreUndo(value){adsUndoUsed=Number.isSafeInteger(value)&&value>0?1:0}
function adsUndoNeedsAd(used,kind,hasRating,native,connected){return kind==='ai'&&!hasRating&&native&&connected&&used>=1}
function adsWarmUndo(){if(billingOwned)return;try{const b=adsBridge();if(b?.prepareRewarded)Promise.resolve(b.prepareRewarded()).catch(()=>{})}catch{}}
// Wait until the native ad has dismissed and the game has actually painted again.
async function adsAfterReturn(){
 const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 await frame();await frame();await new Promise(resolve=>setTimeout(resolve,220));await frame();
}
let adsUndoCancel=null;
function adsRequestUndo(){
 if(adsUndoPending||!historyAllowed()||undoIndex()<0||$('game').hidden)return;
 const bridge=adsBridge(),fromResult=!$('resultModal').hidden,owner=gameId,position=hist.at(-1);
 const stillCurrent=()=>gameId===owner&&hist.at(-1)===position&&!$('game').hidden;
 const apply=(visual=false)=>{if(!stillCurrent()||!historyAllowed()||undoIndex()<0)return;if(opponent==='ai')adsUndoUsed=1;if(fromResult)closeResult();undoMove(visual);adsWarmUndo()};
 if(!adsUndoNeedsAd(adsUndoUsed,opponent,!!matchRating,!!bridge?.showRewardedUndo&&adsConsentAllowed!==false&&!billingOwned,navigator.onLine!==false)){apply();return}
 const paused=!position.win;if(paused&&!pauseMatch())return;
 if(fromResult)closeResult();
 const cancel=()=>{if(!stillCurrent())return;if(fromResult)openResult()};
 showAction(adsWord('Undo move?'),adsWord('Watch an ad to undo your last move.'),[[adsWord('Watch ad to undo'),'primary',async()=>{
  if(adsUndoPending||!stillCurrent())return;
  adsUndoCancel=null;adsUndoPending=true;closeAction(true);
  let status='unavailable';
  try{status=(await bridge.showRewardedUndo())?.status||'unavailable'}catch{}
  try{await adsAfterReturn()}finally{adsUndoPending=false}
  if(!stillCurrent())return;
  if(status==='earned'||status==='unavailable'){
   if(paused)matchPaused=false;
   apply(true);
  }else{if(paused)resumeMatch();cancel();adsWarmUndo()}
 }],[t('cancel'),'',()=>closeAction()]]);
 $('closeAction').hidden=true;adsUndoCancel=cancel;
}

const adsHintCopy={"Get a hint":{"ru":"Получить подсказку","es":"Obtener una pista"},"Watch ad to get a hint":{"ru":"Смотреть рекламу за подсказку","es":"Ver anuncio para obtener una pista"},"Keep rating points":{"ru":"Сохранить рейтинговые очки","es":"Conservar puntos"},"Free hint":{"ru":"Бесплатная подсказка","es":"Pista gratis"},"No rating points for this puzzle":{"ru":"0 очков рейтинга за задачу","es":"0 puntos por este problema"},"Ad unavailable. Try again or use a free hint.":{"ru":"Реклама недоступна. Попробуй снова или возьми бесплатную подсказку.","es":"Anuncio no disponible. Reintentá o usá una pista gratis."},"One rewarded hint keeps rating points. A free hint makes the result worth zero points. Failure or skipping without a free hint counts as a loss. Restarting makes the attempt unrated.":{"ru":"Одна подсказка за рекламу сохраняет рейтинг. Бесплатная подсказка даёт ноль очков. Поражение или пропуск без бесплатной подсказки снижают рейтинг. Перезапуск отменяет рейтинг попытки.","es":"Una pista con anuncio conserva la puntuación. Una pista gratis deja el resultado en cero puntos. Fallar o saltar sin pista gratis cuenta como derrota. Reiniciar deja el intento sin puntuación."}};
function adsHintWord(k){return adsHintCopy[k]?.[lang]||previewText(k)}
let adsHintPending=false;
function adsHintEligible(s){return !!(s?.procedural&&s.ratedEligible&&!s.ratedSettled&&!s.assisted&&!s.freeHintUsed&&!s.rewardedHintUsed&&!proceduralStore.restartIds.includes(s.p.id)&&!Object.hasOwn(proceduralStore.ledger,s.p.id))}
function adsRequestHint(message=''){
 const s=puzzleSession;if(adsHintPending||!s||s.locked||s.finished||!puzzleCanReveal(s))return;
 if(!s.procedural||!s.ratedEligible||s.ratedSettled||s.freeHintUsed||s.assisted){puzzleReveal();return}
 if(billingOwned&&adsHintEligible(s)){puzzleReveal(true);return}
 const bridge=adsBridge(),canReward=adsHintEligible(s)&&!!bridge?.showRewardedHint&&adsConsentAllowed!==false&&navigator.onLine!==false;
 const stillCurrent=()=>puzzleSession===s&&!$('puzzlePage').hidden&&!s.finished;
 const buttons=[];
 if(canReward)buttons.push([adsHintWord('Watch ad to get a hint'),'primary',async()=>{
  if(adsHintPending||!stillCurrent()||!adsHintEligible(s))return;
  adsHintPending=true;s.locked=true;closeAction(true);renderPuzzle();
  let status='unavailable';
  try{status=(await bridge.showRewardedHint())?.status||'unavailable'}catch{}
  try{await adsAfterReturn()}finally{adsHintPending=false;s.locked=false}
  if(!stillCurrent())return;
  if(status==='earned'){puzzleReveal(true)}
  else{renderPuzzle();if(status==='unavailable'||status==='busy')adsRequestHint('Ad unavailable. Try again or use a free hint.')}
  adsWarmUndo();
 }]);
 buttons.push([adsHintWord('Free hint'),'adsFreeHint',()=>{closeAction();if(stillCurrent())puzzleReveal()}],[t('cancel'),'',()=>closeAction()]);
 showAction(adsHintWord('Get a hint'),typeof message==='string'&&message?adsHintWord(message):'',buttons);
 $('actionModal').classList.add('adsHintDialog');$('closeAction').hidden=true;
 const nodes=$('actionButtons').querySelectorAll('button');
 for(const [i,label] of [[canReward?0:-1,'Keep rating points'],[canReward?1:0,'No rating points for this puzzle']]){
  if(i<0)continue;const sub=document.createElement('small');sub.textContent=adsHintWord(label);nodes[i].append(sub);
 }
}

// Count only completed distinct puzzles. Persist the pacing locally, not in player ratings.
const ADS_PACING_KEY='tafl.ads.pacing.v1',ADS_PUZZLES_EVERY=5,ADS_INTERSTITIAL_GAP=300000;
let adsInterstitialPending=false;
function adsReadPacing(){try{const x=JSON.parse(localStorage.getItem(ADS_PACING_KEY)||'{}');return {count:Math.max(0,Math.min(ADS_PUZZLES_EVERY,Number.isInteger(x.count)?x.count:0)),last:Number.isFinite(x.last)?x.last:0,seen:Array.isArray(x.seen)?x.seen.filter(v=>typeof v==='string').slice(-2000):[]}}catch{return {count:0,last:0,seen:[]}}}
function adsWritePacing(s){try{localStorage.setItem(ADS_PACING_KEY,JSON.stringify(s))}catch{}}
function adsCountPuzzle(s){if(!s?.procedural||s.dailyDay!=null||!s.finished||!s.p?.id)return;const p=adsReadPacing();if(p.seen.includes(s.p.id))return;p.seen.push(s.p.id);p.seen=p.seen.slice(-2000);p.count=Math.min(ADS_PUZZLES_EVERY,p.count+1);adsWritePacing(p)}
function adsInterstitialDue(placement,p){const since=Date.now()-p.last;if(since>=0&&since<ADS_INTERSTITIAL_GAP)return false;return placement==='games'||placement==='puzzles'&&p.count>=ADS_PUZZLES_EVERY}
function adsWarmInterstitial(){if(billingOwned)return;try{const b=adsBridge();if(b?.prepareInterstitial)Promise.resolve(b.prepareInterstitial()).catch(()=>{})}catch{}}
function adsBetween(placement,stillCurrent,proceed){
 if(adsInterstitialPending||adsUndoPending||adsHintPending)return;
 const bridge=adsBridge(),p=adsReadPacing();
 if(billingOwned||!bridge?.showInterstitial||adsConsentAllowed===false||navigator.onLine===false||!adsInterstitialDue(placement,p)){if(stillCurrent())proceed();adsWarmInterstitial();return}
 adsInterstitialPending=true;
 return (async()=>{
  let result;
  try{result=await bridge.showInterstitial({placement})}catch{}
  if(result?.status==='shown'){const current=adsReadPacing();current.last=Date.now();if(placement==='puzzles')current.count=0;adsWritePacing(current);await adsAfterReturn()}
  adsInterstitialPending=false;if(stillCurrent())proceed();adsWarmInterstitial();
 })();
}

let adsConsentAllowed=null,adsPrivacyRequired=false,adsPrivacyPending=false;
function adsPrivacyWord(k){const copy={'Ad privacy choices':{ru:'Конфиденциальность рекламы',es:'Privacidad de anuncios'},'Privacy options unavailable. Try again later.':{ru:'Настройки конфиденциальности недоступны. Попробуй позже.',es:'Opciones de privacidad no disponibles. Intentá más tarde.'}};return copy[k]?.[lang]||previewText(k)}
function adsRenderPrivacy(){const button=$('settingsAdPrivacy');if(!button)return;button.hidden=!adsPrivacyRequired;button.disabled=adsPrivacyPending;$('settingsAdPrivacyLabel').textContent=adsPrivacyWord('Ad privacy choices')}
function adsAcceptConsentState(state){if(!state)return;const allowed=state.canRequestAds===true;adsPrivacyRequired=state.privacyRequired===true;if(adsConsentAllowed!==allowed){adsConsentAllowed=allowed;adsLast='';adsFailed=false;adsSchedule()}adsRenderPrivacy();if(allowed){adsWarmUndo();adsWarmInterstitial()}}
function adsInitConsent(bridge){
 const button=$('settingsAdPrivacy');if(button)button.onclick=async()=>{
  if(adsPrivacyPending)return;adsPrivacyPending=true;adsRenderPrivacy();
  try{const result=await bridge.showPrivacyOptions();adsAcceptConsentState(result);if(result?.status==='error')showAction(adsPrivacyWord('Ad privacy choices'),adsPrivacyWord('Privacy options unavailable. Try again later.'),[[t('close'),'',()=>closeAction()]])}
  catch{showAction(adsPrivacyWord('Ad privacy choices'),adsPrivacyWord('Privacy options unavailable. Try again later.'),[[t('close'),'',()=>closeAction()]])}
  finally{adsPrivacyPending=false;adsRenderPrivacy()}
 };
 try{Promise.resolve(bridge.addListener('consentState',adsAcceptConsentState)).catch(()=>{});Promise.resolve(bridge.startConsent()).then(adsAcceptConsentState).catch(()=>{})}catch{}
}

const billingWords={"Remove ads":{"ru":"Убрать рекламу","es":"Quitar anuncios"},"Ads removed":{"ru":"Реклама отключена","es":"Sin anuncios"},"Restore purchases":{"ru":"Восстановить покупки","es":"Restaurar compras"},"One-time purchase. No banners or video ads, free undo and one rated hint per puzzle.":{"ru":"Разовая покупка. Без баннеров и видеорекламы, бесплатная отмена хода и одна рейтинговая подсказка за задачу.","es":"Compra única. Sin banners ni videos, deshacer gratis y una pista con puntuación por problema."},"Purchase unavailable":{"ru":"Покупка недоступна","es":"Compra no disponible"},"Payment pending":{"ru":"Ожидается оплата","es":"Pago pendiente"},"No purchase found":{"ru":"Покупка не найдена","es":"No se encontró ninguna compra"},"Purchase restored":{"ru":"Покупка восстановлена","es":"Compra restaurada"}};
let billingTestAllowed=false;
let billingOwned=false,billingPrice='',billingReady=false,billingPending=false,billingMessage='';
let billingServerMode=false,billingServerSessionSent=null,billingRecovery=null,billingLastAuthAttempt=0,billingInitialized=false;
async function billingRecover(force=false){
 if(!billingServerMode||navigator.onLine===false||document.hidden||accountBusy||accountDeleting||accountResetting||billingRecovery)return;
 const current=onlineSession||onlineStored();
 if(!current?.access_token||!current.refresh_token)return; // never create an account merely on reconnect
 const needsAuth=force||!Number.isFinite(current.expires_at)||current.expires_at<=Date.now()/1000+90;
 if(needsAuth&&Date.now()-billingLastAuthAttempt<30000)return;
 if(needsAuth)billingLastAuthAttempt=Date.now();
 billingRecovery=(async()=>{
  try{
   if(needsAuth){
    const refreshed=await onlineAuth(force);
    const latest=onlineSession||onlineStored();
    if(accountBusy||accountDeleting||accountResetting||latest?.access_token!==refreshed?.access_token)return;
   }
   billingSessionChanged();
   const bridge=billingBridge();
   if(bridge?.serverRefresh)await bridge.serverRefresh();
  }catch{}
 })();
 try{await billingRecovery}finally{billingRecovery=null}
}
function billingSessionChanged(){
 if(!billingServerMode)return;
 const bridge=billingBridge(),session=onlineSession||onlineStored();
 const token=typeof session?.access_token==='string'?session.access_token:'';
 if(!bridge?.setServerSession||token===billingServerSessionSent)return;
 billingServerSessionSent=token;
 Promise.resolve(bridge.setServerSession({accessToken:token})).then(state=>{if(billingServerSessionSent===token)billingAccept(state)}).catch(()=>{if(billingServerSessionSent===token)billingServerSessionSent=null});
}

function billingWord(k){return billingWords[k]?.[lang]||previewText(k)}
function billingBridge(){return window.Capacitor?.isNativePlatform?.()?window.Capacitor?.Plugins?.TaflBilling:null}
const premiumCopy={
 en:['Premium','Active','One-time purchase','No ads','Play without banners or video ads.','Free undo','Undo moves in eligible offline games without watching ads.','Rated hints','One rated hint per puzzle without a video ad.','Purchase in the Android app. Web checkout and purchase verification are not available yet.'],
 ru:['Премиум','Активен','Разовая покупка','Без рекламы','Играйте без баннеров и видеорекламы.','Отмена хода','Отменяйте ходы в доступных офлайн-играх без рекламы.','Рейтинговые подсказки','Одна рейтинговая подсказка на задачу без видеорекламы.','Покупка доступна в приложении Android. Оплата и проверка покупки в веб-версии пока недоступны.'],
 es:['Premium','Activo','Compra única','Sin anuncios','Juega sin banners ni anuncios de video.','Deshacer gratis','Deshaz movimientos en partidas sin conexión compatibles sin anuncios.','Pistas con puntuación','Una pista con puntuación por problema sin video.','Compra en la app de Android. El pago y la verificación web aún no están disponibles.'],
 de:['Premium','Aktiv','Einmaliger Kauf','Keine Werbung','Spiele ohne Banner und Videowerbung.','Kostenlos rückgängig','Züge in geeigneten Offline-Partien ohne Werbung zurücknehmen.','Gewertete Hinweise','Ein gewerteter Hinweis pro Aufgabe ohne Video.','Kauf in der Android-App. Web-Zahlung und Kaufprüfung noch nicht verfügbar.'],
 fr:['Premium','Actif','Achat unique','Sans publicité','Jouez sans bannières ni vidéos publicitaires.','Annulation gratuite','Annulez des coups hors ligne compatibles sans publicité.','Indices avec classement','Un indice avec classement par énigme sans vidéo.','Achat dans l’application Android. Paiement et vérification web indisponibles pour le moment.'],
 sv:['Premium','Aktiv','Engångsköp','Ingen reklam','Spela utan banners eller videoreklam.','Ångra gratis','Ångra drag i kompatibla offlinespel utan reklam.','Rankade ledtrådar','En rankad ledtråd per pussel utan video.','Köp i Android-appen. Webbköp och verifiering är ännu inte tillgängliga.'],
 nb:['Premium','Aktiv','Engangskjøp','Ingen annonser','Spill uten bannere eller videoannonser.','Angre gratis','Angre trekk i støttede offlinepartier uten annonser.','Rangerte hint','Ett rangert hint per oppgave uten video.','Kjøp i Android-appen. Nettbetaling og verifisering er ikke tilgjengelig ennå.'],
 da:['Premium','Aktiv','Engangskøb','Ingen reklamer','Spil uden bannere eller videoreklamer.','Fortryd gratis','Fortryd træk i understøttede offlinespil uden reklamer.','Ratede hints','Ét ratet hint pr. opgave uden video.','Køb i Android-appen. Webbetaling og verifikation er endnu ikke tilgængelige.'],
 pl:['Premium','Aktywny','Jednorazowy zakup','Bez reklam','Graj bez banerów i reklam wideo.','Darmowe cofanie','Cofaj ruchy w obsługiwanych grach offline bez reklam.','Podpowiedzi rankingowe','Jedna podpowiedź rankingowa na zadanie bez wideo.','Zakup w aplikacji Android. Płatności i weryfikacja w sieci nie są jeszcze dostępne.'],
 uk:['Преміум','Активний','Одноразова покупка','Без реклами','Грайте без банерів і відеореклами.','Скасування ходу','Скасовуйте ходи в доступних офлайн-іграх без реклами.','Рейтингові підказки','Одна рейтингова підказка на задачу без відео.','Покупка в застосунку Android. Оплата і перевірка покупки у вебверсії поки недоступні.']
};
function premiumText(){return premiumCopy[lang]||premiumCopy.en}
function premiumCrown(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','premiumCrown');
 svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.innerHTML='<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" /><path d="M5 21h14" />';
 return svg;
}
function renderPremiumInfo(root){
 const c=premiumText();root.replaceChildren();
 const node=(tag,cls,txt)=>{const x=document.createElement(tag);x.className=cls;if(txt)x.textContent=txt;return x};
 const icon=markup=>{const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');svg.innerHTML=markup;return svg};
 const hero=node('div','premiumHero'),mark=node('div','premiumMark');mark.append(premiumCrown());hero.append(mark,node('strong','premiumBrand','Tafl Club Premium'),node('span','premiumPlan',billingOwned?c[1]:c[2]));root.append(hero);
 const list=node('div','premiumBenefits');for(const [i,path] of [[3,'<path d="M12 17v4" /><path d="M17 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 1.184-1.826" /><path d="m2 2 20 20" /><path d="M8 21h8" /><path d="M8.656 3H20a2 2 0 0 1 2 2v10a2 2 0 0 1-.293 1.042" />'],[5,'<path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />'],[7,'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" />']]){const row=node('div','premiumBenefit'),mark=node('span','premiumBenefitIcon'),copy=node('div','premiumBenefitCopy');mark.append(icon(path));copy.append(node('strong','',c[i]),node('small','',c[i+1]));row.append(mark,copy);list.append(row)}root.append(list);
 // The browser has no store purchase; show the plan note there instead.
 if(!billingBridge()){const note=node('div','premiumNote',c[9]);note.setAttribute('role','note');root.append(note);return}
 const manage=node('button','primary',billingWord(billingOwned?'Ads removed':'Remove ads')+(!billingOwned&&billingPrice?' · '+billingPrice:''));
 manage.type='button';manage.onclick=billingDialog;manage.disabled=billingPending;root.append(manage);
}
function billingRender(){const b=$('settingsRemoveAds');if(!b)return;const web=!!billingBridge()||window.TAFL_WEB?.enabled===true;b.hidden=!web;const content=document.querySelector?.('#guideScroll .premiumContent');if(content)renderPremiumInfo(content);b.disabled=billingPending;$('settingsRemoveAdsLabel').textContent=web?premiumText()[0]:billingWord(billingOwned?'Ads removed':'Remove ads');$('settingsRemoveAdsValue').textContent=web?(billingOwned?premiumText()[1]:''):(billingOwned?'✓':billingPrice);if(web&&b.querySelector('svg')&&!b.querySelector('.premiumCrown')){const crown=premiumCrown();crown.classList.add('settingsIcon');b.querySelector('svg').replaceWith(crown)}}
function billingAccept(state){if(!state)return;billingTestAllowed=state.qaAllowed===true;billingServerMode=state.serverMode===true;const changed=billingOwned!==(state.owned===true);billingOwned=state.owned===true;billingPrice=typeof state.price==='string'?state.price:'';billingReady=state.available===true;billingPending=state.busy===true;billingMessage=state.status||'';if(changed){adsLast='';adsFailed=false;adsSchedule();try{Promise.resolve(adsBridge()?.entitlementChanged()).catch(()=>{})}catch{}}billingRender();billingSessionChanged();if(state.serverAuthRequired===true)billingRecover(true);if(!billingPending&&!$('actionModal').hidden&&$('actionModal').classList.contains('billingDialog'))billingDialog()}
function billingDialog(){
 const bridge=billingBridge();if(!bridge||billingPending)return;const buttons=[];
 if(!billingOwned&&billingReady&&billingPrice)buttons.push([billingWord('Remove ads')+' · '+billingPrice,'primary',async()=>{billingPending=true;billingRender();closeAction();try{billingAccept(await bridge.buy())}catch{billingPending=false;billingMessage='error';billingRender()}}]);
 buttons.push([billingWord('Restore purchases'),'adsFreeHint',async()=>{billingPending=true;billingRender();closeAction();try{billingAccept(await bridge.restore());if(!$('settingsModal').hidden)billingDialog()}catch{billingPending=false;billingMessage='error';billingRender();billingDialog()}}],[t('cancel'),'',()=>closeAction()]);
 const messages={pending:'Payment pending',empty:'No purchase found',restored:'Purchase restored',error:'Purchase unavailable',setup:'Purchase unavailable',unavailable:'Purchase unavailable'};
 const desc=billingWord('One-time purchase. No banners or video ads, free undo and one rated hint per puzzle.')+(messages[billingMessage]?'\n\n'+billingWord(messages[billingMessage]):!billingOwned&&!billingReady?'\n\n'+billingWord('Purchase unavailable'):'');
 showAction(billingWord(billingOwned?'Ads removed':'Remove ads'),desc,buttons);$('actionModal').classList.add('billingDialog');$('closeAction').hidden=true;
}
function billingInit(){const bridge=billingBridge();if(!bridge||billingInitialized)return;billingInitialized=true;window.addEventListener('online',()=>billingRecover());document.addEventListener('visibilitychange',()=>{if(!document.hidden)billingRecover()});const b=$('settingsRemoveAds');if(b)b.onclick=()=>{if(window.openPremiumPage)window.openPremiumPage();else billingDialog();billingRecover();try{Promise.resolve(bridge.refresh()).then(billingAccept).catch(()=>{})}catch{}};billingRender();try{Promise.resolve(bridge.addListener('billingState',billingAccept)).catch(()=>{});Promise.resolve(bridge.refresh()).then(billingAccept).catch(()=>{})}catch{}}

/* Deliberately hidden test gesture; the native billing plugin enforces eligibility. */
function billingBindTestPremium(version){
 if(!billingBridge()?.toggleTestPremium)return;
 version.dataset.qaPremium='true';version.setAttribute('aria-live','polite');
 let timer=null,feedback=null,start=null,inFlight=false;const original=version.textContent;
 const cancel=()=>{if(timer!==null)clearTimeout(timer);timer=null;start=null};
 version.addEventListener('pointerdown',ev=>{
  if(!billingTestAllowed||inFlight||ev.button!==0||ev.isPrimary===false)return;
  cancel();start={x:ev.clientX,y:ev.clientY,id:ev.pointerId};
  timer=setTimeout(async()=>{
   timer=null;start=null;if(!version.isConnected||!billingTestAllowed||inFlight)return;inFlight=true;
   try{
    const state=await billingBridge().toggleTestPremium();billingAccept(state);
    const on=state.qaEnabled===true,real=state.realOwned===true;
    const messages={en:['Test premium enabled','Test premium disabled','Test premium disabled · purchase active'],ru:['Тестовый премиум включён','Тестовый премиум выключен','Тестовый премиум выключен · покупка активна'],es:['Premium de prueba activado','Premium de prueba desactivado','Premium de prueba desactivado · compra activa']};
    version.textContent=(messages[lang]||messages.en)[on?0:real?2:1];
    clearTimeout(feedback);feedback=setTimeout(()=>{version.textContent=original},2000)
   }catch{}finally{inFlight=false}
  },800);
 });
 version.addEventListener('pointermove',ev=>{if(start&&ev.pointerId===start.id&&Math.hypot(ev.clientX-start.x,ev.clientY-start.y)>10)cancel()});
 for(const event of ['pointerup','pointercancel','pointerleave','lostpointercapture'])version.addEventListener(event,cancel);
 version.addEventListener('contextmenu',ev=>{if(billingTestAllowed)ev.preventDefault()});
}
