// Ranked endless mode: verified generation, cumulative points and adaptive skill.
// Only verified outputs from the dedicated worker enter the playable queue.
const PROCEDURAL_KEY='tafl.procedural.v1',PROCEDURAL_MAX_CACHE=24;
// Reuse independently proven multi-turn legacy positions, never one-move
// drills. Give each a stable canonical procedural ID.
const ENDLESS_RESERVE=(()=>{const out=new Map();for(const p of [...PROCEDURAL_RESERVE,...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA]){
 if(p.kind!=='force'||p.depth<2||!p.tree)continue;
 const key=proceduralKey(p);if(out.has(key))continue;
 out.set(key,p.generated?p:{...p,legacyId:p.id,generated:1,key,id:'procedural-'+proceduralHash(key),motif:proceduralMotif(p)});
}return [...out.values()]})();

// The ledger is append-only per canonical puzzle ID. Visible score never decreases.
const PUZZLE_POINTS=Object.freeze({2:5,3:15,4:30,5:50});
const PUZZLE_STRENGTH=Object.freeze({2:850,3:1100,4:1350,5:1600});
function rankedDepth(skill){return skill<850?2:skill<1200?3:skill<1450?4:5}
function rankedLedger(raw){
 const out=Object.create(null);
 for(const [id,v] of Object.entries(raw||{}))if(/^procedural-[\w-]+$/.test(id)&&v&&[2,3,4,5].includes(v.depth)&&['solved','failed','assisted','skipped'].includes(v.outcome))out[id]={depth:v.depth,outcome:v.outcome};
 return out;
}
function rankedScore(ledger){return Object.values(ledger).reduce((n,v)=>n+(v.outcome==='solved'?PUZZLE_POINTS[v.depth]:0),0)}
function rankedSkill(skill,depth,outcome){
 const expected=1/(1+10**((PUZZLE_STRENGTH[depth]-skill)/400));
 return Math.max(400,Math.min(1800,Math.round(skill+64*((outcome==='solved'?1:0)-expected))));
}
function rankedSettle(store,id,depth,outcome,eligible=true){
 if(!eligible||Object.hasOwn(store.ledger,id)||![2,3,4,5].includes(depth)||!['solved','failed','assisted','skipped'].includes(outcome))return 0;
 store.ledger[id]={depth,outcome};store.skill=rankedSkill(store.skill,depth,outcome);store.depth=rankedDepth(store.skill);
 return outcome==='solved'?PUZZLE_POINTS[depth]:0;
}
function proceduralRating(){return rankedScore(proceduralStore.ledger)}
function settleProcedural(s,outcome){
 if(!s?.procedural||s.ratedSettled)return 0;
 s.ratedSettled=true;const previous=proceduralStore.depth;
 const points=rankedSettle(proceduralStore,s.p.id,s.p.depth,outcome,s.ratedEligible);
 if(previous!==proceduralStore.depth)proceduralRounds=0;
 s.points=points;saveProcedural();return points;
}
function readProcedural(){
 try{const raw=JSON.parse(localStorage.getItem(PROCEDURAL_KEY)||'{}');
 const queue=Array.isArray(raw.queue)?raw.queue.filter(p=>p&&p.generated===1&&typeof p.id==='string'&&p.id.startsWith('procedural-')&&typeof p.key==='string'&&p.key===proceduralKey(p)&&Array.isArray(p.opening)&&Array.isArray(p.solutions)&&p.tree&&[2,3,4,5].includes(p.depth)).slice(0,PROCEDURAL_MAX_CACHE):[];
 return {queue,seen:Array.isArray(raw.seen)?raw.seen.filter(x=>typeof x==='string').slice(-2000):[],motifs:Array.isArray(raw.motifs)?raw.motifs.filter(x=>typeof x==='string').slice(-500):[],progress:raw.progress&&typeof raw.progress==='object'?raw.progress:{},ledger:rankedLedger(raw.ledger),skill:Number.isFinite(raw.skill)?Math.max(400,Math.min(1800,Math.round(raw.skill))):1000,depth:rankedDepth(Number.isFinite(raw.skill)?Math.max(400,Math.min(1800,Math.round(raw.skill))):1000),seed:Number.isInteger(raw.seed)?raw.seed>>>0:(Math.random()*4294967296)>>>0};
 }catch{return {queue:[],seen:[],motifs:[],progress:{},ledger:rankedLedger(null),skill:1000,depth:3,seed:(Math.random()*4294967296)>>>0}}
}
let proceduralStore=readProcedural(),proceduralWorker=null,proceduralEpoch=0,proceduralRequest=false,proceduralTimer=null,proceduralWaiting=false,proceduralActive=false,proceduralStatus='idle',proceduralRounds=0,proceduralWatchdog=null;
const proceduralWords={
 en:{title:'Endless puzzles',desc:'Solve multi-move challenges. New positions are generated while you play.',depth:'Preferred depth',start:'Play',ready:'Play',working:'Preparing more puzzles…',reserveStatus:'Playing from the verified reserve when needed.',review:'Review · previously seen position',adjusted:n=>'Available challenge: '+n+' moves',cancel:'Cancel',next:'New puzzle',solved:'Solved',reserve:'Ready',depthLabel:n=>n+' moves'},
 ru:{title:'Бесконечные задачи',desc:'Решай многоходовые комбинации. Новые позиции создаются во время игры.',depth:'Желаемая глубина',start:'Играть',ready:'Играть',working:'Подготовка новых задач…',reserveStatus:'При необходимости используются проверенные запасные задачи.',review:'Повторение · знакомая позиция',adjusted:n=>'Доступная задача: '+n+' хода',cancel:'Отмена',next:'Новая задача',solved:'Решено',reserve:'Готово',depthLabel:n=>n+' хода'},
 es:{title:'Problemas infinitos',desc:'Resolvé combinaciones de varios turnos. Se generan nuevas posiciones mientras jugás.',depth:'Profundidad preferida',start:'Jugar',ready:'Jugar',working:'Preparando más problemas…',reserveStatus:'Se usa la reserva verificada cuando hace falta.',review:'Repaso · posición conocida',adjusted:n=>'Problema disponible: '+n+' turnos',cancel:'Cancelar',next:'Nuevo problema',solved:'Resueltos',reserve:'Listos',depthLabel:n=>n+' turnos'}
};
const pw=k=>(proceduralWords[lang]||proceduralWords.en)[k];
const rankWords={
 en:{rating:'Puzzle rating',depth:'Adaptive difficulty',description:'Solve endless ranked challenges. Difficulty adapts to your results.',skip:'Skip puzzle',review:'Review · no rating points',practice:'Practice · no rating points',points:n=>'+'+n+' rating',noPoints:'0 rating points'},
 ru:{rating:'Рейтинг головоломок',depth:'Адаптивная сложность',description:'Решай бесконечные рейтинговые задачи. Сложность подстраивается под твои результаты.',skip:'Пропустить',review:'Повторение · без рейтинга',practice:'Тренировка · без рейтинга',points:n=>'+'+n+' к рейтингу',noPoints:'0 очков рейтинга'},
 es:{rating:'Puntuación de problemas',depth:'Dificultad adaptativa',description:'Resolvé problemas infinitos con puntuación. La dificultad se adapta a tus resultados.',skip:'Saltar problema',review:'Repaso · sin puntos',practice:'Práctica · sin puntos',points:n=>'+'+n+' puntos',noPoints:'0 puntos'}
};
const prw=k=>(rankWords[lang]||rankWords.en)[k];
function saveProcedural(){try{localStorage.setItem(PROCEDURAL_KEY,JSON.stringify(proceduralStore))}catch{}}
function proceduralRemember(p){
 proceduralStore.seen=proceduralStore.seen.filter(key=>key!==p.key);proceduralStore.seen.push(p.key);
 if(p.motif&&!proceduralStore.motifs.includes(p.motif))proceduralStore.motifs.push(p.motif);
 proceduralStore.seen=proceduralStore.seen.slice(-2000);proceduralStore.motifs=proceduralStore.motifs.slice(-500);
}
function proceduralPool(depth=proceduralStore.depth){
 const seen=new Set(proceduralStore.seen);
 return [...proceduralStore.queue,...ENDLESS_RESERVE].filter(p=>p.depth===depth&&!seen.has(p.key));
}
function updateProceduralUI(){
 $('proceduralTitle').textContent=pw('title');$('proceduralDesc').textContent=prw('description');$('proceduralDepthLabel').textContent=prw('depth');$('proceduralDepthValue').textContent=pw('depthLabel')(proceduralStore.depth);
 $('proceduralRatingLabel').textContent=prw('rating');$('proceduralRatingValue').textContent=String(proceduralRating());$('proceduralCount').textContent=pw('solved')+' '+Object.values(proceduralStore.progress).filter(v=>v==='solved').length;
 $('proceduralStart').textContent=pw('start');$('proceduralStart').disabled=false;
 $('proceduralCancel').hidden=!proceduralWaiting;$('proceduralCancel').textContent=pw('cancel');
 $('proceduralStatus').textContent=proceduralRequest?pw('working'):'';$('proceduralStatus').hidden=!proceduralRequest;
}
function stopProcedural(){
 proceduralEpoch++;if(proceduralTimer!==null)clearTimeout(proceduralTimer);proceduralTimer=null;if(proceduralWatchdog!==null)clearTimeout(proceduralWatchdog);proceduralWatchdog=null;
 if(proceduralWorker)proceduralWorker.terminate();proceduralWorker=null;proceduralRequest=false;proceduralWaiting=false;proceduralActive=false;proceduralStatus='idle';proceduralRounds=0;
}
function scheduleProcedural(){
 if(!proceduralActive||document.hidden||proceduralRequest||proceduralTimer!==null||proceduralStore.queue.filter(p=>p.depth===proceduralStore.depth&&!proceduralStore.seen.includes(p.key)).length>=3)return;
 // After repeated misses, keep trying at a low duty cycle while the player
 // solves; do not require another tap or burn CPU continuously.
 proceduralTimer=setTimeout(()=>{proceduralTimer=null;requestProcedural()},proceduralRounds>=4?12000:650);
}
function proceduralWorkerSource(){return 'const Engine='+Engine.toString()+';importScripts('+JSON.stringify(new URL('procedural.js',location.href).href)+');self.onmessage=e=>{try{const r=proceduralGenerate(Engine,e.data.anchors,e.data.request);self.postMessage({ok:true,...r})}catch(error){self.postMessage({ok:false,error:String(error)})}};'}
function requestProcedural(){
 if(!proceduralActive||document.hidden||proceduralRequest)return;
 if(typeof Worker==='undefined'){proceduralActive=false;updateProceduralUI();return}
 const epoch=proceduralEpoch,depth=endlessSearchDepth(proceduralStore.depth,proceduralRounds);proceduralRequest=true;proceduralRounds++;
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
  const anchors=[...ENDLESS_RESERVE,...proceduralStore.queue];
  w.postMessage({anchors,request:{depth,seed:proceduralStore.seed,ms:1600,attempts:24,work:120000,seen:[...proceduralStore.seen,...TACTICS_ARCHIVE.map(proceduralKey),...ENDLESS_RESERVE.map(proceduralKey),...proceduralStore.queue.map(p=>p.key)],motifs:[...proceduralStore.motifs,...ENDLESS_RESERVE.map(p=>p.motif),...proceduralStore.queue.map(p=>p.motif)]}});
 }catch{if(proceduralWorker)proceduralWorker.terminate();proceduralWorker=null;if(proceduralWatchdog!==null)clearTimeout(proceduralWatchdog);proceduralWatchdog=null;proceduralRequest=false;updateProceduralUI();scheduleProcedural()}
 updateProceduralUI();
}
function startProcedural(){
 proceduralActive=true;proceduralStatus='idle';proceduralWaiting=false;takeProcedural();
}
function takeProcedural(){
 const seen=proceduralStore.seen,known=tacticsProgress();
 const prior=ENDLESS_RESERVE.filter(p=>p.legacyId&&known[p.legacyId]).map(p=>p.key).filter(k=>!seen.includes(k));
 const chosen=endlessPick([...proceduralStore.queue,...ENDLESS_RESERVE],[...prior,...seen],proceduralStore.depth,seen.at(-1));
 if(!chosen){updateProceduralUI();return} // Bundled reserve is nonempty, tested at build time.
 const p=chosen.puzzle;proceduralRemember(p);saveProcedural();
 startProceduralPuzzle(p,{...chosen,ratedEligible:!chosen.review&&!Object.hasOwn(proceduralStore.ledger,p.id)&&!Object.hasOwn(proceduralStore.progress,p.id)});updateProceduralUI();scheduleProcedural();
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
