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
function estimatePuzzleRating(p,e,g){
 const anchors={2:850,3:1050,4:1250,5:1450};
 if(!anchors[p.depth]||!p.solutions?.length)throw Error('Unsupported puzzle');
 const samples=[];
 function walk(state,solutions,tree,left,level){
  if(!solutions?.length||state.win||samples.length>=32)return;
  const legal=e.moves(state.b,state.turn).length;
  const m=solutions[0],after=e.record(state,m);
  const replies=after.win?1:e.moves(after.b,after.turn).length;
  const choices=solutions.length;
  const pressure=65*Math.log2(Math.max(1,legal)/20)+35*Math.log2(Math.max(1,replies)/12)-65*Math.log2(choices);
  samples.push({level,pressure});
  if(left<=1||!tree)return;
  for(const move of solutions){
   const branch=tree[move.join()];
   if(!branch?.reply||!branch.solutions?.length)continue;
   const next=e.record(e.record(state,move),branch.reply);
   walk(next,branch.solutions,branch.tree,left-1,level+1);
  }
 }
 walk(g,p.solutions,p.tree,p.depth,0);
 const root=samples[0]?.pressure??0,rest=samples.slice(1);
 const later=rest.length?rest.reduce((s,x)=>s+x.pressure,0)/rest.length:root;
 const pieces=g.b.filter(Boolean).length;
 const raw=anchors[p.depth]+.65*root+.35*later+3*(pieces-12)+18*(e.n-9)+(p.turn===1?40:0)+(g.b[p.solutions[0][0]]!==3?20:-20)+(p.goal?.kind==='hold'?35:p.goal?.kind==='material'?25:0);
 return Math.max(400,Math.min(2400,Math.round(raw/25)*25));
}

function puzzleBaseDifficulty(p){
 if(puzzleDifficultyCache.has(p))return puzzleDifficultyCache.get(p);
 const e=puzzleEngine(Engine,p),g=puzzleState(p,e),rating=estimatePuzzleRating(p,e,g);
 puzzleDifficultyCache.set(p,rating);return rating;
}
// Server snapshot contains no account data. Offline play uses the last
// known estimate or local engine baseline. Existing ledger entries are frozen.
const PUZZLE_SNAPSHOT_KEY='tafl.puzzle.snapshot.v1';
let puzzleSnapshot=null,puzzleSnapshotTask=null,puzzleSnapshotLast=0;
function normalizePuzzleSnapshot(raw){
 const ratings=Object.create(null),calendar=Object.create(null);
 const validId=id=>typeof id==='string'&&/^procedural-[a-z0-9-]+$/.test(id);
 const validRating=v=>Number.isInteger(v)&&v>=400&&v<=2400;
 for(const [id,r] of Object.entries(raw?.ratings||{}))if(validId(id)&&validRating(r))ratings[id]=r;
 for(const [day,v] of Object.entries(raw?.calendar||{}))if(/^\d{1,7}$/.test(day)&&Number(day)>=20808&&validId(v?.id)&&validRating(v?.rating))calendar[day]={id:v.id,rating:v.rating};
 return {ratings,calendar};
}
function puzzleSnapshotData(){
 if(!puzzleSnapshot){let raw=null;try{raw=JSON.parse(localStorage.getItem(PUZZLE_SNAPSHOT_KEY)||'null')}catch{}puzzleSnapshot=normalizePuzzleSnapshot(raw)}
 return puzzleSnapshot;
}
function puzzleDifficulty(p){return puzzleSnapshotData().ratings[p.id]??puzzleBaseDifficulty(p)}
function refreshPuzzleSnapshot(){
 if(puzzleSnapshotTask||Date.now()-puzzleSnapshotLast<300000||typeof onlineFetch!=='function')return;
 puzzleSnapshotLast=Date.now();
 puzzleSnapshotTask=onlineFetch('/rest/v1/rpc/tafl_puzzle_snapshot',{}).then(raw=>{
  if(!raw||!raw.ratings||!raw.calendar)return;
  puzzleSnapshot=normalizePuzzleSnapshot(raw);
  try{localStorage.setItem(PUZZLE_SNAPSHOT_KEY,JSON.stringify(puzzleSnapshot))}catch{}
  if(!$('puzzlePage').hidden&&puzzleArea==='hub')renderDailyPuzzle();
 }).catch(()=>{}).finally(()=>{puzzleSnapshotTask=null});
}
// Only first attempts at shared positions contribute via private progress sync.
function calibrationStart(s){
 if(!s?.procedural||!ENDLESS_RESERVE.some(p=>p.id===s.p.id)||(!s.ratedEligible&&(s.dailyDay==null||dailyPuzzleSolved(s.dailyDay))))return;
 const key='calibration-'+s.p.id,store=proceduralStore;
 if(Object.hasOwn(store.progress,key)||Object.hasOwn(store.progress,s.p.id)||Object.hasOwn(store.ledger,s.p.id)||store.restartIds.includes(s.p.id)||store.legacyIds.includes(s.p.id))return;
 s.calibrationAt=Date.now();
 store.progress[key]={status:'calibration',outcome:'excluded',playerRating:s.ratingBefore,at:s.calibrationAt};
 saveProcedural();
}
function calibrationFinish(s,outcome){
 if(!s?.calibrationAt||!['solved','failed'].includes(outcome)||s.assisted||s.freeHintUsed||s.rewardedHintUsed)return;
 const key='calibration-'+s.p.id,v=proceduralStore.progress[key];
 if(v?.status!=='calibration'||v.at!==s.calibrationAt||v.outcome!=='excluded')return;
 proceduralStore.progress[key]={...v,outcome};saveProcedural();
}
function rankedTarget(rating,roll){return Math.max(400,Math.min(2400,rating+(roll<.25?-225:roll<.80?-35:roll<.95?150:325)))}
function rankedChoose(pool,seen,blocked,rating,roll,last=null,categories=[]){
 const unique=new Map();for(const p of pool)if(p&&p.depth>=2&&!unique.has(p.key))unique.set(p.key,p);
 const all=[...unique.values()],recent=new Map(seen.map((key,i)=>[key,i])),target=rankedTarget(rating,roll);
 const fresh=all.filter(p=>!recent.has(p.key)&&!blocked.has(p.id));
 const recentCategories=categories.slice(-12),desired={black:.5,king:.25,guard:.25};
 const deficit=c=>desired[c]*(recentCategories.length+1)-recentCategories.filter(x=>x===c).length;
 const distance=p=>Math.abs(puzzleDifficulty(p)-target),compare=(a,b)=>distance(a)-distance(b);
 if(fresh.length){const nearest=Math.min(...fresh.map(distance)),eligible=fresh.filter(p=>distance(p)<=nearest+125);
  const candidates=eligible;
  candidates.sort((a,b)=>deficit(puzzleCategory(b))-deficit(puzzleCategory(a))||distance(a)-distance(b));
  return {puzzle:candidates[0],review:false,difficulty:puzzleDifficulty(candidates[0])}
 }
 const old=all.filter(p=>p.key!==last),candidates=old.length?old:all;
 candidates.sort((a,b)=>(recent.get(a.key)??-1)-(recent.get(b.key)??-1)||compare(a,b));
 return candidates.length?{puzzle:candidates[0],review:true,difficulty:puzzleDifficulty(candidates[0])}:null;
}
function proceduralRating(){return rankedScore(proceduralStore.ledger)}
function settleProcedural(s,outcome){
 if(!s?.procedural||s.dailyDay!=null||s.ratedSettled)return 0;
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
 if(s.dailyDay!=null){checkpointDaily(s,pending);return}
 if(s.finished){proceduralStore.active=null;saveProcedural();return}
 const {p,g,remaining,solutions,tree,proceduralReview,proceduralAdjusted,ratedEligible,ratedSettled,points,ratingAfter,ratingBefore,difficulty,assisted,freeHintUsed,rewardedHintUsed,offLine,last,cap,hint,calibrationAt}=s;
 proceduralStore.active={p,g,remaining,solutions,tree,proceduralReview,proceduralAdjusted,ratedEligible,ratedSettled,points,ratingAfter,ratingBefore,difficulty,assisted,freeHintUsed,rewardedHintUsed,offLine,last,cap,hint,calibrationAt,pending};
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
function trainingSolvedCount(){return Object.entries(proceduralStore.progress).filter(([id,v])=>!/^daily-|^calibration-/.test(id)&&(v==='solved'||v?.status==='solved')).length}
function renderPuzzleDashboard(){ const fmt=new Intl.NumberFormat(lang);$('proceduralCount').textContent=fmt.format(trainingSolvedCount());$('puzzleSolvedLabel').textContent=profileNew(13);$('trainingHubRating').textContent=fmt.format(proceduralRating());$('trainingHubRatingLabel').textContent=dailyAttemptWord('rating');renderDailyPuzzle(); }
function renderPuzzleHistoryList(list,history,limit){
 const fmt=n=>new Intl.NumberFormat(lang).format(n);list.replaceChildren();
 for(const result of history.filter(r=>currentGameMode(r.mode)).slice(-limit).reverse()){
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
 $('proceduralStatus').textContent='';$('proceduralStatus').hidden=true;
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
 setInterval(()=>{if(!$('puzzlePage').hidden&&puzzleArea==='hub'&&dailyRenderedDay!==dailyPuzzleDay())renderDailyPuzzle()},30000);
 $('dailyPuzzleStart').onclick=()=>startDailyPuzzle();$('proceduralStart').onclick=startProcedural;$('proceduralCancel').onclick=()=>{stopProcedural();updateProceduralUI()};
 // Depth is derived from skill; there is no player-controlled difficulty.
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const active=proceduralActive;stopProcedural();proceduralActive=active}else if(proceduralActive){scheduleProcedural();updateProceduralUI()}else if(!$('puzzlePage').hidden&&puzzleArea==='hub')renderDailyPuzzle()});
 updateProceduralUI();
}

// Fixed schedule v1: never reorder or remove IDs; reserve positions are verified in existing engine tests.
const DAILY_PUZZLE_IDS=Object.freeze(["procedural-100r0l3-1l8y9kz","procedural-1032q4p-1qwihcl","procedural-1053kqm-1694igi","procedural-105bdyc-1secpls","procedural-10jr4eg-i7ibus","procedural-10vtmbd-r566et","procedural-10wftm9-u3u3jd","procedural-11acmq0-zcln4w","procedural-11egdr4-lvllr0","procedural-122s2vt-oaetol","procedural-129nu1b-1lc2mpz","procedural-12h38o6-1av4rn2","procedural-12iz58a-1giz9xq","procedural-12olhsv-5rjucb","procedural-12p1ir9-177cww1","procedural-12vq2d2-1bywjjy","procedural-130r0df-1sketb","procedural-13ip56k-1hskb8w","procedural-13uyvbh-1nz2z6p","procedural-13znq8-aok430","procedural-14b58j4-i4bcwc","procedural-14ujo7p-11i09ud","procedural-14y5ihz-1bleuen","procedural-14zu7l1-8jrg4x","procedural-154nwak-8ilsfk","procedural-155n2yw-3z5chk","procedural-155u8h7-1pqp60n","procedural-15catrt-1m8purt","procedural-15e3dxd-1kouejh","procedural-15mf79y-dltl1y","procedural-15mr2nl-1xsn1w5","procedural-15nf3j2-19z44ii","procedural-15pssog-18dpa2k","procedural-15x07h5-1419ukl","procedural-163cc9h-b70c2p","procedural-16a768o-173pmq4","procedural-16ccx69-2hanip","procedural-16v17kg-e2wk0s","procedural-16wmfb8-1n4yegw","procedural-16xrh27-1udy4jf","procedural-173ytaw-ua3oec","procedural-17hwgu-k3bi6i","procedural-182palw-1feskak","procedural-187pm6f-13861fb","procedural-18gx8uo-1mjofto","procedural-18tfy58-brsjqk","procedural-19awe50-svle70","procedural-19f5g7v-326gv3","procedural-19kjzlt-196bjml","procedural-19la7rb-1ozzlmf","procedural-19oxjtg-3kj8dc","procedural-19tec64-1gl5ixc","procedural-1a43bid-12ak5ct","procedural-1b0dcuo-2ocep4","procedural-1b7n3ap-1plg9h5","procedural-1b8z25x-mbgsyl","procedural-1b9fx1v-1c5xc53","procedural-1bjnnxc-1rh7o90","procedural-1bk0zlh-epuqd1","procedural-1brzx3q-1gtj3sy","procedural-1c7rp8v-1l8jr0b","procedural-1c82tny-gund0q","procedural-1c8zgt0-1oayz50","procedural-1cb1c3h-auepul","procedural-1cfk806-y2vjtm","procedural-1dm8l9-i3g4h1","procedural-1du9chk-1oipfr4","procedural-1dun6zk-1s9s010","procedural-1e7z46l-miwrm5","procedural-1edwe8w-1laxrns","procedural-1ekui9q-83j1w2","procedural-1enabkg-1sqrol0","procedural-1eu10gk-29b2ao","procedural-1f7516b-18caebj","procedural-1fgqb2q-1dbbeoa","procedural-1fkt1b9-1dox9a1","procedural-1fufmoj-o6qofn","procedural-1g2yat2-1luzvnq","procedural-1gandgf-1jkan77","procedural-1gco54p-l50gj5","procedural-1gm14qs-cysan0","procedural-1gsl4mn-1dk6zvv","procedural-1gz5tp0-tgo0g8","procedural-1h0jfce-1xyq6bi","procedural-1h26n8i-ccznka","procedural-1h3ls9h-1ifay19","procedural-1h7joji-w1kc86","procedural-1hdxsyw-pd2knc","procedural-1hf8bet-1lacri5","procedural-1hq4pmd-4l3hzp","procedural-1hqigaq-1rzg042","procedural-1i24vnt-1hm5p4t","procedural-1i99wn1-1ec50k9","procedural-1ibzvwx-k37rtd","procedural-1iguox9-16qm1sl","procedural-1ijeere-51bmhu","procedural-1imfbx7-nw5po3","procedural-1imoxh2-1l56n56","procedural-1in755e-z0e39m","procedural-1iowfac-1duh80k","procedural-1iuid36-1quatkm","procedural-1iv5872-1jhnhyq","procedural-1j0ipov-ekaeir","procedural-1j5k4ly-tpi2jq","procedural-1je1lez-ekfi3f","procedural-1jk7rko-1h9ykiw","procedural-1jl9ttr-1wae2qz","procedural-1jm9wpb-1qysgsj","procedural-1kezqd9-ejc2yx","procedural-1kjkqid-11jqdt9","procedural-1kpn9e1-dgf9r5","procedural-1l1vp4h-1yvry5x","procedural-1l9gz7g-1ejxarg","procedural-1lkdm87-7ry5or","procedural-1lkipoy-n889mq","procedural-1lmymx6-1xz0sm6","procedural-1lua60x-kxxhj5","procedural-1lx50sd-2relcp","procedural-1m6swrn-j397k3","procedural-1m8so7p-dv2xh1","procedural-1mcites-1ylpk74","procedural-1mjm0qo-1l1oa5o","procedural-1mpyz17-1u6gjjb","procedural-1mtkgdo-nzle9s","procedural-1mwrkkk-muwvxc","procedural-1mzeq3o-6ezrnk","procedural-1n4n703-1y2hlx3","procedural-1nc3cnu-sgg27a","procedural-1nmf9ro-v0lmww","procedural-1nmjkdu-ltqrpq","procedural-1nnqju9-15sfy11","procedural-1nplyhi-1ug50vq","procedural-1oa3og6-qfyjoe","procedural-1oa53oo-wqzn7s","procedural-1oe3po4-j1t6dc","procedural-1oqbis0-ckiiho","procedural-1ou9gg6-l36kku","procedural-1p2tu2u-mr2vw6","procedural-1pdxcaa-o522v2","procedural-1pj3rs-z6wfhg","procedural-1pqalq2-1qibk9m","procedural-1praesi-1hko30y","procedural-1prd68f-61a43b","procedural-1ptjfut-1cp7tt5","procedural-1pwqjdh-7lujyl","procedural-1q05mb8-1etp1wo","procedural-1q8000h-b0hw4l","procedural-1qbmgtb-1mjw0rf","procedural-1qkgdtt-ei6yb9","procedural-1qxnyvm-298fki","procedural-1rc9epb-uarlrb","procedural-1rhr091-17l9et9","procedural-1rm0n7d-4uo1gh","procedural-1rmjzza-sjurk2","procedural-1rtsfkf-l86yiv","procedural-1sl4hn2-1w24982","procedural-1sosppu-1il39c6","procedural-1swm6a6-cc24du","procedural-1t5egfn-z2laov","procedural-1tskb7p-w3ofp","procedural-1ttomsq-1mhv9mq","procedural-1tui1rb-1humd6f","procedural-1tw3ev-14nv49z","procedural-1u0qnc2-k7vi0e","procedural-1u2gt0p-wjbbl1","procedural-1ubl5r7-1810r6n","procedural-1ugg1vv-1184yy3","procedural-1ur8ooe-13avple","procedural-1ut26ue-6r51km","procedural-1uuydhl-1ksrtg5","procedural-1vaknex-c07vct","procedural-1vec4wn-26uiar","procedural-1vjsjgh-12n4bz1","procedural-1vktrd0-1h4be0k","procedural-1w6ser4-1ej3h48","procedural-1w8fx2o-1tdf9i8","procedural-1w9nopj-1yue4lj","procedural-1wds4qv-1gfmter","procedural-1wt4b8x-niecth","procedural-1ww1w7g-pd9xjg","procedural-1wwbsv7-19g2k0v","procedural-1wzlm6z-hhoxp7","procedural-1x0dz39-1azihwp","procedural-1x571mi-gbmfua","procedural-1x5e5rl-1pez9ed","procedural-1xgexad-1scntjp","procedural-1xj7wrm-1thgswe","procedural-1xl80sz-18dw3fj","procedural-1y59vv-83xckj","procedural-1y6mbf6-10rs2se","procedural-1yhfb0b-fjnysv","procedural-1yjattp-1k0j6dh","procedural-1ym5jnv-1jez3cf","procedural-1yqu3gc-oi24l8","procedural-1yzd66h-1s3pm3l","procedural-1zmb65-i8p6jp","procedural-26ixfu-oth8l2","procedural-2agnlf-19hwnen","procedural-2di4ct-1yfcv45","procedural-2qlywx-13x5np","procedural-30w096-1lbkshi","procedural-361pmr-fd6l6b","procedural-39rvvs-ii6lcs","procedural-3i0uai-m35i9q","procedural-44ck1m-v70c3e","procedural-4mfvlz-7a88rv","procedural-4pdw2p-b8hzl9","procedural-4w88ck-10yxi68","procedural-590h7n-vyamkv","procedural-5gpxc5-17rd7lt","procedural-5laowe-19d6vbm","procedural-5u37hp-kizw61","procedural-5uzm72-la6gjy","procedural-5xs7pr-roxn2z","procedural-61xctb-nv296z","procedural-66kvv-fu0ne7","procedural-6lzwer-eruonz","procedural-6mopmu-1d3mbtq","procedural-6n6aga-9smcy6","procedural-7amkcf-50qqnf","procedural-7jqzkv-8b5mx7","procedural-7q3lbz-1doia7","procedural-7xlllw-hzswks","procedural-856x6r-r441a7","procedural-87nn38-302tg","procedural-8msyvt-1vci8tx","procedural-8nxem-12kz0mi","procedural-8ti7xa-13t4i4m","procedural-8xalwf-1fmzgfb","procedural-949yt0-1kzopy8","procedural-97i3a1-13sfzn1","procedural-9i3z9i-7jxefy","procedural-9i46hv-1dmb50r","procedural-9k0y1u-ena9a","procedural-9nmgmg-17na51k","procedural-9rzms7-s3cllv","procedural-9xkz4m-mb261e","procedural-a3d2bu-1jo05ay","procedural-bpbb92-3e1zj6","procedural-br6kgl-msjx29","procedural-bt5lim-11f38a6","procedural-bu4keq-7xla02","procedural-c7m98d-o4eld1","procedural-ch9aar-1w3rgf","procedural-crfwji-20xuva","procedural-cvkgux-zfcawx","procedural-cxs3fk-1y3w3q4","procedural-czdu2y-1epsd8i","procedural-eaohvj-px6p2r","procedural-eb5ryn-195z35n","procedural-ehwc0b-beyusv","procedural-fije1f-1jy35wn","procedural-fnks79-13t5su9","procedural-fvt8t7-duypv","procedural-g5qz5i-kxpe0i","procedural-gbkpuv-7z223n","procedural-gekhz2-uodg6a","procedural-gfz95l-4e24lt","procedural-gpzkm7-h0esb7","procedural-gu0jci-1vso5ma","procedural-h759dq-yxxy7u","procedural-h7rq98-12ap60g","procedural-h7xwva-byrzdq","procedural-hrn9v3-1w216ff","procedural-hte4hb-1eog29b","procedural-hyfzh9-k92zdl","procedural-j1f1g1-1o6p6y9","procedural-jegscz-145qzjj","procedural-jenrxx-1s860o9","procedural-jrvak5-1qzyd7h","procedural-jssfi6-vpfesm","procedural-k9anbc-ev9bd4","procedural-kb6ofg-190v31w","procedural-kdsvvv-1oqjda3","procedural-kfpxzl-16w9lcl","procedural-khd99r-18s223b","procedural-kmrjbz-4cg5nz","procedural-knvimp-134tqpt","procedural-l1z15z-idabub","procedural-l80d0r-11adu3z","procedural-l8jffx-yn9z9p","procedural-lbdguz-185tixv","procedural-ll71hc-1myq2rg","procedural-m6flya-1cuvsji","procedural-ma74v9-17lzqo5","procedural-mcmend-k1nde5","procedural-n0sz9n-zwhoeb","procedural-ne5gp6-1c09j82","procedural-nrc9w4-jp70lc","procedural-nsbgr2-12r0lfm","procedural-nsng4f-kjn82f","procedural-o0xlc6-1u0d502","procedural-o3uu8-axl0tw","procedural-o8eqyv-15540br","procedural-ocxmy1-1uqaay5","procedural-pzb65x-1bqvtbh","procedural-q67a56-1xhb0qq","procedural-qcisnr-603otb","procedural-qev0en-mkie3r","procedural-qll8nw-6wsw24","procedural-qqd7or-b1dczr","procedural-qr712n-1xh8dw3","procedural-qwqcc8-1gim304","procedural-r9c12z-uqjcf","procedural-rbviit-bqoayp","procedural-rdx1dp-15kqzhx","procedural-rfplup-grq6ct","procedural-rjdq5i-195suj6","procedural-rxztro-da330k","procedural-s0f9vv-1foojqj","procedural-s0rk62-1xfcxcq","procedural-s12u2e-eubw6u","procedural-s8hq71-1yvzz2p","procedural-sf6jra-l2yjyu","procedural-soeznb-149yl0j","procedural-spomld-1yozayd","procedural-sszdhl-6girb9","procedural-syrowx-14buk2l","procedural-sz6fjk-wj1lv0","procedural-tc4rhx-30frix","procedural-tmc4vc-1f21c2s","procedural-twtxxj-o0ch67","procedural-u2oz11-10brerl","procedural-u9cjv5-1viev41","procedural-uhyh9u-1so37a6","procedural-uqpnlj-1fb6tvn","procedural-us2xy3-l5drz7","procedural-v96ory-143p8z2","procedural-vldkwm-a0vkum","procedural-vpvjyp-1jkiev1","procedural-wk3egh-13yqj3p","procedural-wqytx7-vl0xzz","procedural-x3nbk9-dfni1t","procedural-x92vgm-r528s2","procedural-xph3ha-1c69tsa","procedural-y77xxm-md41ca","procedural-y7955s-14m7kss","procedural-yag0yb-1wpng9f","procedural-yeuueu-v5daxe","procedural-yp9emt-9uysqp","procedural-ytan3q-tlyir6","procedural-yzzw6a-1ixpu5u","procedural-zcvknf-k3bolr","procedural-zdzb5d-2s772p","procedural-zfpwm-kzffhq","procedural-ztr0nx-1v4l6hl"]);
const dailyWords={en:['Daily puzzle','Puzzle training','Challenges adapted to your skill','Solve daily puzzle','Solved today','Play again','Back to puzzles'],ru:['Задача дня','Тренировка','Сложность подстраивается под твой уровень','Решить задачу дня','Решено сегодня','Играть снова','К головоломкам'],es:['Problema del día','Entrenamiento','Desafíos adaptados a tu nivel','Resolver problema del día','Resuelto hoy','Volver a jugar','Volver a problemas'],de:['Tagesaufgabe','Aufgabentraining','Aufgaben passend zu deinem Niveau','Tagesaufgabe lösen','Heute gelöst','Erneut spielen','Zu den Aufgaben'],fr:['Énigme du jour','Entraînement','Des défis adaptés à ton niveau','Résoudre l’énigme du jour','Résolue aujourd’hui','Rejouer','Retour aux énigmes'],sv:['Dagens pussel','Pusselträning','Utmaningar anpassade till din nivå','Lös dagens pussel','Löst idag','Spela igen','Till pusslen'],nb:['Dagens oppgave','Oppgavetrening','Utfordringer tilpasset nivået ditt','Løs dagens oppgave','Løst i dag','Spill igjen','Til oppgavene'],da:['Dagens opgave','Opgavetræning','Udfordringer tilpasset dit niveau','Løs dagens opgave','Løst i dag','Spil igen','Til opgaverne'],pl:['Zadanie dnia','Trening zadań','Wyzwania dopasowane do twojego poziomu','Rozwiąż zadanie dnia','Rozwiązano dzisiaj','Zagraj ponownie','Do zadań'],uk:['Задача дня','Тренування','Задачі відповідно до твого рівня','Розв’язати задачу дня','Розв’язано сьогодні','Грати знову','До задач']};
const dailyChallengeCopy={
 en:['Find the best move','Not the best move. Try again.','Lives remaining: {n} of 5'],
 ru:['Найдите лучший ход','Не лучший ход. Попробуйте ещё раз.','Осталось жизней: {n} из 5'],
 es:['Encuentra la mejor jugada','No es la mejor jugada. Inténtalo de nuevo.','Vidas restantes: {n} de 5'],
 de:['Finde den besten Zug','Nicht der beste Zug. Versuche es erneut.','Verbleibende Leben: {n} von 5'],
 fr:['Trouvez le meilleur coup','Ce n’est pas le meilleur coup. Réessayez.','Vies restantes : {n} sur 5'],
 sv:['Hitta det bästa draget','Inte det bästa draget. Försök igen.','Liv kvar: {n} av 5'],
 nb:['Finn det beste trekket','Ikke det beste trekket. Prøv igjen.','Liv igjen: {n} av 5'],
 da:['Find det bedste træk','Ikke det bedste træk. Prøv igen.','Liv tilbage: {n} af 5'],
 pl:['Znajdź najlepszy ruch','To nie jest najlepszy ruch. Spróbuj ponownie.','Pozostałe życia: {n} z 5'],
 uk:['Знайдіть найкращий хід','Не найкращий хід. Спробуйте ще раз.','Залишилося життів: {n} з 5']
};
function dailyChallengeText(key){return (dailyChallengeCopy[lang]||dailyChallengeCopy.en)[{best:0,wrong:1,lives:2}[key]]}
const dw=i=>(dailyWords[lang]||dailyWords.en)[i];
// Local calendar date, shared date-to-puzzle mapping.
function dailyPuzzleDay(date=new Date()){return streakLocalDay(date)}
// Calendar v2, 12 weeks, Monday-aligned. Existing dates retain v1 positions.
// Each week's seven fixed positions have strictly increasing engine difficulty estimates.
// Reserve proof lines are full-length on at least one saved branch; wins can finish early.
const DAILY_WEEKLY_START=20801,DAILY_WEEKLY_CUTOVER=20803;
const DAILY_WEEKLY_IDS=Object.freeze(["procedural-15catrt-1m8purt","procedural-crfwji-20xuva","procedural-jrvak5-1qzyd7h","procedural-1adkih-xi02vt","procedural-149vqke-gg0fbe","procedural-tezat5-1c4qp21","procedural-k58a9y-bb88b6","procedural-wk3egh-13yqj3p","procedural-8xalwf-1fmzgfb","procedural-vpvjyp-1jkiev1","procedural-8han5l-z9vowl","procedural-ivv4g3-6lxlwr","procedural-1n3syq7-1nivpmv","procedural-1nc1w0a-kh9jty","procedural-16i43s4-1rdxqk4","procedural-1wzlm6z-hhoxp7","procedural-eb5ryn-195z35n","procedural-vtn13l-xqrowx","procedural-e72stl-6crhmd","procedural-mwfvny-1rwwed2","procedural-skhbfv-7u5dgv","procedural-1eu10gk-29b2ao","procedural-o0xlc6-1u0d502","procedural-h7xwva-byrzdq","procedural-1bxktmg-1u2uco4","procedural-o2r94z-10h58wb","procedural-15ee95m-1qivhhe","procedural-bs7min-1kfomu3","procedural-12iz58a-1giz9xq","procedural-590h7n-vyamkv","procedural-czdu2y-1epsd8i","procedural-l49rav-lzas8b","procedural-865iyx-fvqcsl","procedural-wj4kg7-1wvzsz","procedural-1vpyffr-1dkf0on","procedural-1h7joji-w1kc86","procedural-xph3ha-1c69tsa","procedural-12vq2d2-1bywjjy","procedural-126z5tx-fyz0f5","procedural-n7gn3p-1jg8l3p","procedural-sruw81-176c0b9","procedural-1xrenll-1qjcg3x","procedural-pyekg3-p43s5f","procedural-j1f1g1-1o6p6y9","procedural-yp9emt-9uysqp","procedural-1hmaqqa-prncbe","procedural-33cnxu-vkwgei","procedural-uktonm-oz115q","procedural-ufbr49-1x4n345","procedural-1a43bid-12ak5ct","procedural-9rzms7-s3cllv","procedural-bu4keq-7xla02","procedural-s9tp6o-1qt3a48","procedural-31hwsx-1vsvfat","procedural-1v86hmg-16vf1ik","procedural-14jr74f-1dqsmq7","procedural-kdsvvv-1oqjda3","procedural-61xctb-nv296z","procedural-187pm6f-13861fb","procedural-693r8k-1ct9zmo","procedural-msxyha-sihsaa","procedural-1kgsh49-muuv8h","procedural-129acwi-1ty5rce","procedural-o8eqyv-15540br","procedural-qev0en-mkie3r","procedural-ne5gp6-1c09j82","procedural-fg373x-1p1lvxt","procedural-1minn86-ujgjdy","procedural-i6znn5-16ewuvp","procedural-1244t75-1lef88x","procedural-4pdw2p-b8hzl9","procedural-7xlllw-hzswks","procedural-rdx1dp-15kqzhx","procedural-kmsddt-1xttg1p","procedural-13x2fa0-1gzbtqs","procedural-djkcn2-1yijyze","procedural-10eyrld-i0a7t9","procedural-1q8000h-b0hw4l","procedural-1b9fx1v-1c5xc53","procedural-br6kgl-msjx29","procedural-1q0nye4-1s6pano","procedural-1ae894p-c8rg25","procedural-153uv0h-18tcuat","procedural-11b0p3c-10hx6p4"]);
// Calendar v3: frozen shared snapshot, ranked by position Elo alone. Existing dates stay unchanged.
const DAILY_ELO_START=20808;
const DAILY_ELO_IDS=Object.freeze(["procedural-ftxlci-1b4cob2","procedural-q67a56-1xhb0qq","procedural-12a0z3p-1tx30z9","procedural-n7gn3p-1jg8l3p","procedural-egkru9-rcdy8h","procedural-11b0p3c-10hx6p4","procedural-5c6dnj-4agd0f","procedural-qcisnr-603otb","procedural-1oa53oo-wqzn7s","procedural-15nf3j2-19z44ii","procedural-8msyvt-1vci8tx","procedural-1l5qywl-1xd763l","procedural-129acwi-1ty5rce","procedural-5hfmsn-oo6q53","procedural-1e7z46l-miwrm5","procedural-16wmfb8-1n4yegw","procedural-1riq734-7mccmc","procedural-1ieesis-1o11tmg","procedural-l6a91n-1lwfd23","procedural-1i6a72v-1m3eyz3","procedural-1e5s3qh-ybtled","procedural-1ugg1vv-1184yy3","procedural-1wwbsv7-19g2k0v","procedural-1rtx5xs-1r7skzo","procedural-1ym5jnv-1jez3cf","procedural-1yetnau-15tsibe","procedural-5h9g5v-moe42r","procedural-tirxbz-1d9xmkn","procedural-1iowfac-1duh80k","procedural-155n2yw-3z5chk","procedural-1a8gw3d-orto7t","procedural-ilyefx-18w0fsp","procedural-1ba50go-mkgo8s","procedural-1xrenll-1qjcg3x","procedural-1nnwdqt-1om5s9t","procedural-l80d0r-11adu3z","procedural-1i15lw6-vc6el6","procedural-1cbxo3u-5ybn1i","procedural-1aapbln-3f08jn","procedural-1n1hseb-14637a7","procedural-1nc1w0a-kh9jty","procedural-m6mdkt-1nbzg21","procedural-nsng4f-kjn82f","procedural-j1f1g1-1o6p6y9","procedural-jenrxx-1s860o9","procedural-1ae894p-c8rg25","procedural-4u0kx9-15zz5yd","procedural-j5vo6n-1bn97of","procedural-17tetcf-kujv6v","procedural-s0f9vv-1foojqj","procedural-1ur8ooe-13avple","procedural-1hmaqqa-prncbe","procedural-1ihted8-11ml3ss","procedural-1kgsh49-muuv8h","procedural-18mnfa3-i70crb","procedural-1tnw4fu-1rf1f8e","procedural-8v9ymi-16zzidm","procedural-rjdq5i-195suj6","procedural-1hcwxsg-1witui8","procedural-14rtgic-1vv9y5o","procedural-7pl4hs-18l9k5c","procedural-ufbr49-1x4n345","procedural-skhbfv-7u5dgv","procedural-1ijeere-51bmhu","procedural-2qlywx-13x5np","procedural-1ecrx7s-wxwbtg","procedural-1ad6p3c-1rfc1d8","procedural-x0rxvd-4dzigd","procedural-1rjlltj-1ty7div","procedural-10eyrld-i0a7t9","procedural-1prd68f-61a43b","procedural-s12u2e-eubw6u","procedural-12zmtau-5t32ge","procedural-1ntxtqz-2cdwuv","procedural-sruw81-176c0b9","procedural-e5cd1a-wfbeuq","procedural-bs7min-1kfomu3","procedural-1i24vnt-1hm5p4t","procedural-y77xxm-md41ca","procedural-vwbzey-xxm3j2","procedural-1f9n69b-wrc9mv","procedural-zrm7ly-xlh83u","procedural-3i2uam-dgfpc2","procedural-8wknlv-9kxkwb"]);
const DAILY_ELO_RATINGS=Object.freeze([750,900,1050,1200,1350,1500,1700,750,900,1050,1200,1350,1500,1725,750,900,1050,1200,1350,1500,1675,750,900,1050,1200,1350,1500,1725,750,900,1050,1200,1350,1500,1675,750,900,1050,1200,1350,1475,1675,750,900,1050,1200,1350,1475,1650,775,900,1050,1200,1325,1475,1625,775,900,1050,1200,1325,1525,1600,775,900,1050,1200,1325,1475,1800,775,900,1050,1200,1375,1475,1575,775,900,1050,1200,1325,1475,1550]);
// Web calendar v4. Entries contain a source opening, replacement suffix,
// one proven line and a frozen rating. Never recycle a date.
const ROYAL_START=20805;
const ROYAL_DAYS=[["procedural-15x07h5-1419ukl",[[38,36],[31,29],[45,47],[29,32],[26,12],[17,14],[10,7],[32,46],[21,14],[24,17],[27,26],[17,31],[3,2],[31,30],[7,11],[30,44],[2,4],[46,47],[14,7],[23,37],[36,43],[47,40]],[[11,46],[40,41],[46,45]],900],["procedural-tc4rhx-30frix",[[42,33],[39,12],[5,77],[20,29],[74,73],[49,67],[18,27]],[[67,71],[66,63],[71,80]],950],["procedural-1adkih-xi02vt",[[21,14],[23,44],[22,43],[25,11],[26,12],[17,18],[38,36],[18,39],[10,8],[24,22],[36,38],[22,21],[8,11],[39,32],[38,40],[21,24],[27,34],[24,27],[40,38],[32,39],[12,40],[27,25],[43,29],[25,24],[29,22],[24,10],[14,7],[10,9],[22,26],[9,8],[11,32],[8,9],[32,25],[9,2],[38,36],[2,30],[3,38],[30,33],[45,44],[33,32],[25,18],[32,39],[36,29],[39,46],[26,19],[46,32],[34,27],[32,30],[27,22],[30,23],[18,15],[23,25],[15,14],[25,23],[38,10],[23,24],[44,16],[24,23],[29,36],[23,30],[36,39],[30,23],[40,47],[23,24],[19,18],[24,45],[39,32],[45,17]],[[32,31],[17,24],[18,25],[24,23],[31,30]],1050],["procedural-856x6r-r441a7",[[27,20],[47,45]],[[24,3],[38,40],[3,0]],775],["procedural-12iz58a-1giz9xq",[[26,40],[17,16],[38,37],[31,32],[40,41],[32,34],[37,41],[16,2],[45,47],[25,46],[22,1],[23,2],[21,22],[46,32],[22,1],[32,18],[27,25],[18,14],[41,37],[14,17],[1,36],[17,15],[3,1],[24,21],[25,32],[21,35],[36,43],[35,36],[32,31],[36,29],[1,4],[29,28],[37,16],[15,1],[4,2],[28,7],[43,8],[7,35],[31,38],[35,36],[16,23],[36,22],[2,23],[22,36]],[[8,29],[36,35],[29,28]],825],["procedural-1uuydhl-1ksrtg5",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[16,9],[8,15],[9,10],[15,19],[35,37],[19,17],[37,35],[17,19],[41,36],[19,12]],[[21,26],[12,13],[27,20]],850],["procedural-1rtx5xs-1r7skzo",[[5,14],[41,40],[43,52],[40,31],[22,20],[31,49],[35,32]],[[49,45],[4,13],[45,72]],900],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[22,29],[9,2],[19,26],[31,17],[45,46],[18,25],[3,5],[2,3]],[[29,8],[25,23],[8,9]],925],["procedural-1b7n3ap-1plg9h5",[[4,13],[24,25],[2,20],[40,43],[46,55],[56,58],[20,38]],[[43,79],[23,32],[79,80]],950],["procedural-1q8000h-b0hw4l",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[3,2],[8,22],[2,5],[22,24],[41,37],[24,26],[45,38],[26,24],[37,30],[24,26],[21,22],[26,23]],[[27,25],[23,24],[16,17],[24,23],[17,16]],1050],["procedural-1mzeq3o-6ezrnk",[[28,35],[23,37]],[[24,21],[37,39],[21,0]],775],["procedural-15x07h5-1419ukl",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[3,2],[8,43],[2,5],[43,1],[16,18],[1,8],[45,31],[8,9],[18,25],[9,30],[5,26],[30,9],[31,33],[9,12]],[[25,11],[12,5],[11,4]],825],["procedural-wu8xyo-1p4pe0g",[[12,47],[28,35],[47,46],[35,37],[34,41]],[[22,1],[21,26],[1,0]],850],["procedural-1hrtij7-1lo8tlr",[[45,44],[25,11],[26,12],[24,26],[38,45],[23,25],[45,38],[25,32],[10,9],[32,11],[3,10],[26,19],[22,8],[19,47],[10,31],[47,40],[31,34],[40,39],[27,25],[39,46],[25,26],[46,25],[26,19],[25,26],[9,10],[26,40]],[[34,33],[40,41],[33,34]],875],["procedural-1wzlm6z-hhoxp7",[[66,63],[47,45],[51,48],[28,1],[12,30]],[[22,26],[48,57],[26,8]],900],["procedural-1hmaqqa-prncbe",[[10,12],[17,16],[38,40],[31,33],[45,38],[33,30],[27,34],[24,31],[22,8],[25,4],[12,5],[31,17],[21,22],[17,10],[5,19],[16,14],[22,23],[30,28],[34,33],[10,9],[23,37],[9,11],[38,39],[28,35]],[[39,18],[11,13],[19,20]],925],["procedural-1fufmoj-o6qofn",[[67,58],[50,51],[37,73],[18,54],[5,7],[41,32],[73,46]],[[40,36],[58,67],[36,0]],975],["procedural-16v17kg-e2wk0s",[[34,31],[24,10],[31,28]],[[10,7],[12,5],[7,0]],775],["procedural-12iz58a-1giz9xq",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[3,10],[8,9],[10,17],[9,13],[21,23],[13,7],[27,25],[7,8],[16,15],[8,10],[45,43],[10,8],[35,39],[8,1],[39,46],[1,8]],[[23,9],[8,7],[15,14]],825],["procedural-1ecrx7s-wxwbtg",[[26,33],[16,23],[21,14],[25,4],[35,28]],[[38,35],[3,10],[35,42]],850],["procedural-1rtx5xs-1r7skzo",[[41,37],[10,13],[3,57],[43,16]],[[37,1],[64,65],[1,0]],900],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[27,6],[9,2],[19,26],[31,17],[21,42],[18,20],[3,5],[2,3]],[[22,8],[20,48],[8,9]],925],["procedural-tc4rhx-30frix",[[5,32],[38,47],[36,54],[49,67],[3,1],[47,48],[35,33]],[[67,71],[66,63],[71,80]],950],["procedural-1hrtij7-1lo8tlr",[[45,44],[25,11],[26,12],[24,26],[38,45],[23,25],[45,38],[25,32],[10,9],[32,11],[3,10],[26,19],[22,8],[19,47],[10,31],[47,40],[31,34],[40,39],[27,25],[39,46],[9,30],[46,32],[34,33],[32,31],[12,19],[31,10],[25,23],[10,17],[33,32],[17,31]],[[19,17],[31,24],[32,25],[24,31],[25,32]],1050],["procedural-856x6r-r441a7",[[41,34],[24,25],[34,29]],[[25,46],[45,43],[46,48]],775],["procedural-15x07h5-1419ukl",[[22,8],[31,28],[38,35],[23,16],[10,12],[24,38],[27,13],[17,20],[8,29],[20,27],[12,26],[38,40],[3,38],[16,44],[29,22],[44,9],[22,43],[9,44],[21,22],[44,43],[22,36],[27,41]],[[26,33],[40,39],[33,40]],825],["procedural-1ljhyq8-1cspd9g",[[38,39],[44,43],[39,35]],[[24,45],[2,9],[45,48]],850],["procedural-15ee95m-1qivhhe",[[3,1],[23,2],[10,8],[31,34],[38,41],[2,4],[27,34],[24,31],[22,43],[31,38],[8,10],[38,36],[10,3],[36,35],[26,5],[25,39],[43,29],[39,4],[34,32],[4,18],[45,46],[18,14],[3,38],[35,28],[29,36],[28,31],[41,34],[31,30],[38,10],[30,23],[10,17],[23,27],[32,39],[27,13],[17,18],[13,20],[39,41],[14,21],[36,8],[21,26],[41,38],[26,19]],[[8,13],[19,26],[34,27]],875],["procedural-1ugg1vv-1184yy3",[[27,41],[31,29],[38,36],[25,46],[41,37],[46,39],[10,12],[17,20],[21,35],[20,27],[36,29],[24,25],[29,31],[39,38],[3,31],[23,16],[12,33],[27,20],[35,36],[25,4],[22,26],[4,32],[33,34],[16,30],[45,31],[32,33],[36,1],[33,40],[31,38],[30,23],[37,44],[23,22],[34,32],[20,19]],[[32,33],[22,21],[44,47]],900],["procedural-1rhr091-17l9et9",[[40,22],[43,61],[18,45],[44,42],[50,23],[10,37]],[[22,18],[4,13],[18,0]],950],["procedural-1adkih-xi02vt",[[21,14],[23,44],[22,43],[25,11],[26,12],[17,18],[38,36],[18,39],[10,8],[24,22],[36,38],[22,21],[8,11],[39,32],[38,40],[21,24],[27,34],[24,27],[40,38],[32,39],[12,40],[27,25],[43,29],[25,24],[29,22],[24,10],[14,7],[10,9],[22,26],[9,8],[11,32],[8,9],[32,25],[9,2],[38,36],[2,30],[3,38],[30,33],[45,44],[33,32],[25,18],[32,39],[36,29],[39,46],[38,10],[46,45],[29,36],[45,24],[36,1],[24,25],[34,30],[25,23],[30,32],[23,25]],[[44,23],[25,24],[32,31],[24,25],[31,32]],1050],["procedural-1m41ryf-1ymrdbb",[[32,18],[26,25],[16,2],[36,15]],[[18,4],[25,26],[4,6]],775],["procedural-12iz58a-1giz9xq",[[26,40],[17,16],[38,37],[31,32],[40,41],[32,34],[37,41],[16,2],[45,47],[25,46],[22,1],[23,2],[21,22],[46,32],[22,1],[32,18],[27,25],[18,14],[41,37],[14,17],[1,36],[17,15],[3,1],[24,21],[25,32],[21,35],[36,43],[35,36],[32,31],[36,29],[1,4],[29,28],[37,16],[15,1],[4,2],[28,7],[43,15],[7,35],[31,38],[35,36]],[[15,29],[36,35],[29,28]],825],["procedural-c7m98d-o4eld1",[[44,47],[20,13]],[[25,4],[1,22],[4,6]],850],["procedural-1imfbx7-nw5po3",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[16,2],[8,11],[45,38],[11,13],[27,26],[13,10],[2,30],[10,13],[21,28],[13,12]],[[38,10],[12,13],[41,20]],875],["procedural-1wzlm6z-hhoxp7",[[47,65],[12,15],[22,24],[18,63]],[[24,26],[20,18],[26,8]],900],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[22,36],[9,2],[19,26],[31,17],[21,42],[18,20],[3,5],[2,3]],[[36,8],[3,0],[8,9]],925],["procedural-rdx1dp-15kqzhx",[[4,5],[62,60]],[[6,15],[23,21],[5,8]],975],["procedural-1oe3po4-j1t6dc",[[4,3],[28,34],[36,37]],[[24,45],[20,13],[45,48]],775],["procedural-1pnomcu-4pb9i2",[[27,34],[23,9],[22,8],[17,15],[21,22],[31,30],[38,39],[30,28],[8,1],[28,32],[45,31],[25,18],[26,33],[18,4],[22,29],[24,22],[33,5],[22,8],[29,30],[8,7],[39,32],[7,9],[5,4],[9,2],[34,20],[2,23],[32,11],[23,22],[30,28],[22,1],[11,12],[1,15],[31,30],[15,22],[4,46],[22,25],[30,32],[25,22],[32,39],[22,23],[39,41],[23,37],[12,5],[37,40],[46,44],[40,12],[5,4],[12,11],[41,37],[11,39],[20,17],[39,46],[37,39],[46,47],[28,33],[47,46],[39,40],[46,32],[17,14],[32,18],[44,45],[18,20],[10,8],[20,17],[8,9],[17,15],[9,10],[15,8]],[[14,15],[8,7],[15,14]],850],["procedural-twtxxj-o0ch67",[[38,39],[23,9],[22,8],[31,34],[39,41],[25,39],[45,38],[24,25],[26,40],[17,16],[40,5],[25,4],[27,23],[16,2],[23,27],[2,3],[27,22],[4,25],[10,9],[25,27],[22,29],[3,5],[29,31],[5,12],[41,34],[12,33],[8,36],[33,19],[21,26],[19,20]],[[9,13],[20,18],[13,20]],875],["procedural-1minn86-ujgjdy",[[43,42],[4,3],[42,15],[2,38],[30,27],[75,73]],[[15,9],[17,26],[9,0]],900],["procedural-3mkcgj-122j8tn",[[22,29],[17,19],[10,12],[23,2],[29,28],[25,4],[27,34],[4,3],[12,11],[24,17],[21,7],[17,14],[34,20],[14,16],[26,19],[16,37],[11,4],[31,34],[4,25],[3,4],[20,13],[34,30]],[[28,29],[30,34],[29,36]],925],["procedural-6lzwer-eruonz",[[40,13],[76,77],[41,36],[67,66]],[[13,17],[10,19],[17,8]],950],["procedural-10vtmbd-r566et",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[3,10],[8,9],[16,15],[9,23],[41,34],[23,37],[21,14],[37,9],[34,32],[9,2],[14,7],[2,9],[27,22],[9,16],[32,18],[16,37],[22,26],[37,38],[15,16],[38,24],[35,41],[24,17]],[[45,31],[17,24],[16,23],[24,25],[31,32]],1050],["procedural-a9fhr4-1abouec",[[31,30],[22,1],[30,29],[10,31],[29,36],[45,47]],[[36,35],[31,45],[35,42]],775],["procedural-1eu10gk-29b2ao",[[25,32],[23,30],[3,2],[36,39],[17,15],[30,16]],[[32,4],[16,19],[4,6]],825],["procedural-15x07h5-1419ukl",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,25],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[3,2],[8,43],[2,5],[43,1],[16,18],[1,8],[45,31],[8,9],[35,28],[9,30],[5,26],[30,9],[31,33],[9,12]],[[18,11],[12,5],[11,4]],850],["procedural-1m6swrn-j397k3",[[47,56],[45,9],[56,55],[31,49]],[[38,74],[29,30],[74,72]],875],["procedural-wmbvu1-1tx3pd1",[[21,14],[17,19],[10,12],[31,29],[14,28],[25,39],[38,36],[24,10],[28,29],[39,25],[22,8],[25,18],[8,22],[10,9],[3,4],[9,2],[29,32],[2,37],[32,34],[37,38],[22,23],[38,39],[4,5],[18,15],[45,43],[39,18],[5,1],[15,16],[1,5],[16,2],[23,16],[18,19]],[[16,18],[19,20],[12,13]],900],["procedural-1rhr091-17l9et9",[[40,37],[4,49],[2,65],[69,70],[65,20],[35,32]],[[37,73],[5,14],[73,72]],950],["procedural-o8eqyv-15540br",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[45,43],[8,11],[43,22],[11,10],[27,20],[10,12],[41,37],[12,5],[16,14],[5,19],[14,15],[19,17],[22,25],[17,19],[37,9],[19,12],[20,41],[12,47],[21,22],[47,44],[3,10],[44,45],[35,14],[45,44],[9,30],[44,43],[25,18],[43,45],[15,16],[45,24],[14,7],[24,23]],[[18,25],[23,24],[30,31],[24,23],[31,30]],1050],["procedural-1wt4b8x-niecth",[[37,40],[20,41],[35,38],[25,24],[38,39],[24,23],[45,44]],[[23,27],[22,29],[27,6]],775],["procedural-12iz58a-1giz9xq",[[3,1],[23,2],[10,8],[31,34],[38,41],[2,4],[27,34],[24,31],[22,43],[31,38],[8,10],[38,36],[10,3],[36,35],[26,5],[25,39],[43,29],[39,4],[34,32],[4,18],[45,46],[18,14],[3,38],[35,28],[29,36],[28,31],[41,34],[31,30],[38,10],[30,23],[10,17],[23,27],[32,39],[27,13],[17,18],[13,20],[39,32],[14,21],[36,8],[21,26],[8,12],[26,27]],[[12,13],[27,26],[34,27]],825],["procedural-1tw3ev-14nv49z",[[21,35],[23,44],[3,2],[31,28],[22,23],[25,46],[26,5],[46,4],[27,20],[4,3],[38,36],[24,25],[2,1],[3,2],[23,30],[25,22],[20,18],[17,10],[18,17],[22,8],[30,29],[2,3],[29,34],[44,2],[34,13],[2,30],[13,34],[8,29]],[[17,15],[30,44],[15,22]],850],["procedural-13x2fa0-1gzbtqs",[[43,25],[45,46]],[[25,26],[31,49],[26,8]],875],["procedural-1ecrx7s-wxwbtg",[[22,8],[31,28],[38,35],[23,16],[10,12],[24,38],[27,13],[17,20],[8,29],[20,27],[12,26],[38,40],[3,38],[40,47],[29,8],[16,17],[26,12],[47,33],[21,23],[27,20],[8,22],[33,40]],[[12,33],[17,18],[45,47]],900],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[22,15],[9,2],[19,26],[31,17],[21,42],[18,20],[3,5],[2,3]],[[15,8],[3,0],[8,9]],925],["procedural-1fufmoj-o6qofn",[[67,65],[2,38],[69,71],[38,56],[43,7],[40,22],[76,78]],[[22,26],[37,64],[26,8]],975],["procedural-13uyvbh-1nz2z6p",[[26,25],[32,39],[45,46]],[[39,41],[34,33],[41,48]],775],["procedural-qcisnr-603otb",[[27,41],[31,29],[38,36],[25,46],[41,37],[46,39],[10,12],[17,20],[21,35],[20,27],[36,29],[24,25],[29,31],[39,38],[3,31],[23,16],[12,33],[27,20],[35,36],[25,4],[22,26],[4,32],[33,34],[16,30],[45,31],[32,33],[34,27],[30,2],[36,43],[33,34],[31,38],[34,33],[43,45],[33,40]],[[26,33],[40,41],[33,34]],850],["procedural-1m6swrn-j397k3",[[29,30],[52,47],[61,58]],[[38,2],[4,7],[2,0]],875],["procedural-15x07h5-1419ukl",[[22,8],[31,28],[38,35],[23,16],[10,12],[24,38],[27,13],[17,20],[35,28],[20,27],[12,26],[38,40],[3,38],[16,44]],[[28,33],[40,41],[33,34]],900],["procedural-126z5tx-fyz0f5",[[23,5],[16,11],[5,3],[42,43],[40,67],[1,37]],[[67,71],[21,22],[71,80]],925],["procedural-g5qz5i-kxpe0i",[[45,47],[24,26],[47,46],[4,13],[23,32],[51,24],[37,36]],[[13,17],[62,71],[17,8]],950],["procedural-1bpbwyu-o1jwi2",[[22,29],[25,46],[26,47],[31,30],[38,31],[23,16],[47,5],[16,37],[45,46],[37,38],[5,19],[38,35],[21,28],[24,23],[3,2],[17,18],[10,9],[23,24],[9,23],[18,32],[29,31],[32,25],[23,22],[24,17],[19,26],[17,16],[22,36],[16,44],[2,30],[44,43],[27,20],[43,44],[30,9],[44,45],[28,35],[45,44],[20,14],[44,30],[35,28],[30,29],[14,18],[29,8],[46,32],[8,22],[28,29],[22,25]],[[9,23],[25,24],[18,17],[24,25],[17,18]],1025],["procedural-16v17kg-e2wk0s",[[26,40],[25,18],[40,19],[10,9],[12,10],[18,32],[19,47]],[[9,7],[10,17],[7,0]],775],["procedural-12iz58a-1giz9xq",[[26,40],[17,16],[38,37],[31,32],[40,5],[32,34],[37,41],[16,2],[45,47],[25,46],[22,1],[23,2],[21,22],[46,32],[22,1],[32,18],[27,25],[18,14],[41,37],[14,17],[1,36],[17,15],[3,1],[24,21],[25,32],[21,35],[36,43],[35,36],[32,31],[36,29],[1,4],[29,28],[37,16],[15,36],[31,29],[28,35],[10,12],[35,38],[12,26],[38,36]],[[16,37],[36,35],[29,28]],825],["procedural-1ljhyq8-1cspd9g",[[38,40],[28,30],[2,16],[24,45],[10,13]],[[44,37],[16,9],[45,42]],850],["procedural-kqbvze-1nz2nbu",[[3,1],[23,2],[10,8],[31,34],[38,41],[2,4],[27,34],[24,31],[22,43],[31,38],[8,10],[38,36],[10,3],[36,35],[26,5],[25,39],[43,29],[39,4],[34,32],[4,18],[45,46],[18,14],[3,38],[35,28],[29,36],[28,31],[41,34],[31,30],[38,10],[30,23],[10,17],[23,27],[32,39],[27,13],[17,18],[13,20],[39,41],[14,21],[36,8],[21,14],[18,11],[14,19]],[[11,13],[19,17],[34,27]],875],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[22,1],[9,2],[19,26],[31,17],[21,42],[18,20],[3,5],[2,3]],[[1,8],[3,0],[8,9]],925],["procedural-rdx1dp-15kqzhx",[[4,22],[51,48],[78,69],[40,49],[27,29],[49,52],[69,70]],[[52,7],[76,67],[7,8]],950],["procedural-1adkih-xi02vt",[[21,14],[23,44],[22,43],[25,11],[26,12],[17,18],[38,36],[18,39],[10,8],[24,22],[36,38],[22,21],[8,11],[39,32],[38,40],[21,24],[27,34],[24,27],[40,38],[32,39],[12,40],[27,25],[43,29],[25,24],[29,22],[24,10],[14,7],[10,9],[22,26],[9,8],[11,32],[8,9],[32,25],[9,2],[38,36],[2,30],[3,38],[30,33],[45,44],[33,32],[25,18],[32,39],[36,29],[39,46],[34,33],[46,39],[18,4],[39,18],[29,8],[18,32],[40,41],[32,29],[44,47],[29,43],[4,25],[43,29],[8,10],[29,15],[38,37],[15,16],[33,32],[16,23],[47,40],[23,22],[25,18],[22,25]],[[37,23],[25,24],[32,31],[24,25],[31,32]],1050],["procedural-856x6r-r441a7",[[24,31],[41,39]],[[31,3],[38,37],[3,0]],775],["procedural-15ee95m-1qivhhe",[[3,1],[23,2],[10,8],[31,34],[38,41],[2,4],[27,34],[24,31],[22,43],[31,38],[8,10],[38,36],[10,3],[36,35],[26,5],[25,39],[43,29],[39,4],[34,32],[4,18],[45,46],[18,14],[3,38],[35,28],[29,36],[28,31],[41,34],[31,30],[38,10],[30,23],[10,17],[23,27],[32,39],[27,13],[17,18],[13,20],[39,41],[14,21],[36,8],[21,26],[34,32],[26,27],[41,34],[27,22],[32,30],[22,26],[8,12],[26,27]],[[12,13],[27,26],[34,27]],850],["procedural-14zu7l1-8jrg4x",[[1,3],[38,65],[13,11],[52,48],[29,20]],[[65,74],[3,2],[74,72]],875],["procedural-15x07h5-1419ukl",[[27,41],[31,29],[38,36],[25,46],[41,37],[46,39],[10,12],[17,20],[21,35],[20,27],[36,29],[24,25],[29,31],[39,38],[3,31],[23,16],[12,33],[27,20],[35,36],[25,4],[22,26],[4,32],[26,19],[16,9],[37,16],[32,39]],[[31,32],[39,41],[33,34]],900],["procedural-e72stl-6crhmd",[[40,13],[36,38],[41,32],[38,2]],[[13,9],[18,19],[9,0]],925],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[22,29],[9,2],[19,26],[31,17],[26,47],[18,20],[3,5],[2,3]],[[29,8],[3,0],[8,9]],950],["procedural-wqytx7-vl0xzz",[[40,13],[27,30],[74,73],[23,18],[24,21],[30,35]],[[13,9],[37,41],[9,0]],975],["procedural-b9ykwc-1j7acdo",[[26,47],[12,33]],[[24,27],[33,32],[27,6]],775],["procedural-12iz58a-1giz9xq",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[3,10],[8,9],[10,17],[9,13],[21,23],[13,7],[17,20],[7,8],[16,15],[8,10],[45,43],[10,8],[35,39],[8,1],[23,37],[1,8]],[[37,9],[8,7],[15,14]],850],["procedural-1wwbsv7-19g2k0v",[[27,41],[31,34],[38,35],[34,28],[3,4],[17,14],[26,40],[23,37],[40,33],[24,31],[33,19],[25,11],[19,18],[14,7],[18,14],[31,24],[14,21],[24,31],[4,25],[31,17],[22,1],[17,14],[1,15],[37,44],[10,3],[44,30],[25,46],[28,29],[46,32],[29,43],[32,46],[30,9],[46,39],[14,7],[39,36],[9,11],[45,17],[43,44],[17,16],[7,9],[16,18],[44,47]],[[18,16],[9,7],[15,14]],875],["procedural-13x2fa0-1gzbtqs",[[43,25],[37,64],[25,21],[64,65],[33,42],[58,56]],[[21,26],[56,47],[26,8]],900],["procedural-15x07h5-1419ukl",[[38,36],[31,29],[45,47],[29,32],[26,12],[17,14],[10,7],[32,46],[21,14],[24,17],[12,26],[17,31],[3,2],[31,30],[7,11],[30,44],[22,29],[46,47],[14,7],[23,37],[36,43],[47,40]],[[11,46],[40,38],[46,45]],925],["procedural-1fufmoj-o6qofn",[[37,36],[40,31],[35,33],[48,30],[69,51],[18,19],[33,6]],[[31,35],[51,60],[35,8]],950],["procedural-1adkih-xi02vt",[[21,14],[23,44],[22,43],[25,11],[26,12],[17,18],[38,36],[18,39],[10,8],[24,22],[36,38],[22,21],[8,11],[39,32],[38,40],[21,24],[27,34],[24,27],[40,38],[32,39],[12,40],[27,25],[43,29],[25,24],[29,22],[24,10],[14,7],[10,9],[22,26],[9,8],[11,32],[8,9],[32,25],[9,2],[38,36],[2,30],[3,38],[30,33],[45,44],[33,32],[25,18],[32,39],[36,29],[39,46],[34,30],[46,47],[38,17],[47,46],[44,43],[46,25],[30,16],[25,24],[40,47],[24,45],[17,10],[45,17]],[[29,31],[17,24],[16,23],[24,25],[31,32]],1050],["procedural-wu8xyo-1p4pe0g",[[22,8],[21,26]],[[8,1],[31,34],[1,0]],775],["procedural-173ytaw-ua3oec",[[1,29],[28,21],[36,35],[25,26],[23,30]],[[26,47],[30,32],[47,48]],825],["procedural-qcisnr-603otb",[[27,41],[31,29],[38,36],[25,46],[41,37],[46,39],[10,12],[17,20],[21,35],[20,27],[36,29],[24,25],[29,31],[39,38],[3,31],[23,16],[12,33],[27,20],[35,36],[25,4],[22,26],[4,32],[33,34],[16,30],[45,31],[32,33],[34,27],[33,40],[26,5],[30,23],[37,38],[40,47],[31,32],[47,12],[38,10],[12,33],[5,26],[23,22],[36,38],[20,15],[38,17],[33,40]],[[32,39],[40,47],[39,46]],875],["procedural-1minn86-ujgjdy",[[43,42],[52,34],[42,24],[45,50]],[[24,26],[37,38],[26,8]],900],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[22,29],[9,2],[19,26],[31,17],[29,22],[18,25],[3,5],[2,3]],[[22,8],[25,32],[8,9]],925],["procedural-wqytx7-vl0xzz",[[40,22],[49,67],[22,31],[37,44],[31,33],[1,64]],[[33,35],[44,43],[35,8]],950],["procedural-1pnomcu-4pb9i2",[[27,34],[23,9],[22,8],[17,15],[21,22],[31,30],[38,39],[30,28],[8,1],[28,32],[45,31],[25,18],[26,33],[18,4],[22,29],[24,22],[33,5],[22,8],[29,30],[8,7],[39,32],[7,9],[5,4],[9,2],[34,20],[2,23],[32,11],[23,22],[30,28],[22,1],[11,12],[1,15],[31,30],[15,22],[4,46],[22,25],[30,32],[25,22],[32,39],[22,23],[39,41],[23,37],[12,5],[37,40],[46,44],[40,12],[5,4],[12,11],[41,37],[11,39],[20,17],[39,46],[37,39],[46,47],[28,33],[47,46],[4,25],[46,45],[17,18],[45,38],[44,16],[38,24],[3,5],[24,17]],[[33,31],[17,24],[16,23],[24,17],[23,16]],1025],["procedural-jtdf25-1kpa6zd",[[44,46],[32,30],[27,41],[24,38],[26,27]],[[38,35],[21,14],[35,42]],800],["procedural-12iz58a-1giz9xq",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[3,10],[8,9],[10,17],[9,13],[21,23],[13,7],[17,20],[7,8],[23,22],[8,10],[45,43],[10,8],[35,39],[8,1],[39,46],[1,8]],[[16,9],[8,7],[20,14]],850],["procedural-x92vgm-r528s2",[[21,35],[23,44],[3,2],[31,28],[22,23],[25,46],[26,5],[46,4],[27,20],[4,3],[38,36],[24,25],[2,1],[3,5],[1,4],[44,45],[23,16],[17,38],[16,14],[45,46],[4,11],[28,29],[36,35],[38,41],[11,8],[25,26],[14,21],[46,43],[8,9],[26,19],[35,36],[19,15]],[[20,16],[15,1],[9,2]],875],["procedural-1m6swrn-j397k3",[[27,29],[47,51],[77,50],[39,3],[57,48],[51,69],[50,77]],[[3,2],[29,30],[2,0]],900],["procedural-15x07h5-1419ukl",[[38,36],[31,29],[45,47],[25,32],[26,12],[17,14],[10,7],[32,46],[21,14],[24,17],[12,26],[17,31],[3,2],[31,30],[7,11],[30,44],[2,4],[46,47],[14,7],[23,37],[36,43],[47,40]],[[11,46],[29,30],[46,45]],925],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[22,29],[9,2],[19,47],[31,17],[21,42],[18,20],[3,5],[2,3]],[[29,8],[25,23],[8,9]],950],["procedural-g5qz5i-kxpe0i",[[24,26],[37,41]],[[6,42],[62,61],[4,8]],975],["procedural-856x6r-r441a7",[[4,5],[34,27],[24,23],[45,43],[5,4],[43,44]],[[23,2],[38,45],[2,0]],775],["procedural-15ee95m-1qivhhe",[[3,1],[23,2],[10,8],[31,34],[38,41],[2,4],[27,34],[24,31],[22,43],[31,38],[8,10],[38,36],[10,3],[36,35],[26,5],[25,39],[43,29],[39,4],[34,32],[4,18],[45,46],[18,14],[3,38],[35,28],[29,36],[28,31],[41,34],[31,30],[38,10],[30,23],[10,17],[23,27],[32,39],[27,13],[17,18],[13,20],[39,41],[14,21],[36,8],[21,26],[8,9],[26,27]],[[9,13],[27,26],[34,27]],850],["procedural-13x2fa0-1gzbtqs",[[4,6],[28,1],[52,50]],[[43,7],[37,38],[7,8]],875],["procedural-1prd68f-61a43b",[[27,41],[31,29],[38,36],[25,46],[41,37],[46,39],[10,12],[17,20],[21,35],[20,27],[36,29],[24,25],[29,31],[39,38],[3,31],[23,16],[12,33],[27,20],[35,36],[25,4],[22,26],[4,32],[33,34],[16,30],[45,31],[32,33],[37,38],[30,29],[31,17],[33,40],[36,43],[29,1]],[[34,33],[40,41],[33,34]],900],["procedural-e72stl-6crhmd",[[67,68],[49,47],[12,11],[40,67],[4,13],[30,31],[13,15]],[[67,63],[68,71],[63,72]],925],["procedural-1b7n3ap-1plg9h5",[[40,49],[45,36],[6,15],[27,34]],[[49,45],[23,32],[45,72]],950],["procedural-1adkih-xi02vt",[[21,14],[23,44],[22,43],[25,11],[26,12],[17,18],[38,36],[18,39],[10,8],[24,22],[36,38],[22,21],[8,11],[39,32],[38,40],[21,24],[27,34],[24,27],[40,38],[32,39],[12,40],[27,25],[43,29],[25,24],[29,22],[24,10],[14,7],[10,9],[22,26],[9,8],[11,32],[8,9],[32,25],[9,2],[38,36],[2,30],[3,38],[30,33],[45,44],[33,32],[25,18],[32,39],[36,29],[39,46],[29,28],[46,25],[28,30],[25,24],[34,32],[24,23],[38,10],[23,25]],[[30,23],[25,24],[32,31],[24,25],[31,32]],1050],["procedural-1ijeere-51bmhu",[[16,30],[31,17],[27,34],[45,43],[30,29],[17,3]],[[25,27],[22,21],[27,6]],775],["procedural-12iz58a-1giz9xq",[[26,40],[17,16],[38,37],[31,32],[40,41],[32,34],[37,41],[16,2],[45,47],[25,46],[22,1],[23,2],[21,22],[46,32],[22,1],[32,18],[27,25],[18,14],[41,37],[14,17],[1,36],[17,15],[3,1],[24,21],[25,32],[21,35],[36,43],[35,36],[32,31],[36,29],[1,4],[29,28],[37,16],[15,36],[31,29],[28,35],[10,12],[35,38],[16,23],[38,36]],[[23,37],[36,35],[29,28]],800],["procedural-12a0z3p-1tx30z9",[[22,15],[44,2],[38,39],[24,22],[26,12],[31,32],[12,47]],[[22,43],[15,14],[43,42]],850],["procedural-1ecrx7s-wxwbtg",[[22,8],[31,28],[38,35],[23,16],[10,12],[24,38],[27,13],[17,20],[8,29],[20,27],[12,26],[38,40],[3,38],[16,2],[26,25],[27,26],[21,28],[2,1]],[[29,33],[26,27],[45,47]],875],["procedural-15x07h5-1419ukl",[[38,36],[31,29],[45,47],[29,32],[26,12],[17,14],[10,7],[32,46],[21,14],[24,17],[12,26],[17,31],[3,2],[31,30],[7,11],[30,44],[11,39],[46,47],[14,7],[23,37],[36,43],[47,40]],[[39,46],[40,38],[46,45]],900],["procedural-wqytx7-vl0xzz",[[74,29],[23,18],[51,53],[2,20]],[[40,44],[20,19],[44,8]],950],["procedural-pyekg3-p43s5f",[[38,39],[23,37],[22,36],[17,20],[10,13],[31,30],[39,38],[25,39],[26,40],[30,28],[36,35],[24,10],[27,23],[10,7],[38,17],[7,14],[13,27],[14,15],[17,16],[15,22],[40,39],[22,43],[39,41],[43,8],[21,7],[8,22],[35,37],[22,25],[45,17],[25,46],[41,39],[46,47],[39,11],[47,5],[7,9],[5,47],[11,18],[47,26],[18,4],[26,24],[37,30],[24,38],[9,8],[38,24],[4,46],[24,45],[27,22],[45,24],[8,13],[24,23]],[[46,25],[23,24],[30,31],[24,23],[31,30]],1025],["procedural-1wt4b8x-niecth",[[37,23],[16,19],[31,17],[25,26],[33,47],[20,34],[23,16]],[[26,27],[22,36],[27,6]],775],["procedural-12iz58a-1giz9xq",[[26,40],[17,16],[38,37],[31,32],[40,41],[32,34],[37,41],[16,2],[45,47],[25,46],[22,1],[23,2],[21,22],[46,32],[22,1],[32,18],[27,25],[18,14],[41,37],[14,17],[1,36],[17,15],[3,1],[24,21],[25,32],[21,35],[36,43],[35,36],[32,31],[36,29],[1,4],[29,28],[10,17],[15,1],[4,2],[28,7],[43,8],[7,35],[31,38],[35,36]],[[8,29],[36,35],[29,28]],825],["procedural-1h63u5k-13s1n5k",[[23,30],[31,34],[30,33],[26,5],[24,38],[10,9]],[[38,41],[34,13],[41,48]],850],["procedural-gpzkm7-h0esb7",[[21,35],[31,28],[26,40],[28,21],[40,41],[23,44],[38,40],[25,46],[40,37],[21,14],[27,20],[24,27],[10,13],[27,34],[37,41],[44,30],[3,2],[30,33],[2,37],[46,47],[37,30],[17,16],[41,39],[14,7]],[[39,41],[16,14],[20,27]],875],["procedural-1minn86-ujgjdy",[[43,38],[45,51],[30,27],[77,78],[38,65],[58,49]],[[65,63],[59,77],[63,72]],900],["procedural-2uhv0z-1391v8z",[[10,11],[17,18],[26,5],[24,10],[5,19],[23,9],[22,29],[9,2],[19,26],[31,17],[29,15],[18,25],[3,5],[2,3]],[[15,8],[25,32],[8,9]],925],["procedural-6lzwer-eruonz",[[43,42],[18,27],[76,75],[48,12],[37,73],[40,37],[42,6]],[[37,1],[4,22],[1,0]],975]];
function royalPuzzle([id,suffix,line,rating]){
 const seed=EXPANDED_RESERVE.find(p=>p.id===id);
 const opening=suffix.length?seed.opening.slice(0,-suffix.length).concat(suffix):seed.opening;
 const e=puzzleEngine(Engine,seed);
 let g=e.start();
 for(const m of opening)g=e.record(g,m);
 const p={...seed,kind:'force',goal:{kind:'force'},theme:'combination',strictDaily:true,opening,board:g.b.join(''),turn:g.turn,objective:g.turn===1?'king':'escape',royalRating:rating,
  depth:(line.length+1)/2,solutions:[line[0]],tree:{}};
 p.key=proceduralKey(p);p.id='procedural-'+proceduralHash(p.key);p.motif=proceduralMotif(p);
 let tree=p.tree;
 for(let i=0;i<line.length;i+=2){
  const branch=tree[line[i].join()]=i===line.length-1?{done:true}:{reply:line[i+1],solutions:[line[i+2]],tree:{}};
  tree=branch.tree;
 }
 return p;
}
const royalCache=new Map();
// Migrate only previews opened before the web rollout. Preserve real attempts.
function untouchedLegacyDaily(a){
 return a&&!a.p?.strictDaily&&a.dailyLives===5&&!a.pending&&!a.assisted&&!a.hint&&!a.freeHintUsed&&!a.rewardedHintUsed&&
  a.remaining===a.p?.depth&&a.g?.log?.length===a.p?.opening?.length&&a.g?.b?.join('')===a.p?.board;
}
function dailyPuzzleFor(day=dailyPuzzleDay()){
 if(day<ROYAL_START||typeof window==='undefined'||window.Capacitor?.isNativePlatform?.())return legacyDailyPuzzleFor(day);
 const active=proceduralStore.progress['daily-'+day];
 if(active?.status==='active'&&validActive(active.state)&&!untouchedLegacyDaily(active.state))return active.state.p;
 const row=ROYAL_DAYS[day-ROYAL_START];
 if(!row)return null;
 if(!royalCache.has(day))royalCache.set(day,royalPuzzle(row));
 return royalCache.get(day);
}
function legacyDailyPuzzleFor(day){
 let id;
 if(day>=DAILY_ELO_START){
  const index=day-DAILY_ELO_START;
  id=index<DAILY_ELO_IDS.length?DAILY_ELO_IDS[index]:puzzleSnapshotData().calendar[day]?.id;
 }else{const weekly=day>=DAILY_WEEKLY_CUTOVER,ids=weekly?DAILY_WEEKLY_IDS:DAILY_PUZZLE_IDS,index=weekly?day-DAILY_WEEKLY_START:day;id=ids[((index%ids.length)+ids.length)%ids.length]}
 return ENDLESS_RESERVE.find(p=>p.id===id)||null;
}
function dailyPuzzleDifficulty(day,p){
 if(p?.royalRating)return p.royalRating;
 const index=day-DAILY_ELO_START;
 return index>=0?(DAILY_ELO_RATINGS[index]??puzzleSnapshotData().calendar[day]?.rating??puzzleBaseDifficulty(p)):puzzleBaseDifficulty(p);
}
function dailyPuzzleSolved(day){return proceduralStore.progress['daily-'+day]?.status==='solved'}
// Daily streak follows the local calendar of the player.
// It intentionally excludes ordinary training, AI, and online games.
function dailyStreakSummary(today=dailyPuzzleDay(),progress=proceduralStore.progress){
 const days=new Set(Object.entries(progress).filter(([id,v])=>/^daily-\d+$/.test(id)&&v?.status==='solved').map(([id])=>Number(id.slice(6))).filter(d=>Number.isInteger(d)&&d>=0&&d<=today));
 let current=0,best=0,run=0,last=null;
 for(const d of [...days].sort((a,b)=>a-b)){run=last===d-1?run+1:1;best=Math.max(best,run);last=d}
 if(progress['daily-'+today]?.status!=='failed')for(let d=days.has(today)?today:today-1;days.has(d);d--)current++;
 return {today,days,current,best,done:days.has(today)};
}
const dailyWeekCopy={en:['Solved','Failed','Missed','In progress','Available today','Upcoming'],ru:['Решено','Не решено','Пропущено','В процессе','Доступно сегодня','Предстоит'],es:['Resuelto','No resuelto','Omitido','En curso','Disponible hoy','Próximo'],de:['Gelöst','Nicht gelöst','Verpasst','In Arbeit','Heute verfügbar','Bevorstehend'],fr:['Résolue','Échec','Manquée','En cours','Disponible aujourd’hui','À venir'],sv:['Löst','Misslyckat','Missat','Pågående','Tillgängligt idag','Kommande'],nb:['Løst','Ikke løst','Gått glipp av','Pågår','Tilgjengelig i dag','Kommende'],da:['Løst','Ikke løst','Sprunget over','I gang','Tilgængelig i dag','Kommende'],pl:['Rozwiązane','Nieudane','Pominięte','W trakcie','Dostępne dziś','Nadchodzące'],uk:['Розв’язано','Не розв’язано','Пропущено','У процесі','Доступно сьогодні','Попереду']};
function dailyWeekStatus(day,today){
 if(day>today)return 'future';
 const status=dailyAttemptStatus(day);
 if(status==='solved'||status==='failed')return status;
 if(day<today)return 'missed';
 return status==='active'?'active':'available';
}
function renderDailyWeek(grid,info){
 grid.replaceChildren();grid.setAttribute('aria-label',(dailyResultCopy[lang]||dailyResultCopy.en)[3]);
 const fmt=new Intl.DateTimeFormat(lang,{weekday:'short',timeZone:'UTC'}),full=new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:'UTC'}),labels=dailyWeekCopy[lang]||dailyWeekCopy.en;
 const monday=info.today-((info.today+3)%7),icons={failed:'M7 7l10 10M17 7L7 17',missed:'M8 12h8',active:'M12 6v6l4 2',available:'M9 12h6m-3-3v6',future:'M11.9 12h.2'};
 for(let i=0;i<7;i++){
  const d=monday+i,date=new Date(d*86400000),status=dailyWeekStatus(d,info.today),today=d===info.today;
  const cell=document.createElement('div');cell.className='dailyResultDay '+(status==='solved'?'played':status)+(today?' today':'');cell.dataset.day=String(d);cell.dataset.status=status;
  const label=full.format(date)+' · '+labels[['solved','failed','missed','active','available','future'].indexOf(status)];cell.setAttribute('aria-label',label);cell.title=label;
  if(today)cell.setAttribute('aria-current','date');
  const day=document.createElement('span');day.textContent=fmt.format(date);
  const dot=document.createElement('span');dot.className='dailyResultDot';dot.setAttribute('aria-hidden','true');
  if(status==='solved'){const flame=$('streakBtn').querySelector('svg').cloneNode(true);flame.classList.add('streakFlame');dot.append(flame)}
  else{const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width',status==='future'?'4':'2.3');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');path.setAttribute('d',icons[status]);svg.append(path);dot.append(svg)}
  cell.append(day,dot);grid.append(cell);
 }
}
function renderDailyHubStreak(day){
 const info=dailyStreakSummary(day),copy=dailyResultCopy[lang]||dailyResultCopy.en;
 $('dailyHubStreakCount').textContent=new Intl.NumberFormat(lang).format(info.current);$('dailyHubStreakLabel').textContent=copy[2];
 renderDailyWeek($('dailyHubWeek'),info);
}
function dailyActivityRows(){return Object.entries(proceduralStore.progress).filter(([id,v])=>/^daily-\d+$/.test(id)&&v?.status==='solved'&&Number.isInteger(v.day)).map(([,v])=>({outcome:'solved',day:v.day,at:v.at}))}
const dailyAttemptCopy={en:['Continue puzzle','Not solved','Puzzle rating'],ru:['Продолжить задачу','Не решено','Рейтинг головоломок'],es:['Continuar problema','Sin resolver','Puntuación de problemas'],de:['Aufgabe fortsetzen','Nicht gelöst','Aufgabenwertung'],fr:['Continuer','Non résolue','Classement des énigmes'],sv:['Fortsätt pusslet','Inte löst','Pusselbetyg'],nb:['Fortsett oppgaven','Ikke løst','Oppgavevurdering'],da:['Fortsæt opgaven','Ikke løst','Opgaverating'],pl:['Kontynuuj zadanie','Nie rozwiązano','Ranking zadań'],uk:['Продовжити задачу','Не розв’язано','Рейтинг задач']};
function dailyAttemptWord(key){return (dailyAttemptCopy[lang]||dailyAttemptCopy.en)[{resume:0,failed:1,rating:2}[key]]}
function dailyAttemptStatus(day){const v=proceduralStore.progress['daily-'+day];return ['solved','failed','active'].includes(v?.status)?v.status:'new'}
function dailyAttemptClosed(day){return ['solved','failed'].includes(dailyAttemptStatus(day))}
function checkpointDaily(s,pending=null){
 const key='daily-'+s.dailyDay,old=proceduralStore.progress[key];
 if(dailyAttemptClosed(s.dailyDay)||s.finished)return;
 const state={p:s.p,g:s.g,remaining:s.remaining,solutions:s.solutions,tree:s.tree,difficulty:s.difficulty,ratingBefore:s.ratingBefore,dailyDay:s.dailyDay,dailyLives:s.dailyLives,assisted:!!s.assisted,freeHintUsed:!!s.freeHintUsed,rewardedHintUsed:!!s.rewardedHintUsed,hint:s.hint||0,calibrationAt:s.calibrationAt,last:s.last,cap:s.cap,offLine:s.offLine,pending};
 proceduralStore.progress[key]={status:'active',at:old?.at||Date.now(),updatedAt:Date.now(),state};saveProcedural();
}
function dailyComplete(s){if(s.dailyDay==null||dailyAttemptClosed(s.dailyDay))return;const now=new Date();proceduralStore.progress['daily-'+s.dailyDay]={status:'solved',day:streakLocalDay(now),at:now.getTime()};saveProcedural();renderStreak()}
function dailyFail(s){if(s.dailyDay==null||dailyAttemptClosed(s.dailyDay))return;proceduralStore.progress['daily-'+s.dailyDay]={status:'failed',at:Date.now()};saveProcedural()}
let dailyPreviewId='',dailyPreviewTheme='',dailyRenderedDay=null;
function renderDailyPuzzle(){
 if(!$('puzzlePage').hidden)refreshPuzzleSnapshot();
 const day=dailyPuzzleDay(),p=dailyPuzzleFor(day),root=$('dailyPuzzleBoard'),closed=dailyAttemptClosed(day),status=dailyAttemptStatus(day);dailyRenderedDay=day;
 renderDailyHubStreak(day);$('dailyPuzzleTitle').textContent=dw(0);$('puzzleTrainingTitle').textContent=dw(1);$('puzzleTrainingCopy').textContent=dw(2);
 const card=root.closest('.dailyPuzzleCard');card.dataset.state=status;root.closest('.dailyHubPreview').hidden=closed||!p;
 $('dailyPuzzleStart').hidden=closed;$('dailyPuzzleStart').textContent=status==='active'?dailyAttemptWord('resume'):dw(3);$('dailyPuzzleStart').disabled=closed||!p;
 if(closed||!p)return;
 root.setAttribute('aria-label',dw(0));
 const theme=document.documentElement.dataset.theme;if(dailyPreviewId===p.id&&dailyPreviewTheme===theme&&root.children.length)return;
 const e=puzzleEngine(Engine,p),g=puzzleState(p,e);root.replaceChildren();root.style.gridTemplateColumns='repeat('+e.n+',minmax(0,1fr))';root.dataset.puzzle=p.id;
 g.b.forEach((v,i)=>{const cell=document.createElement('div');cell.className='sq '+((i%e.n+Math.floor(i/e.n))%2?'alt ':'')+(e.goal(i)?'goal ':'')+(e.restricted(i)?'restricted ':'');cell.innerHTML=squareIcon(e,i)+(v?'<span class="piece '+pieceClass(v)+'">'+pieceIcon(v)+'</span>':'');root.append(cell)});dailyPreviewId=p.id;dailyPreviewTheme=theme;
}
function startDailyPuzzle(day=dailyPuzzleDay()){const p=dailyPuzzleFor(day);if(day!==dailyPuzzleDay()||!p||$('puzzlePage').hidden||dailyAttemptClosed(day))return false;stopProcedural();const active=proceduralStore.progress['daily-'+day];if(active?.status==='active'){
 if(p.royalRating&&untouchedLegacyDaily(active.state)){
  const g=puzzleState(p,puzzleEngine(Engine,p));
  const state={...active.state,p,g,remaining:p.depth,solutions:p.solutions,tree:p.tree,difficulty:p.royalRating,last:[],cap:[],offLine:false};
  if(!resumeProceduralPuzzle(state))return false;
  checkpointDaily(puzzleSession);return true;
 }
 if(active.state?.p?.id!==p.id||!resumeProceduralPuzzle(active.state))return false;return true}return startProceduralPuzzle(p,{dailyDay:day,difficulty:dailyPuzzleDifficulty(day,p),ratedEligible:false})}
function leaveDailyPuzzle(){stopProcedural();clearPuzzleTimer();puzzleSession=null;renderPuzzleHub();proceduralActive=true;scheduleProcedural()}
