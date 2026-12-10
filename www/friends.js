// Friends and unified invitations. Identity is tied to the existing anonymous session.
Object.assign(onlineWords.en,{friends:'Friends',invitations:'Invitations',addFriend:'Add friend',playerId:'Player ID',showId:'Show ID',copyId:'Copy ID',friendCode:'Enter player ID',sendFriend:'Send request',friendSent:'Friend request sent',friendReceived:'wants to add you as a friend',friendAdded:'Friends',friendPending:'Friend request pending',noFriends:'No friends yet.',noInvites:'No invitations yet.',incoming:'Received',outgoing:'Sent',recent:'Recent',onlineNow:'Online',offlineNow:'Offline',playFriend:'Play',inviteFriend:'Invite to play',removeFriend:'Remove friend',removeConfirm:'Remove this friend?',gameInviteReceived:'invites you to play',invalidPlayer:'Enter a valid player ID.',playerNotFound:'Player not found.',selfFriend:'This is your own ID.',friendUnavailable:'Friend request is no longer available.',friendLimit:'Friend list is full.',accepted:'Accepted',idUnavailable:'Could not load ID.'});
Object.assign(onlineWords.ru,{friends:'Друзья',invitations:'Приглашения',addFriend:'Добавить в друзья',playerId:'ID игрока',showId:'Показать ID',copyId:'Копировать ID',friendCode:'Введи ID игрока',sendFriend:'Отправить запрос',friendSent:'Запрос в друзья отправлен',friendReceived:'хочет добавить тебя в друзья',friendAdded:'В друзьях',friendPending:'Запрос в друзья ожидает ответа',noFriends:'Пока нет друзей.',noInvites:'Пока нет приглашений.',incoming:'Входящие',outgoing:'Отправленные',recent:'Недавние',onlineNow:'В сети',offlineNow:'Не в сети',playFriend:'Играть',inviteFriend:'Пригласить',removeFriend:'Удалить из друзей',removeConfirm:'Удалить этого друга?',gameInviteReceived:'приглашает сыграть',invalidPlayer:'Введи корректный ID игрока.',playerNotFound:'Игрок не найден.',selfFriend:'Это твой собственный ID.',friendUnavailable:'Запрос больше недоступен.',friendLimit:'Список друзей заполнен.',accepted:'Принято',idUnavailable:'Не удалось получить ID.'});
Object.assign(onlineWords.es,{friends:'Amigos',invitations:'Invitaciones',addFriend:'Agregar amigo',playerId:'ID de jugador',showId:'Mostrar ID',copyId:'Copiar ID',friendCode:'Ingresá el ID del jugador',sendFriend:'Enviar solicitud',friendSent:'Solicitud enviada',friendReceived:'quiere agregarte como amigo',friendAdded:'Amigos',friendPending:'Solicitud pendiente',noFriends:'Todavía no tenés amigos.',noInvites:'No hay invitaciones.',incoming:'Recibidas',outgoing:'Enviadas',recent:'Recientes',onlineNow:'En línea',offlineNow:'Desconectado',playFriend:'Jugar',inviteFriend:'Invitar',removeFriend:'Eliminar amigo',removeConfirm:'¿Eliminar a este amigo?',gameInviteReceived:'te invita a jugar',invalidPlayer:'Ingresá un ID válido.',playerNotFound:'No se encontró al jugador.',selfFriend:'Es tu propio ID.',friendUnavailable:'La solicitud ya no está disponible.',friendLimit:'Lista de amigos llena.',accepted:'Aceptada',idUnavailable:'No se pudo obtener el ID.'});
let onlinePlayer=null,onlineFriends=[],onlineFriendTarget=null,onlineFriendCode='',onlineFriendByRoom={},onlineProfileBusy=false,onlineProfileError='';
const onlineFriendErrors={INVALID_PLAYER_CODE:'invalidPlayer',PLAYER_NOT_FOUND:'playerNotFound',SELF_FRIEND:'selfFriend',FRIEND_UNAVAILABLE:'friendUnavailable',FRIEND_LIMIT:'friendLimit'};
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
function onlineRenderProfileId(){
 accountRender();const root=$('profileOnlineId');if(!root)return;
 root.replaceChildren();
 const group=onlineEl('div',undefined,'profileOnlineIdText');group.append(onlineEl('small',ow('playerId')),onlineEl('strong',onlinePlayer?onlineFormatId(onlinePlayer.code):'—'));root.append(group);
 const b=onlineBtn(onlinePlayer?ow('copyId'):ow('showId'),async()=>{
  if(onlinePlayer){onlineCopyId(true);return}
  if(onlineProfileBusy)return;onlineProfileBusy=true;onlineProfileError='';onlineRenderProfileId();
  try{onlinePlayer=await onlineRpc('profile')}catch{onlineProfileError='idUnavailable'}finally{onlineProfileBusy=false;onlineRenderProfileId()}
 });b.disabled=onlineProfileBusy;root.append(b);
 if(onlineProfileError)root.append(onlineEl('small',ow(onlineProfileError),'profileOnlineIdNotice'))
}
function initOnlineFriends(){onlineRenderProfileId()}
function onlineRenderHubLinks(root){
 const row=onlineEl('div',undefined,'onlineHubLinks');
 const count=onlineFriends.filter(f=>f.incoming&&f.status==='pending').length+onlineInvites.filter(i=>i.incoming&&i.status==='pending').length;
 for(const [label,icon,fn,badge] of [[ow('friends'),'friends',()=>onlineShow('friends'),0],[ow('invitations'),'invitations',()=>onlineShow('invitations'),count],[ow('history'),'history',()=>onlineLoadArchive(false),0]]){
  const b=onlineBtn('',fn,'onlineHubLink');b.setAttribute('aria-label',label);const glyph=onlineEl('span',undefined,'onlineHubIcon');glyph.innerHTML=onlineGlyph(icon);b.append(glyph,onlineEl('span',label));
  if(badge)b.append(onlineEl('span',String(badge),'onlineInboxBadge'));row.append(b)
 }
 root.append(row)
}
function onlineRenderFriends(root){
 const own=onlineEl('div',undefined,'onlineCard onlineOwnId');own.append(onlineEl('small',ow('playerId')),onlineEl('strong',onlineFormatId(onlinePlayer?.code)||'—'),onlineBtn(ow('copyId'),()=>onlineCopyId()));root.append(own,onlineBtn(ow('addFriend'),()=>{onlineFriendCode='';onlineShow('addFriend')},'primary'));
 const friends=onlineFriends.filter(f=>f.status==='accepted').sort((a,b)=>Number(b.player.online)-Number(a.player.online)||a.player.name.localeCompare(b.player.name));
 if(!friends.length)root.append(onlineEl('p',ow('noFriends'),'onlineNotice'));
 for(const f of friends){
  const card=onlineEl('div',undefined,'onlineCard onlineFriendCard'),identity=onlineEl('div',undefined,'onlineFriendIdentity'),presence=onlineEl('small',ow(f.player.online?'onlineNow':'offlineNow'),f.player.online?'onlinePresence active':'onlinePresence');
  identity.append(onlineEl('strong',f.player.name),presence);
  const play=onlineBtn(ow('playFriend'),()=>{onlineFriendTarget=f;onlineShow('families')},'primary');
  const remove=onlineBtn('⋮',()=>showAction(f.player.name,'',[[ow('removeFriend'),'danger',()=>{showAction(ow('removeFriend'),ow('removeConfirm'),[[ow('removeFriend'),'danger',()=>{closeAction(true);onlineFriendResponse(f,'remove')}],[t('cancel'),'',()=>closeAction(true)]])}],[t('cancel'),'',()=>closeAction(true)]]),'onlineFriendMore');
  remove.innerHTML=onlineGlyph('more');remove.setAttribute('aria-label',ow('removeFriend'));card.append(identity,play,remove);root.append(card)
 }
}
function onlineRenderAddFriend(root){
 const form=onlineEl('form',undefined,'onlineForm'),label=onlineEl('label',ow('friendCode')),input=onlineEl('input');label.htmlFor='onlineFriendCode';input.id='onlineFriendCode';input.maxLength=14;input.autocomplete='off';input.autocapitalize='characters';input.spellcheck=false;input.placeholder='ABCD-1234-EF56';input.value=onlineFormatId(onlineFriendCode);input.disabled=onlineBusy;input.oninput=()=>{onlineFriendCode=onlineNormalizeId(input.value);input.value=onlineFormatId(onlineFriendCode)};
 const submit=onlineBtn(ow('sendFriend'),()=>{},'primary');submit.type='submit';form.onsubmit=ev=>{ev.preventDefault();if(onlineFriendCode.length!==12){onlineError='invalidPlayer';renderOnline();return}onlineFriendRequest({code:onlineFriendCode},()=>{onlineView='invitations'})};
 form.append(label,input,submit);root.append(form)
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
function onlineRenderOpponentFriend(root,r){
 if(!r?.winner||!r.guest_name)return;
 const code=r.opponent_code||onlineFriendByRoom[r.id],f=onlineFriends.find(x=>x.player?.code===code);
 if(f?.status==='accepted'){root.append(onlineEl('small',ow('friendAdded')));return}
 if(f?.status==='pending'){root.append(onlineEl('small',ow('friendPending')));return}
 root.append(onlineBtn(ow('addFriend'),()=>onlineFriendRequest({room_id:r.id}),'onlineAddOpponent'))
}
