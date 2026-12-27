// The board is the start screen: choose a game by swiping, keep the last
// options, play with one tap. Catalogue and lessons are views of the same hub.
const homeWords={
 en:{opponent:'Opponent',side:'Side',clock:'Clock',noClock:'No clock',rated:'rated',options:'Game options',allGames:'All games',previous:'Previous game',next:'Next game',daily:'Puzzle of the day',dailyHint:'One position a day',newcomer:'First time here?',newcomerHint:'Learn on the board, step by step',lesson:'Lesson',allSaved:'All saved games',move:'move',learn:'Learn',course:'Course',rules:'Rules of each game',choose:'Choose',leave:'Leave, the game is saved',replay:'Moves',edit:'Edit this game',code:'Room code',join:'Join',puzzles:'Puzzles'},
 ru:{opponent:'Соперник',side:'Сторона',clock:'Время',noClock:'Без часов',rated:'рейтинг',options:'Настройки партии',allGames:'Все игры',previous:'Предыдущая игра',next:'Следующая игра',daily:'Задача дня',dailyHint:'Одна позиция каждый день',newcomer:'Впервые здесь?',newcomerHint:'Правила прямо на доске, шаг за шагом',lesson:'Урок',allSaved:'Все сохранённые партии',move:'ход',learn:'Обучение',course:'Курс',rules:'Правила каждой игры',choose:'Выбрать',leave:'Выйти, партия сохранится',replay:'Ходы',edit:'Изменить игру',code:'Код комнаты',join:'Войти',puzzles:'Задачи'},
 es:{opponent:'Rival',side:'Bando',clock:'Reloj',noClock:'Sin reloj',rated:'clasificatoria',options:'Opciones de la partida',allGames:'Todos los juegos',previous:'Juego anterior',next:'Juego siguiente',daily:'Problema del día',dailyHint:'Una posición cada día',newcomer:'¿Primera vez aquí?',newcomerHint:'Aprendé en el tablero, paso a paso',lesson:'Lección',allSaved:'Todas las partidas guardadas',move:'jugada',learn:'Aprender',course:'Curso',rules:'Reglas de cada juego',choose:'Elegir',leave:'Salir, la partida se guarda',replay:'Jugadas',edit:'Editar este juego',code:'Código de sala',join:'Entrar',puzzles:'Problemas'},
 de:{opponent:'Gegner',side:'Seite',clock:'Uhr',noClock:'Ohne Uhr',rated:'gewertet',options:'Partieoptionen',allGames:'Alle Spiele',previous:'Vorheriges Spiel',next:'Nächstes Spiel',daily:'Aufgabe des Tages',dailyHint:'Jeden Tag eine Stellung',newcomer:'Zum ersten Mal hier?',newcomerHint:'Lerne Schritt für Schritt am Brett',lesson:'Lektion',allSaved:'Alle gespeicherten Partien',move:'Zug',learn:'Lernen',course:'Kurs',rules:'Regeln aller Spiele',choose:'Auswählen',leave:'Verlassen, die Partie wird gespeichert',replay:'Züge',edit:'Spiel bearbeiten',code:'Raumcode',join:'Beitreten',puzzles:'Aufgaben'},
 fr:{opponent:'Adversaire',side:'Camp',clock:'Pendule',noClock:'Sans pendule',rated:'classée',options:'Options de la partie',allGames:'Tous les jeux',previous:'Jeu précédent',next:'Jeu suivant',daily:'Énigme du jour',dailyHint:'Une position par jour',newcomer:'Première visite ?',newcomerHint:'Apprenez sur le plateau, pas à pas',lesson:'Leçon',allSaved:'Toutes les parties sauvegardées',move:'coup',learn:'Apprendre',course:'Cours',rules:'Règles de chaque jeu',choose:'Choisir',leave:'Quitter, la partie est sauvegardée',replay:'Coups',edit:'Modifier ce jeu',code:'Code du salon',join:'Entrer',puzzles:'Énigmes'},
 sv:{opponent:'Motståndare',side:'Sida',clock:'Klocka',noClock:'Utan klocka',rated:'rankad',options:'Partiinställningar',allGames:'Alla spel',previous:'Föregående spel',next:'Nästa spel',daily:'Dagens problem',dailyHint:'En ställning varje dag',newcomer:'Första gången här?',newcomerHint:'Lär dig på brädet, steg för steg',lesson:'Lektion',allSaved:'Alla sparade partier',move:'drag',learn:'Lär dig',course:'Kurs',rules:'Regler för varje spel',choose:'Välj',leave:'Lämna, partiet sparas',replay:'Drag',edit:'Redigera spelet',code:'Rumskod',join:'Gå med',puzzles:'Problem'},
 nb:{opponent:'Motstander',side:'Side',clock:'Klokke',noClock:'Uten klokke',rated:'rangert',options:'Partiinnstillinger',allGames:'Alle spill',previous:'Forrige spill',next:'Neste spill',daily:'Dagens oppgave',dailyHint:'Én stilling hver dag',newcomer:'Første gang her?',newcomerHint:'Lær på brettet, steg for steg',lesson:'Leksjon',allSaved:'Alle lagrede partier',move:'trekk',learn:'Lær',course:'Kurs',rules:'Regler for hvert spill',choose:'Velg',leave:'Forlat, partiet lagres',replay:'Trekk',edit:'Rediger spillet',code:'Romkode',join:'Bli med',puzzles:'Oppgaver'},
 da:{opponent:'Modstander',side:'Side',clock:'Ur',noClock:'Uden ur',rated:'ratet',options:'Partiindstillinger',allGames:'Alle spil',previous:'Forrige spil',next:'Næste spil',daily:'Dagens opgave',dailyHint:'Én stilling hver dag',newcomer:'Første gang her?',newcomerHint:'Lær på brættet, trin for trin',lesson:'Lektion',allSaved:'Alle gemte partier',move:'træk',learn:'Lær',course:'Kursus',rules:'Regler for hvert spil',choose:'Vælg',leave:'Forlad, partiet gemmes',replay:'Træk',edit:'Rediger spillet',code:'Rumkode',join:'Deltag',puzzles:'Opgaver'},
 pl:{opponent:'Przeciwnik',side:'Strona',clock:'Zegar',noClock:'Bez zegara',rated:'rankingowa',options:'Ustawienia partii',allGames:'Wszystkie gry',previous:'Poprzednia gra',next:'Następna gra',daily:'Zadanie dnia',dailyHint:'Jedna pozycja dziennie',newcomer:'Pierwszy raz tutaj?',newcomerHint:'Ucz się na planszy, krok po kroku',lesson:'Lekcja',allSaved:'Wszystkie zapisane partie',move:'ruch',learn:'Nauka',course:'Kurs',rules:'Zasady każdej gry',choose:'Wybierz',leave:'Wyjdź, partia zostanie zapisana',replay:'Ruchy',edit:'Edytuj grę',code:'Kod pokoju',join:'Dołącz',puzzles:'Zadania'},
 uk:{opponent:'Суперник',side:'Сторона',clock:'Час',noClock:'Без годинника',rated:'рейтинг',options:'Налаштування партії',allGames:'Усі ігри',previous:'Попередня гра',next:'Наступна гра',daily:'Задача дня',dailyHint:'Одна позиція щодня',newcomer:'Уперше тут?',newcomerHint:'Правила просто на дошці, крок за кроком',lesson:'Урок',allSaved:'Усі збережені партії',move:'хід',learn:'Навчання',course:'Курс',rules:'Правила кожної гри',choose:'Вибрати',leave:'Вийти, партія збережеться',replay:'Ходи',edit:'Змінити гру',code:'Код кімнати',join:'Увійти',puzzles:'Задачі'}
};
const hw=k=>(homeWords[lang]||homeWords.en)[k];
const PLAY_KEY='tafl.play.v1';
let homeView='home',homeSignature='',learnSignature='',homeNowSignature='',homeScrollTimer=null,homeReady=false;

// Last used options. `rated` stays null until the player touches the switch:
// first games are casual with undo, later ones are rated.
const playPrefs=(()=>{
 let x={};try{x=JSON.parse(localStorage.getItem(PLAY_KEY)||'{}')||{}}catch{}
 return {mode:typeof x.mode==='string'?x.mode:null,opponent:x.opponent==='local'?'local':'ai',human:x.human===1?1:2,random:x.random===true,level:[0,1,2,3].includes(x.level)?x.level:0,clock:[5,10,20].includes(x.clock)?x.clock:0,rated:typeof x.rated==='boolean'?x.rated:null,sizes:x.sizes&&typeof x.sizes==='object'?x.sizes:{},players:x.players||null}
})();
function storePlayPrefs(){try{localStorage.setItem(PLAY_KEY,JSON.stringify(playPrefs))}catch{}}
const ratedByDefault=()=>readResults().some(r=>r.opponent==='ai');
function homeGames(){return modes.filter(currentGameMode)}
function homeMode(){
 const games=homeGames();if(games.includes(playPrefs.mode))return playPrefs.mode;
 let last=null;try{last=localStorage.getItem('tafl.gallery')}catch{}
 return games.includes(last)?last:games[0]
}
function homeSize(k){const n=playPrefs.sizes[k];return familySizes(k).includes(n)?n:FAMILY_DEFAULT[k]??null}
function homeEngine(k){return FAMILY_MODES.includes(k)?familyEngine(k,homeSize(k)):gameEngine(k)}
// A match or a resumed save leaves its own options behind; bring the chosen ones back.
function applyPlayPrefs(){
 mode=homeMode();setupFamily=mode;setupSize=homeSize(mode);opponent=playPrefs.opponent;human=playPrefs.human;randomSide=playPrefs.random;
 level=playPrefs.level;clockChoice=playPrefs.clock;ratedChoice=playPrefs.rated??ratedByDefault();players=validPlayers(playPrefs.players)
}
function rememberPlayPrefs(){
 if(!homeReady||onlineSetupOrigin||opponent==='online'||!$('game').hidden||!homeOptionsOpen())return;
 Object.assign(playPrefs,{mode,opponent,human,random:randomSide,level,clock:clockChoice,players:validPlayers(players)});
 if(ratedChoice!==(playPrefs.rated??ratedByDefault()))playPrefs.rated=ratedChoice;
 if(familySizes(mode).length)playPrefs.sizes[mode]=selectedFamilySize();
 storePlayPrefs();
}
// Wide desktop pages show the options beside the board instead of in a sheet.
const homeInline=()=>document.documentElement.dataset.webDesktop==='true'&&stage==='gallery'&&homeView==='home';
const homeSheet=()=>stage==='setup'&&!onlineSetupOrigin;
const homeOptionsOpen=()=>homeSheet()||homeInline();
function homeLayout(){
 const main=document.querySelector('main'),hub=stage==='gallery',sheet=homeSheet(),inline=homeInline();
 $('homeStage').hidden=homeView!=='home'||!(hub||sheet);$('homeStage').inert=sheet;
 $('galleryStage').hidden=!hub||homeView!=='all';$('learnStage').hidden=!hub||homeView!=='learn';
 $('setupStage').hidden=hub&&!inline;
 main.classList.toggle('setupOpen',stage==='setup'&&!sheet);main.classList.toggle('setupSheet',sheet);main.classList.toggle('home',homeView==='home'&&(hub||sheet));main.classList.toggle('setupInline',inline);
 $('brandHeader').hidden=(stage==='setup'&&!sheet)||homeView==='all'||!$('game').hidden;
}
function selectHomeGame(k,scroll=true){
 if(!homeGames().includes(k))return;
 playPrefs.mode=k;storePlayPrefs();applyPlayPrefs();updateMenu();if(scroll)scrollHome(false)
}
function goView(view){
 if(!$('game').hidden)return;
 if(!$('puzzlePage').hidden)closePuzzles();if(onlineVisible())closeOnline();
 homeView=view;showStage('gallery')
}
function openCatalog(){goView('all');$('catalogBack').focus({preventScroll:true})}
function openOptions(){
 if(homeInline()){$('setupStage').querySelector('button:not([hidden])')?.focus();return}
 applyPlayPrefs();$('onlineSetupError').hidden=true;showStage('setup');$('setupBack').focus({preventScroll:true})
}
function homePlay(){applyPlayPrefs();askNew()}

function homeBoards(){return [...$('homeBoards').children]}
function scrollHome(smooth=true){
 const box=$('homeBoards'),i=homeGames().indexOf(homeMode());if(i<0||!box.clientWidth)return;
 box.scrollTo({left:i*box.clientWidth,behavior:smooth&&document.documentElement.dataset.motion!=='off'?'smooth':'instant'})
}
function stepHome(by){const games=homeGames(),i=games.indexOf(homeMode())+by;if(i<0||i>=games.length)return;selectHomeGame(games[i],false);scrollHome()}
function settleHome(){
 const box=$('homeBoards');if(!box.clientWidth||$('homeStage').hidden)return;
 const k=homeGames()[Math.round(box.scrollLeft/box.clientWidth)];if(k&&k!==homeMode())selectHomeGame(k,false)
}
function renderHomeBoards(){
 const games=homeGames(),sig=JSON.stringify(games.map(k=>[k,homeSize(k),variants[k].title,customGames[k]?.config]));if(sig===homeSignature)return;homeSignature=sig;
 $('homeBoards').replaceChildren(...games.map(k=>{const slide=document.createElement('div');slide.className='homeBoard';slide.dataset.variant=k;slide.append(preview(k,homeEngine(k)));return slide}));
 $('homeDots').replaceChildren(...games.map(()=>document.createElement('i')));$('homeDots').hidden=games.length<2;
 requestAnimationFrame(()=>scrollHome(false))
}
function homeOption(id,label,value,shown=true){const b=$(id);b.hidden=!shown;b.firstElementChild.textContent=label;b.lastElementChild.textContent=value;b.setAttribute('aria-label',label+': '+value)}
function renderHome(){
 if(!homeReady)return;
 renderHomeBoards();
 const k=homeMode(),games=homeGames(),i=games.indexOf(k),local=playPrefs.opponent==='local',rated=ratingEligible(k,'ai')&&(playPrefs.rated??ratedByDefault());
 $('homeTitle').textContent=variants[k].title;const n=homeEngine(k).n;$('homeSub').textContent=n+'×'+n+' · '+t(variants[k].sub).replace(/ ?·? ?\d+×\d+/,'').trim();
 for(const [j,slide] of homeBoards().entries())slide.toggleAttribute('aria-current',j===i);
 for(const [j,dot] of [...$('homeDots').children].entries())dot.classList.toggle('on',j===i);
 $('homePrev').disabled=i<=0;$('homeNext').disabled=i>=games.length-1;
 for(const [id,label] of [['homePrev',hw('previous')],['homeNext',hw('next')],['homeAll',hw('allGames')],['homeRules',t('rules')+' '+variants[k].title],['homeEdit',hw('edit')]]){$(id).setAttribute('aria-label',label);$(id).title=label}
 $('homeName').setAttribute('aria-label',variants[k].title+' · '+hw('allGames'));$('homeBoards').setAttribute('aria-label',variants[k].title);$('homeEdit').hidden=!isCustom(k);
 homeOption('homeOptionOpponent',hw('opponent'),local?t('vsLocal'):rated?aiName(adaptiveOpponent(readResults(),k,n).strength)+' · '+hw('rated'):aiName(BOT_RATINGS[playPrefs.level])+' · '+difficulty(playPrefs.level).toLowerCase());
 homeOption('homeOptionSide',hw('side'),playPrefs.random?offlineWord('random'):t(playPrefs.human===1?'attack':'defend'),!local);
 homeOption('homeOptionClock',hw('clock'),playPrefs.clock?playPrefs.clock+' '+t('clockMinutes'):hw('noClock'));
 $('homePlay').textContent=tn('play');
 for(const [id,label] of [['undo',t('undo')],['redo',t('redo')],['matchLog',hw('replay')],['matchRules',t('rules')]])$(id).lastElementChild.textContent=label;
 $('navLearnLabel').textContent=hw('learn');$('catalogTitle').textContent=hw('allGames');$('catalogBack').setAttribute('aria-label',t('back'));$('matchBack').setAttribute('aria-label',hw('leave'));$('matchBack').title=hw('leave');
 renderHomeNow();if(homeView==='learn')renderLearn();
}
// One quiet suggestion, the most useful one first.
function homeSuggestion(){
 const saves=savedGames().filter(d=>currentGameMode(d.mode));if(saves.length)return {kind:'saved',save:saves[0],count:saves.length};
 if(tutorialProgress.visible&&!tutorialProgress.done&&readResults().length<3)return {kind:'learn'};
 const day=dailyPuzzleDay();if(dailyPuzzleFor(day)&&['new','active'].includes(dailyAttemptStatus(day)))return {kind:'daily',day};
 return null
}
function savedPosition(d){
 try{const eng=d.customConfig?Engine(d.customConfig,d.rulesVersion??2):gameEngine(d.mode,d.rulesVersion??1);let g=eng.start();for(const m of d.moves)g=eng.record(g,m);return preview(d.mode,eng,g.b)}catch{return preview(d.mode)}
}
function savedOpponent(d){return d.opponent==='local'?t('vsLocal'):aiName(d.rating?.bot??BOT_RATINGS[d.level])}
function renderHomeNow(){
 const s=homeSuggestion(),root=$('homeNow'),sig=JSON.stringify([lang,s?.kind,s?.save?.gameId,s?.save?.updatedAt,s?.count,s?.day,tutorialProgress.next]);
 if(sig===homeNowSignature)return;homeNowSignature=sig;root.replaceChildren();root.hidden=!s;if(!s)return;root.dataset.kind=s.kind;
 const main=document.createElement('button'),text=document.createElement('span'),title=document.createElement('strong'),info=document.createElement('small');main.type='button';main.className='homeNowMain';text.append(title,info);
 if(s.kind==='saved'){
  title.textContent=t('continue');info.textContent=variants[s.save.mode].title+' · '+savedOpponent(s.save)+' · '+hw('move')+' '+(s.save.moves.length+1);
  main.append(savedPosition(s.save));main.onclick=()=>resume(s.save.mode,s.save.opponent,s.save.gameId)
 }else if(s.kind==='learn'){
  const list=tutorialLessons(),at=Math.max(0,list.findIndex(l=>l.id===tutorialProgress.next));title.textContent=tutorialProgress.started?tn('resume'):hw('newcomer');info.textContent=tutorialProgress.started?hw('lesson')+' '+(at+1)+' / '+list.length:hw('newcomerHint');
  main.innerHTML='<span class="homeNowIcon">'+$('navLearn').querySelector('svg').outerHTML+'</span>';main.onclick=openTutorial
 }else{
  title.textContent=hw('daily');info.textContent=hw('dailyHint');main.innerHTML='<span class="homeNowIcon">'+$('puzzleOpen').querySelector('svg').outerHTML+'</span>';
  main.onclick=()=>{openPuzzles();if(!startDailyPuzzle())renderPuzzleHub()}
 }
 main.append(text);root.append(main);
 if(s.count>1){const all=document.createElement('button');all.type='button';all.className='homeNowAll';all.textContent=String(s.count);all.setAttribute('aria-label',hw('allSaved')+' · '+s.count);all.title=hw('allSaved');all.onclick=()=>openSavedGames();root.append(all)}
}
function renderLearn(){
 // Redrawn only when something changed: the desktop shell reacts to every DOM change.
 const sig=JSON.stringify([lang,tutorialProgress]);if(sig===learnSignature&&$('learnStage').children.length)return;learnSignature=sig;
 const root=$('learnStage'),list=tutorialLessons(),at=Math.max(0,list.findIndex(l=>l.id===tutorialProgress.next)),done=tutorialProgress.done&&!tutorialProgress.started,el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const course=el('section','learnCourse'),copy=el('div','learnCopy'),lesson=list[done?0:at],meter=el('span','learnMeter'),fill=el('i');fill.style.width=(done?100:tutorialProgress.started?at/list.length*100:0)+'%';meter.append(fill);
 copy.append(el('small','',hw('course')+' · '+(done?tw('learned'):hw('lesson')+' '+(at+1)+' / '+list.length)),el('h2','',done?hw('learn'):tutorialLocalizedCopy(lesson)[0]),meter);
 const go=el('button','primary',tutorialProgress.started?tw('resume'):tw(done?'again':'start'));go.type='button';go.id='learnStart';go.onclick=openTutorial;
 const board=preview(lesson.variant,lesson.engine,lesson.b);board.classList.add('learnBoard');board.setAttribute('aria-hidden','true');course.append(board,copy,go);
 const rules=el('section','learnRules');rules.append(el('h3','',hw('rules')));
 for(const k of FAMILY_MODES){const b=el('button','learnRule'),pic=preview(k),body=el('span');b.type='button';b.dataset.variant=k;pic.setAttribute('aria-hidden','true');body.append(el('strong','',variants[k].title),el('small','',sub(k)));b.append(pic,body);b.onclick=()=>openRules(k);rules.append(b)}
 const scroll=root.scrollTop;root.replaceChildren(course,rules);root.scrollTop=scroll
}

// The chosen board becomes the match board instead of being swapped for it.
function homeBoardRect(){
 if($('menu').hidden||$('homeStage').hidden)return null;
 const board=homeBoards()[homeGames().indexOf(homeMode())]?.querySelector('.preview');if(!board||homeMode()!==mode)return null;
 const r=board.getBoundingClientRect();return r.width?r:null
}
function liftBoard(from){
 const board=$('board');if(!from||document.documentElement.dataset.motion==='off'||typeof board.animate!=='function')return;
 const to=board.getBoundingClientRect();if(!to.width)return;
 board.style.transformOrigin='0 0';
 board.animate([{transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+from.width/to.width+')'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)'}).finished.catch(()=>{}).then(()=>{board.style.transformOrigin=''})
}
function leaveMatch(){
 if($('game').hidden||adsInterstitialPending||adsUndoPending)return;
 if(hist.at(-1)?.win){clearSave();menu();return}
 if(clockCheck()&&persist())menu()
}
// Stones a side has taken, so the score is readable without counting the board.
function renderTray(root,color,count){if(!root||root.dataset.count===color+count)return;root.dataset.count=color+count;root.replaceChildren(...Array.from({length:Math.max(0,count)},()=>{const s=document.createElement('i');s.className=color;return s}))}

function initHome(){
 const games=$('navGames').onclick;$('navGames').onclick=()=>{games?.();goView('home')};$('navLearn').onclick=()=>goView('learn');
 $('homeName').onclick=$('homeAll').onclick=openCatalog;$('catalogBack').onclick=()=>goView('home');
 $('homeRules').onclick=()=>openRules(homeMode());$('homeEdit').onclick=()=>openConstructor(homeMode());
 $('homePrev').onclick=()=>stepHome(-1);$('homeNext').onclick=()=>stepHome(1);
 for(const id of ['homeOptionOpponent','homeOptionSide','homeOptionClock'])$(id).onclick=openOptions;
 $('homePlay').onclick=homePlay;$('matchBack').onclick=leaveMatch;
 $('matchLog').onclick=openHistory;$('matchRules').onclick=()=>{if(pauseMatch())openRules(mode)};
 $('homeBoards').addEventListener('scroll',()=>{clearTimeout(homeScrollTimer);homeScrollTimer=setTimeout(settleHome,90)},{passive:true});
 $('homeStage').addEventListener('keydown',ev=>{if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();stepHome(ev.key==='ArrowRight'?1:-1)}});
 $('setupStage').addEventListener('click',ev=>{if(ev.target===$('setupStage')&&homeSheet())showStage('gallery')});
 window.addEventListener('resize',()=>scrollHome(false));
 applyPlayPrefs();homeReady=true
}
