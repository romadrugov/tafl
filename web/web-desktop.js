// Desktop-only product shell. All rules, moves, storage and account actions use the shared client.
(()=>{
 'use strict';
 const mq=matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)');
 const root=document.documentElement,main=document.querySelector('main'),by=id=>document.getElementById(id),visible=id=>!!by(id)&&!by(id).hidden;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const btn=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
 const iconPaths={
  games:'<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M3 15h18" /><path d="M9 3v18" /><path d="M15 3v18" />',
  online:'<circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />',
  puzzles:'<path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" />',
  learn:'<path d="M12 5v16" /><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />',
  editor:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" />',
  profile:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />',
  streak:'<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" />',
  settings:'<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" /><circle cx="12" cy="12" r="3" />'
 };
 function icon(name){const wrap=el('span','desktopIcon');wrap.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+iconPaths[name]+'</svg>';return wrap}

 iconPaths.collapse='<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /><path d="m16 15-3-3 3-3" />';
 iconPaths.friends='<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />';
 iconPaths.invitations='<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />';
 iconPaths.logout='<path d="m16 17 5-5-5-5" /><path d="M21 12H9" /><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />';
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
 iconPaths.sun='<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />';
 iconPaths.moon='<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />';
 const themeButton=btn('',()=>{toggleMenu(false);themePreference=root.dataset.theme==='dark'?'light':'dark';storeAppearance();schedule()},'desktopUtilityButton');themeButton.id='desktopThemeToggle';themeButton.append(icon('moon'));
 utility.append(themeButton,collapse);
 const profileZone=el('div','desktopProfileZone');
 const profile=btn('',()=>{toggleMenu(false);navigate('profile')},'desktopIdentity');profile.id='desktopProfileTrigger';profile.setAttribute('aria-haspopup','true');profile.setAttribute('aria-expanded','false');
 const avatar=el('span','desktopIdentityAvatar'),avatarImage=el('img');avatarImage.alt='';avatarImage.referrerPolicy='no-referrer';avatarImage.hidden=true;avatar.append(icon('profile'),avatarImage);
 const userName=el('strong','desktopUserName'),chevron=Object.assign(el('span','desktopProfileChevron'),{innerHTML:'<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>'});
 profile.append(avatar,userName,chevron);
 const menu=el('div','desktopAccountMenu');menu.id='desktopAccountMenu';menu.hidden=true;
 const menuRows={};
 for(const [key,glyph,action] of [['profile','profile',()=>navigate('profile')],['settings','settings',()=>navigate('settings')],['auth','logout',()=>{if(!safeHub())return;toggleMenu(false);clearSecondary();goHome();homeSection='games';openSettings(accountLinked()?'profile':'main');accountLinked()?accountAskLogout():accountAskLogin();schedule()}]]){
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
 // The chosen game lies large in front of the landscape; pointing at a card changes it.
 const hero=el('section','desktopHero');hero.id='desktopHero';hero.hidden=true;gallery.append(hero);let heroSig=null,heroGame=null,heroTimer=0;
 const catalog=el('div','desktopGallery');catalog.id='desktopGallery';gallery.append(catalog);
 const learn=el('section','desktopLearnHome');learn.id='desktopLearnHome';gallery.append(learn);
 const tutorialList=el('aside','desktopLessonList');tutorialList.id='desktopLessonList';by('tutorialPage').querySelector('.tutorialContent').prepend(tutorialList);
 const settingsPage=el('div','desktopSettingsPage');settingsPage.id='desktopSettingsPage';by('settingsMain').prepend(settingsPage);

 const modalIds=['statsFiltersModal','profileEditModal','pickerModal','constructorModal','streakModal','savedGamesModal','galleryManageModal','galleryGameModal','nameModal','historyModal','resultModal','ruleModal','actionModal','puzzleResultModal','puzzleWrongDialog','gallerySortModal'];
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
  if((!active&&routeReady)||!safeHub())return false;
  const current=section();if(current===key&&!visible('guidePage')&&!(key==='online'&&onlineView!=='hub'))return true;
  toggleMenu(false);clearSecondary();
  if(['online','friends','invitations','history','join','families'].includes(key)){
   if(visible('puzzlePage'))closePuzzles();if(!onlineVisible())openOnline();
   if(key==='history'&&pendingArchive){openOnlineArchiveAfterReload()}
   else if(key==='history'){if(onlineBusy){historyDeferred=true;onlineShow('history')}else onlineLoadArchive(false)}
   else{if(key==='join')onlineCode='';if(key==='families')onlineFriendTarget=null;onlineShow(key==='online'?'hub':key)}
  }else if(key==='puzzles'){
   if(onlineVisible())closeOnline();if(!visible('puzzlePage'))openPuzzles();
  }else{
   goHome();if(key==='profile')showStats();else if(key==='settings'||key==='account'){settingsTab='appearance';openSettings(key==='account'?'profile':'main')}
   else{homeSection=key==='learn'?'learn':'games';signature='';savedSig='';learnSig='';}
  }
  schedule();return true
 }
 // pagehide captures the actual view even if reload beats the next render frame.
 const reloadKey='tafl.web.reload.v1';
 function readReload(){
  try{
   const raw=sessionStorage.getItem(reloadKey);sessionStorage.removeItem(reloadKey);
   if(performance.getEntriesByType('navigation')[0]?.type!=='reload'||window.TAFL_WEB.hasCallback(new URL(location.href)))return null;
   const state=JSON.parse(raw);
   if(!state||!Object.hasOwn(paths,state.key)||Date.now()-state.time>300000)return null;
   if(location.pathname!==state.path&&!['/','/local','/index.html',paths[state.key]].includes(location.pathname))return null;
   return state
  }catch{return null}
 }
 const reload=readReload(),entry=reload?.key||reverse[location.pathname.replace(/\/$/,'')]||'games';
 let pendingRoom=reload?.room,pendingArchive=reload?.archive;
 window.addEventListener('pagehide',()=>{
  try{
   if(!routeReady||window.TAFL_WEB.hasCallback(new URL(location.href)))return;
   const key=section(),s={key,path:location.pathname,time:Date.now()};
   if(key==='profile'){
    s.tab=profileTab;s.recent=profileRecentMode;s.collection=!!document.querySelector('.clubCollection[open]');
    s.scroll=by('profileMainScroll').scrollTop
   }
   if(key==='settings'){
    s.settings=settingsView;
    if(visible('guidePage'))s.guide=by('guideScroll').querySelector('.premiumContent')?'premium':'about'
   }
   if(key==='games'&&visible('game')&&gameId&&readSave(mode,opponent,gameId))s.saved={mode,opponent,id:gameId};
   else if(key==='games'&&stage==='setup'&&['ai','local'].includes(opponent))s.setup=mode;
   if(key==='learn'&&visible('tutorialPage'))s.lesson=tutorialSession?.index;
   if(key==='friends'&&onlineView==='addFriend')s.search=true;
   if(key==='history'&&onlineView==='archiveGame')s.archive=onlineArchiveRoom?.id;
   if(key==='online'&&['game','room'].includes(onlineView))s.room=onlineRoom?.id;
   sessionStorage.setItem(reloadKey,JSON.stringify(s))
  }catch{}
 });
 function restoreDetails(key){
  const s=reload;if(!s||s.key!==key)return;
  if(key==='profile'){
   if(s.tab==='statistics'){setProfileTab(s.tab);if(['online','local'].includes(s.recent))setProfileRecentMode(s.recent)}
   if(s.collection)document.querySelector('.clubMore')?.click();
   by('profileMainScroll').scrollTop=s.scroll||0
  }else if(key==='settings'){
   if(['notifications','privacy'].includes(s.settings))openSettings(s.settings);
   if(s.guide)by(s.guide==='premium'?'settingsRemoveAds':'aboutBtn').click()
  }else if(key==='games'){
   if(s.saved?.id&&currentGameMode(s.saved.mode)&&readSave(s.saved.mode,s.saved.opponent,s.saved.id))resume(s.saved.mode,s.saved.opponent,s.saved.id);
   else if(s.setup&&currentGameMode(s.setup))setup(s.setup)
  }else if(key==='learn'&&Number.isInteger(s.lesson)){
   if(!visible('tutorialPage'))openTutorial();
   if(s.lesson>=0&&s.lesson<tutorialLessons().length&&s.lesson!==tutorialSession.index)navigateTutorial(s.lesson)
  }else if(key==='friends'&&s.search)onlineShow('addFriend')
 }
 function openOnlineArchiveAfterReload(){
  onlineShow('history');
  if(onlineBusy){historyDeferred=true;return}
  const id=pendingArchive;pendingArchive=null;onlineLoadDetail(id)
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
  if(!safeHub()||accountBusy)return;
  const key=initialRoute;if(key===null)return;initialRoute=null;
  replaceRoute=true;if(key!=='games')navigate(key);if(!active&&key==='learn'){homeSection='games';openTutorial()};routeReady=true;syncRoute();restoreDetails(key)
 }
 window.addEventListener('popstate',()=>{if(!active)return;document.querySelector('dialog.matchReviewSheet')?.close();const key=reverse[location.pathname]||'games';replaceRoute=true;if(safeHub())navigate(key);syncRoute();schedule()});
 // A drag should scroll, not activate the day underneath the release.
 const activityScroll=by('profileActivityScroll');
 let activityDrag=null,suppressActivityClick=false;
 function endActivityDrag(e){if(!activityDrag||e&&e.pointerId!==activityDrag.id)return;const drag=activityDrag;activityDrag=null;activityScroll.classList.remove('dragging');if(activityScroll.hasPointerCapture(drag.id))activityScroll.releasePointerCapture(drag.id)}
 activityScroll.addEventListener('pointerdown',e=>{
  suppressActivityClick=false;
  if(!active||e.pointerType!=='mouse'||e.button!==0||activityScroll.scrollWidth<=activityScroll.clientWidth)return;
  activityDrag={id:e.pointerId,x:e.clientX,left:activityScroll.scrollLeft,started:false};
 });
 window.addEventListener('pointermove',e=>{
  const drag=activityDrag;if(!drag||e.pointerId!==drag.id)return;
  if(!active||!(e.buttons&1)){endActivityDrag(e);return}
  const delta=e.clientX-drag.x;
  if(!drag.started&&Math.abs(delta)<5)return;
  if(!drag.started){drag.started=true;suppressActivityClick=true;activityScroll.classList.add('dragging');activityScroll.setPointerCapture(e.pointerId)}
  activityScroll.scrollLeft=drag.left-delta;e.preventDefault();
 },{passive:false});
 window.addEventListener('pointerup',endActivityDrag);window.addEventListener('pointercancel',endActivityDrag);window.addEventListener('blur',()=>endActivityDrag());
 activityScroll.addEventListener('lostpointercapture',endActivityDrag);
 activityScroll.addEventListener('click',e=>{if(suppressActivityClick&&e.detail!==0){suppressActivityClick=false;e.preventDefault();e.stopImmediatePropagation()}},true);
 function applyMode(){
  const before=active;active=mq.matches;if(!active){endActivityDrag();if(review?.cell?.isConnected&&review.cell.getClientRects().length)review.draw()}root.dataset.webDesktop=String(active);rail.hidden=!active;root.dataset.webCollapsed=String(collapsed);
  hideRailTip();for(const b of puzzleTipButtons){if(active)b.removeAttribute('title');else if(b.getAttribute('aria-label'))b.title=b.getAttribute('aria-label')}
  for(const id of selects){const s=by(id);if(!s)continue;s.hidden=!active;s.tabIndex=active?0:-1;if(active)s.removeAttribute('aria-hidden');else s.setAttribute('aria-hidden','true');by(id+'Picker').hidden=active;const label=document.querySelector('label[for="'+(active?id+'Picker':id)+'"]');if(label)label.htmlFor=active?id:id+'Picker'}
  for(const id of pages){const p=by(id);if(p&&p.getAttribute('role')==='dialog')p.setAttribute('aria-modal',active?'false':'true')}
  if(active){
   signature='';savedSig='';if(!before&&!routeReady)initialRoute=entry;
   // On initial desktop navigation the document is gated by the early head script.
   // Build the correct route, rail and content in this task, before the first visible frame.
   if(root.dataset.webBoot==='desktop'){update();delete root.dataset.webBoot}else schedule()
  }else{toggleMenu(false);delete root.dataset.webBoot;if(!routeReady){initialRoute=entry;restoreRoute()}}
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
 // Share one floating label between the collapsed rail and desktop puzzle actions.
 const tip=el('div','desktopRailTip');tip.hidden=true;tip.setAttribute('aria-hidden','true');document.body.append(tip);
 let tipOwner=null;
 const puzzleTipButtons=['puzzleBack','puzzleRestart','puzzleSolution','puzzleRetry','puzzleNext','puzzleFinish','puzzleResultReopen'].map(by).filter(Boolean);
 function hideRailTip(){tipOwner=null;tip.hidden=true}
 function showRailTip(b){
  const puzzle=puzzleTipButtons.includes(b),label=b.getAttribute('aria-label');
  if(!active||!label||!b.getClientRects().length||
    (puzzle?(!visible('puzzlePage')||by('puzzlePage').dataset.view!=='play'||modalIds.some(visible)):(!collapsed||rail.inert)))return hideRailTip();
  tipOwner=b;setText(tip,label);
  tip.dataset.position=puzzle?'below':'rail';
  tip.hidden=false;
  const r=b.getBoundingClientRect(),margin=6,gap=8;
  if(puzzle){
   const w=tip.offsetWidth,h=tip.offsetHeight,center=r.left+r.width/2;
   const left=Math.max(margin,Math.min(innerWidth-w-margin,center-w/2));
   const above=r.bottom+gap+h>innerHeight-margin&&r.top-gap-h>=margin;
   tip.dataset.position=above?'above':'below';
   tip.style.left=Math.round(left)+'px';
   tip.style.top=Math.round(Math.max(margin,Math.min(innerHeight-h-margin,above?r.top-gap-h:r.bottom+gap)))+'px';
   tip.style.setProperty('--tip-arrow-x',Math.round(Math.max(8,Math.min(w-8,center-left)))+'px');
  }else{
   tip.style.left=Math.round(rail.getBoundingClientRect().right+gap)+'px';
   tip.style.top=Math.round(Math.max(margin,Math.min(innerHeight-tip.offsetHeight-margin,r.top+(r.height-tip.offsetHeight)/2)))+'px';
  }
 }
 for(const b of [brand,...Object.values(buttons),...Object.values(utilityButtons),themeButton,collapse,...puzzleTipButtons]){
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showRailTip(b)});
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showRailTip(b)});
  for(const event of ['pointerleave','blur','click'])b.addEventListener(event,()=>{if(tipOwner===b)hideRailTip()})
 }
 rail.addEventListener('scroll',hideRailTip,true);
 window.addEventListener('scroll',()=>{if(puzzleTipButtons.includes(tipOwner))hideRailTip()},true);
 window.addEventListener('resize',hideRailTip);
 window.addEventListener('blur',hideRailTip);
 window.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&tipOwner){hideRailTip();ev.stopPropagation()}},true);
 function renderRail(){
  const current=section(),allowed=safeHub(),linked=accountLinked(),owner=linked?accountUser?.id:null;
  root.dataset.desktopSettingsView=settingsView;root.dataset.webHome=homeSection;root.dataset.webSection=current;root.dataset.webMatch=String(visible('game')||onlineVisible()&&onlineView==='game');
  rail.inert=modalIds.some(visible);if(!allowed)toggleMenu(false);
  const routeGroup=['history','join','families'].includes(current)?'online':current;
  brand.setAttribute('aria-disabled',String(!allowed));brand.tabIndex=allowed?0:-1;utility.setAttribute('aria-label',t('settings'));
  for(const key of routes){const b=buttons[key];setText(b.lastElementChild,label(key));b.title=collapsed?'':label(key);b.setAttribute('aria-label',label(key));if(key===routeGroup)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');b.disabled=!allowed}
  const dark=root.dataset.theme==='dark',themeTarget=t(dark?'themeLight':'themeDark');themeButton.title=t('theme')+' · '+themeTarget;themeButton.setAttribute('aria-label',themeButton.title);if(collapsed)themeButton.title='';themeButton.setAttribute('aria-pressed',String(dark));if(themeButton.dataset.mode!==root.dataset.theme){themeButton.dataset.mode=root.dataset.theme;themeButton.replaceChildren(icon(dark?'sun':'moon'))}
  collapse.title=w(collapsed?5:4);collapse.setAttribute('aria-label',collapse.title);if(collapsed)collapse.title='';collapse.setAttribute('aria-expanded',String(!collapsed));
  setText(userName,profileDisplayName());profile.title=pt('profile');profile.setAttribute('aria-label',pt('profile'));profile.disabled=!allowed;
  const src=by('profileGoogleAvatar');if(linked&&src&&!src.hidden&&src.getAttribute('src')){if(avatarImage.getAttribute('src')!==src.getAttribute('src'))avatarImage.src=src.getAttribute('src');avatarImage.hidden=false}else{avatarImage.hidden=true;avatarImage.removeAttribute('src')}
  if(tipOwner)showRailTip(tipOwner);
  if(owner!==badgeOwner){badgeOwner=owner;badgeState={id:owner,friends:0,invites:0};if(owner)refreshBadge()}
  if(linked&&onlineVisible())badgeState={id:owner,...counts({friends:onlineFriends,invites:onlineInvites})};
  for(const [key,b] of Object.entries(utilityButtons)){const n=linked?(key==='friends'?badgeState.friends:badgeState.invites):0,count=utilityBadges[key];b.title=collapsed?'':label(key);b.setAttribute('aria-label',label(key)+(n?' · '+n:''));b.disabled=!allowed;if(current===key)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');count.hidden=!n;setText(count,n>99?'99+':n)}
  for(const [key,b] of Object.entries(menuRows)){setText(b.querySelector('.desktopAccountLabel'),label(key));b.disabled=!allowed;}
 }
 function savedRow(d){
  const row=el('article','desktopSavedRow'),p=el('div','desktopSavedText'),n=d.boardSize??variants[d.mode]?.n;
  p.append(el('strong','',variants[d.mode]?.title||d.mode),el('small','',[n?n+'×'+n:'',d.opponent==='local'?t('vsLocal'):aiName(d.rating?.bot??BOT_RATINGS[d.level]),d.moves.length+' '+t('moves')].filter(Boolean).join(' · ')));
  row.append(p,btn(t('continue'),()=>{if(safeHub())resume(d.mode,d.opponent,d.gameId)},'desktopTextAction'));return row
 }
 function showHero(k,fly=false){
  if(!k||!variants[k]){hero.hidden=true;heroGame=null;return}
  const old=hero.querySelector('.preview'),from=fly&&old&&typeof motionSnapshot==='function'?motionSnapshot(old):null;heroGame=k;hero.hidden=false;
  const board=el('div','heroBoard'),text=el('div','heroText'),save=savedGames(k)[0],actions=el('div','heroActions');board.append(gamePreview(k));
  text.append(el('h2','',variants[k].title),el('p','',sub(k)));
  if(save)actions.append(btn(t('continue'),()=>resume(k,save.opponent,save.gameId),'primary'));
  actions.append(btn(t('new'),()=>setup(k),save?'':'primary'));text.append(actions);hero.replaceChildren(text,board);
  for(const card of catalog.children)card.classList.toggle('chosen',card.dataset.game===k);
  if(from)flyBoard(from,board.firstChild,700);
 }
 function buildCard(k){
  const card=el('article','desktopGameCard');card.dataset.game=k;
  card.addEventListener('pointerenter',()=>{clearTimeout(heroTimer);heroTimer=setTimeout(()=>{if(heroGame!==k&&!hero.hidden&&safeHub())showHero(k,true)},140)});card.addEventListener('pointerleave',()=>clearTimeout(heroTimer));
  const board=el('div','desktopGamePreview'),p=preview(k);p.setAttribute('aria-hidden','true');board.append(p);
  const head=el('div','desktopGameHead'),name=el('div','desktopGameText');name.append(el('h2','',variants[k].title),el('p','',sub(k)));
  const tools=el('div','desktopGameTools'),star=favoriteButton(k);star.classList.add('desktopIconButton');
  const rules=btn('?',()=>openRules(k),'desktopIconButton');rules.title=t('rules');rules.setAttribute('aria-label',t('rules')+' '+variants[k].title);tools.append(star,rules);head.append(name);
  const actions=el('div','desktopGameActions');actions.append(btn(t('new'),()=>setup(k),'primary'));
  if(isCustom(k)){const edit=btn('',()=>openConstructor(k),'desktopIconButton');edit.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19z"/><path d="M14.5 6l3.5 3.5"/></svg>';edit.title=ct('edit');edit.setAttribute('aria-label',ct('edit')+' '+variants[k].title);tools.prepend(edit)}
  // Beside the name the icons covered long titles; next to the button they never compete with it.
  actions.append(tools);
  card.append(board,head,actions);return card
 }
 function renderLocal(){
  if(!visible('galleryStage')||!visible('menu')||visible('puzzlePage')||homeSection!=='games')return;
  setText(title,w(0));const saves=savedGames().filter(d=>currentGameMode(d.mode)),sig=JSON.stringify([lang,saves.map(d=>[d.gameId,d.updatedAt,d.moves.length])]);
  saved.hidden=!saves.length;if(sig!==savedSig){savedSig=sig;saved.replaceChildren(el('h2','desktopSectionTitle',w(7)));const list=el('div','desktopSavedGrid');for(const d of saves)list.append(savedRow(d));saved.append(list)}
  const keys=visibleGames(),next=JSON.stringify([lang,galleryPrefs.filter,keys.map(k=>[k,variants[k]?.title]),galleryPrefs.favorites]);
  const heroNow=keys.length?JSON.stringify([next,sig]):'';if(heroNow!==heroSig){heroSig=heroNow;const last=galleryModes()[slideIndex];queueMicrotask(()=>showHero(keys.includes(heroGame)?heroGame:keys.includes(last)?last:keys[0]))}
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
   const avatar=onlineFriendAvatar(f);peerLink(info,f.player,avatar);row.append(avatar,info,play);list.append(row)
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
  const sig=JSON.stringify([lang,accountLinked(),!by('settingsAdPrivacy').hidden,!by('settingsRemoveAds').hidden,!by('settingsPrivacy').hidden]);
  if(sig!==settingsSig){
   const focusId=document.activeElement?.id;settingsSig=sig;settingsPage.replaceChildren();
   const group=(name)=>{const section=el('section','desktopSettingsGroup');section.append(el('h2','',name));const body=el('div','desktopSettingsRows');section.append(body);settingsPage.append(section);return body};
   const row=(title,control)=>{const r=el('div','desktopSettingsRow'),label=el('label','desktopSettingsLabel',title);label.htmlFor=control.id;r.append(label,control);return r};
   const select=(id,title)=>{const src=by(id),s=el('select','desktopSettingsSelect');s.id='desktopSetting_'+id;for(const option of src.options){const o=el('option','',option.textContent);o.value=option.value;s.append(o)}s.value=src.value;s.onchange=()=>{src.value=s.value;src.dispatchEvent(new Event('change',{bubbles:true}));schedule()};return row(title,s)};
   const toggle=(id,title)=>{const input=el('input','desktopSettingsSwitch');input.type='checkbox';input.id='desktopSetting_'+id;input.setAttribute('role','switch');input.checked=by(id).checked;input.onchange=()=>{by(id).checked=input.checked;by(id).dispatchEvent(new Event('change',{bubbles:true}));schedule()};return row(title,input)};
   const link=(id,title)=>{const b=btn('',()=>by(id).click(),'desktopSettingsLink');b.id='desktopSetting_'+id;if(id==='settingsRemoveAds')b.append(premiumCrown());b.append(el('span','',title),el('span','desktopSettingArrow','›'));return b};
   const appearance=group(w(15));appearance.append(select('language',t('language')));
   const game=group(by('settingsGameGroup').textContent||w(14));game.append(toggle('soundEnabled',t('sound')),toggle('animationEnabled',t('animations')));
   if(accountLinked()||!by('settingsAdPrivacy').hidden||!by('settingsRemoveAds').hidden){const acc=group(by('settingsAccountGroup').textContent);if(accountLinked())acc.append(link('settingsProfile',by('settingsProfileLabel').textContent));for(const id of ['settingsRemoveAds','settingsAdPrivacy'])if(!by(id).hidden)acc.append(link(id,by(id+'Label').textContent))}const about=group(({en:'Information',ru:'Информация',es:'Información',de:'Information',fr:'Informations',sv:'Information',nb:'Informasjon',da:'Information',pl:'Informacje',uk:'Інформація'})[lang]||'Information');about.append(link('aboutBtn',projectLabel()));if(!by('settingsPrivacy').hidden)about.append(link('settingsPrivacy',by('settingsPrivacyLabel').textContent));
   if(focusId?.startsWith('desktopSetting_'))by(focusId)?.focus({preventScroll:true})
  }
  for(const id of ['language','soundEnabled','animationEnabled']){
   const original=by(id),control=by('desktopSetting_'+id);if(!control)continue;
   if(control.type==='checkbox')control.checked=original.checked;else control.value=original.value
  }
  for(const id of ['settingsAdPrivacy','settingsRemoveAds']){const b=by('desktopSetting_'+id);if(b)b.disabled=by(id).disabled}
 }
 // Desktop profile is rendered by shared profile.js; web.css provides the desktop layout.
 // Result buttons, the review window and copying come from the shared match-review.js.
 const {label:logLabel,copy:copyMatch}=window.TAFL_MATCH_LOG;
 iconPaths.copyLog='<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />';
 let review=null;
 function moveLog(container,id,eng,g){
  if(!container||!eng||!g)return;
  const online=id==='desktopOnlineLog',ended=online?!!onlineRoom?.winner:!!g.win,n=g.log.length;
  const key=JSON.stringify([online?onlineRoom.id:gameId,ended,n,lang,g.log.map(l=>[l.s,l.m,l.cap])]);
  let panel=by(id);
  if(!panel){panel=el('section','desktopMoveLog');panel.id=id;container.append(panel)}
  window.TAFL_WEB_BANNER?.attachMatch(panel,ended);
  if(panel?.dataset.signature===key){
   if(review?.key===key&&review.cell!==by(online?'onlineBoard':'board')?.firstElementChild)review.draw();
   return
  }
  panel.dataset.signature=key;
  const top=el('header','desktopLogHead'),copy=btn('',()=>copyMatch(copy,online,()=>copy.replaceChildren(icon('copyLog'))),'desktopLogCopy iconAction');
  copy.title=logLabel();copy.setAttribute('aria-label',logLabel());copy.append(icon('copyLog'));
  top.append(el('strong','',t('gameLog')),el('small','',n+' '+t('moves')),copy);
  const list=el('div','desktopLogList');list.tabIndex=0;list.setAttribute('aria-label',t('gameLog'));
  panel.replaceChildren(top,list);
  const canReview=ended&&n>0;
  let ply=review?.key===key?review.ply:n;
  review=null;
  for(const [i,l] of g.log.entries()){
   const row=canReview?btn('',()=>seek(i+1),'desktopLogRow'):el('div','desktopLogRow');
   row.append(el('span','desktopLogNumber',String(i+1)+'.'),el('i','desktopLogPiece '+(l.s===1?'black':'white')),el('span','desktopLogNotation',l.m.map(eng.name).join('–')),el('small','desktopLogCapture',l.cap?'×'+l.cap:''));list.append(row)
  }
  list.scrollTop=list.scrollHeight;
  if(!canReview)return;
  const states=online?[eng.start()]:hist.slice(0,n+1);
  if(online)for(const l of g.log)states.push(eng.record(states.at(-1),l.m));
  const controls=el('div','desktopLogControls'),counter=el('span');counter.setAttribute('aria-live','polite');
  const control=(glyph,label,step)=>{const b=btn(glyph,()=>seek(step()),'iconAction');b.setAttribute('aria-label',label);return b};
  const first=control('«',ow('move')+' 0',()=>0),prev=control('‹',ow('prev'),()=>ply-1),next=control('›',ow('nextMove'),()=>ply+1),last=control('»',ow('finalPosition'),()=>n);
  controls.append(first,prev,counter,next,last);panel.append(controls);
  review={key,ply,draw:()=>seek(active?ply:n)};seek(ply);
  function seek(index){
   ply=Math.max(0,Math.min(n,index));review.ply=ply;
   const board=by(online?'onlineBoard':'board'),state=states[ply],reverse=online?onlineSide()===1:flip;
   review.cell=board.firstElementChild;
   for(const [j,cell] of Array.from(board.children).entries()){
    const i=reverse?eng.L-1-j:j,p=state.b[i];
    cell.classList.toggle('last',!!state.last?.includes(i));cell.classList.toggle('cap',!!state.cap?.includes(i));cell.classList.remove('sel');
    cell.innerHTML=squareIcon(eng,i,j)+(p?'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>':'')
   }
   for(const side of [1,2]){
    const count=state.b.filter(x=>eng.S[x]===side&&x!==3).length+'/'+(side===1?eng.startA:eng.startW);
    if(online)setText(container.querySelector((side===onlineSide()?'.onlineMatchLower':'.onlineMatchUpper')+' .count'),count);
    else for(const target of side===1?['bc','blackLocalCount']:['wc','whiteLocalCount'])setText(by(target),count)
   }
   list.querySelector('[aria-current]')?.removeAttribute('aria-current');
   const row=list.children[ply-1];
   if(row){row.setAttribute('aria-current','step');row.scrollIntoView({block:'nearest'})}else list.scrollTop=0;
   first.disabled=prev.disabled=!ply;next.disabled=last.disabled=ply===n;setText(counter,ply+' / '+n)
  }
 }

 function update(){
  frame=0;restoreRoute();
  if(historyDeferred&&onlineVisible()&&onlineView==='history'&&!onlineBusy){historyDeferred=false;if(pendingArchive)openOnlineArchiveAfterReload();else onlineLoadArchive(false)}
  if(pendingRoom&&!onlineBusy){const id=pendingRoom;pendingRoom=null;if(onlineVisible()&&onlineView==="hub"){const room=onlineRooms.find(r=>r.id===id);if(room)onlineOpenRoom(room)}}
  if(!active)return;
  renderRail();renderLocal();renderLearn();renderLessonList();renderOnlineHub();renderSettings();syncRoute();
  if(visible('game'))moveLog(by('game'),'desktopGameLog',e,hist.at(-1));
  if(onlineVisible()&&onlineView==='game'&&onlineEngine&&onlineState)moveLog(by('onlineContent'),'desktopOnlineLog',onlineEngine,onlineState)
 }
 function schedule(){if((active||!routeReady||historyDeferred||pendingRoom)&&!frame)frame=requestAnimationFrame(update)}
 const own='.desktopRailTip,#desktopRail,#desktopGallery,#desktopGalleryHeading,#desktopSavedSection,#desktopLearnHome,#desktopLessonList,#desktopOnlineLobby,#desktopOnlineFriends,#desktopSettingsPage,#desktopProfilePage,#desktopGameLog,#desktopOnlineLog,#desktopProfileTools,.webAdMatchColumn';
 new MutationObserver(records=>{if(records.some(r=>!(r.target instanceof Element?r.target:r.target.parentElement)?.closest(own)))schedule()}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','data-view','aria-current','src']});
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
 mq.addEventListener('change',applyMode);window.addEventListener('resize',schedule);
 applyMode()
})();
