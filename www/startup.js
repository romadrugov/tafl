// First-run state is captured BEFORE initProfile writes a profile. Native only.
const STARTUP_KEY='tafl.startup.v1';
let startupNative=false,startupActive=false,startupReady=false,startupServicesStarted=false,startupPendingTimer=0;
const startupWords={
 en:['An ancient game of kings and warriors.','Sign in to sync your progress and play with friends.','Sign in with Google','Continue without an account'],
 ru:['Древняя игра королей и воинов.','Войди, чтобы синхронизировать прогресс и играть с друзьями.','Войти через Google','Продолжить без аккаунта'],
 es:['Un antiguo juego de reyes y guerreros.','Ingresá para sincronizar tu progreso y jugar con amigos.','Ingresar con Google','Continuar sin una cuenta'],
 de:['Ein altes Spiel der Könige und Krieger.','Melde dich an, um deinen Fortschritt zu synchronisieren und mit Freunden zu spielen.','Mit Google anmelden','Ohne Konto fortfahren'],
 fr:['Un jeu ancien de rois et de guerriers.','Connecte-toi pour synchroniser ta progression et jouer avec tes amis.','Se connecter avec Google','Continuer sans compte'],
 sv:['Ett uråldrigt spel för kungar och krigare.','Logga in för att synkronisera dina framsteg och spela med vänner.','Logga in med Google','Fortsätt utan konto'],
 nb:['Et eldgammelt spill for konger og krigere.','Logg inn for å synkronisere fremgangen din og spille med venner.','Logg inn med Google','Fortsett uten konto'],
 da:['Et gammelt spil for konger og krigere.','Log ind for at synkronisere dine fremskridt og spille med venner.','Log ind med Google','Fortsæt uden konto'],
 pl:['Starożytna gra królów i wojowników.','Zaloguj się, aby synchronizować postępy i grać ze znajomymi.','Zaloguj się przez Google','Kontynuuj bez konta'],
 uk:['Стародавня гра королів і воїнів.','Увійди, щоб синхронізувати прогрес і грати з друзями.','Увійти через Google','Продовжити без акаунта']
};
function startupPrepare(){
 startupNative=accountNative();if(!startupNative){delete document.documentElement.dataset.startup;return}
 document.documentElement.dataset.startup='boot';
 try{
  const state=localStorage.getItem(STARTUP_KEY);
  // Existing installations are not interrupted on upgrade. Pending survives process death during OAuth.
  startupActive=state==='pending'||(!state&&!localStorage.getItem(PROFILE_KEY)&&!onlineStored()&&!readResults().length&&!savedGames().length);
  localStorage.setItem(STARTUP_KEY,startupActive?'pending':'done');
 }catch{startupActive=false}
}
function startupServices(){
 if(startupServicesStarted)return;startupServicesStarted=true;initPush();initAds();if(typeof initTelemetrySettings==='function')initTelemetrySettings()
}
function startupFinish(){
 clearTimeout(startupPendingTimer);startupActive=false;try{localStorage.setItem(STARTUP_KEY,'done')}catch{}
 $('startupActions').hidden=true;delete document.documentElement.dataset.startup;applyAppearance();
 for(const node of document.body.children)if(node.dataset?.startupInert==='1'){node.inert=false;delete node.dataset.startupInert}
 startupServices();adsSchedule();pushRoutePump()
}
function startupSync(){
 if(!startupReady||!startupActive)return;
 if(accountLinked()&&!accountBusy){startupFinish();return}
 const words=startupWords[lang]||startupWords.en,pending=accountPending();
 $('startupTagline').textContent=words[0];$('startupIntro').textContent=words[1];$('startupGoogleText').textContent=words[2];$('startupGuest').textContent=words[3];
 $('startupGoogle').disabled=accountBusy||!!pending;$('startupGuest').disabled=accountBusy;$('startupCancel').hidden=!pending||accountBusy;$('startupCancel').textContent=aw('cancelFlow');
 const message=accountBusy||pending?aw('waiting'):accountMessage?aw(accountMessage)||cw(accountMessage):'';
 $('startupStatus').textContent=message||'';$('startupStatus').hidden=!message;
 clearTimeout(startupPendingTimer);if(pending)startupPendingTimer=setTimeout(startupSync,Math.max(500,600100-(Date.now()-pending.created)))
}
function startupBack(){
 if(!startupActive)return false;
 if(!accountBusy&&accountPending()){accountClearPending();accountMessage='';accountRender()}
 return true
}
function startupShowWelcome(){
 for(const node of document.body.children)if(node.id!=='startupScreen'&&!['SCRIPT','STYLE','LINK'].includes(node.tagName)&&!node.inert){node.inert=true;node.dataset.startupInert='1'}
 $('startupGoogle').onclick=()=>{if(!accountBusy&&!accountPending())accountBegin('login')};
 $('startupGuest').onclick=()=>{if(accountBusy)return;accountClearPending();accountMessage='';startupFinish()};
 $('startupCancel').onclick=()=>{if(accountBusy)return;accountClearPending();accountMessage='';accountRender()};
 $('startupActions').hidden=false;document.documentElement.dataset.startup='welcome';applyAppearance();adsSchedule();startupSync()
}
function startupStart(){
 startupReady=true;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)startupSync()});
 if(!startupActive){if(document.documentElement.dataset.startup){delete document.documentElement.dataset.startup;applyAppearance()}startupServices();return}
 startupShowWelcome()
}
function startupAfterLogout(){
 if(!startupReady||!startupNative||accountLinked())return;
 startupActive=true;try{localStorage.setItem(STARTUP_KEY,'pending')}catch{}
 // Leave settings behind; do not route notifications belonging to the previous account.
 pushPending=null;clearTimeout(pushRouteTimer);
 settingsReturnProfile=null;settingsView='main';$('settingsModal').hidden=true;$('settingsMain').hidden=false;$('profileSettings').hidden=true;$('pushSettings').hidden=true;$('privacySettings').hidden=true;
 if(!$('statsPage').hidden)closeProfile();
 startupShowWelcome()
}
