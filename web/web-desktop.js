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
 const routes=['games','puzzles','library','online','profile','settings'];
 iconPaths.library=iconPaths.learn;
 const wording={en:['Play','Train','Library','My games','New game','Opponent','Continue playing','Saved games','No saved games','Play online','Join by code','Rules & variants','Learn to play','Puzzle training','Choose a game','Your games','Local players','Online games','Recent games'],ru:['Играть','Тренировка','Библиотека','Мои партии','Новая игра','Соперник','Продолжить игру','Сохранённые партии','Нет сохранённых партий','Играть онлайн','Войти по коду','Правила и разновидности','Научиться играть','Тренировка на задачах','Выберите игру','Ваши партии','Игроки','Онлайн-партии','Недавние партии'],es:['Jugar','Entrenar','Biblioteca','Mis partidas','Nueva partida','Rival','Continuar jugando','Partidas guardadas','No hay partidas guardadas','Jugar en línea','Unirse con código','Reglas y variantes','Aprender a jugar','Entrenar con problemas','Elegir juego','Tus partidas','Jugadores locales','Partidas en línea','Partidas recientes'],de:['Spielen','Training','Bibliothek','Meine Partien','Neue Partie','Gegner','Weiterspielen','Gespeicherte Partien','Keine gespeicherten Partien','Online spielen','Mit Code beitreten','Regeln & Varianten','Spielen lernen','Aufgaben','Spiel wählen','Deine Partien','Lokale Spieler','Online-Partien','Letzte Partien'],fr:['Jouer','Entraînement','Bibliothèque','Mes parties','Nouvelle partie','Adversaire','Reprendre','Parties sauvegardées','Aucune partie sauvegardée','Jouer en ligne','Rejoindre par code','Règles et variantes','Apprendre à jouer','Exercices','Choisir un jeu','Vos parties','Joueurs locaux','Parties en ligne','Parties récentes'],it:['Gioca','Allenamento','Biblioteca','Le mie partite','Nuova partita','Avversario','Continua','Partite salvate','Nessuna partita salvata','Gioca online','Entra con codice','Regole e varianti','Impara a giocare','Problemi','Scegli gioco','Le tue partite','Giocatori locali','Partite online','Partite recenti'],pt:['Jogar','Treinar','Biblioteca','Minhas partidas','Nova partida','Adversário','Continuar','Partidas salvas','Nenhuma partida salva','Jogar online','Entrar com código','Regras e variantes','Aprender a jogar','Problemas','Escolher jogo','Suas partidas','Jogadores locais','Partidas online','Partidas recentes'],pl:['Graj','Trening','Biblioteka','Moje partie','Nowa partia','Przeciwnik','Kontynuuj','Zapisane partie','Brak zapisanych partii','Graj online','Dołącz kodem','Zasady i warianty','Naucz się grać','Zadania','Wybierz grę','Twoje partie','Gracze lokalni','Partie online','Ostatnie partie'],uk:['Грати','Тренування','Бібліотека','Мої партії','Нова гра','Суперник','Продовжити гру','Збережені партії','Немає збережених партій','Грати онлайн','Увійти за кодом','Правила й різновиди','Навчитися грати','Тренування на задачах','Оберіть гру','Ваші партії','Локальні гравці','Онлайн-партії','Недавні партії'],nl:['Spelen','Trainen','Bibliotheek','Mijn partijen','Nieuwe partij','Tegenstander','Verder spelen','Opgeslagen partijen','Geen opgeslagen partijen','Online spelen','Deelnemen met code','Regels en varianten','Leren spelen','Puzzels','Kies een spel','Je partijen','Lokale spelers','Online partijen','Recente partijen']};
 const w=i=>(wording[lang]||wording.en)[i];
 const buttons={};for(const key of routes){
  const b=btn('',()=>navigate(key),'desktopNavButton');b.dataset.route=key;
  b.append(icon(key),el('span','desktopNavLabel'));
  buttons[key]=b;(key==='profile'||key==='streak'||key==='settings'?footer:nav).append(b);
 }
 footer.prepend(profile);rail.append(brand,nav,footer);brand.tabIndex=0;brand.setAttribute('role','button');brand.onclick=()=>navigate('games');brand.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();navigate('games')}};
 document.body.prepend(rail);
 const heading=el('header','desktopGalleryHeading');heading.id='desktopGalleryHeading';
 const title=el('h1');heading.append(title);
 const catalog=el('div','desktopGallery');catalog.id='desktopGallery';
 const gallery=by('galleryStage');gallery.prepend(heading);gallery.append(catalog);
 const playHome=el('div','desktopPlayHome');playHome.id='desktopPlayHome';gallery.append(playHome);
 const trainingHeader=el('header','desktopTrainingHeader');trainingHeader.id='desktopTrainingHeader';by('puzzleHubView').prepend(trainingHeader);
 const trainingLesson=el('section','desktopTrainingLesson');trainingLesson.id='desktopTrainingLesson';by('puzzleHubView').append(trainingLesson);
 let homeSection='games',homeSig='',trainSig='',returnTraining=false;
 const choice={family:'brandubh',size:7,kind:'ai',side:0,rated:true,difficulty:1,clock:0};
 const modalIds=['profileEditModal','pickerModal','constructorModal','streakModal','savedGamesModal','galleryManageModal','galleryGameModal','nameModal','historyModal','resultModal','ruleModal','actionModal','puzzleResultModal','gallerySortModal'];
 const pages=['statsPage','settingsModal','guidePage','constructorPage','tutorialPage','puzzlePage'];
 const selects=['language','themeSelect','statsVariant','statsSide','statsLevel','statsSize'];
 let frame=0,signature='',active=false;
 function label(key){
  switch(key){
   case 'games':return w(0);
   case 'online':return w(3);
   case 'puzzles':return w(1);
   case 'library':return w(2);
   case 'learn':return tw('title');
   case 'editor':return ct('create');
   case 'profile':return pt('profile');
   case 'streak':return by('streakCurrentLabel').textContent||({ru:'Серия',es:'Racha'}[lang]||previewText('Streak'));
   case 'settings':return t('settings');
  }
 }
 function section(){
  if(visible('guidePage'))return 'guide';
  if(visible('constructorPage'))return 'library';
  if(visible('tutorialPage'))return 'puzzles';
  if(visible('settingsModal'))return 'settings';
  if(visible('statsPage'))return 'profile';
  if(visible('puzzlePage'))return 'puzzles';
  if(onlineVisible())return 'online';
  return homeSection;
 }
 function safeHub(){
  if(modalIds.some(visible)||visible('guidePage')||visible('tutorialPage')||visible('constructorPage')||visible('game')||stage!=='gallery'||accountBusy||onlineBusy)return false;
  if(visible('puzzlePage')&&(puzzleArea!=='hub'||puzzleSession))return false;
  if(onlineVisible()&&['game','room'].includes(onlineView))return false;
  return true;
 }
 function clearSecondary(){
  if(visible('settingsModal')){by('settingsModal').hidden=true;settingsView='main';settingsReturnProfile=null}
  if(visible('statsPage'))closeProfile();
 }
 function goHome(){if(visible('puzzlePage'))closePuzzles();if(onlineVisible())closeOnline()}
 function navigate(key){
  if(!active||!safeHub())return;
  const current=section();if(current===key&&!(key==='online'&&onlineView!=='hub'))return;
  clearSecondary();
  if(key==='online'){if(!onlineVisible())openOnline();else if(onlineView!=='hub')onlineShow('hub')}
  else if(key==='puzzles'){if(onlineVisible())closeOnline();if(!visible('puzzlePage'))openPuzzles()}
  else{goHome();if(key==='profile')showStats();else if(key==='settings')openSettings();else if(key==='games'||key==='library'){homeSection=key;signature='';homeSig='';}}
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
  const current=section(),allowed=safeHub();root.dataset.webHome=homeSection;root.dataset.webMatch=visible('game')||onlineVisible()&&onlineView==='game'?'true':'false';
  const navLabel=by('bottomNav').getAttribute('aria-label')||'Main navigation';if(nav.getAttribute('aria-label')!==navLabel)nav.setAttribute('aria-label',navLabel);
  rail.inert=modalIds.some(visible);
  for(const key of routes){const b=buttons[key];setText(b.lastElementChild,label(key));if(key===current){if(b.getAttribute('aria-current')!=='page')b.setAttribute('aria-current','page')}else if(b.hasAttribute('aria-current'))b.removeAttribute('aria-current');b.disabled=!allowed}
  setText(userName,localProfile?.name||pt('profile'));setText(userRating,by('profileRatingNumber').textContent);root.dataset.webSection=current;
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
   actions.append(btn(t('new'),()=>{if(isCustom(k)){setup(k);return}choice.family=k;choice.size=FAMILY_DEFAULT[k];choice.kind='ai';homeSection='games';homeSig='';schedule()},saves?'':'primary'));
   if(isCustom(k))actions.append(btn(ct('edit'),()=>openConstructor(k)));
  }
  info.append(head,actions);card.append(board,info);return card;
 }
 function renderCatalog(){
  if(!visible('galleryStage')||!visible('menu')||visible('puzzlePage'))return;
  const keys=visibleGames(),counts=keys.map(k=>savedGames(k).length);
  const sig=JSON.stringify([lang,galleryPrefs.filter,keys.map(k=>[k,variants[k]?.title,counts[keys.indexOf(k)]]),galleryPrefs.favorites,tutorialProgress.started,tutorialProgress.done]);
  setText(title,w(11));if(sig===signature)return;signature=sig;catalog.replaceChildren();
  for(let i=0;i<keys.length;i++)catalog.append(buildCard(keys[i],counts[i]));
  if(!keys.length){const empty=el('div','desktopEmpty');empty.append(el('p','',gt(galleryPrefs.filter==='my'?'emptyMy':galleryPrefs.filter==='favorites'?'empty':'emptyAll')),btn(galleryPrefs.filter==='my'?ct('create'):gt('all'),()=>galleryPrefs.filter==='my'?openConstructor():selectGalleryFilter('all'),'primary'));catalog.append(empty)}
 }
 function nativeSelect(caption,id,options,value,onChange){
  const field=el('label','desktopField');field.htmlFor=id;field.append(el('span','',caption));
  const s=el('select');s.id=id;
  for(const [v,name] of options){const o=el('option','',name);o.value=String(v);s.append(o)}
  s.value=String(value);s.onchange=()=>{onChange(s.value);homeSig='';renderPlayHome();by(id)?.focus({preventScroll:true})};field.append(s);return field
 }
 function savedRow(d){
  const row=el('article','desktopSavedRow'),p=el('div','desktopSavedText'),n=d.boardSize??variants[d.mode]?.n;
  p.append(el('strong','',variants[d.mode]?.title||d.mode),el('small','',[n?n+'×'+n:'',d.opponent==='local'?t('vsLocal'):aiName(d.rating?.bot??BOT_RATINGS[d.level]),d.moves.length+' '+t('moves')].filter(Boolean).join(' · ')));
  const b=btn(t('continue'),()=>{if(!safeHub())return;clearSecondary();goHome();resume(d.mode,d.opponent,d.gameId)},'desktopTextAction');row.append(p,b);return row
 }
 function openOnlineView(view){
  if(!safeHub())return;clearSecondary();goHome();openOnline();
  if(view==='history')onlineLoadArchive(false);
  else if(view==='join'){onlineCode='';onlineShow('join')}
  else if(view)onlineShow(view);schedule()
 }
 function begin(advanced=false){
  if(!safeHub()||!FAMILY_MODES.includes(choice.family))return;
  const c={...choice};clearSecondary();goHome();
  if(c.kind==='online'){onlineFriendTarget=null;onlinePickFamily(c.family)}else setup(c.family);
  setupFamily=c.family;setupSize=c.size;opponent=c.kind;randomSide=c.side===0;human=c.side||2;clockChoice=c.clock;level=c.difficulty;ratedChoice=c.kind==='ai'&&c.rated;
  updateMenu();by('setupPreview').replaceChildren(preview(mode,setupEngine()));
  if(!advanced){if(c.kind==='online')onlineCreateFromSetup();else start()}
 }
 function renderPlayHome(){
  if(!visible('galleryStage')||!visible('menu')||visible('puzzlePage'))return;
  const saves=savedGames(),sig=JSON.stringify([lang,choice,saves.slice(0,3).map(d=>[d.gameId,d.updatedAt,d.moves.length]),tutorialProgress.started,tutorialProgress.done]);
  if(sig===homeSig)return;homeSig=sig;playHome.replaceChildren();
  const hero=el('header','desktopPlayTitle');hero.append(el('h1','',w(0)));playHome.append(hero);
  const layout=el('div','desktopPlayLayout'),composer=el('section','desktopComposer'),right=el('aside','desktopPlayAside');
  const left=el('div','desktopComposeBoard'),board=preview(choice.family,familyEngine(choice.family,choice.size,2));board.setAttribute('aria-hidden','true');
  left.append(board,el('h2','',variants[choice.family].title),el('p','',sub(choice.family)),btn(t('rules'),()=>openRules(choice.family),'desktopTextAction'));
  const controls=el('div','desktopComposeControls');controls.append(el('h2','',w(4)));
  const opponentBar=el('div','desktopOpponentBar');opponentBar.setAttribute('role','group');opponentBar.setAttribute('aria-label',w(5));
  for(const [v,name] of [['ai',setupWords().ai],['online',ow('nav')],['local',t('vsLocal')]]){
   const b=btn(name,()=>{choice.kind=v;homeSig='';renderPlayHome();playHome.querySelector('[data-kind="'+v+'"]')?.focus({preventScroll:true})});b.dataset.kind=v;b.setAttribute('aria-pressed',String(choice.kind===v));opponentBar.append(b)
  }
  controls.append(opponentBar);
  const fields=el('div','desktopComposeFields');
  fields.append(nativeSelect(t('variant'),'desktopFamily',FAMILY_MODES.map(k=>[k,variants[k].title]),choice.family,v=>{choice.family=v;choice.size=FAMILY_DEFAULT[v]}),
  nativeSelect(familyWord('size'),'desktopSize',familySizes(choice.family).map(n=>[n,n+'×'+n]),choice.size,v=>choice.size=Number(v)));
  if(choice.kind!=='local')fields.append(nativeSelect(t('side'),'desktopSide',[[0,offlineWord('random')],[2,t('defend')],[1,t('attack')]],choice.side,v=>choice.side=Number(v)));
  fields.append(nativeSelect(t('timeControl'),'desktopClock',clockOptions.map(n=>[n,n?n+' '+t('clockMinutes'):t('clockOff')]),choice.clock,v=>choice.clock=Number(v)));
  if(choice.kind==='ai'){
   const rated=el('label','desktopRatedRow'),check=el('input');check.type='checkbox';check.checked=choice.rated;check.id='desktopRated';check.onchange=()=>{choice.rated=check.checked;homeSig='';renderPlayHome();by('desktopRated')?.focus({preventScroll:true})};rated.append(el('span','',rat('rated')),check);fields.append(rated);
   if(!choice.rated)fields.append(nativeSelect(t('difficulty'),'desktopDifficulty',[0,1,2,3].map(n=>[n,difficulty(n)]),choice.difficulty,v=>choice.difficulty=Number(v)))
  }
  controls.append(fields);
  const actions=el('div','desktopComposeActions'),startButton=btn(choice.kind==='online'?ow('createRoom'):t('start'),()=>begin(false),'primary');startButton.id='desktopStart';actions.append(startButton);
  if(choice.kind==='local')actions.append(btn(w(16),()=>begin(true),'desktopTextAction'));
  if(choice.kind==='online')actions.append(btn(w(10),()=>openOnlineView('join'),'desktopTextAction'));
  controls.append(actions);composer.append(left,controls);
  const continuing=el('section','desktopAsidePanel');continuing.append(el('h2','',w(6)));
  if(saves.length)for(const d of saves.slice(0,3))continuing.append(savedRow(d));else continuing.append(el('p','desktopMuted',w(8)));
  continuing.append(btn(w(3),()=>navigate('online'),'desktopTextAction'));
  const train=el('section','desktopAsidePanel desktopTrainShortcut');train.append(el('h2','',w(1)),btn(pz('title'),()=>navigate('puzzles'),'desktopTextAction'),btn(w(12),()=>{if(!safeHub())return;clearSecondary();goHome();returnTraining=true;openTutorial();schedule()},'desktopTextAction'));
  right.append(continuing,train);layout.append(composer,right);playHome.append(layout)
 }
 function renderTraining(){
  const sig=JSON.stringify([lang,tutorialProgress.started,tutorialProgress.done]);if(trainSig===sig)return;trainSig=sig;
  trainingHeader.replaceChildren(el('h1','',w(1)));
  trainingLesson.replaceChildren();
  const body=el('div');body.append(el('h2','',w(12)),el('p','desktopMuted',tw('title')));
  trainingLesson.append(body,btn(tutorialProgress.started?tn('resume'):tw(tutorialProgress.done?'again':'start'),()=>{if(!safeHub())return;closePuzzles();returnTraining=true;openTutorial();schedule()},'primary'));
 }
 function renderGamesHub(){
  if(!onlineVisible()||onlineView!=='hub')return;
  const container=by('onlineContent');if(!container)return;
  let panel=by('desktopSavedHub');const saves=savedGames(),sig=JSON.stringify([lang,saves.map(d=>[d.gameId,d.updatedAt,d.moves.length])]);
  if(panel?.dataset.signature===sig)return;
  if(!panel){panel=el('section','desktopSavedHub');panel.id='desktopSavedHub';container.append(panel)}
  panel.dataset.signature=sig;panel.replaceChildren(el('h2','',w(7)));
  if(saves.length)for(const d of saves)panel.append(savedRow(d));else panel.append(el('p','desktopMuted',w(8)));
  if(saves.length)panel.append(btn(offlineWord('saved'),()=>{if(!safeHub())return;goHome();homeSection='library';schedule()},'desktopTextAction'));
 }
 function renderProfileTools(){
  let tools=by('desktopProfileTools');if(!tools){tools=el('div','desktopProfileTools');tools.id='desktopProfileTools';by('statsPage').querySelector('.profileIdentity').append(tools)}
  if(tools.dataset.lang===lang)return;tools.dataset.lang=lang;tools.replaceChildren(btn(label('streak'),()=>by('streakBtn').click(),'desktopTextAction'));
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
  frame=0;if(!active)return;if(returnTraining&&!visible('tutorialPage')&&safeHub()&&!visible('puzzlePage')){returnTraining=false;goHome();openPuzzles()}renderRail();renderCatalog();renderPlayHome();renderTraining();renderGamesHub();renderProfileTools();
  if(visible('game'))moveLog(by('game'),'desktopGameLog',e,hist.at(-1));
  if(onlineVisible()&&onlineView==='game'&&onlineEngine&&onlineState)moveLog(by('onlineContent'),'desktopOnlineLog',onlineEngine,onlineState);
 }
 function schedule(){if(active&&!frame)frame=requestAnimationFrame(update)}
 const own='#desktopRail,#desktopGallery,#desktopGalleryHeading,#desktopGameLog,#desktopOnlineLog,#desktopPlayHome,#desktopTrainingHeader,#desktopTrainingLesson,#desktopSavedHub,#desktopProfileTools';
 new MutationObserver(records=>{if(records.some(r=>!(r.target instanceof Element?r.target:r.target.parentElement)?.closest(own)))schedule()}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','data-view','aria-current']});
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
 mq.addEventListener('change',applyMode);window.addEventListener('resize',schedule);
 applyMode();
})();
