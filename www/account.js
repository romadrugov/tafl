// OAuth PKCE using the existing Supabase session. No Google secret in the app.
const ACCOUNT_PENDING='tafl.auth.pending.v1';
const accountWords={
 en:{guest:'Guest account',linked:'Google account linked',unknown:'Account',hint:'Link Google to recover your online profile, friends and games on another device.',local:'Offline progress stays on this device for now.',link:'Link Google',login:'Sign in with Google',switchTitle:'Sign in to another account?',switchText:'Your current guest online profile will not be merged. Only continue if you want to switch to an existing account. Offline progress stays on this device.',continue:'Continue',cancel:'Cancel',waiting:'Finish signing in in your browser.',cancelFlow:'Cancel sign-in',success:'Google account connected.',conflict:'This Google account is already connected to another profile. Your current account has not changed.',failed:'Could not connect Google. Your current account has not changed.',disabled:'Google sign-in is not configured yet.',native:'Google sign-in is available in the Android app.',expired:'Sign-in expired. Please try again.',logout:'Sign out',logoutTitle:'Sign out?',logoutText:'You can restore this online account by signing in with Google. Offline progress stays on this device.',refresh:'Check account'},
 ru:{guest:'Гостевой аккаунт',linked:'Google привязан',unknown:'Аккаунт',hint:'Привяжи Google, чтобы восстановить онлайн-профиль, друзей и партии на другом устройстве.',local:'Офлайн-прогресс пока хранится на устройстве.',link:'Привязать Google',login:'Войти через Google',switchTitle:'Войти в другой аккаунт?',switchText:'Текущий гостевой онлайн-профиль не будет объединён с другим. Продолжай, только если хочешь переключиться на существующий аккаунт. Офлайн-прогресс останется на устройстве.',continue:'Продолжить',cancel:'Отмена',waiting:'Заверши вход в браузере.',cancelFlow:'Отменить вход',success:'Аккаунт Google подключён.',conflict:'Этот Google уже привязан к другому профилю. Текущий аккаунт не изменён.',failed:'Не удалось подключить Google. Текущий аккаунт не изменён.',disabled:'Вход через Google пока не настроен.',native:'Вход через Google доступен в Android-приложении.',expired:'Время входа истекло. Попробуй ещё раз.',logout:'Выйти из аккаунта',logoutTitle:'Выйти из аккаунта?',logoutText:'Ты сможешь восстановить онлайн-аккаунт, войдя через Google. Офлайн-прогресс останется на устройстве.',refresh:'Проверить аккаунт'},
 es:{guest:'Cuenta de invitado',linked:'Google vinculado',unknown:'Cuenta',hint:'Vinculá Google para recuperar tu perfil en línea, amigos y partidas en otro dispositivo.',local:'El progreso sin conexión queda en este dispositivo por ahora.',link:'Vincular Google',login:'Ingresar con Google',switchTitle:'¿Ingresar a otra cuenta?',switchText:'Tu perfil de invitado actual no se combinará con otra cuenta. Continuá solo si querés cambiar a una cuenta existente. El progreso sin conexión queda en el dispositivo.',continue:'Continuar',cancel:'Cancelar',waiting:'Terminá de ingresar en el navegador.',cancelFlow:'Cancelar inicio',success:'Cuenta de Google conectada.',conflict:'Esta cuenta de Google ya está vinculada a otro perfil. Tu cuenta actual no cambió.',failed:'No se pudo conectar Google. Tu cuenta actual no cambió.',disabled:'El inicio con Google todavía no está configurado.',native:'El inicio con Google está disponible en Android.',expired:'El inicio venció. Intentá de nuevo.',logout:'Cerrar sesión',logoutTitle:'¿Cerrar sesión?',logoutText:'Podés recuperar tu cuenta en línea ingresando con Google. El progreso sin conexión queda en este dispositivo.',refresh:'Comprobar cuenta'}
};
const aw=k=>(accountWords[lang]||accountWords.en)[k];
const websiteWords={en:{website:'Official website',delete:'Request account deletion',failed:'Could not open the website. Visit taflclub.com in your browser.'},ru:{website:'Официальный сайт',delete:'Запросить удаление аккаунта',failed:'Не удалось открыть сайт. Перейди на taflclub.com в браузере.'},es:{website:'Sitio oficial',delete:'Solicitar eliminación de cuenta',failed:'No se pudo abrir el sitio. Visitá taflclub.com en tu navegador.'}};
const websiteWord=k=>(websiteWords[lang]||websiteWords.en)[k];
function websiteUrl(page){const locale=['ru','es'].includes(lang)?lang+'/':'';const path=page==='delete'?'delete-account/':page==='home'?'':null;if(path===null)throw Error('WEBSITE_PAGE');return 'https://taflclub.com/'+locale+path}
function websiteLink(page,cls,statusId){const a=document.createElement('a');a.className=cls;a.href=websiteUrl(page);a.target='_blank';a.rel='noopener noreferrer';a.textContent=websiteWord(page==='home'?'website':page);a.addEventListener('click',async ev=>{if(!accountNative())return;ev.preventDefault();try{const browser=accountExternal();if(!browser?.openWebsite)throw Error('WEBSITE_UNAVAILABLE');await browser.openWebsite({page,locale:['en','ru','es'].includes(lang)?lang:'en'})}catch{const status=$(statusId);if(status)status.textContent=websiteWord('failed')}});return a}
let accountUser=null,accountBusy=false,accountMessage='',accountInitialized=false,accountCheckTask=null,accountDeleting=false,accountResetting=false;
const deletionCopy={"Delete account":{"ru":"Удалить аккаунт","es":"Eliminar cuenta"},"Delete account?":{"ru":"Удалить аккаунт?","es":"¿Eliminar cuenta?"},"Sign in again to verify your identity before deleting your account.":{"ru":"Войди через Google ещё раз, чтобы подтвердить личность перед удалением аккаунта.","es":"Volvé a ingresar con Google para verificar tu identidad antes de eliminar la cuenta."},"Your account, profile, progress, saved games, friends and notifications will be permanently deleted. Online opponents keep anonymous game history. This cannot be undone.":{"ru":"Аккаунт, профиль, прогресс, сохранённые игры, друзья и уведомления будут удалены навсегда. У соперников останется обезличенная история партий. Отменить удаление невозможно.","es":"Tu cuenta, perfil, progreso, partidas guardadas, amigos y notificaciones se eliminarán para siempre. Tus rivales conservarán un historial anónimo. No se puede deshacer."},"Delete permanently":{"ru":"Удалить навсегда","es":"Eliminar definitivamente"},"Could not confirm deletion. Try again or contact support.":{"ru":"Не удалось подтвердить удаление. Попробуй ещё раз или обратись в поддержку.","es":"No se pudo confirmar la eliminación. Intentá de nuevo o contactá con soporte."},"Account deleted":{"ru":"Аккаунт удалён","es":"Cuenta eliminada"},"Deleted player":{"ru":"Удалённый игрок","es":"Jugador eliminado"}};
function deletionText(key){return deletionCopy[key]?.[lang]||previewText(key)}
function accountClearDeletedLocal(){if(accountResetting)return;accountResetting=true;accountDeleting=true;pushSignout=true;onlineStopPoll();clearTimeout(cloudTimer);onlineEpoch++;onlineSession=null;accountUser=null;if(typeof billingSessionChanged==='function')billingSessionChanged();const keep=new Set(['tafl.lang','tafl.theme','tafl.animations','tafl.sound','tafl.haptics','tafl.push.prefs.v1','tafl.push.first.v1']);for(const k of Object.keys(localStorage))if(k.startsWith('tafl.')&&!keep.has(k))localStorage.removeItem(k);if(typeof billingSessionChanged==='function')billingSessionChanged();sessionStorage.setItem('tafl.deleted.notice','1');if(typeof streakReminderCancel==='function')streakReminderCancel().finally(()=>location.reload());else location.reload()}
function accountDeletionNotice(){if(sessionStorage.getItem('tafl.deleted.notice')){sessionStorage.removeItem('tafl.deleted.notice');showAction(deletionText('Account deleted'),'',[[aw('continue'),'primary',()=>closeAction(true)]])}}
const guestDeletionWords={
 en:['Delete guest data','Delete guest data?','Your guest profile, progress and saved games will be permanently deleted. This cannot be undone.'],
 ru:['Удалить данные гостя','Удалить данные гостя?','Гостевой профиль, прогресс и сохранённые партии будут удалены навсегда. Отменить это действие нельзя.'],
 es:['Eliminar datos de invitado','¿Eliminar datos de invitado?','Tu perfil de invitado, progreso y partidas guardadas se eliminarán para siempre. No se puede deshacer.'],
 de:['Gastdaten löschen','Gastdaten löschen?','Dein Gastprofil, Fortschritt und gespeicherte Spiele werden dauerhaft gelöscht. Dies kann nicht rückgängig gemacht werden.'],
 fr:['Supprimer les données invité','Supprimer les données invité ?','Ton profil invité, ta progression et tes parties sauvegardées seront définitivement supprimés. Cette action est irréversible.'],
 sv:['Radera gästdata','Radera gästdata?','Din gästprofil, dina framsteg och sparade partier raderas permanent. Detta kan inte ångras.'],
 nb:['Slett gjestedata','Slette gjestedata?','Gjesteprofilen, fremgangen og lagrede partier slettes permanent. Dette kan ikke angres.'],
 da:['Slet gæstedata','Slet gæstedata?','Din gæsteprofil, dine fremskridt og gemte partier slettes permanent. Dette kan ikke fortrydes.'],
 pl:['Usuń dane gościa','Usunąć dane gościa?','Profil gościa, postępy i zapisane partie zostaną trwale usunięte. Tej operacji nie można cofnąć.'],
 uk:['Видалити дані гостя','Видалити дані гостя?','Гостьовий профіль, прогрес і збережені партії буде видалено назавжди. Цю дію неможливо скасувати.']
};
function accountGuestDataAvailable(){return !accountLinked()&&(accountUser?.is_anonymous===true||!(onlineSession||onlineStored()))}
function accountGuestDataRender(){
 const row=$('guestDataSettings'),button=$('guestDataDelete');if(!row||!button)return;
 row.hidden=!accountGuestDataAvailable();
 button.textContent=(guestDeletionWords[lang]||guestDeletionWords.en)[0];
 button.disabled=accountBusy||onlineBusy||!!accountPending();
 button.onclick=()=>{if(!accountGuestDataAvailable()||accountBusy||onlineBusy||accountPending())return;const w=guestDeletionWords[lang]||guestDeletionWords.en;showAction(w[1],w[2],[[aw('cancel'),'',()=>closeAction(true)],[deletionText('Delete permanently'),'danger',()=>{closeAction(true);if(accountGuestDataAvailable())accountDelete()}]])};
 if(!row.hidden)$('settingsPrivacy').hidden=false;
}
function accountAskDelete(){if(accountBusy||onlineBusy||accountResetting)return;if(accountLinked()){showAction(deletionText('Delete account?'),deletionText('Sign in again to verify your identity before deleting your account.'),[[aw('cancel'),'',()=>closeAction(true)],[aw('continue'),'primary',()=>{closeAction(true);accountBegin('delete')} ]])}else accountConfirmDelete()}
function accountConfirmDelete(session=null){showAction(deletionText('Delete account?'),deletionText('Your account, profile, progress, saved games, friends and notifications will be permanently deleted. Online opponents keep anonymous game history. This cannot be undone.'),[[aw('cancel'),'',()=>closeAction(true)],[deletionText('Delete permanently'),'danger',()=>{closeAction(true);accountDelete(session)}]])}
async function accountDelete(session=null){if(accountBusy||accountDeleting||accountResetting)return;accountDeleting=true;accountBusy=true;pushSignout=true;accountMessage='';accountRender();try{if(accountCheckTask)await accountCheckTask;if(cloudTask)await cloudTask;if(onlineAuthTask)await onlineAuthTask;const old=onlineSession||onlineStored();if(old){session=session||await onlineAuth();const r=await onlineFetch('/functions/v1/tafl-delete-account',{confirm:'DELETE_ACCOUNT'},session.access_token);if(!r?.ok)throw Error(r?.error||'DELETE_FAILED')}accountClearDeletedLocal()}catch(e){if(!accountResetting){accountMessage='deleteFailed';pushSignout=false}}finally{accountDeleting=false;accountBusy=false;if(!accountResetting)accountRender()}}

function accountPendingStorage(){return window.TAFL_WEB?.enabled&&!accountNative()?sessionStorage:localStorage}
function accountPending(){try{const storage=accountPendingStorage(),p=JSON.parse(storage.getItem(ACCOUNT_PENDING)||'null');if(p&&Date.now()-p.created<600000)return p;storage.removeItem(ACCOUNT_PENDING)}catch{}return null}
function accountClearPending(){accountPendingStorage().removeItem(ACCOUNT_PENDING)}
function accountLinked(u=accountUser){return !!u&&!u.is_anonymous&&u.identities?.some(i=>i.provider==='google')}
function accountNative(){return !!window.Capacitor?.isNativePlatform?.()}
function accountApp(){return window.Capacitor?.Plugins?.App}
function accountExternal(){return window.Capacitor?.Plugins?.TaflAuthBrowser}
function accountGoogleNative(){return window.Capacitor?.Plugins?.TaflGoogleAuth}
async function accountNativeLogin(){
 const native=accountGoogleNative();if(!native?.signIn)return false;
 const info=await accountApp().getInfo();return info.id==='com.taflclub';
}
async function accountMergeTicket(){
 if(!(onlineSession||onlineStored()))return null;
 let session,user;
 try{session=await onlineAuth();user=await accountReadUser(session)}
 // A guest session restored from a device backup may already be revoked: nothing is left to merge on the server.
 catch(e){if(/^(refresh_token_not_found|refresh_token_already_used|session_not_found|session_expired|user_not_found)$/.test(e?.message))return null;throw e}
 if(!user.is_anonymous){if(!accountLinked(user))throw Error('MERGE_FAILED');return null}
 let proof;try{proof=await cloudRpc('merge_ticket',{},session)}catch(e){if(e.message!=='ACCOUNT_MERGED')throw e}
 if(!proof)return null;if(!proof.ticket)throw Error('MERGE_FAILED');return proof.ticket;
}
async function accountNativeExchange(){
 if(onlineAuthTask)await onlineAuthTask;
 const mergeTicket=await accountMergeTicket();
 const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 const nonce=hex(crypto.getRandomValues(new Uint8Array(32)));
 const hashedNonce=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce))));
 let result;
 try{result=await accountGoogleNative().signIn({nonce:hashedNonce})}
 catch(e){if(e?.code==='CANCELLED'||e?.message==='CANCELLED')throw e;return false}
 if(!result?.idToken)return false;
 const data=await onlineFetch('/auth/v1/token?grant_type=id_token',{provider:'google',id_token:result.idToken,nonce});
 await accountAcceptSession(data,{mode:'login',mergeTicket});return true;
}

async function accountRedirect(){if(window.TAFL_WEB?.enabled&&!accountNative())return window.TAFL_WEB.redirect();const id=(await accountApp().getInfo()).id;if(!['com.taflclub','com.taflclub.test'].includes(id))throw Error('native');return id+'://auth-callback'}
function accountBase64(bytes){return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function accountPkce(){const verifier=accountBase64(crypto.getRandomValues(new Uint8Array(32)));return {verifier,challenge:accountBase64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))}}
async function accountGet(path,token){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{const r=await fetch(ONLINE_URL+'/auth/v1'+path,{headers:{apikey:ONLINE_KEY,Authorization:'Bearer '+token},signal:ctl.signal});const data=await r.json().catch(()=>null);if(!r.ok){const err=Error(data?.error_code||data?.code||'NETWORK');err.status=r.status;throw err}return data}finally{clearTimeout(timer)}
}
async function accountReadUser(session){const u=await accountGet('/user',session.access_token);if(!u?.id)throw Error('AUTH_REQUIRED');return u}
function accountSession(data){if(!data?.access_token||!data?.refresh_token||!data.user?.id)throw Error('AUTH_REQUIRED');return {access_token:data.access_token,refresh_token:data.refresh_token,expires_at:data.expires_at||Math.floor(Date.now()/1000)+(data.expires_in||3600)}}
function accountError(e){const c=String(e?.message||e);if(/MERGE_|GUEST_REQUIRED|ACCOUNT_MERGED/.test(c))return 'mergeFailed';return /identity_already_exists|email_exists|identity_already_linked|user_already_exists/.test(c)?'conflict':/provider_disabled|manual_linking_disabled|unsupported_provider/.test(c)?'disabled':c==='native'?'native':c==='expired'?'expired':'failed'}
function accountDefaultName(v){return !v||/^Player #\d{6}$/i.test(String(v).trim())||['player','игрок','jugador'].includes(String(v).trim().toLowerCase())}
function accountGoogleData(u=accountUser){if(!accountLinked(u))return {};const meta=u.user_metadata||{},identity=u.identities.find(i=>i.provider==='google')?.identity_data||{};return {...meta,...identity}}
function accountGoogleName(u=accountUser){const d=accountGoogleData(u);return cleanName(d.full_name||d.name||d.given_name||'')}
function accountAvatarUrl(u=accountUser){const d=accountGoogleData(u);try{const x=new URL(d.avatar_url||d.picture||'');if(x.protocol==='https:'&&(x.hostname==='googleusercontent.com'||x.hostname.endsWith('.googleusercontent.com')))return x.href}catch{}return ''}
function accountRenderAvatar(){avatarRender()}
function accountApplyName(u,serverName){if(!localProfile||!accountLinked(u)||!accountDefaultName(localProfile.name))return false;const name=!accountDefaultName(serverName)?cleanName(serverName):accountGoogleName(u);if(!name)return false;const next={...localProfile,name};try{localStorage.setItem(PROFILE_KEY,JSON.stringify(next));localProfile=next;return true}catch{return false}}
async function accountSyncIdentity(session,user){if(!accountLinked(user))return;try{const p=await onlineFetch('/rest/v1/rpc/tafl_friends_action',{action:'profile',payload:{}},session.access_token);if(p?.code)onlinePlayer=p;if(accountApplyName(user,p?.name)){onlinePlayer=await onlineFetch('/rest/v1/rpc/tafl_friends_action',{action:'profile',payload:{name:onlineName()}},session.access_token);if(!$('statsPage').hidden||!$('profileSettings').hidden)renderProfile()}}catch{if(accountApplyName(user)&&(!$('statsPage').hidden||!$('profileSettings').hidden))renderProfile()}accountRenderAvatar();onlineRenderProfileId()}
function accountRender(){
 if(typeof startupSync==='function')startupSync();
 if(typeof billingSessionChanged==='function')billingSessionChanged();
 accountGuestDataRender();accountRenderAvatar();if(typeof profileSettingsAccess==='function')profileSettingsAccess();const root=$('profileAccount');if(!root)return;root.replaceChildren();
 const pending=accountPending(),linked=accountLinked(),known=accountUser||!(onlineSession||onlineStored());
 root.append(onlineEl('strong',aw(linked?'linked':known?'guest':'unknown'),'accountStatus'));
 if(linked&&accountUser.email)root.append(onlineEl('small',accountUser.email,'accountEmail'));
 
 cloudRender();
 const button=(key,fn,cls='')=>{const b=onlineBtn(aw(key),fn,cls);b.disabled=accountBusy||onlineBusy;return b};
 if(pending){root.append(onlineEl('small',aw('waiting')),button('cancelFlow',()=>{accountClearPending();accountMessage='';accountRender()}))}
 else if(linked)root.append(button('logout',accountAskLogout));
 else{root.append(button('login',accountAskLogin,'primary'));if(!known)root.append(button('refresh',()=>accountRefresh(true)))}
 if(accountMessage)root.append(onlineEl('small',accountMessage==='deleteFailed'?deletionText('Could not confirm deletion. Try again or contact support.'):aw(accountMessage)||cw(accountMessage),'accountMessage'));
 if(!pending&&linked){const deletion=onlineBtn(deletionText('Delete account'),accountAskDelete,'accountDeletionLink');deletion.id='accountDeletionLink';deletion.disabled=accountBusy||onlineBusy;root.append(deletion)}
}
async function accountRefresh(show=false){
 if(accountBusy||accountCheckTask)return;
 const old=onlineSession||onlineStored();if(!old){accountUser=null;accountRender();return}
 if(show){accountMessage='';accountBusy=true;accountRender()}
 accountCheckTask=(async()=>{try{let session=await onlineAuth();try{accountUser=await accountReadUser(session)}catch(e){if(e.message==='user_not_found'||e.message==='ACCOUNT_DELETED'){accountClearDeletedLocal();return}if(e.status!==401)throw e;session=await onlineAuth(true);accountUser=await accountReadUser(session)}await accountSyncIdentity(session,accountUser);if(accountLinked())await cloudSync(session,accountUser)}catch{if(show)accountMessage='failed'}finally{accountCheckTask=null;if(show)accountBusy=false;accountRender()}})();
 return accountCheckTask
}
function accountAskLogin(){
 if(accountBusy)return;if(!(onlineSession||onlineStored())){accountBegin('login');return}
 showAction(cw('mergeTitle'),cw('mergeText'),[[aw('cancel'),'',()=>closeAction(true)],[aw('continue'),'primary',()=>{closeAction(true);accountBegin('login')}]])
}
async function accountBegin(mode){
 if(accountBusy||onlineBusy)return;accountBusy=true;accountMessage='';accountRender();
 try{
  const web=window.TAFL_WEB?.enabled&&!accountNative();if(!web&&(!accountNative()||!accountApp()))throw Error('native');
  if(accountCheckTask)await accountCheckTask;
  if(onlineVisible())closeOnline();
  // Google can refuse the native dialog on a device or signing key; the system browser still works.
  if(!web&&mode==='login'&&await accountNativeLogin()&&await accountNativeExchange())return;
  if(!web&&!accountExternal())throw Error('native');
  const redirect=await accountRedirect(),{verifier,challenge}=await accountPkce();
  let url,expected=null,mergeTicket=null;
  const q=new URLSearchParams({provider:'google',redirect_to:redirect,code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'});
  if(mode==='delete'){const session=await onlineAuth(),user=await accountReadUser(session);if(!accountLinked(user))throw Error('AUTH_REQUIRED');expected=user.id;url=ONLINE_URL+'/auth/v1/authorize?'+q}else if(mode==='link'){
   const session=await onlineAuth();const user=await accountReadUser(session);if(accountLinked(user)){accountUser=user;await accountSyncIdentity(session,user);return}expected=user.id;
   q.set('skip_http_redirect','true');
   const response=await accountGet('/user/identities/authorize?'+q,session.access_token);url=response?.url;
  }else{mergeTicket=await accountMergeTicket();url=ONLINE_URL+'/auth/v1/authorize?'+q}
  const target=new URL(url);if(target.protocol!=='https:'||![new URL(ONLINE_URL).hostname,'accounts.google.com'].includes(target.hostname))throw Error('NETWORK');
  accountPendingStorage().setItem(ACCOUNT_PENDING,JSON.stringify({mode,redirect,verifier,expected,mergeTicket,created:Date.now()}));
  if(web)location.assign(target.href);else await accountExternal().open({url:target.href});
 }catch(e){accountClearPending();accountMessage=e?.code==='CANCELLED'||e?.message==='CANCELLED'?'':accountError(e)}finally{accountBusy=false;accountRender();onlineRenderProfileId()}
}
function accountResetOnline(){
 onlineEpoch++;onlineStopPoll();onlineResetBoard();onlineRoom=null;onlineRooms=[];onlineInvites=[];onlineFriends=[];onlineArchive=[];onlineArchiveRoom=null;onlinePlayer=null;onlineFriendTarget=null;onlineFriendByRoom={};onlineProfileError='';onlineNotice='';onlineError='';
}
async function accountCallback(url){
 const pending=accountPending();if(!pending||accountBusy||!url)return;
 let target;try{target=new URL(url)}catch{return}
 const web=window.TAFL_WEB?.enabled&&!accountNative();if(web){if(!window.TAFL_WEB.matchesCallback(target,pending.redirect))return;window.TAFL_WEB.cleanCallback(target)}else if(target.protocol+'//'+target.host!==pending.redirect||target.pathname&&target.pathname!=='/')return;
 accountBusy=true;accountMessage='';accountRender();
 try{
  const error=target.searchParams.get('error_code')||target.searchParams.get('error');if(error)throw Error(error);
  const code=target.searchParams.get('code');if(!code)throw Error('NETWORK');
  if(onlineVisible())closeOnline();if(onlineAuthTask)await onlineAuthTask;
  const data=await onlineFetch('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:pending.verifier});
  await accountAcceptSession(data,pending);
 }catch(e){accountMessage=accountError(e)}finally{accountClearPending();accountBusy=false;accountRender();onlineRenderProfileId()}
}
async function accountAcceptSession(data,pending){
  const next=accountSession(data),user=await accountReadUser(next);
  if(!accountLinked(user)||(['link','delete'].includes(pending.mode)&&user.id!==pending.expected))throw Error('identity_already_exists');
  if(pending.mode==='delete'){onlineSave(next);accountUser=user;accountConfirmDelete(next);return}
  if(pending.mergeTicket){const merged=await cloudRpc('merge_guest',{ticket:pending.mergeTicket},next);if(!merged?.ok)throw Error('MERGE_FAILED')}
  // Commit only after validation. Failed or conflicting links leave the old session intact.
  onlineSave(next);accountUser=user;accountResetOnline();pushAfterAccount();refreshOnlineStreak(true);
  {
   try{const p=await onlineFetch('/rest/v1/rpc/tafl_friends_action',{action:'profile',payload:{}},next.access_token);if(p?.code){onlinePlayer=p;if(pending.mode==='login'&&!accountDefaultName(p.name)&&localProfile){localProfile={...localProfile,name:cleanName(p.name)};localStorage.setItem(PROFILE_KEY,JSON.stringify(localProfile));renderProfile()}}}catch{}
  }
  await accountSyncIdentity(next,user);await cloudSync(next,user,true);accountMessage='success';
}
function accountAskLogout(){showAction(aw('logoutTitle'),previewText({en:'Progress will be synced before signing out.',ru:'Перед выходом прогресс будет синхронизирован.',es:'Tu progreso se sincronizará antes de cerrar sesión.'}[lang]||'Progress will be synced before signing out.'),[[aw('cancel'),'',()=>closeAction(true)],[aw('logout'),'danger',()=>{closeAction(true);accountLogout()}]])}
async function accountLogout(){
 if(accountBusy||onlineBusy||!accountLinked())return;
 let signedOut=false;accountBusy=true;accountMessage='';accountRender();
 try{if(onlineVisible())closeOnline();if(onlineAuthTask)await onlineAuthTask;
 const session=onlineSession||onlineStored();if(session){if(!cloudSafe()||!await cloudSync(session,accountUser,true))throw Error('CLOUD_FAILED');await pushUnregister(session);const r=await fetch(ONLINE_URL+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:ONLINE_KEY,Authorization:'Bearer '+session.access_token}});if(!r.ok&&r.status!==401)throw Error('NETWORK')}
 localStorage.removeItem(ONLINE_SESSION);onlineSession=null;accountUser=null;accountClearPending();accountResetOnline();clearOnlineStreak();cloudClearLocal();signedOut=true;
 try{await accountGoogleNative()?.clear?.()}catch{}
 }catch{accountMessage='failed'}finally{pushAfterAccount();accountBusy=false;accountRender();onlineRenderProfileId();if(signedOut&&typeof startupAfterLogout==='function')startupAfterLogout()}
}
function initAccount(){
 if(accountInitialized)return;accountInitialized=true;accountRender();accountDeletionNotice();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&onlineStored()&&!accountDeleting)accountRefresh()});
 if(accountNative()&&accountApp()){const app=accountApp();app.addListener('appUrlOpen',d=>accountCallback(d.url));app.getLaunchUrl().then(d=>{if(d?.url)accountCallback(d.url)}).catch(()=>{})}
 else if(window.TAFL_WEB?.enabled){const url=new URL(location.href);if(window.TAFL_WEB.hasCallback(url)){if(accountPending())accountCallback(url.href);else window.TAFL_WEB.cleanCallback(url)}}
}
