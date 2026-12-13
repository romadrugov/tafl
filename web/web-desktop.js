// Desktop web presentation only. All game actions still use the shared client.
(()=>{
 'use strict';
 const mq=matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)');
 const root=document.documentElement,main=document.querySelector('main');
 const by=id=>document.getElementById(id),visible=id=>!!by(id)&&!by(id).hidden;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const btn=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
 const iconPaths={
  games:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  online:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  puzzles:'<path d="M4 4h6v3a2 2 0 1 0 4 0V4h6v6h-3a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H4v-6h3a2 2 0 1 0 0-4H4z"/>',
  learn:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14"/>',
  editor:'<path d="M5 19h4L20 8l-4-4L5 15zM13 7l4 4"/>',
  profile:'<circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  streak:'<path d="M12 3c1 5 6 6 6 12a6 6 0 1 1-12 0c0-3 2-5 3-6 0 3 2 3 3 2 2-3 0-5 0-8z"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z"/>'
 };
 function icon(name){const wrap=el('span','desktopIcon');wrap.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+iconPaths[name]+'</svg>';return wrap}
 const rail=el('aside','desktopRail');rail.id='desktopRail';rail.hidden=true;
 const brand=el('div','desktopBrand'),mark=el('img');mark.src='icon.svg';mark.alt='';brand.append(mark,el('strong','','TAFL Club'));
 const nav=el('nav','desktopNav');nav.setAttribute('aria-label','Main navigation');
 const footer=el('div','desktopRailFooter'),profile=el('div','desktopIdentity');
 const avatar=el('span','desktopIdentityAvatar');avatar.append(icon('profile'));
 const userText=el('div','desktopIdentityText'),userName=el('strong'),userRating=el('small');userText.append(userName,userRating);profile.append(avatar,userText);
 const routes=['games','online','puzzles','learn','editor','profile','streak','settings'];
 const buttons={};for(const key of routes){
  const b=btn('',()=>navigate(key),'desktopNavButton');b.dataset.route=key;
  b.append(icon(key),el('span','desktopNavLabel'));
  buttons[key]=b;(key==='profile'||key==='streak'||key==='settings'?footer:nav).append(b);
 }
 footer.prepend(profile);rail.append(brand,nav,footer);
 document.body.prepend(rail);
 const heading=el('header','desktopGalleryHeading');heading.id='desktopGalleryHeading';
 const title=el('h1');heading.append(title);
 const catalog=el('div','desktopGallery');catalog.id='desktopGallery';
 const gallery=by('galleryStage');gallery.prepend(heading);gallery.append(catalog);
 const modalIds=['profileEditModal','pickerModal','constructorModal','streakModal','savedGamesModal','galleryManageModal','galleryGameModal','nameModal','historyModal','resultModal','ruleModal','actionModal','puzzleResultModal','gallerySortModal'];
 const pages=['statsPage','settingsModal','guidePage','constructorPage','tutorialPage','puzzlePage'];
 const selects=['language','themeSelect','statsVariant','statsSide','statsLevel','statsSize'];
 let frame=0,signature='',active=false;
 function label(key){
  switch(key){
   case 'games':return by('navGamesLabel').textContent||jw('games');
   case 'online':return by('navOnlineLabel').textContent||ow('nav');
   case 'puzzles':return by('navPuzzlesLabel').textContent||pz('title');
   case 'learn':return tw('title');
   case 'editor':return ct('create');
   case 'profile':return pt('profile');
   case 'streak':return by('streakCurrentLabel').textContent||({ru:'Серия',es:'Racha'}[lang]||previewText('Streak'));
   case 'settings':return t('settings');
  }
 }
 function section(){
  if(visible('guidePage'))return 'guide';
  if(visible('constructorPage'))return 'editor';
  if(visible('tutorialPage'))return 'learn';
  if(visible('settingsModal'))return 'settings';
  if(visible('statsPage'))return 'profile';
  if(visible('puzzlePage'))return 'puzzles';
  if(onlineVisible())return 'online';
  return 'games';
 }
 function safeHub(){
  if(modalIds.some(visible)||visible('guidePage')||visible('tutorialPage')||visible('constructorPage')||visible('game')||stage!=='gallery'||accountBusy||onlineBusy)return false;
  if(visible('puzzlePage')&&(puzzleArea!=='hub'||puzzleSession))return false;
  if(onlineVisible()&&onlineView!=='hub')return false;
  return true;
 }
 function clearSecondary(){
  if(visible('settingsModal')){by('settingsModal').hidden=true;settingsView='main';settingsReturnProfile=null}
  if(visible('statsPage'))closeProfile();
 }
 function goHome(){if(visible('puzzlePage'))closePuzzles();if(onlineVisible())closeOnline()}
 function navigate(key){
  if(!active||!safeHub())return;
  const current=section();if(current===key&&key!=='streak')return;
  clearSecondary();
  if(key==='online'){if(!onlineVisible())openOnline()}
  else if(key==='puzzles'){if(onlineVisible())closeOnline();if(!visible('puzzlePage'))openPuzzles()}
  else{goHome();if(key==='learn')openTutorial();else if(key==='editor')openConstructor();else if(key==='profile')showStats();else if(key==='settings')openSettings();else if(key==='streak')by('streakBtn').click()}
  schedule();
 }
 function applyMode(){
  active=mq.matches;root.dataset.webDesktop=active?'true':'false';rail.hidden=!active;
  for(const id of selects){const s=by(id);if(!s)continue;s.hidden=!active;s.tabIndex=active?0:-1;if(active)s.removeAttribute('aria-hidden');else s.setAttribute('aria-hidden','true');by(id+'Picker').hidden=active}
  for(const id of pages){const p=by(id);if(p&&p.getAttribute('role')==='dialog')p.setAttribute('aria-modal',active?'false':'true')}
  if(active){signature='';schedule()}
  requestAnimationFrame(()=>{try{syncBottomNav();if(visible('game'))syncLocalSeatWidth()}catch{}});
 }
 const setText=(node,value)=>{if(node.textContent!==String(value))node.textContent=String(value)};
 function renderRail(){
  const current=section(),allowed=safeHub();
  const navLabel=by('bottomNav').getAttribute('aria-label')||'Main navigation';if(nav.getAttribute('aria-label')!==navLabel)nav.setAttribute('aria-label',navLabel);
  rail.inert=modalIds.some(visible);
  for(const key of routes){const b=buttons[key];setText(b.lastElementChild,label(key));if(key===current){if(b.getAttribute('aria-current')!=='page')b.setAttribute('aria-current','page')}else if(b.hasAttribute('aria-current'))b.removeAttribute('aria-current');b.disabled=!allowed}
  setText(userName,localProfile?.name||pt('profile'));setText(userRating,by('profileRatingNumber').textContent+' · '+by('streakNumber').textContent+' '+label('streak'));
 }
 function buildCard(k,saves){
  const card=el('article','desktopGameCard');card.dataset.game=k;
  const tutorial=k==='tutorial';
  const board=el('div','desktopGamePreview');
  const p=tutorial?by('variants').querySelector('[data-variant="tutorial"] .preview')?.cloneNode(true):preview(k);
  if(p){p.setAttribute('aria-hidden','true');board.append(p)}
  const info=el('div','desktopGameInfo'),head=el('div','desktopGameHead'),text=el('div','desktopGameText');
  text.append(el('h2','',tutorial?tw('title'):variants[k].title));
  if(!tutorial)text.append(el('p','',sub(k)));
  else if(tutorialProgress.done)text.append(el('p','',tw('learned')));
  head.append(text);
  if(!tutorial){
   const tools=el('div','desktopGameTools'),star=favoriteButton(k);star.classList.add('desktopIconButton');
   const rules=btn('?',()=>openRules(k),'desktopIconButton');rules.title=t('rules');rules.setAttribute('aria-label',t('rules')+' '+variants[k].title);tools.append(star,rules);head.append(tools)
  }
  const actions=el('div','desktopGameActions');
  if(tutorial)actions.append(btn(tutorialProgress.started?tn('resume'):tw(tutorialProgress.done?'again':'start'),openTutorial,'primary'));
  else{
   if(saves)actions.append(btn(t('continue')+' · '+saves,()=>continueSaved(k),'primary'));
   actions.append(btn(t('new'),()=>setup(k),saves?'':'primary'));
   if(isCustom(k))actions.append(btn(ct('edit'),()=>openConstructor(k)));
  }
  info.append(head,actions);card.append(board,info);return card;
 }
 function renderCatalog(){
  if(!visible('galleryStage')||!visible('menu')||visible('puzzlePage'))return;
  const keys=galleryModes(),counts=keys.map(k=>k==='tutorial'?0:savedGames(k).length);
  const sig=JSON.stringify([lang,galleryPrefs.filter,keys.map(k=>[k,variants[k]?.title,counts[keys.indexOf(k)]]),galleryPrefs.favorites,tutorialProgress.started,tutorialProgress.done]);
  setText(title,label('games'));if(sig===signature)return;signature=sig;catalog.replaceChildren();
  for(let i=0;i<keys.length;i++)catalog.append(buildCard(keys[i],counts[i]));
  if(!keys.length){const empty=el('div','desktopEmpty');empty.append(el('p','',gt(galleryPrefs.filter==='my'?'emptyMy':galleryPrefs.filter==='favorites'?'empty':'emptyAll')),btn(galleryPrefs.filter==='my'?ct('create'):gt('all'),()=>galleryPrefs.filter==='my'?openConstructor():selectGalleryFilter('all'),'primary'));catalog.append(empty)}
 }
 function moveLog(container,id,eng,g){
  if(!container||!eng||!g)return;
  let panel=by(id);
  if(!panel){panel=el('section','desktopMoveLog');panel.id=id;const top=el('header','desktopLogHead');top.append(el('strong'),el('small'));const list=el('div','desktopLogList');list.tabIndex=0;panel.append(top,list);container.append(panel)}
  const list=panel.lastElementChild,top=panel.firstElementChild;
  setText(top.firstElementChild,t('gameLog'));setText(top.lastElementChild,g.log.length+' '+t('moves'));list.setAttribute('aria-label',t('gameLog'));
  const sig=JSON.stringify([lang,g.log.map(l=>[l.s,l.m,l.cap])]);if(panel.dataset.signature===sig)return;
  panel.dataset.signature=sig;list.replaceChildren();
  for(const [i,l] of g.log.entries()){const row=el('div','desktopLogRow');row.append(el('span','desktopLogNumber',String(i+1)+'.'),el('i','desktopLogPiece '+(l.s===1?'black':'white')),el('span','desktopLogNotation',l.m.map(eng.name).join('–')),el('small','desktopLogCapture',l.cap?'×'+l.cap:''));list.append(row)}
  list.scrollTop=list.scrollHeight;
 }
 function update(){
  frame=0;if(!active)return;renderRail();renderCatalog();
  if(visible('game'))moveLog(by('game'),'desktopGameLog',e,hist.at(-1));
  if(onlineVisible()&&onlineView==='game'&&onlineEngine&&onlineState)moveLog(by('onlineContent'),'desktopOnlineLog',onlineEngine,onlineState);
 }
 function schedule(){if(active&&!frame)frame=requestAnimationFrame(update)}
 const own='#desktopRail,#desktopGallery,#desktopGalleryHeading,#desktopGameLog,#desktopOnlineLog';
 new MutationObserver(records=>{if(records.some(r=>!(r.target instanceof Element?r.target:r.target.parentElement)?.closest(own)))schedule()}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','data-view','aria-current']});
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
 mq.addEventListener('change',applyMode);window.addEventListener('resize',schedule);
 applyMode();
})();
