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
 return {view:x.view==='grid'?'grid':'cards',filter:['favorites','my'].includes(x.filter)?x.filter:'all',favorites:ids(x.favorites),hidden:[],recent:Object.fromEntries(Object.entries(x.recent&&typeof x.recent==='object'?x.recent:{}).filter(([k,v])=>Number.isFinite(v)&&v>0))};
}
const galleryPrefs=(()=>{try{return normalizeGallery(JSON.parse(localStorage.getItem(galleryKey)||'{}'))}catch{return normalizeGallery(null)}})();
const galleryCopy={
 en:{all:'All',favorites:'Favorites',my:'My',emptyMy:'No custom games yet',sort:'Sort by',default:'Default',name:'Name',size:'Board size',recent:'Recently played',cards:'Cards',grid:'Grid',done:'Done',empty:'No favorites yet',emptyAll:'No visible games',showAll:'Show all games',star:'Add to favorites',unstar:'Remove from favorites',filter:'Filter games',manageShort:'Manage games',hidden:'Hidden'},
 ru:{all:'Все',favorites:'Избранное',my:'Мои',emptyMy:'Своих игр пока нет',sort:'Сортировка',default:'По умолчанию',name:'По названию',size:'По размеру доски',recent:'Недавние игры',cards:'Карточки',grid:'Сетка',done:'Готово',empty:'Нет избранных игр',emptyAll:'Нет видимых игр',showAll:'Показать все игры',star:'В избранное',unstar:'Убрать из избранного',filter:'Фильтр игр',manageShort:'Управление играми',hidden:'Скрыто'},
 es:{all:'Todos',favorites:'Favoritos',my:'Míos',emptyMy:'Todavía no creaste juegos',sort:'Ordenar por',default:'Predeterminado',name:'Nombre',size:'Tamaño del tablero',recent:'Jugados recientemente',cards:'Tarjetas',grid:'Cuadrícula',done:'Listo',empty:'No hay favoritos',emptyAll:'No hay juegos visibles',showAll:'Mostrar todos',star:'Agregar a favoritos',unstar:'Quitar de favoritos',filter:'Filtrar juegos',manageShort:'Administrar juegos',hidden:'Oculto'}
};
const gt=k=>(galleryCopy[lang]||galleryCopy.en)[k];
const galleryStar='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" /></svg>';
const galleryGridIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18" /><path d="M3 12h18" /><rect x="3" y="3" width="18" height="18" rx="2" /></svg>';
const galleryCardsIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>';
function visibleGames(){const catalog=modes.filter(currentGameMode);return catalog.filter(k=>galleryPrefs.filter==='my'?isCustom(k):(galleryPrefs.filter!=='favorites'||galleryPrefs.favorites.includes(k)))}
function saveGalleryPrefs(){try{localStorage.setItem(galleryKey,JSON.stringify(galleryPrefs))}catch{}}
function rememberPlayed(k){galleryPrefs.recent[k]=Date.now();saveGalleryPrefs()}
function galleryChange(change,anchor=galleryModes()[slideIndex]){
 const box=$('variants'),top=box.scrollTop;
 change();saveGalleryPrefs();
 slideIndex=Math.max(0,galleryModes().indexOf(anchor));
 settings();refreshSave();
 if(galleryPrefs.view==='grid')box.scrollTop=top;
 goSlide(slideIndex,false);
}
function toggleFavorite(k){
 galleryChange(()=>{const i=galleryPrefs.favorites.indexOf(k);if(i>=0)galleryPrefs.favorites.splice(i,1);else galleryPrefs.favorites.push(k)},k);animatePanel($('variants').querySelector('[data-variant="'+k+'"] .galleryStar svg'));
}
function favoriteButton(k){
 const b=document.createElement('button'),on=galleryPrefs.favorites.includes(k);
 b.type='button';b.className='galleryStar'+(on?' isFavorite':'');b.innerHTML=galleryStar;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',gt(on?'unstar':'star')+' · '+variants[k].title);b.title=gt(on?'unstar':'star');b.onclick=()=>toggleFavorite(k);return b;
}
function renderGalleryTools(){
 $('constructorBtn').title=ct('create');$('constructorBtn').setAttribute('aria-label',ct('create'));
 const box=$('variants');box.classList.toggle('galleryGrid',galleryPrefs.view==='grid');$('galleryStage').classList.toggle('gridView',galleryPrefs.view==='grid');
 for(const id of ['all','favorites','my']){const b=$('gallery'+({all:'All',favorites:'Favorites',my:'My'}[id]));b.textContent=gt(id);b.setAttribute('aria-pressed',String(galleryPrefs.filter===id))}
 syncSegment($('galleryAll').parentElement,$('gallery'+({all:'All',favorites:'Favorites',my:'My'}[galleryPrefs.filter])));
 $('galleryView').innerHTML=galleryPrefs.view==='grid'?galleryCardsIcon:galleryGridIcon;$('galleryView').setAttribute('aria-label',gt(galleryPrefs.view==='grid'?'cards':'grid'));$('galleryView').title=gt(galleryPrefs.view==='grid'?'cards':'grid');
 refreshArchiveButton();$('galleryManageTitle').textContent=familyWord('archive');$('galleryManageDone').textContent=gt('done');
}
function galleryEmpty(){
 const box=$('variants');if(galleryModes().length)return;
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
 $('variants').addEventListener('scroll',lobbyFlow,{passive:true});addEventListener('resize',lobbyFlow);
 $('galleryGameClose').onclick=closeGalleryGame;$('savedGamesClose').onclick=closeSavedGames;$('savedGamesModal').onclick=ev=>{if(ev.target===$('savedGamesModal'))closeSavedGames()};
 $('galleryAll').onclick=()=>selectGalleryFilter('all');
 $('galleryFavorites').onclick=()=>selectGalleryFilter('favorites');$('galleryMy').onclick=()=>selectGalleryFilter('my');
 $('variants').addEventListener('animationend',ev=>{if(ev.target===$('variants')&&ev.animationName==='taflAppear')$('variants').classList.remove('galleryFilterEnter')});
 $('galleryView').onclick=()=>{galleryChange(()=>galleryPrefs.view=galleryPrefs.view==='grid'?'cards':'grid');animatePanel($('variants'))};
 $('galleryManageBtn').onclick=openGalleryManage;$('galleryManageDone').onclick=closeGalleryManage;$('galleryManageClose').onclick=closeGalleryManage;
 for(const id of ['galleryGameModal','galleryManageModal'])$(id).onclick=ev=>{if(ev.target===$(id))$(id).hidden=true};
}

function bindGridCard(card,k){
 if(galleryPrefs.view!=='grid')return;
 // A separate top utility row leaves the full card width for the game name.
 // Board dimensions never compete for space with the title.
 const head=card.querySelector('.slideHead'),board=card.querySelector('.preview');
 const top=document.createElement('div');top.className='galleryTileTop';
 if(k!=='tutorial'){
  const v=variants[k],size=document.createElement('span');size.className='galleryTileSize';size.textContent=FAMILY_MODES.includes(k)?'':v.n+'×'+v.n;size.hidden=FAMILY_MODES.includes(k);const saved=document.createElement('span');saved.className='gallerySavedMark';saved.hidden=true;saved.setAttribute('role','img');saved.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" /></svg>';const meta=document.createElement('span');meta.className='galleryTileMeta';meta.append(size,saved);top.append(meta,head.querySelector('.galleryCardTools'));head.querySelector('small').textContent=t(v.sub);
 }else{const badge=head.querySelector('.tutorialLearned');if(badge)top.append(badge)}
 card.insertBefore(top,head);card.insertBefore(board,head);

 const trigger=document.createElement('button');trigger.type='button';trigger.className='galleryTileOpen';trigger.setAttribute('aria-label',k==='tutorial'?tw('title'):variants[k].title);trigger.onclick=()=>openGalleryGame(k);card.append(trigger);
 // All game actions live in the detail sheet in grid view.
 card.querySelector('.slideActions')?.remove();
}
let galleryGame=null;
function closeGalleryGame(){ $('galleryGameModal').hidden=true;galleryGame=null;}
let savedFamily=null;
function closeSavedGames(){$('savedGamesModal').hidden=true;savedFamily=null}
function openSavedGames(k){if(!currentGameMode(k))return;savedFamily=k;$('savedGamesTitle').textContent=offlineWord('saved')+' · '+(variants[k]?.title||k);$('savedGamesClose').setAttribute('aria-label',t('close'));$('savedGamesModal').hidden=false;renderSavedGames()}
function renderSavedGames(){
 const root=$('savedGamesList'),k=savedFamily;root.replaceChildren();const rows=savedGames(k);
 if(!rows.length){root.textContent=offlineWord('empty');return}
 for(const d of rows){
  const row=document.createElement('div');row.className='savedGameRow';row.dataset.gameId=d.gameId;
  const play=document.createElement('button');play.type='button';play.className='savedGameOpen';const n=d.boardSize??d.customConfig?.boardSize??variants[k]?.n;
  const title=document.createElement('strong'),info=document.createElement('small');title.textContent=(n?n+'×'+n+' · ':'')+(d.opponent==='local'?t('vsLocal'):aiName(d.rating?.bot??BOT_RATINGS[d.level]));info.textContent=(d.opponent==='ai'?offlineWord(d.rating?'rated':'casual')+' · ':'')+d.moves.length+' '+t('moves')+(d.clock?.limit?' · '+d.clock.limit+' '+t('clockMinutes'):'')+(d.updatedAt?' · '+new Date(d.updatedAt).toLocaleDateString(lang):'');play.append(title,info);play.onclick=()=>{closeSavedGames();closeGalleryManage();$('settingsModal').hidden=true;resume(k,d.opponent,d.gameId)};
  const del=document.createElement('button');del.type='button';del.className='savedGameDelete';del.setAttribute('aria-label',offlineWord('delete'));del.title=offlineWord('delete');del.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>';
  del.onclick=()=>{row.replaceChildren();const msg=document.createElement('p');msg.textContent=offlineWord('confirm');const yes=document.createElement('button'),no=document.createElement('button');yes.type=no.type='button';yes.className='danger';yes.textContent=offlineWord('delete');no.textContent=t('cancel');yes.onclick=()=>{if(deleteSaved(d.gameId)){refreshSave();renderSavedGames()}else msg.textContent=t('deleteError')};no.onclick=renderSavedGames;row.append(msg,yes,no)};
  row.append(play,del);root.append(row);
 }
}
function continueSaved(k){if(savedGames(k).length)openSavedGames(k)}
function openGalleryGame(k){
 if(!galleryModes().includes(k))return;
 galleryGame=k;const source=$('variants').querySelector('[data-variant="'+k+'"]');
 const body=$('galleryGameBody');body.replaceChildren();
 $('galleryGameTitle').textContent=k==='tutorial'?tw('title'):variants[k].title;
 $('galleryGameClose').setAttribute('aria-label',t('close'));
 const meta=document.createElement('p');meta.className='galleryGameMeta';meta.textContent=k==='tutorial'?(tutorialProgress.done?'✓ '+tw('learned'):''):sub(k);if(meta.textContent)body.append(meta);
 if(source?.querySelector('.preview'))body.append(source.querySelector('.preview').cloneNode(true));
 const actions=document.createElement('div');actions.className='galleryGameActions';
 const action=(label,cls,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=()=>{closeGalleryGame();fn()};actions.append(b)};
 if(k==='tutorial'){
  action(tutorialProgress.started?tn('resume'):tw(tutorialProgress.done?'again':'start'),'primary',openTutorial);
  action(tw('hide'),'gallerySecondary',()=>setTutorialVisible(false));
 }else{
  const ai=!!readSave(k,'ai'),local=!!readSave(k,'local');
  if(ai||local)action(t('continue'),'primary',()=>continueSaved(k));
  action(t('new'),ai||local?'gallerySecondary':'primary',()=>setup(k));
  if(isCustom(k))action(ct('edit'),'gallerySecondary',()=>openConstructor(k));
 }
 body.append(actions);$('galleryGameModal').hidden=false;
}

// Phone lobby: only the board is swiped. Its name, tools and buttons stand still in #lobbyPanel
// and speak for the open card; the card keeps the real actions.
let lobbyShown='';
function lobbyCard(){return $('variants').children[slideIndex]}
function renderLobby(){
 const keys=galleryModes(),dots=$('lobbyDots');lobbyShown='';
 $('lobbyPanel').hidden=galleryPrefs.view==='grid'||!keys.length;
 dots.replaceChildren();dots.classList.toggle('single',keys.length<2);dots.setAttribute('aria-label',$('variants').getAttribute('aria-label')||'');
 keys.forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.className='lobbyDot';b.dataset.game=k;b.setAttribute('aria-label',k==='tutorial'?tw('title'):variants[k].title);b.onclick=()=>goSlide(i);dots.append(b)});
 syncLobby();
}
// The pill follows the finger: it flows from one dot to the next with the scroll.
function lobbyFlow(){
 const box=$('variants'),cards=[...box.children],dots=$('lobbyDots').children;if($('lobbyPanel').hidden||!cards.length||!dots.length)return;
 const step=cards[1]?cards[1].offsetLeft-cards[0].offsetLeft:1,at=box.clientWidth?(box.scrollLeft+box.clientWidth/2-cards[0].offsetLeft-cards[0].offsetWidth/2)/step:slideIndex;
 for(let i=0;i<dots.length;i++)dots[i].style.setProperty('--on',Math.max(0,1-Math.abs(i-at)).toFixed(3));
}
// One name turns into another: shared letters slide to their new places, the rest melt.
function morphName(node,text){
 if(node.dataset.text===text)return;
 const old=node.dataset.text?[...node.children].filter(x=>!x.dataset.gone).map(x=>({ch:x.textContent,x:x.offsetLeft,node:x})):[];
 node.dataset.text=text;node.setAttribute('aria-label',text);
 const letters=[...text].map(ch=>{const x=document.createElement('span');x.setAttribute('aria-hidden','true');x.textContent=ch;return x});
 node.replaceChildren(...letters);if(!old.length||typeof motionOn!=='function'||!motionOn())return;
 const taken=new Set(),ease='cubic-bezier(.22,.8,.2,1)';let from=0;
 letters.forEach((x,i)=>{
  const j=old.findIndex((o,n)=>n>=from&&o.ch.toLowerCase()===x.textContent.toLowerCase());
  if(j>=0&&x.textContent.trim()){from=j+1;taken.add(j);x.animate([{transform:'translateX('+(old[j].x-x.offsetLeft)+'px)'},{transform:'none'}],{duration:420,easing:ease})}
  else x.animate([{opacity:0,transform:'translateY(.35em)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'none'}],{duration:360,delay:60+i*14,easing:ease,fill:'backwards'});
 });
 old.forEach((o,j)=>{if(taken.has(j))return;const x=o.node;x.dataset.gone='1';x.style.cssText='position:absolute;top:0;left:'+o.x+'px';node.append(x);x.animate([{opacity:1,filter:'none'},{opacity:0,transform:'translateY(-.35em)',filter:'blur(4px)'}],{duration:240,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{}).then(()=>x.remove())});
}
function lobbyFade(node,text){
 if(node.textContent===text)return;const first=!node.textContent;node.textContent=text;
 if(!first&&typeof motionOn==='function'&&motionOn())node.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'});
}
function syncLobby(){
 const panel=$('lobbyPanel');if(!panel||panel.hidden)return;
 const card=lobbyCard(),k=galleryModes()[slideIndex];if(!card||card.dataset.variant!==k)return;
 [...$('lobbyDots').children].forEach((b,i)=>{if(i===slideIndex)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});lobbyFlow();
 const lesson=k==='tutorial',main=card.querySelector(lesson?'.tutorialStart':'.newChoice'),more=[...card.querySelectorAll('.continueChoice,.continueLocalChoice,.customEdit,.tutorialHide')].filter(b=>!b.hidden);
 const state=[k,lang,main?.textContent,galleryPrefs.favorites.includes(k),more.map(b=>b.className+b.textContent)].join('|');if(state===lobbyShown)return;lobbyShown=state;
 panel.dataset.open=k;morphName($('lobbyName'),lesson?tw('title'):variants[k].title);lobbyFade($('lobbySub'),lesson?(tutorialProgress.done?'✓ '+tw('learned'):''):sub(k));
 lobbyFade($('lobbyMain'),main?.textContent||'');$('lobbyMain').onclick=()=>main?.click();
 const tools=$('lobbyTools');if(lesson)tools.classList.add('away');
 else{const rules=card.querySelector('.rulesMini').cloneNode(true);rules.onclick=()=>openRules(k);tools.classList.remove('away');tools.replaceChildren(favoriteButton(k),rules)}
 $('lobbyMore').replaceChildren(...more.map(source=>{const b=document.createElement('button');b.type='button';b.textContent=source.textContent;b.dataset.action=source.className;b.onclick=()=>source.click();return b}));
}
