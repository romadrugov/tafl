// Friends and unified invitations. Identity is tied to the existing anonymous session.
Object.assign(onlineWords.en,{friends:'Friends',invitations:'Invitations',addFriend:'Add friend',playerId:'Player ID',showId:'Show ID',copyId:'Copy ID',friendCode:'Enter player ID',sendFriend:'Send request',friendSent:'Friend request sent',friendReceived:'wants to add you as a friend',friendAdded:'Friends',friendPending:'Friend request pending',noFriends:'No friends yet.',noInvites:'No invitations yet.',incoming:'Received',outgoing:'Sent',recent:'Recent',onlineNow:'Online',offlineNow:'Offline',playFriend:'Play',inviteFriend:'Invite to play',removeFriend:'Remove friend',removeConfirm:'Remove this friend?',gameInviteReceived:'invites you to play',invalidPlayer:'Enter a valid player ID.',playerNotFound:'Player not found.',selfFriend:'This is your own ID.',friendUnavailable:'Friend request is no longer available.',friendLimit:'Friend list is full.',accepted:'Accepted',idUnavailable:'Could not load ID.'});
Object.assign(onlineWords.ru,{friends:'Друзья',invitations:'Приглашения',addFriend:'Добавить в друзья',playerId:'ID игрока',showId:'Показать ID',copyId:'Копировать ID',friendCode:'Введи ID игрока',sendFriend:'Отправить запрос',friendSent:'Запрос в друзья отправлен',friendReceived:'хочет добавить тебя в друзья',friendAdded:'В друзьях',friendPending:'Запрос в друзья ожидает ответа',noFriends:'Пока нет друзей.',noInvites:'Пока нет приглашений.',incoming:'Входящие',outgoing:'Отправленные',recent:'Недавние',onlineNow:'В сети',offlineNow:'Не в сети',playFriend:'Играть',inviteFriend:'Пригласить',removeFriend:'Удалить из друзей',removeConfirm:'Удалить этого друга?',gameInviteReceived:'приглашает сыграть',invalidPlayer:'Введи корректный ID игрока.',playerNotFound:'Игрок не найден.',selfFriend:'Это твой собственный ID.',friendUnavailable:'Запрос больше недоступен.',friendLimit:'Список друзей заполнен.',accepted:'Принято',idUnavailable:'Не удалось получить ID.'});
Object.assign(onlineWords.es,{friends:'Amigos',invitations:'Invitaciones',addFriend:'Agregar amigo',playerId:'ID de jugador',showId:'Mostrar ID',copyId:'Copiar ID',friendCode:'Ingresá el ID del jugador',sendFriend:'Enviar solicitud',friendSent:'Solicitud enviada',friendReceived:'quiere agregarte como amigo',friendAdded:'Amigos',friendPending:'Solicitud pendiente',noFriends:'Todavía no tenés amigos.',noInvites:'No hay invitaciones.',incoming:'Recibidas',outgoing:'Enviadas',recent:'Recientes',onlineNow:'En línea',offlineNow:'Desconectado',playFriend:'Jugar',inviteFriend:'Invitar',removeFriend:'Eliminar amigo',removeConfirm:'¿Eliminar a este amigo?',gameInviteReceived:'te invita a jugar',invalidPlayer:'Ingresá un ID válido.',playerNotFound:'No se encontró al jugador.',selfFriend:'Es tu propio ID.',friendUnavailable:'La solicitud ya no está disponible.',friendLimit:'Lista de amigos llena.',accepted:'Aceptada',idUnavailable:'No se pudo obtener el ID.'});
Object.assign(onlineWords.en,{friendSearch:'Name or six-digit ID',search:'Search',googleRequired:'Link Google to add friends.',friendGoogleRequired:'This player has not linked Google.',noSearchResults:'No matching players.',linkAccount:'Link account'});Object.assign(onlineWords.ru,{friendSearch:'Имя или шестизначный ID',search:'Найти',googleRequired:'Привяжи Google, чтобы добавлять друзей.',friendGoogleRequired:'Этот игрок ещё не привязал Google.',noSearchResults:'Игроки не найдены.',linkAccount:'Привязать аккаунт'});Object.assign(onlineWords.es,{friendSearch:'Nombre o ID de seis dígitos',search:'Buscar',googleRequired:'Vinculá Google para agregar amigos.',friendGoogleRequired:'Este jugador todavía no vinculó Google.',noSearchResults:'No se encontraron jugadores.',linkAccount:'Vincular cuenta'});
Object.assign(onlineWords.en,{renameFriend:'Rename friend',friendName:'Friend name',friendOptions:'Friend options'});Object.assign(onlineWords.ru,{renameFriend:'Переименовать друга',friendName:'Имя друга',friendOptions:'Действия с другом'});Object.assign(onlineWords.es,{renameFriend:'Renombrar amigo',friendName:'Nombre del amigo',friendOptions:'Opciones del amigo'});
let onlineFriendResults=null;
let onlinePlayer=null,onlineFriends=[],onlineFriendTarget=null,onlineFriendCode='',onlineFriendByRoom={},onlineProfileBusy=false,onlineProfileError='';
const onlineFriendErrors={GOOGLE_REQUIRED:'googleRequired',FRIEND_GOOGLE_REQUIRED:'friendGoogleRequired',INVALID_PLAYER_CODE:'invalidPlayer',PLAYER_NOT_FOUND:'playerNotFound',SELF_FRIEND:'selfFriend',FRIEND_UNAVAILABLE:'friendUnavailable',FRIEND_LIMIT:'friendLimit'};
function onlineApplyFriendsState(data){
 const friends=Array.isArray(data?.friends)?data.friends:[],player=data?.player||onlinePlayer;
 const changed=JSON.stringify(friends)!==JSON.stringify(onlineFriends)||JSON.stringify(player)!==JSON.stringify(onlinePlayer);
 onlineFriends=friends;onlinePlayer=player;onlineRenderProfileId();return changed
}
function onlineRememberFriend(f){
 if(!f?.id)return;
 onlineFriends=onlineFriends.filter(x=>x.id!==f.id);
 if(['pending','accepted'].includes(f.status))onlineFriends.unshift(f)
}
function onlineFriendRequest(payload,done=()=>{}){
 onlineRun('friend_request',payload,f=>{onlineRememberFriend(f);if(payload.room_id)onlineFriendByRoom[payload.room_id]=f.player?.code;done(f)})
}
function onlineFriendResponse(f,action){
 onlineRun('friend_'+action,{friend_id:f.id},onlineRememberFriend)
}
function onlineFormatId(code){return String(code||'').match(/.{1,4}/g)?.join('-')||''}
function onlineNormalizeId(value){return String(value||'').toUpperCase().replace(/[^0-9A-F]/g,'').slice(0,12)}
async function onlineCopyId(profile=false){
 if(!onlinePlayer?.code)return;
 const code=onlineFormatId(onlinePlayer.code);
 try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(code);if(profile){onlineProfileError='copied';onlineRenderProfileId()}else{onlineNotice='copied';renderOnline()}}
 catch{if(profile){onlineProfileError='notCopied';onlineRenderProfileId()}else{onlineNotice='notCopied';renderOnline()}}
}
function onlinePublicId(p){const id=String(p?.public_id||'');return /^[0-9]{6}$/.test(id)?id:''}
function onlineRenderProfileId(){const el=$('profilePublicId');if(el){const id=onlinePublicId(onlinePlayer);el.hidden=!id;el.textContent=id?'ID: '+id:'';el.setAttribute('aria-label',ow('copyId')+(id?' '+id:''));if(!el.classList.contains('idCopied'))el.title=ow('copyId')}accountRender()}
function onlineCanAddFriend(){return onlinePlayer?.linked===true||accountLinked()}
function onlineOpenAccount(){closeOnline();openSettings('profile')}
async function copyOnlinePublicId(){const id=onlinePublicId(onlinePlayer);if(!id)return false;try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(id);return true}}catch{}const input=document.createElement('textarea'),previous=document.activeElement;input.value=id;input.style.cssText='position:fixed;left:-9999px;top:0';input.setAttribute('readonly','');document.body.append(input);input.select();try{return document.execCommand('copy')}catch{return false}finally{input.remove();previous?.focus({preventScroll:true})}}
function initOnlineFriends(){const el=$('profilePublicId');el.onclick=async()=>{if(await copyOnlinePublicId()){el.classList.add('idCopied');el.title=ow('copied');setTimeout(()=>{el.classList.remove('idCopied');el.title=ow('copyId')},1200)}else el.title=ow('notCopied')};onlineRenderProfileId()}
function onlineRenderHubLinks(root){
 const row=onlineEl('div',undefined,'onlineHubLinks');
 const count=onlineFriends.filter(f=>f.incoming&&f.status==='pending').length+onlineInvites.filter(i=>i.incoming&&i.status==='pending').length;
 for(const [label,icon,fn,badge] of [[ow('friends'),'friends',()=>onlineShow('friends'),0],[ow('invitations'),'invitations',()=>onlineShow('invitations'),count],[ow('history'),'history',()=>onlineLoadArchive(false),0]]){
  const b=onlineBtn('',fn,'onlineHubLink');b.setAttribute('aria-label',label);const glyph=onlineEl('span',undefined,'onlineHubIcon');glyph.innerHTML=onlineGlyph(icon);b.append(glyph,onlineEl('span',label));
  if(badge)b.append(onlineEl('span',String(badge),'onlineInboxBadge'));row.append(b)
 }
 root.append(row)
}
function onlineFriendName(f){return f.alias||f.player.name}
// A missing score (older server response) is not a real 0:0.
function onlineFriendScore(f){
 const s=f?.score;if(f?.status!=='accepted'||!s||![s.wins,s.losses,s.draws].every(n=>Number.isSafeInteger(n)&&n>=0))return null;
 const fmt=n=>new Intl.NumberFormat(lang).format(n),label=({en:'Your wins : friend’s wins',ru:'Твои победы : победы друга',es:'Tus victorias : victorias de tu amigo',de:'Deine Siege : Siege des Freundes',fr:'Tes victoires : victoires de ton ami',sv:'Dina vinster : vännens vinster',nb:'Dine seire : vennens seire',da:'Dine sejre : vennens sejre',pl:'Twoje wygrane : wygrane znajomego',uk:'Твої перемоги : перемоги друга'})[lang]||'Your wins : friend’s wins';
 const node=onlineEl('span',fmt(s.wins)+':'+fmt(s.losses),'onlineFriendScore');node.title=label;node.setAttribute('aria-label',label+' · '+node.textContent);return node
}
function onlineFriendMeta(f,presence){const row=onlineEl('div',undefined,'onlineFriendMeta');row.append(presence);const score=onlineFriendScore(f);if(score)row.append(score);return row}
function onlineFriendAvatar(f){const wrap=onlineEl('span',undefined,'onlineFriendAvatar'),img=onlineEl('img');img.alt='';img.hidden=true;img.referrerPolicy='no-referrer';wrap.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></svg>';wrap.append(img);let src=f.player.avatar||'';if(src){try{const data=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src)&&src.length<=240000;if(!data){const u=new URL(src);if(u.protocol!=='https:'||!(u.hostname==='googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com')))src=''}if(src)avatarPaint(img,src)}catch{}}return wrap}
function onlineRenameFriend(f){const input=onlineEl('input');input.id='onlineFriendAlias';input.maxLength=32;input.value=onlineFriendName(f);input.autocomplete='off';input.setAttribute('aria-label',ow('friendName'));input.placeholder=f.player.name;const save=()=>{const alias=input.value.trim();closeAction(true);onlineRun('friend_rename',{friend_id:f.id,alias:alias===f.player.name?'':alias},onlineRememberFriend)};showAction(ow('renameFriend'),'',[[ct('save'),'primary',save]]);$('actionButtons').prepend(input);input.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();save()}};input.focus();input.select()}
function onlineRenderFriends(root){
 const list=onlineEl('div',undefined,'onlineFriendsList'),footer=onlineEl('div',undefined,'onlineFriendsFooter');
 const friends=onlineFriends.filter(f=>f.status==='accepted').sort((a,b)=>Number(b.player.online)-Number(a.player.online)||onlineFriendName(a).localeCompare(onlineFriendName(b)));
 if(!friends.length)list.append(onlineEl('p',ow('noFriends'),'onlineNotice'));
 for(const f of friends){
  const card=onlineEl('div',undefined,'onlineCard onlineFriendCard'),identity=onlineEl('div',undefined,'onlineFriendIdentity'),presence=onlineEl('small',ow(f.player.online?'onlineNow':'offlineNow'),f.player.online?'onlinePresence active':'onlinePresence');
  identity.append(onlineEl('strong',onlineFriendName(f)),onlineFriendMeta(f,presence));
  const play=onlineBtn('',()=>{onlineFriendTarget=f;onlineShow('families')},'primary onlineFriendPlay');play.innerHTML=onlineGlyph('play');play.setAttribute('aria-label',ow('playFriend'));play.title=ow('playFriend');
  const more=onlineBtn('',()=>showAction(onlineFriendName(f),'',[[ow('renameFriend'),'',()=>onlineRenameFriend(f)],[ow('removeFriend'),'danger',()=>{showAction(ow('removeFriend'),ow('removeConfirm'),[[ow('removeFriend'),'danger',()=>{closeAction(true);onlineFriendResponse(f,'remove')} ]])}]]),'onlineFriendMore');
  more.innerHTML=onlineGlyph('more');more.setAttribute('aria-label',ow('friendOptions'));card.append(onlineFriendAvatar(f),identity,play,more);list.append(card)
 }
 if(onlineCanAddFriend())footer.append(onlineBtn(ow('addFriend'),()=>{onlineFriendCode='';onlineFriendResults=null;onlineShow('addFriend')},'primary'));else{footer.append(onlineEl('p',ow('googleRequired')),onlineBtn(ow('linkAccount'),onlineOpenAccount,'primary'))}
 root.append(list,footer)
}
function onlineRenderAddFriend(root){
 if(!onlineCanAddFriend()){root.append(onlineEl('p',ow('googleRequired')),onlineBtn(ow('linkAccount'),onlineOpenAccount,'primary'));return}
 const form=onlineEl('form',undefined,'onlineForm'),label=onlineEl('label',ow('friendSearch')),input=onlineEl('input');label.htmlFor='onlineFriendCode';input.id='onlineFriendCode';input.maxLength=32;input.autocomplete='off';input.autocapitalize='words';input.placeholder=ow('friendSearch');input.value=onlineFriendCode;input.disabled=onlineBusy;input.oninput=()=>{onlineFriendCode=input.value;onlineFriendResults=null};
 const submit=onlineBtn(ow('search'),()=>{},'primary');submit.type='submit';form.onsubmit=ev=>{ev.preventDefault();const q=onlineFriendCode.trim();if(q.length<2){input.focus();return}onlineRun('friend_search',{name_query:q},data=>{onlineFriendResults=Array.isArray(data)?data:[]})};
 form.append(label,input,submit);root.append(form);
 if(onlineFriendResults){if(!onlineFriendResults.length)root.append(onlineEl('p',ow('noSearchResults'),'onlineNotice'));for(const p of onlineFriendResults){const card=onlineEl('div',undefined,'onlineCard onlineSearchFriend'),info=onlineEl('div',undefined,'onlineFriendIdentity');info.append(onlineEl('strong',p.name));const id=onlinePublicId(p);if(id)info.append(onlineEl('small','ID: '+id,'onlinePublicId'));info.append(onlineEl('small',ow(p.online?'onlineNow':'offlineNow')));const existing=onlineFriends.find(f=>f.player?.code===p.code);if(existing)card.append(info,onlineEl('small',ow(existing.status==='accepted'?'friendAdded':'friendPending')));else card.append(info,onlineBtn(ow('sendFriend'),()=>onlineFriendRequest({code:p.code},()=>{onlineView='invitations'}),'primary'));root.append(card)}}
}
function onlineRenderFriendInvite(root,f){
 const box=onlineEl('div',undefined,'onlineCard onlineInviteCard');
 box.append(onlineEl('strong',f.incoming?f.player.name+' '+ow('friendReceived'):ow('friendSent')+' · '+f.player.name));
 if(f.incoming){const row=onlineEl('div',undefined,'onlineInviteActions');row.append(onlineBtn(ow('accept'),()=>onlineFriendResponse(f,'accept'),'primary'),onlineBtn(ow('decline'),()=>onlineFriendResponse(f,'decline')));box.append(row)}
 else box.append(onlineBtn(ow('cancelInvite'),()=>onlineFriendResponse(f,'cancel')));
 root.append(box)
}
function onlineRenderInbox(root){
 const pending=onlineInvites.filter(i=>i.status==='pending'),requests=onlineFriends.filter(f=>f.status==='pending');
 for(const incoming of [true,false]){
  const games=pending.filter(i=>i.incoming===incoming),friends=requests.filter(f=>f.incoming===incoming);
  if(!games.length&&!friends.length)continue;
  root.append(onlineEl('h2',ow(incoming?'incoming':'outgoing')));
  for(const f of friends)onlineRenderFriendInvite(root,f);for(const i of games)onlineRenderInvite(root,i)
 }
 const recent=onlineInvites.filter(i=>i.status!=='pending').slice(0,8);
 if(recent.length){root.append(onlineEl('h2',ow('recent')));for(const inv of recent)onlineRenderInvite(root,inv)}
 if(!pending.length&&!requests.length&&!recent.length)root.append(onlineEl('p',ow('noInvites'),'onlineNotice'))
}
function onlineRenderOpponentFriend(root,r,showExisting=true){
 if(!r?.winner||!r.guest_name||!onlineCanAddFriend())return;
 const code=r.opponent_code||onlineFriendByRoom[r.id],f=onlineFriends.find(x=>x.player?.code===code);
 if(f?.status==='accepted'){if(showExisting)root.append(onlineEl('small',ow('friendAdded')));return}
 if(f?.status==='pending'){root.append(onlineEl('small',ow('friendPending')));return}
 if(r.opponent_linked===true)root.append(onlineBtn(ow('addFriend'),()=>onlineFriendRequest({room_id:r.id}),'onlineAddOpponent'))
}
