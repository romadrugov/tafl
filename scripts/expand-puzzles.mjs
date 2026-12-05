import {readFileSync,writeFileSync} from 'node:fs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8');
function load(){
 const src=read('www/index.html').match(/<script>([\s\S]*?)<\/script>/)[1],ctx=vm.createContext({console});
 vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+['procedural','puzzle-expansion','tactics-small','tactics-large','tactics-extra','procedural-reserve','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+'\nthis.api={Engine,expansionGenerate,expansionLayouts,FAMILY_MODES,familySizes,familyEngine,proceduralKey,puzzleCategory,anchors:[...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA,...PROCEDURAL_RESERVE,...EXPANDED_RESERVE],existing:EXPANDED_RESERVE};',ctx);return ctx.api;
}
if(!isMainThread){
 const a=load(),layouts=a.expansionLayouts(a.FAMILY_MODES,a.familySizes,a.familyEngine),{index,seconds,target}=workerData;
 const keys=new Set(a.anchors.filter(p=>p.depth>=2).map(a.proceduralKey)),motifs=new Set(),out=[],deadline=Date.now()+seconds*1000;let rounds=0;
 while(Date.now()<deadline&&out.length<target){
  const slot=rounds++,category=['black','guard','black','king'][(slot+index)%4],depth=[2,2,3,2,3,4,2,3,5,2][(slot+index*3)%10],kind=['hold','material','force'][(slot+index)%3],layout=layouts[(slot+index*5)%layouts.length];
  const r=a.expansionGenerate(a.Engine,[...a.anchors,...out],{layouts:[layout],depth,category,kind,seed:(index*1000003+slot*7919+4381)>>>0,ms:Math.min(1200,Math.max(1,deadline-Date.now())),candidateMs:depth>3?500:220,work:depth>3?350000:180000,attempts:30,seen:[...keys],motifs:[...motifs]});
  if(r.puzzle){keys.add(r.puzzle.key);motifs.add(r.puzzle.motif);out.push(r.puzzle);parentPort.postMessage({puzzle:r.puzzle})}
 }parentPort.postMessage({done:true,count:out.length,rounds});
}else{
 const a=load(),target=Number(process.env.TAFL_PUZZLE_TARGET||360),seconds=Number(process.env.TAFL_PUZZLE_SECONDS||115),workers=Number(process.env.TAFL_PUZZLE_WORKERS||4);
 const all=new Map(a.existing.map(p=>[p.key,p])),motifs=new Set(a.existing.map(p=>p.motif));
 if(all.size<target)await Promise.all(Array.from({length:workers},(_,index)=>new Promise((resolve,reject)=>{
  const worker=new Worker(new URL(import.meta.url),{workerData:{index,seconds,target:Math.ceil((target-all.size)/workers)}});
  worker.on('message',m=>{if(m.puzzle&&all.size<target&&!all.has(m.puzzle.key)&&!motifs.has(m.puzzle.motif)){all.set(m.puzzle.key,m.puzzle);motifs.add(m.puzzle.motif)}if(m.done)console.log('Puzzle worker',index,m.count,m.rounds)});
  worker.on('error',reject);worker.on('exit',code=>code?reject(Error('Puzzle worker exit '+code)):resolve());
 })));
 const data=[...all.values()].sort((a,b)=>a.key.localeCompare(b.key)),counts={};
 for(const p of data){const k=p.mode+'/'+Math.sqrt(p.board.length)+'/'+p.depth+'/'+a.puzzleCategory(p)+'/'+p.goal.kind;counts[k]=(counts[k]||0)+1}
 writeFileSync('www/expanded-reserve.js','// Exact verified expanded reserve.\nconst EXPANDED_RESERVE='+JSON.stringify(data)+';\n');console.log(JSON.stringify({target,actual:data.length,counts},null,2));
}
