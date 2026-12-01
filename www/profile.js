// Local profile identity. Existing match results remain the single source of statistics.
const PROFILE_KEY='tafl.profile.v1',PROFILE_BASE_RATING=1000;
const profileWords={
 en:{profile:'Profile',overview:'Overview',local:'Local profile',player:'Player',edit:'Edit profile',name:'Player name',rating:'Game rating',initial:'Not rated yet',ratingNote:'Starting rating. Rated games will be available in a future update.',games:'Games played',winRate:'Win rate vs AI',variants:'Games by variant',played:'Played',noGames:'No games yet',saveError:'Could not save the profile. Check available storage.'},
 ru:{profile:'Профиль',overview:'Обзор',local:'Локальный профиль',player:'Игрок',edit:'Редактировать профиль',name:'Имя игрока',rating:'Игровой рейтинг',initial:'Пока без рейтинга',ratingNote:'Стартовый рейтинг. Рейтинговые партии появятся в следующем обновлении.',games:'Сыграно партий',winRate:'Победы против ИИ',variants:'Партии по разновидностям',played:'Сыграно',noGames:'Партий пока нет',saveError:'Не удалось сохранить профиль. Проверь свободное место.'},
 es:{profile:'Perfil',overview:'Resumen',local:'Perfil local',player:'Jugador',edit:'Editar perfil',name:'Nombre del jugador',rating:'Puntuación de juego',initial:'Sin clasificación',ratingNote:'Puntuación inicial. Las partidas clasificatorias estarán disponibles en una próxima actualización.',games:'Partidas jugadas',winRate:'Victorias contra IA',variants:'Partidas por variante',played:'Jugadas',noGames:'Todavía no hay partidas',saveError:'No se pudo guardar el perfil. Revisá el espacio disponible.'}
};
const pt=k=>(profileWords[lang]||profileWords.en)[k];
function profileNormalize(raw,makeId,now=Date.now()){
 if(!raw||raw.v!==1||typeof raw.id!=='string'||!raw.id.trim()||!Number.isFinite(raw.createdAt)||raw.createdAt<0)return {v:1,id:makeId(),name:'',createdAt:now,avatar:'default'};
 return {v:1,id:raw.id,name:typeof raw.name==='string'?raw.name.trim().slice(0,32):'',createdAt:raw.createdAt,avatar:'default'};
}
let localProfile=null,profileTab='overview';
function loadProfile(){
 let raw=null;try{raw=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null')}catch{}
 const p=profileNormalize(raw,newGameId);try{localStorage.setItem(PROFILE_KEY,JSON.stringify(p))}catch{}
 return p;
}
function profileSummary(rows){
 const ai=rows.filter(r=>r.opponent==='ai'),wins=ai.filter(r=>r.win===r.human).length;
 return {games:rows.length,ai:ai.length,winRate:ai.length?Math.round(wins/ai.length*100):null,byVariant:Object.fromEntries(builtinModes.map(k=>[k,rows.filter(r=>r.mode===k).length]))};
}
function syncProfileLabels(){
 $('statsBtn').setAttribute('aria-label',pt('profile'));$('statsBtn').title=pt('profile');$('statsTitle').textContent=pt('profile');$('profileOverviewTab').textContent=pt('overview');$('profileStatsTab').textContent=t('statistics');$('profileLocalLabel').textContent=pt('local');$('profileEdit').setAttribute('aria-label',pt('edit'));$('profileEdit').title=pt('edit');$('profileEditTitle').textContent=pt('edit');$('profileEditLabel').textContent=pt('name');$('profileEditClose').setAttribute('aria-label',t('close'));$('profileEditSave').textContent=t('saveName');
 if(!$('statsPage').hidden){renderProfile();if(profileTab==='statistics')renderStats()}
}
function setProfileTab(tab){
 profileTab=tab==='statistics'?'statistics':'overview';
 for(const [key,button,panel] of [['overview','profileOverviewTab','profileOverview'],['statistics','profileStatsTab','profileStatistics']]){
  const active=profileTab===key;$(button).setAttribute('aria-selected',String(active));$(button).tabIndex=active?0:-1;$(panel).hidden=!active;
 }
 if(profileTab==='overview')renderProfile();else renderStats();
 $('statsPage').querySelector('.statsScroll').scrollTop=0;
}
function renderProfile(){
 if(!localProfile)return;const rows=readResults(),summary=profileSummary(rows),streak=streakSummary(rows);
 $('profileName').textContent=localProfile.name||pt('player');$('profileRatingLabel').textContent=pt('rating');$('profileRatingValue').textContent=String(PROFILE_BASE_RATING);$('profileRatingStatus').textContent=pt('initial');$('profileRatingNote').textContent=pt('ratingNote');
 const metrics=$('profileMetrics');metrics.replaceChildren();for(const [label,value] of [[pt('games'),summary.games],[pt('winRate'),summary.winRate===null?'—':summary.winRate+'%'],[streakText('current'),streak.current],[streakText('best'),streak.best]]){const box=document.createElement('div'),number=document.createElement('strong'),small=document.createElement('small');number.textContent=value;small.textContent=label;box.append(number,small);metrics.append(box)}
 $('profileVariantsTitle').textContent=pt('variants');const list=$('profileVariants');list.replaceChildren();
 for(const k of builtinModes){const row=document.createElement('div'),name=document.createElement('strong'),count=document.createElement('span');row.className='profileVariantRow';name.textContent=variants[k].title;count.textContent=summary.byVariant[k]||'—';count.setAttribute('aria-label',pt('played')+': '+summary.byVariant[k]);row.append(name,count);list.append(row)}
}
function openProfileEdit(){
 $('profileEditError').hidden=true;$('profileEditInput').value=localProfile.name;$('profileEditInput').placeholder=pt('player');$('profileEditModal').hidden=false;$('profileEditInput').focus();
}
function closeProfileEdit(){$('profileEditModal').hidden=true;$('profileEdit').focus({preventScroll:true})}
function closeProfile(){if(!$('profileEditModal').hidden)closeProfileEdit();$('statsPage').hidden=true;$('statsBtn').focus({preventScroll:true})}
function initProfile(){
 localProfile=loadProfile();$('profileOverviewTab').onclick=()=>setProfileTab('overview');$('profileStatsTab').onclick=()=>setProfileTab('statistics');
 for(const id of ['profileOverviewTab','profileStatsTab'])$(id).onkeydown=ev=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();const target=ev.key==='Home'?'overview':ev.key==='End'?'statistics':profileTab==='overview'?'statistics':'overview';setProfileTab(target);$(target==='overview'?'profileOverviewTab':'profileStatsTab').focus()};
 $('profileEdit').onclick=openProfileEdit;$('profileEditClose').onclick=closeProfileEdit;$('profileEditModal').onclick=ev=>{if(ev.target===$('profileEditModal'))closeProfileEdit()};
 $('profileEditForm').onsubmit=ev=>{ev.preventDefault();const next={...localProfile,name:$('profileEditInput').value.trim().slice(0,32)};try{localStorage.setItem(PROFILE_KEY,JSON.stringify(next))}catch{$('profileEditError').textContent=pt('saveError');$('profileEditError').hidden=false;return}localProfile=next;renderProfile();closeProfileEdit()};
}
