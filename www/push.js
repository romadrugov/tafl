// Native FCM registration, per-installation preferences, foreground presence and safe deep links.
const pushWords={
 en:{title:'Notifications',enable:'Enable notifications',copy:'Copy test token',off:'Not enabled',ready:'Notifications enabled',waiting:'Registering…',denied:'Allow notifications in Android settings.',error:'Registration failed. Try again.',received:'Notification received',copied:'Token copied',copyError:'Could not copy token',games:'Game moves and results',invitations:'Game invitations',friends:'Friend requests',serverPending:'Connect to online play to receive game notifications.',serverError:'Device registration will be retried.'},
 ru:{title:'Уведомления',enable:'Включить уведомления',copy:'Копировать тестовый токен',off:'Не включены',ready:'Уведомления включены',waiting:'Регистрация…',denied:'Разреши уведомления в настройках Android.',error:'Не удалось зарегистрировать устройство. Попробуй ещё раз.',received:'Уведомление получено',copied:'Токен скопирован',copyError:'Не удалось скопировать токен',games:'Ходы и завершение партий',invitations:'Приглашения в игру',friends:'Запросы в друзья',serverPending:'Открой онлайн-режим для получения игровых уведомлений.',serverError:'Регистрация устройства будет повторена.'},
 es:{title:'Notificaciones',enable:'Activar notificaciones',copy:'Copiar token de prueba',off:'Desactivadas',ready:'Notificaciones activadas',waiting:'Registrando…',denied:'Permití las notificaciones en los ajustes de Android.',error:'No se pudo registrar. Intentá de nuevo.',received:'Notificación recibida',copied:'Token copiado',copyError:'No se pudo copiar el token',games:'Jugadas y resultados',invitations:'Invitaciones a jugar',friends:'Solicitudes de amistad',serverPending:'Abrí el modo en línea para recibir notificaciones.',serverError:'Se volverá a intentar registrar el dispositivo.'}
};
const pn=k=>(pushWords[lang]||pushWords.en)[k],PUSH_INSTALL='tafl.push.install.v1',PUSH_PREFS='tafl.push.prefs.v1',PUSH_FIRST='tafl.push.first.v1';
let pushPermission=false,pushToken='',pushState='off',pushDetail='',pushListeners=false,pushTimer=null,pushTask=null,pushSyncTask=null,pushRegistered='',pushServerError=false,pushLastPresence='',pushLastAt=0,pushPackage='',pushSignout=false,pushPending=null,pushRouteTimer=null;
function pushPlugin(){return window.Capacitor?.isNativePlatform?.()?window.Capacitor?.Plugins?.PushNotifications:null}
function pushInstall(){let v;try{v=JSON.parse(localStorage.getItem(PUSH_INSTALL)||'null')}catch{}if(v?.installation&&/^[0-9a-f]{64}$/.test(v.proof))return v;v={installation:crypto.randomUUID(),proof:[...crypto.getRandomValues(new Uint8Array(32))].map(n=>n.toString(16).padStart(2,'0')).join('')};localStorage.setItem(PUSH_INSTALL,JSON.stringify(v));return v}
function pushPrefs(){let v;try{v=JSON.parse(localStorage.getItem(PUSH_PREFS)||'{}')}catch{}return {enabled:v?.enabled!==false,games:v?.games!==false,invitations:v?.invitations!==false,friends:v?.friends!==false,streak:v?.streak!==false}}
function pushRender(){const root=$('pushSettings');if(!root)return;$('settingsNotifications').hidden=!pushPlugin();if(!pushPlugin()||root.hidden)return;const prefs=pushPrefs();$('pushTitle').textContent=pn('title');$('pushMaster').checked=prefs.enabled&&pushPermission;$('pushMaster').disabled=pushState==='waiting';$('pushCategories').hidden=false;for(const k of ['games','invitations','friends']){$('pushLabel_'+k).textContent=pn(k);$('pushPref_'+k).checked=prefs.enabled&&prefs[k];$('pushPref_'+k).disabled=!prefs.enabled||!pushToken}$('pushLabel_streak').textContent=streakReminderLabel();$('pushPref_streak').checked=prefs.enabled&&prefs.streak;$('pushPref_streak').disabled=!prefs.enabled||!pushPermission;$('pushCopy').textContent=pn('copy');$('pushCopy').hidden=!pushToken||pushPackage!=='com.taflclub.test'}
function pushSet(state,detail=''){pushState=state;pushDetail=detail;pushRender()}
async function pushRpc(action,payload,session){
 const r=await onlineFetch('/rest/v1/rpc/tafl_push_device',{action,payload:{...pushInstall(),...payload}},session.access_token);
 if(!r?.ok)throw Error(r?.error||'PUSH_RPC');return r
}
async function pushSync(force=false){
 if(pushSignout||!pushToken||!pushPackage||!onlineStored())return false;
 if(pushSyncTask)return pushSyncTask;
 const token=pushToken,p=pushPrefs(),prefs={games:p.enabled&&p.games,invitations:p.enabled&&p.invitations,friends:p.enabled&&p.friends},pack=pushPackage,locale=resolveTaflLocale(lang,'en');
 pushSyncTask=(async()=>{try{
  const session=await onlineAuth();if(pushSignout||pushToken!==token)return false;
  const key=[session.access_token,token,pack,locale,JSON.stringify(prefs)].join('|');
  if(!force&&pushRegistered===key)return true;
  await pushRpc('register',{token,locale,package_name:pack,preferences:prefs},session);pushRegistered=key;pushServerError=false;pushLastPresence='';return true
 }catch{pushServerError=true;return false}finally{pushSyncTask=null;pushRender()}})();return pushSyncTask
}
function pushSessionChanged(){if(pushPlugin()&&pushToken&&!pushSignout)setTimeout(()=>pushSync(),0)}
async function pushUnregister(session){
 if(!pushPlugin())return;
 pushSignout=true;try{if(pushSyncTask)await pushSyncTask;await pushRpc('unregister',{},session);pushRegistered='';pushLastPresence=''}catch(e){pushSignout=false;throw e}
}
function pushAfterAccount(){pushSignout=false;pushRegistered='';pushLastPresence='';pushSessionChanged()}
async function pushPresence(force=false){
 if(!pushToken||!pushRegistered||pushSignout||!onlineStored())return;
 const room=!document.hidden&&onlineVisible()&&onlineView==='game'&&!onlineRoom?.winner?onlineRoom?.id||null:null;
 const key=String(room);if(!force&&key===pushLastPresence&&(!room||Date.now()-pushLastAt<15000))return;
 pushLastPresence=key;pushLastAt=Date.now();try{const session=await onlineAuth();if(!pushSignout)await pushRpc('presence',{room_id:room},session)}catch{pushLastPresence=''}
}
const pushId=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
function pushQueueRoute(data){
 if(!data||!['turn','finished','joined','invite','invite_accepted','friend_request','friend_accepted'].includes(data.kind))return false;
 if(!pushId(data.object_id)||(['turn','finished','joined','invite_accepted'].includes(data.kind)&&!pushId(data.room_id)))return false;
 pushPending={kind:data.kind,room_id:data.room_id,until:Date.now()+300000};pushRoutePump();return true
}
function pushRoutePump(){
 clearTimeout(pushRouteTimer);if(!pushPending)return;
 if(Date.now()>pushPending.until){pushPending=null;return}
 if(typeof startupActive!=='undefined'&&startupActive){pushRouteTimer=setTimeout(pushRoutePump,500);return}
 // Never abandon an active offline game, puzzle or editor without the player choosing to leave.
 if(!$('game').hidden||!$('puzzlePage').hidden||!$('constructorPage').hidden||stage!=='gallery'||accountBusy||onlineBusy||onlineReading){pushRouteTimer=setTimeout(pushRoutePump,500);return}
 if(!$('profileEditModal').hidden||!$('actionModal').hidden){pushRouteTimer=setTimeout(pushRoutePump,500);return}
 if(!$('statsPage').hidden)closeProfile();$('settingsModal').hidden=true;
 if(!onlineVisible()){openOnline();pushRouteTimer=setTimeout(pushRoutePump,500);return}
 const data=pushPending;pushPending=null;
 if(data.kind==='finished')onlineLoadDetail(data.room_id);
 else if(['turn','joined','invite_accepted'].includes(data.kind)){if(onlineRoom?.id!==data.room_id||onlineView!=='game')onlineOpenRoom({id:data.room_id});else onlineRefresh(false)}
 else onlineShow(data.kind==='friend_accepted'?'friends':'invitations')
}
async function pushListen(plugin){
 if(pushListeners)return;
 await plugin.addListener('registration',token=>{clearTimeout(pushTimer);if(typeof token?.value!=='string'||!token.value){pushSet('error');return}pushToken=token.value;pushSet('ready');pushSync()});
 await plugin.addListener('registrationError',()=>{clearTimeout(pushTimer);pushToken='';pushSet('error')});
 await plugin.addListener('pushNotificationReceived',n=>{pushSet('received',String(n?.title||'').slice(0,100));if(onlineVisible())onlineRefresh(false)});
 await plugin.addListener('pushNotificationActionPerformed',event=>{pushSet('received');pushQueueRoute(event.notification?.data)});
 pushListeners=true
}
async function pushRegister(ask=false){
 if(pushTask)return pushTask;const plugin=pushPlugin();if(!plugin)return false;
 pushTask=(async()=>{try{
  try{pushPackage=(await window.Capacitor.Plugins.App.getInfo()).id}catch{pushPackage=''}
  await pushListen(plugin);
  let permission=await plugin.checkPermissions();
  if(ask&&(permission.receive==='prompt'||permission.receive==='prompt-with-rationale'))permission=await plugin.requestPermissions();else if(ask&&permission.receive==='denied'){try{await window.Capacitor.Plugins.TaflAuthBrowser?.openNotificationSettings?.()}catch{}}
  pushPermission=permission.receive==='granted';if(typeof streakReminderUpdate==='function')streakReminderUpdate();
  if(permission.receive!=='granted'){
   if(pushRegistered&&onlineStored()){try{await pushUnregister(await onlineAuth())}catch{}finally{pushSignout=false}}
   pushToken='';pushSet(permission.receive==='denied'?'denied':'off');return false
  }
  await plugin.createChannel({id:'tafl_general',name:'TAFL Club',description:'TAFL Club — '+pn('title'),importance:4,visibility:0,vibration:true});
  pushSet('waiting');clearTimeout(pushTimer);pushTimer=setTimeout(()=>{if(pushState==='waiting')pushSet('error')},20000);
  await plugin.register();return true
 }catch{clearTimeout(pushTimer);pushSet('error');return false}finally{pushTask=null}})();return pushTask
}
function initPush(){
 $('pushMaster').onchange=async()=>{const enabled=$('pushMaster').checked,p=pushPrefs();p.enabled=enabled;for(const k of ['games','invitations','friends','streak'])p[k]=enabled;localStorage.setItem(PUSH_PREFS,JSON.stringify(p));streakReminderUpdate();pushRender();if(enabled&&!pushPermission)await pushRegister(true);else await pushSync(true);pushRender()};
 $('pushCopy').onclick=async()=>{if(!pushToken)return;try{await navigator.clipboard.writeText(pushToken);pushSet('copied')}catch{pushSet('copyError')}};
 for(const k of ['games','invitations','friends'])$('pushPref_'+k).onchange=()=>{const p=pushPrefs();p[k]=$('pushPref_'+k).checked;localStorage.setItem(PUSH_PREFS,JSON.stringify(p));pushSync(true)};
 $('pushPref_streak').onchange=()=>{const p=pushPrefs();p.streak=$('pushPref_streak').checked;localStorage.setItem(PUSH_PREFS,JSON.stringify(p));streakReminderUpdate()};
 pushRender();if(pushPlugin()){const first=!localStorage.getItem(PUSH_FIRST);if(first)localStorage.setItem(PUSH_FIRST,'1');pushRegister(first&&pushPrefs().enabled)}
 document.addEventListener('visibilitychange',()=>{if(!pushPlugin())return;if(document.hidden)pushPresence(true);else{pushRegister(false);pushPresence(true);pushRoutePump()}});
 window.addEventListener('online',()=>{if(pushPlugin()){pushSync(true);pushRoutePump()}});
 setInterval(()=>{if(pushPlugin()&&!document.hidden){pushSync();pushPresence();if(pushPending)pushRoutePump()}},10000)
}
