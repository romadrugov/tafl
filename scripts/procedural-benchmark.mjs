import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8');
const src=read('www/index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+['procedural','puzzle-core','tactics-small','tactics-large','tactics-extra','procedural-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+'\nthis.api={Engine,proceduralGenerate,proceduralSearch,proceduralKey,proceduralMotif,puzzleProof,puzzleState,anchors:[...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA],reserve:PROCEDURAL_RESERVE};',ctx);
const {Engine,proceduralGenerate,proceduralSearch,proceduralKey,proceduralMotif,puzzleProof,puzzleState,anchors,reserve}=ctx.api;
const sets=x=>x.map(m=>m.join()).sort().join('|');

// Run separately, not in Android CI. A failed budget is a measured miss.
const seen=[...anchors,...reserve].map(proceduralKey);
for(const depth of [2,3,4,5])for(const mode of ['brandubh','magpie','copenhagen']){
 let hits=0,attempts=0;const start=Date.now();
 for(let i=0;i<5;i++){const r=proceduralGenerate(Engine,anchors,{mode,depth,seed:174000+depth*10+i,seen,ms:1600,attempts:24,work:120000});attempts+=r.attempts;if(r.puzzle){hits++;seen.push(r.puzzle.key)}}
 console.log(JSON.stringify({mode,depth,requests:5,hits,attempts,ms:Date.now()-start}));
}
