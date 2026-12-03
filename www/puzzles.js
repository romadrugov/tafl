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
const TACTICS_KEY='tafl.tactics.v1',TACTICS_DATA=[...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA];
const tacticsWords={
 en:{eyebrow:'TACTICAL CHALLENGES',title:'Find the best move',desc:'Real positions. Discover the winning tactic or the only way to stay in the game.',total:'Puzzles',solved:'Solved without help',start:'Start solving',resume:'Keep solving',review:'Review puzzles',training:'Training path',trainingDesc:'Five guided levels to learn the patterns',instruction:'Find the best move. Your opponent will respond automatically.',practice:'Tactical puzzles',escape:'King escape',kingHunt:'King capture',terminal:'Winning move',combination:'Forced victory',defense:'Only move avoiding immediate defeat',retry:'Try again',next:'Next puzzle',completed:'Collection completed!',turns:'player turns'},
 ru:{eyebrow:'ТАКТИЧЕСКИЕ ИСПЫТАНИЯ',title:'Найди лучший ход',desc:'Реальные позиции. Найди выигрышную комбинацию или единственный способ остаться в игре.',total:'Задач',solved:'Решено без помощи',start:'Решать задачи',resume:'Продолжить решение',review:'Повторить задачи',training:'Путь к мастерству',trainingDesc:'Пять обучающих уровней для освоения тактики',instruction:'Найди лучший ход. Соперник ответит автоматически.',practice:'Тактические задачи',escape:'Побег короля',kingHunt:'Захват короля',terminal:'Победный ход',combination:'Гарантированная победа',defense:'Единственный ход, спасающий от немедленного поражения',retry:'Попробовать снова',next:'Следующая задача',completed:'Коллекция пройдена!',turns:'своих ходов'},
 es:{eyebrow:'DESAFÍOS TÁCTICOS',title:'Encontrá la mejor jugada',desc:'Posiciones reales. Descubrí la combinación ganadora o la única forma de evitar la derrota inmediata.',total:'Problemas',solved:'Resueltos sin ayuda',start:'Resolver problemas',resume:'Seguir resolviendo',review:'Repasar problemas',training:'Camino a la maestría',trainingDesc:'Cinco niveles guiados para aprender táctica',instruction:'Encontrá la mejor jugada. El rival responde automáticamente.',practice:'Problemas tácticos',escape:'Escape del rey',kingHunt:'Captura del rey',terminal:'Jugada ganadora',combination:'Victoria forzada',defense:'Única jugada que evita la derrota inmediata',retry:'Intentar otra vez',next:'Siguiente problema',completed:'¡Colección completada!',turns:'turnos propios'}
};
const tz=k=>(tacticsWords[lang]||tacticsWords.en)[k];
function tacticsProgress(){try{const raw=JSON.parse(localStorage.getItem(TACTICS_KEY)||'{}');return Object.fromEntries(Object.entries(raw||{}).filter(([id,v])=>TACTICS_DATA.some(p=>p.id===id)&&v&&['solved','assisted'].includes(v.status)))}catch{return {}}}
// A finite, reproducible mixed queue; no rating or difficulty claim yet.
function tacticsQueue(){
 const one=TACTICS_DATA.filter(p=>p.depth===1&&p.kind!=='defense'),two=TACTICS_DATA.filter(p=>p.depth===2),defense=TACTICS_DATA.filter(p=>p.kind==='defense'),three=TACTICS_DATA.filter(p=>p.depth===3);
 const buckets=[one,two,defense,three],order=[0,0,1,0,2,0,1,0,0,3],result=[];
 while(buckets.some(a=>a.length))for(const n of order){if(buckets[n].length)result.push(buckets[n].shift())}
 return result;
}
let puzzleArea='hub',puzzleLevel=null,puzzleSession=null,puzzleTimer=null;
const journeyState=()=>puzzleJourney(PUZZLE_DATA,puzzleProgress());
const journeyIcon=(kind)=>({
 capture:'<path d="M5 6h14v12H5z"/><circle cx="12" cy="12" r="3"/><path d="M2 12h4m12 0h4"/>',
 escape:'<path d="M4 20V4h16v16M8 20v-7h8v7M12 10V3m-3 3 3-3 3 3"/>',
 king:'<path d="m4 7 4 4 4-7 4 7 4-4-2 12H6zM6 22h12"/>',
 double:'<path d="m5 4 6 8-6 8m8-16 6 8-6 8"/>',
 force:'<path d="m12 2 2.7 6.4 7 .6-5.3 4.6 1.6 6.9-6-3.6-6 3.6 1.6-6.9L2.3 9l7-.6z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
 check:'<path d="m5 12 4 4 10-10"/>'
})[kind];
const journeySvg=kind=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+journeyIcon(kind)+'</svg>';
function syncBottomNav(){
 const active=!$('puzzlePage').hidden,nav=$('bottomNav');
 nav.hidden=active?puzzleArea!=='hub'||!!puzzleSession:stage!=='gallery'||!$('game').hidden;
 for(const [id,on] of [['navGames',!active],['puzzleOpen',active]]){const b=$(id);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
}
function syncPuzzleLabels(){
 $('navGamesLabel').textContent=jw('games');$('navPuzzlesLabel').textContent=pz('title');$('bottomNav').setAttribute('aria-label',jw('games')+' / '+pz('title'));
 if(!$('puzzlePage').hidden){if(puzzleSession)renderPuzzle();else if(puzzleArea==='hub')renderPuzzleHub();else if(puzzleLevel!==null)renderPuzzleList();else renderJourney()}
}
function openPuzzles(){
 if(!$('puzzlePage').hidden){if(puzzleLevel===null&&!puzzleSession)return;return}
 if(stage!=='gallery'||!$('game').hidden)return;
 puzzleSession=null;puzzleLevel=null;puzzleArea='hub';$('puzzlePage').hidden=false;$('puzzlePage').append($('bottomNav'));document.querySelector('main').inert=true;renderPuzzleHub();$('puzzleOpen').focus({preventScroll:true})
}
function clearPuzzleTimer(){if(puzzleTimer!==null){clearTimeout(puzzleTimer);puzzleTimer=null}cancelBoardMotion()}
function closePuzzles(){
 clearPuzzleTimer();puzzleSession=null;puzzleLevel=null;puzzleArea='hub';$('puzzlePage').hidden=true;document.querySelector('main').append($('bottomNav'));document.querySelector('main').inert=false;syncBottomNav();$('navGames').focus({preventScroll:true})
}
function puzzleBack(){
 if(puzzleSession){clearPuzzleTimer();const tactical=puzzleSession.tactical;puzzleSession=null;if(tactical){puzzleArea='hub';renderPuzzleHub()}else renderPuzzleList()}
 else if(puzzleLevel!==null){puzzleLevel=null;renderJourney()}
 else if(puzzleArea==='training'){puzzleArea='hub';renderPuzzleHub()}
 else closePuzzles()
}
function showPuzzleView(view){
 for(const [id,on] of [['puzzleHubView',view==='hub'],['puzzleJourneyView',view==='journey'],['puzzleListView',view==='list'],['puzzlePlayView',view==='play']])$(id).hidden=!on;
 $('puzzleTitle').textContent=pz('title');$('puzzleBack').hidden=view==='hub';$('puzzleBack').setAttribute('aria-label',pz('back'));syncBottomNav();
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
  status.className='journeyStageStatus';status.textContent=s.complete?'★':s.solved+'/'+s.total;
  row.append(node,info,status);row.onclick=()=>openPuzzleLevel(s.index);root.append(row);
 }
}
function renderPuzzleHub(){
 puzzleArea='hub';puzzleLevel=null;showPuzzleView('hub');const progress=tacticsProgress(),solved=TACTICS_DATA.filter(p=>progress[p.id]?.status==='solved').length,j=journeyState();
 $('tacticsEyebrow').textContent=tz('eyebrow');$('tacticsTitle').textContent=tz('title');$('tacticsDescription').textContent=tz('desc');$('tacticsTotal').textContent=String(TACTICS_DATA.length);$('tacticsTotalLabel').textContent=tz('total');$('tacticsSolved').textContent=String(solved);$('tacticsSolvedLabel').textContent=tz('solved');$('tacticsStart').textContent=solved===TACTICS_DATA.length?tz('review'):solved?tz('resume'):tz('start');$('trainingTitle').textContent=tz('training');$('trainingDescription').textContent=tz('trainingDesc');$('trainingProgress').textContent=j.medals+' / '+j.stages.length+' · '+j.solved+' / '+j.total;
}
function startTactic(id){
 const p=TACTICS_DATA.find(x=>x.id===id);if(!p||$('puzzlePage').hidden)return false;clearPuzzleTimer();puzzleArea='tactics';puzzleLevel=null;const e=Engine(p.mode,2),g=puzzleState(p,e);puzzleSession={p,e,g,remaining:p.depth,solutions:p.solutions.map(m=>m.slice()),tree:p.tree||null,tactical:true,selected:-1,path:[],hint:false,assisted:false,finished:false,locked:false,message:'',last:[],cap:[],stageCompleted:false};renderPuzzle();return true;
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
  state.className='puzzleRowState';state.textContent=progress[p.id]?.status==='solved'?'✓':progress[p.id]?.status==='assisted'?'◐':'›';state.setAttribute('aria-label',progress[p.id]?.status==='solved'?pz('solved'):progress[p.id]?.status==='assisted'?pz('assisted'):pz('one'));row.append(number,left,state);row.onclick=()=>startPuzzle(p.id);root.append(row)
 }
}
function startPuzzle(id){
 const p=PUZZLE_DATA.find(x=>x.id===id);if(!p)return false;const index=puzzleStageFor(p),s=journeyState().stages[index];if(!s?.unlocked||puzzleLevel!==index)return false;clearPuzzleTimer();
 const e=Engine(p.mode,2),g=puzzleState(p,e);puzzleSession={p,e,g,remaining:p.depth,solutions:p.solutions.map(m=>m.slice()),selected:-1,path:[],hint:false,assisted:false,finished:false,locked:false,message:'',last:[],cap:[],stageCompleted:false};renderPuzzle();return true
}
function markPuzzle(s,shown=false){
 s.finished=true;s.locked=false;s.selected=-1;s.path=[];s.hint=false;s.message=shown?'shown':s.assisted?'assisted':'correct';
 const before=s.tactical?false:journeyState().stages[puzzleLevel].complete,progress=s.tactical?tacticsProgress():puzzleProgress();if(progress[s.p.id]?.status!=='solved')progress[s.p.id]={status:shown||s.assisted?'assisted':'solved',at:Date.now()};
 try{localStorage.setItem(s.tactical?TACTICS_KEY:PUZZLE_KEY,JSON.stringify(progress))}catch{s.message='saveError'}
 s.stageCompleted=!s.tactical&&!before&&journeyState().stages[puzzleLevel].complete;renderPuzzle();
}
async function puzzleSubmit(m,shown=false){
 const s=puzzleSession;if(!s||s.finished||s.locked)return;
 const {p,e,g}=s;const ok=s.solutions.some(a=>a.join()===m.join());
 if(!ok){s.selected=-1;s.path=[];s.hint=false;s.message='wrong';renderPuzzle();return}
 const partial=s.path.slice(),previous=partial.length?{...g,b:e.apply(g.b,partial).b}:g;
 const q=e.record(g,m);s.g=q;s.selected=-1;s.path=[];s.hint=false;s.last=q.last;s.cap=q.cap;s.message='';s.locked=true;
 const finished=puzzleGoal(p,e,g,q);if(!finished)s.message='reply';renderPuzzle();tone(finished?'end':q.cap.length?'capture':'move');
 // Use the same animation and sound as an ordinary game, with a session
 // guard so leaving/replaying cannot advance an obsolete puzzle.
 const motion=partial.length&&m.length>partial.length?{...q,last:[m.at(-2),m.at(-1)]}:partial.length?{...q,last:[]}:q;
 await animateBoardMove(previous,motion,$('puzzleBoard'));if(puzzleSession!==s)return;
 if(finished){markPuzzle(s,shown);return}
 s.remaining--;
 const branch=s.tactical?s.tree?.[m.join()]:null;
 const reply=s.tactical?(branch?.reply?{m:branch.reply,q:e.record(q,branch.reply),solutions:branch.solutions}:null):puzzleReply(p,e,q,s.remaining);if(!reply)throw Error('Missing puzzle reply');if(s.tactical)s.tree=branch.tree;
 puzzleTimer=setTimeout(async()=>{puzzleTimer=null;if(puzzleSession!==s)return;s.g=reply.q;s.last=reply.q.last;s.cap=reply.q.cap;s.solutions=reply.solutions;s.message='';renderPuzzle();tone(reply.q.cap.length?'capture':'move');await animateBoardMove(q,reply.q,$('puzzleBoard'));if(puzzleSession!==s)return;s.locked=false;if(s.g.win===p.turn){markPuzzle(s,shown);return}renderPuzzle();if(shown)puzzleReveal()},shown?300:450);
}
function puzzleClick(i){
 const s=puzzleSession;if(!s||s.finished||s.locked)return;
 const {e,g}=s,from=s.path.at(-1)??s.selected,b=s.path.length?e.apply(g.b,s.path).b:g.b;
 // Match normal game input: tap again to deselect, tap another friendly
 // piece to switch, ignore invalid destinations, lock a Berserk chain.
 if(!s.path.length&&e.S[b[i]]===s.p.turn){s.selected=s.selected===i?-1:i;s.message='';renderPuzzle();return}
 if(from<0||!(s.path.length?e.continuations(b,from):e.dest(b,from)).includes(i))return;
 const path=s.path.length?[...s.path,i]:[from,i],r=e.apply(g.b,path);
 if(e.berserk&&!r.win&&r.cap.length&&e.continuations(r.b,i).length){s.path=path;s.selected=i;s.message='';tone('capture');renderPuzzle();return}
 puzzleSubmit(path)
}
function puzzleReveal(){const s=puzzleSession;if(!s||s.finished||s.locked)return;s.assisted=true;s.path=[];s.selected=-1;const m=s.solutions[0];if(m)puzzleSubmit(m,true)}
function puzzleNext(){
 const s=puzzleSession;if(!s?.finished)return;if(s.tactical){nextTactic(s.p.id);return}
 const j=journeyState(),level=j.stages[puzzleLevel],progress=puzzleProgress();
 if(level.complete){if(!j.complete&&puzzleLevel<j.stages.length-1&&j.stages[puzzleLevel+1].unlocked){openPuzzleLevel(puzzleLevel+1);return}clearPuzzleTimer();puzzleSession=null;puzzleLevel=null;renderJourney();return}
 const index=level.tasks.findIndex(p=>p.id===s.p.id),next=[...level.tasks.slice(index+1),...level.tasks.slice(0,index+1)].find(p=>progress[p.id]?.status!=='solved');
 if(next)startPuzzle(next.id);else puzzleBack()
}
function renderPuzzle(){
 const s=puzzleSession;if(!s)return;const {p,e,g}=s;showPuzzleView('play');const journey=journeyState(),level=s.tactical?null:journey.stages[puzzleLevel],progress=s.tactical?tacticsProgress():puzzleProgress();
 const steps=$('puzzleTaskSteps');steps.replaceChildren();steps.hidden=s.tactical;
 if(s.tactical){$('puzzleStageLabel').textContent=tz('practice');$('puzzleTaskCounter').textContent=Object.values(progress).filter(v=>v.status==='solved').length+' / '+TACTICS_DATA.length;}
 else{$('puzzleStageLabel').textContent=jw('level')+' '+(level.index+1)+' · '+jw('stages')[level.index];$('puzzleTaskCounter').textContent=(level.tasks.findIndex(x=>x.id===p.id)+1)+' / '+level.total;for(const task of level.tasks){const step=document.createElement('i');step.className=progress[task.id]?.status==='solved'?'solved':task.id===p.id?'current':'';steps.append(step)}}
 $('puzzleVariant').textContent=variants[p.mode].title+' · '+t(p.turn===1?'attack':'defend');$('puzzleTask').textContent=s.tactical?tz('title'):pz(p.kind);$('puzzleInstruction').textContent=s.tactical?(s.finished?tz(p.theme)+(p.depth>1?' · '+p.depth+' '+tz('turns'):''):tz('instruction')):pz(p.depth===2?'two':'one');
 const b=s.path.length?e.apply(g.b,s.path).b:g.b,board=$('puzzleBoard'),from=s.path.at(-1)??s.selected;
 const legal=!s.finished&&!s.locked&&from>=0?e.moves(g.b,g.turn).filter(m=>s.path.length?s.path.every((x,j)=>m[j]===x):m[0]===from):[];
 const targets=!s.finished&&!s.locked&&from>=0?(s.path.length?e.continuations(b,from):e.dest(b,from)):[];
 board.style.gridTemplateColumns='repeat('+e.n+',minmax(0,1fr))';
 if(board.children.length!==e.L){board.replaceChildren();for(let i=0;i<e.L;i++){const cell=document.createElement('button');cell.type='button';cell.dataset.cell=String(i);cell.onclick=()=>puzzleClick(i);board.append(cell)}}
 const hinted=s.hint?s.solutions.find(m=>s.path.length?s.path.every((x,j)=>m[j]===x):m[0]===from)||s.solutions[0]:null;
 const mark=hinted?(s.path.length?hinted[s.path.length]:from===hinted[0]?hinted[1]:hinted[0]):-1;
 b.forEach((v,i)=>{const c=board.children[i];c.className='sq '+((i%e.n+Math.floor(i/e.n))%2?'alt ':'')+(e.goal(i)?'goal ':'')+(e.restricted(i)?'restricted ':'')+(s.last.includes(i)?'last ':'')+(s.selected===i?'sel ':'')+(s.cap.includes(i)?'cap ':'')+(mark===i?'tutorialTarget':'');c.setAttribute('aria-label',e.name(i));c.disabled=s.finished||s.locked;c.innerHTML=squareIcon(e,i)+(v?'<span class="piece '+pieceClass(v)+'">'+pieceIcon(v)+'</span>':targets.includes(i)?'<span class="dot"></span>':'')});
 $('puzzleFeedback').textContent=pz(s.message||'turn');$('puzzleFeedback').className=s.finished?'puzzleCorrect':s.message==='wrong'?'puzzleWrong':'';
 for(const [id,key] of [['puzzleHint','hint'],['puzzleSolution','solution'],['puzzleRetry','retry'],['puzzleNext','next'],['puzzleFinish','finish']])$(id).textContent=pz(key);
 $('puzzleHint').hidden=s.finished;$('puzzleSolution').hidden=s.finished;$('puzzleHint').disabled=s.locked;$('puzzleSolution').disabled=s.locked;
 $('puzzleStageReward').hidden=!s.stageCompleted;$('puzzleRewardTitle').textContent=journey.complete?jw('finished'):jw('complete');$('puzzleRewardText').textContent=journey.complete?jw('all'):jw('reward');if(s.finished&&level?.complete)$('puzzleNext').textContent=journey.complete||puzzleLevel===PUZZLE_STAGES.length-1?jw('path'):jw('nextLevel');
 $('puzzleRetry').hidden=!s.finished;$('puzzleNext').hidden=!s.finished;$('puzzleFinish').hidden=!s.path.length||s.locked||s.finished;$('puzzleFinish').disabled=!legal.some(m=>m.length===s.path.length);
}
function initPuzzles(){
 $('tacticsStart').onclick=()=>nextTactic();$('trainingOpen').onclick=()=>renderJourney();$('puzzleOpen').onclick=openPuzzles;$('navGames').onclick=()=>{if(!$('puzzlePage').hidden)closePuzzles()};$('puzzleBack').onclick=puzzleBack;
 $('puzzleHint').onclick=()=>{const s=puzzleSession;if(!s||s.locked||s.finished)return;s.assisted=true;s.hint=true;s.selected=-1;s.path=[];s.message='';renderPuzzle()};
 $('puzzleSolution').onclick=puzzleReveal;$('puzzleRetry').onclick=()=>{const s=puzzleSession;if(s?.tactical)startTactic(s.p.id);else if(s)startPuzzle(s.p.id)};$('puzzleNext').onclick=puzzleNext;
 $('puzzleFinish').onclick=()=>{const s=puzzleSession;if(s?.path.length&&!s.locked)puzzleSubmit(s.path)};
 syncPuzzleLabels();syncBottomNav();
}
