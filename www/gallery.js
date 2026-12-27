const segmentTargets=new Map();
function syncSegment(group,button){
 if(!group||!button)return;
 segmentTargets.set(group,button);
 const update=()=>{if(!group.isConnected||!button.isConnected||!button.offsetWidth||!group.offsetWidth)return;
  group.classList.add('segMotion');group.style.setProperty('--seg-x',button.offsetLeft+'px');group.style.setProperty('--seg-y',button.offsetTop+'px');group.style.setProperty('--seg-w',button.offsetWidth+'px');group.style.setProperty('--seg-h',button.offsetHeight+'px')};
 update();requestAnimationFrame(()=>{if(segmentTargets.get(group)===button)update()});
}
function animatePanel(el){if(!el)return;el.classList.remove('panelEnter');void el.offsetWidth;el.classList.add('panelEnter')}
window.addEventListener('resize',()=>{for(const [group,button] of segmentTargets)syncSegment(group,button)});
// Gallery preferences are independent of saves and results.
const galleryKey='tafl.gallery.preferences.v1';
function normalizeGallery(raw){
 const x=raw&&typeof raw==='object'?raw:{},ids=a=>Array.isArray(a)?[...new Set(a.filter(v=>typeof v==='string'))]:[];
 return {filter:['favorites','my'].includes(x.filter)?x.filter:'all',favorites:ids(x.favorites),hidden:[],recent:Object.fromEntries(Object.entries(x.recent&&typeof x.recent==='object'?x.recent:{}).filter(([k,v])=>Number.isFinite(v)&&v>0))};
}
const galleryPrefs=(()=>{try{return normalizeGallery(JSON.parse(localStorage.getItem(galleryKey)||'{}'))}catch{return normalizeGallery(null)}})();
const galleryCopy={
 en:{all:'All',favorites:'Favorites',my:'My',emptyMy:'No custom games yet',sort:'Sort by',default:'Default',name:'Name',size:'Board size',recent:'Recently played',cards:'Cards',grid:'Grid',done:'Done',empty:'No favorites yet',emptyAll:'No visible games',showAll:'Show all games',star:'Add to favorites',unstar:'Remove from favorites',filter:'Filter games',manageShort:'Manage games',hidden:'Hidden'},
 ru:{all:'Все',favorites:'Избранное',my:'Мои',emptyMy:'Своих игр пока нет',sort:'Сортировка',default:'По умолчанию',name:'По названию',size:'По размеру доски',recent:'Недавние игры',cards:'Карточки',grid:'Сетка',done:'Готово',empty:'Нет избранных игр',emptyAll:'Нет видимых игр',showAll:'Показать все игры',star:'В избранное',unstar:'Убрать из избранного',filter:'Фильтр игр',manageShort:'Управление играми',hidden:'Скрыто'},
 es:{all:'Todos',favorites:'Favoritos',my:'Míos',emptyMy:'Todavía no creaste juegos',sort:'Ordenar por',default:'Predeterminado',name:'Nombre',size:'Tamaño del tablero',recent:'Jugados recientemente',cards:'Tarjetas',grid:'Cuadrícula',done:'Listo',empty:'No hay favoritos',emptyAll:'No hay juegos visibles',showAll:'Mostrar todos',star:'Agregar a favoritos',unstar:'Quitar de favoritos',filter:'Filtrar juegos',manageShort:'Administrar juegos',hidden:'Oculto'}
};
const gt=k=>(galleryCopy[lang]||galleryCopy.en)[k];
const galleryStar='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" /></svg>';
function visibleGames(){const catalog=modes.filter(currentGameMode);return catalog.filter(k=>galleryPrefs.filter==='my'?isCustom(k):(galleryPrefs.filter!=='favorites'||galleryPrefs.favorites.includes(k)))}
function saveGalleryPrefs(){try{localStorage.setItem(galleryKey,JSON.stringify(galleryPrefs))}catch{}}
function rememberPlayed(k){galleryPrefs.recent[k]=Date.now();saveGalleryPrefs()}
function galleryChange(change){
 const box=$('variants'),top=box.scrollTop;
 change();saveGalleryPrefs();
 settings();refreshSave();box.scrollTop=top;
}
function toggleFavorite(k){
 galleryChange(()=>{const i=galleryPrefs.favorites.indexOf(k);if(i>=0)galleryPrefs.favorites.splice(i,1);else galleryPrefs.favorites.push(k)});animatePanel($('variants').querySelector('[data-variant="'+k+'"] .galleryStar svg'));
}
function favoriteButton(k){
 const b=document.createElement('button'),on=galleryPrefs.favorites.includes(k);
 b.type='button';b.className='galleryStar'+(on?' isFavorite':'');b.innerHTML=galleryStar;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',gt(on?'unstar':'star')+' · '+variants[k].title);b.title=gt(on?'unstar':'star');b.onclick=()=>toggleFavorite(k);return b;
}
function renderGalleryTools(){
 $('constructorBtn').title=ct('create');$('constructorBtn').setAttribute('aria-label',ct('create'));
 $('variants').classList.add('galleryGrid');$('galleryStage').classList.add('gridView');
 for(const id of ['all','favorites','my']){const b=$('gallery'+({all:'All',favorites:'Favorites',my:'My'}[id]));b.textContent=gt(id);b.setAttribute('aria-pressed',String(galleryPrefs.filter===id))}
 syncSegment($('galleryAll').parentElement,$('gallery'+({all:'All',favorites:'Favorites',my:'My'}[galleryPrefs.filter])));
 refreshArchiveButton();$('galleryManageTitle').textContent=familyWord('archive');$('galleryManageDone').textContent=gt('done');
}
function galleryEmpty(){
 const box=$('variants');if(visibleGames().length)return;
 const node=document.createElement('div');node.className='galleryEmpty';const label=document.createElement('p');label.textContent=gt(galleryPrefs.filter==='my'?'emptyMy':galleryPrefs.filter==='favorites'?'empty':'emptyAll');
 const button=document.createElement('button');button.type='button';button.className=galleryPrefs.filter==='my'?'primary':'';button.textContent=galleryPrefs.filter==='my'?ct('create'):gt(galleryPrefs.filter==='favorites'?'all':'all');button.onclick=()=>galleryPrefs.filter==='my'?openConstructor():galleryChange(()=>{galleryPrefs.filter='all'});node.append(label,button);box.append(node);
}
function archivedSavedFamilies(){return []}
function refreshArchiveButton(){const b=$('galleryManageBtn');b.hidden=!archivedSavedFamilies().length;b.textContent=familyWord('archive')}
function renderGalleryManage(){
 const box=$('galleryManageList');box.replaceChildren();
 for(const k of archivedSavedFamilies()){const button=document.createElement('button');button.type='button';button.className='archiveGame';button.textContent=variants[k].title+' · '+savedGames(k).length;button.onclick=()=>{closeGalleryManage();$('settingsModal').hidden=true;openSavedGames(k)};box.append(button)}
}
function openGalleryManage(){renderGalleryManage();$('galleryManageModal').hidden=false}
function closeGalleryManage(){$('galleryManageModal').hidden=true}
function selectGalleryFilter(filter){
 if(galleryPrefs.filter===filter)return;
 galleryChange(()=>galleryPrefs.filter=filter);
 const box=$('variants');box.classList.remove('galleryFilterEnter');void box.offsetWidth;box.classList.add('galleryFilterEnter');
}
function initGallery(){
 $('savedGamesClose').onclick=closeSavedGames;$('savedGamesModal').onclick=ev=>{if(ev.target===$('savedGamesModal'))closeSavedGames()};
 $('galleryAll').onclick=()=>selectGalleryFilter('all');
 $('galleryFavorites').onclick=()=>selectGalleryFilter('favorites');$('galleryMy').onclick=()=>selectGalleryFilter('my');
 $('variants').addEventListener('animationend',ev=>{if(ev.target===$('variants')&&ev.animationName==='taflAppear')$('variants').classList.remove('galleryFilterEnter')});
 $('galleryManageBtn').onclick=openGalleryManage;$('galleryManageDone').onclick=closeGalleryManage;$('galleryManageClose').onclick=closeGalleryManage;
 $('galleryManageModal').onclick=ev=>{if(ev.target===$('galleryManageModal'))closeGalleryManage()};
}

function bindGridCard(card,k){
 // A separate top utility row leaves the full card width for the game name.
 // Board dimensions never compete for space with the title.
 const head=card.querySelector('.slideHead'),board=card.querySelector('.preview');
 const top=document.createElement('div');top.className='galleryTileTop';
  const v=variants[k],size=document.createElement('span');size.className='galleryTileSize';size.textContent=FAMILY_MODES.includes(k)?'':v.n+'×'+v.n;size.hidden=FAMILY_MODES.includes(k);const saved=document.createElement('span');saved.className='gallerySavedMark';saved.hidden=true;saved.setAttribute('role','img');saved.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" /></svg>';const meta=document.createElement('span');meta.className='galleryTileMeta';meta.append(size,saved);top.append(meta,head.querySelector('.galleryCardTools'));head.querySelector('small').textContent=t(v.sub);
 card.insertBefore(top,head);card.insertBefore(board,head);

 const trigger=document.createElement('button');trigger.type='button';trigger.className='galleryTileOpen';trigger.setAttribute('aria-label',hw('choose')+' '+variants[k].title);trigger.onclick=()=>{selectHomeGame(k);goView('home')};card.append(trigger);
}
let savedFamily=null;
function closeSavedGames(){$('savedGamesModal').hidden=true;savedFamily=null}
// Without a game the list holds every unfinished match.
function openSavedGames(k=null){if(k&&!currentGameMode(k))return;savedFamily=k;$('savedGamesTitle').textContent=offlineWord('saved')+(k?' · '+variants[k].title:'');$('savedGamesClose').setAttribute('aria-label',t('close'));$('savedGamesModal').hidden=false;renderSavedGames()}
function renderSavedGames(){
 const root=$('savedGamesList'),k=savedFamily;root.replaceChildren();const rows=savedGames(k).filter(d=>currentGameMode(d.mode));
 if(!rows.length){root.textContent=offlineWord('empty');return}
 for(const d of rows){
  const row=document.createElement('div');row.className='savedGameRow';row.dataset.gameId=d.gameId;
  const play=document.createElement('button');play.type='button';play.className='savedGameOpen';const n=d.boardSize??d.customConfig?.boardSize??variants[d.mode]?.n;
  const title=document.createElement('strong'),info=document.createElement('small');title.textContent=(k?'':variants[d.mode].title+' · ')+(n?n+'×'+n+' · ':'')+(d.opponent==='local'?t('vsLocal'):aiName(d.rating?.bot??BOT_RATINGS[d.level]));info.textContent=(d.opponent==='ai'?offlineWord(d.rating?'rated':'casual')+' · ':'')+d.moves.length+' '+t('moves')+(d.clock?.limit?' · '+d.clock.limit+' '+t('clockMinutes'):'')+(d.updatedAt?' · '+new Date(d.updatedAt).toLocaleDateString(lang):'');play.append(title,info);play.onclick=()=>{closeSavedGames();closeGalleryManage();$('settingsModal').hidden=true;resume(d.mode,d.opponent,d.gameId)};
  const del=document.createElement('button');del.type='button';del.className='savedGameDelete';del.setAttribute('aria-label',offlineWord('delete'));del.title=offlineWord('delete');del.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>';
  del.onclick=()=>{row.replaceChildren();const msg=document.createElement('p');msg.textContent=offlineWord('confirm');const yes=document.createElement('button'),no=document.createElement('button');yes.type=no.type='button';yes.className='danger';yes.textContent=offlineWord('delete');no.textContent=t('cancel');yes.onclick=()=>{if(deleteSaved(d.gameId)){refreshSave();renderSavedGames()}else msg.textContent=t('deleteError')};no.onclick=renderSavedGames;row.append(msg,yes,no)};
  row.append(play,del);root.append(row);
 }
}
