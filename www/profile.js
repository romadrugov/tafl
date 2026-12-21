// Local profile identity. Existing match results remain the single source of statistics.
const PROFILE_KEY='tafl.profile.v1',PROFILE_BASE_RATING=800,PROFILE_LEGACY_RATING=1000;
const profileWords={
 en:{profile:'Profile',overview:'Overview',player:'Player',edit:'Edit profile',name:'Player name',rating:'Game rating',games:'Games played',winRate:'Win rate vs AI',variants:'Games by variant',played:'Played',noGames:'No games yet',saveError:'Could not save the profile. Check available storage.'},
 ru:{profile:'Профиль',overview:'Обзор',player:'Игрок',edit:'Редактировать профиль',name:'Имя игрока',rating:'Игровой рейтинг',games:'Сыграно партий',winRate:'Победы против ИИ',variants:'Партии по разновидностям',played:'Сыграно',noGames:'Партий пока нет',saveError:'Не удалось сохранить профиль. Проверь свободное место.'},
 es:{profile:'Perfil',overview:'Resumen',player:'Jugador',edit:'Editar perfil',name:'Nombre del jugador',rating:'Puntuación de juego',games:'Partidas jugadas',winRate:'Victorias contra IA',variants:'Partidas por variante',played:'Jugadas',noGames:'Todavía no hay partidas',saveError:'No se pudo guardar el perfil. Revisá el espacio disponible.'}
};
Object.assign(profileWords.en,{settings:'Settings'});Object.assign(profileWords.ru,{settings:'Настройки'});Object.assign(profileWords.es,{settings:'Ajustes'});
const pt=k=>(profileWords[lang]||profileWords.en)[k];
function profileNormalize(raw,makeId,now=Date.now(),legacyHistory=false){
 if(!raw||raw.v!==1||typeof raw.id!=='string'||!raw.id.trim()||!Number.isFinite(raw.createdAt)||raw.createdAt<0)return {v:1,id:makeId(),name:'',createdAt:now,avatar:'default',ratingBase:legacyHistory?PROFILE_LEGACY_RATING:PROFILE_BASE_RATING};
 return {v:1,id:raw.id,name:typeof raw.name==='string'?raw.name.trim().slice(0,32):'',createdAt:raw.createdAt,avatar:'default',ratingBase:raw.ratingBase===PROFILE_BASE_RATING?PROFILE_BASE_RATING:PROFILE_LEGACY_RATING};
}
let profileRatingKind='games',profileStatsKind='games',profilePuzzleLimit=12,statsPuzzleLimit=12;
const progressLabels={en:{rankedSolved:'Ranked solved',attempts:'Ranked attempts',allSolved:'Total solved',currentStreak:'Current solve streak',puzzleHistory:'Puzzle history',puzzleChart:'Puzzle',noPuzzles:'No ranked puzzle results yet'},ru:{rankedSolved:'Решено в рейтинге',attempts:'Рейтинговые попытки',allSolved:'Всего решено',currentStreak:'Текущая серия решений',puzzleHistory:'История задач',puzzleChart:'Задача',noPuzzles:'Пока нет рейтинговых результатов'},es:{rankedSolved:'Resueltos con puntuación',attempts:'Intentos con puntuación',allSolved:'Total resueltos',currentStreak:'Racha de soluciones',puzzleHistory:'Historial de problemas',puzzleChart:'Problema',noPuzzles:'Todavía no hay resultados con puntuación'}};
const progressCopy=k=>(progressLabels[lang]||progressLabels.en)[k];
let localProfile=null,profileTab='overview',profileChartRange='20',profileHistoryVariant='all',profileHistoryLimit=12;
function loadProfile(){
 let raw=null;try{raw=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null')}catch{}
 // An old ledger without its profile must not be revalued. A valid stored profile owns its base.
 let legacyHistory=false;try{legacyHistory=typeof readResults==='function'&&readResults().some(row=>validRatingMeta(row.rating,row));}catch{}
 const p=profileNormalize(raw,newGameId,Date.now(),legacyHistory);try{localStorage.setItem(PROFILE_KEY,JSON.stringify(p))}catch{}
 return p;
}
function profileSummary(rows){
 const ai=rows.filter(r=>r.opponent==='ai'),wins=ai.filter(r=>r.win===r.human).length;
 return {games:rows.length,ai:ai.length,winRate:ai.length?Math.round(wins/ai.length*100):null,byVariant:Object.fromEntries(builtinModes.map(k=>[k,rows.filter(r=>r.mode===k).length]))};
}
function syncProfileLabels(){
 renderRatingBadge();$('statsBtn').title=pt('profile');$('statsTitle').textContent=$('profileFullHistory').hidden?pt('profile'):ow('history');$('profileOverviewTab').textContent=pt('overview');$('profileStatsTab').textContent=profileNew(0);$('profileSettingsNameLabel').textContent=pt('name');$('profileAvatarEdit').setAttribute('aria-label',cw('avatar'));$('profileAvatarEdit').title=cw('avatar');$('profileEdit').setAttribute('aria-label',pt('edit'));$('profileEdit').title=pt('edit');$('profileQuickEdit').setAttribute('aria-label',t('settings'));$('profileQuickEdit').title=t('settings');$('profileEditTitle').textContent=pt('edit');$('profileEditLabel').textContent=pt('name');$('profileEditClose').setAttribute('aria-label',t('close'));$('profileEditSave').textContent=t('saveName');
 if(!$('statsPage').hidden){renderProfile();if(profileTab==='statistics')renderStats()}
}
function setProfileTab(tab){
 const previous=profileTab,scroll=$('statsPage').querySelector('.statsScroll'),tabsTop=$('profileOverviewTab').parentElement.offsetTop;profileTab=tab==='statistics'?'statistics':'overview';
 for(const [key,button,panel] of [['overview','profileOverviewTab','profileOverview'],['statistics','profileStatsTab','profileStatistics']]){
  const active=profileTab===key;$(button).setAttribute('aria-selected',String(active));$(button).tabIndex=active?0:-1;$(panel).hidden=!active;
 }
 const tabs={overview:['profileOverviewTab','profileOverview'],statistics:['profileStatsTab','profileStatistics']};syncSegment($('profileOverviewTab').parentElement,$(tabs[profileTab][0]));
 if(profileTab==='overview')renderProfile();else renderStats();if(previous!==profileTab)animatePanel($(tabs[profileTab][1]));
 if(previous!==profileTab&&scroll.scrollTop>0)scroll.scrollTop=Math.min(scroll.scrollTop,tabsTop);
}
function renderProfile(){
 if(!localProfile)return;accountRender();const rows=readResults(),rating=ratingSummary(rows);
 $('profileName').textContent=profileDisplayName();$('profileSettingsName').textContent=profileDisplayName();accountRenderAvatar();
 
 fillProgressMetrics($('profileMetrics'),[[profileNew(12),rating.value],[profileNew(0),rows.length],[profileNew(13),profileSolvedCount()]]);$('profileMetrics').querySelector('strong').id='profileRatingValue';
 profileRenderActivity(rows);profileRenderAchievements();renderProfileGames();
}
function syncProgressMode(id,kind){
 const root=$(id);for(const b of root.children){b.textContent=b.dataset.kind==='games'?jw('games'):pz('title');b.setAttribute('aria-pressed',String(b.dataset.kind===kind))}syncSegment(root,root.querySelector('[aria-pressed=true]'));
}
function fillProgressMetrics(root,data){
 root.replaceChildren();for(const [label,value] of data){const box=document.createElement('div'),number=document.createElement('strong'),small=document.createElement('small');number.textContent=value;small.textContent=label;box.append(number,small);root.append(box)}
}
function puzzleMetricRows(){
 const stats=rankedStats(proceduralStore.ledger);
 return [[progressCopy('rankedSolved'),stats.solved],[progressCopy('attempts'),stats.count],[phw('accuracy'),stats.accuracy===null?'—':stats.accuracy+'%'],[eloWord('peak'),stats.peak],[eloWord('streak'),stats.best],[progressCopy('currentStreak'),stats.streak],[progressCopy('allSolved'),Object.values(proceduralStore.progress).filter(v=>v==='solved'||v?.status==='solved').length]];
}
function renderPuzzleStatistics(){
 syncProgressMode('profileStatsModes',profileStatsKind);const active=profileStatsKind==='puzzles';$('statsGamePanel').hidden=active;$('statsPuzzlePanel').hidden=!active;if(!active)return false;
 const history=puzzleHistory(proceduralStore.ledger).filter(r=>currentGameMode(r.mode));fillProgressMetrics($('statsPuzzleMetrics'),puzzleMetricRows());$('statsPuzzleHistoryTitle').textContent=progressCopy('puzzleHistory');renderPuzzleHistoryList($('statsPuzzleHistory'),history,statsPuzzleLimit);
 if(!history.length)$('statsPuzzleHistory').textContent=progressCopy('noPuzzles');$('statsPuzzleMore').hidden=history.length<=statsPuzzleLimit;$('statsPuzzleMore').textContent=pp('more');return true;
}

function openProfileEdit(){
 if(!accountLinked())return;
 $('profileEditError').hidden=true;$('profileEditInput').value=localProfile.name;$('profileEditInput').placeholder=pt('player');$('profileEditModal').hidden=false;$('profileEditInput').focus();
}
function closeProfileEdit(){$('profileEditModal').hidden=true;$('profileEdit').focus({preventScroll:true})}
function closeProfile(){if(!$('profileFullHistory').hidden)closeFullProfileHistory(false);if(!$('statsFiltersModal').hidden)closeStatsFilters(false);if(!$('profileEditModal').hidden)closeProfileEdit();$('statsPage').hidden=true;$('statsBtn').focus({preventScroll:true})}
function initProfile(){
 localProfile=loadProfile();initProfileRatings();$('profileOverviewTab').onclick=()=>setProfileTab('overview');$('profileStatsTab').onclick=()=>setProfileTab('statistics');
 const profileKeys=['overview','statistics'],profileButtons=['profileOverviewTab','profileStatsTab'];for(const id of profileButtons)$(id).onkeydown=ev=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();const i=ev.key==='Home'?0:ev.key==='End'?1:(profileKeys.indexOf(profileTab)+1)%2;setProfileTab(profileKeys[i]);$(profileButtons[i]).focus()};
 $('profileQuickEdit').onclick=()=>openSettings('main',true);$('profileEdit').onclick=openProfileEdit;$('profileEditClose').onclick=closeProfileEdit;$('profileEditModal').onclick=ev=>{if(ev.target===$('profileEditModal'))closeProfileEdit()};
 $('profileEditForm').onsubmit=ev=>{ev.preventDefault();if(!accountLinked())return;const next={...localProfile,name:$('profileEditInput').value.trim().slice(0,32)};try{localStorage.setItem(PROFILE_KEY,JSON.stringify(next))}catch{$('profileEditError').textContent=pt('saveError');$('profileEditError').hidden=false;return}localProfile=next;renderProfile();closeProfileEdit();cloudSchedule();if(onlineSession||onlineStored())onlineRpc('profile').then(p=>{onlinePlayer=p;onlineRenderProfileId()}).catch(()=>{})};
}

// Profile graphs and history derive from the same ledger as the rating.
const progressWords={
 en:{variants:'Rating by game',progress:'Rating progress',history:'Rating history',more:'Show more',none:'No rated games',overall:'Overall',played:'games',match:'Game',all:'All'},
 ru:{variants:'Рейтинг по играм',progress:'Динамика рейтинга',history:'История рейтинга',more:'Показать ещё',none:'Нет рейтинговых партий',overall:'Общий',played:'партий',match:'Партия',all:'Все'},
 es:{variants:'Puntuación por juego',progress:'Evolución de puntuación',history:'Historial de puntuación',more:'Ver más',none:'Sin partidas clasificatorias',overall:'General',played:'partidas',match:'Partida',all:'Todas'}
};
const pp=k=>(progressWords[lang]||progressWords.en)[k];
function ratingGraphData(entries,range='20'){
 const selected=range==='all'?entries:entries.slice(-Number(range));
 if(!selected.length)return null;
 const points=[selected[0].before,...selected.map(e=>e.after)];
 let min=points[0],max=points[0];for(const value of points){min=Math.min(min,value);max=Math.max(max,value)}
 let low=Math.floor((min-10)/50)*50,high=Math.ceil((max+10)/50)*50;
 if(high-low<100){low-=25;high+=25}
 return {points,low,high,start:entries.length-selected.length,end:entries.length};
}
function profileSvg(tag,attrs,text){
 const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text!==undefined)el.textContent=text;return el;
}
function renderProfileChart(rating,isPuzzle=false){
 const root=$('profileChart'),data=ratingGraphData(rating.entries,profileChartRange);root.hidden=!data;$('profileChartEmpty').hidden=!!data;$('profileChartEmpty').textContent=isPuzzle?progressCopy('noPuzzles'):pp('none');if(!data)return;
 $('profileChartTitle').textContent=pp('progress');
 for(const b of $('profileChartRanges').children){b.setAttribute('aria-pressed',String(b.dataset.range===profileChartRange));if(b.dataset.range==='all')b.textContent=pp('all')}
 syncSegment($('profileChartRanges'),$('profileChartRanges').querySelector('[aria-pressed=true]'));
 const svg=$('profileRatingGraph');svg.replaceChildren();svg.setAttribute('aria-label',pp('progress')+': '+data.points[0]+' → '+rating.value);
 const x=i=>34+i/(data.points.length-1)*278,y=v=>10+(data.high-v)/(data.high-data.low)*104;
 for(const v of [data.low,(data.low+data.high)/2,data.high]){const yy=y(v);svg.append(profileSvg('line',{x1:34,y1:yy,x2:312,y2:yy,class:'profileGraphGrid'}),profileSvg('text',{x:29,y:yy+3,'text-anchor':'end',class:'profileGraphTick'},Math.round(v)))}
 const line=data.points.map((v,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2)).join(' ');
 svg.append(profileSvg('path',{d:line+' L312 114 L34 114 Z',class:'profileGraphFill'}),profileSvg('path',{d:line,class:'profileGraphLine'}),profileSvg('circle',{cx:312,cy:y(data.points.at(-1)),r:3.5,class:'profileGraphDot'}));
 const axis=isPuzzle?progressCopy('puzzleChart'):pp('match');$('profileChartStart').textContent=axis+' '+data.start;$('profileChartEnd').textContent=axis+' '+data.end;
 const lineCursor=profileSvg('line',{class:'profileGraphCursor',y1:10,y2:114}),dot=profileSvg('circle',{class:'profileGraphSelected',r:4.5});svg.append(lineCursor,dot);let selected=data.points.length-1;
 const entries=rating.entries.slice(data.start),choose=i=>{selected=Math.max(0,Math.min(data.points.length-1,i));const val=data.points[selected],entry=entries[selected-1],xx=x(selected),yy=y(val);lineCursor.setAttribute('x1',xx);lineCursor.setAttribute('x2',xx);dot.setAttribute('cx',xx);dot.setAttribute('cy',yy);const date=Number.isFinite(entry?.at)?' · '+new Date(entry.at).toLocaleDateString(lang):'';const detail=axis+' '+(data.start+selected)+': '+val+(entry?' ('+ratingDelta(entry.delta)+')':'')+date;$('profileGraphSelection').textContent=detail;svg.setAttribute('aria-valuenow',String(data.start+selected));svg.setAttribute('aria-valuetext',detail)};
 svg.setAttribute('aria-valuemin',String(data.start));svg.setAttribute('aria-valuemax',String(data.end));const pick=ev=>{const rect=svg.getBoundingClientRect(),pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const local=svg.getScreenCTM()?pt.matrixTransform(svg.getScreenCTM().inverse()):{x:(ev.clientX-rect.left)*320/rect.width};choose(Math.round((local.x-34)/278*(data.points.length-1)))};svg.onpointerdown=ev=>{svg.classList.add('graphPointerFocus');pick(ev)};svg.onblur=()=>svg.classList.remove('graphPointerFocus');svg.onpointermove=ev=>{if(ev.pointerType==='mouse'||ev.buttons===1)pick(ev)};svg.onkeydown=ev=>{svg.classList.remove('graphPointerFocus');if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();choose(ev.key==='Home'?0:ev.key==='End'?data.points.length-1:selected+(ev.key==='ArrowLeft'?-1:1))};choose(selected);
}
function renderProfileRatings(rows,rating){
 renderProfileChart(rating);const summaries=ratingByVariant(rows),list=$('profileVariants');$('profileVariantsTitle').textContent=pp('variants');list.replaceChildren();
 for(const k of FAMILY_MODES){
  const s=summaries[k],row=document.createElement('button'),info=document.createElement('span'),name=document.createElement('strong'),games=document.createElement('small'),value=document.createElement('strong');
  row.type='button';row.className='profileVariantRow';row.dataset.ratingVariant=k;name.textContent=variants[k].title;games.textContent=TAFL_PREVIEW_LOCALES.includes(lang)?previewCount(s.count,'game',lang):new Intl.NumberFormat(lang).format(s.count)+' '+(lang==='ru'?(s.count%10===1&&s.count%100!==11?'партия':s.count%10>=2&&s.count%10<=4&&!(s.count%100>=12&&s.count%100<=14)?'партии':'партий'):s.count===1?(lang==='es'?'partida':'game'):pp('played'));info.append(name,games);value.textContent=s.count?s.value:'—';row.append(info,value);row.onclick=()=>{if(Array.from($('statsVariant').options).some(o=>o.value===k)){$('statsVariant').value=k;profileHistoryLimit=12;syncSettingPickers();renderStats();$('statsRecent').scrollIntoView({block:'start',behavior:'auto'})}};list.append(row);
 }
}

function renderProfileHistory(rows,rating=ratingSummary(rows),summaries=ratingByVariant(rows)){
 const filter=FAMILY_MODES.includes(profileHistoryVariant)?profileHistoryVariant:'all',summary=filter==='all'?rating:summaries[filter]||rating,visibleEntries=summary.entries.filter(e=>currentGameMode(e.mode));
 $('profileHistoryTitle').textContent=pp('history');$('profileHistoryFilterValue').textContent=filter==='all'?pp('overall'):variants[filter].title;
 const root=$('profileRatingHistory');root.replaceChildren();
 if(!visibleEntries.length){const empty=document.createElement('p');empty.className='profileHistoryEmpty';empty.textContent=pp('none');root.append(empty)}
 for(const entry of visibleEntries.slice(-profileHistoryLimit).reverse()){
  const row=document.createElement('div'),info=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small'),right=document.createElement('div'),value=document.createElement('strong'),delta=document.createElement('small');
  row.className='profileHistoryRow';row.dataset.gameId=entry.id;name.textContent=variants[entry.mode].title+' · '+entry.boardSize+'×'+entry.boardSize;detail.textContent=t(entry.human===1?'attack':'defend')+' · '+(entry.strength===undefined?difficulty(entry.level):t('ai')+' '+entry.bot)+' · '+t(entry.win===3?'draw':entry.win===entry.human?'won':'lost')+(Number.isFinite(entry.at)?' · '+new Date(entry.at).toLocaleDateString(lang):'');
  info.append(name,detail);value.textContent=entry.after;delta.textContent=ratingDelta(entry.delta);delta.className=entry.delta>0?'statWin':entry.delta<0?'statLoss':'statDraw';right.className='profileHistoryValue';right.append(value,delta);row.append(info,right);root.append(row);
 }
 $('profileHistoryMore').hidden=visibleEntries.length<=profileHistoryLimit;$('profileHistoryMore').textContent=pp('more');
}
function initProfileRatings(){
 $('statsFiltersOpen').onclick=openStatsFilters;$('statsFiltersClose').onclick=()=>closeStatsFilters();$('statsFiltersDone').onclick=()=>closeStatsFilters();$('statsFiltersModal').onclick=e=>{if(e.target===$('statsFiltersModal'))closeStatsFilters()};$('statsFiltersReset').onclick=()=>{for(const id of profileActiveFilters())$(id).value='all';profileHistoryLimit=12;syncSettingPickers();renderStats()};$('statsRecentMore').onclick=()=>profileRecentMode==='online'?openProfileOnlineArchive():openFullProfileHistory();$('profileFullHistoryMore').onclick=()=>{profileFullLimit+=20;renderFullProfileHistory()};$('profileFullFilters').onclick=openStatsFilters;for(const b of $('profileRecentModes').children)b.onclick=()=>setProfileRecentMode(b.dataset.kind);
 for(const b of $('profileStatsModes').children)b.onclick=()=>{if(profileStatsKind===b.dataset.kind)return;profileStatsKind=b.dataset.kind;statsPuzzleLimit=12;renderStats();animatePanel($(profileStatsKind==='puzzles'?'statsPuzzlePanel':'statsGamePanel'))};
 $('statsPuzzleMore').onclick=()=>{statsPuzzleLimit+=12;renderStats()};
 for(const b of $('profileChartRanges').children)b.onclick=()=>{profileChartRange=b.dataset.range;renderProfileGames()};
 $('profileHistoryFilter').onclick=()=>openChoicePicker(pp('history'),$('profileHistoryFilter'),[{value:'all',label:pp('overall')},...FAMILY_MODES.map(k=>({value:k,label:variants[k].title}))],profileHistoryVariant,k=>{profileHistoryVariant=k;profileHistoryLimit=12;renderProfileHistory(readResults())});
 $('profileHistoryMore').onclick=()=>{if(profileRatingKind==='puzzles'){profilePuzzleLimit+=12;renderProfile()}else{profileHistoryLimit+=12;renderProfileHistory(readResults())}};
}

const profileNewWords={
 en:['Games','Activity','Achievements','Coming soon','Member since','Less','More','activities','Keep your progress','Sign in to save and sync your progress across devices.','Guest','Privacy & data','AI rating','Puzzles solved','First victory','King slayer','Unbroken'],
 ru:['Партии','Активность','Достижения','Скоро','В клубе с','Меньше','Больше','действий','Сохрани прогресс','Войди, чтобы сохранить и синхронизировать прогресс между устройствами.','Гость','Конфиденциальность и данные','Рейтинг ИИ','Решено задач','Первая победа','Победа над королём','Без перерыва'],
 es:['Partidas','Actividad','Logros','Próximamente','Miembro desde','Menos','Más','actividades','Guardá tu progreso','Iniciá sesión para guardar y sincronizar tu progreso entre dispositivos.','Invitado','Privacidad y datos','Puntuación IA','Problemas resueltos','Primera victoria','Vencedor del rey','Sin interrupciones'],
 de:['Partien','Aktivität','Erfolge','Demnächst','Mitglied seit','Weniger','Mehr','Aktivitäten','Sichere deinen Fortschritt','Melde dich an, um deinen Fortschritt auf Geräten zu synchronisieren.','Gast','Datenschutz und Daten','KI-Wertung','Gelöste Aufgaben','Erster Sieg','Königsjäger','Ununterbrochen'],
 fr:['Parties','Activité','Succès','Bientôt','Membre depuis','Moins','Plus','activités','Garde ta progression','Connecte-toi pour sauvegarder et synchroniser ta progression.','Invité','Confidentialité et données','Classement IA','Problèmes résolus','Première victoire','Chasseur de roi','Sans interruption'],
 sv:['Partier','Aktivitet','Prestationer','Kommer snart','Medlem sedan','Mindre','Mer','aktiviteter','Spara dina framsteg','Logga in för att spara och synkronisera dina framsteg.','Gäst','Integritet och data','AI-betyg','Lösta pussel','Första segern','Kungajägare','Obruten'],
 nb:['Partier','Aktivitet','Prestasjoner','Kommer snart','Medlem siden','Mindre','Mer','aktiviteter','Lagre fremgangen','Logg inn for å lagre og synkronisere fremgangen.','Gjest','Personvern og data','KI-rangering','Løste oppgaver','Første seier','Kongejeger','Ubrutt'],
 da:['Partier','Aktivitet','Præstationer','Kommer snart','Medlem siden','Mindre','Mere','aktiviteter','Gem dine fremskridt','Log ind for at gemme og synkronisere dine fremskridt.','Gæst','Privatliv og data','AI-rating','Løste opgaver','Første sejr','Kongejæger','Ubrudt'],
 pl:['Partie','Aktywność','Osiągnięcia','Wkrótce','Członek od','Mniej','Więcej','aktywności','Zachowaj postępy','Zaloguj się, aby zapisać i synchronizować postępy.','Gość','Prywatność i dane','Ranking AI','Rozwiązane zadania','Pierwsze zwycięstwo','Łowca króla','Nieprzerwanie'],
 uk:['Партії','Активність','Досягнення','Незабаром','У клубі з','Менше','Більше','дій','Збережи прогрес','Увійди, щоб зберегти й синхронізувати прогрес між пристроями.','Гість','Конфіденційність і дані','Рейтинг ШІ','Розв’язані задачі','Перша перемога','Переможець короля','Без перерви']
};
const profileNew=i=>(profileNewWords[lang]||profileNewWords.en)[i];
function profileGuestId(){const publicId=typeof onlinePublicId==='function'?onlinePublicId(onlinePlayer):'';if(publicId)return publicId;let hash=2166136261;for(const c of localProfile?.id||'')hash=Math.imul(hash^c.charCodeAt(0),16777619);return String((hash>>>0)%1000000).padStart(6,'0')}
function profileDisplayName(){return accountLinked()?(localProfile?.name||accountGoogleName()||pt('player')):'Player #'+profileGuestId()}
function profileSolvedCount(){return Object.values(proceduralStore.progress).filter(v=>v==='solved'||v?.status==='solved').length}
function profileActivityCounts(rows,puzzles,onlineDays,today){const days=new Map();const add=d=>{if(Number.isInteger(d)&&d>=0&&d<=today)days.set(d,(days.get(d)||0)+1)};for(const r of rows)if(streakQualifies(r))add(streakResultDay(r));for(const r of puzzles)if(r?.outcome==='solved')add(Number.isInteger(r.day)?r.day:streakLocalDay(new Date(r.at)));for(const d of new Set(onlineDays))add(d);return days}
function profileRenderActivity(rows){
 const today=streakLocalDay(),puzzles=[...Object.values(proceduralStore.ledger),...dailyActivityRows()],online=onlineStreakDays(),counts=profileActivityCounts(rows,puzzles,online,today),summary=streakSummary(rows,new Date(),puzzles,online);
 $('profileActivityTitle').textContent=profileNew(1);$('profileActivityLess').textContent=profileNew(5);$('profileActivityMore').textContent=profileNew(6);
 $('profileStreakSummary').textContent=streakText('current')+': '+summary.current;
 const grid=$('profileActivityGrid'),scroll=$('profileActivityScroll'),wasEmpty=!grid.children.length,previous=scroll.scrollLeft,atEnd=scroll.scrollWidth-scroll.clientWidth-previous<8;grid.replaceChildren();
 const end=today+(6-(new Date(today*STREAK_DAY).getUTCDay()+6)%7),start=end-52*7+1,fmt=new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:'UTC'}),months=new Intl.DateTimeFormat(lang,{month:'short',timeZone:'UTC'});
 const show=d=>{$('profileActivityDetail').textContent=fmt.format(new Date(d*STREAK_DAY));for(const cell of grid.querySelectorAll('[aria-pressed=true]'))cell.setAttribute('aria-pressed','false');grid.querySelector('[data-day="'+d+'"]')?.setAttribute('aria-pressed','true')};
 let lastMonth=-1;for(let w=0;w<52;w++){const col=document.createElement('div'),label=document.createElement('small'),first=new Date((start+w*7)*STREAK_DAY);col.className='activityWeek';label.className='activityMonth';if(first.getUTCMonth()!==lastMonth){label.textContent=months.format(first);lastMonth=first.getUTCMonth()}col.append(label);
 for(let d=0;d<7;d++){const day=start+w*7+d,cell=document.createElement('button'),n=counts.get(day)||0;cell.type='button';cell.className='activityCell';cell.dataset.day=day;cell.dataset.intensity=n===0?0:n===1?1:n<=3?2:n<=6?3:4;cell.disabled=day>today;cell.setAttribute('aria-pressed','false');if(day===today)cell.setAttribute('aria-current','date');cell.title=fmt.format(new Date(day*STREAK_DAY));cell.setAttribute('aria-label',cell.title);cell.onclick=()=>show(day);col.append(cell)}grid.append(col)}
 show(today);if(scroll.clientWidth>0){scroll.scrollLeft=wasEmpty||atEnd||scroll.dataset.initialized!=='1'?scroll.scrollWidth:previous;scroll.dataset.initialized='1'}
}

// Each series has a distinct emblem. Tier marks identify the goal even without colour.
const clubSeries=[
 [1,10,50,'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v6M7 21h10'],
 [1,5,25,'M3 3l6 2 11 13-2 2L5 9zM14 20l6-6M19 19l3 3M4 19l4-4m-5-1 7 7M15 8l4-4 2-1-1 4-3 3'],
 [1,5,25,'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6zM12 6v12M7 10h10'],
 [1,5,20,'M3 6l5 5 4-8 4 8 5-5-2 11H5zM6 21h12M3 21L21 3'],
 [1,5,20,'M3 20V4h10v4M13 16v4H3M8 12h14m-5-5 5 5-5 5'],
 [1,5,15,'M3 20V4h18v16zM3 10h18M3 15h18M9 4v16M15 4v16'],
 [1,10,50,'M3 4h6a3 3 0 1 1 6 0h5v6a3 3 0 1 0 0 6v5h-6a3 3 0 1 0-6 0H3v-6a3 3 0 1 0 0-6z'],
 [1,7,30,'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M8 15l3 3 5-5'],
 [3,7,30,'M13 2c0 6-7 7-5 12-2-1-3-3-3-4-5 16 20 16 15 1l-3 3c2-5-1-9-4-12z'],
 [1,5,20,'M12 5a8 8 0 1 0 .01 0M9 2h6M12 2v3M12 9v5l4 2M18 7l2-2']
];
const clubTitles={
 ru:['Первая победа','Тактик','Полководец','В атаку','Передовой отряд','Завоеватель','На страже','Щитоносец','Живая крепость','Победа над королём','Ловчий','Гроза королей','Путь на волю','Тайная тропа','Мастер побега','За одной доской','Вечер игр','Хозяин стола','Разгадка','Острый глаз','Мастер задач','Задача дня','Семь рассветов','Календарь мудреца','Без перерыва','Неделя в строю','Железная воля','На время','В ритме боя','Повелитель времени'],
 en:['First victory','Tactician','Commander','On the attack','Vanguard','Conqueror','On guard','Shield bearer','Living fortress','King slayer','Royal hunter','Crown breaker','Way out','Hidden path','Escape artist','Across the board','Game night','Host of the hall','First solution','Sharp eye','Puzzle master','Daily debut','Seven dawns','Sage’s calendar','Unbroken','Steady week','Iron will','Against the clock','In rhythm','Time lord']
};
const clubGoals={
 ru:'Победы над ИИ|Победы за атакующих против ИИ|Победы за защитников против ИИ|Захваты короля против ИИ|Побеги короля против ИИ|Партии вдвоём на одном устройстве|Решённые задачи|Дни с решённой задачей дня|Дни активности подряд|Победы над ИИ с таймером',
 en:'Wins against AI|Attacking wins against AI|Defending wins against AI|King captures against AI|King escapes against AI|Local two-player games|Puzzles solved|Daily puzzles solved on distinct days|Consecutive active days|Timed wins against AI',
 es:'Victorias contra IA|Victorias en ataque contra IA|Victorias en defensa contra IA|Reyes capturados contra IA|Escapes del rey contra IA|Partidas locales entre dos|Problemas resueltos|Días con reto diario resuelto|Días activos seguidos|Victorias contra IA con reloj',
 de:'Siege gegen KI|Angriffssiege gegen KI|Verteidigungssiege gegen KI|König gefangen gegen KI|König entkommen gegen KI|Lokale Zweierspiele|Gelöste Rätsel|Tagesrätsel an verschiedenen Tagen|Aktive Tage in Folge|Zeitsiege gegen KI',
 fr:'Victoires contre l’IA|Victoires en attaque contre l’IA|Victoires en défense contre l’IA|Rois capturés contre l’IA|Rois échappés contre l’IA|Parties locales à deux|Problèmes résolus|Jours avec défi quotidien résolu|Jours actifs consécutifs|Victoires chronométrées contre l’IA',
 sv:'Vinster mot AI|Anfallsvinster mot AI|Försvarsvinster mot AI|Kungar fångade mot AI|Kungar räddade mot AI|Lokala tvåspelarpartier|Lösta pussel|Dagar med löst dagspussel|Aktiva dagar i rad|Vinster med klocka mot AI',
 nb:'Seire mot KI|Angrepsseire mot KI|Forsvarsseire mot KI|Konger fanget mot KI|Konger reddet mot KI|Lokale spill for to|Løste oppgaver|Dager med løst dagsoppgave|Aktive dager på rad|Seire med klokke mot KI',
 da:'Sejre mod AI|Angrebssejre mod AI|Forsvarssejre mod AI|Konger fanget mod AI|Konger reddet mod AI|Lokale spil for to|Løste opgaver|Dage med løst dagsopgave|Aktive dage i træk|Sejre med ur mod AI',
 pl:'Wygrane z SI|Wygrane w ataku z SI|Wygrane w obronie z SI|Pojmania króla w grze z SI|Ucieczki króla w grze z SI|Gry lokalne we dwoje|Rozwiązane zadania|Dni z rozwiązanym zadaniem dnia|Dni aktywności z rzędu|Wygrane z SI na czas',
 uk:'Перемоги над ШІ|Перемоги в атаці проти ШІ|Перемоги в захисті проти ШІ|Захоплення короля проти ШІ|Втечі короля проти ШІ|Партії вдвох на одному пристрої|Розв’язані задачі|Дні з розв’язаною задачею дня|Дні активності поспіль|Перемоги над ШІ з таймером'
};
function clubCounts(rows,daily,solved,ledger,online){
 const games=rows.filter(streakQualifies),wins=games.filter(r=>r.opponent==='ai'&&r.win===r.human);
 return [wins.length,wins.filter(r=>r.human===1).length,wins.filter(r=>r.human===2).length,
 wins.filter(r=>r.why==='Король захвачен').length,wins.filter(r=>r.why==='Король спасся').length,
 games.filter(r=>r.opponent==='local').length,solved,new Set(daily.map(r=>r.day)).size,
 streakSummary(games,new Date(),ledger.concat(daily),online).best,wins.filter(r=>r.clockMinutes>0).length]
}
function clubEmblem(a){
 const svg=profileSvg('svg',{viewBox:'0 0 64 72','aria-hidden':'true',class:'clubBadge '+(a.done?'earned':'locked')});
 const path=(d,cls)=>svg.append(profileSvg('path',{d,class:cls}));
 path('M32 3L60 18V51L32 68 4 51V18Z','clubFrame');
 svg.append(profileSvg('path',{d:clubSeries[a.group][3],transform:'translate(15.2 13) scale(1.4)'}));
 for(let i=0;i<=a.tier;i++){
  const x=32+(i-a.tier/2)*9;
  path('M'+x+' 48l3 3-3 3-3-3z','clubPip')
 }
 svg.append(profileSvg('circle',{cx:52,cy:56,r:10,class:'clubSeal'}));
 path(a.done?'M47 56l3 3 7-7':'M48 55h8v6h-8zM50 55v-2a2 2 0 0 1 4 0v2','clubMark');
 return svg
}
function profileRenderAchievements(){
 const counts=clubCounts(readResults(),dailyActivityRows(),profileSolvedCount(),Object.values(proceduralStore.ledger),onlineStreakDays());
 const goals=(clubGoals[lang]||clubGoals.en).split('|');
 const all=clubSeries.flatMap((series,group)=>series.slice(0,3).map((target,tier)=>{
  const value=Math.min(target,counts[group]);
  return {group,tier,target,value,done:value===target,goal:goals[group],name:clubTitles[lang]?.[group*3+tier]||goals[group]+' '+['I','II','III'][tier]}
 }));
 const title=profileNew(2)+' · '+all.filter(a=>a.done).length+'/'+all.length;
 $('profileAchievementsTitle').textContent=title;
 const root=$('profileAchievementPreview');root.replaceChildren();
 const launch=focus=>{
  const dialog=onlineEl('dialog',undefined,'clubCollection'),head=onlineEl('header'),close=onlineEl('button',undefined,'closeBtn');close.innerHTML='<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>';
  dialog.setAttribute('aria-label',title);close.setAttribute('aria-label',t('back'));close.onclick=()=>dialog.close();
  head.append(onlineEl('h2',title),close);dialog.append(head);
  const grid=onlineEl('div',undefined,'clubGrid');dialog.append(grid);
  for(const a of all){
   const card=onlineEl('article'),copy=onlineEl('div'),bar=onlineEl('progress');
   bar.max=a.target;bar.value=a.value;bar.setAttribute('aria-label',a.name);
   copy.append(onlineEl('strong',a.name),onlineEl('small',a.goal+' · '+a.value+'/'+a.target),bar);
   card.append(clubEmblem(a),copy);grid.append(card);
   if(a===focus)card.classList.add('clubSelected')
  }
  dialog.onclose=()=>dialog.remove();
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();dialog.close()}});
  document.body.append(dialog);dialog.showModal();grid.querySelector('.clubSelected')?.scrollIntoView({block:'nearest'})
 };
 const picks=all.filter(a=>a.done).reverse().slice(0,3);
 for(const group of [0,3,8,6,7,1,2,4,5,9]){
  if(picks.length===3)break;
  const next=all.find(a=>a.group===group&&!a.done);
  if(next&&!picks.some(a=>a.group===group))picks.push(next)
 }
 for(const a of picks){
  const b=onlineEl('button',undefined,'clubPreview');b.title=a.goal+' · '+a.value+'/'+a.target;
  b.append(clubEmblem(a),onlineEl('small',a.name));b.onclick=()=>launch(a);root.append(b)
 }
 const more=onlineEl('button',pp('more')+' ›','clubMore');more.onclick=()=>launch();
 $('profileAchievementsSoon').replaceChildren(more)
}
function profileSettingsAccess(){const linked=accountLinked(),card=$('guestSignInCard');if(!card)return;$('settingsProfile').hidden=!linked;$('profileEdit').hidden=!linked;$('profileAvatarEdit').hidden=!linked;card.hidden=linked;$('guestSignInTitle').textContent=profileNew(8);$('guestSignInCopy').textContent=profileNew(9);$('guestSignInButton').textContent=aw(accountPending()?'cancelFlow':'login');$('guestSignInButton').disabled=accountBusy||onlineBusy;$('guestSignInButton').onclick=()=>{if(accountPending()){accountClearPending();accountMessage='';accountRender()}else accountAskLogin()};$('guestSignInStatus').hidden=!accountMessage&&!accountPending();$('guestSignInStatus').textContent=accountPending()?aw('waiting'):accountMessage?aw(accountMessage)||cw(accountMessage):'';$('settingsPrivacyLabel').textContent=profileNew(11);if(localProfile){$('profileName').textContent=profileDisplayName();$('profileSettingsName').textContent=profileDisplayName()}}
function renderProfileGames(){if(!localProfile)return;const rows=readResults(),rating=ratingSummary(rows);const current=$('profileRatingValue');if(current)current.textContent=String(rating.value);renderProfileRatings(rows,rating)}

const profileFilterIds=['statsVariant','statsSize','statsSide','statsLevel'];
const filterWords={en:['Filters','Reset','Done'],ru:['Фильтры','Сбросить','Готово'],es:['Filtros','Restablecer','Listo'],de:['Filter','Zurücksetzen','Fertig'],fr:['Filtres','Réinitialiser','Terminé'],sv:['Filter','Återställ','Klart'],nb:['Filtre','Tilbakestill','Ferdig'],da:['Filtre','Nulstil','Færdig'],pl:['Filtry','Resetuj','Gotowe'],uk:['Фільтри','Скинути','Готово']};
function profileActiveFilters(){return profileRecentMode==='online'?[]:profileRecentMode==='local'?['statsVariant','statsSize']:profileFilterIds}
function renderStatsFilterSummary(){const labels=filterWords[lang]||filterWords.en,active=profileActiveFilters().filter(id=>$(id).value&&$(id).value!=='all');$('statsFiltersLabel').textContent=labels[0];$('statsFiltersTitle').textContent=labels[0];$('statsFiltersReset').textContent=labels[1];$('statsFiltersDone').textContent=labels[2];$('statsFiltersCount').hidden=!active.length;$('statsFiltersCount').textContent=active.length;$('statsFilterSummary').hidden=!active.length;$('statsFilterSummary').textContent=active.map(id=>$(id).selectedOptions[0]?.textContent).join(' · ');$('profileFullFiltersLabel').textContent=labels[0]+(active.length?' · '+active.length:'');$('profileFullFilterSummary').hidden=!active.length;$('profileFullFilterSummary').textContent=$('statsFilterSummary').textContent}
let profileFilterTrigger=null;function openStatsFilters(){renderStatsFilterSummary();profileFilterTrigger=$('profileFullHistory').hidden?$('statsFiltersOpen'):$('profileFullFilters');profileFilterTrigger.setAttribute('aria-expanded','true');$('statsFiltersModal').hidden=false;$('statsFiltersClose').focus({preventScroll:true})}
function closeStatsFilters(focus=true){$('statsFiltersModal').hidden=true;const trigger=profileFilterTrigger||$('statsFiltersOpen');trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus({preventScroll:true});profileFilterTrigger=null}

/* Recent games are previews, while offline history has its own scrollable screen.
 * Online history uses the existing authenticated archive and replay flow. */
let profileRecentMode='offline',profileOfflineRows=[],profileFullLimit=20,profileHistoryScroll=0,profileOnlinePreview=[],profileOnlineOwner='',profileOnlineStatus='idle',profileOnlineRequest=0,profileOnlineReturn=null;
const profileRecentWords={en:['Offline','Online'],ru:['Офлайн','Онлайн'],es:['Sin conexión','En línea'],de:['Offline','Online'],fr:['Hors ligne','En ligne'],sv:['Offline','Online'],nb:['Frakoblet','På nett'],da:['Offline','Online'],pl:['Offline','Online'],uk:['Офлайн','Онлайн']};
function profileBoardSizes(){return [...new Set([...FAMILY_MODES.flatMap(k=>familySizes(k)),...Object.keys(variants).filter(k=>isCustom(k)).map(k=>variants[k].n).filter(n=>Number.isInteger(n))])].sort((a,b)=>a-b)}
function profileResetHistory(){profileRecentMode='offline';profileOnlineRequest++;profileOnlinePreview=[];profileOnlineOwner='';profileOnlineStatus='idle';profileFullLimit=20;$('profileFullHistory').hidden=true;$('profileMainScroll').hidden=false;$('profileQuickEdit').hidden=false;$('statsTitle').textContent=pt('profile')}
function profileOfflineList(root,rows){root.replaceChildren();if(!rows.length){root.textContent=t('noCompleted');return}const ratedEntries=new Map(ratingSummary(readResults()).entries.map(x=>[x.id,x]));
 for(const r of rows){const item=document.createElement('div'),a=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('small'),out=document.createElement('span');item.className='recentGame';title.textContent=(r.variantTitle||variants[r.mode]?.title||r.mode)+(Number.isInteger(r.boardSize)?' · '+r.boardSize+'×'+r.boardSize:'');detail.textContent=(r.opponent==='local'?(r.players?sideName(1,validPlayers(r.players))+' / '+sideName(2,validPlayers(r.players)):t('vsLocal')):t(r.human===1?'attack':'defend')+' · '+(r.rating?.strength!==undefined&&validRatingMeta(r.rating,r)?t('ai')+' '+r.rating.bot:difficulty(r.level)))+' · '+r.moves+' '+t('moves')+(r.clockMinutes?' · '+r.clockMinutes+' '+t('clockMinutes'):'')+(r.why==='Время вышло'?' · '+t('timeExpired'):'')+' · '+new Date(r.at).toLocaleDateString(lang);out.textContent=t(r.win===3?'draw':r.opponent==='local'?r.win===1?'blackWins':'whiteWins':r.win===r.human?'won':'lost');out.className=r.win===3?'statDraw':r.opponent==='ai'&&r.win!==r.human?'statLoss':'statWin';a.append(title,detail);const entry=ratedEntries.get(r.id);if(entry){const right=document.createElement('div'),change=document.createElement('small');right.className='recentRated';change.className=entry.delta>0?'statWin':entry.delta<0?'statLoss':'statDraw';change.textContent=ratingDelta(entry.delta);right.append(out,change);item.append(a,right)}else item.append(a,out);root.append(item)}
}
function profileRecentOwner(){const session=onlineStored()||onlineSession;return session?.access_token?(onlineStreakSessionOwner()||accountUser?.id||session.refresh_token||''):''}
async function loadProfileOnlinePreview(){const owner=profileRecentOwner(),request=++profileOnlineRequest;profileOnlineOwner=owner;profileOnlinePreview=[];profileOnlineStatus=owner?'loading':'empty';renderProfileRecent();if(!owner)return;
 try{const data=await onlineRpc('history',{offset:0});if(request!==profileOnlineRequest||owner!==profileRecentOwner())return;profileOnlinePreview=(Array.isArray(data?.items)?data.items:[]).slice(0,5);profileOnlineStatus='ready'}catch{if(request!==profileOnlineRequest||owner!==profileRecentOwner())return;profileOnlineStatus='error'}if(!$('statsPage').hidden)renderProfileRecent()
}
function setProfileRecentMode(mode){profileRecentMode=['online','local'].includes(mode)?mode:'offline';if(profileRecentMode==='online')return loadProfileOnlinePreview();renderStats()}
function renderProfileRecent(){
 const labels=profileRecentWords[lang]||profileRecentWords.en,group=$('profileRecentModes'),root=$('statsRecent'),more=$('statsRecentMore');
 for(const b of group.children){b.textContent=b.dataset.kind==='online'?labels[1]:t(b.dataset.kind==='local'?'vsLocal':'vsBot');b.setAttribute('aria-pressed',String(b.dataset.kind===profileRecentMode))}syncSegment(group,group.querySelector('[aria-pressed=true]'));more.textContent=pp('more');
 const panel=$('statsGamePanel'),ai=profileRecentMode==='offline',online=profileRecentMode==='online';
 group.setAttribute('aria-label',t('statistics'));
 for(const el of panel.querySelectorAll('.webProfileAi,.profileGraphCard,.webProfileVariants'))el.hidden=!ai;
 panel.querySelector('.webProfileLocal').hidden=profileRecentMode!=='local';
 $('statsFiltersOpen').hidden=online;
 for(const id of ['statsSide','statsLevel'])$(id).closest('.settingsLine').hidden=!ai;
 renderStatsFilterSummary();
 if(!online){profileOfflineList(root,profileOfflineRows.slice(0,5));more.hidden=profileOfflineRows.length<=5;return}
 root.replaceChildren();more.hidden=true;
 if(profileOnlineOwner!==profileRecentOwner()){profileOnlinePreview=[];profileOnlineStatus='idle'}
 if(profileOnlineStatus==='loading'){root.textContent=ow('loading');return}
 if(profileOnlineStatus==='error'||profileOnlineStatus==='idle'&&profileRecentOwner()){root.append(onlineEl('p',ow('failed'),'onlineNotice'),onlineBtn(ow('retry'),loadProfileOnlinePreview));return}
 if(!profileOnlinePreview.length){root.textContent=ow('emptyHistory');return}
 for(const r of profileOnlinePreview){const item=document.createElement('button'),info=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('small'),out=document.createElement('span');item.type='button';item.className='recentGame profileOnlineGame';title.textContent=onlineInfo(r);detail.textContent=onlineVs(r)+' · '+(r.move_count||0)+' '+t('moves')+(r.finished_at?' · '+new Date(r.finished_at).toLocaleDateString(lang):'');out.textContent=onlineTurnLabel(r);out.className=r.winner===3?'statDraw':r.winner===onlineRoomSide(r)?'statWin':'statLoss';info.append(title,detail);item.append(info,out);item.onclick=()=>openProfileOnlineArchive(r.id);root.append(item)}
 more.hidden=false;
}
function openFullProfileHistory(){profileHistoryScroll=$('profileMainScroll').scrollTop;profileFullLimit=20;$('profileMainScroll').hidden=true;$('profileFullHistory').hidden=false;$('profileQuickEdit').hidden=true;$('statsTitle').textContent=ow('history');renderFullProfileHistory();$('profileFullHistory').scrollTop=0}
function renderFullProfileHistory(){$('profileFullHistoryTitle').textContent=t(profileRecentMode==='local'?'vsLocal':'vsBot')+' · '+profileOfflineRows.length;profileOfflineList($('profileFullHistoryList'),profileOfflineRows.slice(0,profileFullLimit));$('profileFullHistoryMore').textContent=pp('more');$('profileFullHistoryMore').hidden=profileOfflineRows.length<=profileFullLimit;renderStatsFilterSummary()}
function closeFullProfileHistory(focus=true){$('profileFullHistory').hidden=true;$('profileMainScroll').hidden=false;$('profileQuickEdit').hidden=false;$('statsTitle').textContent=pt('profile');$('profileMainScroll').scrollTop=profileHistoryScroll;if(focus)$('statsRecentMore').focus({preventScroll:true})}
async function openProfileOnlineArchive(id){if(onlineBusy||!$('game').hidden||stage!=='gallery')return;const scroll=$('profileMainScroll').scrollTop;closeProfile();profileOnlineReturn={scroll,direct:!!id,id:id||null};onlineArchiveRoom=null;onlineArchiveEngine=null;onlineReplay=[];onlineReplayPly=0;if(!id){onlineArchive=[];onlineArchiveMore=false}openOnline(id?'archiveGame':'history');if(!onlineVisible()){returnFromProfileOnlineArchive();return}if(id)await onlineLoadDetail(id);else await onlineLoadArchive()}
function returnFromProfileOnlineArchive(){if(!profileOnlineReturn)return false;const {scroll}=profileOnlineReturn;profileOnlineReturn=null;closeOnline();showStats();setProfileTab('statistics');const loading=setProfileRecentMode('online'),request=profileOnlineRequest;$('profileMainScroll').scrollTop=scroll;Promise.resolve(loading).then(()=>{if(!$('statsPage').hidden&&profileTab==='statistics'&&profileRecentMode==='online'&&request===profileOnlineRequest)$('profileMainScroll').scrollTop=scroll});return true}
