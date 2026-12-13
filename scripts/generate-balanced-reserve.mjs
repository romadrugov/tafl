import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import vm from 'node:vm';
const path='www/expanded-reserve.js', quotas={2:360,3:180,4:42,5:18};
const read=p=>readFileSync(p,'utf8');
function load(){
 const src=read('www/index.html').match(/<script>([\s\S]*?)<\/script>/)[1],ctx=vm.createContext({console});
 vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+['procedural','puzzle-expansion','tactics-small','tactics-large','tactics-extra','procedural-reserve','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+'\nthis.api={Engine,expansionGenerate,expansionLayouts,FAMILY_MODES,familySizes,familyEngine,proceduralKey,puzzleCategory,anchors:[...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA,...PROCEDURAL_RESERVE,...EXPANDED_RESERVE],existing:EXPANDED_RESERVE};',ctx);return ctx.api;
}
const countsOf=a=>Object.fromEntries(Object.keys(quotas).map(d=>[d,a.filter(p=>p.depth===Number(d)).length]));
if(!isMainThread){
 const a=load(),layouts=a.expansionLayouts(a.FAMILY_MODES,a.familySizes,a.familyEngine);
 const keys=new Set(a.anchors.filter(p=>p.depth>=2).map(a.proceduralKey)),motifs=new Set(a.existing.map(p=>p.motif)),extra=[];
 parentPort.on('message',msg=>{
  if(msg.stop){parentPort.close();return}
  const {depth,seed,category,kind,layoutIndex,budget}=msg;
  try{
   const result=a.expansionGenerate(a.Engine,[...a.anchors,...extra],{layouts:[layouts[layoutIndex%layouts.length]],depth,category,kind,seed,ms:budget,candidateMs:depth>=4?Math.min(5000,budget):Math.min(2000,budget),work:depth>=4?1500000:700000,attempts:80,seen:[...keys],motifs:[...motifs]});
   const p=result.puzzle;
   if(p){keys.add(p.key);motifs.add(p.motif);extra.push(p)}
   parentPort.postMessage({puzzle:p});
  }catch(e){parentPort.postMessage({error:String(e.stack||e)})}
 });
}else{
 const a=load(),all=new Map(a.existing.map(p=>[p.key,p])),motifs=new Set(a.existing.map(p=>p.motif)),ids=new Set(a.existing.map(p=>p.id)),depths=countsOf(a.existing);
 const seen=new Set(a.anchors.filter(p=>p.depth>=2).map(a.proceduralKey));
 if(all.size!==a.existing.length||motifs.size!==all.size||ids.size!==all.size)throw Error('Duplicate existing reserve entry');
 for(const d of Object.keys(quotas))if(depths[d]>quotas[d])throw Error('Existing reserve exceeds quota at depth '+d+'; refusing to delete puzzles');
 const seconds=Number(process.env.TAFL_BALANCED_SECONDS||3000),numWorkers=Number(process.env.TAFL_PUZZLE_WORKERS||4);
 if(!Number.isFinite(seconds)||seconds<=0||!Number.isInteger(numWorkers)||numWorkers<1||numWorkers>16)throw Error('Invalid generation budget');
 const seedBase=Number(process.env.TAFL_PUZZLE_SEED||Date.now())>>>0,deadline=Date.now()+seconds*1000;
 let serial=0,accepted=0,lastSaved=0;const pending={2:0,3:0,4:0,5:0},attempts={2:0,3:0,4:0,5:0};
 const complete=()=>Object.keys(quotas).every(d=>depths[d]===quotas[d]);
 function save(){
  const data=[...all.values()].sort((a,b)=>a.key.localeCompare(b.key));
  writeFileSync(path+'.tmp','// Exact verified expanded reserve.\nconst EXPANDED_RESERVE='+JSON.stringify(data)+';\n');renameSync(path+'.tmp',path);
  console.log(JSON.stringify({actual:data.length,depths,target:quotas,accepted}));lastSaved=accepted;
 }
 function next(w){
  if(complete()||Date.now()>=deadline){w.postMessage({stop:true});return}
  const candidates=Object.keys(quotas).map(Number).filter(d=>depths[d]<quotas[d]);
  // Keep rare deep tasks moving while distributing workers across unfinished quotas.
  const depth=candidates.sort((a,b)=>(pending[a]/Math.sqrt(quotas[a]-depths[a]))-(pending[b]/Math.sqrt(quotas[b]-depths[b]))||b-a)[0];
  const slot=attempts[depth]++,seed=(seedBase+Math.imul(++serial,2654435761))>>>0;
  const category=['black','guard','king','black'][(slot+depth)%4],kind=['hold','material','force'][Math.floor(slot/4)%3];
  const layoutIndex=(Math.floor(slot/12)+slot%12*7+depth)%15;
  pending[depth]++;w.assignedDepth=depth;
  w.postMessage({depth,seed,category,kind,layoutIndex,budget:Math.max(1,Math.min(depth>=4?20000:10000,deadline-Date.now()))});
 }
 if(!complete())await Promise.all(Array.from({length:numWorkers},()=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url));
  w.on('message',m=>{
   pending[w.assignedDepth]--;
   if(m.error){w.terminate();reject(Error(m.error));return}
   const p=m.puzzle;
   if(p&&p.depth===w.assignedDepth&&depths[p.depth]<quotas[p.depth]&&!seen.has(p.key)&&!motifs.has(p.motif)&&!ids.has(p.id)){
    all.set(p.key,p);seen.add(p.key);motifs.add(p.motif);ids.add(p.id);depths[p.depth]++;accepted++;
    if(accepted-lastSaved>=5)save();
   }
   next(w);
  });
  w.on('error',reject);w.on('exit',code=>code?reject(Error('Worker exit '+code)):resolve());next(w);
 })));
 save();
 if(!complete()){console.error('Quota incomplete; keep checkpoint and resume with another seed/budget.');process.exitCode=2}
}
