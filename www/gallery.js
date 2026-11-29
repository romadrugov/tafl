// Gallery preferences are independent of saves and results.
const galleryKey='tafl.gallery.preferences.v1';
function normalizeGallery(raw){
 const x=raw&&typeof raw==='object'?raw:{},ids=a=>Array.isArray(a)?[...new Set(a.filter(v=>typeof v==='string'))]:[];
 return {view:x.view==='grid'?'grid':'cards',filter:x.filter==='favorites'?'favorites':'all',sort:['default','name','size','recent'].includes(x.sort)?x.sort:'default',favorites:ids(x.favorites),hidden:ids(x.hidden),recent:Object.fromEntries(Object.entries(x.recent&&typeof x.recent==='object'?x.recent:{}).filter(([k,v])=>Number.isFinite(v)&&v>0))};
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
function visibleGames(){
 let out=modes.filter(k=>!galleryPrefs.hidden.includes(k)&&(galleryPrefs.filter!=='favorites'||galleryPrefs.favorites.includes(k)));
 const order=(a,b)=>modes.indexOf(a)-modes.indexOf(b);
 if(galleryPrefs.sort==='name')out.sort((a,b)=>variants[a].title.localeCompare(variants[b].title,lang)||order(a,b));
 else if(galleryPrefs.sort==='size')out.sort((a,b)=>variants[a].n-variants[b].n||order(a,b));
 else if(galleryPrefs.sort==='recent')out.sort((a,b)=>(galleryPrefs.recent[b]||0)-(galleryPrefs.recent[a]||0)||order(a,b));
 return out;
}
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
 $('gallerySort').setAttribute('aria-label',gt('sort'));$('gallerySort').title=gt('sort')+': '+gt(galleryPrefs.sort);$('gallerySort').classList.toggle('hasSort',galleryPrefs.sort!=='default');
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
function openGallerySort(){
 $('gallerySortTitle').textContent=gt('sort');const box=$('gallerySortList');box.replaceChildren();
 for(const k of ['default','name','size','recent']){const b=document.createElement('button'),label=document.createElement('span'),mark=document.createElement('span');b.type='button';b.className='pickerOption';b.dataset.sort=k;b.setAttribute('aria-pressed',String(k===galleryPrefs.sort));label.textContent=gt(k);mark.textContent=k===galleryPrefs.sort?'✓':'';b.append(label,mark);b.onclick=()=>{galleryChange(()=>galleryPrefs.sort=k);$('gallerySortModal').hidden=true};box.append(b)}
 $('gallerySortModal').hidden=false;
}
function initGallery(){
 $('galleryAll').onclick=()=>galleryChange(()=>galleryPrefs.filter='all');
 $('galleryFavorites').onclick=()=>galleryChange(()=>galleryPrefs.filter='favorites');
 $('galleryView').onclick=()=>galleryChange(()=>galleryPrefs.view=galleryPrefs.view==='grid'?'cards':'grid');
 $('gallerySort').onclick=openGallerySort;$('gallerySortClose').onclick=()=>$('gallerySortModal').hidden=true;
 $('galleryManageBtn').onclick=openGalleryManage;$('galleryManageDone').onclick=closeGalleryManage;$('galleryManageClose').onclick=closeGalleryManage;
 $('galleryManageReset').onclick=()=>{galleryChange(()=>galleryPrefs.hidden=[]);renderGalleryManage()};
 for(const id of ['gallerySortModal','galleryManageModal'])$(id).onclick=ev=>{if(ev.target===$(id))$(id).hidden=true};
}
