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
 renderRatingBadge();$('statsBtn').title=pt('profile');$('statsTitle').textContent=pt('profile');$('profileOverviewTab').textContent=pt('overview');$('profileStatsTab').textContent=t('statistics');$('profileSettingsTab').textContent=pt('settings');$('profileSettingsNameLabel').textContent=pt('name');$('profileAvatarEdit').setAttribute('aria-label',cw('avatar'));$('profileAvatarEdit').title=cw('avatar');$('profileEdit').setAttribute('aria-label',pt('edit'));$('profileEdit').title=pt('edit');$('profileEditTitle').textContent=pt('edit');$('profileEditLabel').textContent=pt('name');$('profileEditClose').setAttribute('aria-label',t('close'));$('profileEditSave').textContent=t('saveName');
 if(!$('statsPage').hidden){renderProfile();if(profileTab==='statistics')renderStats()}
}
function setProfileTab(tab){
 const previous=profileTab;profileTab=['overview','statistics','settings'].includes(tab)?tab:'overview';
 for(const [key,button,panel] of [['overview','profileOverviewTab','profileOverview'],['statistics','profileStatsTab','profileStatistics'],['settings','profileSettingsTab','profileSettings']]){
  const active=profileTab===key;$(button).setAttribute('aria-selected',String(active));$(button).tabIndex=active?0:-1;$(panel).hidden=!active;
 }
 const tabs={overview:['profileOverviewTab','profileOverview'],statistics:['profileStatsTab','profileStatistics'],settings:['profileSettingsTab','profileSettings']};syncSegment($('profileOverviewTab').parentElement,$(tabs[profileTab][0]));
 if(profileTab==='overview')renderProfile();else if(profileTab==='statistics')renderStats();else{renderProfile();accountRefresh()};if(previous!==profileTab)animatePanel($(tabs[profileTab][1]));
 $('statsPage').querySelector('.statsScroll').scrollTop=0;
}
function renderProfile(){
 if(!localProfile)return;accountRender();const rows=readResults(),summary=profileSummary(rows),rating=ratingSummary(rows);
 $('profileName').textContent=localProfile.name||pt('player');$('profileSettingsName').textContent=localProfile.name||pt('player');accountRenderAvatar();$('profileRatingLabel').textContent=pt('rating');$('profileRatingValue').textContent=String(rating.value);const delta=$('profileRatingDelta'),last=rating.entries.at(-1);delta.hidden=!last;delta.textContent=last?ratingDelta(last.delta):'';delta.className=last?(last.delta>0?'statWin':last.delta<0?'statLoss':'statDraw'):'';
 const puzzles=puzzleHistory(proceduralStore.ledger),lastPuzzle=puzzles.at(-1),pd=$('profilePuzzleRatingDelta');
 $('profilePuzzleRatingLabel').textContent=prw('rating');$('profilePuzzleRatingValue').textContent=String(proceduralRating());pd.hidden=!lastPuzzle;pd.textContent=lastPuzzle?ratingSign(lastPuzzle.delta):'';pd.className=lastPuzzle?(lastPuzzle.delta>0?'statWin':lastPuzzle.delta<0?'statLoss':'statDraw'):'';
 syncProgressMode('profileRatingModes',profileRatingKind);
 const isPuzzle=profileRatingKind==='puzzles',metrics=$('profileMetrics');
 fillProgressMetrics(metrics,isPuzzle?puzzleMetricRows():[[pt('games'),summary.games],[pt('winRate'),summary.winRate===null?'—':summary.winRate+'%'],[rat('ratedGames'),rating.count],[rat('peak'),rating.peak]]);
 $('profileVariantsTitle').hidden=isPuzzle;$('profileVariants').hidden=isPuzzle;$('profileHistoryFilter').hidden=isPuzzle;
 if(isPuzzle){renderProfileChart({entries:puzzles,value:proceduralRating()},true);$('profileHistoryTitle').textContent=progressCopy('puzzleHistory');renderPuzzleHistoryList($('profileRatingHistory'),puzzles,profilePuzzleLimit);if(!puzzles.length)$('profileRatingHistory').textContent=progressCopy('noPuzzles');$('profileHistoryMore').hidden=puzzles.length<=profilePuzzleLimit;$('profileHistoryMore').textContent=pp('more')}
 else renderProfileRatings(rows,rating);
}
function syncProgressMode(id,kind){
 const root=$(id);for(const b of root.children){b.textContent=b.dataset.kind==='games'?jw('games'):pz('title');b.setAttribute('aria-pressed',String(b.dataset.kind===kind))}syncSegment(root,root.querySelector('[aria-pressed=true]'));
}
function fillProgressMetrics(root,data){
 root.replaceChildren();for(const [label,value] of data){const box=document.createElement('div'),number=document.createElement('strong'),small=document.createElement('small');number.textContent=value;small.textContent=label;box.append(number,small);root.append(box)}
}
function puzzleMetricRows(){
 const stats=rankedStats(proceduralStore.ledger);
 return [[progressCopy('rankedSolved'),stats.solved],[progressCopy('attempts'),stats.count],[phw('accuracy'),stats.accuracy===null?'—':stats.accuracy+'%'],[eloWord('peak'),stats.peak],[eloWord('streak'),stats.best],[progressCopy('currentStreak'),stats.streak],[progressCopy('allSolved'),Object.values(proceduralStore.progress).filter(v=>v==='solved').length]];
}
function renderPuzzleStatistics(){
 syncProgressMode('profileStatsModes',profileStatsKind);const active=profileStatsKind==='puzzles';$('statsGamePanel').hidden=active;$('statsPuzzlePanel').hidden=!active;if(!active)return false;
 const history=puzzleHistory(proceduralStore.ledger);fillProgressMetrics($('statsPuzzleMetrics'),puzzleMetricRows());$('statsPuzzleHistoryTitle').textContent=progressCopy('puzzleHistory');renderPuzzleHistoryList($('statsPuzzleHistory'),history,statsPuzzleLimit);
 if(!history.length)$('statsPuzzleHistory').textContent=progressCopy('noPuzzles');$('statsPuzzleMore').hidden=history.length<=statsPuzzleLimit;$('statsPuzzleMore').textContent=pp('more');return true;
}

function openProfileEdit(){
 $('profileEditError').hidden=true;$('profileEditInput').value=localProfile.name;$('profileEditInput').placeholder=pt('player');$('profileEditModal').hidden=false;$('profileEditInput').focus();
}
function closeProfileEdit(){$('profileEditModal').hidden=true;$('profileEdit').focus({preventScroll:true})}
function closeProfile(){if(!$('profileEditModal').hidden)closeProfileEdit();$('statsPage').hidden=true;$('statsBtn').focus({preventScroll:true})}
function initProfile(){
 localProfile=loadProfile();initProfileRatings();$('profileOverviewTab').onclick=()=>setProfileTab('overview');$('profileStatsTab').onclick=()=>setProfileTab('statistics');$('profileSettingsTab').onclick=()=>setProfileTab('settings');
 const profileKeys=['overview','statistics','settings'],profileButtons=['profileOverviewTab','profileStatsTab','profileSettingsTab'];for(const id of profileButtons)$(id).onkeydown=ev=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();const i=ev.key==='Home'?0:ev.key==='End'?2:(profileKeys.indexOf(profileTab)+(ev.key==='ArrowLeft'?2:1))%3;setProfileTab(profileKeys[i]);$(profileButtons[i]).focus()};
 $('profileEdit').onclick=openProfileEdit;$('profileEditClose').onclick=closeProfileEdit;$('profileEditModal').onclick=ev=>{if(ev.target===$('profileEditModal'))closeProfileEdit()};
 $('profileEditForm').onsubmit=ev=>{ev.preventDefault();const next={...localProfile,name:$('profileEditInput').value.trim().slice(0,32)};try{localStorage.setItem(PROFILE_KEY,JSON.stringify(next))}catch{$('profileEditError').textContent=pt('saveError');$('profileEditError').hidden=false;return}localProfile=next;renderProfile();closeProfileEdit();cloudSchedule();if(onlineSession||onlineStored())onlineRpc('profile').then(p=>{onlinePlayer=p;onlineRenderProfileId()}).catch(()=>{})};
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
}
function renderProfileRatings(rows,rating){
 renderProfileChart(rating);const summaries=ratingByVariant(rows),list=$('profileVariants');$('profileVariantsTitle').textContent=pp('variants');list.replaceChildren();
 for(const k of builtinModes.filter(k=>FAMILY_MODES.includes(k)||summaries[k]?.count)){
  const s=summaries[k],row=document.createElement('button'),info=document.createElement('span'),name=document.createElement('strong'),games=document.createElement('small'),value=document.createElement('strong');
  row.type='button';row.className='profileVariantRow';row.dataset.ratingVariant=k;name.textContent=variants[k].title;games.textContent=new Intl.NumberFormat(lang).format(s.count)+' '+(lang==='ru'?(s.count%10===1&&s.count%100!==11?'партия':s.count%10>=2&&s.count%10<=4&&!(s.count%100>=12&&s.count%100<=14)?'партии':'партий'):s.count===1?(lang==='es'?'partida':'game'):pp('played'));info.append(name,games);value.textContent=s.count?s.value:'—';row.append(info,value);row.onclick=()=>{profileHistoryVariant=k;profileHistoryLimit=12;renderProfileHistory(rows,rating,summaries);$('profileHistoryTitle').scrollIntoView({block:'start',behavior:'auto'})};list.append(row);
 }
 renderProfileHistory(rows,rating,summaries);
}
function renderProfileHistory(rows,rating=ratingSummary(rows),summaries=ratingByVariant(rows)){
 const filter=profileHistoryVariant,summary=filter==='all'?rating:summaries[filter]||rating;
 $('profileHistoryTitle').textContent=pp('history');$('profileHistoryFilterValue').textContent=filter==='all'?pp('overall'):variants[filter].title;
 const root=$('profileRatingHistory');root.replaceChildren();
 if(!summary.count){const empty=document.createElement('p');empty.className='profileHistoryEmpty';empty.textContent=pp('none');root.append(empty)}
 for(const entry of summary.entries.slice(-profileHistoryLimit).reverse()){
  const row=document.createElement('div'),info=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small'),right=document.createElement('div'),value=document.createElement('strong'),delta=document.createElement('small');
  row.className='profileHistoryRow';row.dataset.gameId=entry.id;name.textContent=variants[entry.mode].title+' · '+entry.boardSize+'×'+entry.boardSize;detail.textContent=t(entry.human===1?'attack':'defend')+' · '+(entry.strength===undefined?difficulty(entry.level):t('ai')+' '+entry.bot)+' · '+t(entry.win===3?'draw':entry.win===entry.human?'won':'lost')+(Number.isFinite(entry.at)?' · '+new Date(entry.at).toLocaleDateString(lang):'');
  info.append(name,detail);value.textContent=entry.after;delta.textContent=ratingDelta(entry.delta);delta.className=entry.delta>0?'statWin':entry.delta<0?'statLoss':'statDraw';right.className='profileHistoryValue';right.append(value,delta);row.append(info,right);root.append(row);
 }
 $('profileHistoryMore').hidden=summary.count<=profileHistoryLimit;$('profileHistoryMore').textContent=pp('more');
}
function initProfileRatings(){
 for(const b of $('profileRatingModes').children)b.onclick=()=>{if(profileRatingKind===b.dataset.kind)return;profileRatingKind=b.dataset.kind;profilePuzzleLimit=12;renderProfile();animatePanel($('profileMetrics'))};
 for(const b of $('profileStatsModes').children)b.onclick=()=>{if(profileStatsKind===b.dataset.kind)return;profileStatsKind=b.dataset.kind;statsPuzzleLimit=12;renderStats();animatePanel($(profileStatsKind==='puzzles'?'statsPuzzlePanel':'statsGamePanel'))};
 $('statsPuzzleMore').onclick=()=>{statsPuzzleLimit+=12;renderStats()};
 for(const b of $('profileChartRanges').children)b.onclick=()=>{profileChartRange=b.dataset.range;renderProfile()};
 $('profileHistoryFilter').onclick=()=>openChoicePicker(pp('history'),$('profileHistoryFilter'),[{value:'all',label:pp('overall')},...builtinModes.filter(k=>FAMILY_MODES.includes(k)||ratingSummary(readResults(),k).count).map(k=>({value:k,label:variants[k].title}))],profileHistoryVariant,k=>{profileHistoryVariant=k;profileHistoryLimit=12;renderProfileHistory(readResults())});
 $('profileHistoryMore').onclick=()=>{if(profileRatingKind==='puzzles'){profilePuzzleLimit+=12;renderProfile()}else{profileHistoryLimit+=12;renderProfileHistory(readResults())}};
}
