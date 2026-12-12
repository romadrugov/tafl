// Minimal low-cardinality product metrics; never send identifiers, arbitrary text or board data.
const telemetryFamilies=new Set(['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk']);
function telemetryFamily(value){return telemetryFamilies.has(value)?value:'custom'}
function telemetrySend(event,params={}){
 try{
  const bridge=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflTelemetry:null;
  if(bridge?.event)Promise.resolve(bridge.event({name:event,params})).catch(()=>{});
 }catch{}
}
function telemetryGame(event,{mode,size,opponent,rated=false,level,win,human}){
 const p={family:telemetryFamily(mode),board_size:Number.isInteger(size)&&size>=5&&size<=19?size:0,game_mode:['ai','local','online'].includes(opponent)?opponent:'local',rated:rated?1:0};
 if(opponent==='ai'&&Number.isInteger(level)&&level>=0&&level<=3)p.difficulty=level;
 if(event==='game_end')p.outcome=win===3?'draw':opponent==='local'?(win===1?'attack':'defend'):win===human?'win':'loss';
 telemetrySend(event,p);
}
const telemetryPuzzleStarts=new WeakSet(),telemetryPuzzleEnds=new WeakSet();
function telemetryPuzzle(s,outcome=null){
 if(!s?.procedural)return;
 const seen=outcome===null?telemetryPuzzleStarts:telemetryPuzzleEnds;
 if(seen.has(s))return;seen.add(s);
 const p={family:telemetryFamily(s.p.mode),board_size:Number.isInteger(s.e.n)&&s.e.n>=5&&s.e.n<=19?s.e.n:0,rated:s.ratedEligible?1:0};
 if(outcome!==null)p.outcome=['solved','assisted','failed'].includes(outcome)?outcome:'failed';
 telemetrySend(outcome===null?'puzzle_start':'puzzle_end',p);
}
const telemetryOnlineSeen=new Set();
function telemetryOnlineEnd(r,e,side){
 if(!r?.id||![1,2,3].includes(r.winner)||![1,2].includes(side)||telemetryOnlineSeen.has(r.id))return;
 telemetryOnlineSeen.add(r.id);
 if(telemetryOnlineSeen.size>256)telemetryOnlineSeen.delete(telemetryOnlineSeen.values().next().value);
 telemetryGame('game_end',{mode:r.variant||r.mode,size:e?.n,opponent:'online',win:r.winner,human:side});
}
// No messages, URLs, stacks or exception values are sent from WebView.
window.addEventListener('error',ev=>{
 if(typeof ErrorEvent==='undefined'||!(ev instanceof ErrorEvent))return;
 try{const bridge=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflTelemetry:null;if(bridge?.webError)Promise.resolve(bridge.webError()).catch(()=>{})}catch{}
});
