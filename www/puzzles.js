// Offline practice collection. No normal-game results or rating mutations.
const PUZZLE_KEY='tafl.puzzles.v1';
const puzzleWords={
 en:{title:'Puzzles',solved:'Solved',all:'All games',practice:'Practice tactics',escape:'Escape with the king',king:'Capture the king',capture:'Capture a piece',double:'Capture at least two pieces',force:'Win in two turns',one:'Find the move',two:'Find a forced win in two of your turns',turn:'Your turn',hint:'Hint',solution:'Show solution',retry:'Try again',next:'Next puzzle',correct:'Solved!',wrong:'Not the solution. Try another move.',invalid:'That move is not allowed.',choose:'Choose a piece',assisted:'Solved with help',shown:'Solution shown',finish:'Finish move',none:'No puzzles here yet',back:'Back',again:'Replay',progress:'Solved without help',allDone:'Collection completed',list:'All puzzles',filter:'Game variant',reply:'Opponent replies…',saveError:'Progress could not be saved.'},
 ru:{title:'Головоломки',solved:'Решено',all:'Все игры',practice:'Тренировка тактики',escape:'Выведи короля',king:'Захвати короля',capture:'Захвати фигуру',double:'Захвати минимум две фигуры',force:'Победа за два хода',one:'Найди нужный ход',two:'Гарантируй победу за два своих хода',turn:'Твой ход',hint:'Подсказка',solution:'Показать решение',retry:'Попробовать снова',next:'Следующая задача',correct:'Решено!',wrong:'Это не решение. Попробуй другой ход.',invalid:'Так ходить нельзя.',choose:'Выбери фигуру',assisted:'Решено с помощью',shown:'Решение показано',finish:'Завершить ход',none:'Здесь пока нет задач',back:'Назад',again:'Повторить',progress:'Решено без помощи',allDone:'Коллекция пройдена',list:'Все задачи',filter:'Разновидность',reply:'Ход соперника…',saveError:'Не удалось сохранить прогресс.'},
 es:{title:'Problemas',solved:'Resueltos',all:'Todos los juegos',practice:'Practicá táctica',escape:'Escapá con el rey',king:'Capturá al rey',capture:'Capturá una ficha',double:'Capturá al menos dos fichas',force:'Ganá en dos turnos',one:'Encontrá la jugada',two:'Encontrá una victoria forzada en dos turnos propios',turn:'Tu turno',hint:'Pista',solution:'Ver solución',retry:'Intentar otra vez',next:'Siguiente problema',correct:'¡Resuelto!',wrong:'No es la solución. Probá otra jugada.',invalid:'Esa jugada no está permitida.',choose:'Elegí una ficha',assisted:'Resuelto con ayuda',shown:'Solución mostrada',finish:'Terminar jugada',none:'Todavía no hay problemas acá',back:'Volver',again:'Repetir',progress:'Resueltos sin ayuda',allDone:'Colección completada',list:'Todos los problemas',filter:'Variante',reply:'Jugada del rival…',saveError:'No se pudo guardar el progreso.'}
};
const pz=k=>(puzzleWords[lang]||puzzleWords.en)[k];
function puzzleProgress(){try{const raw=JSON.parse(localStorage.getItem(PUZZLE_KEY)||'{}');return Object.fromEntries(Object.entries(raw||{}).filter(([id,v])=>PUZZLE_DATA.some(p=>p.id===id)&&v&&['solved','assisted'].includes(v.status)))}catch{return {}}}
let puzzleFilter='all',puzzleSession=null,puzzleTimer=null;
const puzzleCollection=()=>PUZZLE_DATA.filter(p=>puzzleFilter==='all'||p.mode===puzzleFilter);
function syncPuzzleLabels(){$('puzzleOpen').textContent=pz('title');$('puzzleOpen').title=pz('practice');if(!$('puzzlePage').hidden){if(puzzleSession)renderPuzzle();else renderPuzzleList()}}
function openPuzzles(){puzzleSession=null;$('puzzlePage').hidden=false;$('menu').inert=true;renderPuzzleList();$('puzzleBack').focus({preventScroll:true})}
function clearPuzzleTimer(){if(puzzleTimer!==null){clearTimeout(puzzleTimer);puzzleTimer=null}}
function closePuzzles(){clearPuzzleTimer();puzzleSession=null;$('puzzlePage').hidden=true;$('menu').inert=false;$('puzzleOpen').focus({preventScroll:true})}
function puzzleBack(){if(puzzleSession){clearPuzzleTimer();puzzleSession=null;renderPuzzleList()}else closePuzzles()}
function renderPuzzleList(){
 $('puzzleTitle').textContent=pz('title');$('puzzleBack').setAttribute('aria-label',pz('back'));$('puzzleListView').hidden=false;$('puzzlePlayView').hidden=true;
 const progress=puzzleProgress(),list=puzzleCollection(),solved=list.filter(p=>progress[p.id]?.status==='solved').length;
 $('puzzleListProgress').textContent=pz('progress')+' · '+solved+' / '+list.length;$('puzzleFilterLabel').textContent=pz('filter');$('puzzleFilterValue').textContent=puzzleFilter==='all'?pz('all'):variants[puzzleFilter].title;
 const root=$('puzzleList');root.replaceChildren();for(const p of list){
  const row=document.createElement('button'),left=document.createElement('span'),title=document.createElement('strong'),meta=document.createElement('small'),state=document.createElement('span');
  row.type='button';row.className='puzzleRow';row.dataset.puzzle=p.id;title.textContent=pz(p.kind);meta.textContent=variants[p.mode].title+' · '+t(p.turn===1?'attack':'defend');left.append(title,meta);
  state.className='puzzleRowState';state.textContent=progress[p.id]?.status==='solved'?'✓':progress[p.id]?.status==='assisted'?'◐':'›';state.setAttribute('aria-label',progress[p.id]?.status==='solved'?pz('solved'):progress[p.id]?.status==='assisted'?pz('assisted'):pz('one'));row.append(left,state);row.onclick=()=>startPuzzle(p.id);root.append(row)
 }
 if(!list.length)root.textContent=pz('none');
}
function startPuzzle(id){
 const p=PUZZLE_DATA.find(x=>x.id===id);if(!p)return;clearPuzzleTimer();
 const e=Engine(p.mode,2),g=puzzleState(p,e);puzzleSession={p,e,g,remaining:p.depth,solutions:p.solutions.map(m=>m.slice()),selected:-1,path:[],hint:false,assisted:false,finished:false,locked:false,message:'',last:[],cap:[]};renderPuzzle();
}
function markPuzzle(s,shown=false){
 s.finished=true;s.locked=false;s.selected=-1;s.path=[];s.hint=false;s.message=shown?'shown':s.assisted?'assisted':'correct';
 const progress=puzzleProgress();if(progress[s.p.id]?.status!=='solved')progress[s.p.id]={status:shown||s.assisted?'assisted':'solved',at:Date.now()};
 try{localStorage.setItem(PUZZLE_KEY,JSON.stringify(progress))}catch{s.message='saveError'}
 renderPuzzle();
}
function puzzleSubmit(m,shown=false){
 const s=puzzleSession;if(!s||s.finished||s.locked)return;
 const {p,e,g}=s;const ok=s.solutions.some(a=>a.join()===m.join());
 if(!ok){s.selected=-1;s.path=[];s.hint=false;s.message='wrong';renderPuzzle();return}
 const q=e.record(g,m);s.g=q;s.selected=-1;s.path=[];s.hint=false;s.last=q.last;s.cap=q.cap;s.message='';
 if(puzzleGoal(p,e,g,q)){markPuzzle(s,shown);return}
 s.remaining--;s.locked=true;s.message='reply';renderPuzzle();
 const reply=puzzleReply(p,e,q,s.remaining);if(!reply)throw Error('Missing puzzle reply');
 puzzleTimer=setTimeout(()=>{puzzleTimer=null;if(puzzleSession!==s)return;s.g=reply.q;s.last=reply.q.last;s.cap=reply.q.cap;s.solutions=reply.solutions;s.locked=false;s.message='';if(s.g.win===p.turn){markPuzzle(s,shown);return}renderPuzzle();if(shown)puzzleReveal()},shown?300:450);
}
function puzzleClick(i){
 const s=puzzleSession;if(!s||s.finished||s.locked)return;
 const {e,g}=s,from=s.path.at(-1)??s.selected,b=s.path.length?e.apply(g.b,s.path).b:g.b;
 if(!s.path.length&&e.S[b[i]]===s.p.turn){s.selected=i;s.message='';renderPuzzle();return}
 if(from<0){s.message='choose';renderPuzzle();return}
 const path=s.path.length?[...s.path,i]:[from,i],legal=e.moves(g.b,g.turn).filter(m=>path.every((x,j)=>m[j]===x));
 if(!legal.length){s.message='invalid';renderPuzzle();return}
 if(legal.some(m=>m.length>path.length)){s.path=path;s.selected=i;s.message='';renderPuzzle();return}
 puzzleSubmit(path)
}
function puzzleReveal(){const s=puzzleSession;if(!s||s.finished||s.locked)return;s.assisted=true;s.path=[];s.selected=-1;const m=s.solutions[0];if(m)puzzleSubmit(m,true)}
function puzzleNext(){const s=puzzleSession,list=puzzleCollection();if(!s)return;const progress=puzzleProgress(),index=list.findIndex(p=>p.id===s.p.id),next=[...list.slice(index+1),...list.slice(0,index)].find(p=>progress[p.id]?.status!=='solved');if(next)startPuzzle(next.id);else puzzleBack()}
function renderPuzzle(){
 const s=puzzleSession;if(!s)return;const {p,e,g}=s;$('puzzleTitle').textContent=pz('title');$('puzzleListView').hidden=true;$('puzzlePlayView').hidden=false;$('puzzleBack').setAttribute('aria-label',pz('back'));
 $('puzzleVariant').textContent=variants[p.mode].title+' · '+t(p.turn===1?'attack':'defend');$('puzzleTask').textContent=pz(p.kind);$('puzzleInstruction').textContent=pz(p.depth===2?'two':'one');
 const b=s.path.length?e.apply(g.b,s.path).b:g.b,board=$('puzzleBoard'),from=s.path.at(-1)??s.selected;
 const legal=!s.finished&&!s.locked&&from>=0?e.moves(g.b,g.turn).filter(m=>s.path.length?s.path.every((x,j)=>m[j]===x):m[0]===from):[];
 const targets=legal.map(m=>m[s.path.length||1]).filter(Number.isInteger);
 board.style.gridTemplateColumns='repeat('+e.n+',minmax(0,1fr))';
 if(board.children.length!==e.L){board.replaceChildren();for(let i=0;i<e.L;i++){const cell=document.createElement('button');cell.type='button';cell.dataset.cell=String(i);cell.onclick=()=>puzzleClick(i);board.append(cell)}}
 const hinted=s.hint?s.solutions.find(m=>s.path.length?s.path.every((x,j)=>m[j]===x):m[0]===from)||s.solutions[0]:null;
 const mark=hinted?(s.path.length?hinted[s.path.length]:from===hinted[0]?hinted[1]:hinted[0]):-1;
 b.forEach((v,i)=>{const c=board.children[i];c.className='sq '+((i%e.n+Math.floor(i/e.n))%2?'alt ':'')+(e.goal(i)?'goal ':'')+(e.restricted(i)?'restricted ':'')+(s.last.includes(i)?'last ':'')+(s.selected===i?'sel ':'')+(s.cap.includes(i)?'cap ':'')+(mark===i?'tutorialTarget':'');c.setAttribute('aria-label',e.name(i));c.disabled=s.finished||s.locked;c.innerHTML=squareIcon(e,i)+(v?'<span class="piece '+pieceClass(v)+'">'+pieceIcon(v)+'</span>':targets.includes(i)?'<span class="dot"></span>':'')});
 $('puzzleFeedback').textContent=pz(s.message||'turn');$('puzzleFeedback').className=s.finished?'puzzleCorrect':s.message==='wrong'?'puzzleWrong':'';
 for(const [id,key] of [['puzzleHint','hint'],['puzzleSolution','solution'],['puzzleRetry','retry'],['puzzleNext','next'],['puzzleFinish','finish']])$(id).textContent=pz(key);
 $('puzzleHint').hidden=s.finished;$('puzzleSolution').hidden=s.finished;$('puzzleHint').disabled=s.locked;$('puzzleSolution').disabled=s.locked;
 $('puzzleRetry').hidden=!s.finished;$('puzzleNext').hidden=!s.finished;$('puzzleFinish').hidden=!s.path.length||s.locked||s.finished;$('puzzleFinish').disabled=!legal.some(m=>m.length===s.path.length);
}
function initPuzzles(){
 $('puzzleOpen').onclick=openPuzzles;$('puzzleBack').onclick=puzzleBack;
 $('puzzleFilter').onclick=()=>openChoicePicker(pz('filter'),$('puzzleFilter'),[{value:'all',label:pz('all')},...builtinModes.map(k=>({value:k,label:variants[k].title}))],puzzleFilter,k=>{puzzleFilter=k;renderPuzzleList()});
 $('puzzleHint').onclick=()=>{const s=puzzleSession;if(!s||s.locked||s.finished)return;s.assisted=true;s.hint=true;s.selected=-1;s.path=[];s.message='';renderPuzzle()};
 $('puzzleSolution').onclick=puzzleReveal;$('puzzleRetry').onclick=()=>startPuzzle(puzzleSession.p.id);$('puzzleNext').onclick=puzzleNext;
 $('puzzleFinish').onclick=()=>{const s=puzzleSession;if(s?.path.length&&!s.locked)puzzleSubmit(s.path)};
 syncPuzzleLabels();
}
