// Endless mode: procedural generation plus verified multi-turn reserve. Rating follows in 0.17.7.
// Only verified outputs from the dedicated worker enter the playable queue.
const PROCEDURAL_KEY='tafl.procedural.v1',PROCEDURAL_MAX_CACHE=24;
// Reuse independently proven multi-turn legacy positions, never one-move
// drills. Give each a stable canonical procedural ID.
const ENDLESS_RESERVE=(()=>{const out=new Map();for(const p of [...PROCEDURAL_RESERVE,...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA]){
 if(p.kind!=='force'||p.depth<2||!p.tree)continue;
 const key=proceduralKey(p);if(out.has(key))continue;
 out.set(key,p.generated?p:{...p,legacyId:p.id,generated:1,key,id:'procedural-'+proceduralHash(key),motif:proceduralMotif(p)});
}return [...out.values()]})();

function readProcedural(){
 try{const raw=JSON.parse(localStorage.getItem(PROCEDURAL_KEY)||'{}');
 const queue=Array.isArray(raw.queue)?raw.queue.filter(p=>p&&p.generated===1&&typeof p.id==='string'&&p.id.startsWith('procedural-')&&typeof p.key==='string'&&p.key===proceduralKey(p)&&Array.isArray(p.opening)&&Array.isArray(p.solutions)&&p.tree&&[2,3,4,5].includes(p.depth)).slice(0,PROCEDURAL_MAX_CACHE):[];
 return {queue,seen:Array.isArray(raw.seen)?raw.seen.filter(x=>typeof x==='string').slice(-2000):[],motifs:Array.isArray(raw.motifs)?raw.motifs.filter(x=>typeof x==='string').slice(-500):[],progress:raw.progress&&typeof raw.progress==='object'?raw.progress:{},depth:[2,3,4,5].includes(raw.depth)?raw.depth:3,seed:Number.isInteger(raw.seed)?raw.seed>>>0:(Math.random()*4294967296)>>>0};
 }catch{return {queue:[],seen:[],motifs:[],progress:{},depth:3,seed:(Math.random()*4294967296)>>>0}}
}
let proceduralStore=readProcedural(),proceduralWorker=null,proceduralEpoch=0,proceduralRequest=false,proceduralTimer=null,proceduralWaiting=false,proceduralActive=false,proceduralStatus='idle',proceduralRounds=0,proceduralWatchdog=null;
const proceduralWords={
 en:{title:'Endless puzzles',desc:'Solve multi-move challenges. New positions are generated while you play.',depth:'Preferred depth',start:'Play',ready:'Play',working:'Preparing more puzzles…',reserveStatus:'Playing from the verified reserve when needed.',review:'Review · previously seen position',adjusted:n=>'Available challenge: '+n+' moves',cancel:'Cancel',next:'New puzzle',solved:'Solved',reserve:'Ready',depthLabel:n=>n+' moves'},
 ru:{title:'Бесконечные задачи',desc:'Решай многоходовые комбинации. Новые позиции создаются во время игры.',depth:'Желаемая глубина',start:'Играть',ready:'Играть',working:'Подготовка новых задач…',reserveStatus:'При необходимости используются проверенные запасные задачи.',review:'Повторение · знакомая позиция',adjusted:n=>'Доступная задача: '+n+' хода',cancel:'Отмена',next:'Новая задача',solved:'Решено',reserve:'Готово',depthLabel:n=>n+' хода'},
 es:{title:'Problemas infinitos',desc:'Resolvé combinaciones de varios turnos. Se generan nuevas posiciones mientras jugás.',depth:'Profundidad preferida',start:'Jugar',ready:'Jugar',working:'Preparando más problemas…',reserveStatus:'Se usa la reserva verificada cuando hace falta.',review:'Repaso · posición conocida',adjusted:n=>'Problema disponible: '+n+' turnos',cancel:'Cancelar',next:'Nuevo problema',solved:'Resueltos',reserve:'Listos',depthLabel:n=>n+' turnos'}
};
const pw=k=>(proceduralWords[lang]||proceduralWords.en)[k];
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
 $('proceduralTitle').textContent=pw('title');$('proceduralDesc').textContent=pw('desc');$('proceduralDepthLabel').textContent=pw('depth');$('proceduralDepthValue').textContent=pw('depthLabel')(proceduralStore.depth);
 $('proceduralCount').textContent=pw('solved')+' '+Object.values(proceduralStore.progress).filter(v=>v==='solved').length;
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
 startProceduralPuzzle(p,chosen);updateProceduralUI();scheduleProcedural();
}
function changeProceduralDepth(depth){
 if(![2,3,4,5].includes(depth))return;stopProcedural();proceduralStore.depth=depth;saveProcedural();updateProceduralUI();
}
function initProcedural(){
 $('proceduralStart').onclick=startProcedural;$('proceduralCancel').onclick=()=>{stopProcedural();updateProceduralUI()};
 $('proceduralDepth').onclick=()=>openChoicePicker(pw('depth'),$('proceduralDepth'),[2,3,4,5].map(n=>({value:String(n),label:pw('depthLabel')(n)})),String(proceduralStore.depth),v=>changeProceduralDepth(Number(v)));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const active=proceduralActive;stopProcedural();proceduralActive=active}else if(proceduralActive){scheduleProcedural();updateProceduralUI()}});
 updateProceduralUI();
}
