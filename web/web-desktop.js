// Desktop-only product shell. All rules, moves, storage and account actions use the shared client.
(()=>{
 'use strict';
 const mq=matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)');
 const root=document.documentElement,main=document.querySelector('main'),by=id=>document.getElementById(id),visible=id=>!!by(id)&&!by(id).hidden;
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

 iconPaths.collapse='<path d="M5 4h14v16H5zM10 4v16m5-11-3 3 3 3"/>';
 iconPaths.friends='<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>';
 iconPaths.invitations='<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>';
 iconPaths.logout='<path d="M10 4H4v16h6m4-12 4 4-4 4m-6-4h12"/>';
 const copy={
 en:['Local game','Online game','Puzzles','Learn','Collapse sidebar','Expand sidebar','New game','Saved games','My games','Account settings','Pending items','Rules','Lessons','Review rules','Game settings','Appearance','Guest','Start learning','Continue lesson','Select a variant'],
 ru:['Локальная игра','Онлайн игра','Головоломки','Обучение','Свернуть меню','Развернуть меню','Новая игра','Сохранённые партии','Мои игры','Настройки профиля','Требуют внимания','Правила','Уроки','Правила игры','Настройки игры','Внешний вид','Гость','Начать обучение','Продолжить урок','Выберите разновидность'],
 es:['Juego local','Juego en línea','Problemas','Aprender','Contraer menú','Expandir menú','Nueva partida','Partidas guardadas','Mis juegos','Ajustes de perfil','Pendientes','Reglas','Lecciones','Ver reglas','Ajustes de juego','Apariencia','Invitado','Empezar a aprender','Continuar lección','Elegir variante'],
 de:['Lokales Spiel','Online-Spiel','Aufgaben','Lernen','Menü einklappen','Menü ausklappen','Neue Partie','Gespeicherte Partien','Meine Spiele','Profileinstellungen','Ausstehend','Regeln','Lektionen','Regeln ansehen','Spieleinstellungen','Darstellung','Gast','Lernen beginnen','Lektion fortsetzen','Variante wählen'],
 fr:['Partie locale','Partie en ligne','Énigmes','Apprendre','Réduire le menu','Développer le menu','Nouvelle partie','Parties sauvegardées','Mes jeux','Paramètres du profil','En attente','Règles','Leçons','Voir les règles','Paramètres du jeu','Apparence','Invité','Commencer','Reprendre la leçon','Choisir une variante'],
 it:['Partita locale','Partita online','Problemi','Impara','Comprimi menu','Espandi menu','Nuova partita','Partite salvate','I miei giochi','Impostazioni profilo','In sospeso','Regole','Lezioni','Vedi regole','Impostazioni di gioco','Aspetto','Ospite','Inizia a imparare','Continua lezione','Scegli variante'],
 pt:['Jogo local','Jogo online','Problemas','Aprender','Recolher menu','Expandir menu','Nova partida','Partidas salvas','Meus jogos','Configurações do perfil','Pendentes','Regras','Lições','Ver regras','Configurações de jogo','Aparência','Convidado','Começar a aprender','Continuar lição','Escolher variante'],
 pl:['Gra lokalna','Gra online','Zadania','Nauka','Zwiń menu','Rozwiń menu','Nowa partia','Zapisane partie','Moje gry','Ustawienia profilu','Oczekujące','Zasady','Lekcje','Zobacz zasady','Ustawienia gry','Wygląd','Gość','Rozpocznij naukę','Kontynuuj lekcję','Wybierz wariant'],
 uk:['Локальна гра','Онлайн гра','Головоломки','Навчання','Згорнути меню','Розгорнути меню','Нова гра','Збережені партії','Мої ігри','Налаштування профілю','Потребують уваги','Правила','Уроки','Правила гри','Налаштування гри','Зовнішній вигляд','Гість','Почати навчання','Продовжити урок','Оберіть різновид'],
 nl:['Lokaal spel','Online spel','Puzzels','Leren','Menu inklappen','Menu uitklappen','Nieuwe partij','Opgeslagen partijen','Mijn spellen','Profielinstellingen','Openstaand','Regels','Lessen','Bekijk regels','Spelinstellingen','Uiterlijk','Gast','Begin met leren','Les voortzetten','Kies een variant']
 };
 const w=i=>(copy[lang]||copy.en)[i],routes=['games','online','puzzles','learn'];
 const paths={games:'/local',online:'/online',puzzles:'/puzzles',learn:'/learn',profile:'/profile',settings:'/settings',account:'/account',friends:'/friends',invitations:'/invitations',history:'/online-history',join:'/join',families:'/online-new'};
 const reverse=Object.fromEntries(Object.entries(paths).map(([k,v])=>[v,k]));
 const rail=el('aside','desktopRail');rail.id='desktopRail';rail.hidden=true;
 const brand=el('a','desktopBrand'),mark=el('img');brand.id='desktopBrandLink';brand.href=paths.games;brand.setAttribute('aria-label','Tafl Club');mark.src='icon.svg';mark.alt='';brand.append(mark,el('strong','','Tafl Club'));brand.onclick=ev=>{if(ev.button!==0||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();navigate('games')};
 const collapse=btn('',()=>{toggleMenu(false);setCollapsed(!collapsed)},'desktopCollapse desktopUtilityButton');collapse.id='desktopCollapse';collapse.append(icon('collapse'));
 const nav=el('nav','desktopNav');nav.setAttribute('aria-label','Main navigation');
 const buttons={};for(const key of routes){const b=btn('',()=>navigate(key),'desktopNavButton');b.dataset.route=key;b.append(icon(key),el('span','desktopNavLabel'));buttons[key]=b;nav.append(b)}
 const footer=el('div','desktopRailFooter');footer.id='desktopAccountArea';
 const utility=el('nav','desktopUtility');utility.id='desktopUtility';const utilityButtons={},utilityBadges={};
 for(const key of ['friends','invitations']){const b=btn('',()=>{toggleMenu(false);navigate(key)},'desktopUtilityButton');b.dataset.route=key;const count=el('span','desktopUtilityBadge');count.hidden=true;b.append(icon(key),count);utilityButtons[key]=b;utilityBadges[key]=count;utility.append(b)}
 iconPaths.sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
 iconPaths.moon='<path d="M20.5 14.4A9 9 0 0 1 9.6 3.5 9 9 0 1 0 20.5 14.4z"/>';
 const themeButton=btn('',()=>{toggleMenu(false);themePreference=root.dataset.theme==='dark'?'light':'dark';storeAppearance();schedule()},'desktopUtilityButton');themeButton.id='desktopThemeToggle';themeButton.append(icon('moon'));
 utility.append(themeButton,collapse);
 const profileZone=el('div','desktopProfileZone');
 const profile=btn('',()=>{toggleMenu(false);navigate('profile')},'desktopIdentity');profile.id='desktopProfileTrigger';profile.setAttribute('aria-haspopup','true');profile.setAttribute('aria-expanded','false');
 const avatar=el('span','desktopIdentityAvatar'),avatarImage=el('img');avatarImage.alt='';avatarImage.referrerPolicy='no-referrer';avatarImage.hidden=true;avatar.append(icon('profile'),avatarImage);
 const userName=el('strong','desktopUserName'),chevron=el('span','desktopProfileChevron','›');
 profile.append(avatar,userName,chevron);
 const menu=el('div','desktopAccountMenu');menu.id='desktopAccountMenu';menu.hidden=true;
 const menuRows={};
 for(const [key,glyph,action] of [['profile','profile',()=>navigate('profile')],['settings','settings',()=>navigate('settings')],['auth','logout',()=>{if(!safeHub())return;toggleMenu(false);clearSecondary();goHome();homeSection='games';openSettings('profile');accountLinked()?accountAskLogout():accountAskLogin();schedule()}]]){
  const b=btn('',()=>{toggleMenu(false);action()},'desktopAccountItem');b.dataset.route=key;b.append(icon(glyph),el('span','desktopAccountLabel'));menuRows[key]=b;menu.append(b)
 }
 profileZone.append(profile,menu);footer.append(utility,profileZone);rail.append(brand,nav,footer);document.body.prepend(rail);
 let collapsed=false;try{collapsed=localStorage.getItem('tafl.web.rail.v3')==='1'}catch{}
 function setCollapsed(on){collapsed=!!on;root.dataset.webCollapsed=String(collapsed);try{localStorage.setItem('tafl.web.rail.v3',collapsed?'1':'0')}catch{}schedule();window.dispatchEvent(new Event('resize'))}
 function toggleMenu(on){menu.hidden=!on;profile.setAttribute('aria-expanded',String(on));rail.dataset.accountOpen=String(on)}
 profile.addEventListener('keydown',ev=>{if(ev.key==='ArrowDown'&&active&&safeHub()){ev.preventDefault();toggleMenu(true);menu.querySelector('button')?.focus()}});
 profileZone.addEventListener('pointerenter',()=>{if(active&&safeHub())toggleMenu(true)});
 profileZone.addEventListener('pointerleave',()=>{if(!menu.contains(document.activeElement))toggleMenu(false)});
 profileZone.addEventListener('focusout',ev=>{if(!profileZone.contains(ev.relatedTarget)&&!profileZone.matches(':hover'))toggleMenu(false)});
 document.addEventListener('pointerdown',ev=>{if(!profileZone.contains(ev.target))toggleMenu(false)});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!menu.hidden){ev.stopImmediatePropagation();toggleMenu(false);profile.focus()}},true);
 const gallery=by('galleryStage'),heading=el('header','desktopGalleryHeading');heading.id='desktopGalleryHeading';
 const title=el('h1');heading.append(title);gallery.prepend(heading);
 const saved=el('section','desktopSavedSection');saved.id='desktopSavedSection';gallery.insertBefore(saved,gallery.querySelector('.galleryToolbar')||gallery.firstChild?.nextSibling||null);
 const catalog=el('div','desktopGallery');catalog.id='desktopGallery';gallery.append(catalog);
 const learn=el('section','desktopLearnHome');learn.id='desktopLearnHome';gallery.append(learn);
 const tutorialList=el('aside','desktopLessonList');tutorialList.id='desktopLessonList';by('tutorialPage').querySelector('.tutorialContent').prepend(tutorialList);
 const settingsPage=el('div','desktopSettingsPage');settingsPage.id='desktopSettingsPage';by('settingsMain').prepend(settingsPage);
 const profilePage=el('div','desktopProfilePage');profilePage.id='desktopProfilePage';by('statsPage').append(profilePage);
 const modalIds=['profileEditModal','pickerModal','constructorModal','streakModal','savedGamesModal','galleryManageModal','galleryGameModal','nameModal','historyModal','resultModal','ruleModal','actionModal','puzzleResultModal','puzzleWrongDialog','gallerySortModal'];
 const pages=['statsPage','settingsModal','guidePage','constructorPage','tutorialPage','puzzlePage'];
 const selects=['language','themeSelect','statsVariant','statsSide','statsLevel','statsSize'];
 let active=false,frame=0,homeSection='games',signature='',savedSig='',learnSig='',lessonSig='',settingsSig='',settingsTab='appearance',initialRoute=null,routeReady=false,replaceRoute=false,historyDeferred=false;
 let badgeState={id:null,friends:0,invites:0},badgeBusy=false;
 const setText=(node,value)=>{if(node.textContent!==String(value))node.textContent=String(value)};
 function label(key){return ({games:w(0),online:w(1),puzzles:w(2),learn:w(3),profile:pt('profile'),settings:t('settings'),account:w(9),friends:ow('friends'),invitations:ow('invitations'),auth:aw(accountLinked()?'logout':'login')})[key]||key}
 function section(){
  if(visible('game'))return 'games';
  if(visible('constructorPage'))return 'games';
  if(visible('tutorialPage'))return 'learn';
  if(visible('guidePage'))return by('guidePage').classList.contains('guideFromSettings')?'settings':homeSection;
  if(visible('settingsModal'))return settingsView==='profile'?'account':'settings';
  if(visible('statsPage'))return 'profile';
  if(visible('puzzlePage'))return 'puzzles';
  if(onlineVisible())return ({friends:'friends',addFriend:'friends',invitations:'invitations',history:'history',archiveGame:'history',join:'join',preview:'join',families:'families'})[onlineView]||'online';
  return homeSection;
 }
 function safeHub(){
  if(modalIds.some(visible)||(visible('guidePage')&&!by('guidePage').classList.contains('guideFromSettings'))||visible('tutorialPage')||visible('constructorPage')||visible('game')||stage!=='gallery'||accountBusy||onlineBusy)return false;
  if(visible('puzzlePage')&&puzzleSession&&(puzzleSession.locked||!puzzleSession.procedural))return false;
  if(onlineVisible()&&['game','room'].includes(onlineView))return false;
  return true
 }
 function clearSecondary(){
  if(visible('guidePage')&&by('guidePage').classList.contains('guideFromSettings')){by('guideBack').click();if(visible('guidePage'))by('guideBack').click()}
  if(visible('settingsModal')){by('settingsModal').hidden=true;settingsView='main';settingsReturnProfile=null}
  if(visible('statsPage'))closeProfile()
 }
 function goHome(){if(visible('puzzlePage'))closePuzzles();if(onlineVisible())closeOnline()}
 function navigate(key){
  if(!active||!safeHub())return false;
  const current=section();if(current===key&&!visible('guidePage')&&!(key==='online'&&onlineView!=='hub'))return true;
  toggleMenu(false);clearSecondary();
  if(['online','friends','invitations','history','join','families'].includes(key)){
   if(visible('puzzlePage'))closePuzzles();if(!onlineVisible())openOnline();
   if(key==='history'){if(onlineBusy){historyDeferred=true;onlineShow('history')}else onlineLoadArchive(false)}
   else{if(key==='join')onlineCode='';if(key==='families')onlineFriendTarget=null;onlineShow(key==='online'?'hub':key)}
  }else if(key==='puzzles'){
   if(onlineVisible())closeOnline();if(!visible('puzzlePage')){openPuzzles();startProcedural()}
  }else{
   goHome();if(key==='profile')showStats();else if(key==='settings'||key==='account'){settingsTab='appearance';openSettings(key==='account'?'profile':'main')}
   else{homeSection=key==='learn'?'learn':'games';signature='';savedSig='';learnSig='';}
  }
  schedule();return true
 }
 function syncRoute(){
  if(!routeReady||accountBusy||!active)return;
  const dest=paths[section()]||paths.games,u=new URL(location.href);if(u.pathname===dest){replaceRoute=false;return}
  u.pathname=dest;
  // Preserve unrelated query parameters. OAuth always returns to the canonical root.
  if(window.TAFL_WEB.hasCallback(u))return;
  history[replaceRoute?'replaceState':'pushState']({taflDesktop:true},'',u.pathname+u.search+u.hash);replaceRoute=false
 }
 function restoreRoute(){
  if(!active||!safeHub()||accountBusy)return;
  const key=initialRoute;if(key===null)return;initialRoute=null;
  replaceRoute=true;if(key!=='games')navigate(key);routeReady=true;syncRoute()
 }
 window.addEventListener('popstate',()=>{if(!active)return;const key=reverse[location.pathname]||'games';replaceRoute=true;if(safeHub())navigate(key);syncRoute();schedule()});
 function applyMode(){
  const before=active;active=mq.matches;root.dataset.webDesktop=String(active);rail.hidden=!active;root.dataset.webCollapsed=String(collapsed);
  for(const id of selects){const s=by(id);if(!s)continue;s.hidden=!active;s.tabIndex=active?0:-1;if(active)s.removeAttribute('aria-hidden');else s.setAttribute('aria-hidden','true');by(id+'Picker').hidden=active;const label=document.querySelector('label[for="'+(active?id+'Picker':id)+'"]');if(label)label.htmlFor=active?id:id+'Picker'}
  for(const id of pages){const p=by(id);if(p&&p.getAttribute('role')==='dialog')p.setAttribute('aria-modal',active?'false':'true')}
  if(active){
   signature='';savedSig='';if(!before&&!routeReady)initialRoute=reverse[location.pathname]||'games';
   // On initial desktop navigation the document is gated by the early head script.
   // Build the correct route, rail and content in this task, before the first visible frame.
   if(root.dataset.webBoot==='desktop'){update();delete root.dataset.webBoot}else schedule()
  }else{toggleMenu(false);delete root.dataset.webBoot}
  requestAnimationFrame(()=>{try{syncBottomNav();if(visible('game'))syncLocalSeatWidth()}catch{}})
 }
 function counts(data){return {friends:(data.friends||[]).filter(f=>f.incoming&&f.status==='pending').length,invites:(data.invites||[]).filter(i=>i.incoming&&i.status==='pending').length}}
 async function refreshBadge(){
  if(!active||document.hidden||badgeBusy||accountBusy||onlineBusy||onlineVisible()||!accountLinked())return;
  const id=accountUser?.id;badgeBusy=true;
  try{const data=await onlineRpc('state');if(accountUser?.id===id&&accountLinked()&&!onlineVisible()){badgeState={id,...counts(data||{})};schedule()}}catch{}finally{badgeBusy=false}
 }
 setInterval(refreshBadge,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshBadge()});
 let badgeOwner=null;
 function renderRail(){
  const current=section(),allowed=safeHub(),linked=accountLinked(),owner=linked?accountUser?.id:null;
  root.dataset.desktopSettingsView=settingsView;root.dataset.webHome=homeSection;root.dataset.webSection=current;root.dataset.webMatch=String(visible('game')||onlineVisible()&&onlineView==='game');
  rail.inert=modalIds.some(visible);if(!allowed)toggleMenu(false);
  const routeGroup=['history','join','families'].includes(current)?'online':current;
  brand.setAttribute('aria-disabled',String(!allowed));brand.tabIndex=allowed?0:-1;utility.setAttribute('aria-label',t('settings'));
  for(const key of routes){const b=buttons[key];setText(b.lastElementChild,label(key));b.title=label(key);b.setAttribute('aria-label',label(key));if(key===routeGroup)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');b.disabled=!allowed}
  const dark=root.dataset.theme==='dark',themeTarget=t(dark?'themeLight':'themeDark');themeButton.title=t('theme')+' · '+themeTarget;themeButton.setAttribute('aria-label',themeButton.title);themeButton.setAttribute('aria-pressed',String(dark));if(themeButton.dataset.mode!==root.dataset.theme){themeButton.dataset.mode=root.dataset.theme;themeButton.replaceChildren(icon(dark?'sun':'moon'))}
  collapse.title=w(collapsed?5:4);collapse.setAttribute('aria-label',collapse.title);collapse.setAttribute('aria-expanded',String(!collapsed));
  setText(userName,linked?(localProfile?.name||pt('player')):w(16));profile.title=pt('profile');profile.setAttribute('aria-label',pt('profile'));profile.disabled=!allowed;
  const src=by('profileGoogleAvatar');if(linked&&src&&!src.hidden&&src.getAttribute('src')){if(avatarImage.getAttribute('src')!==src.getAttribute('src'))avatarImage.src=src.getAttribute('src');avatarImage.hidden=false}else{avatarImage.hidden=true;avatarImage.removeAttribute('src')}
  if(owner!==badgeOwner){badgeOwner=owner;badgeState={id:owner,friends:0,invites:0};if(owner)refreshBadge()}
  if(linked&&onlineVisible())badgeState={id:owner,...counts({friends:onlineFriends,invites:onlineInvites})};
  for(const [key,b] of Object.entries(utilityButtons)){const n=linked?(key==='friends'?badgeState.friends:badgeState.invites):0,count=utilityBadges[key];b.title=label(key);b.setAttribute('aria-label',label(key)+(n?' · '+n:''));b.disabled=!allowed;if(current===key)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');count.hidden=!n;setText(count,n>99?'99+':n)}
  for(const [key,b] of Object.entries(menuRows)){setText(b.querySelector('.desktopAccountLabel'),label(key));b.disabled=!allowed;}
 }
 function savedRow(d){
  const row=el('article','desktopSavedRow'),p=el('div','desktopSavedText'),n=d.boardSize??variants[d.mode]?.n;
  p.append(el('strong','',variants[d.mode]?.title||d.mode),el('small','',[n?n+'×'+n:'',d.opponent==='local'?t('vsLocal'):aiName(d.rating?.bot??BOT_RATINGS[d.level]),d.moves.length+' '+t('moves')].filter(Boolean).join(' · ')));
  row.append(p,btn(t('continue'),()=>{if(safeHub())resume(d.mode,d.opponent,d.gameId)},'desktopTextAction'));return row
 }
 function buildCard(k){
  const card=el('article','desktopGameCard');card.dataset.game=k;
  const board=el('div','desktopGamePreview'),p=preview(k);p.setAttribute('aria-hidden','true');board.append(p);
  const head=el('div','desktopGameHead'),name=el('div','desktopGameText');name.append(el('h2','',variants[k].title),el('p','',sub(k)));
  const tools=el('div','desktopGameTools'),star=favoriteButton(k);star.classList.add('desktopIconButton');
  const rules=btn('?',()=>openRules(k),'desktopIconButton');rules.title=t('rules');rules.setAttribute('aria-label',t('rules')+' '+variants[k].title);tools.append(star,rules);head.append(name,tools);
  const actions=el('div','desktopGameActions');actions.append(btn(t('new'),()=>setup(k),'primary'));
  if(isCustom(k))actions.append(btn(ct('edit'),()=>openConstructor(k),'desktopTextAction'));
  card.append(board,head,actions);return card
 }
 function renderLocal(){
  if(!visible('galleryStage')||!visible('menu')||visible('puzzlePage')||homeSection!=='games')return;
  setText(title,w(0));const saves=savedGames().filter(d=>currentGameMode(d.mode)),sig=JSON.stringify([lang,saves.map(d=>[d.gameId,d.updatedAt,d.moves.length])]);
  saved.hidden=!saves.length;if(sig!==savedSig){savedSig=sig;saved.replaceChildren(el('h2','desktopSectionTitle',w(7)));const list=el('div','desktopSavedGrid');for(const d of saves)list.append(savedRow(d));saved.append(list)}
  const keys=visibleGames(),next=JSON.stringify([lang,galleryPrefs.filter,keys.map(k=>[k,variants[k]?.title]),galleryPrefs.favorites]);
  if(next===signature)return;signature=next;catalog.replaceChildren();
  for(const k of keys)catalog.append(buildCard(k));
  if(!keys.length){const empty=el('div','desktopEmpty');empty.append(el('p','',gt(galleryPrefs.filter==='my'?'emptyMy':galleryPrefs.filter==='favorites'?'empty':'emptyAll')),btn(galleryPrefs.filter==='my'?ct('create'):gt('all'),()=>galleryPrefs.filter==='my'?openConstructor():selectGalleryFilter('all'),'primary'));catalog.append(empty)}
 }
 function renderLearn(){
  if(homeSection!=='learn'||!visible('galleryStage')||!visible('menu'))return;
  const sig=JSON.stringify([lang,tutorialProgress]);if(sig===learnSig)return;learnSig=sig;learn.replaceChildren();
  const course=el('section','desktopCourse'),copy=el('div');copy.append(el('h1','',w(3)),el('h2','',w(12)));
  const list=tutorialLessons(),index=Math.max(0,list.findIndex(l=>l.id===tutorialProgress.next));copy.append(el('p','desktopMuted',tutorialProgress.done?tw('learned'):String(index+1)+' / '+list.length));
  const action=btn(tutorialProgress.started?w(18):w(17),()=>{if(safeHub())openTutorial()},'primary');action.id='desktopLearnStart';course.append(copy,action);learn.append(course);
  const rules=el('section','desktopRulesGrid');rules.append(el('h2','desktopSectionTitle',w(11)));
  for(const k of FAMILY_MODES){const row=btn('',()=>openRules(k),'desktopRuleCard'),pic=preview(k),body=el('div');body.append(el('strong','',variants[k].title),el('small','',sub(k)));pic.setAttribute('aria-hidden','true');row.append(pic,body,el('span','','›'));rules.append(row)}learn.append(rules)
 }
 function renderLessonList(){
  if(!visible('tutorialPage')||tutorialHelpSession||!tutorialSession)return;
  const s=tutorialSession,list=tutorialLessons(),sig=JSON.stringify([lang,s.index,s.complete,s.locked,tutorialProgress.done]);if(sig===lessonSig)return;lessonSig=sig;tutorialList.replaceChildren(el('h3','',w(12)));
  // Do not infer completed individual lessons: the shared course stores a cursor, not a per-lesson ledger.
  for(const [i,l] of list.entries()){const b=btn(String(i+1)+'. '+tutorialLocalizedCopy(l)[0],()=>{if(!tutorialSession?.locked)navigateTutorial(i)},'desktopLessonItem');b.disabled=!!s.locked||(!tutorialProgress.done&&i>s.index);if(i===s.index)b.setAttribute('aria-current','step');tutorialList.append(b)}
 }
 function renderOnlineHub(){
  if(!onlineVisible()||onlineView!=='hub')return;
  const container=by('onlineContent');if(by('desktopOnlineLobby'))return;
  // The desktop shell is independent of the mobile lobby's flex/grid layout.
  // Shared renderOnline owns state and removes this shell on every state refresh.
  const shell=el('div','desktopOnlineLobby');shell.id='desktopOnlineLobby';
  const action=(label,fn,cls='desktopLobbyButton',glyph=null)=>{
   const b=btn('',()=>{if(!onlineBusy)fn()},cls);b.disabled=onlineBusy;
   if(glyph)b.append(icon(glyph));b.append(el('span','',label));return b
  };
  const create=()=>{onlineFriendTarget=null;onlineShow('families')};
  const join=()=>{onlineCode='';onlineShow('join')};
  const head=el('header','desktopLobbyHeader'),heading=el('div','desktopLobbyHeading'),actions=el('div','desktopLobbyActions');
  heading.append(el('h1','',w(1)));actions.append(action(ow('join'),join,'desktopLobbyButton'),action(ow('create'),create,'desktopLobbyButton desktopLobbyPrimary'));
  head.append(heading,actions);shell.append(head);
  const columns=el('div','desktopLobbyColumns'),games=el('section','desktopLobbyGames'),aside=el('aside','desktopLobbyAside');
  const pending=onlineInvites.filter(i=>i.incoming&&i.status==='pending').length+onlineFriends.filter(f=>f.incoming&&f.status==='pending').length;
  if(pending){
   const strip=action(ow('invitations')+' · '+pending,()=>onlineShow('invitations'),'desktopLobbyInbox','invitations');
   strip.append(el('span','desktopLobbyArrow','›'));shell.append(strip)
  }
  const gameHead=el('header','desktopLobbySectionHead'),gameTitle=el('div','desktopLobbySectionTitle');
  gameTitle.append(el('h2','',ow('activeGames')));
  const rooms=onlineRooms.filter(r=>!r.winner);
  if(rooms.length)gameTitle.append(el('span','desktopLobbyCount',String(rooms.length)));
  gameHead.append(gameTitle,action(ow('history'),()=>onlineLoadArchive(false),'desktopLobbyLink'));
  games.append(gameHead);
  const roomList=el('div','desktopLobbyRoomList');
  const isTurn=r=>r.status==='paired'&&1+(r.move_count??(r.moves||[]).length)%2===onlineRoomSide(r);
  const ordered=rooms.slice().sort((a,b)=>Number(isTurn(b))-Number(isTurn(a)));
  for(const r of ordered){
   const row=el('article','desktopLobbyRoom');row.dataset.room=r.id;
   const identity=el('div','desktopLobbyRoomIdentity'),meta=el('div','desktopLobbyRoomMeta'),side=onlineSideIcon(onlineRoomSide(r));
   const name=el('div','desktopLobbyRoomName');
   name.append(el('strong','',r.status==='paired'?onlineOpponent(r):variants[r.family]?.title||r.family),el('small','',onlineInfo(r)));
   identity.append(side,name);
   const status=el('span','desktopLobbyStatus'+(isTurn(r)?' yourTurn':''),onlineTurnLabel(r));
   meta.append(status,action(r.status==='paired'?ow('play'):ow('resume'),()=>onlineOpenRoom(r),'desktopLobbyButton'+(isTurn(r)?' desktopLobbyPrimary':'')));
   row.append(identity,meta);roomList.append(row)
  }
  if(!rooms.length){
   const empty=el('div','desktopLobbyEmpty');empty.append(icon('games'),el('strong','',onlineBusy?ow('loading'):onlineError?ow(onlineError):ow('noActiveGames')));
   if(onlineBusy)empty.setAttribute('role','status');
   roomList.append(empty)
  }
  games.append(roomList);
  const friends=el('section','desktopLobbyFriends');friends.id='desktopOnlineFriends';
  const friendsHead=el('header','desktopLobbySectionHead'),friendsTitle=el('div','desktopLobbySectionTitle');
  friendsTitle.append(el('h2','',ow('friends')));
  const accepted=onlineFriends.filter(f=>f.status==='accepted').sort((a,b)=>Number(b.player.online)-Number(a.player.online)||onlineFriendName(a).localeCompare(onlineFriendName(b)));
  if(accepted.length)friendsTitle.append(el('span','desktopLobbyCount',String(accepted.length)));
  friendsHead.append(friendsTitle,action(ow('addFriend'),()=>{onlineFriendCode='';onlineFriendResults=null;onlineShow('addFriend')},'desktopLobbyLink'));friends.append(friendsHead);
  const list=el('div','desktopLobbyFriendList');
  for(const f of accepted.slice(0,6)){
   const row=el('div','desktopLobbyFriend'),info=el('div','desktopLobbyFriendInfo'),presence=el('small','desktopLobbyPresence'+(f.player.online?' connected':''),ow(f.player.online?'onlineNow':'offlineNow'));
   info.append(el('strong','',onlineFriendName(f)),onlineFriendMeta(f,presence));
   const play=action(ow('playFriend'),()=>{onlineFriendTarget=f;onlineShow('families')},'desktopLobbyButton');
   row.append(onlineFriendAvatar(f),info,play);list.append(row)
  }
  if(!accepted.length)list.append(el('p','desktopLobbyFriendEmpty',onlineBusy?ow('loading'):onlineError?ow(onlineError):ow('noFriends')));
  friends.append(list);
  if(accepted.length>6)friends.append(action(ow('friends')+' · '+accepted.length,()=>onlineShow('friends'),'desktopLobbyLink desktopLobbyAllFriends'));
  aside.append(friends);
  // Keep secondary pages reachable without duplicate large mobile tiles.
  const links=el('div','desktopLobbyUtilities');
  links.append(action(ow('invitations')+(pending?' · '+pending:''),()=>onlineShow('invitations'),'desktopLobbyUtility','invitations'));
  links.append(action(ow('friends'),()=>onlineShow('friends'),'desktopLobbyUtility','friends'));
  aside.append(links);columns.append(games,aside);shell.append(columns);
  container.append(shell)
 }
 const projectLabel=()=>({en:'About the project',ru:'О проекте',es:'Sobre el proyecto',de:'Über das Projekt',fr:'À propos du projet',sv:'Om projektet',nb:'Om prosjektet',da:'Om projektet',pl:'O projekcie',uk:'Про проєкт'})[lang]||'About the project';
 function renderSettings(){
  if(!visible('settingsModal')||settingsView!=='main')return;
  const sig=JSON.stringify([lang,!by('settingsAdPrivacy').hidden,!by('settingsRemoveAds').hidden]);
  if(sig!==settingsSig){
   const focusId=document.activeElement?.id;settingsSig=sig;settingsPage.replaceChildren();
   const group=(name)=>{const section=el('section','desktopSettingsGroup');section.append(el('h2','',name));const body=el('div','desktopSettingsRows');section.append(body);settingsPage.append(section);return body};
   const row=(title,control)=>{const r=el('div','desktopSettingsRow'),label=el('label','desktopSettingsLabel',title);label.htmlFor=control.id;r.append(label,control);return r};
   const select=(id,title)=>{const src=by(id),s=el('select','desktopSettingsSelect');s.id='desktopSetting_'+id;for(const option of src.options){const o=el('option','',option.textContent);o.value=option.value;s.append(o)}s.value=src.value;s.onchange=()=>{src.value=s.value;src.dispatchEvent(new Event('change',{bubbles:true}));schedule()};return row(title,s)};
   const toggle=(id,title)=>{const input=el('input','desktopSettingsSwitch');input.type='checkbox';input.id='desktopSetting_'+id;input.setAttribute('role','switch');input.checked=by(id).checked;input.onchange=()=>{by(id).checked=input.checked;by(id).dispatchEvent(new Event('change',{bubbles:true}));schedule()};return row(title,input)};
   const link=(id,title)=>{const b=btn('',()=>by(id).click(),'desktopSettingsLink');b.id='desktopSetting_'+id;b.append(el('span','',title),el('span','desktopSettingArrow','›'));return b};
   const appearance=group(w(15));appearance.append(select('language',t('language')));
   const game=group(by('settingsGameGroup').textContent||w(14));game.append(toggle('soundEnabled',t('sound')),toggle('animationEnabled',t('animations')));
   if(!by('settingsAdPrivacy').hidden||!by('settingsRemoveAds').hidden){const ads=group(by('settingsAccountGroup').textContent);for(const id of ['settingsAdPrivacy','settingsRemoveAds'])if(!by(id).hidden)ads.append(link(id,by(id+'Label').textContent))}
   const about=group(({en:'Information',ru:'Информация',es:'Información',de:'Information',fr:'Informations',sv:'Information',nb:'Informasjon',da:'Information',pl:'Informacje',uk:'Інформація'})[lang]||'Information');about.append(link('aboutBtn',projectLabel()));
   if(focusId?.startsWith('desktopSetting_'))by(focusId)?.focus({preventScroll:true})
  }
  for(const id of ['language','soundEnabled','animationEnabled']){
   const original=by(id),control=by('desktopSetting_'+id);if(!control)continue;
   if(control.type==='checkbox')control.checked=original.checked;else control.value=original.value
  }
  for(const id of ['settingsAdPrivacy','settingsRemoveAds']){const b=by('desktopSetting_'+id);if(b)b.disabled=by(id).disabled}
 }
 // Desktop profile uses the exact same result and puzzle ledgers as the shared client.
 let desktopProfileTab='overview',desktopProfileRange='20',desktopProfileVariant='all',desktopProfileSize='all',desktopProfileOpponent='all',desktopProfileSide='all',desktopProfileLevel='all',desktopProfileLimit=12,desktopProfileSignature='',desktopProfileWasVisible=false;
 const profileCopy={
 en:['Games','Puzzles','Activity','Last 28 days','Date','Result','Opponent','Rating change','All results','Rated','Unrated','Online history','Game rating vs AI','Board','No activity yet','Reset filters','Rating','Today'],
 ru:['Партии','Головоломки','Активность','Последние 28 дней','Дата','Результат','Соперник','Изменение рейтинга','Все результаты','Рейтинг','Без рейтинга','История онлайн-игр','Рейтинг против ИИ','Доска','Пока нет активности','Сбросить фильтры','Рейтинг','Сегодня'],
 es:['Partidas','Problemas','Actividad','Últimos 28 días','Fecha','Resultado','Rival','Cambio de puntuación','Todos los resultados','Clasificada','Sin clasificar','Historial en línea','Puntuación contra IA','Tablero','Sin actividad todavía','Restablecer filtros','Puntuación','Hoy'],
 de:['Partien','Aufgaben','Aktivität','Letzte 28 Tage','Datum','Ergebnis','Gegner','Wertungsänderung','Alle Ergebnisse','Gewertet','Ungewertet','Online-Verlauf','Wertung gegen KI','Brett','Noch keine Aktivität','Filter zurücksetzen','Wertung','Heute'],
 fr:['Parties','Énigmes','Activité','28 derniers jours','Date','Résultat','Adversaire','Variation du classement','Tous les résultats','Classée','Non classée','Historique en ligne','Classement contre IA','Plateau','Aucune activité','Réinitialiser les filtres','Classement','Aujourd’hui'],
 sv:['Partier','Problem','Aktivitet','Senaste 28 dagarna','Datum','Resultat','Motståndare','Ratingändring','Alla resultat','Rankad','Orankad','Onlinehistorik','Rating mot AI','Bräde','Ingen aktivitet ännu','Återställ filter','Rating','Idag'],
 nb:['Partier','Oppgaver','Aktivitet','Siste 28 dager','Dato','Resultat','Motstander','Ratingendring','Alle resultater','Rangert','Urangert','Netthistorikk','Rating mot KI','Brett','Ingen aktivitet ennå','Tilbakestill filtre','Rating','I dag'],
 da:['Partier','Opgaver','Aktivitet','Seneste 28 dage','Dato','Resultat','Modstander','Ratingændring','Alle resultater','Rangeret','Urangeret','Onlinehistorik','Rating mod AI','Bræt','Ingen aktivitet endnu','Nulstil filtre','Rating','I dag'],
 pl:['Partie','Zadania','Aktywność','Ostatnie 28 dni','Data','Wynik','Przeciwnik','Zmiana rankingu','Wszystkie wyniki','Rankingowa','Nierankingowa','Historia online','Ranking przeciw AI','Plansza','Brak aktywności','Resetuj filtry','Ranking','Dzisiaj'],
 uk:['Партії','Головоломки','Активність','Останні 28 днів','Дата','Результат','Суперник','Зміна рейтингу','Усі результати','Рейтингова','Без рейтингу','Історія онлайн-ігор','Рейтинг проти ШІ','Дошка','Поки немає активності','Скинути фільтри','Рейтинг','Сьогодні']
 };
 const dp=i=>(profileCopy[lang]||profileCopy.en)[i],fmtProfile=n=>new Intl.NumberFormat(lang).format(n);
 const profileDate=at=>Number.isFinite(at)&&!isNaN(new Date(at))?new Date(at).toLocaleDateString(lang,{year:'numeric',month:'short',day:'numeric'}):'—';
 const resultTitle=r=>r.variantTitle||variants[r.mode]?.title||r.mode;
 const profileOutcome=r=>t(r.win===3?'draw':r.opponent==='local'?r.win===1?'blackWins':'whiteWins':r.win===r.human?'won':'lost');
 const profileTone=r=>r.win===3?'statDraw':r.opponent==='local'?'':r.win===r.human?'statWin':'statLoss';
 const puzzleOutcome=r=>r.outcome==='restarted'?eloWord('restarted'):phw(r.outcome==='solved'?'solvedResult':r.outcome==='assisted_free'?'assisted':r.outcome)||r.outcome;
 function profileChange(n){return el('span',n>0?'statWin':n<0?'statLoss':'statDraw',ratingDelta(n))}
 function profileRefresh(){desktopProfileSignature='';schedule()}
 function profileTabTo(key){desktopProfileTab=key;desktopProfileLimit=12;desktopProfileRange='20';profileRefresh()}
 function profileButton(label,action,cls='desktopProfileButton'){return btn(label,action,cls)}
 function profileCard(title){const card=el('section','desktopProfileCard'),head=el('header','desktopProfileCardHead');head.append(el('h2','',title));card.append(head);return {card,head}}
 function profileMetrics(data){const grid=el('div','desktopProfileMetrics');for(const [name,value] of data){const cell=el('div','desktopProfileMetric');cell.append(el('small','',name),el('strong','',typeof value==='number'?fmtProfile(value):value));grid.append(cell)}return grid}
 function profileSelect(label,id,value,options,change){const wrap=el('label','desktopProfileFilter');wrap.append(el('span','',label));const select=el('select');select.id=id;for(const [v,name] of options){const o=el('option','',name);o.value=v;select.append(o)}select.value=options.some(o=>o[0]===value)?value:'all';select.onchange=()=>{change(select.value);desktopProfileLimit=12;profileRefresh()};wrap.append(select);return wrap}
 function profileTable(headers,rows,empty){const wrap=el('div','desktopProfileTableWrap');if(!rows.length){wrap.append(el('p','desktopProfileEmpty',empty));return wrap}const table=el('table','desktopProfileTable'),head=el('thead'),hr=el('tr');for(const h of headers){const th=el('th','',h);th.scope='col';hr.append(th)}head.append(hr);table.append(head);const body=el('tbody');for(const row of rows){const tr=el('tr');for(const v of row){const td=el('td');if(v instanceof Node)td.append(v);else td.textContent=v;tr.append(td)}body.append(tr)}table.append(body);wrap.append(table);return wrap}
 function ratingChart(entries,value,isPuzzle){
  const {card,head}=profileCard(pp('progress')),ranges=el('div','desktopProfileRanges');
  for(const range of ['20','100','all']){const b=profileButton(range==='all'?pp('all'):range,()=>{desktopProfileRange=range;profileRefresh()});b.id='desktopProfileRange_'+range;b.setAttribute('aria-pressed',String(range===desktopProfileRange));ranges.append(b)}head.append(ranges);
  const data=ratingGraphData(entries,desktopProfileRange);
  if(!data){card.append(el('p','desktopProfileEmpty',isPuzzle?progressCopy('noPuzzles'):pp('none')));return card}
  const plot=el('div','desktopProfilePlot'),svg=profileSvg('svg',{viewBox:'0 0 660 210',role:'img','aria-label':pp('progress')+': '+data.points[0]+' → '+value});
  const x=i=>48+i/(data.points.length-1)*596,y=v=>12+(data.high-v)/(data.high-data.low)*166;
  for(let i=0;i<5;i++){const v=data.high-(data.high-data.low)*i/4,yy=y(v);svg.append(profileSvg('line',{x1:48,y1:yy,x2:644,y2:yy,class:'profileGraphGrid'}),profileSvg('text',{x:41,y:yy+4,'text-anchor':'end',class:'desktopProfileTick'},Math.round(v)))}
  const path=data.points.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' ');
  svg.append(profileSvg('path',{d:path+' L644 178 L48 178 Z',class:'profileGraphFill'}),profileSvg('path',{d:path,class:'profileGraphLine','vector-effect':'non-scaling-stroke'}));
  const guide=profileSvg('line',{x1:644,y1:12,x2:644,y2:178,class:'desktopProfileCrosshair'}),dot=profileSvg('circle',{cx:644,cy:y(data.points.at(-1)),r:4,class:'profileGraphDot'});svg.append(guide,dot);
  const axis=isPuzzle?progressCopy('puzzleChart'):pp('match');
  svg.append(profileSvg('text',{x:48,y:202,class:'desktopProfileTick'},axis+' '+data.start),profileSvg('text',{x:644,y:202,'text-anchor':'end',class:'desktopProfileTick'},axis+' '+data.end));
  const readout=el('div','desktopProfileChartReadout');readout.setAttribute('aria-live','polite');plot.tabIndex=0;plot.setAttribute('aria-label',pp('progress'));
  let index=data.points.length-1;
  const show=i=>{index=Math.max(0,Math.min(data.points.length-1,i));const px=x(index);guide.setAttribute('x1',px);guide.setAttribute('x2',px);dot.setAttribute('cx',px);dot.setAttribute('cy',y(data.points[index]));const e=index?entries[data.start+index-1]:null;readout.replaceChildren(el('strong','',fmtProfile(data.points[index])),el('small','',axis+' '+(data.start+index)+(e&&Number.isFinite(e.at)?' · '+profileDate(e.at):'')));if(e)readout.append(profileChange(e.delta))};
  svg.addEventListener('pointermove',ev=>{const point=svg.createSVGPoint();point.x=ev.clientX;point.y=ev.clientY;const matrix=svg.getScreenCTM();if(matrix){const p=point.matrixTransform(matrix.inverse());show(Math.round((p.x-48)/596*(data.points.length-1)))}});plot.addEventListener('keydown',ev=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();show(ev.key==='Home'?0:ev.key==='End'?data.points.length-1:index+(ev.key==='ArrowLeft'?-1:1))});show(index);plot.append(readout,svg);card.append(plot);return card
 }
 function renderProfileTools(){
  if(!visible('statsPage')){desktopProfileWasVisible=false;return}
  const rows=readResults(),rated=ratingSummary(rows),puzzles=puzzleHistory(proceduralStore.ledger),pstats=rankedStats(proceduralStore.ledger),streak=streakSummary(rows,new Date(),Object.values(proceduralStore.ledger),onlineStreakDays()),avatarSrc=by('profileGoogleAvatar').hidden?'':by('profileGoogleAvatar').getAttribute('src')||'';
  if(!desktopProfileWasVisible){desktopProfileWasVisible=true;desktopProfileTab='overview';desktopProfileLimit=12;desktopProfileSignature=''}
  const signature=JSON.stringify([lang,localProfile?.name,avatarSrc,accountLinked(),by('profilePublicId').textContent,rows,puzzles,proceduralRating(),Object.values(proceduralStore.progress).filter(v=>v==='solved').length,[...streak.days],streak.today,desktopProfileTab,desktopProfileRange,desktopProfileVariant,desktopProfileSize,desktopProfileOpponent,desktopProfileSide,desktopProfileLevel,desktopProfileLimit]);
  if(signature===desktopProfileSignature)return;desktopProfileSignature=signature;
  const scroll=profilePage.scrollTop,focus=document.activeElement?.id;profilePage.replaceChildren();
  const identity=el('header','desktopProfileIdentity'),avatar=el('span','desktopProfileAvatar');avatar.append(icon('profile'));
  if(avatarSrc){const img=el('img');img.alt='';img.referrerPolicy='no-referrer';img.src=avatarSrc;avatar.append(img)}
  const info=el('div','desktopProfileName');info.append(el('h1','',localProfile?.name||pt('player')));
  if(!by('profilePublicId').hidden){const label=by('profilePublicId').textContent,id=profileButton('',async()=>{const ok=await copyOnlinePublicId();id.title=ow(ok?'copied':'notCopied');status.textContent=id.title;status.hidden=false;clearTimeout(id.copyTimer);id.copyTimer=setTimeout(()=>{status.hidden=true;id.title=ow('copyId')},1600)},'desktopProfileId');const status=el('span','desktopProfileCopyStatus');status.setAttribute('role','status');status.hidden=true;id.id='desktopProfilePublicId';id.title=ow('copyId');id.setAttribute('aria-label',ow('copyId')+' · '+label);id.append(el('span','',label));const glyph=el('span','desktopIcon');glyph.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';id.append(glyph);const line=el('div','desktopProfileIdLine');line.append(id,status);info.append(line)}
  const edit=profileButton(pt('edit'),()=>openSettings('profile',true));edit.id='desktopProfileEdit';identity.append(avatar,info,edit);profilePage.append(identity);
  const tabs=el('div','desktopProfileNav');tabs.setAttribute('role','group');tabs.setAttribute('aria-label',pt('profile'));
  for(const [key,name] of [['overview',pt('overview')],['games',dp(0)],['puzzles',dp(1)]]){const b=profileButton(name,()=>profileTabTo(key),'desktopProfileTab');b.id='desktopProfileTab_'+key;b.dataset.tab=key;b.setAttribute('aria-pressed',String(key===desktopProfileTab));tabs.append(b)}profilePage.append(tabs);
  const content=el('div','desktopProfileContent');profilePage.append(content);
  const scoreCard=(title,value,entries,key,subtitle)=>{const b=profileButton('' ,()=>profileTabTo(key),'desktopProfileScore');b.dataset.score=key;const top=el('span','desktopProfileScoreTitle',title),line=el('span','desktopProfileScoreValue');line.append(el('strong','',fmtProfile(value)));if(entries.length)line.append(profileChange(entries.at(-1).delta));b.append(top,line,el('small','',subtitle),el('span','desktopProfileScoreArrow','›'));return b};
  const entryMap=new Map(rated.entries.map(e=>[e.id,e]));
  const historyRows=(data,limit)=>data.slice(0,limit).map(r=>{const name=el('div','desktopProfileGameTitle');name.append(el('strong','',resultTitle(r)),el('small','',String(r.boardSize??variants[r.mode]?.n??'—')+'×'+String(r.boardSize??variants[r.mode]?.n??'—')));const opp=r.opponent==='local'?t('vsLocal'):entryMap.has(r.id)?t('ai')+' '+entryMap.get(r.id).bot:difficulty(r.level);const result=el('span',profileTone(r),profileOutcome(r));return [name,opp,r.opponent==='ai'?t(r.human===1?'attack':'defend'):'—',result,entryMap.has(r.id)?profileChange(entryMap.get(r.id).delta):'—',profileDate(r.at)]});
  const historyHeaders=[t('variant'),dp(6),t('side'),dp(5),dp(7),dp(4)];
  const sorted=rows.filter(r=>currentGameMode(r.mode)).sort((a,b)=>(b.at||0)-(a.at||0));
  if(desktopProfileTab==='overview'){
   const scores=el('div','desktopProfileScores');scores.append(scoreCard(dp(12),rated.value,rated.entries,'games',fmtProfile(rated.count)+' · '+rat('ratedGames')),scoreCard(prw('rating'),proceduralRating(),puzzles,'puzzles',fmtProfile(pstats.solved)+' · '+progressCopy('rankedSolved')));content.append(scores);
   const {card,head}=profileCard(dp(2));head.append(el('small','desktopProfileMuted',dp(3)));
   const activity=el('div','desktopProfileActivity'),streakBox=profileMetrics([[streakText('current'),streak.current],[streakText('best'),streak.best]]),days=el('div','desktopProfileDays');
   for(let i=0;i<28;i++){const day=streak.today-27+i,d=new Date(day*86400000),done=streak.days.has(day),cell=el('span','desktopProfileDay'+(done?' played':'')+(day===streak.today?' today':''));const label=new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:'UTC'}).format(d)+(done?' · '+streakText('played'):'')+(day===streak.today?' · '+dp(17):'');cell.title=label;cell.setAttribute('aria-label',label);if(day===streak.today)cell.setAttribute('aria-current','date');cell.textContent=done?'✓':String(d.getUTCDate());days.append(cell)}
   activity.append(streakBox,days);card.append(activity);content.append(card);

  }else if(desktopProfileTab==='games'){
   const filters=el('div','desktopProfileFilters'),options=[['all',t('all')],...new Map([...FAMILY_MODES,...rows.filter(r=>currentGameMode(r.mode)).map(r=>r.mode)].map(k=>[k,variants[k]?.title||rows.find(r=>r.mode===k)?.variantTitle||k]))];
   filters.append(profileSelect(t('variant'),'dpVariant',desktopProfileVariant,options,v=>desktopProfileVariant=v),profileSelect(familyWord('size'),'dpSize',desktopProfileSize,[['all',t('all')],...[...new Set([5,7,9,11,13,...rows.map(r=>r.boardSize).filter(Number.isInteger)])].sort((a,b)=>a-b).map(n=>[String(n),n+'×'+n])],v=>desktopProfileSize=v),profileSelect(dp(6),'dpOpponent',desktopProfileOpponent,[['all',t('all')],['ai',t('vsBot')],['local',t('vsLocal')],['rated',dp(9)],['unrated',dp(10)]],v=>desktopProfileOpponent=v),profileSelect(t('side'),'dpSide',desktopProfileSide,[['all',t('all')],['1',t('attack')],['2',t('defend')]],v=>desktopProfileSide=v),profileSelect(t('difficulty'),'dpLevel',desktopProfileLevel,[['all',t('all')],...['easy','medium','hard','impossible'].map((k,i)=>[String(i),t(k)])],v=>desktopProfileLevel=v));
   const reset=profileButton(dp(15),()=>{desktopProfileVariant=desktopProfileSize=desktopProfileOpponent=desktopProfileSide=desktopProfileLevel='all';desktopProfileLimit=12;profileRefresh()},'desktopProfileLink');filters.append(reset);
   const filtered=sorted.filter(r=>(desktopProfileVariant==='all'||r.mode===desktopProfileVariant)&&(desktopProfileSize==='all'||String(r.boardSize??variants[r.mode]?.n)===desktopProfileSize)&&(desktopProfileOpponent==='all'||desktopProfileOpponent===r.opponent||desktopProfileOpponent==='rated'&&entryMap.has(r.id)||desktopProfileOpponent==='unrated'&&!entryMap.has(r.id))&&(desktopProfileSide==='all'||r.opponent==='ai'&&String(r.human)===desktopProfileSide)&&(desktopProfileLevel==='all'||r.opponent==='ai'&&String(r.level)===desktopProfileLevel));
   const ai=filtered.filter(r=>r.opponent==='ai'),local=filtered.filter(r=>r.opponent==='local'),wins=ai.filter(r=>r.win===r.human).length,loss=ai.filter(r=>r.win!==3&&r.win!==r.human).length,draw=ai.filter(r=>r.win===3).length;
   const selectedRating=desktopProfileVariant==='all'?rated:ratingSummary(rows,desktopProfileVariant);
   const top=el('div','desktopProfileDetailTop'),rating=profileCard(dp(12));rating.card.append(profileMetrics([[dp(16),selectedRating.value],[rat('peak'),selectedRating.peak],[rat('ratedGames'),selectedRating.count]]));top.append(rating.card,ratingChart(selectedRating.entries,selectedRating.value,false));content.append(top);
   const variantCard=profileCard(pp('variants')),variantList=el('div','desktopProfileVariants');for(const [k,name] of options.slice(1).filter(([k])=>FAMILY_MODES.includes(k))){const s=ratingSummary(rows,k),b=profileButton('' ,()=>{desktopProfileVariant=k;desktopProfileLimit=12;profileRefresh()},'desktopProfileVariant');b.dataset.variant=k;b.setAttribute('aria-pressed',String(desktopProfileVariant===k));b.append(el('strong','',name),el('span','',s.count?fmtProfile(s.value):'—'));variantList.append(b)}variantCard.card.append(variantList);content.append(variantCard.card);
   const hist=profileCard(dp(8));hist.head.append(profileButton(dp(11)+' ›',()=>navigate('history'),'desktopProfileLink'));hist.card.append(filters,profileMetrics([[pt('games'),filtered.length],[t('victories')+' · '+t('ai'),wins],[t('defeats')+' · '+t('ai'),loss],[t('draws')+' · '+t('ai'),draw],[pt('winRate'),ai.length?Math.round(wins/ai.length*100)+'%':'—'],[t('vsLocal'),local.length]]));
   if(local.length)hist.card.append(profileMetrics([[t('blackWins'),local.filter(r=>r.win===1).length],[t('whiteWins'),local.filter(r=>r.win===2).length],[t('draws'),local.filter(r=>r.win===3).length]]));
   hist.card.append(profileTable(historyHeaders,historyRows(filtered,desktopProfileLimit),t('noCompleted')));if(filtered.length>desktopProfileLimit)hist.card.append(profileButton(pp('more'),()=>{desktopProfileLimit+=12;profileRefresh()},'desktopProfileMore'));content.append(hist.card)
  }else{
   const top=el('div','desktopProfileDetailTop'),rating=profileCard(prw('rating'));rating.card.append(profileMetrics([[dp(16),proceduralRating()],[eloWord('peak'),pstats.peak],[progressCopy('rankedSolved'),pstats.solved],[progressCopy('attempts'),pstats.count],[phw('accuracy'),pstats.accuracy===null?'—':pstats.accuracy+'%'],[eloWord('streak'),pstats.best],[progressCopy('currentStreak'),pstats.streak],[progressCopy('allSolved'),Object.values(proceduralStore.progress).filter(v=>v==='solved').length]]));top.append(rating.card,ratingChart(puzzles,proceduralRating(),true));content.append(top);
   const visiblePuzzles=puzzles.filter(r=>currentGameMode(r.mode)),history=profileCard(progressCopy('puzzleHistory'));history.card.append(profileTable([t('variant'),eloWord('difficulty'),t('moves'),dp(5),dp(7),dp(16),dp(4)],visiblePuzzles.slice(-desktopProfileLimit).reverse().map(r=>[variants[r.mode]?.title||r.mode||'—',fmtProfile(r.difficulty),String(r.depth),el('span',r.outcome==='solved'?'statWin':r.outcome==='failed'?'statLoss':'statDraw',puzzleOutcome(r)),profileChange(r.delta),fmtProfile(r.after),profileDate(r.at)]),progressCopy('noPuzzles')));if(visiblePuzzles.length>desktopProfileLimit)history.card.append(profileButton(pp('more'),()=>{desktopProfileLimit+=12;profileRefresh()},'desktopProfileMore'));content.append(history.card)
  }
  profilePage.scrollTop=scroll;if(focus&&by(focus)&&profilePage.contains(by(focus)))by(focus).focus({preventScroll:true});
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
  frame=0;if(!active)return;restoreRoute();
  if(historyDeferred&&onlineVisible()&&onlineView==='history'&&!onlineBusy){historyDeferred=false;onlineLoadArchive(false)}
  renderRail();renderLocal();renderLearn();renderLessonList();renderOnlineHub();renderSettings();renderProfileTools();syncRoute();
  if(visible('game'))moveLog(by('game'),'desktopGameLog',e,hist.at(-1));
  if(onlineVisible()&&onlineView==='game'&&onlineEngine&&onlineState)moveLog(by('onlineContent'),'desktopOnlineLog',onlineEngine,onlineState)
 }
 function schedule(){if(active&&!frame)frame=requestAnimationFrame(update)}
 const own='#desktopRail,#desktopGallery,#desktopGalleryHeading,#desktopSavedSection,#desktopLearnHome,#desktopLessonList,#desktopOnlineLobby,#desktopOnlineFriends,#desktopSettingsPage,#desktopProfilePage,#desktopGameLog,#desktopOnlineLog,#desktopProfileTools';
 new MutationObserver(records=>{if(records.some(r=>!(r.target instanceof Element?r.target:r.target.parentElement)?.closest(own)))schedule()}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','data-view','aria-current','src']});
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
 mq.addEventListener('change',applyMode);window.addEventListener('resize',schedule);
 applyMode()
})();
