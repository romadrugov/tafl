// First-run state is captured BEFORE initProfile writes a profile. Native only.
const STARTUP_KEY='tafl.startup.v1';
let startupNative=false,startupActive=false,startupReady=false,startupServicesStarted=false,startupPendingTimer=0;
const startupWords={
 en:["One board. Two armies. One king.","Sign in to sync your progress and play online.",'Sign in with Google','Continue without an account',"Continue without an account?","Your progress will not sync across devices. You can sign in later in Settings.","Go back","Continue as guest"],
 ru:["Одна доска. Две армии. Один король.","Войди, чтобы синхронизировать прогресс и играть онлайн.",'Войти через Google','Продолжить без аккаунта',"Продолжить без аккаунта?","Прогресс не будет синхронизироваться между устройствами. Ты сможешь войти позже в настройках.","Назад","Играть без аккаунта"],
 es:["Un tablero. Dos ejércitos. Un rey.","Ingresá para sincronizar tu progreso y jugar en línea.",'Ingresar con Google','Continuar sin una cuenta',"¿Continuar sin una cuenta?","Tu progreso no se sincronizará entre dispositivos. Podés ingresar más adelante en Ajustes.","Volver","Jugar como invitado"],
 de:["Ein Brett. Zwei Armeen. Ein König.","Melde dich an, um deinen Fortschritt zu synchronisieren und online zu spielen.",'Mit Google anmelden','Ohne Konto fortfahren',"Ohne Konto fortfahren?","Dein Fortschritt wird nicht zwischen Geräten synchronisiert. Du kannst dich später in den Einstellungen anmelden.","Zurück","Als Gast spielen"],
 fr:["Un plateau. Deux armées. Un roi.","Connecte-toi pour synchroniser ta progression et jouer en ligne.",'Se connecter avec Google','Continuer sans compte',"Continuer sans compte ?","Ta progression ne sera pas synchronisée entre tes appareils. Tu pourras te connecter plus tard dans les paramètres.","Retour","Jouer en invité"],
 sv:["Ett bräde. Två arméer. En kung.","Logga in för att synkronisera dina framsteg och spela online.",'Logga in med Google','Fortsätt utan konto',"Fortsätta utan konto?","Dina framsteg synkroniseras inte mellan enheter. Du kan logga in senare i inställningarna.","Tillbaka","Spela som gäst"],
 nb:["Ett brett. To hærer. Én konge.","Logg inn for å synkronisere fremgangen din og spille på nett.",'Logg inn med Google','Fortsett uten konto',"Fortsette uten konto?","Fremgangen din synkroniseres ikke mellom enheter. Du kan logge inn senere i innstillingene.","Tilbake","Spill som gjest"],
 da:["Ét bræt. To hære. Én konge.","Log ind for at synkronisere dine fremskridt og spille online.",'Log ind med Google','Fortsæt uden konto',"Fortsætte uden konto?","Dine fremskridt synkroniseres ikke mellem enheder. Du kan logge ind senere i indstillingerne.","Tilbage","Spil som gæst"],
 pl:["Jedna plansza. Dwie armie. Jeden król.","Zaloguj się, aby synchronizować postępy i grać online.",'Zaloguj się przez Google','Kontynuuj bez konta',"Kontynuować bez konta?","Twoje postępy nie będą synchronizowane między urządzeniami. Możesz zalogować się później w ustawieniach.","Wróć","Graj jako gość"],
 uk:["Одна дошка. Дві армії. Один король.","Увійди, щоб синхронізувати прогрес і грати онлайн.",'Увійти через Google','Продовжити без акаунта',"Продовжити без акаунта?","Прогрес не синхронізуватиметься між пристроями. Ти зможеш увійти пізніше в налаштуваннях.","Назад","Грати як гість"]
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
 if($('startupGuestDialog').open)$('startupGuestDialog').close();clearTimeout(startupPendingTimer);startupActive=false;try{localStorage.setItem(STARTUP_KEY,'done')}catch{}
 $('startupActions').hidden=true;delete document.documentElement.dataset.startup;applyAppearance();
 for(const node of document.body.children)if(node.dataset?.startupInert==='1'){node.inert=false;delete node.dataset.startupInert}
 startupServices();adsSchedule();pushRoutePump()
}
function startupSync(){
 if(!startupReady||!startupActive)return;
 if(accountLinked()&&!accountBusy){startupFinish();return}
 const words=startupWords[lang]||startupWords.en,pending=accountPending();
 $('startupTagline').textContent=words[0];$('startupIntro').textContent=words[1];$('startupGoogleText').textContent=words[2];$('startupGuest').textContent=words[3];
 $('startupGuestTitle').textContent=words[4];$('startupGuestWarning').textContent=words[5];$('startupGuestBack').textContent=words[6];$('startupGuestConfirm').textContent=words[7];
 $('startupGoogle').disabled=accountBusy||!!pending;$('startupGuest').disabled=accountBusy;$('startupCancel').hidden=!pending||accountBusy;$('startupCancel').textContent=aw('cancelFlow');
 const message=pending?aw('waiting'):accountBusy?'':accountMessage?aw(accountMessage)||cw(accountMessage):'';
 $('startupStatus').textContent=message||'';$('startupStatus').hidden=!message;
 clearTimeout(startupPendingTimer);if(pending)startupPendingTimer=setTimeout(startupSync,Math.max(500,600100-(Date.now()-pending.created)))
}
function startupBack(){
 if(!startupActive)return false;
 if($('startupGuestDialog').open){$('startupGuestDialog').close();return true}
 if(!accountBusy&&accountPending()){accountClearPending();accountMessage='';accountRender()}
 return true
}
function startupShowWelcome(){
 for(const node of document.body.children)if(node.id!=='startupScreen'&&!['SCRIPT','STYLE','LINK'].includes(node.tagName)&&!node.inert){node.inert=true;node.dataset.startupInert='1'}
 $('startupGoogle').onclick=()=>{if(!accountBusy&&!accountPending())accountBegin('login')};
 $('startupGuest').onclick=()=>{if(accountBusy)return;$('startupGuestDialog').showModal()};
 $('startupGuestBack').onclick=()=>$('startupGuestDialog').close();
 $('startupGuestConfirm').onclick=()=>{if(accountBusy)return;accountClearPending();accountMessage='';startupFinish()};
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
