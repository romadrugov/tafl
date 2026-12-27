// Offline practice collection. No normal-game results or rating mutations.
const PUZZLE_KEY='tafl.puzzles.v1';
const puzzleWords={
 en:{title:'Puzzles',solved:'Solved',all:'All games',practice:'Practice tactics',escape:'Escape with the king',king:'Capture the king',capture:'Capture a piece',double:'Capture at least two pieces',force:'Win in two turns',one:'Find the move',two:'Find a forced win in two of your turns',turn:'Your turn',hint:'Hint',solution:'Show solution',retry:'Try again',next:'Next puzzle',correct:'Solved!',wrong:'Not the solution. Try another move.',invalid:'That move is not allowed.',choose:'Choose a piece',assisted:'Solved with help',shown:'Solution shown',finish:'Finish move',none:'No puzzles here yet',back:'Back',again:'Replay',progress:'Solved without help',allDone:'Collection completed',list:'All puzzles',filter:'Game variant',reply:'Opponent replies…',saveError:'Progress could not be saved.'},
 ru:{title:'Головоломки',solved:'Решено',all:'Все игры',practice:'Тренировка тактики',escape:'Выведи короля',king:'Захвати короля',capture:'Захвати фигуру',double:'Захвати минимум две фигуры',force:'Победа за два хода',one:'Найди нужный ход',two:'Гарантируй победу за два своих хода',turn:'Твой ход',hint:'Подсказка',solution:'Показать решение',retry:'Попробовать снова',next:'Следующая задача',correct:'Решено!',wrong:'Это не решение. Попробуй другой ход.',invalid:'Так ходить нельзя.',choose:'Выбери фигуру',assisted:'Решено с помощью',shown:'Решение показано',finish:'Завершить ход',none:'Здесь пока нет задач',back:'Назад',again:'Повторить',progress:'Решено без помощи',allDone:'Коллекция пройдена',list:'Все задачи',filter:'Разновидность',reply:'Ход соперника…',saveError:'Не удалось сохранить прогресс.'},
 es:{title:'Problemas',solved:'Resueltos',all:'Todos los juegos',practice:'Practicá táctica',escape:'Escapá con el rey',king:'Capturá al rey',capture:'Capturá una ficha',double:'Capturá al menos dos fichas',force:'Ganá en dos turnos',one:'Encontrá la jugada',two:'Encontrá una victoria forzada en dos turnos propios',turn:'Tu turno',hint:'Pista',solution:'Ver solución',retry:'Intentar otra vez',next:'Siguiente problema',correct:'¡Resuelto!',wrong:'No es la solución. Probá otra jugada.',invalid:'Esa jugada no está permitida.',choose:'Elegí una ficha',assisted:'Resuelto con ayuda',shown:'Solución mostrada',finish:'Terminar jugada',none:'Todavía no hay problemas acá',back:'Volver',again:'Repetir',progress:'Resueltos sin ayuda',allDone:'Colección completada',list:'Todos los problemas',filter:'Variante',reply:'Jugada del rival…',saveError:'No se pudo guardar el progreso.'}
};
const pz=k=>(puzzleWords[lang]||puzzleWords.en)[k];
function puzzleProgress(){try{const raw=JSON.parse(localStorage.getItem(PUZZLE_KEY)||'{}');return Object.fromEntries(Object.entries(raw||{}).filter(([id,v])=>PUZZLE_DATA.some(p=>p.id===id)&&v&&['solved','assisted'].includes(v.status)))}catch{return {}}}
const journeyWords={
 en:{games:'Games',journey:'The path to mastery',eyebrow:'TACTICAL TRAINING',level:'Level',levels:'Levels',continue:'Continue training',begin:'Start training',review:'Review levels',open:'Open level',locked:'Complete the previous level',current:'In progress',complete:'Level completed!',reward:'New level unlocked',finished:'Journey completed!',all:'All five levels mastered',nextLevel:'Continue to next level',path:'Back to path',mastered:'Mastered',tasks:'puzzles',stages:['First captures','Royal escape','Hunt the king','Double strike','Winning combinations'],desc:['Learn to surround enemy pieces.','Find the king’s route to safety.','Close the trap around the king.','Capture multiple pieces in one turn.','Calculate a forced win through every reply.']},
 ru:{games:'Игры',journey:'Путь к мастерству',eyebrow:'ТАКТИЧЕСКАЯ ТРЕНИРОВКА',level:'Уровень',levels:'Уровни',continue:'Продолжить тренировку',begin:'Начать тренировку',review:'Повторить уровни',open:'Открыть уровень',locked:'Пройди предыдущий уровень',current:'В процессе',complete:'Уровень пройден!',reward:'Открыт новый уровень',finished:'Путь пройден!',all:'Все пять уровней освоены',nextLevel:'На следующий уровень',path:'К карте уровней',mastered:'Освоено',tasks:'задач',stages:['Первые захваты','Побег короля','Охота на короля','Двойной удар','Победные комбинации'],desc:['Научись окружать вражеские фигуры.','Найди путь короля к спасению.','Замкни ловушку вокруг короля.','Захвати несколько фигур за один ход.','Рассчитай победу при любом ответе соперника.']},
 es:{games:'Juegos',journey:'Camino a la maestría',eyebrow:'ENTRENAMIENTO TÁCTICO',level:'Nivel',levels:'Niveles',continue:'Seguir entrenando',begin:'Empezar a entrenar',review:'Repasar niveles',open:'Abrir nivel',locked:'Completá el nivel anterior',current:'En progreso',complete:'¡Nivel completado!',reward:'Nuevo nivel desbloqueado',finished:'¡Camino completado!',all:'Dominaste los cinco niveles',nextLevel:'Ir al siguiente nivel',path:'Volver al camino',mastered:'Dominado',tasks:'problemas',stages:['Primeras capturas','Escape del rey','Caza del rey','Golpe doble','Combinaciones ganadoras'],desc:['Aprendé a rodear las fichas rivales.','Encontrá la ruta de escape del rey.','Cerrá la trampa alrededor del rey.','Capturá varias fichas en un turno.','Calculá una victoria contra cualquier respuesta.']}
};
const jw=k=>(journeyWords[lang]||journeyWords.en)[k];
const TACTICS_KEY='tafl.tactics.v1',TACTICS_ARCHIVE=[...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA],TACTICS_DATA=orderedTactics(TACTICS_ARCHIVE);
const tacticsWords={
 en:{eyebrow:'TACTICAL CHALLENGES',title:'Puzzle practice',desc:'Solve independent positions from all nine variants, with a specific goal and increasing tactical complexity.',total:'Puzzles',solved:'Solved without help',start:'Start solving',resume:'Keep solving',review:'Review puzzles',training:'Learn tactics',trainingDesc:'Learn basic patterns step by step in five guided levels. Unlock each level by solving the previous one.',instruction:'Find the best move. Your opponent will respond automatically.',practice:'Tactical puzzles',escape:'King escape',kingHunt:'King capture',terminal:'Winning move',combination:'Forced victory',defense:'Only move avoiding immediate defeat',retry:'Try again',next:'Next puzzle',completed:'Collection completed!',turns:'player turns'},
 ru:{eyebrow:'ТАКТИЧЕСКИЕ ИСПЫТАНИЯ',title:'Решение задач',desc:'Самостоятельные задачи по всем девяти разновидностям, с конкретной целью и постепенным усложнением.',total:'Задач',solved:'Решено без помощи',start:'Решать задачи',resume:'Продолжить решение',review:'Повторить задачи',training:'Обучение тактике',trainingDesc:'Освой базовые приёмы по шагам. Пять обучающих уровней открываются последовательно.',instruction:'Найди лучший ход. Соперник ответит автоматически.',practice:'Тактические задачи',escape:'Побег короля',kingHunt:'Захват короля',terminal:'Победный ход',combination:'Гарантированная победа',defense:'Единственный ход, спасающий от немедленного поражения',retry:'Попробовать снова',next:'Следующая задача',completed:'Коллекция пройдена!',turns:'своих ходов'},
 es:{eyebrow:'DESAFÍOS TÁCTICOS',title:'Práctica de problemas',desc:'Resolvé posiciones independientes de las nueve variantes, con objetivos concretos y complejidad creciente.',total:'Problemas',solved:'Resueltos sin ayuda',start:'Resolver problemas',resume:'Seguir resolviendo',review:'Repasar problemas',training:'Aprendé táctica',trainingDesc:'Aprendé patrones básicos paso a paso. Completá cada uno de los cinco niveles para desbloquear el siguiente.',instruction:'Encontrá la mejor jugada. El rival responde automáticamente.',practice:'Problemas tácticos',escape:'Escape del rey',kingHunt:'Captura del rey',terminal:'Jugada ganadora',combination:'Victoria forzada',defense:'Única jugada que evita la derrota inmediata',retry:'Intentar otra vez',next:'Siguiente problema',completed:'¡Colección completada!',turns:'turnos propios'}
};
const tz=k=>(tacticsWords[lang]||tacticsWords.en)[k];
function tacticsProgress(){try{const raw=JSON.parse(localStorage.getItem(TACTICS_KEY)||'{}');return Object.fromEntries(Object.entries(raw||{}).filter(([id,v])=>TACTICS_ARCHIVE.some(p=>p.id===id)&&v&&['solved','assisted'].includes(v.status)))}catch{return {}}}
const TACTICS_ORDER=TACTICS_DATA;
function tacticsQueue(){return TACTICS_ORDER.slice()}
const dailyWinCopy={
 en:['Win the game in one move','Win the game in two moves','Win the game in three moves'],
 ru:['Выиграй партию за один ход','Выиграй партию за два хода','Выиграй партию за три хода'],
 es:['Gana la partida en una jugada','Gana la partida en dos jugadas','Gana la partida en tres jugadas'],
 de:['Gewinne in einem Zug','Gewinne in zwei Zügen','Gewinne in drei Zügen'],
 fr:['Gagne la partie en un coup','Gagne la partie en deux coups','Gagne la partie en trois coups'],
 sv:['Vinn partiet på ett drag','Vinn partiet på två drag','Vinn partiet på tre drag'],
 nb:['Vinn partiet på ett trekk','Vinn partiet på to trekk','Vinn partiet på tre trekk'],
 da:['Vind spillet i ét træk','Vind spillet i to træk','Vind spillet i tre træk'],
 pl:['Wygraj partię w jednym ruchu','Wygraj partię w dwóch ruchach','Wygraj partię w trzech ruchach'],
 uk:['Виграй партію за один хід','Виграй партію за два ходи','Виграй партію за три ходи']
};
function puzzleObjectiveText(p,remaining=p.depth,locale=lang){
 if(p.strictDaily){
  const label=(dailyWinCopy[locale]||dailyWinCopy.en)[Math.max(1,remaining)-1];
  if(label)return label;
 }
 if(TAFL_PREVIEW_LOCALES.includes(locale)){
  const n=Math.max(1,remaining),fmt=(text,values={})=>previewText(text,locale).replace(/\{(\w+)\}/g,(all,key)=>values[key]??all);
  if(p.goal?.kind==='hold')return fmt('Prevent defeat for {n} of your moves',{n});
  if(p.goal?.kind==='material')return fmt('Capture {target} enemy pieces within {n} of your moves',{target:p.goal.target,n:p.depth});
  const kind=puzzleObjectiveKind(p),labels={escape:'Escape with the king',king:'Capture the king',win:'Win',capture:'Capture a piece',double:'Capture at least two pieces',defense:'Prevent the opponent from winning on their next move'};
  return fmt(labels[kind])+(kind==='defense'?'':' '+fmt(n===1?'in one move':'within {n} of your moves',{n}));
 }
 if(p.goal?.kind==='hold'||p.goal?.kind==='material'){const n=Math.max(1,remaining),target=p.goal.target;const words={en:{hold:'Prevent defeat for '+n+' of your moves',material:'Capture '+target+' enemy pieces within '+p.depth+' of your moves'},ru:{hold:'Не проиграй за '+n+' своих хода',material:'Захвати '+target+' фигур соперника за '+p.depth+' своих хода'},es:{hold:'Evitá la derrota durante '+n+' turnos propios',material:'Capturá '+target+' fichas rivales en hasta '+p.depth+' turnos propios'}};return (words[locale]||words.en)[p.goal.kind]}
 const kind=puzzleObjectiveKind(p),n=Math.max(1,remaining);
 const words={
  en:{escape:'Escape with the king',king:'Capture the king',win:'Win',capture:'Capture a piece',double:'Capture at least two pieces',defense:'Prevent the opponent from winning on their next move',within:n===1?' in one move':' within '+n+' of your moves'},
  ru:{escape:'Выведи короля',king:'Захвати короля',win:'Выиграй',capture:'Захвати фигуру',double:'Захвати минимум две фигуры',defense:'Не дай сопернику выиграть следующим ходом',within:n===1?' за 1 ход':' за '+n+' своих хода'},
  es:{escape:'Escapá con el rey',king:'Capturá al rey',win:'Ganá',capture:'Capturá una ficha',double:'Capturá al menos dos fichas',defense:'Evitá que el rival gane en su próxima jugada',within:n===1?' en una jugada':' en hasta '+n+' turnos propios'}
 }[locale]||null;
 if(!words)return puzzleObjectiveText(p,remaining,'en');
 return words[kind]+(kind==='defense'?'':words.within);
}
const wrongWords={
 en:{title:'Not solved',text:'That move does not achieve the objective. The position has been restored.',skip:'Skip puzzle'},
 ru:{title:'Задача не решена',text:'Этот ход не выполняет условие. Позиция восстановлена.',skip:'Пропустить задачу'},
 es:{title:'Problema sin resolver',text:'Esa jugada no cumple el objetivo. Se restauró la posición.',skip:'Saltar problema'}
};
const ww=k=>(wrongWords[lang]||wrongWords.en)[k];
let puzzleArea='hub',puzzleLevel=null,puzzleSession=null,puzzleTimer=null;
const journeyState=()=>puzzleJourney(PUZZLE_DATA,puzzleProgress());
const journeyIcon=(kind)=>({
 capture:'<circle cx="12" cy="12" r="10" /><line x1="22" x2="18" y1="12" y2="12" /><line x1="6" x2="2" y1="12" y2="12" /><line x1="12" x2="12" y1="6" y2="2" /><line x1="12" x2="12" y1="22" y2="18" />',
 escape:'<path d="m16 17 5-5-5-5" /><path d="M21 12H9" /><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />',
 king:'<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" /><path d="M5 21h14" />',
 double:'<path d="m6 17 5-5-5-5" /><path d="m13 17 5-5-5-5" />',
 force:'<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />',
 lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />',
 check:'<path d="M20 6 9 17l-5-5" />'
})[kind];
const journeySvg=kind=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+journeyIcon(kind)+'</svg>';
function syncBottomNav(){
 const active=!$('puzzlePage').hidden,online=onlineVisible(),nav=$('bottomNav');
 nav.hidden=active?puzzleArea!=='hub'||!!puzzleSession:online?onlineView!=='hub':!(stage==='gallery'&&homeView!=='all'||homeSheet())||!$('game').hidden;const learn=!active&&!online&&homeView==='learn';
 for(const [id,on] of [['navGames',!active&&!online&&!learn],['navOnline',online],['puzzleOpen',active],['navLearn',learn]]){const b=$(id);b.classList.toggle('navActive',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 syncSegment(nav,$(active?'puzzleOpen':online?'navOnline':learn?'navLearn':'navGames'));renderRatingBadge();
}
function syncPuzzleLabels(){
 updateProceduralUI();$('navGamesLabel').textContent=tn('play');$('navPuzzlesLabel').textContent=hw('puzzles');$('bottomNav').setAttribute('aria-label',jw('games')+' / '+ow('nav')+' / '+pz('title'));
 if(!$('puzzlePage').hidden){if(puzzleSession)renderPuzzle();else if(puzzleArea==='hub')renderPuzzleHub();else if(puzzleLevel!==null)renderPuzzleList();else renderJourney()}
}
function openPuzzles(){
 if(!$('puzzlePage').hidden){if(puzzleLevel===null&&!puzzleSession)return;return}
 if(stage!=='gallery'||!$('game').hidden)return;
 puzzleSession=null;puzzleLevel=null;puzzleArea='hub';$('puzzlePage').hidden=false;$('puzzlePage').prepend($('brandHeader'));$('puzzlePage').append($('bottomNav'));document.querySelector('main').inert=true;renderPuzzleHub();proceduralActive=true;scheduleProcedural();animatePanel($('puzzleHubView'));$('puzzleOpen').focus({preventScroll:true})
}
let puzzleReplyWorker=null,puzzleReplyCancel=null;
function cancelPuzzleReply(){if(puzzleReplyCancel)puzzleReplyCancel();}
function clearPuzzleTimer(){cancelPuzzleReply();hidePuzzleWrong();closePuzzleResult(false);if(puzzleTimer!==null){clearTimeout(puzzleTimer);puzzleTimer=null}cancelBoardMotion()}
function closePuzzles(){
 stopProcedural();clearPuzzleTimer();puzzleSession=null;puzzleLevel=null;puzzleArea='hub';$('puzzlePage').hidden=true;document.querySelector('main').prepend($('brandHeader'));$('brandHeader').hidden=false;document.querySelector('main').append($('bottomNav'));document.querySelector('main').inert=false;homeLayout();syncBottomNav();renderHome();requestAnimationFrame(()=>scrollHome(false));$(homeView==='learn'?'navLearn':'navGames').focus({preventScroll:true})
}
function puzzleBack(){
 if(adsInterstitialPending)return;
 if(!$('puzzleResultModal').hidden){closePuzzleResult();return}
 if(!$('puzzleWrongDialog').hidden){hidePuzzleWrong();return}
 if(puzzleSession){stopProcedural();clearPuzzleTimer();const tactical=puzzleSession.tactical;puzzleSession=null;if(tactical){puzzleArea='hub';renderPuzzleHub()}else renderPuzzleList()}
 else if(puzzleLevel!==null){puzzleLevel=null;renderJourney()}
 else if(puzzleArea==='training'){puzzleArea='hub';renderPuzzleHub()}
 else closePuzzles()
}
function showPuzzleView(view){
 for(const [id,on] of [['puzzleHubView',view==='hub'],['puzzleJourneyView',view==='journey'],['puzzleListView',view==='list'],['puzzlePlayView',view==='play']])$(id).hidden=!on;
 $('puzzlePage').dataset.view=view;$('puzzlePage').dataset.dailyPlay=String(view==='play'&&puzzleSession?.dailyDay!=null);$('brandHeader').hidden=view!=='hub';$('puzzleMatchHeader').hidden=view==='hub';$('puzzleTitle').textContent=view==='play'&&puzzleSession?variants[puzzleSession.p.mode].title:pz('title');$('puzzleHeaderCount').hidden=view!=='play';$('puzzleBack').hidden=view==='hub';$('puzzleBack').setAttribute('aria-label',pz('back'));syncBottomNav();
}
function renderJourney(){
 puzzleArea='training';const j=journeyState();showPuzzleView('journey');
 $('journeyEyebrow').textContent=jw('eyebrow');$('journeyTitle').textContent=j.complete?jw('finished'):jw('journey');$('puzzleListProgress').textContent=pz('progress')+' · '+j.solved+' / '+j.total;$('journeyMedalCount').textContent=j.medals+' / '+j.stages.length;
 $('journeyMeter').setAttribute('aria-valuemin','0');$('journeyMeter').setAttribute('aria-valuemax',String(j.total));$('journeyMeter').setAttribute('aria-valuenow',String(j.solved));$('journeyMeter').setAttribute('aria-label',pz('progress'));$('journeyMeterFill').style.width=j.solved/j.total*100+'%';
 $('journeyContinue').textContent=j.complete?jw('review'):j.solved?jw('continue'):jw('begin');
 $('journeyContinue').onclick=()=>{const current=journeyState();if(current.complete)openPuzzleLevel(0);else{openPuzzleLevel(current.current);const next=current.stages[current.current].tasks.find(p=>puzzleProgress()[p.id]?.status!=='solved');if(next)startPuzzle(next.id)}};
 const root=$('journeyPath');root.replaceChildren();
 for(const s of j.stages){
  const row=document.createElement('button'),node=document.createElement('span'),info=document.createElement('span'),num=document.createElement('small'),title=document.createElement('strong'),desc=document.createElement('small'),status=document.createElement('span'),meter=document.createElement('span'),fill=document.createElement('i');
  row.type='button';row.className='journeyStage';row.dataset.level=String(s.index+1);row.dataset.state=!s.unlocked?'locked':s.complete?'complete':'current';row.disabled=!s.unlocked;row.setAttribute('aria-label',jw('level')+' '+(s.index+1)+' · '+jw('stages')[s.index]+' · '+(!s.unlocked?jw('locked'):s.solved+' / '+s.total));
  node.className='journeyNode';node.innerHTML=journeySvg(!s.unlocked?'lock':s.complete?'check':s.kind);
  info.className='journeyStageInfo';num.className='journeyLevel';num.textContent=jw('level')+' '+(s.index+1);title.textContent=jw('stages')[s.index];desc.textContent=jw('desc')[s.index];meter.className='journeyStageMeter';fill.style.width=s.solved/s.total*100+'%';meter.append(fill);info.append(num,title,desc,meter);
  status.className='journeyStageStatus';if(s.complete)status.innerHTML='<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" /></svg>';else status.textContent=s.solved+'/'+s.total;
  row.append(node,info,status);row.onclick=()=>openPuzzleLevel(s.index);root.append(row);
 }
}
function renderPuzzleHub(){
 puzzleArea='hub';puzzleLevel=null;showPuzzleView('hub');updateProceduralUI();$('puzzleHomeScroll').scrollTop=0;if(typeof cloudSchedule==='function')cloudSchedule();

}
function startTactic(id){
 const p=TACTICS_DATA.find(x=>x.id===id);if(!p||$('puzzlePage').hidden)return false;stopProcedural();clearPuzzleTimer();puzzleArea='tactics';puzzleLevel=null;const e=puzzleEngine(Engine,p),g=puzzleState(p,e);puzzleSession={p,e,g,remaining:p.depth,solutions:p.solutions.map(m=>m.slice()),tree:p.tree||null,tactical:true,selected:-1,path:[],hint:false,assisted:false,finished:false,locked:false,message:'',last:[],cap:[],stageCompleted:false};renderPuzzle();return true;
}
function startProceduralPuzzle(p,delivery={}){
 if(!p||$('puzzlePage').hidden||delivery.dailyDay!=null&&(delivery.dailyDay!==dailyPuzzleDay()||dailyAttemptStatus(delivery.dailyDay)!=='new'))return false;clearPuzzleTimer();puzzleArea='tactics';puzzleLevel=null;
 const e=puzzleEngine(Engine,p),g=puzzleState(p,e);
 puzzleSession={p,e,g,remaining:p.depth,solutions:p.solutions.map(m=>m.slice()),tree:p.tree,tactical:true,procedural:true,dailyDay:delivery.dailyDay??null,dailyLives:delivery.dailyDay!=null?5:null,proceduralReview:!!delivery.review,proceduralAdjusted:!!delivery.adjusted,difficulty:delivery.difficulty??puzzleDifficulty(p),ratingBefore:proceduralRating(),ratingAfter:proceduralRating(),ratedEligible:!!delivery.ratedEligible&&!proceduralStore.restartIds.includes(p.id)&&!Object.hasOwn(proceduralStore.ledger,p.id),ratedSettled:false,points:0,selected:-1,path:[],hint:false,assisted:false,freeHintUsed:false,rewardedHintUsed:!!delivery.rewardedHintUsed,finished:false,locked:false,message:'',last:[],cap:[],stageCompleted:false};
 calibrationStart(puzzleSession);if(typeof telemetryPuzzle==='function')telemetryPuzzle(puzzleSession);checkpointPuzzle(puzzleSession);renderPuzzle();return true;
}
function resumeProceduralPuzzle(a){
 try{if(!validActive(a)||a.dailyDay!=null&&(a.dailyDay!==dailyPuzzleDay()||dailyAttemptClosed(a.dailyDay)||!Number.isInteger(a.dailyLives)||a.dailyLives<1||a.dailyLives>5))return false;clearPuzzleTimer();const p=a.p,e=puzzleEngine(Engine,p);let replay=puzzleState(p,e);for(const l of a.g.log.slice(replay.log.length)){if(!e.moves(replay.b,replay.turn).some(m=>m.join()===l.m.join()))throw Error('Invalid saved turn');replay=e.record(replay,l.m)}if(replay.b.join()!==a.g.b.join()||replay.turn!==a.g.turn||replay.win)throw Error('Invalid saved position');
 const prior=proceduralStore.ledger[p.id];puzzleArea='tactics';puzzleLevel=null;puzzleSession={...a,p,e,g:replay,tactical:true,procedural:true,ratedEligible:a.dailyDay==null&&!!a.ratedEligible&&!proceduralStore.restartIds.includes(p.id)&&!prior,ratedSettled:a.dailyDay==null&&(!!a.ratedSettled||!!prior),points:a.dailyDay==null?(prior?.delta??a.points??0):0,ratingAfter:prior?.after??proceduralRating(),selected:-1,path:[],locked:false,finished:false,message:'',last:a.last||[],cap:a.cap||[],stageCompleted:false};renderPuzzle();
 if(a.pending){const m=a.pending.m;if(!e.moves(replay.b,replay.turn).some(x=>x.join()===m.join()))throw Error('Invalid pending move');puzzleSubmit(m,!!a.pending.shown)}return true;
 }catch{puzzleSession=null;return false}
}
function nextTactic(after=null){const queue=tacticsQueue(),progress=tacticsProgress(),i=queue.findIndex(p=>p.id===after);const ordered=[...queue.slice(i+1),...queue.slice(0,i+1)];const next=ordered.find(p=>progress[p.id]?.status!=='solved'&&p.id!==after)||ordered.find(p=>p.id!==after);if(next)startTactic(next.id)}
function openPuzzleLevel(index){
 const s=journeyState().stages[index];if(!s?.unlocked)return false;clearPuzzleTimer();puzzleSession=null;puzzleLevel=index;renderPuzzleList();$('puzzleList').scrollTop=0;return true
}
function renderPuzzleList(){
 const s=journeyState().stages[puzzleLevel];if(!s?.unlocked){puzzleLevel=null;renderJourney();return}
 showPuzzleView('list');$('puzzleLevelNumber').textContent=jw('level')+' '+(s.index+1)+' / '+PUZZLE_STAGES.length;$('puzzleLevelTitle').textContent=jw('stages')[s.index];$('puzzleLevelProgress').textContent=pz('progress')+' · '+s.solved+' / '+s.total;$('puzzleLevelMeter').style.width=s.solved/s.total*100+'%';
 const progress=puzzleProgress(),root=$('puzzleList');root.replaceChildren();
 for(const [index,p] of s.tasks.entries()){
  const row=document.createElement('button'),number=document.createElement('span'),left=document.createElement('span'),title=document.createElement('strong'),meta=document.createElement('small'),state=document.createElement('span');
  row.type='button';row.className='puzzleRow';row.dataset.puzzle=p.id;row.dataset.status=progress[p.id]?.status||'new';
  number.className='puzzleNumber';number.textContent=String(index+1);title.textContent=variants[p.mode].title;meta.textContent=Math.sqrt(p.board.length)+'×'+Math.sqrt(p.board.length)+' · '+t(p.turn===1?'attack':'defend');left.append(title,meta);
  state.className='puzzleRowState';state.innerHTML=progress[p.id]?.status==='solved'?'<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>':progress[p.id]?.status==='assisted'?'<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" /><path d="M12 17h.01" /></svg>':'<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>';state.setAttribute('aria-label',progress[p.id]?.status==='solved'?pz('solved'):progress[p.id]?.status==='assisted'?pz('assisted'):pz('one'));row.append(number,left,state);row.onclick=()=>startPuzzle(p.id);root.append(row)
 }
}
function startPuzzle(id){
 const p=PUZZLE_DATA.find(x=>x.id===id);if(!p)return false;const index=puzzleStageFor(p),s=journeyState().stages[index];if(!s?.unlocked||puzzleLevel!==index)return false;clearPuzzleTimer();
 const e=puzzleEngine(Engine,p),g=puzzleState(p,e);puzzleSession={p,e,g,remaining:p.depth,solutions:p.solutions.map(m=>m.slice()),selected:-1,path:[],hint:false,assisted:false,finished:false,locked:false,message:'',last:[],cap:[],stageCompleted:false};renderPuzzle();return true
}
function markPuzzle(s,shown=false){
 if(!shown)calibrationFinish(s,'solved');
 if(typeof telemetryPuzzle==='function')telemetryPuzzle(s,shown||s.assisted||s.rewardedHintUsed?'assisted':'solved');
 s.finished=true;s.locked=false;s.selected=-1;s.path=[];s.hint=false;s.message=shown?'shown':s.assisted?'assisted':'correct';adsCountPuzzle(s);
 if(s.dailyDay!=null){s.message='correct';dailyComplete(s);renderPuzzle();return}
 if(s.procedural){settleProcedural(s,shown||s.assisted?'assisted':'solved');if(proceduralStore.progress[s.p.id]!=='solved')proceduralStore.progress[s.p.id]=shown||s.assisted?'assisted':'solved';checkpointPuzzle(s);renderPuzzle();return}
 const before=s.tactical?false:journeyState().stages[puzzleLevel].complete,progress=s.tactical?tacticsProgress():puzzleProgress();if(progress[s.p.id]?.status!=='solved')progress[s.p.id]={status:shown||s.assisted?'assisted':'solved',at:Date.now()};
 try{localStorage.setItem(s.tactical?TACTICS_KEY:PUZZLE_KEY,JSON.stringify(progress));cloudSchedule()}catch{s.message='saveError'}
 s.stageCompleted=!s.tactical&&!before&&journeyState().stages[puzzleLevel].complete;renderPuzzle();
}
function puzzlePlayOut(s){return s.p.kind==='force'&&s.p.depth>1}
function puzzleAttemptGoal(s,q){if(s.p.goal)return expandedGoal(s.e,q,s.p.turn,s.p.goal);if(q.win!==s.p.turn)return false;const kind=puzzleObjectiveKind(s.p);return kind==='escape'?s.e.goal(q.b.indexOf(3)):kind==='king'?q.b.indexOf(3)<0:true}
function puzzleRestart(s){if(s.dailyDay!=null)return false;if(s.procedural){if(!proceduralStore.restartIds.includes(s.p.id))proceduralStore.restartIds.push(s.p.id);return startProceduralPuzzle(s.p,{review:s.proceduralReview,adjusted:s.proceduralAdjusted,difficulty:s.difficulty,ratedEligible:false,rewardedHintUsed:s.rewardedHintUsed})}if(s.tactical)return startTactic(s.p.id);return startPuzzle(s.p.id)}
function puzzleFail(s){
 calibrationFinish(s,'failed');
 if(typeof telemetryPuzzle==='function')telemetryPuzzle(s,'failed');settleProcedural(s,'failed');s.finished=true;s.failed=true;s.locked=false;s.selected=-1;s.path=[];s.hint=false;s.message='failed';if(s.dailyDay!=null)dailyFail(s);adsCountPuzzle(s);checkpointPuzzle(s);renderPuzzle();
}
function puzzleOpponentMove(s,g){
 const legal=s.e.moves(g.b,g.turn);if(!legal.length)return Promise.resolve(null);
 // An immediate win must never be missed. Otherwise use Hard with bounded work.
 const instant=legal.find(m=>s.e.record(g,m).win===g.turn);if(instant)return Promise.resolve(instant);
 return new Promise(resolve=>{
  let timer=null,w=null,done=false;
  const finish=m=>{if(done)return;done=true;if(timer!==null)clearTimeout(timer);if(w)w.terminate();if(puzzleReplyWorker===w)puzzleReplyWorker=null;if(puzzleReplyCancel===cancel)puzzleReplyCancel=null;resolve(m)};
  const cancel=()=>finish(null);puzzleReplyCancel=cancel;
  const fallback=()=>finish(legal[0]);
  try{
   const source=Engine.toString()+'\nself.onmessage=e=>{const {mode,config,g}=e.data;try{self.postMessage(Engine(config||mode,2).choose(g,2,{workLimit:100000}))}catch(err){self.postMessage({error:String(err)})}}';
   const url=URL.createObjectURL(new Blob([source],{type:'application/javascript'}));w=new Worker(url);URL.revokeObjectURL(url);puzzleReplyWorker=w;
   w.onmessage=ev=>{const m=ev.data?.m;finish(Array.isArray(m)&&legal.some(a=>a.join()===m.join())?m:legal[0])};w.onerror=fallback;
   timer=setTimeout(fallback,5000);w.postMessage({mode:s.p.mode,config:s.p.config,g});
  }catch{fallback()}
 });
}
// Old reserve and cached puzzles use the same live resistance policy as
// freshly generated puzzles. Keep the original proven reply on timeout.
function puzzleStrategicReply(s,g,baseline=null){
 const legal=s.e.moves(g.b,g.turn);if(!legal.length)return Promise.resolve(null);
 const instant=legal.find(m=>s.e.record(g,m).win===g.turn);
 if(instant)return Promise.resolve({m:instant,solutions:[],tree:null,exact:true});
 const stored=baseline?.reply&&legal.some(m=>m.join()===baseline.reply.join())?baseline:null;
 if(s.p.goal&&stored)return Promise.resolve({m:stored.reply,solutions:stored.solutions,tree:stored.tree,exact:true});
 const fallback=()=>stored?{m:stored.reply,solutions:stored.solutions,tree:stored.tree,exact:false}:{m:proceduralResistanceMoves(s.e,g)[0].m,solutions:[],tree:null,exact:false};
 return new Promise(resolve=>{
  let timer=null,w=null,done=false;
  const finish=result=>{if(done)return;done=true;if(timer!==null)clearTimeout(timer);if(w)w.terminate();if(puzzleReplyWorker===w)puzzleReplyWorker=null;if(puzzleReplyCancel===cancel)puzzleReplyCancel=null;resolve(result)};
  const cancel=()=>finish(null);puzzleReplyCancel=cancel;
  try{
   const source='const Engine='+Engine.toString()+';importScripts('+JSON.stringify(new URL('procedural.js',location.href).href)+','+JSON.stringify(new URL('puzzle-expansion.js',location.href).href)+');self.onmessage=e=>{const {mode,config,g,side,left,baseline,goal}=e.data;try{const engine=Engine(config||mode,2),opts={work:180000,ms:1800,baseline};self.postMessage(goal?expansionReplyPlan(engine,g,side,left,goal,opts):proceduralReplyPlan(engine,g,side,left,opts))}catch(error){self.postMessage({error:String(error)})}}';
   const url=URL.createObjectURL(new Blob([source],{type:'application/javascript'}));w=new Worker(url);URL.revokeObjectURL(url);puzzleReplyWorker=w;
   w.onmessage=ev=>{const r=ev.data;finish(r&&Array.isArray(r.m)&&Array.isArray(r.solutions)&&legal.some(m=>m.join()===r.m.join())?r:fallback())};
   w.onerror=()=>finish(fallback());timer=setTimeout(()=>finish(fallback()),4500);
   w.postMessage({mode:s.p.mode,config:s.p.config,g,side:s.p.turn,left:s.remaining,baseline:stored,goal:s.p.goal});
  }catch{finish(fallback())}
 });
}
// Daily challenges reject only complete, legal but non-solution moves.
function dailyRejectMove(s){
 if(s.dailyDay==null||s.finished||s.locked)return;
 s.dailyLives=Math.max(0,s.dailyLives-1);
 // Mistakes are a negative difficulty sample, never a personal Elo change.
 calibrationFinish(s,'failed');
 s.selected=-1;s.path=[];s.hint=false;
 if(s.dailyLives===0){puzzleFail(s);return}
 s.message='dailyWrong';checkpointPuzzle(s);renderPuzzle();haptic('capture');
}
async function puzzleSubmit(m,shown=false){
 const s=puzzleSession;if(!s||s.finished||s.locked||!$('puzzleWrongDialog').hidden)return;
 const {p,e,g}=s;const ok=s.solutions.some(a=>a.join()===m.join());
 if(s.dailyDay!=null){
  if(!Array.isArray(m)||!e.moves(g.b,g.turn).some(a=>a.join()===m.join()))return;
  if(!ok){dailyRejectMove(s);return}
 }
 if(s.procedural)checkpointPuzzle(s,{m:m.slice(),shown});
 if(!ok&&!puzzlePlayOut(s)){
  const q=e.record(g,m),previousLast=s.last,previousCap=s.cap,partial=s.path.slice(),before=partial.length?{...g,b:e.apply(g.b,partial).b}:g;
  s.selected=-1;s.path=[];s.hint=false;s.message='';s.locked=true;s.g=q;s.last=q.last;s.cap=q.cap;renderPuzzle();
  const motion=partial.length&&m.length>partial.length?{...q,last:[m.at(-2),m.at(-1)]}:partial.length?{...q,last:[]}:q;
  await animateBoardMove(before,motion,$('puzzleBoard'));if(puzzleSession!==s)return;
  s.g=g;s.last=previousLast;s.cap=previousCap;renderPuzzle();
  if(!g.b[m.at(-1)]&&g.b[m[0]])await animateBoardMove(q,{...g,last:[m.at(-1),m[0]],cap:[]},$('puzzleBoard'));
  if(puzzleSession!==s)return;s.locked=false;s.message='wrong';renderPuzzle();showPuzzleWrong();return
 }
 const partial=s.path.slice(),previous=partial.length?{...g,b:e.apply(g.b,partial).b}:g;
 const q=e.record(g,m);s.g=q;s.selected=-1;s.path=[];s.hint=false;s.last=q.last;s.cap=q.cap;s.message='';s.locked=true;
 const playOut=puzzlePlayOut(s),finished=playOut?puzzleAttemptGoal(s,q):puzzleGoal(p,e,g,q);
 if(playOut)s.remaining--;
 if(!finished&&!q.win&&(!playOut||s.remaining>0))s.message='reply';
 renderPuzzle();tone(q.win||finished?'end':q.cap.length?'capture':'move');haptic(q.cap.length?'capture':'move');
 const motion=partial.length&&m.length>partial.length?{...q,last:[m.at(-2),m.at(-1)]}:partial.length?{...q,last:[]}:q;
 await animateBoardMove(previous,motion,$('puzzleBoard'));if(puzzleSession!==s)return;
 if(finished){markPuzzle(s,shown);return}
 if(playOut&&(q.win||s.remaining===0&&p.goal?.kind!=='hold')){puzzleFail(s);return}
 if(!playOut)s.remaining--;
 let reply=null;
 if(s.procedural&&playOut){
  const branch=ok?s.tree?.[m.join()]:null;
  const saved=s.dailyDay!=null&&branch?.reply&&e.moves(q.b,q.turn).some(a=>a.join()===branch.reply.join())?{m:branch.reply,solutions:branch.solutions,tree:branch.tree,exact:true}:null;
  const planned=saved||await puzzleStrategicReply(s,q,branch);if(puzzleSession!==s)return;
  if(!planned){s.locked=false;s.message='';renderPuzzle();return}
  reply={m:planned.m,q:e.record(q,planned.m),solutions:planned.solutions};s.tree=planned.tree;s.offLine=!planned.solutions.length&&!reply.q.win;
 }else if(ok&&s.tactical){
  const branch=s.tree?.[m.join()];
  if(branch?.reply){reply={m:branch.reply,q:e.record(q,branch.reply),solutions:branch.solutions};s.tree=branch.tree}
 }else if(ok&&!s.tactical)reply=puzzleReply(p,e,q,s.remaining);
 if(!reply&&playOut){
  s.tree=null;s.solutions=[];s.offLine=true;
  const move=await puzzleOpponentMove(s,q);if(puzzleSession!==s)return;
  if(!move){s.locked=false;s.message='';renderPuzzle();return}
  reply={m:move,q:e.record(q,move),solutions:[]};
 }
 if(!reply)throw Error('Missing puzzle reply');
 puzzleTimer=setTimeout(async()=>{puzzleTimer=null;if(puzzleSession!==s)return;s.g=reply.q;s.last=reply.q.last;s.cap=reply.q.cap;s.solutions=reply.solutions;s.message='';renderPuzzle();tone(reply.q.win?'end':reply.q.cap.length?'capture':'move');haptic(reply.q.cap.length?'capture':'move');await animateBoardMove(q,reply.q,$('puzzleBoard'));if(puzzleSession!==s)return;s.locked=false;if(playOut?puzzleAttemptGoal(s,s.g):s.g.win===p.turn){markPuzzle(s,shown);return}if(s.g.win||playOut&&s.remaining===0){puzzleFail(s);return}checkpointPuzzle(s);renderPuzzle();if(shown)s.hint=false},shown?300:450);

}
function puzzleClick(i){
 const s=puzzleSession;if(!s||s.finished||s.locked||!$('puzzleWrongDialog').hidden)return;
 const {e,g}=s,from=s.path.at(-1)??s.selected,b=s.path.length?e.apply(g.b,s.path).b:g.b;
 // Match normal game input: tap again to deselect, tap another friendly
 // piece to switch, ignore invalid destinations, lock a Berserk chain.
 if(!s.path.length&&e.S[b[i]]===s.p.turn){s.selected=s.selected===i?-1:i;s.message='';renderPuzzle();return}
 if(from<0||!(s.path.length?e.continuations(b,from):e.dest(b,from)).includes(i))return;
 const path=s.path.length?[...s.path,i]:[from,i],r=e.apply(g.b,path);
 if(e.berserk&&!r.win&&r.cap.length&&e.continuations(r.b,i).length){s.path=path;s.selected=i;s.message='';tone('capture');haptic('capture');renderPuzzle();return}
 puzzleSubmit(path)
}
function puzzleHintMove(s){return s?.solutions.find(m=>!s.path.length||s.path.every((v,i)=>m[i]===v))}
// Hint is the number of revealed cells in a single legal solution path.
// Old saved boolean hints are treated as the first (piece-only) stage.
function puzzleHintState(s){
 const move=puzzleHintMove(s);if(!move)return null;
 const revealed=Math.max(0,Math.min(move.length,s.hint===true?1:Number.isInteger(s.hint)?s.hint:0));
 const prefix=s.path.length;
 return {move,revealed,from:revealed>0?(prefix?s.path.at(-1):move[0]):-1,targets:move.slice(Math.max(1,prefix),revealed),next:Math.min(move.length,Math.max(revealed+1,prefix+1))};
}
function puzzleCanReveal(s){const h=puzzleHintState(s);return !!(h&&h.next>h.revealed)}
function puzzleReveal(rewarded=false){
 const s=puzzleSession;if(!s||s.locked||s.finished)return false;
 const h=puzzleHintState(s);if(!h||h.next<=h.revealed)return false;
 if(rewarded===true){if(!adsHintEligible(s))return false;s.rewardedHintUsed=true}
 else{s.assisted=true;if(s.procedural)s.freeHintUsed=true}
 s.hint=h.next;s.selected=s.path.at(-1)??-1;checkpointPuzzle(s);renderPuzzle();return true
}
function puzzleNext(){
 const s=puzzleSession;if(adsInterstitialPending||!s||s.locked||(!s.finished&&!s.procedural))return;if(s.dailyDay!=null)return leaveDailyPuzzle();if(s.procedural&&s.finished){return adsBetween('puzzles',()=>puzzleSession===s&&!$('puzzlePage').hidden,()=>puzzleNextNow(s))}return puzzleNextNow(s)
}
function puzzleNextNow(s){closePuzzleResult(false);if(s.dailyDay!=null)return leaveDailyPuzzle();if(s.procedural){if(!s.finished)settleProcedural(s,'skipped');proceduralStore.active=null;saveProcedural();puzzleSession=null;puzzleArea='hub';renderPuzzleHub();startProcedural();return}if(s.tactical){nextTactic(s.p.id);return}
 const j=journeyState(),level=j.stages[puzzleLevel],progress=puzzleProgress();
 if(level.complete){if(!j.complete&&puzzleLevel<j.stages.length-1&&j.stages[puzzleLevel+1].unlocked){openPuzzleLevel(puzzleLevel+1);return}clearPuzzleTimer();puzzleSession=null;puzzleLevel=null;renderJourney();return}
 const index=level.tasks.findIndex(p=>p.id===s.p.id),next=[...level.tasks.slice(index+1),...level.tasks.slice(0,index+1)].find(p=>progress[p.id]?.status!=='solved');
 if(next)startPuzzle(next.id);else puzzleBack()
}
function layoutDailyPuzzle(daily){
 const controls=$('dailyPlayControls'),steps=$('puzzleTaskSteps'),hint=$('puzzleSolution'),intro=$('puzzlePlayView').querySelector('.puzzleIntro'),footer=$('puzzlePlayView').querySelector('.puzzleFooter'),content=$('puzzlePlayView').querySelector('.puzzlePlayContent'),board=$('puzzleBoard').parentElement,feedback=$('puzzleFeedback'),area=$('dailyBoardArea'),stack=$('dailyBoardStack');
 controls.hidden=!daily;area.hidden=!daily;
 if(daily){
  if(steps.parentElement!==controls)controls.append(steps,hint);
  if(board.parentElement!==stack)stack.append(intro,board,controls,feedback);
 }else{
  if(steps.parentElement!==intro)intro.insertBefore(steps,intro.querySelector('.puzzleObjective'));
  if(hint.parentElement!==footer)footer.insertBefore(hint,$('puzzleRetry'));
  if(board.parentElement!==content){content.insertBefore(intro,area);content.insertBefore(board,area);content.insertBefore(controls,area);content.insertBefore(feedback,$('puzzleStageReward'))}
  footer.hidden=false;
 }
}
function renderWebPuzzleChrome(e){
 if(!window.TAFL_WEB?.enabled)return;
 const board=$('puzzleBoard'),slot=board.parentElement,n=e.n;
 if(slot.dataset.coordinateSize!==String(n)){
  slot.querySelectorAll('.puzzleCoordinates').forEach(el=>el.remove());
  const files=Array.from({length:n},(_,i)=>String(e.name(i)).replace(/\d+$/,'').toUpperCase());
  const ranks=Array.from({length:n},(_,i)=>String(e.name(i*n)).match(/\d+$/)?.[0]||String(n-i));
  for(const [cls,labels,axis] of [['puzzleFiles puzzleFilesTop',files,'Columns'],['puzzleFiles puzzleFilesBottom',files,'Columns'],['puzzleRanks',ranks,'Rows']]){
   const el=document.createElement('div');el.className='puzzleCoordinates '+cls;el.setAttribute('aria-hidden','true');el.style['gridTemplate'+axis]='repeat('+n+',minmax(0,1fr))';
   for(const label of labels){const span=document.createElement('span');span.textContent=label;el.append(span)}slot.append(el);
  }
  slot.dataset.coordinateSize=String(n);
 }
 for(const id of ['puzzleBack','puzzleRestart','puzzleSolution','puzzleRetry','puzzleNext','puzzleFinish','puzzleResultReopen']){
  const button=$(id),label=id==='puzzleBack'?button.getAttribute('aria-label'):button.textContent.trim();
  if(label){button.setAttribute('aria-label',label);if(document.documentElement.dataset.webDesktop==='true')button.removeAttribute('title');else button.title=label}
 }
}
function renderPuzzle(){
 const s=puzzleSession;if(!s)return;const {p,e,g}=s;showPuzzleView('play');const journey=journeyState(),level=s.tactical?null:journey.stages[puzzleLevel],progress=s.tactical?tacticsProgress():puzzleProgress();
 const steps=$('puzzleTaskSteps'),daily=s.dailyDay!=null;layoutDailyPuzzle(daily);steps.replaceChildren();steps.classList.toggle('dailyLives',daily);steps.hidden=s.tactical&&!s.procedural;
 if(daily){
  steps.setAttribute('aria-label',dailyChallengeText('lives').replace('{n}',String(s.dailyLives)));
  for(let i=0;i<5;i++){const heart=document.createElement('span');heart.className='dailyHeart'+(i<s.dailyLives?' alive':'');heart.setAttribute('aria-hidden','true');heart.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" /></svg>';steps.append(heart)}
 }else if(s.procedural){for(let i=0;i<p.depth;i++){const step=document.createElement('i');step.className=s.finished&&!s.failed?'solved':i<p.depth-s.remaining?'used':i===p.depth-s.remaining&&!s.finished?'current':'';steps.append(step)}steps.setAttribute('aria-label',pw('depthLabel')(s.remaining))}
 $('puzzleStageLabel').parentElement.hidden=s.tactical;
 if(s.procedural){const header=$('puzzleHeaderCount');header.textContent='';header.hidden=true;header.removeAttribute('aria-label')} else if(s.tactical){$('puzzleHeaderCount').textContent=TACTICS_DATA.filter(p=>progress[p.id]?.status==='solved').length+'/'+TACTICS_DATA.length;}
 else{$('puzzleHeaderCount').textContent=(level.tasks.findIndex(x=>x.id===p.id)+1)+'/'+level.total;$('puzzleStageLabel').textContent=jw('level')+' '+(level.index+1)+' · '+jw('stages')[level.index];$('puzzleTaskCounter').textContent='';for(const task of level.tasks){const step=document.createElement('i');step.className=progress[task.id]?.status==='solved'?'solved':task.id===p.id?'current':'';steps.append(step)}}
 const side=$('puzzleVariant');side.className='piece '+(p.turn===1?'black':'white');side.setAttribute('aria-label',t(p.turn===1?'attack':'defend'));$('puzzleTask').textContent=daily&&!p.royalRating&&window.Capacitor?.isNativePlatform?.()?dailyChallengeText('best'):puzzleObjectiveText(p,s.finished?p.depth:s.remaining);if((!daily||!window.Capacitor?.isNativePlatform?.())&&p.goal?.kind==='material'&&!s.finished){const n=Math.max(1,s.remaining),left=Math.max(0,p.goal.target-(p.goal.start-expandedMaterial(e,g.b,p.turn)));$('puzzleTask').textContent=({en:'Capture '+left+' enemy '+(left===1?'piece':'pieces')+' within '+n+' of your moves',ru:'Захвати '+left+' фигур соперника за '+n+' своих хода',es:'Capturá '+left+' fichas rivales en hasta '+n+' turnos propios'})[lang]||(TAFL_PREVIEW_LOCALES.includes(lang)?previewTemplate('Capture {target} enemy pieces within {n} of your moves',{target:left,n}):$('puzzleTask').textContent);}$('puzzleTitle').textContent=variants[p.mode].title+(window.TAFL_WEB?.enabled||e.n!==variants[p.mode].n?' · '+e.n+'×'+e.n:'');
 const b=s.path.length?e.apply(g.b,s.path).b:g.b,board=$('puzzleBoard'),from=s.path.at(-1)??s.selected;
 const legal=!s.finished&&!s.locked&&from>=0?e.moves(g.b,g.turn).filter(m=>s.path.length?s.path.every((x,j)=>m[j]===x):m[0]===from):[];
 const hint=s.hint&&!s.finished&&!s.locked?puzzleHintState(s):null;
 const targets=!s.finished&&!s.locked&&from>=0?(s.path.length?e.continuations(b,from):e.dest(b,from)):[];
 board.style.gridTemplateColumns='repeat('+e.n+',minmax(0,1fr))';
 if(board.children.length!==e.L){board.replaceChildren();for(let i=0;i<e.L;i++){const cell=document.createElement('button');cell.type='button';cell.dataset.cell=String(i);cell.onclick=()=>puzzleClick(i);board.append(cell)}}
 b.forEach((v,i)=>{const c=board.children[i];c.className='sq '+((i%e.n+Math.floor(i/e.n))%2?'alt ':'')+(e.goal(i)?'goal ':'')+(e.restricted(i)?'restricted ':'')+(s.last.includes(i)?'last ':'')+(s.selected===i?'sel ':'')+(s.cap.includes(i)?'cap ':'')+(hint?.from===i?'puzzleHintFrom ':'')+(hint?.targets.includes(i)?'puzzleHintTo ':'');c.setAttribute('aria-label',e.name(i));c.disabled=s.finished||s.locked;c.innerHTML=squareIcon(e,i)+(v?'<span class="piece '+pieceClass(v)+'">'+pieceIcon(v)+'</span>':targets.includes(i)?'<span class="dot"></span>':'')});
 const feedbackVisible=!!s.message&&s.message!=='wrong'&&!(s.procedural&&s.finished);$('puzzleFeedback').hidden=false;$('puzzleFeedback').style.visibility=feedbackVisible?'visible':'hidden';$('puzzleFeedback').textContent=s.message==='dailyWrong'?dailyChallengeText('wrong'):s.message==='failed'?failureWords[lang]?.failed||failureWords.en.failed:s.message&&s.message!=='wrong'?pz(s.message):'';$('puzzleFeedback').className=s.failed?'puzzleWrong':s.finished?'puzzleCorrect':s.message==='reply'?'puzzleThinking':(s.message==='wrong'||s.message==='dailyWrong')?'puzzleWrong':'';if(s.finished&&!s.failed&&!s.resultAnimated){s.resultAnimated=true;animatePanel($('puzzleFeedback'));animatePanel($('puzzleTaskSteps'))}
 for(const [id,key] of [['puzzleSolution','solution'],['puzzleRetry','retry'],['puzzleNext','next'],['puzzleFinish','finish']])$(id).textContent=pz(key);
 $('puzzleRestart').hidden=daily||s.finished;$('puzzleRestart').disabled=s.locked;$('puzzleRestartLabel').textContent=previewText(({en:'Restart',ru:'Заново',es:'Reiniciar'})[lang]||'Restart');$('puzzleRestart').setAttribute('aria-label',$('puzzleRestartLabel').textContent);
 $('puzzleSolution').textContent=pz('hint');$('puzzleSolution').hidden=s.finished;$('puzzleSolution').disabled=s.locked||!puzzleCanReveal(s);
 $('puzzleStageReward').hidden=!s.stageCompleted;$('puzzleRewardTitle').textContent=journey.complete?jw('finished'):jw('complete');$('puzzleRewardText').textContent=journey.complete?jw('all'):jw('reward');if(s.finished&&level?.complete)$('puzzleNext').textContent=journey.complete||puzzleLevel===PUZZLE_STAGES.length-1?jw('path'):jw('nextLevel');
 if(s.procedural)$('puzzleNext').textContent=s.dailyDay!=null?dw(6):s.finished?pw('next'):prw('skip');$('puzzleRetry').hidden=s.procedural||!s.finished;$('puzzleNext').hidden=daily||(s.procedural?s.finished:!s.finished);$('puzzleResultReopen').hidden=!s.procedural||!s.finished;$('puzzleResultReopen').textContent=rt('reopen');$('puzzleNext').disabled=s.locked;$('puzzleFinish').hidden=!s.path.length||s.locked||s.finished;$('puzzleFinish').disabled=!legal.some(m=>m.length===s.path.length);
 const footer=$('puzzlePlayView').querySelector('.puzzleFooter');footer.hidden=daily&&$('puzzleFinish').hidden&&$('puzzleResultReopen').hidden;
 renderWebPuzzleChrome(e);
 if(s.procedural&&s.finished&&!s.locked){if(!s.resultSeen){s.resultSeen=true;openPuzzleResult()}else if(!$('puzzleResultModal').hidden)renderPuzzleResult(s)}
}
const failureWords={en:{failed:'Not solved',hintRestart:'Restart with hint'},ru:{failed:'Не решено',hintRestart:'Подсказка с начала'},es:{failed:'No resuelto',hintRestart:'Reiniciar con pista'}};
const puzzleResultWords={en:{used:'Your moves',budget:'Move limit',home:'Back to puzzles',unrated:'Unrated attempt'},ru:{used:'Твои ходы',budget:'Лимит ходов',home:'К головоломкам',unrated:'Без изменения рейтинга'},es:{used:'Tus jugadas',budget:'Límite de jugadas',home:'Volver a problemas',unrated:'Sin cambio de puntuación'}};
const puzzleResultWord=k=>(puzzleResultWords[lang]||puzzleResultWords.en)[k];
const dailyResultCopy={
 en:['Daily puzzle solved!','Well done!','Day streak','This week'],
 ru:['Задача дня решена!','Отличная работа!','Серия дней','Эта неделя'],
 es:['¡Problema del día resuelto!','¡Muy bien!','Racha de días','Esta semana'],
 de:['Tagesaufgabe gelöst!','Gut gemacht!','Tages-Serie','Diese Woche'],
 fr:['Énigme du jour résolue !','Bravo !','Série de jours','Cette semaine'],
 sv:['Dagens pussel löst!','Bra jobbat!','Dagar i rad','Denna vecka'],
 nb:['Dagens oppgave løst!','Godt jobbet!','Dager på rad','Denne uken'],
 da:['Dagens opgave løst!','Godt klaret!','Dage i træk','Denne uge'],
 pl:['Zadanie dnia rozwiązane!','Świetna robota!','Seria dni','Ten tydzień'],
 uk:['Задачу дня розв’язано!','Чудова робота!','Серія днів','Цей тиждень']
};
function renderDailyResultStreak(){
 const copy=dailyResultCopy[lang]||dailyResultCopy.en,info=dailyStreakSummary();
 $('dailyResultStreakCount').textContent=new Intl.NumberFormat(lang).format(info.current);
 $('dailyResultStreakLabel').textContent=copy[2];
 renderDailyWeek($('dailyResultWeek'),info);
}
function renderPuzzleResult(s){
 const root=$('puzzleResultModal'),won=!s.failed,daily=s.dailyDay!=null,entry=proceduralStore.ledger[s.p.id],copy=dailyResultCopy[lang]||dailyResultCopy.en;
 // Rating is the already-settled attempt, not a new result. Practice retries
 // have no rating delta, even if the position has an earlier ledger entry.
 const rated=!!s.ratedEligible&&s.ratedSettled&&!!entry;
 root.dataset.daily=String(daily);root.dataset.outcome=won?(daily?'win':s.assisted||s.rewardedHintUsed?'assisted':'win'):'loss';
 $('puzzleResultTitle').textContent=won?(daily?copy[0]:s.assisted||s.rewardedHintUsed?pz(s.message==='shown'?'shown':'assisted'):pz('correct')):(failureWords[lang]||failureWords.en).failed;
 $('puzzleResultGlyph').setAttribute('d',won?(daily?'M12 24l8 8 16-17':'M10 13L17 21L24 8L31 21L38 13L34 32H14Z M14 38H34'):'M15 15L33 33M33 15L15 33');
 $('puzzleResultMeta').textContent=daily&&won?copy[1]:variants[s.p.mode].title+' · '+t(s.p.turn===1?'attack':'defend');
 $('dailyResultStreak').hidden=!daily;if(daily)renderDailyResultStreak();
 $('puzzleResultRating').hidden=true;$('puzzleResultUnrated').hidden=true;$('puzzleResultUnrated').textContent=puzzleResultWord('unrated');
 $('puzzleResultRatingLabel').textContent=prw('rating');
 $('puzzleResultBefore').textContent=rated?entry.before:'';$('puzzleResultAfter').textContent=rated?entry.after:'';
 const delta=$('puzzleResultDelta');delta.textContent=rated?ratingSign(entry.delta):'';delta.className=rated?(entry.delta>0?'statWin':entry.delta<0?'statLoss':'statDraw'):'';
 $('puzzleResultNext').textContent=daily?dw(6):pw('next');$('puzzleResultNext').hidden=false;$('puzzleResultHome').hidden=daily;$('puzzleResultRetry').textContent=pz('retry');$('puzzleResultRetry').hidden=daily||won;
 root.querySelector('.resultButtons').hidden=false;
 $('puzzleResultHome').textContent=puzzleResultWord('home');$('puzzleResultClose').setAttribute('aria-label',rt('inspect'));$('puzzleResultClose').title=rt('inspect');
}
function openPuzzleResult(){
 const s=puzzleSession;if(!s?.procedural||!s.finished||s.locked)return;
 renderPuzzleResult(s);$('puzzleResultModal').hidden=false;$('puzzlePlayView').inert=true;$('puzzleMatchHeader').inert=true;$('puzzleResultNext').focus({preventScroll:true});
}
function closePuzzleResult(focus=true){
 if(adsInterstitialPending)return;
 const root=$('puzzleResultModal'),wasOpen=!root.hidden;root.hidden=true;$('puzzlePlayView').inert=false;$('puzzleMatchHeader').inert=false;
 if(wasOpen&&focus&&puzzleSession?.finished)$('puzzleResultReopen').focus({preventScroll:true});
}
function showPuzzleWrong(){
 const s=puzzleSession;if(!s)return;
 $('puzzleWrongTitle').textContent=ww('title');$('puzzleWrongText').textContent=ww('text');$('puzzleWrongRetry').textContent=pz('retry');$('puzzleWrongSolution').textContent=pz('hint');$('puzzleWrongSkip').textContent=ww('skip');$('puzzleWrongSkip').hidden=!s.tactical;
 $('puzzlePlayView').inert=true;$('puzzleWrongDialog').hidden=false;$('puzzleWrongRetry').focus({preventScroll:true});
}
function hidePuzzleWrong(){
 $('puzzleWrongDialog').hidden=true;$('puzzlePlayView').inert=false;
 if(puzzleSession?.message==='wrong')puzzleSession.message='';
}
function initPuzzles(){
 $('puzzleResultClose').onclick=()=>closePuzzleResult();$('puzzleResultModal').onclick=ev=>{if(ev.target===$('puzzleResultModal'))closePuzzleResult()};$('puzzleResultReopen').onclick=openPuzzleResult;$('puzzleResultNext').onclick=puzzleNext;$('puzzleResultRetry').onclick=()=>{const s=puzzleSession;if(s?.finished&&s.failed){closePuzzleResult(false);puzzleRestart(s)}};$('puzzleResultHome').onclick=()=>{closePuzzleResult(false);puzzleBack()};
 $('puzzleWrongRetry').onclick=()=>{hidePuzzleWrong();if(puzzleSession)renderPuzzle()};
 $('puzzleWrongSolution').onclick=()=>{hidePuzzleWrong();adsRequestHint()};
 $('puzzleWrongSkip').onclick=()=>{const s=puzzleSession;hidePuzzleWrong();if(s?.dailyDay!=null){leaveDailyPuzzle();return}if(s?.procedural){puzzleSession=null;puzzleArea='hub';renderPuzzleHub();startProcedural()}else if(s?.tactical)nextTactic(s.p.id)};

 $('puzzleOpen').onclick=openPuzzles;$('navGames').onclick=()=>{if(!$('puzzlePage').hidden)closePuzzles()};$('puzzleBack').onclick=puzzleBack;
 $('puzzleRestart').onclick=()=>{if(puzzleSession&&!puzzleSession.finished&&!puzzleSession.locked)puzzleRestart(puzzleSession)};$('puzzleSolution').onclick=adsRequestHint;$('puzzleRetry').onclick=()=>{if(puzzleSession)puzzleRestart(puzzleSession)};$('puzzleNext').onclick=puzzleNext;
 $('puzzleFinish').onclick=()=>{const s=puzzleSession;if(s?.path.length&&!s.locked)puzzleSubmit(s.path)};
 initProcedural();syncPuzzleLabels();syncBottomNav();
}
