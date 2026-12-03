// Experimental on-device generation. No rating yet (0.17.7).
// Only verified outputs from the dedicated worker enter the playable queue.
const PROCEDURAL_KEY='tafl.procedural.v1',PROCEDURAL_MAX_CACHE=24;
function readProcedural(){
 try{const raw=JSON.parse(localStorage.getItem(PROCEDURAL_KEY)||'{}');
 const queue=Array.isArray(raw.queue)?raw.queue.filter(p=>p&&p.generated===1&&typeof p.id==='string'&&p.id.startsWith('procedural-')&&typeof p.key==='string'&&p.key===proceduralKey(p)&&Array.isArray(p.opening)&&Array.isArray(p.solutions)&&p.tree&&[2,3,4,5].includes(p.depth)).slice(0,PROCEDURAL_MAX_CACHE):[];
 return {queue,seen:Array.isArray(raw.seen)?raw.seen.filter(x=>typeof x==='string').slice(-2000):[],motifs:Array.isArray(raw.motifs)?raw.motifs.filter(x=>typeof x==='string').slice(-500):[],progress:raw.progress&&typeof raw.progress==='object'?raw.progress:{},depth:[2,3,4,5].includes(raw.depth)?raw.depth:3,seed:Number.isInteger(raw.seed)?raw.seed>>>0:(Math.random()*4294967296)>>>0};
 }catch{return {queue:[],seen:[],motifs:[],progress:{},depth:3,seed:(Math.random()*4294967296)>>>0}}
}
let proceduralStore=readProcedural(),proceduralWorker=null,proceduralEpoch=0,proceduralRequest=false,proceduralTimer=null,proceduralWaiting=false,proceduralActive=false,proceduralStatus='idle',proceduralRounds=0;
const proceduralWords={
 en:{title:'Endless lab',desc:'Experimental procedural puzzles, verified on your device. No rating yet.',depth:'Your moves',start:'Generate puzzle',ready:'Ready to play',working:'Searching for a verified position…',empty:'No suitable position found in this search. Try again or choose fewer moves.',unavailable:'Generation is unavailable on this device.',cancel:'Cancel',again:'Search again',next:'New puzzle',solved:'Solved',reserve:'Ready',generated:'Generated',cached:'Cached',depthLabel:n=>n+' moves'},
 ru:{title:'Лаборатория Endless',desc:'Экспериментальные задачи, генерируемые и проверяемые на устройстве. Пока без рейтинга.',depth:'Своих ходов',start:'Создать задачу',ready:'Задача готова',working:'Поиск проверенной позиции…',empty:'Подходящая позиция пока не найдена. Попробуй ещё раз или выбери меньше ходов.',unavailable:'Генерация недоступна на этом устройстве.',cancel:'Отмена',again:'Искать ещё',next:'Новая задача',solved:'Решено',reserve:'Готово',generated:'Сгенерировано',cached:'В резерве',depthLabel:n=>n+' хода'},
 es:{title:'Laboratorio Endless',desc:'Problemas experimentales generados y verificados en tu dispositivo. Todavía sin rating.',depth:'Turnos propios',start:'Generar problema',ready:'Problema listo',working:'Buscando una posición verificada…',empty:'No encontramos una posición adecuada. Probá de nuevo o elegí menos turnos.',unavailable:'La generación no está disponible en este dispositivo.',cancel:'Cancelar',again:'Buscar de nuevo',next:'Nuevo problema',solved:'Resueltos',reserve:'Listos',generated:'Generados',cached:'En reserva',depthLabel:n=>n+' turnos'}
};
const pw=k=>(proceduralWords[lang]||proceduralWords.en)[k];
function saveProcedural(){try{localStorage.setItem(PROCEDURAL_KEY,JSON.stringify(proceduralStore))}catch{}}
function proceduralRemember(p){
 if(!proceduralStore.seen.includes(p.key))proceduralStore.seen.push(p.key);
 if(p.motif&&!proceduralStore.motifs.includes(p.motif))proceduralStore.motifs.push(p.motif);
 proceduralStore.seen=proceduralStore.seen.slice(-2000);proceduralStore.motifs=proceduralStore.motifs.slice(-500);
}
function proceduralPool(depth=proceduralStore.depth){
 const seen=new Set(proceduralStore.seen);
 return [...proceduralStore.queue,...PROCEDURAL_RESERVE].filter(p=>p.depth===depth&&!seen.has(p.key));
}
function updateProceduralUI(){
 $('proceduralTitle').textContent=pw('title');$('proceduralDesc').textContent=pw('desc');$('proceduralDepthLabel').textContent=pw('depth');$('proceduralDepthValue').textContent=pw('depthLabel')(proceduralStore.depth);
 $('proceduralCount').textContent=pw('solved')+' '+Object.values(proceduralStore.progress).filter(v=>v==='solved').length+' · '+pw('reserve')+' '+proceduralPool().length;
 $('proceduralStart').textContent=proceduralPool().length?pw('ready'):proceduralStatus==='empty'?pw('again'):pw('start');$('proceduralStart').disabled=proceduralWaiting;
 $('proceduralCancel').hidden=!proceduralWaiting;$('proceduralCancel').textContent=pw('cancel');
 $('proceduralStatus').textContent=proceduralWaiting||proceduralRequest?pw('working'):proceduralStatus==='empty'?pw('empty'):proceduralStatus==='unavailable'?pw('unavailable'):'';
}
function stopProcedural(){
 proceduralEpoch++;if(proceduralTimer!==null)clearTimeout(proceduralTimer);proceduralTimer=null;
 if(proceduralWorker)proceduralWorker.terminate();proceduralWorker=null;proceduralRequest=false;proceduralWaiting=false;proceduralActive=false;proceduralStatus='idle';proceduralRounds=0;
}
function scheduleProcedural(){
 if(!proceduralActive||document.hidden||proceduralRequest||proceduralTimer!==null||proceduralPool().length>=3)return;
 if(proceduralRounds>=4){proceduralWaiting=false;proceduralStatus=proceduralPool().length?'idle':'empty';updateProceduralUI();return}
 proceduralTimer=setTimeout(()=>{proceduralTimer=null;requestProcedural()},300);
}
function proceduralWorkerSource(){return 'const Engine='+Engine.toString()+';importScripts('+JSON.stringify(new URL('procedural.js',location.href).href)+');self.onmessage=e=>{try{const r=proceduralGenerate(Engine,e.data.anchors,e.data.request);self.postMessage({ok:true,...r})}catch(error){self.postMessage({ok:false,error:String(error)})}};'}
function requestProcedural(){
 if(!proceduralActive||document.hidden||proceduralRequest)return;
 if(typeof Worker==='undefined'){proceduralStatus='unavailable';proceduralWaiting=false;updateProceduralUI();return}
 const epoch=proceduralEpoch,depth=proceduralStore.depth;proceduralRequest=true;proceduralRounds++;
 proceduralStore.seed=(proceduralStore.seed+1)>>>0;saveProcedural();
 try{
  // Same production engine source; no duplicated implementation or main-thread solver.
  const source=proceduralWorkerSource();
  const url=URL.createObjectURL(new Blob([source],{type:'application/javascript'}));const w=new Worker(url);URL.revokeObjectURL(url);proceduralWorker=w;
  const finish=event=>{
   if(epoch!==proceduralEpoch||proceduralWorker!==w)return;
   w.terminate();proceduralWorker=null;proceduralRequest=false;
   if(event?.ok&&event.puzzle){
    const p=event.puzzle;
    if(p.depth===depth&&p.key===proceduralKey(p)&&!proceduralStore.seen.includes(p.key)&&!proceduralStore.queue.some(q=>q.key===p.key)&&!PROCEDURAL_RESERVE.some(q=>q.key===p.key)){
     proceduralStore.queue.push(p);proceduralStore.queue=proceduralStore.queue.slice(-PROCEDURAL_MAX_CACHE);saveProcedural();proceduralRounds=0;
    }
   }else if(!event?.ok){proceduralStatus='unavailable';proceduralWaiting=false;updateProceduralUI();return}
   if(proceduralWaiting&&proceduralPool().length)takeProcedural();
   else updateProceduralUI();
   scheduleProcedural();
  };
  w.onmessage=e=>finish(e.data);w.onerror=()=>finish(null);
  const anchors=[...TACTICS_ARCHIVE.filter(p=>p.depth>=2),...PROCEDURAL_RESERVE,...proceduralStore.queue];
  w.postMessage({anchors,request:{depth,seed:proceduralStore.seed,ms:1600,attempts:24,work:120000,seen:[...proceduralStore.seen,...TACTICS_ARCHIVE.map(proceduralKey),...PROCEDURAL_RESERVE.map(proceduralKey),...proceduralStore.queue.map(p=>p.key)],motifs:[...proceduralStore.motifs,...PROCEDURAL_RESERVE.map(p=>p.motif),...proceduralStore.queue.map(p=>p.motif)]}});
 }catch{proceduralRequest=false;proceduralWaiting=false;proceduralStatus='unavailable';updateProceduralUI()}
 updateProceduralUI();
}
function startProcedural(){
 proceduralActive=true;proceduralRounds=0;proceduralStatus='idle';
 if(proceduralPool().length){takeProcedural();return}
 proceduralWaiting=true;updateProceduralUI();scheduleProcedural();
}
function takeProcedural(){
 const p=proceduralPool()[0];if(!p){proceduralWaiting=true;proceduralRounds=0;updateProceduralUI();scheduleProcedural();return}
 proceduralWaiting=false;proceduralRemember(p);proceduralStore.queue=proceduralStore.queue.filter(q=>q.id!==p.id);saveProcedural();
 startProceduralPuzzle(p);scheduleProcedural();
}
function changeProceduralDepth(depth){
 if(![2,3,4,5].includes(depth))return;stopProcedural();proceduralStore.depth=depth;saveProcedural();updateProceduralUI();
}
function initProcedural(){
 $('proceduralStart').onclick=startProcedural;$('proceduralCancel').onclick=()=>{stopProcedural();updateProceduralUI()};
 $('proceduralDepth').onclick=()=>openChoicePicker(pw('depth'),$('proceduralDepth'),[2,3,4,5].map(n=>({value:String(n),label:pw('depthLabel')(n)})),String(proceduralStore.depth),v=>changeProceduralDepth(Number(v)));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const active=proceduralActive,waiting=proceduralWaiting;stopProcedural();proceduralActive=active;proceduralWaiting=waiting}else if(proceduralActive){proceduralRounds=0;if(proceduralWaiting&&proceduralPool().length)takeProcedural();else scheduleProcedural();updateProceduralUI()}});
 updateProceduralUI();
}
