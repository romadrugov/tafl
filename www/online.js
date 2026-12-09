// Private friend rooms (0.20.0). No gameplay, clocks or online Elo in this milestone.
const ONLINE_URL='https://nzwzqodtaizvdvrafdul.supabase.co';
const ONLINE_KEY='sb_publishable_pFWzlqMccClxqMzHUMr99Q_TU514c0k'; // public client key, never service role
const ONLINE_SESSION='tafl.online.session.v1';
const onlineWords={
en:{nav:'Online',title:'Play with a friend',desc:'Create a private room or join a friend.',create:'Create game',join:'Join game',family:'Choose a game',room:'Online room',code:'Room code',input:'Enter your friend’s room code',next:'Continue',copy:'Copy code',share:'Invite friend',paste:'Paste code',cancel:'Close room',back:'Back',waiting:'Waiting for a friend…',paired:'Friend connected',preview:'invites you to play',active:'Current room',resume:'Open room',loading:'Connecting…',failed:'Could not connect. Try again.',invalid:'Enter a six-character code.',unavailable:'Room not available or expired.',limit:'Too many attempts. Try again in a minute.',exists:'You already have an active room.',auth:'Online sign-in unavailable. Try again later.',closed:'The room has closed or expired.',copied:'Code copied',notCopied:'Copy the code manually.',leave:'Close this room for both players?',ready:'Both players are connected. Online moves will arrive in the next update.',expiry:'Waiting rooms expire after 30 minutes.',friend:'Friend',player:'Player',side:'Your side',time:'Time control',size:'Board size',createRoom:'Create room',unrated:'Private · unrated',retry:'Retry'},
ru:{nav:'Онлайн',title:'Играй с другом',desc:'Создай приватную комнату или вступи к другу.',create:'Создать игру',join:'Вступить в игру',family:'Выбери игру',room:'Онлайн-комната',code:'Код комнаты',input:'Введи код комнаты друга',next:'Продолжить',copy:'Копировать код',share:'Пригласить друга',paste:'Вставить код',cancel:'Закрыть комнату',back:'Назад',waiting:'Ожидание друга…',paired:'Друг подключился',preview:'приглашает сыграть',active:'Текущая комната',resume:'Открыть комнату',loading:'Подключение…',failed:'Не удалось подключиться. Попробуй снова.',invalid:'Введи код из шести символов.',unavailable:'Комната недоступна или истекла.',limit:'Слишком много попыток. Повтори через минуту.',exists:'У тебя уже есть активная комната.',auth:'Онлайн-авторизация недоступна. Попробуй позже.',closed:'Комната закрыта или истекла.',copied:'Код скопирован',notCopied:'Скопируй код вручную.',leave:'Закрыть комнату для обоих игроков?',ready:'Оба игрока подключились. Сетевые ходы появятся в следующем обновлении.',expiry:'Комната ожидания действует 30 минут.',friend:'Друг',player:'Игрок',side:'Твоя сторона',time:'Контроль времени',size:'Размер доски',createRoom:'Создать комнату',unrated:'Приватная · без рейтинга',retry:'Повторить'},
es:{nav:'En línea',title:'Jugá con un amigo',desc:'Creá una sala privada o unite a un amigo.',create:'Crear partida',join:'Unirse a partida',family:'Elegí un juego',room:'Sala en línea',code:'Código de sala',input:'Ingresá el código de tu amigo',next:'Continuar',copy:'Copiar código',share:'Invitar amigo',paste:'Pegar código',cancel:'Cerrar sala',back:'Volver',waiting:'Esperando a un amigo…',paired:'Amigo conectado',preview:'te invita a jugar',active:'Sala actual',resume:'Abrir sala',loading:'Conectando…',failed:'No se pudo conectar. Intentá de nuevo.',invalid:'Ingresá un código de seis caracteres.',unavailable:'Sala no disponible o vencida.',limit:'Demasiados intentos. Probá en un minuto.',exists:'Ya tenés una sala activa.',auth:'Inicio de sesión no disponible. Probá más tarde.',closed:'La sala se cerró o venció.',copied:'Código copiado',notCopied:'Copiá el código manualmente.',leave:'¿Cerrar la sala para ambos jugadores?',ready:'Ambos jugadores están conectados. Las jugadas en línea llegarán en la próxima actualización.',expiry:'Las salas de espera vencen en 30 minutos.',friend:'Amigo',player:'Jugador',side:'Tu bando',time:'Control de tiempo',size:'Tamaño',createRoom:'Crear sala',unrated:'Privada · sin puntuación',retry:'Reintentar'}
};
const ow=k=>(onlineWords[lang]||onlineWords.en)[k]||k;
let onlineView='hub',onlineRoom=null,onlinePreview=null,onlineCode='',onlineBusy=false,onlineError='',onlineNotice='',onlinePoll=null,onlineSetupOrigin=false,onlineSession=null,onlineAuthTask=null;
function onlineVisible(){return !$('onlinePage').hidden}
function onlineName(){return cleanName(localProfile?.name)||ow('player')}
function onlineNormalizeCode(v){return String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)}
function onlineStored(){try{return JSON.parse(localStorage.getItem(ONLINE_SESSION)||'null')}catch{return null}}
function onlineSave(s){onlineSession=s;try{localStorage.setItem(ONLINE_SESSION,JSON.stringify(s))}catch{}return s}
async function onlineFetch(path,body,token){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{const r=await fetch(ONLINE_URL+path,{method:'POST',headers:{apikey:ONLINE_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),signal:ctl.signal});
 const data=await r.json().catch(()=>null);if(!r.ok){const err=Error(data?.error_code||data?.code||'NETWORK');err.status=r.status;throw err}return data}finally{clearTimeout(timer)}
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
  return onlineSave({access_token:data.access_token,refresh_token:data.refresh_token,expires_at:data.expires_at||Math.floor(Date.now()/1000)+(data.expires_in||3600)});
 })();try{return await onlineAuthTask}finally{onlineAuthTask=null}
}
async function onlineRpc(action,payload={}){
 let session=await onlineAuth();let data;
 try{data=await onlineFetch('/rest/v1/rpc/tafl_room_action',{action,payload},session.access_token)}
 catch(err){if(err.status!==401)throw err;session=await onlineAuth(true);data=await onlineFetch('/rest/v1/rpc/tafl_room_action',{action,payload},session.access_token)}
 if(data?.error)throw Error(data.error);return data;
}
function onlineErrorKey(err){return ({INVALID_CODE:'invalid',ROOM_UNAVAILABLE:'unavailable',RATE_LIMIT:'limit',ACTIVE_ROOM:'exists',AUTH_REQUIRED:'auth',anonymous_provider_disabled:'auth'})[err?.message]||'failed'}
function onlineStopPoll(){if(onlinePoll!==null)clearTimeout(onlinePoll);onlinePoll=null}
function onlineSchedule(){onlineStopPoll();if(onlineVisible()&&!document.hidden&&['hub','room'].includes(onlineView))onlinePoll=setTimeout(()=>onlineRefresh(false),onlineRoom?3000:12000)}
async function onlineRefresh(show=true){
 if(onlineBusy||!onlineVisible()){onlineSchedule();return}
 onlineBusy=true;if(show){onlineError='';renderOnline()}
 try{const current=await onlineRpc('current');if(onlineRoom&&!current&&onlineView==='room'){onlineView='hub';onlineNotice='closed'}onlineRoom=current;onlineError=''}
 catch(err){onlineError=onlineErrorKey(err)}
 finally{onlineBusy=false;if(onlineVisible())renderOnline();onlineSchedule()}
}
function onlineShow(view){onlineView=view;onlineError='';onlineNotice='';renderOnline();syncBottomNav();onlineSchedule()}
function openOnline(){
 if(!$('game').hidden||stage!=='gallery')return;
 if(!$('puzzlePage').hidden)closePuzzles();
 $('menu').hidden=true;$('onlinePage').hidden=false;$('brandHeader').hidden=false;onlineShow('hub');onlineRefresh();animatePanel($('onlinePage'));
}
function closeOnline(){onlineStopPoll();$('onlinePage').hidden=true;$('menu').hidden=false;onlineView='hub';syncBottomNav()}
function onlineBack(){if(onlineView==='hub')closeOnline();else onlineShow(onlineView==='preview'?'join':'hub')}
function onlinePickFamily(k){closeOnline();onlineSetupOrigin=true;setup(k);opponent='online';randomSide=true;updateMenu()}
function onlineSetupBack(){const from=onlineSetupOrigin;onlineSetupOrigin=false;showStage('gallery');if(from){openOnline();onlineShow('families')}}
async function onlineCreateFromSetup(){
 if(onlineBusy||!FAMILY_MODES.includes(mode))return;
 const payload={family:mode,board_size:selectedFamilySize(),side:randomSide?0:human,clock_minutes:clockChoice,name:onlineName()};
 onlineBusy=true;onlineError='';$('play').disabled=true;
 try{onlineRoom=await onlineRpc('create',payload);onlineSetupOrigin=false;showStage('gallery');openOnline();onlineShow('room')}
 catch(err){onlineError=onlineErrorKey(err);if(onlineError==='exists'){onlineSetupOrigin=false;showStage('gallery');openOnline()}else{$('onlineSetupError').textContent=ow(onlineError);$('onlineSetupError').hidden=false}}
 finally{onlineBusy=false;$('play').disabled=false;if(onlineVisible())renderOnline();onlineSchedule()}
}
async function onlineRun(action,payload,done){
 if(onlineBusy)return;onlineBusy=true;onlineError='';onlineNotice='';renderOnline();
 try{const r=await onlineRpc(action,payload);done(r)}catch(err){onlineError=onlineErrorKey(err)}
 finally{onlineBusy=false;if(onlineVisible())renderOnline();onlineSchedule()}
}
function onlineLookup(){const c=onlineNormalizeCode(onlineCode);if(c.length!==6){onlineError='invalid';renderOnline();return}onlineCode=c;onlineRun('preview',{code:c},r=>{onlinePreview=r;onlineView='preview'})}
function onlineJoin(){onlineRun('join',{code:onlineCode,name:onlineName()},r=>{onlineRoom=r;onlinePreview=null;onlineView='room'})}
function onlineCloseRoom(){if(!onlineRoom||!confirm(ow('leave')))return;onlineRun('close',{},()=>{onlineRoom=null;onlineView='hub'})}
async function onlineCopy(share=false){const code=onlineRoom?.code;if(!code)return;
 const message='TAFL Club · '+ow('code')+': '+code;
 try{if(share&&navigator.share){await navigator.share({title:'TAFL Club',text:message});return}if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(share?message:code);onlineNotice='copied'}catch(err){if(err?.name==='AbortError')return;onlineNotice='notCopied'}renderOnline()}
function onlineEl(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node}
function onlineBtn(label,fn,cls=''){const b=onlineEl('button',label,cls);b.type='button';b.disabled=onlineBusy;b.onclick=fn;return b}
function onlineInfo(r){return variants[r.family]?.title+' · '+r.board_size+'×'+r.board_size+' · '+(r.clock_minutes?r.clock_minutes+' '+t('clockMinutes'):t('clockOff'))}
function onlineDetails(r,joining=false){const root=onlineEl('div',undefined,'onlineCard');root.append(onlineEl('h2',variants[r.family]?.title||r.family),onlineEl('p',onlineInfo(r)),onlineEl('p',ow('side')+': '+t((joining||!r.is_host?3-r.host_side:r.host_side)===1?'attack':'defend')),onlineEl('small',ow('unrated')));return root}
function renderOnline(){
 $('navOnlineLabel').textContent=ow('nav');$('setupOnlineName').textContent=ow('nav');$('setupOnlineHint').textContent=ow('friend');
 if(!onlineVisible())return;
 const root=$('onlineContent'),head=$('onlineHead');root.replaceChildren();head.hidden=onlineView==='hub';$('onlineBack').setAttribute('aria-label',ow('back'));$('onlineHeading').textContent=ow(({families:'family',join:'join',preview:'join',room:'room'})[onlineView]||'nav');$('brandHeader').hidden=onlineView!=='hub';
 if(onlineView==='hub'){
  if(onlineRoom){const active=onlineDetails(onlineRoom);active.prepend(onlineEl('small',ow('active')));active.append(onlineEl('p',ow(onlineRoom.status==='paired'?'paired':'waiting')),onlineBtn(ow('resume'),()=>onlineShow('room'),'primary'));root.append(active)}
  else{const intro=onlineEl('div',undefined,'onlineIntro');intro.append(onlineEl('span','♙ ♟','onlineSymbol'),onlineEl('h2',ow('title')),onlineEl('p',ow('desc')));root.append(intro)}
  root.append(onlineBtn(ow('create'),()=>onlineShow('families'),'primary'),onlineBtn(ow('join'),()=>{onlineCode='';onlineShow('join')}));
 }else if(onlineView==='families'){
  for(const k of FAMILY_MODES){const b=onlineBtn(variants[k].title,()=>onlinePickFamily(k),'onlineFamily');b.prepend(preview(k));root.append(b)}
 }else if(onlineView==='join'){
  const form=onlineEl('form',undefined,'onlineForm');const label=onlineEl('label',ow('input'));label.htmlFor='onlineCode';const input=onlineEl('input');input.id='onlineCode';input.type='text';input.maxLength=6;input.autocapitalize='characters';input.autocomplete='off';input.spellcheck=false;input.placeholder='K7M4P2';input.value=onlineCode;input.disabled=onlineBusy;input.oninput=()=>{onlineCode=onlineNormalizeCode(input.value);input.value=onlineCode};const submit=onlineBtn(ow('next'),onlineLookup,'primary');submit.type='submit';form.onsubmit=ev=>{ev.preventDefault();onlineLookup()};form.append(label,input,onlineBtn(ow('paste'),async()=>{try{onlineCode=onlineNormalizeCode(await navigator.clipboard.readText());renderOnline()}catch{input.focus()}}),submit);root.append(form)
 }else if(onlineView==='preview'&&onlinePreview){
  root.append(onlineEl('h2',onlinePreview.host_name+' · '+ow('preview')),onlineDetails(onlinePreview,true),onlineBtn(ow('join'),onlineJoin,'primary'))
 }else if(onlineView==='room'&&onlineRoom){
  const r=onlineRoom;root.append(onlineDetails(r));
  const seats=onlineEl('div',undefined,'onlineSeats');for(const name of [r.host_name,r.guest_name||ow('friend')])seats.append(onlineEl('div',name,'onlineCard'));root.append(seats,onlineEl('h2',ow(r.status==='paired'?'paired':'waiting')));
  if(r.status==='paired')root.append(onlineEl('p',ow('ready'),'onlineNotice'));
  else{const code=onlineEl('div',undefined,'onlineCard onlineCodeCard');code.append(onlineEl('small',ow('code')),onlineEl('strong',r.code),onlineBtn(ow('copy'),()=>onlineCopy(false)));root.append(code,onlineBtn(ow('share'),()=>onlineCopy(true),'primary'),onlineEl('small',ow('expiry')))}
  root.append(onlineBtn(ow('cancel'),onlineCloseRoom,'onlineDanger'))
 }
 if(onlineBusy)root.append(onlineEl('p',ow('loading'),'onlineNotice'));
 if(onlineError){const msg=onlineEl('p',ow(onlineError),'onlineError');msg.setAttribute('role','alert');root.append(msg);if(['hub','room'].includes(onlineView))root.append(onlineBtn(ow('retry'),()=>onlineRefresh()))}
 if(onlineNotice)root.append(onlineEl('p',ow(onlineNotice),'onlineNotice'));
 syncBottomNav();
}
function initOnline(){
 $('navOnline').onclick=()=>{if(!onlineVisible())openOnline()};
 $('onlineBack').onclick=onlineBack;
 const games=$('navGames').onclick,puzzles=$('puzzleOpen').onclick;
 $('navGames').onclick=()=>{if(onlineVisible())closeOnline();else games?.()};
 $('puzzleOpen').onclick=()=>{if(onlineVisible())closeOnline();puzzles?.()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)onlineStopPoll();else if(onlineVisible())onlineRefresh(false)});
 renderOnline();
}
