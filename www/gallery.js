// Gallery preferences are independent of saves and results.
const galleryKey='tafl.gallery.preferences.v1';
function normalizeGallery(raw){
 const x=raw&&typeof raw==='object'?raw:{},ids=a=>Array.isArray(a)?[...new Set(a.filter(v=>typeof v==='string'))]:[];
 return {view:x.view==='grid'?'grid':'cards',filter:x.filter==='favorites'?'favorites':'all',favorites:ids(x.favorites),hidden:ids(x.hidden),recent:Object.fromEntries(Object.entries(x.recent&&typeof x.recent==='object'?x.recent:{}).filter(([k,v])=>Number.isFinite(v)&&v>0))};
}
const galleryPrefs=(()=>{try{return normalizeGallery(JSON.parse(localStorage.getItem(galleryKey)||'{}'))}catch{return normalizeGallery(null)}})();
const galleryCopy={
 en:{all:'All games',favorites:'Favorites',sort:'Sort by',default:'Default',name:'Name',size:'Board size',recent:'Recently played',cards:'Cards',grid:'Grid',manage:'Visible games',done:'Done',empty:'No favorites yet',emptyAll:'No visible games',showAll:'Show all games',star:'Add to favorites',unstar:'Remove from favorites',filter:'Filter games',manageShort:'Manage games',hidden:'Hidden'},
 ru:{all:'Все игры',favorites:'Избранное',sort:'Сортировка',default:'По умолчанию',name:'По названию',size:'По размеру доски',recent:'Недавние игры',cards:'Карточки',grid:'Сетка',manage:'Видимые игры',done:'Готово',empty:'Нет избранных игр',emptyAll:'Нет видимых игр',showAll:'Показать все игры',star:'В избранное',unstar:'Убрать из избранного',filter:'Фильтр игр',manageShort:'Управление играми',hidden:'Скрыто'},
 es:{all:'Todos',favorites:'Favoritos',sort:'Ordenar por',default:'Predeterminado',name:'Nombre',size:'Tamaño del tablero',recent:'Jugados recientemente',cards:'Tarjetas',grid:'Cuadrícula',manage:'Juegos visibles',done:'Listo',empty:'No hay favoritos',emptyAll:'No hay juegos visibles',showAll:'Mostrar todos',star:'Agregar a favoritos',unstar:'Quitar de favoritos',filter:'Filtrar juegos',manageShort:'Administrar juegos',hidden:'Oculto'}
};
const gt=k=>(galleryCopy[lang]||galleryCopy.en)[k];
const galleryStar='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m12 2.7 2.9 6 6.6.9-4.8 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.8-4.6 6.6-.9Z"/></svg>';
const galleryGridIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
const galleryCardsIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M3 6v12M21 6v12"/></svg>';
function visibleGames(){return modes.filter(k=>!galleryPrefs.hidden.includes(k)&&(galleryPrefs.filter!=='favorites'||galleryPrefs.favorites.includes(k)))}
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
 galleryChange(()=>{const i=galleryPrefs.favorites.indexOf(k);if(i>=0)galleryPrefs.favorites.splice(i,1);else galleryPrefs.favorites.push(k)},k);
}
function favoriteButton(k){
 const b=document.createElement('button'),on=galleryPrefs.favorites.includes(k);
 b.type='button';b.className='galleryStar'+(on?' isFavorite':'');b.innerHTML=galleryStar;b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',gt(on?'unstar':'star')+' · '+variants[k].title);b.title=gt(on?'unstar':'star');b.onclick=()=>toggleFavorite(k);return b;
}
function renderGalleryTools(){
 const box=$('variants');box.classList.toggle('galleryGrid',galleryPrefs.view==='grid');$('galleryStage').classList.toggle('gridView',galleryPrefs.view==='grid');
 for(const id of ['all','favorites']){const b=$('gallery'+(id==='all'?'All':'Favorites'));b.textContent=gt(id);b.setAttribute('aria-pressed',String(galleryPrefs.filter===id))}
 $('galleryView').innerHTML=galleryPrefs.view==='grid'?galleryCardsIcon:galleryGridIcon;$('galleryView').setAttribute('aria-label',gt(galleryPrefs.view==='grid'?'cards':'grid'));$('galleryView').title=gt(galleryPrefs.view==='grid'?'cards':'grid');
 $('galleryManageBtn').textContent=gt('manage');$('galleryManageTitle').textContent=gt('manage');$('galleryManageDone').textContent=gt('done');$('galleryManageReset').textContent=gt('showAll');
}
function galleryEmpty(){
 const box=$('variants');if(galleryModes().length)return;
 const node=document.createElement('div');node.className='galleryEmpty';const label=document.createElement('p');label.textContent=gt(galleryPrefs.filter==='favorites'?'empty':'emptyAll');
 const button=document.createElement('button');button.type='button';button.textContent=gt(galleryPrefs.filter==='favorites'?'all':'showAll');button.onclick=()=>galleryChange(()=>{if(galleryPrefs.filter==='favorites')galleryPrefs.filter='all';else galleryPrefs.hidden=[]});node.append(label,button);box.append(node);
}
function renderGalleryManage(){
 const box=$('galleryManageList');box.replaceChildren();
 for(const k of modes){const row=document.createElement('label');row.className='galleryManageRow';const name=document.createElement('span'),check=document.createElement('input');name.textContent=variants[k].title;check.type='checkbox';check.dataset.variant=k;check.checked=!galleryPrefs.hidden.includes(k);check.onchange=()=>{galleryChange(()=>{galleryPrefs.hidden=galleryPrefs.hidden.filter(x=>x!==k);if(!check.checked)galleryPrefs.hidden.push(k)});renderGalleryManage()};row.append(name,check);box.append(row)}
}
function openGalleryManage(){renderGalleryManage();$('galleryManageModal').hidden=false}
function closeGalleryManage(){$('galleryManageModal').hidden=true}
function initGallery(){
 $('galleryGameClose').onclick=closeGalleryGame;
 $('galleryAll').onclick=()=>galleryChange(()=>galleryPrefs.filter='all');
 $('galleryFavorites').onclick=()=>galleryChange(()=>galleryPrefs.filter='favorites');
 $('galleryView').onclick=()=>galleryChange(()=>galleryPrefs.view=galleryPrefs.view==='grid'?'cards':'grid');
 $('galleryManageBtn').onclick=openGalleryManage;$('galleryManageDone').onclick=closeGalleryManage;$('galleryManageClose').onclick=closeGalleryManage;
 $('galleryManageReset').onclick=()=>{galleryChange(()=>galleryPrefs.hidden=[]);renderGalleryManage()};
 for(const id of ['galleryGameModal','galleryManageModal'])$(id).onclick=ev=>{if(ev.target===$(id))$(id).hidden=true};
}

const galleryDescriptions={"brandubh":["A small Irish game in which a handful of guards must find a route for their king through the attacking army.","В этой небольшой ирландской игре горстке защитников предстоит провести короля сквозь ряды нападающих.","En este pequeño juego irlandés, un puñado de defensores debe abrirle paso al rey entre los atacantes."],"tablut":["The king's guards can escape anywhere along the edge, making it a race to block open routes.","Королю достаточно добраться до края доски, поэтому нападающим важно вовремя перекрыть пути отхода.","Al rey le basta llegar al borde, así que los atacantes deben bloquear a tiempo las rutas de escape."],"hnefatafl":["A large battlefield where the attackers must surround a well-protected king before he reaches a corner.","На большом поле нападающим нужно окружить хорошо защищённого короля, пока он не добрался до угла.","En un tablero amplio, los atacantes deben rodear a un rey bien protegido antes de que llegue a una esquina."],"copenhagen":["A tournament variant where entire lines of soldiers can be captured and the king can win by building a secure refuge.","В турнирной версии можно захватывать целые ряды солдат, а король способен спастись в неприступной крепости.","Una variante de torneo en la que se pueden capturar filas enteras y el rey puede ganar desde una fortaleza segura."],"historical":["On this large board the king can escape anywhere along the edge, but is vulnerable when away from his throne.","На большой доске король может спастись через любой край, но вдали от трона он особенно уязвим.","En este tablero grande, el rey puede escapar por cualquier borde, pero queda vulnerable lejos del trono."],"ardri":["A compact Scottish variant where every square is open to soldiers and the king can flee to any edge.","В компактной шотландской игре все клетки доступны солдатам, а король может спастись через любой край.","En esta variante escocesa compacta, los soldados pueden ocupar cualquier casilla y el rey escapar por cualquier borde."],"tawlbwrdd":["The Welsh game starts with a distinctive cross of defenders; the king seeks safety at the edge of the board.","В валлийской игре защитники начинают в форме креста, а королю нужно пробиться к краю доски.","En el juego galés, los defensores empiezan en forma de cruz y el rey debe abrirse paso hasta el borde."],"magpie":["The king can take only one step at a time, so his guards must gradually clear a safe route to a corner.","Король ходит лишь на одну клетку, поэтому защитникам приходится постепенно прокладывать ему безопасный путь к углу.","El rey avanza de a una casilla, así que sus defensores deben abrirle poco a poco un camino seguro a una esquina."],"berserk":["Commanders and a knight can jump over enemies, and a successful capture can lead to another in the same turn.","Командиры и рыцарь умеют перепрыгивать врагов, а удачный захват может перерасти в целую цепочку за один ход.","Los comandantes y el caballero pueden saltar enemigos, y una captura puede iniciar una cadena en el mismo turno."],"tutorial":["Learn the rules by playing through short examples.","Изучи правила на коротких игровых примерах.","Aprendé las reglas con ejemplos breves e interactivos."]};
function galleryDescription(k){return galleryDescriptions[k][lang==='ru'?1:lang==='es'?2:0]}
function galleryDescriptionNode(k){const p=document.createElement('p');p.className='galleryDescription';p.textContent=galleryDescription(k);return p}
function bindGridCard(card,k){
 if(galleryPrefs.view!=='grid')return;
 const trigger=document.createElement('button');trigger.type='button';trigger.className='galleryTileOpen';trigger.setAttribute('aria-label',k==='tutorial'?tw('title'):variants[k].title);trigger.onclick=()=>openGalleryGame(k);card.append(trigger);
 // All game actions live in the detail sheet in grid view.
 card.querySelector('.slideActions')?.remove();
}
let galleryGame=null;
function closeGalleryGame(){ $('galleryGameModal').hidden=true;galleryGame=null;}
function openGalleryGame(k){
 if(!galleryModes().includes(k))return;
 galleryGame=k;const source=$('variants').querySelector('[data-variant="'+k+'"]');
 const body=$('galleryGameBody');body.replaceChildren();
 $('galleryGameTitle').textContent=k==='tutorial'?tw('title'):variants[k].title;
 $('galleryGameClose').setAttribute('aria-label',t('close'));
 const meta=document.createElement('p');meta.className='galleryGameMeta';meta.textContent=k==='tutorial'?(tutorialProgress.done?'✓ '+tw('learned'):''):sub(k);if(meta.textContent)body.append(meta);
 if(source?.querySelector('.preview'))body.append(source.querySelector('.preview').cloneNode(true));
 body.append(galleryDescriptionNode(k));
 const actions=document.createElement('div');actions.className='galleryGameActions';
 const action=(label,cls,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=()=>{closeGalleryGame();fn()};actions.append(b)};
 if(k==='tutorial'){
  action(tutorialProgress.started?tn('resume'):tw(tutorialProgress.done?'again':'start'),'primary',openTutorial);
  action(tw('hide'),'gallerySecondary',()=>setTutorialVisible(false));
 }else{
  const ai=!!readSave(k,'ai'),local=!!readSave(k,'local');
  if(ai)action(t('continueBot'),'primary',()=>resume(k,'ai'));
  if(local)action(t('continueLocal'),'primary',()=>resume(k,'local'));
  action(t('new'),ai||local?'gallerySecondary':'primary',()=>setup(k));
 }
 body.append(actions);$('galleryGameModal').hidden=false;
}
