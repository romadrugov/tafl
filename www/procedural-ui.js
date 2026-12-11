// Ranked endless mode: verified generation, cumulative points and adaptive skill.
// Only verified outputs from the dedicated worker enter the playable queue.
const PROCEDURAL_KEY='tafl.procedural.v1',PROCEDURAL_MAX_CACHE=24;
// Reuse independently proven multi-turn legacy positions, never one-move
// drills. Give each a stable canonical procedural ID.
const ENDLESS_RESERVE=(()=>{const out=new Map();for(const p of [...EXPANDED_RESERVE,...PROCEDURAL_RESERVE,...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA]){
 if(p.kind!=='force'||p.depth<2||!p.tree)continue;
 const key=proceduralKey(p);if(out.has(key))continue;
 out.set(key,p.generated?p:{...p,legacyId:p.id,generated:1,key,id:'procedural-'+proceduralHash(key),motif:proceduralMotif(p)});
}return [...out.values()]})();

// Elo v2: one rated result per canonical position, independent from game Elo.
const PUZZLE_BASE=1000,PUZZLE_K=40,PUZZLE_RATING_VERSION=2,PUZZLE_MIN=100;
const PUZZLE_STRENGTH=Object.freeze({2:850,3:1100,4:1350,5:1600});
// Keep historical restart losses readable; new restarts are never rated.
const RANK_OUTCOMES=['solved','failed','assisted','assisted_free','skipped','restarted'];
function rankedDepth(rating){return rating<850?2:rating<1200?3:rating<1450?4:5}
function rankedDelta(rating,difficulty,outcome){
 if(outcome==='assisted_free')return 0;
 const expected=1/(1+10**((difficulty-rating)/400));
 const change=Math.round(PUZZLE_K*((outcome==='solved'?1:0)-expected));
 return outcome==='solved'?Math.max(1,change):Math.max(PUZZLE_MIN-rating,Math.min(-1,change));
}
function rankedLedger(raw){
 const out=Object.create(null);let rating=PUZZLE_BASE;
 for(const [id,v] of Object.entries(raw||{})){
  if(!/^procedural-[\w-]+$/.test(id)||!v||![2,3,4,5].includes(v.depth)||!RANK_OUTCOMES.includes(v.outcome)||!Number.isInteger(v.difficulty)||v.difficulty<400||v.difficulty>2400)continue;
  const delta=rankedDelta(rating,v.difficulty,v.outcome);
  out[id]={depth:v.depth,difficulty:v.difficulty,outcome:v.outcome,mode:typeof v.mode==='string'?v.mode:'',...(Number.isFinite(v.at)&&v.at>=0?{at:v.at}:{}),...(Number.isInteger(v.day)&&v.day>=0&&v.day<1000000?{day:v.day}:{}),before:rating,delta,after:rating+delta};rating+=delta;
 }
 return out;
}
function rankedScore(ledger){return Object.values(ledger).at(-1)?.after??PUZZLE_BASE}
function rankedSettle(store,id,depth,outcome,eligible=true,difficulty=PUZZLE_STRENGTH[depth],mode='',date=new Date()){
 if(!eligible||outcome==='restarted'||store.restartIds?.includes(id)||Object.hasOwn(store.ledger,id)||![2,3,4,5].includes(depth)||!RANK_OUTCOMES.includes(outcome)||!Number.isInteger(difficulty)||difficulty<400||difficulty>2400)return 0;
 const before=rankedScore(store.ledger),delta=rankedDelta(before,difficulty,outcome),after=before+delta;
 const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
 store.ledger[id]={depth,difficulty,outcome,mode,before,delta,after,...(Number.isFinite(date.getTime())?{at:date.getTime(),day}:{})};store.depth=rankedDepth(after);return delta;
}
function rankedStats(ledger){
 const entries=Object.values(ledger).filter(v=>v.outcome!=='assisted_free');let peak=PUZZLE_BASE,streak=0,best=0,solved=0;
 for(const v of entries){peak=Math.max(peak,v.after);if(v.outcome==='solved'){solved++;streak++;best=Math.max(best,streak)}else streak=0}
 return {peak,streak,best,solved,count:entries.length,accuracy:entries.length?Math.round(100*solved/entries.length):null};
}
// Heuristic, NOT human-calibrated: depth, board complexity, branching,
// solution scarcity, defending/attacking, and whether the first move sets up a piece.
const puzzleDifficultyCache=new WeakMap();
function puzzleDifficulty(p){
 if(puzzleDifficultyCache.has(p))return puzzleDifficultyCache.get(p);
 const e=puzzleEngine(Engine,p),g=puzzleState(p,e),m=p.solutions[0],after=e.record(g,m);
 const legal=e.moves(g.b,g.turn).length,replies=after.win?1:e.moves(after.b,after.turn).length,pieces=g.b.filter(Boolean).length;
 const choices=Math.max(1,p.solutions.length),setup=g.b[m[0]]!==3;
 const raw=PUZZLE_STRENGTH[p.depth]+55*Math.log2(Math.max(1,legal)/20)+40*Math.log2(Math.max(1,replies)/12)+3*(pieces-12)+18*(e.n-9)+(p.turn===1?55:0)+(setup?30:-25)+(p.goal?.kind==='hold'?35:p.goal?.kind==='material'?25:0)-55*Math.log2(choices);
 const rating=Math.max(400,Math.min(2400,Math.round(raw/25)*25));puzzleDifficultyCache.set(p,rating);return rating;
}
function rankedTarget(rating,roll){return Math.max(400,Math.min(2400,rating+(roll<.25?-225:roll<.80?-35:roll<.95?150:325)))}
function rankedChoose(pool,seen,blocked,rating,roll,last=null,categories=[]){
 const unique=new Map();for(const p of pool)if(p&&p.depth>=2&&!unique.has(p.key))unique.set(p.key,p);
 const all=[...unique.values()],recent=new Map(seen.map((key,i)=>[key,i])),target=rankedTarget(rating,roll);
 const fresh=all.filter(p=>!recent.has(p.key)&&!blocked.has(p.id));
 const recentCategories=categories.slice(-12),desired={black:.5,king:.25,guard:.25};
 const deficit=c=>desired[c]*(recentCategories.length+1)-recentCategories.filter(x=>x===c).length;
 const distance=p=>Math.abs(puzzleDifficulty(p)-target),compare=(a,b)=>distance(a)-distance(b);
 if(fresh.length){const nearest=Math.min(...fresh.map(distance)),preferred=rankedDepth(target),eligible=fresh.filter(p=>distance(p)<=nearest+225);
  const candidates=eligible;
  candidates.sort((a,b)=>deficit(puzzleCategory(b))-deficit(puzzleCategory(a))||Number(b.depth===preferred)-Number(a.depth===preferred)||distance(a)-distance(b));
  return {puzzle:candidates[0],review:false,difficulty:puzzleDifficulty(candidates[0])}
 }
 const old=all.filter(p=>p.key!==last),candidates=old.length?old:all;
 candidates.sort((a,b)=>(recent.get(a.key)??-1)-(recent.get(b.key)??-1)||compare(a,b));
 return candidates.length?{puzzle:candidates[0],review:true,difficulty:puzzleDifficulty(candidates[0])}:null;
}
function proceduralRating(){return rankedScore(proceduralStore.ledger)}
function settleProcedural(s,outcome){
 if(!s?.procedural||s.ratedSettled)return 0;
 s.ratedSettled=true;const previous=proceduralStore.depth;
 const points=rankedSettle(proceduralStore,s.p.id,s.p.depth,s.freeHintUsed?'assisted_free':outcome,s.ratedEligible,s.difficulty,s.p.mode);
 if(previous!==proceduralStore.depth)proceduralRounds=0;
 s.points=points;s.ratingAfter=proceduralRating();saveProcedural();if(outcome==='solved')renderStreak();return points;
}
function validActive(a){
 try{return a&&a.p&&a.p.id==='procedural-'+proceduralHash(proceduralKey(a.p))&&a.p.key===proceduralKey(a.p)&&[2,3,4,5].includes(a.p.depth)&&Number.isInteger(a.difficulty)&&a.difficulty>=400&&a.difficulty<=2400&&a.g&&Array.isArray(a.g.b)&&a.g.b.length===a.p.board.length&&Array.isArray(a.g.log)&&Array.isArray(a.solutions)&&Number.isInteger(a.remaining)&&a.remaining>=0&&a.remaining<=a.p.depth&&!a.finished?a:null}catch{return null}
}
function checkpointPuzzle(s,pending=null){
 if(!s?.procedural)return;
 if(s.finished){proceduralStore.active=null;saveProcedural();return}
 const {p,g,remaining,solutions,tree,proceduralReview,proceduralAdjusted,ratedEligible,ratedSettled,points,ratingAfter,ratingBefore,difficulty,assisted,freeHintUsed,rewardedHintUsed,offLine,last,cap,hint}=s;
 proceduralStore.active={p,g,remaining,solutions,tree,proceduralReview,proceduralAdjusted,ratedEligible,ratedSettled,points,ratingAfter,ratingBefore,difficulty,assisted,freeHintUsed,rewardedHintUsed,offLine,last,cap,hint,pending};
 saveProcedural();
}
function readProcedural(){
 try{const raw=JSON.parse(localStorage.getItem(PROCEDURAL_KEY)||'{}');
 const ledger=rankedLedger(raw.ratingVersion===PUZZLE_RATING_VERSION?raw.ledger:null),legacyIds=[...new Set([...(Array.isArray(raw.legacyIds)?raw.legacyIds:[]),...Object.keys(raw.ratingVersion===PUZZLE_RATING_VERSION?{}:raw.ledger||{})])];
 const queue=Array.isArray(raw.queue)?raw.queue.filter(p=>p&&p.generated===1&&typeof p.id==='string'&&p.id.startsWith('procedural-')&&typeof p.key==='string'&&p.key===proceduralKey(p)&&Array.isArray(p.opening)&&Array.isArray(p.solutions)&&p.tree&&[2,3,4,5].includes(p.depth)).slice(0,PROCEDURAL_MAX_CACHE):[];
 return {queue,seen:Array.isArray(raw.seen)?raw.seen.filter(x=>typeof x==='string').slice(-2000):[],categories:Array.isArray(raw.categories)?raw.categories.filter(c=>['black','king','guard'].includes(c)).slice(-12):[],motifs:Array.isArray(raw.motifs)?raw.motifs.filter(x=>typeof x==='string').slice(-500):[],progress:raw.progress&&typeof raw.progress==='object'?raw.progress:{},ratingVersion:PUZZLE_RATING_VERSION,ledger,legacyIds,restartIds:[...new Set(Array.isArray(raw.restartIds)?raw.restartIds.filter(id=>typeof id==='string'&&/^procedural-[\w-]+$/.test(id)):[])],active:raw.ratingVersion===PUZZLE_RATING_VERSION?validActive(raw.active):null,depth:rankedDepth(rankedScore(ledger)),seed:Number.isInteger(raw.seed)?raw.seed>>>0:(Math.random()*4294967296)>>>0};
 }catch{return {queue:[],seen:[],categories:[],motifs:[],progress:{},ratingVersion:PUZZLE_RATING_VERSION,ledger:rankedLedger(null),legacyIds:[],restartIds:[],active:null,depth:3,seed:(Math.random()*4294967296)>>>0}}
}
let proceduralStore=readProcedural(),proceduralWorker=null,proceduralEpoch=0,proceduralRequest=false,proceduralTimer=null,proceduralWaiting=false,proceduralActive=false,proceduralStatus='idle',proceduralRounds=0,proceduralWatchdog=null;
const proceduralWords={
 en:{title:'Endless puzzles',desc:'Solve multi-move challenges. New positions are generated while you play.',depth:'Preferred depth',start:'Play',ready:'Play',working:'Preparing more puzzles…',reserveStatus:'Playing from the verified reserve when needed.',review:'Review · previously seen position',adjusted:n=>'Available challenge: '+n+' moves',cancel:'Cancel',next:'Next puzzle',solved:'Solved',reserve:'Ready',depthLabel:n=>n+' moves'},
 ru:{title:'Бесконечные задачи',desc:'Решай многоходовые комбинации. Новые позиции создаются во время игры.',depth:'Желаемая глубина',start:'Играть',ready:'Играть',working:'Подготовка новых задач…',reserveStatus:'При необходимости используются проверенные запасные задачи.',review:'Повторение · знакомая позиция',adjusted:n=>'Доступная задача: '+n+' хода',cancel:'Отмена',next:'Следующая задача',solved:'Решено',reserve:'Готово',depthLabel:n=>n+' хода'},
 es:{title:'Problemas infinitos',desc:'Resolvé combinaciones de varios turnos. Se generan nuevas posiciones mientras jugás.',depth:'Profundidad preferida',start:'Jugar',ready:'Jugar',working:'Preparando más problemas…',reserveStatus:'Se usa la reserva verificada cuando hace falta.',review:'Repaso · posición conocida',adjusted:n=>'Problema disponible: '+n+' turnos',cancel:'Cancelar',next:'Siguiente problema',solved:'Resueltos',reserve:'Listos',depthLabel:n=>n+' turnos'}
};
const pw=k=>(proceduralWords[lang]||proceduralWords.en)[k];
const rankWords={
 en:{rating:'Puzzle rating',depth:'Adaptive difficulty',description:'Solve endless ranked challenges. Difficulty adapts to your results.',skip:'Skip puzzle',review:'Review · no rating points',practice:'Practice · no rating points',points:n=>'+'+n+' rating',noPoints:'0 rating points'},
 ru:{rating:'Рейтинг головоломок',depth:'Адаптивная сложность',description:'Решай бесконечные рейтинговые задачи. Сложность подстраивается под твои результаты.',skip:'Пропустить',review:'Повторение · без рейтинга',practice:'Тренировка · без рейтинга',points:n=>'+'+n+' к рейтингу',noPoints:'0 очков рейтинга'},
 es:{rating:'Puntuación de problemas',depth:'Dificultad adaptativa',description:'Resolvé problemas infinitos con puntuación. La dificultad se adapta a tus resultados.',skip:'Saltar problema',review:'Repaso · sin puntos',practice:'Práctica · sin puntos',points:n=>'+'+n+' puntos',noPoints:'0 puntos'}
};
const prw=k=>(rankWords[lang]||rankWords.en)[k];
function saveProcedural(){try{localStorage.setItem(PROCEDURAL_KEY,JSON.stringify(proceduralStore));if(typeof cloudSchedule==='function')cloudSchedule()}catch{}}
function proceduralRemember(p){
 proceduralStore.seen=proceduralStore.seen.filter(key=>key!==p.key);proceduralStore.seen.push(p.key);proceduralStore.categories=[...(proceduralStore.categories||[]),puzzleCategory(p)].slice(-12);
 if(p.motif&&!proceduralStore.motifs.includes(p.motif))proceduralStore.motifs.push(p.motif);
 proceduralStore.seen=proceduralStore.seen.slice(-2000);proceduralStore.motifs=proceduralStore.motifs.slice(-500);
}
function proceduralPool(depth=proceduralStore.depth){
 const seen=new Set(proceduralStore.seen);
 return [...proceduralStore.queue,...ENDLESS_RESERVE].filter(p=>p.depth===depth&&!seen.has(p.key));
}
const puzzleHomeWords={
 en:{solved:'Solved',accuracy:'Ranked success',difficulty:'Target depth',recent:'Recent results',empty:'Your first ranked result will appear here.',ratingEmpty:'Solve ranked puzzles to earn your first points.',adaptive:'Difficulty adjusts as you play.',solvedResult:'Solved',failed:'Not solved',assisted:'With help',skipped:'Skipped',chart:'Rating over recent ranked results'},
 ru:{solved:'Решено',accuracy:'Успех в рейтинге',difficulty:'Цель по ходам',recent:'Последние результаты',empty:'Здесь появится твой первый рейтинговый результат.',ratingEmpty:'Решай рейтинговые задачи, чтобы заработать первые очки.',adaptive:'Сложность меняется по твоим результатам.',solvedResult:'Решено',failed:'Не решено',assisted:'С помощью',skipped:'Пропущено',chart:'Рейтинг за последние попытки'},
 es:{solved:'Resueltos',accuracy:'Aciertos con puntuación',difficulty:'Turnos objetivo',recent:'Últimos resultados',empty:'Acá va a aparecer tu primer resultado.',ratingEmpty:'Resolvé problemas con puntuación para ganar tus primeros puntos.',adaptive:'La dificultad se adapta a tus resultados.',solvedResult:'Resuelto',failed:'Sin resolver',assisted:'Con ayuda',skipped:'Saltado',chart:'Puntuación de los últimos resultados'}
};
const phw=k=>(puzzleHomeWords[lang]||puzzleHomeWords.en)[k];
function puzzleHistory(ledger){return Object.values(ledger).map(v=>({...v,points:v.delta,total:v.after}))}
function renderPuzzleDashboard(){
 const history=puzzleHistory(proceduralStore.ledger),score=proceduralRating(),latest=history.at(-1),stats=rankedStats(proceduralStore.ledger);
 const fmt=n=>new Intl.NumberFormat(lang).format(n);
 $('proceduralRatingLabel').textContent=prw('rating');$('proceduralRatingValue').textContent=fmt(score);
 $('puzzleLastGain').hidden=!latest;$('puzzleLastGain').textContent=latest?ratingSign(latest.points):'';$('puzzleLastGain').dataset.negative=String((latest?.points??0)<0);
 $('proceduralCount').textContent=fmt(stats.solved);
 $('puzzleSolvedLabel').textContent=progressCopy('rankedSolved');$('puzzleAccuracyLabel').textContent=phw('accuracy');$('puzzleAccuracy').textContent=stats.accuracy===null?'—':stats.accuracy+'%';
 $('proceduralDepthLabel').textContent=eloWord('peak');$('proceduralDepthValue').textContent=fmt(stats.peak);$('puzzleBestStreak').textContent=fmt(stats.best);$('puzzleBestStreakLabel').textContent=eloWord('streak');
 $('puzzleRatingEmpty').textContent=eloWord('ratingEmpty');$('puzzleRatingEmpty').hidden=history.length>0;
 const chart=$('puzzleRatingChart'),svg=$('puzzleRatingGraph');chart.hidden=!history.length;svg.replaceChildren();
 if(history.length){
  const recent=history.slice(-50),values=[recent[0].before,...recent.map(v=>v.after)],min=Math.min(...values),max=Math.max(...values),pad=Math.max(15,(100-(max-min))/2),low=Math.floor((min-pad)/25)*25,high=Math.ceil((max+pad)/25)*25;
  const pts=values.map((v,i)=>[3+i*314/(values.length-1),65-(v-low)*58/(high-low)]);
  const node=(tag,attrs)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [key,val] of Object.entries(attrs))el.setAttribute(key,String(val));svg.append(el);return el};
  for(const y of [7,36,65])node('line',{x1:3,y1:y,x2:317,y2:y,stroke:'var(--line)','stroke-opacity':'.45','stroke-dasharray':'3 5'});
  const coords=pts.map(a=>a.join(',')).join(' ');node('polygon',{points:'3,68 '+coords+' 317,68',fill:'var(--gold)','fill-opacity':'.14'});
  node('polyline',{points:coords,fill:'none',stroke:'var(--gold2)','stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'});
  const [x,y]=pts.at(-1);node('circle',{cx:x,cy:y,r:3,fill:'var(--gold2)'});
  svg.setAttribute('aria-label',phw('chart')+': '+fmt(values[0])+' → '+fmt(score));$('puzzleChartFrom').textContent=fmt(values[0]);$('puzzleChartTo').textContent=fmt(score);
 }
}
function renderPuzzleHistoryList(list,history,limit){
 const fmt=n=>new Intl.NumberFormat(lang).format(n);list.replaceChildren();
 for(const result of history.slice(-limit).reverse()){
  const row=document.createElement('div'),icon=document.createElement('span'),info=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('small'),points=document.createElement('strong');
  row.className='puzzleHistoryRow';row.dataset.outcome=result.outcome;icon.className='puzzleHistoryIcon';icon.setAttribute('aria-hidden','true');icon.textContent={solved:'✓',failed:'×',assisted:'?',assisted_free:'?',skipped:'›',restarted:'↻'}[result.outcome];
  title.textContent=result.outcome==='restarted'?eloWord('restarted'):phw(result.outcome==='solved'?'solvedResult':result.outcome==='assisted_free'?'assisted':result.outcome);detail.textContent=(variants[result.mode]?.title?variants[result.mode].title+' · ':'')+fmt(result.difficulty)+' · '+pw('depthLabel')(result.depth)+(Number.isFinite(result.at)?' · '+new Date(result.at).toLocaleDateString(lang):'');info.className='puzzleHistoryInfo';info.append(title,detail);
  points.className='puzzleHistoryPoints';points.textContent=ratingSign(result.points)+' · '+result.after;points.dataset.negative=String(result.points<0);row.append(icon,info,points);list.append(row);
 }
}
const puzzleEloWords={en:{peak:'Highest rating',streak:'Best streak',resume:'Continue puzzle',difficulty:'Puzzle rating',restarted:'Restarted',unrated:'Practice · unrated',ratingEmpty:'Your rating starts at 1000 and changes with each ranked result.',penalty:'One rewarded hint keeps rating points. A free hint makes the result worth zero points. Failure or skipping without a free hint counts as a loss. Restarting makes the attempt unrated.'},ru:{peak:'Лучший рейтинг',streak:'Лучшая серия',resume:'Продолжить задачу',difficulty:'Рейтинг задачи',restarted:'Перезапуск',unrated:'Тренировка · без рейтинга',ratingEmpty:'Начальный рейтинг — 1000. Он меняется после каждой рейтинговой попытки.',penalty:'Одна подсказка за рекламу сохраняет рейтинг. Бесплатная подсказка даёт ноль очков. Поражение или пропуск без бесплатной подсказки снижают рейтинг. Перезапуск отменяет рейтинг попытки.'},es:{peak:'Puntuación máxima',streak:'Mejor racha',resume:'Continuar problema',difficulty:'Puntuación del problema',restarted:'Reiniciado',unrated:'Práctica · sin puntuación',ratingEmpty:'Empezás con 1000 puntos. La puntuación cambia con cada resultado.',penalty:'Una pista con anuncio conserva la puntuación. Una pista gratis deja el resultado en cero puntos. Fallar o saltar sin pista gratis cuenta como derrota. Reiniciar deja el intento sin puntuación.'}};
const eloWord=k=>(puzzleEloWords[lang]||puzzleEloWords.en)[k];
function ratingSign(n){return n>0?'+'+n:n<0?'−'+Math.abs(n):'0'}
function updateProceduralUI(){
 renderPuzzleDashboard();$('proceduralStart').textContent=previewText(({en:'Start puzzle',ru:'Начать задачу',es:'Empezar problema'})[lang]||'Start puzzle');$('proceduralStart').disabled=false;
 $('proceduralCancel').hidden=!proceduralWaiting;$('proceduralCancel').textContent=pw('cancel');
 const showPreparation=proceduralRequest&&!proceduralStore.active;$('proceduralStatus').textContent=showPreparation?pw('working'):'';$('proceduralStatus').hidden=!showPreparation;
}
function stopProcedural(){
 proceduralEpoch++;if(proceduralTimer!==null)clearTimeout(proceduralTimer);proceduralTimer=null;if(proceduralWatchdog!==null)clearTimeout(proceduralWatchdog);proceduralWatchdog=null;
 if(proceduralWorker)proceduralWorker.terminate();proceduralWorker=null;proceduralRequest=false;proceduralWaiting=false;proceduralActive=false;proceduralStatus='idle';proceduralRounds=0;
}
function scheduleProcedural(){
 if(!proceduralActive||document.hidden||proceduralRequest||proceduralTimer!==null||proceduralStore.queue.filter(p=>p.depth===proceduralStore.depth&&!proceduralStore.seen.includes(p.key)).length>=6)return;
 // After repeated misses, keep trying at a low duty cycle while the player
 // solves; do not require another tap or burn CPU continuously.
 proceduralTimer=setTimeout(()=>{proceduralTimer=null;requestProcedural()},proceduralRounds>=4?12000:650);
}
function proceduralWorkerSource(){return 'const Engine='+Engine.toString()+';importScripts('+JSON.stringify(new URL('procedural.js',location.href).href)+','+JSON.stringify(new URL('puzzle-expansion.js',location.href).href)+');self.onmessage=e=>{try{const r=expansionGenerate(Engine,e.data.anchors,e.data.request);self.postMessage({ok:true,...r})}catch(error){self.postMessage({ok:false,error:String(error)})}};'}
function requestProcedural(){
 if(!proceduralActive||document.hidden||proceduralRequest)return;
 if(typeof Worker==='undefined'){proceduralActive=false;updateProceduralUI();return}
 const epoch=proceduralEpoch,preferred=rankedDepth(rankedTarget(proceduralRating(),proceduralSeed(proceduralStore.seed)())),depth=endlessSearchDepth(preferred,proceduralRounds);proceduralRequest=true;proceduralRounds++;
 proceduralStore.seed=(proceduralStore.seed+1)>>>0;saveProcedural();
 try{
  // Same production engine source; no duplicated implementation or main-thread solver.
  const source=proceduralWorkerSource();
  const url=URL.createObjectURL(new Blob([source],{type:'application/javascript'}));const w=new Worker(url);URL.revokeObjectURL(url);proceduralWorker=w;
  const finish=event=>{
   if(epoch!==proceduralEpoch||proceduralWorker!==w)return;
   if(proceduralWatchdog!==null)clearTimeout(proceduralWatchdog);proceduralWatchdog=null;w.terminate();proceduralWorker=null;proceduralRequest=false;
   if(event?.ok&&event.puzzle){
    const p=event.puzzle;
    if(p.depth===depth&&p.key===proceduralKey(p)&&!proceduralStore.seen.includes(p.key)&&!proceduralStore.queue.some(q=>q.key===p.key)&&!ENDLESS_RESERVE.some(q=>q.key===p.key)){
     proceduralStore.queue.push(p);if(proceduralStore.queue.length>PROCEDURAL_MAX_CACHE){const i=proceduralStore.queue.findIndex(q=>proceduralStore.seen.includes(q.key));proceduralStore.queue.splice(i>=0?i:0,1)}saveProcedural();if(p.depth===proceduralStore.depth)proceduralRounds=0;
    }
   }
   updateProceduralUI();
   scheduleProcedural();
  };
  w.onmessage=e=>finish(e.data);w.onerror=()=>finish(null);proceduralWatchdog=setTimeout(()=>finish(null),5000);
  const anchors=[...ENDLESS_RESERVE,...TACTICS_ARCHIVE,...proceduralStore.queue].filter(p=>FAMILY_MODES.includes(p.mode));
 const categories=proceduralStore.categories||[],weights={black:.5,king:.25,guard:.25},category=['black','guard','king'].sort((a,b)=>(weights[b]*(categories.length+1)-categories.filter(x=>x===b).length)-(weights[a]*(categories.length+1)-categories.filter(x=>x===a).length))[Math.floor(proceduralRounds/3)%3];
  w.postMessage({anchors,request:{depth,category,layouts:expansionLayouts(FAMILY_MODES,familySizes,familyEngine),seed:proceduralStore.seed,ms:1600,attempts:24,work:120000,seen:[...proceduralStore.seen,...TACTICS_ARCHIVE.filter(p=>p.depth>=2).map(proceduralKey),...ENDLESS_RESERVE.map(proceduralKey),...proceduralStore.queue.map(p=>p.key)],motifs:[...proceduralStore.motifs,...ENDLESS_RESERVE.map(p=>p.motif),...proceduralStore.queue.map(p=>p.motif)]}});
 }catch{if(proceduralWorker)proceduralWorker.terminate();proceduralWorker=null;if(proceduralWatchdog!==null)clearTimeout(proceduralWatchdog);proceduralWatchdog=null;proceduralRequest=false;updateProceduralUI();scheduleProcedural()}
 updateProceduralUI();
}
function startProcedural(){
 proceduralActive=true;proceduralStatus='idle';proceduralWaiting=false;if(proceduralStore.active){if(resumeProceduralPuzzle(proceduralStore.active)){scheduleProcedural();return}proceduralStore.active=null;saveProcedural()}takeProcedural();
}
function takeProcedural(){
 const seen=proceduralStore.seen,known=tacticsProgress();
 const prior=ENDLESS_RESERVE.filter(p=>p.legacyId&&known[p.legacyId]).map(p=>p.key).filter(k=>!seen.includes(k));
 const blocked=new Set([...proceduralStore.legacyIds,...proceduralStore.restartIds,...Object.keys(proceduralStore.ledger),...Object.keys(proceduralStore.progress)]);
 proceduralStore.seed=(proceduralStore.seed+1)>>>0;const chosen=rankedChoose([...proceduralStore.queue,...ENDLESS_RESERVE].filter(p=>FAMILY_MODES.includes(p.mode)),[...prior,...seen],blocked,proceduralRating(),proceduralSeed(proceduralStore.seed)(),seen.at(-1),proceduralStore.categories||[]);
 if(!chosen){updateProceduralUI();return} // Bundled reserve is nonempty, tested at build time.
 const p=chosen.puzzle;proceduralRemember(p);saveProcedural();
 startProceduralPuzzle(p,{...chosen,ratedEligible:!chosen.review&&!blocked.has(p.id)});updateProceduralUI();scheduleProcedural();
}
function changeProceduralDepth(depth){
 if(![2,3,4,5].includes(depth))return;stopProcedural();proceduralStore.depth=depth;saveProcedural();updateProceduralUI();
}
function initProcedural(){
 $('proceduralStart').onclick=startProcedural;$('proceduralCancel').onclick=()=>{stopProcedural();updateProceduralUI()};
 // Depth is derived from skill; there is no player-controlled difficulty.
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const active=proceduralActive;stopProcedural();proceduralActive=active}else if(proceduralActive){scheduleProcedural();updateProceduralUI()}});
 updateProceduralUI();
}
