// Private friend rooms, authoritative online moves and server clocks (0.20.2).
const ONLINE_URL='https://nzwzqodtaizvdvrafdul.supabase.co';
const ONLINE_KEY='sb_publishable_pFWzlqMccClxqMzHUMr99Q_TU514c0k'; // public client key, never service role
const ONLINE_SESSION='tafl.online.session.v1';
const onlineWords={
en:{nav:'Online',title:'Play with a friend',desc:'Create a private room or join a friend.',create:'Create game',join:'Join game',family:'Choose a game',room:'Online room',code:'Room code',input:'Enter your friend’s room code',next:'Continue',copy:'Copy code',share:'Invite friend',paste:'Paste code',cancel:'Close room',back:'Back',waiting:'Waiting for a friend…',paired:'Friend connected',preview:'invites you to play',active:'Current room',resume:'Open room',loading:'Connecting…',failed:'Could not connect. Try again.',invalid:'Enter a six-character code.',unavailable:'Room not available or expired.',limit:'Too many attempts. Try again in a minute.',exists:'You already have an active room.',auth:'Online sign-in unavailable. Try again later.',closed:'The room has closed or expired.',copied:'Code copied',notCopied:'Copy the code manually.',leave:'Close this room for both players?',ready:'Both players are connected. Online moves will arrive in the next update.',expiry:'Waiting rooms expire after 30 minutes.',friend:'Friend',player:'Player',side:'Your side',time:'Time control',size:'Board size',createRoom:'Create room',unrated:'Private · unrated',retry:'Retry'},
ru:{nav:'Онлайн',title:'Играй с другом',desc:'Создай приватную комнату или вступи к другу.',create:'Создать игру',join:'Вступить в игру',family:'Выбери игру',room:'Онлайн-комната',code:'Код комнаты',input:'Введи код комнаты друга',next:'Продолжить',copy:'Копировать код',share:'Пригласить друга',paste:'Вставить код',cancel:'Закрыть комнату',back:'Назад',waiting:'Ожидание друга…',paired:'Друг подключился',preview:'приглашает сыграть',active:'Текущая комната',resume:'Открыть комнату',loading:'Подключение…',failed:'Не удалось подключиться. Попробуй снова.',invalid:'Введи код из шести символов.',unavailable:'Комната недоступна или истекла.',limit:'Слишком много попыток. Повтори через минуту.',exists:'У тебя уже есть активная комната.',auth:'Онлайн-авторизация недоступна. Попробуй позже.',closed:'Комната закрыта или истекла.',copied:'Код скопирован',notCopied:'Скопируй код вручную.',leave:'Закрыть комнату для обоих игроков?',ready:'Оба игрока подключились. Сетевые ходы появятся в следующем обновлении.',expiry:'Комната ожидания действует 30 минут.',friend:'Друг',player:'Игрок',side:'Твоя сторона',time:'Контроль времени',size:'Размер доски',createRoom:'Создать комнату',unrated:'Приватная · без рейтинга',retry:'Повторить'},
es:{nav:'En línea',title:'Jugá con un amigo',desc:'Creá una sala privada o unite a un amigo.',create:'Crear partida',join:'Unirse a partida',family:'Elegí un juego',room:'Sala en línea',code:'Código de sala',input:'Ingresá el código de tu amigo',next:'Continuar',copy:'Copiar código',share:'Invitar amigo',paste:'Pegar código',cancel:'Cerrar sala',back:'Volver',waiting:'Esperando a un amigo…',paired:'Amigo conectado',preview:'te invita a jugar',active:'Sala actual',resume:'Abrir sala',loading:'Conectando…',failed:'No se pudo conectar. Intentá de nuevo.',invalid:'Ingresá un código de seis caracteres.',unavailable:'Sala no disponible o vencida.',limit:'Demasiados intentos. Probá en un minuto.',exists:'Ya tenés una sala activa.',auth:'Inicio de sesión no disponible. Probá más tarde.',closed:'La sala se cerró o venció.',copied:'Código copiado',notCopied:'Copiá el código manualmente.',leave:'¿Cerrar la sala para ambos jugadores?',ready:'Ambos jugadores están conectados. Las jugadas en línea llegarán en la próxima actualización.',expiry:'Las salas de espera vencen en 30 minutos.',friend:'Amigo',player:'Jugador',side:'Tu bando',time:'Control de tiempo',size:'Tamaño',createRoom:'Crear sala',unrated:'Privada · sin puntuación',retry:'Reintentar'}
};
Object.assign(onlineWords.en,{game:'Online game',play:'Continue game',opponentTurn:'Opponent’s turn',sending:'Sending move…',resign:'Resign',resignAsk:'Resign this game?',leaveGame:'Leave game',result:'Game over',finish:'Finish turn',stale:'Game updated. Try the move again.',illegal:'Illegal move.',noClock:'Online clocks are coming in the next update.',resigned:'Opponent resigned or you resigned.',done:'Back to online',log:'Game log',menu:'Game menu',sync:'Reconnecting…',rules:'Rules',closed:'The room has closed or expired.'});
Object.assign(onlineWords.ru,{game:'Онлайн-партия',play:'Продолжить игру',opponentTurn:'Ход соперника',sending:'Отправка хода…',resign:'Сдаться',resignAsk:'Сдаться в этой партии?',leaveGame:'Выйти из игры',result:'Партия завершена',finish:'Завершить ход',stale:'Партия обновилась. Повтори ход.',illegal:'Недопустимый ход.',noClock:'Онлайн-таймеры появятся в следующем обновлении.',resigned:'Партия завершена сдачей.',done:'Вернуться в онлайн',log:'История ходов',menu:'Меню игры',sync:'Переподключение…',rules:'Правила'});
Object.assign(onlineWords.es,{game:'Partida en línea',play:'Continuar partida',opponentTurn:'Turno del rival',sending:'Enviando jugada…',resign:'Rendirse',resignAsk:'¿Rendirse en esta partida?',leaveGame:'Salir de la partida',result:'Partida terminada',finish:'Terminar turno',stale:'La partida se actualizó. Repetí la jugada.',illegal:'Jugada no válida.',noClock:'Los relojes en línea llegarán en la próxima actualización.',resigned:'Partida terminada por rendición.',done:'Volver a En línea',log:'Historial de jugadas',menu:'Menú de partida',sync:'Reconectando…',rules:'Reglas'});
Object.assign(onlineWords.en,{done:'Back to lobby',viewResult:'View result',timeout:'Time ran out'});Object.assign(onlineWords.ru,{done:'Вернуться в лобби',viewResult:'Посмотреть результат',timeout:'Время вышло'});Object.assign(onlineWords.es,{done:'Volver a la sala',viewResult:'Ver resultado',timeout:'Se acabó el tiempo'});
Object.assign(onlineWords.en,{history:'Game history',emptyHistory:'No completed games yet.',more:'Load more',rematch:'Rematch',inviteAgain:'Request rematch',inviteSent:'Invitation sent',inviteReceived:'invites you to play again',accept:'Accept',decline:'Decline',cancelInvite:'Cancel invitation',declined:'Invitation declined',cancelled:'Invitation cancelled',expired:'Invitation expired',inviteUnavailable:'Invitation is no longer available.',invitePending:'You already have a pending invitation.',replay:'Replay',finalPosition:'Final position',move:'Move',prev:'Previous',nextMove:'Next',busyPlayer:'One of the players already has an active game.'});
Object.assign(onlineWords.ru,{history:'История игр',emptyHistory:'Пока нет завершённых партий.',more:'Загрузить ещё',rematch:'Реванш',inviteAgain:'Запросить реванш',inviteSent:'Приглашение отправлено',inviteReceived:'приглашает сыграть ещё раз',accept:'Принять',decline:'Отклонить',cancelInvite:'Отменить приглашение',declined:'Приглашение отклонено',cancelled:'Приглашение отменено',expired:'Срок приглашения истёк',inviteUnavailable:'Приглашение больше недоступно.',invitePending:'У тебя уже есть ожидающее приглашение.',replay:'Просмотр партии',finalPosition:'Итоговая позиция',move:'Ход',prev:'Предыдущий',nextMove:'Следующий',busyPlayer:'У одного из игроков уже есть активная партия.'});
Object.assign(onlineWords.es,{history:'Historial de partidas',emptyHistory:'Todavía no hay partidas terminadas.',more:'Cargar más',rematch:'Revancha',inviteAgain:'Pedir revancha',inviteSent:'Invitación enviada',inviteReceived:'te invita a jugar otra vez',accept:'Aceptar',decline:'Rechazar',cancelInvite:'Cancelar invitación',declined:'Invitación rechazada',cancelled:'Invitación cancelada',expired:'Invitación vencida',inviteUnavailable:'La invitación ya no está disponible.',invitePending:'Ya tenés una invitación pendiente.',replay:'Repetición',finalPosition:'Posición final',move:'Jugada',prev:'Anterior',nextMove:'Siguiente',busyPlayer:'Uno de los jugadores ya tiene una partida activa.'});
Object.assign(onlineWords.en,{activeGames:'Active games',noActiveGames:'No active games',closeRoomAsk:'Close room?',closeRoomDetail:'Your friend will no longer be able to join this room.',keepRoom:'Cancel'});
Object.assign(onlineWords.ru,{activeGames:'Активные игры',noActiveGames:'Нет активных игр',closeRoomAsk:'Закрыть комнату?',closeRoomDetail:'Другой игрок больше не сможет войти в эту комнату.',keepRoom:'Отмена'});
Object.assign(onlineWords.es,{activeGames:'Partidas activas',noActiveGames:'No hay partidas activas',closeRoomAsk:'¿Cerrar la sala?',closeRoomDetail:'Tu amigo ya no podrá unirse a esta sala.',keepRoom:'Cancelar'});
Object.assign(onlineWords.en,{pasteFailed:'Could not paste a room code.'});Object.assign(onlineWords.ru,{pasteFailed:'Не удалось вставить код комнаты.'});Object.assign(onlineWords.es,{pasteFailed:'No se pudo pegar el código de sala.'});
const ow=k=>(onlineWords[lang]||onlineWords.en)[k]||k;
let onlineView='hub',onlineRoom=null,onlinePreview=null,onlineCode='',onlineBusy=false,onlineError='',onlineNotice='',onlinePoll=null,onlineSetupOrigin=false,onlineSession=null,onlineAuthTask=null;
let onlineEngine=null,onlineState=null,onlineSelection=-1,onlineDraft=[],onlineGameKey='',onlinePending=null,onlineReading=false,onlineEpoch=0,onlineResultSeen=null,onlineHistoryReturn=null;
let onlineClockTimer=null,onlineClockRefreshAt=0,onlineRooms=[];
let onlineInvites=[],onlineArchive=[],onlineArchiveMore=false,onlineArchiveRoom=null,onlineReplay=[],onlineReplayPly=0,onlineArchiveEngine=null;
function onlineVisible(){return !$('onlinePage').hidden}
function onlineName(){return accountLinked()?(cleanName(localProfile?.name)||accountGoogleName()||ow('player')):profileDisplayName()}
function onlineNormalizeCode(v){return String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)}
function onlineStored(){try{return JSON.parse(localStorage.getItem(ONLINE_SESSION)||'null')}catch{return null}}
function onlineSave(s){onlineSession=s;try{localStorage.setItem(ONLINE_SESSION,JSON.stringify(s))}catch{}if(typeof pushSessionChanged==='function')pushSessionChanged();if(typeof billingSessionChanged==='function')billingSessionChanged();return s}
async function onlineFetch(path,body,token){
 const sent=performance.now(),ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{const r=await fetch(ONLINE_URL+path,{method:'POST',headers:{apikey:ONLINE_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),signal:ctl.signal});
 const data=await r.json().catch(()=>null);if(!r.ok){if(data?.message==='ACCOUNT_DELETED'&&typeof accountClearDeletedLocal==='function'&&token&&(onlineSession||onlineStored())?.access_token===token)accountClearDeletedLocal();const err=Error(data?.message==='ACCOUNT_DELETED'?'ACCOUNT_DELETED':data?.error_code||data?.error||data?.code||'NETWORK');err.status=r.status;throw err}const clockData=data?.room||data;if(clockData&&typeof clockData==='object'&&clockData.server_now){Object.defineProperty(clockData,'clockReceived',{value:performance.now()});Object.defineProperty(clockData,'clockTransit',{value:Math.min(1000,(performance.now()-sent)/2)})}return data}finally{clearTimeout(timer)}
}
async function onlineAuth(force=false){
 if(onlineAuthTask)return onlineAuthTask;
 onlineAuthTask=(async()=>{
  const old=onlineSession||onlineStored();if(!force&&old?.access_token&&old.expires_at>Date.now()/1000+90)return old;
  let data;
  if(old?.refresh_token){
   data=await onlineFetch('/auth/v1/token?grant_type=refresh_token',{refresh_token:old.refresh_token});
  }else{data=await onlineFetch('/auth/v1/signup',{data:{}})}
  if(!data?.access_token||!data?.refresh_token)throw Error('AUTH_REQUIRED');
  if(data.user?.id)accountUser=data.user;return onlineSave({access_token:data.access_token,refresh_token:data.refresh_token,expires_at:data.expires_at||Math.floor(Date.now()/1000)+(data.expires_in||3600)});
 })();try{return await onlineAuthTask}finally{onlineAuthTask=null}
}
async function onlineRpc(action,payload={}){
 let session=await onlineAuth();let data;const endpoint='/rest/v1/rpc/'+(action==='player_overview'?'tafl_player_overview':action==='state'||action==='profile'||action.startsWith('friend_')||action.startsWith('direct_')?'tafl_friends_action':['history','detail','invite','accept','decline','cancel_invite'].includes(action)?'tafl_social_action':'tafl_room_action');if(action==='state'||action==='profile'||action.startsWith('friend_')||action.startsWith('direct_'))payload={...payload,name:onlineName()};
 try{data=await onlineFetch(endpoint,{action,payload},session.access_token)}
 catch(err){if(err.status!==401)throw err;session=await onlineAuth(true);data=await onlineFetch(endpoint,{action,payload},session.access_token)}
 if(data?.error)throw Error(data.error);return data;
}
function onlineErrorKey(err){return onlineFriendErrors[err?.message]||({INVALID_CODE:'invalid',ROOM_UNAVAILABLE:'unavailable',RATE_LIMIT:'limit',ACTIVE_ROOM:'exists',INVITE_UNAVAILABLE:'inviteUnavailable',INVITE_PENDING:'invitePending',STALE_GAME:'stale',ILLEGAL_MOVE:'illegal',AUTH_REQUIRED:'auth',anonymous_provider_disabled:'auth'})[err?.message]||'failed'}
function onlineStopPoll(){if(onlinePoll!==null)clearTimeout(onlinePoll);onlinePoll=null}
function onlineSchedule(){onlineStopPoll();if(onlineVisible()&&!document.hidden&&['hub','room','game','history','archiveGame','friends','invitations'].includes(onlineView))onlinePoll=setTimeout(()=>onlineRefresh(false),onlineView==='game'?1000:onlineRoom&&!onlineRoom.winner?3000:5000)}
async function onlineRefresh(show=true){
 if(onlineBusy||onlineReading||!onlineVisible()){onlineSchedule();return}
 const epoch=onlineEpoch,previous=onlineState,previousRoom=onlineRoom,previousError=onlineError;
 onlineReading=true;
 // Only initial entry needs a loading indicator. Background reads never lock the board.
 const initial=show&&!onlineRoom&&onlineView==='hub';if(initial){onlineBusy=true;onlineError='';renderOnline()}
 let changed=initial;
 try{
  const selected=['room','game'].includes(onlineView)?onlineRoom?.id:null;
  const state=await onlineRpc('state',selected?{room_id:selected}:{}),current=state?.room||null,invites=Array.isArray(state?.invites)?state.invites:[],rooms=Array.isArray(state?.rooms)?state.rooms:current&&!current.winner?[current]:[];
  if(epoch!==onlineEpoch||(!initial&&onlineBusy))return;
  changed=changed||(selected&&onlineRoomFingerprint(current)!==onlineRoomFingerprint(onlineRoom))||(!selected&&JSON.stringify(rooms.map(onlineRoomFingerprint))!==JSON.stringify(onlineRooms.map(onlineRoomFingerprint)))||JSON.stringify(invites)!==JSON.stringify(onlineInvites)||!!onlineError;
  onlineRooms=rooms;refreshOnlineStreak(!!current?.winner&&!previousRoom?.winner);
  const priorInvites=onlineInvites;onlineInvites=invites;changed=onlineApplyFriendsState(state)||changed;
  if(selected&&(!current||current.id!==selected)&&['room','game'].includes(onlineView)){onlineResetBoard();closeAction(true);if(!$('ruleModal').hidden)closeRules();onlineView='hub';onlineNotice='closed'}
  const accepted=!selected&&!!current&&!current.winner&&current.status==='paired'&&invites.some(i=>i.status==='accepted'&&i.new_room_id===current.id&&priorInvites.some(p=>p.id===i.id&&p.status==='pending'));
  if(accepted&&['hub','game','room','friends','invitations'].includes(onlineView)){onlineResetBoard();closeAction(true);if(!$('ruleModal').hidden)closeRules();onlineRoom=current;onlineEnterGame();changed=true}
  else if(selected){onlineRoom=current?.id===selected?current:null;if(onlineView==='room'&&onlineRoom?.status==='paired'){closeAction(true);onlineEnterGame();changed=true}}else{onlineRoom=null}
  if(onlineView==='game'&&current)onlineRebuild();onlineError='';
 }catch(err){if(epoch===onlineEpoch){onlineError=onlineErrorKey(err);changed=changed||onlineError!==previousError}}
 finally{
  onlineReading=false;if(initial)onlineBusy=false;
  if(changed&&onlineVisible()&&epoch===onlineEpoch){
   renderOnline();
   if(onlineView==='game'&&previous&&onlineState&&previousRoom?.id===onlineRoom?.id&&onlineState.log.length===previous.log.length+1){
    const board=$('onlineBoard');if(board)animateBoardMove(previous,onlineState,board)
   }
  }
  onlineSchedule()
 }
}
function onlineShow(view){if(view!=='player'){peerView=null;peerReplay=false}onlineView=view;onlineError='';onlineNotice='';renderOnline();syncBottomNav();onlineSchedule();pushPresence();if(view==='hub'&&!onlineBusy)onlineRefresh(false)}
function openOnline(initialView='hub'){
 initialView=['history','archiveGame'].includes(initialView)?initialView:'hub';
 if(!$('game').hidden||stage!=='gallery')return;
 if(!$('puzzlePage').hidden)closePuzzles();
 $('menu').hidden=true;$('onlinePage').hidden=false;$('brandHeader').hidden=initialView!=='hub';onlineShow(initialView);if(initialView==='hub')onlineRefresh();animatePanel($('onlinePage'));
}
function closeOnline(){peerView=null;peerReplay=false;profileOnlineReturn=null;onlineStopPoll();onlineStopClock();onlineResetBoard();onlineFriendTarget=null;$('onlinePage').hidden=true;$('menu').hidden=false;onlineView='hub';homeLayout();syncBottomNav();requestAnimationFrame(()=>scrollHome(false));pushPresence()}
function onlineBack(){if(onlineBusy&&['room','game','archiveGame','history','player'].includes(onlineView))return;if(!$('actionModal').hidden){closeAction(true);return}if(onlineView==='player'){leavePeer();return}if(onlineView==='hub')closeOnline();else if(onlineView==='archiveGame'){onlineArchiveRoom=null;onlineReplay=[];if(peerReplay&&peerView){peerReplay=false;onlineShow('player');$('onlinePage').scrollTop=peerView.position||0;return}if(profileOnlineReturn?.direct){returnFromProfileOnlineArchive();return}onlineShow('history')}else if(onlineView==='history'){if(!returnFromProfileOnlineArchive())onlineShow('hub')}else if(onlineView==='friends'||onlineView==='invitations')onlineShow('hub');else if(onlineView==='addFriend'){onlineShow('friends')}else if(onlineView==='families'&&onlineFriendTarget){onlineFriendTarget=null;onlineShow('friends')}else if(onlineView==='game'){if(!$('actionModal').hidden){closeAction(true);return}onlineResetBoard();onlineRoom=null;onlineShow('hub')}else if(onlineView==='room'){onlineRoom=null;onlineShow('hub')}else onlineShow(onlineView==='preview'?'join':'hub')}
function onlinePickFamily(k){const target=onlineFriendTarget;closeOnline();onlineFriendTarget=target;onlineSetupOrigin=true;setup(k);opponent='online';randomSide=true;clockChoice=0;updateMenu()}
function onlineSetupBack(){const from=onlineSetupOrigin;onlineSetupOrigin=false;showStage('gallery');if(from){openOnline();onlineShow('families')}}
async function onlineCreateFromSetup(){
 if(onlineBusy||!FAMILY_MODES.includes(mode))return;
 const payload={family:mode,board_size:selectedFamilySize(),side:randomSide?0:human,clock_minutes:clockChoice,name:onlineName()};
 onlineEpoch++;onlineBusy=true;onlineError='';$('play').disabled=true;
 try{if(onlineFriendTarget){const inv=await onlineRpc('direct_invite',{...payload,friend_id:onlineFriendTarget.id});onlineRememberInvite(inv);onlineFriendTarget=null;onlineSetupOrigin=false;showStage('gallery');openOnline();onlineShow('invitations')}else{onlineRoom=await onlineRpc('create',payload);onlineRememberRoom(onlineRoom);onlineSetupOrigin=false;showStage('gallery');openOnline();onlineShow('room')}}
 catch(err){onlineError=onlineErrorKey(err);if(onlineError==='exists'){onlineFriendTarget=null;onlineSetupOrigin=false;showStage('gallery');openOnline()}else{$('onlineSetupError').textContent=ow(onlineError);$('onlineSetupError').hidden=false}}
 finally{onlineBusy=false;$('play').disabled=false;if(onlineVisible())renderOnline();onlineSchedule()}
}
async function onlineRun(action,payload,done){
 if(onlineBusy)return;onlineEpoch++;onlineBusy=true;onlineError='';onlineNotice='';renderOnline();
 try{const r=await onlineRpc(action,payload);done(r)}catch(err){onlineError=onlineErrorKey(err)}
 finally{onlineBusy=false;if(onlineVisible())renderOnline();onlineSchedule()}
}
function onlineClipboardCode(value){const raw=String(value||'').trim().toUpperCase();if(/^[A-Z0-9]{6}$/.test(raw))return raw;const tokens=raw.match(/\b[A-Z0-9]{6}\b/g);if(tokens?.length)return tokens.at(-1);const compact=raw.replace(/[\s-]/g,'');return /^[A-Z0-9]{6}$/.test(compact)?compact:''}
async function onlinePasteCode(input){try{let value='';const native=window.Capacitor?.isNativePlatform?.()&&window.Capacitor?.Plugins?.TaflAuthBrowser?.readRoomClipboard;if(native){try{value=(await window.Capacitor.Plugins.TaflAuthBrowser.readRoomClipboard())?.text||''}catch{}}if(!value&&navigator.clipboard?.readText)value=await navigator.clipboard.readText();const code=onlineClipboardCode(value);if(!code)throw Error('CLIPBOARD');if(!['join','hub'].includes(onlineView))return;onlineCode=code;onlineError='';renderOnline();$(onlineView==='hub'?'onlineHubCode':'onlineCode')?.focus()}catch{if(!['join','hub'].includes(onlineView))return;onlineError='pasteFailed';renderOnline();$(onlineView==='hub'?'onlineHubCode':'onlineCode')?.focus()}}
function onlineLookup(){const c=onlineNormalizeCode(onlineCode);if(c.length!==6){onlineError='invalid';renderOnline();return}onlineCode=c;onlineRun('preview',{code:c},r=>{onlinePreview=r;onlineView='preview'})}
function onlineJoin(){onlineRun('join',{code:onlineCode,name:onlineName()},r=>{onlineRoom=r;onlineRememberRoom(r);onlinePreview=null;onlineEnterGame()})}
function onlineCloseRoom(){if(!onlineRoom||onlineRoom.status!=='waiting'||onlineBusy)return;const id=onlineRoom.id;showAction(ow('closeRoomAsk'),ow('closeRoomDetail'),[[ow('keepRoom'),'',()=>closeAction(true)],[ow('cancel'),'danger',()=>{closeAction(true);if(onlineRoom?.id!==id||onlineRoom.status!=='waiting')return;onlineRun('close',{room_id:id},()=>{onlineRooms=onlineRooms.filter(r=>r.id!==id);onlineRoom=null;onlineView='hub'})}]])}
async function onlineCopy(share=false){const code=onlineRoom?.code;if(!code)return;
 const message='TAFL Club · '+ow('code')+': '+code;
 try{if(share&&navigator.share){await navigator.share({title:'TAFL Club',text:message});return}if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(share?message:code);onlineNotice='copied'}catch(err){if(err?.name==='AbortError')return;onlineNotice='notCopied'}renderOnline()}
function onlineEl(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node}
function onlineBtn(label,fn,cls=''){const b=onlineEl('button',label,cls);b.type='button';b.disabled=onlineBusy;b.onclick=fn;return b}
function onlineInfo(r){return variants[r.family]?.title+' · '+r.board_size+'×'+r.board_size+(r.clock_minutes?' · '+r.clock_minutes+' '+t('clockMinutes'):'')}
function onlineRoomSide(r,joining=false){return joining||!r.is_host?3-r.host_side:r.host_side}
function onlineDeletedOpponent(r){return (r.is_host?r.guest_name:r.host_name)==='Deleted player'}
function onlineOpponent(r){return onlineDeletedOpponent(r)?deletionText('Deleted player'):(r.is_host?r.guest_name:r.host_name)||ow('friend')}
function onlineVs(r){return 'vs '+onlineOpponent(r)}
function onlineSideIcon(side){const token=onlineEl('span',undefined,'onlineSideIcon piece '+pieceClass(side));token.innerHTML=pieceIcon(side);token.setAttribute('aria-label',t(side===1?'attack':'defend'));return token}
function onlineTurnLabel(r){
 if(r.winner)return t(r.winner===3?'draw':r.winner===onlineRoomSide(r)?'won':'lost');
 if(r.status!=='paired')return ow('waiting');
 const count=r.move_count??(r.moves||[]).length,ply=count+(onlinePending?.room===r.id&&onlinePending.ply===count?1:0);
 return 1+ply%2===onlineRoomSide(r)?t('yourTurn'):ow('opponentTurn')
}
function onlineDetails(r,joining=false){
 const root=onlineEl('div',undefined,'onlineCard'),h=onlineEl('h2',undefined,'onlineLobbyTitle');
 h.append(onlineSideIcon(onlineRoomSide(r,joining)),onlineEl('span',joining?'vs '+r.host_name:r.status==='paired'?onlineVs(r):variants[r.family]?.title||r.family));
 root.append(h,onlineEl('p',r.status==='paired'||joining?onlineInfo(r):r.board_size+'×'+r.board_size+(r.clock_minutes?' · '+r.clock_minutes+' '+t('clockMinutes'):'')));return root
}
function renderOnline(){
 $('navOnlineLabel').textContent=ow('nav');$('setupOnlineName').textContent=ow('nav');$('setupOnlineHint').textContent=ow('friend');
 onlineRenderProfileId();if(!onlineVisible())return;
 const root=$('onlineContent'),head=$('onlineHead');$('onlinePage').dataset.view=onlineView;root.replaceChildren();root.classList.toggle('emptyOnlineHub',onlineView==='hub'&&!onlineRooms.length&&!onlineBusy&&!onlineError);head.hidden=onlineView==='hub';$('onlineBack').setAttribute('aria-label',ow('back'));const heading=$('onlineHeading');heading.replaceChildren();if(onlineView==='game'&&onlineRoom){heading.append(onlineSideIcon(onlineRoomSide(onlineRoom)),onlineEl('span',onlineVs(onlineRoom)))}else heading.textContent=ow(({families:'family',join:'join',preview:'join',room:'room',history:'history',archiveGame:'replay',friends:'friends',invitations:'invitations',addFriend:'addFriend'})[onlineView]||'nav');$('brandHeader').hidden=onlineView!=='hub';$('onlineMenuBtn').hidden=onlineView!=='game';const ended=onlineResultContext(),menuBtn=$('onlineMenuBtn');menuBtn.setAttribute('aria-label',ended?rt('reopen'):ow('menu'));menuBtn.classList.toggle('onlineResultReopen',ended);menuBtn.querySelector('svg').hidden=ended;$('onlineResultReopenLabel').hidden=!ended;$('onlineResultReopenLabel').textContent=rt('reopen');
 if(onlineView==='hub'){
  const section=onlineEl('section',undefined,'onlineActiveSection'),list=onlineEl('div',undefined,'onlineActiveList');
  section.append(onlineEl('h2',ow('activeGames'),'onlineSectionTitle'),list);
  if(onlineRooms.length)for(const r of onlineRooms)list.append(onlineActiveCard(r));else{const empty=onlineEl('div',undefined,'onlineEmptyState');empty.innerHTML='<svg viewBox="0 0 72 72" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="54" height="54" rx="9"/><path d="M27 9v54M45 9v54M9 27h54M9 45h54"/><circle cx="36" cy="36" r="7" fill="var(--bg)"/><path d="M32 36h8m-4-4v8"/></svg>';empty.append(onlineEl('p',ow('noActiveGames'),'onlineNotice onlineEmptyGames'));list.append(empty)}
  // Both ways into a friend's game are at the top; the code needs no extra page.
  const start=onlineEl('section',undefined,'onlineStart'),form=onlineEl('form',undefined,'onlineCodeForm'),input=onlineEl('input');
  input.id='onlineHubCode';input.type='text';input.maxLength=6;input.autocapitalize='characters';input.autocomplete='off';input.spellcheck=false;input.placeholder=hw('code');input.setAttribute('aria-label',ow('input'));input.value=onlineCode;input.disabled=onlineBusy;
  const go=onlineEl('button');go.type='submit';
  // One button: it pastes an invitation while the field is empty and joins once a code is there.
  const sync=()=>{input.value=onlineCode;go.textContent=onlineCode?hw('join'):ow('paste');go.disabled=onlineBusy||!!onlineCode&&onlineCode.length!==6};sync();
  input.oninput=()=>{onlineCode=onlineNormalizeCode(input.value);sync()};input.onpaste=ev=>{const code=onlineClipboardCode(ev.clipboardData?.getData('text')||'');if(code){ev.preventDefault();onlineCode=code;sync()}};
  form.onsubmit=ev=>{ev.preventDefault();if(onlineCode)onlineLookup();else onlinePasteCode(input)};form.append(input,go);
  start.append(onlineBtn(ow('create'),()=>{onlineFriendTarget=null;onlineShow('families')},'primary'),form);
  const links=onlineEl('nav',undefined,'onlineLobbyActions');onlineRenderHubLinks(links);
  root.append(start,section,links);
 }else if(onlineView==='player'){renderPeer(root)}else if(onlineView==='friends'){onlineRenderFriends(root)}else if(onlineView==='invitations'){onlineRenderInbox(root)}else if(onlineView==='addFriend'){onlineRenderAddFriend(root)}else if(onlineView==='history'){onlineRenderArchive(root)}else if(onlineView==='archiveGame'){onlineRenderReplay(root)}else if(onlineView==='families'){
  for(const k of FAMILY_MODES){const b=onlineBtn('',()=>onlinePickFamily(k),'onlineFamily'),info=onlineEl('span',undefined,'onlineFamilyInfo');info.append(onlineEl('strong',variants[k].title),onlineEl('small',sub(k)),onlineEl('small',familySizes(k).map(n=>n+'×'+n).join(' · '),'onlineFamilySizes'));b.append(preview(k),info,Object.assign(onlineEl('span',undefined,'onlineFamilyChevron'),{innerHTML:'<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>'}));root.append(b)}
 }else if(onlineView==='join'){
  const form=onlineEl('form',undefined,'onlineForm');const label=onlineEl('label',ow('input'));label.htmlFor='onlineCode';const input=onlineEl('input');input.id='onlineCode';input.type='text';input.maxLength=6;input.autocapitalize='characters';input.autocomplete='off';input.spellcheck=false;input.placeholder='K7M4P2';input.value=onlineCode;input.disabled=onlineBusy;input.oninput=()=>{onlineCode=onlineNormalizeCode(input.value);input.value=onlineCode};const submit=onlineBtn(ow('next'),onlineLookup,'primary');submit.type='submit';form.onsubmit=ev=>{ev.preventDefault();onlineLookup()};form.append(label,input,onlineBtn(ow('paste'),()=>onlinePasteCode(input)),submit);root.append(form)
 }else if(onlineView==='preview'&&onlinePreview){
  root.append(onlineDetails(onlinePreview,true),onlineBtn(ow('join'),onlineJoin,'primary'))
 }else if(onlineView==='game'&&onlineRoom){
  renderOnlineGame(root);
 }else if(onlineView==='room'&&onlineRoom){
  const r=onlineRoom;root.append(onlineDetails(r));
  root.append(onlineEl('p',onlineTurnLabel(r),'onlineNotice'));
  if(r.status==='paired')root.append(onlineBtn(ow('play'),()=>{onlineEnterGame();renderOnline();onlineSchedule()},'primary'));
  else{const code=onlineEl('div',undefined,'onlineCard onlineCodeCard');code.append(onlineEl('small',ow('code')),onlineEl('strong',r.code),onlineBtn(ow('copy'),()=>onlineCopy(false)));root.append(code,onlineBtn(ow('share'),()=>onlineCopy(true),'primary'),onlineEl('small',ow('expiry')))}
  if(r.status==='waiting')root.append(onlineBtn(ow('cancel'),onlineCloseRoom,'onlineDanger'))
 }
 if(onlineBusy&&onlineView!=='game'&&!onlinePending)root.append(onlineEl('p',ow('loading'),'onlineNotice'));
 if(onlineError&&(!onlineResultContext()||$('resultModal').hidden)){const msg=onlineEl('p',ow(onlineError),'onlineError');msg.setAttribute('role','alert');root.append(msg);if(['hub','room','game','history','archiveGame','friends','invitations'].includes(onlineView))root.append(onlineBtn(ow('retry'),()=>onlineView==='history'?onlineLoadArchive(false):onlineView==='archiveGame'&&!onlineArchiveRoom&&profileOnlineReturn?.id?onlineLoadDetail(profileOnlineReturn.id):onlineRefresh()))}
 if(onlineNotice)root.append(onlineEl('p',ow(onlineNotice),'onlineNotice'));
 syncBottomNav();onlineStartClock();
}
function initOnline(){
 $('navOnline').onclick=()=>{if(!onlineVisible())openOnline()};
 $('onlineBack').onclick=onlineBack;$('onlineMenuBtn').onclick=onlineOpenMenu;
 const games=$('navGames').onclick,puzzles=$('puzzleOpen').onclick;
 $('navGames').onclick=()=>{if(onlineVisible())closeOnline();else games?.()};
 $('puzzleOpen').onclick=()=>{if(onlineVisible())closeOnline();puzzles?.()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){onlineStopPoll();onlineStopClock()}else if(onlineVisible()){onlineRefresh(false);onlineStartClock()}});
 window.addEventListener('online',()=>{if(onlineVisible())onlineRefresh(false)});
 window.addEventListener('focus',()=>{if(onlineVisible()&&!document.hidden)onlineRefresh(false)});
 initOnlineFriends();renderOnline();
}

function onlineResetBoard(){if(onlineResultContext())closeResult();if(onlineHistoryReturn){$('historyModal').hidden=true;onlineHistoryReturn=null}onlineResultSeen=null;onlineEngine=null;onlineState=null;onlineSelection=-1;onlineDraft=[];onlineGameKey=''}
function onlineRebuild(){
 const r=onlineRoom;if(!r||r.status!=='paired')return;
 const key=JSON.stringify([r.id,r.moves||[],r.winner||0,r.finish_reason||'']);
 if(key===onlineGameKey&&onlineState)return;
 const eng=familyEngine(r.family,r.board_size,2);let state=eng.start();
 for(const m of r.moves||[])state=eng.record(state,m);
 onlineEngine=eng;onlineState=state;onlineGameKey=key;onlineSelection=-1;onlineDraft=[];
 if(typeof telemetryOnlineStart==='function')telemetryOnlineStart(r,eng,onlineSide());
}
function onlineEnterGame(){onlineResetBoard();onlineView='game';onlineRebuild();pushPresence(true)}
function onlineSide(){return onlineRoom?.is_host?onlineRoom.host_side:3-onlineRoom.host_side}
function onlineTurn(){return !!onlineState&&!onlineRoom?.winner&&!onlineState.win&&onlineState.turn===onlineSide()&&!onlineBusy&&!onlineError&&(!onlineTimed(onlineRoom)||onlineClockLeft(onlineSide())>0)}
async function onlineGameAction(action,path=null){
 if(onlineBusy||!onlineRoom||onlineRoom.winner)return;
 const payload={action,room_id:onlineRoom.id,ply:(onlineRoom.moves||[]).length,path},previous=onlineState;
 let animation=Promise.resolve();
 if(action==='move'){
  if(!onlineTurn())return;
  try{onlinePending={room:payload.room_id,ply:payload.ply,state:onlineEngine.record(previous,path),clock:onlineTimed(onlineRoom)?[0,onlineClockLeft(1),onlineClockLeft(2)]:null,clockAt:performance.now()}}catch{onlineError='illegal';renderOnline();return}
 }
 onlineEpoch++;onlineBusy=true;onlineError='';onlineSelection=-1;onlineDraft=[];renderOnline();
 if(onlinePending){const next=onlinePending.state,board=$('onlineBoard');if(board)animation=animateBoardMove(previous,next,board);tone(next.win?'end':next.cap.length?'capture':'move');haptic(next.cap.length?'capture':'move')}
 try{
  let session=await onlineAuth();let data;
  try{data=await onlineFetch('/functions/v1/tafl-game',payload,session.access_token)}
  catch(err){if(err.status!==401)throw err;session=await onlineAuth(true);data=await onlineFetch('/functions/v1/tafl-game',payload,session.access_token)}
  if(data?.error)throw Error(data.error);
  onlineRoom=data;onlineRememberRoom(data);onlineRebuild();if(data.winner)refreshOnlineStreak(true);
 }catch(err){
  onlineError=onlineErrorKey(err);
  // Resolve an uncertain outcome with a read, not a duplicate mutation.
  try{const current=await onlineRpc('current',{room_id:payload.room_id});if(current&&current.id===payload.room_id){onlineRoom=current;onlineRememberRoom(current);onlineGameKey='';onlineRebuild();if(action==='move'&&JSON.stringify(current.moves?.[payload.ply])===JSON.stringify(path)||action==='resign'&&current.winner)onlineError=''}else{onlineRoom=null;onlineView='hub'}}catch{}
 }finally{
  await animation;onlinePending=null;onlineBusy=false;if(onlineVisible())renderOnline();onlineSchedule()
 }
}
function onlineOpenMenu(){
 if(!onlineRoom)return;if(onlineRoom.winner){onlineOpenResult();return}
 const r=onlineRoom,buttons=[[t('resumeGame'),'primary',()=>closeAction(true)],[ow('log'),'',()=>onlineOpenHistory('menu')],[ow('rules'),'',()=>{closeAction(true);openRules(r.family)}]];
 if(!r.winner)buttons.push([ow('resign'),'danger',()=>{if(onlineBusy)return;showAction(ow('resign'),ow('resignAsk'),[[ow('resign'),'danger',()=>{closeAction(true);onlineGameAction('resign')}],[t('cancel'),'',onlineOpenMenu]])}]);
 showAction(ow('menu'),'',buttons,true);
}
function onlineCell(i){
 if(!onlineTurn())return;const eng=onlineEngine,g=onlineState,b=onlineDraft.length?eng.apply(g.b,onlineDraft).b:g.b;
 if(!onlineDraft.length&&eng.S[b[i]]===onlineSide()){onlineSelection=onlineSelection===i?-1:i;renderOnline();return}
 if(onlineSelection<0||!(onlineDraft.length?eng.continuations(b,onlineSelection):eng.dest(b,onlineSelection)).includes(i))return;
 const path=onlineDraft.length?[...onlineDraft,i]:[onlineSelection,i],q=eng.apply(g.b,path);
 if(eng.berserk&&!q.win&&q.cap.length&&eng.continuations(q.b,i).length){onlineDraft=path;onlineSelection=i;renderOnline();return}
 onlineGameAction('move',path)
}
function renderOnlineGame(root){
 try{onlineRebuild()}catch{root.append(onlineEl('p',ow('failed'),'onlineError'));return}
 const r=onlineRoom,eng=onlineEngine,g=onlinePending?.room===r.id&&onlinePending.ply===(r.moves||[]).length?onlinePending.state:onlineState;if(!eng||!g)return;const side=onlineSide(),winner=r.winner||(!onlinePending&&g.win),flip=side===1;
 const other=r.is_host?r.guest_name:r.host_name,me=r.is_host?r.host_name:r.guest_name;
 const makeSeat=(name,s)=>{const seat=onlineEl('div',undefined,'aiSeat onlineMatchSeat'),card=onlineEl('div',undefined,'playerCard'),token=onlineEl('span',undefined,'countToken '+(s===1?'black':'white')),info=onlineEl('div',undefined,'playerInfo'),line=onlineEl('div',undefined,'playerLine');line.append(onlineEl('span',name||ow('player'),'playerIdentity'));if(onlineTimed(r)){const clock=onlineEl('span',clockFormat(onlineClockLeft(s)),'matchClock aiClock onlineClock');clock.dataset.side=String(s);line.append(clock)}const alive=x=>g.b.filter(p=>eng.S[p]===x&&p!==3).length,start=x=>x===1?eng.startA:eng.startW,count=onlineEl('div',alive(s)+'/'+start(s),'count'),tray=onlineEl('div',undefined,'tray');tray.setAttribute('aria-hidden','true');renderTray(tray,s===1?'white':'black',start(3-s)-alive(3-s));info.append(line,count);card.append(token,info,tray);if(!winner&&g.turn===s){card.classList.add('activePlayer');card.setAttribute('aria-current','true')}seat.append(card);return seat};
 const upper=onlineEl('div',undefined,'onlineMatchUpper'),lower=onlineEl('div',undefined,'onlineMatchLower');upper.append(makeSeat(other,3-side));root.append(upper);
 const view=onlineDraft.length?{...g,...eng.apply(g.b,onlineDraft)}:g,b=view.b,targets=onlineSelection>=0?(onlineDraft.length?eng.continuations(b,onlineSelection):eng.dest(b,onlineSelection)):[];
 const board=onlineEl('div',undefined,'board onlineBoard');board.id='onlineBoard';board.style.gridTemplateColumns='repeat('+eng.n+',minmax(0,1fr))';
 for(let j=0;j<eng.L;j++){const i=flip?eng.L-1-j:j,p=b[i],cell=onlineEl('button');cell.type='button';cell.className='sq '+((i%eng.n+Math.floor(i/eng.n))%2?'alt ':'')+(eng.goal(i)?'goal ':'')+(eng.restricted(i)?'restricted ':'')+(view.last?.includes(i)?'last ':'')+(view.cap?.includes(i)?'cap ':'')+(onlineSelection===i?'sel':'');cell.setAttribute('aria-label',eng.name(i));cell.dataset.square=String(i);cell.innerHTML=squareIcon(eng,i,j)+(p?'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>':targets.includes(i)?'<span class="dot"></span>':'');cell.onclick=()=>onlineCell(i);board.append(cell)}
 root.append(onlineBoardFrame(board,eng,flip));lower.append(makeSeat(me,side));root.append(lower);
 if(onlineHistoryReturn&&!$('historyModal').hidden)renderHistoryRows(onlineEngine,onlineState,onlineInfo(r));
 if(winner){onlineSyncResult()}
 else{const status=onlineEl('p',onlineError?ow('sync'):g.turn===side?t('yourTurn'):ow('opponentTurn'),'onlineStatus');status.setAttribute('role','status');lower.append(status);if(onlineDraft.length)lower.append(onlineBtn(ow('finish'),()=>onlineGameAction('move',onlineDraft.slice()),'primary'));}
}

// The online game never touches offline hist, saves, clocks or Elo. The modals
// share the offline markup, history row renderer, clipboard flow and statistics.
function onlineResultContext(){return onlineVisible()&&onlineView==='game'&&!!onlineRoom?.winner}
function onlinePlayerName(r,side){return (r.host_side===side?r.host_name:r.guest_name)||ow('player')}
function onlineGameCause(r,g){return r.finish_reason==='timeout'?ow('timeout'):r.finish_reason==='resigned'?ow('resigned'):reason(g.why||r.finish_reason)}
function onlineHistoryText(){
 const archive=onlineView==='archiveGame',r=archive?onlineArchiveRoom:onlineRoom,g=archive?onlineReplay.at(-1):onlineState,eng=archive?onlineArchiveEngine:onlineEngine;if(!r||!g||!eng)return '';
 const side=onlineRoomSide(r),outcome=r.winner?t(r.winner===3?'draw':r.winner===side?'won':'lost')+' · '+onlineGameCause(r,g):'—';
 return t('analyze')+' '+onlineInfo(r)+'. '+t('playing')+' '+t(side===1?'black':'white')+'. '+t('black')+': '+onlinePlayerName(r,1)+', '+t('white')+': '+onlinePlayerName(r,2)+'.\nRules JSON: '+JSON.stringify(eng.config)+'\n'+(eng.officers?t('boardCodes'):t('boardText'))+':\n'+Array.from({length:eng.n},(_,i)=>g.b.slice(i*eng.n,(i+1)*eng.n).join('')).join('\n')+'\n'+t('history')+': '+g.log.map(l=>t(l.s===1?'black':'white')+' '+l.m.map(eng.name).join('–')+(l.cap?' ('+t('captured')+' '+l.cap+')':'')).join(', ')+'\n'+t('result')+': '+outcome+'\n'+t('next')+': '+(r.winner?t('finished'):t(g.turn===1?'black':'white'));
}
function onlineOpenHistory(from='menu'){
 const archive=from==='archive',r=archive?onlineArchiveRoom:onlineRoom,eng=archive?onlineArchiveEngine:onlineEngine,g=archive?onlineReplay.at(-1):onlineState;if(!r||!g||!eng)return;
 closeAction(true);closeResult();onlineHistoryReturn=from;
 renderHistoryRows(eng,g,onlineInfo(r));
 $('copyStatus').textContent='';$('exportText').hidden=true;$('historyModal').hidden=false;
}
function onlineCloseHistory(){
 const from=onlineHistoryReturn;onlineHistoryReturn=null;$('historyModal').hidden=true;
 if(from==='archive'||!onlineVisible()||onlineView!=='game')return;
 if(onlineRoom?.winner||from==='result')onlineOpenResult();else onlineOpenMenu();
}
function onlineRenderResult(){
 const r=onlineRoom,g=onlineState;if(!r?.winner||!g)return;
 const winner=r.winner,draw=winner===3,won=winner===onlineSide(),node=$('resultModal');resetReplay(true,onlineEngine,g);
 node.dataset.outcome=draw?'draw':won?'win':'loss';node.classList.toggle('resultTimed',onlineTimed(r));
 $('resultTitle').textContent=draw?rt('draw'):rt(won?'victory':'defeat');
 $('resultCause').textContent=onlineGameCause(r,g);
 $('resultMeta').textContent=onlineInfo(r)+' · '+onlineVs(r);
 $('resultRating').hidden=true;$('resultUndo').hidden=true;$('resultUndo').disabled=true;
 $('resultClose').setAttribute('aria-label',rt('inspect'));$('resultClose').title=rt('inspect');
 const m=resultMetrics(g.log);$('resultTotalMoves').textContent=m.moves;$('resultTotalCaptures').textContent=m.captures;
 $('resultMovesLabel').textContent=rt('moves');$('resultCapturesLabel').textContent=rt('captures');$('resultSideMovesLabel').textContent=rt('moves');$('resultSideCapturesLabel').textContent=rt('taken');$('resultSideTimeLabel').textContent=rt('time');$('resultSideTimeLabel').hidden=!onlineTimed(r);
 for(const [side,color] of [[1,'Black'],[2,'White']]){
  $('result'+color+'Name').textContent=onlinePlayerName(r,side);
  $('result'+color+'Moves').textContent=m.sides[side].moves;
  $('result'+color+'Captures').textContent=m.sides[side].captures;
  $('result'+color+'Time').hidden=!onlineTimed(r);if(onlineTimed(r))$('result'+color+'Time').textContent=clockFormat(Math.max(0,r.clock_minutes*60000-onlineClockLeft(side)));$('result'+color+'Row').classList.toggle('resultWinner',winner===side);
 }
 $('resultLog').hidden=false;$('resultLog').textContent=t('gameLog');
 const invitation=onlineInvitationFor(r.id);$('newGameAction').hidden=onlineDeletedOpponent(r)||!!invitation&&invitation.status==='pending';$('newGameAction').textContent=ow('rematch');$('newGameAction').disabled=onlineBusy;
 const inviteBox=$('onlineResultInvite');inviteBox.replaceChildren();inviteBox.hidden=false;onlineRenderOpponentFriend(inviteBox,r);if(invitation)onlineRenderInvite(inviteBox,invitation,true);if(onlineError){inviteBox.hidden=false;const msg=onlineEl('p',ow(onlineError),'onlineError');msg.setAttribute('role','alert');inviteBox.append(msg)}
 $('menuGameAction').hidden=false;$('menuGameAction').textContent=ow('done');$('menuGameAction').disabled=onlineBusy;
}
function onlineOpenResult(){
 if(!onlineResultContext()||!onlineState||onlinePending||onlineBusy)return;
 closeAction(true);if(!$('ruleModal').hidden)closeRules();
 onlineResultSeen=onlineRoom.id;onlineRenderResult();dockResult($('onlinePage'));
}
function onlineSyncResult(){
 if(onlineHistoryReturn&&!$('historyModal').hidden){renderHistoryRows(onlineEngine,onlineState,onlineInfo(onlineRoom));return}
 if(!onlineResultContext()||onlineBusy||onlinePending)return;
 if(onlineResultSeen!==onlineRoom.id){if(typeof telemetryOnlineEnd==='function')telemetryOnlineEnd(onlineRoom,onlineEngine,onlineSide());onlineOpenResult();}
 else if(!$('resultModal').hidden)onlineRenderResult();
}
function onlineReturnLobby(){
 if(!onlineResultContext()||onlineBusy)return;
 closeResult();
 const id=onlineRoom.id;onlineRun('close',{room_id:id},()=>{onlineResetBoard();onlineRooms=onlineRooms.filter(r=>r.id!==id);onlineRoom=null;onlineView='hub'});
}

function onlineRoomFingerprint(r){if(!r)return '';const {server_now,...state}=r;return JSON.stringify(state)}
function onlineTimed(r){return !!(r&&r.clock_minutes>0&&Number.isFinite(r.black_ms)&&Number.isFinite(r.white_ms))}
function onlineClockLeft(side){
 const r=onlineRoom;if(!onlineTimed(r))return 0;
 const ply=(r.moves||[]).length,active=1+ply%2;
 const pending=onlinePending?.room===r.id&&onlinePending.ply===ply?onlinePending:null;
 if(pending?.clock){const next=3-active;return Math.max(0,pending.clock[side]-(side===next&&!pending.state.win?Math.max(0,performance.now()-pending.clockAt):0))}
 let left=side===1?r.black_ms:r.white_ms;
 if(!r.winner&&r.turn_started_at&&side===active){
  const server=Date.parse(r.server_now),start=Date.parse(r.turn_started_at);
  const now=Number.isFinite(server)?server+(r.clockTransit||0)+Math.max(0,performance.now()-(r.clockReceived??performance.now())):Date.now();
  left-=Math.max(0,now-start)
 }
 return Math.max(0,left)
}
function onlineStopClock(){if(onlineClockTimer!==null){clearInterval(onlineClockTimer);onlineClockTimer=null}}
function onlineClockTick(){
 if(!onlineVisible()||document.hidden||!onlineTimed(onlineRoom)){onlineStopClock();return}
 const r=onlineRoom,ply=(r.moves||[]).length,active=onlinePending?.room===r.id&&onlinePending.ply===ply?2-ply%2:1+ply%2;
 for(const el of document.querySelectorAll('#onlineContent .onlineClock')){const side=Number(el.dataset.side),left=onlineClockLeft(side),value=clockFormat(left);if(el.textContent!==value)el.textContent=value;el.classList.toggle('running',!r.winner&&active===side);el.classList.toggle('urgent',left<=30000);el.setAttribute('aria-label',t(side===1?'black':'white')+' · '+t('timeRemaining')+' '+value)}
 if(!r.winner&&!onlinePending&&onlineClockLeft(active)<=0&&!onlineBusy&&!onlineReading&&performance.now()-onlineClockRefreshAt>=1000){onlineClockRefreshAt=performance.now();onlineRefresh(false)}
}
function onlineStartClock(){if(!onlineVisible()||document.hidden||!onlineTimed(onlineRoom)){onlineStopClock();return}if(onlineClockTimer===null)onlineClockTimer=setInterval(onlineClockTick,100);onlineClockTick()}

// A finished game is immutable and separate from the current room.
function onlineInvitationFor(id){return onlineInvites.find(i=>i.source_id===id&&(i.status==='pending'||i.status==='declined'||i.status==='expired'||i.status==='cancelled'))||null}
function onlineRememberInvite(inv){if(!inv?.id)return;onlineInvites=[inv,...onlineInvites.filter(i=>i.id!==inv.id)]}
function onlineRequestRematch(room=onlineRoom){if(!room?.winner||onlineDeletedOpponent(room))return;onlineRun('invite',{room_id:room.id},onlineRememberInvite)}
function onlineRespondInvite(inv,action){
 const rpc=inv.kind==='direct'?({accept:'direct_accept',decline:'direct_decline',cancel_invite:'direct_cancel'})[action]:action;
 if(action==='accept'){
  onlineRun(rpc,{invite_id:inv.id,name:onlineName()},r=>{
   if(!r?.id)return;onlineRememberInvite({...inv,status:'accepted',new_room_id:r.id});
   onlineResetBoard();closeResult();closeAction(true);onlineRoom=r;onlineRememberRoom(r);onlineEnterGame()
  })
 }else onlineRun(rpc,{invite_id:inv.id},onlineRememberInvite)
}
function onlineRenderInvite(root,inv,compact=false){
 const box=onlineEl('div',undefined,compact?'onlineInviteInline':'onlineCard onlineInviteCard');
 if(inv.status==='pending'){
  box.append(onlineEl('strong',inv.incoming?inv.opponent+' '+ow(inv.kind==='direct'?'gameInviteReceived':'inviteReceived'):ow('inviteSent')+' · '+inv.opponent));
  box.append(onlineEl('small',(variants[inv.family]?.title||inv.family)+' · '+inv.board_size+'×'+inv.board_size+(inv.clock_minutes?' · '+inv.clock_minutes+' '+t('clockMinutes'):'')));
  if(inv.incoming){const actions=onlineEl('div',undefined,'onlineInviteActions');actions.append(onlineBtn(ow('accept'),()=>onlineRespondInvite(inv,'accept'),'primary'),onlineBtn(ow('decline'),()=>onlineRespondInvite(inv,'decline')));box.append(actions)}
  else box.append(onlineBtn(ow('cancelInvite'),()=>onlineRespondInvite(inv,'cancel_invite')))
 }else{box.append(onlineEl('small',ow(inv.status)+' · '+inv.opponent))}
 root.append(box)
}
function onlineRenderInvites(root){
 for(const inv of onlineInvites.filter(i=>i.status==='pending'))onlineRenderInvite(root,inv);
 const last=onlineInvites.find(i=>!i.incoming&&['declined','expired','cancelled'].includes(i.status));if(last&&!onlineInvites.some(i=>i.source_id===last.source_id&&i.status==='pending'))onlineRenderInvite(root,last)
}
function onlineLoadArchive(more=false){
 if(onlineBusy)return;
 if(!more){onlineArchive=[];onlineArchiveMore=false;onlineView='history'}
 return onlineRun('history',{offset:more?onlineArchive.length:0},data=>{
  onlineArchive=[...onlineArchive,...(data.items||[]).filter(r=>!onlineArchive.some(x=>x.id===r.id))];onlineArchiveMore=!!data.more
 })
}
function onlineRenderArchive(root){
 if(!onlineArchive.length&&!onlineBusy)root.append(onlineEl('p',ow('emptyHistory'),'onlineNotice'));
 for(const r of onlineArchive){
  const card=onlineDetails(r),meta=onlineEl('div',undefined,'onlineArchiveMeta');
  if(r.opponent_linked&&!onlineDeletedOpponent(r))peerLink(card.querySelector('.onlineLobbyTitle'),{name:onlineOpponent(r),code:r.opponent_code});
  const date=r.finished_at?new Date(r.finished_at):null;
  meta.append(onlineEl('strong',onlineTurnLabel(r)),onlineEl('small',date&&!isNaN(date)?date.toLocaleDateString(lang==='ru'?'ru-RU':lang==='es'?'es-AR':lang):''));
  card.append(meta,onlineEl('small',r.move_count+' '+t('moves')),onlineBtn(ow('replay'),()=>onlineLoadDetail(r.id)));
  root.append(card)
 }
 if(onlineArchiveMore)root.append(onlineBtn(ow('more'),()=>onlineLoadArchive(true)))
}
function onlineLoadDetail(id){
 return onlineRun('detail',{room_id:id},r=>{
  const eng=familyEngine(r.family,r.board_size,2),states=[eng.start()];
  for(const m of r.moves||[])states.push(eng.record(states.at(-1),m));
  onlineArchiveRoom=r;onlineArchiveEngine=eng;onlineReplay=states;onlineReplayPly=0;onlineView='archiveGame'
 })
}
function onlineRenderReplay(root){
 const r=onlineArchiveRoom,eng=onlineArchiveEngine,g=onlineReplay[onlineReplayPly];if(!r||!g||!eng)return;
 const summary=onlineEl('div',undefined,'onlineReplaySummary'),info=onlineEl('div',undefined,'onlineReplayIdentity'),title=onlineEl('div',undefined,'onlineLobbyTitle');title.append(onlineSideIcon(onlineRoomSide(r)),onlineEl('strong',onlineVs(r)));info.append(title,onlineEl('small',onlineInfo(r)));const outcome=onlineEl('strong',onlineTurnLabel(r),'onlineReplayOutcome');outcome.dataset.outcome=r.winner===3?'draw':r.winner===onlineRoomSide(r)?'win':'loss';summary.append(info,outcome);root.append(summary);
 const board=onlineEl('div',undefined,'board onlineBoard');board.style.gridTemplateColumns='repeat('+eng.n+',minmax(0,1fr))';
 for(let j=0;j<eng.L;j++){const i=onlineRoomSide(r)===1?eng.L-1-j:j,p=g.b[i],cell=onlineEl('div',undefined,'sq '+((i%eng.n+Math.floor(i/eng.n))%2?'alt ':'')+(eng.goal(i)?'goal ':'')+(eng.restricted(i)?'restricted ':'')+(g.last?.includes(i)?'last ':'')+(g.cap?.includes(i)?'cap ':''));cell.innerHTML=squareIcon(eng,i,j)+(p?'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>':'');board.append(cell)}
 const boardSlot=onlineEl('div',undefined,'onlineReplayBoardSlot');boardSlot.append(onlineBoardFrame(board,eng,onlineRoomSide(r)===1));root.append(boardSlot);
 const controls=onlineEl('div',undefined,'onlineReplayControls'),last=onlineReplay.length-1;
 const first=onlineBtn('«',()=>{onlineReplayPly=0;renderOnline()}),prev=onlineBtn('‹',()=>{onlineReplayPly--;renderOnline()}),next=onlineBtn('›',()=>{onlineReplayPly++;renderOnline()}),end=onlineBtn('»',()=>{onlineReplayPly=last;renderOnline()});
 first.disabled=prev.disabled=onlineReplayPly===0;next.disabled=end.disabled=onlineReplayPly===last;
 for(const [el,label] of [[first,ow('move')+' 0'],[prev,ow('prev')],[next,ow('nextMove')],[end,ow('finalPosition')]])el.setAttribute('aria-label',label);
 first.innerHTML='<svg class="taflUiIcon" style="transform:scaleX(-1)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4v16" /><path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" /></svg>';prev.innerHTML='<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>';next.innerHTML='<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>';end.innerHTML='<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4v16" /><path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" /></svg>';controls.append(first,prev,onlineEl('span',onlineReplayPly+' / '+last,'onlineReplayPly'),next,end);const footer=onlineEl('div',undefined,'onlineReplayFooter'),tools=onlineEl('div',undefined,'onlineReplayTools');tools.append(onlineBtn(ow('log'),()=>onlineOpenHistory('archive')));footer.append(controls,tools);onlineRenderOpponentFriend(footer,r,false);const inv=onlineInvitationFor(r.id);if(inv)onlineRenderInvite(footer,inv,true);if(!onlineDeletedOpponent(r)&&(!inv||inv.status!=='pending'))footer.append(onlineBtn(ow('inviteAgain'),()=>onlineRequestRematch(r),'primary'));root.append(footer)
}

function onlineRememberRoom(r){
 if(!r?.id)return;onlineRooms=onlineRooms.filter(x=>x.id!==r.id);
 if(!r.winner&&['paired','waiting'].includes(r.status))onlineRooms.unshift(r)
}
function onlineOpenRoom(r){
 if(onlineBusy)return;
 onlineRun('current',{room_id:r.id},data=>{
  if(!data||data.id!==r.id){onlineRooms=onlineRooms.filter(x=>x.id!==r.id);onlineError='unavailable';return}
  onlineRoom=data;onlineRememberRoom(data);if(data.status==='paired')onlineEnterGame();else onlineView='room'
 })
}
function onlineActiveCard(r){
 const card=onlineEl('div',undefined,'onlineCard onlineActiveCard'),info=onlineEl('div',undefined,'onlineActiveInfo'),title=onlineEl('div',undefined,'onlineLobbyTitle');
 title.append(onlineSideIcon(onlineRoomSide(r)),onlineEl('strong',r.status==='paired'?onlineVs(r):variants[r.family]?.title||r.family));
 info.append(title,onlineEl('small',r.status==='paired'?onlineInfo(r):r.board_size+'×'+r.board_size+(r.clock_minutes?' · '+r.clock_minutes+' '+t('clockMinutes'):'')),onlineEl('small',onlineTurnLabel(r),'onlineLobbyTurn'));
 const btn=onlineBtn('',()=>onlineOpenRoom(r),'onlinePlayIcon');btn.innerHTML=onlineGlyph('play');btn.setAttribute('aria-label',ow(r.status==='paired'?'play':'resume'));btn.title=ow(r.status==='paired'?'play':'resume');
 if(r.status==='paired'&&1+(r.move_count??(r.moves||[]).length)%2===onlineRoomSide(r)){card.classList.add('yourTurn');btn.classList.add('primary')}
 card.append(info,btn);return card
}
function onlineGlyph(k){
 const paths={play:'<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />',friends:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />',invitations:'<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />',history:'<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',more:'<circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />',plus:'<path d="M5 12h14" /><path d="M12 5v14" />'};
 return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[k]||'')+'</svg>'
}
function onlineBoardFrame(board,eng,flip){
 const wrap=onlineEl('div',undefined,'boardWrap onlineBoardWrap'),grid=onlineEl('div',undefined,'boardGrid'),ranks=onlineEl('div',undefined,'rankLabels');
 const letters='ABCDEFGHIJKLM'.slice(0,eng.n).split('');if(flip)letters.reverse();
 const labels=()=>{const el=onlineEl('div',undefined,'labels');el.style.gridTemplateColumns='repeat('+eng.n+',1fr)';for(const x of letters)el.append(onlineEl('span',x));return el};
 ranks.style.gridTemplateRows='repeat('+eng.n+',1fr)';for(let j=0;j<eng.n;j++)ranks.append(onlineEl('span',String(flip?j+1:eng.n-j)));
 grid.append(ranks,board);wrap.append(labels(),grid,labels());return wrap
}
