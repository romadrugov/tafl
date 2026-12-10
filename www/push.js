// Native FCM transport smoke test. No server credentials or automatic sends in this build.
const pushWords={
 en:{title:'Notifications',enable:'Enable notifications',copy:'Copy test token',off:'Not enabled',ready:'Ready to receive notifications',waiting:'Registering…',denied:'Permission denied. Allow notifications in Android settings.',error:'Registration failed. Try again.',received:'Test notification received',copied:'Token copied',copyError:'Could not copy token'},
 ru:{title:'Уведомления',enable:'Включить уведомления',copy:'Копировать тестовый токен',off:'Не включены',ready:'Готово к получению уведомлений',waiting:'Регистрация…',denied:'Разреши уведомления в настройках Android.',error:'Не удалось зарегистрировать устройство. Попробуй ещё раз.',received:'Тестовое уведомление получено',copied:'Токен скопирован',copyError:'Не удалось скопировать токен'},
 es:{title:'Notificaciones',enable:'Activar notificaciones',copy:'Copiar token de prueba',off:'Desactivadas',ready:'Listo para recibir notificaciones',waiting:'Registrando…',denied:'Permití las notificaciones en los ajustes de Android.',error:'No se pudo registrar. Intentá de nuevo.',received:'Notificación de prueba recibida',copied:'Token copiado',copyError:'No se pudo copiar el token'}
};
const pn=k=>(pushWords[lang]||pushWords.en)[k];
let pushToken='',pushState='off',pushDetail='',pushListeners=false,pushTimer=null,pushTask=null;
function pushPlugin(){return window.Capacitor?.isNativePlatform?.()?window.Capacitor?.Plugins?.PushNotifications:null}
function pushRender(){
 const root=$('pushSettings');if(!root)return;root.hidden=!pushPlugin();if(root.hidden)return;
 $('pushTitle').textContent=pn('title');$('pushStatus').textContent=pn(pushState)+(pushDetail?' · '+pushDetail:'');
 $('pushEnable').textContent=pn('enable');$('pushEnable').disabled=pushState==='waiting';$('pushCopy').textContent=pn('copy');$('pushCopy').hidden=!pushToken;
}
function pushSet(state,detail=''){pushState=state;pushDetail=detail;pushRender()}
async function pushListen(plugin){
 if(pushListeners)return;
 await plugin.addListener('registration',token=>{clearTimeout(pushTimer);if(typeof token?.value!=='string'||!token.value){pushSet('error');return}pushToken=token.value;pushSet('ready')});
 await plugin.addListener('registrationError',()=>{clearTimeout(pushTimer);pushToken='';pushSet('error')});
 const receive=notification=>{pushSet('received',String(notification?.title||'').slice(0,100))};
 await plugin.addListener('pushNotificationReceived',receive);
 await plugin.addListener('pushNotificationActionPerformed',event=>receive(event.notification));
 pushListeners=true;
}
async function pushRegister(ask=false){
 if(pushTask)return pushTask;const plugin=pushPlugin();if(!plugin)return false;
 pushTask=(async()=>{try{
  await pushListen(plugin);
  let permission=await plugin.checkPermissions();
  if(ask&&(permission.receive==='prompt'||permission.receive==='prompt-with-rationale'))permission=await plugin.requestPermissions();
  if(permission.receive!=='granted'){pushToken='';pushSet(permission.receive==='denied'?'denied':'off');return false}
  await plugin.createChannel({id:'tafl_general',name:'TAFL Club',description:'TAFL Club notifications',importance:4,visibility:0,vibration:true});
  pushSet('waiting');clearTimeout(pushTimer);pushTimer=setTimeout(()=>{if(pushState==='waiting')pushSet('error')},20000);
  await plugin.register();return true;
 }catch{clearTimeout(pushTimer);pushSet('error');return false}finally{pushTask=null}})();
 return pushTask
}
function initPush(){
 $('pushEnable').onclick=()=>pushRegister(true);
 $('pushCopy').onclick=async()=>{if(!pushToken)return;try{await navigator.clipboard.writeText(pushToken);pushSet('copied')}catch{pushSet('copyError')}};
 pushRender();if(pushPlugin())pushRegister(false);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pushPlugin()&&!pushToken)pushRegister(false)});
}
