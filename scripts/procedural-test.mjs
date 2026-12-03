import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8');
const src=read('www/index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+['procedural','puzzle-core','tactics-small','tactics-large','tactics-extra','procedural-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+'\nthis.api={Engine,proceduralGenerate,proceduralSearch,proceduralKey,proceduralMotif,puzzleProof,puzzleState,anchors:[...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA],reserve:PROCEDURAL_RESERVE};',ctx);
const {Engine,proceduralGenerate,proceduralSearch,proceduralKey,proceduralMotif,puzzleProof,puzzleState,anchors,reserve}=ctx.api;
const sets=x=>x.map(m=>m.join()).sort().join('|');
const r=proceduralGenerate(Engine,anchors,{mode:'brandubh',depth:2,seed:173021,seen:anchors.map(proceduralKey),ms:10000,attempts:10,work:150000});
assert(r.puzzle,'seeded generator must find a new position');
assert(!anchors.some(p=>proceduralKey(p)===r.puzzle.key));assert.equal(reserve.length,5);assert.equal(reserve.filter(p=>p.depth===3).length,2);
let treeNodes=0;
function verify(p,e,g,left,tree,solutions){
 assert.equal(Object.keys(tree).sort().join('|'),sets(solutions));
 for(const m of solutions){treeNodes++;const q=e.record(g,m),branch=tree[m.join()];if(q.win===p.turn){assert(branch.done);continue}
 assert(e.moves(q.b,q.turn).some(r=>r.join()===branch.reply.join()));
 const z=e.record(q,branch.reply);assert(!z.win||z.win===p.turn);
 const exact=z.win?[]:puzzleProof(p,e,z,left-1,5000000).solutions;assert.equal(sets(exact),sets(branch.solutions));
 verify(p,e,z,left-1,branch.tree,branch.solutions)}
}
for(const p of [...reserve,r.puzzle]){
 const e=Engine(p.mode,2),g=puzzleState(p,e);
 assert.equal(p.key,proceduralKey(p));assert.equal(p.motif,proceduralMotif(p));assert(p.depth>=2);
 const exact=puzzleProof(p,e,g,p.depth,5000000).solutions;assert.equal(sets(exact),sets(p.solutions));assert.equal(exact.length,1);
 assert.equal(puzzleProof(p,e,g,p.depth-1,5000000).solutions.length,0);verify(p,e,g,p.depth,p.tree,p.solutions);
}
assert.equal(new Set(reserve.map(p=>p.key)).size,reserve.length);
const e=Engine('brandubh',2),solver=proceduralSearch(e,e.start().turn,{work:1,ms:5000});
assert.throws(()=>solver.solutions(e.start(),2),/Procedural budget/);
const zero=proceduralGenerate(Engine,anchors,{depth:5,attempts:0,ms:100});assert.equal(zero.puzzle,null);
console.log(JSON.stringify({verified:reserve.length+1,reserve:reserve.length,treeNodes,seededGeneration:true,shortestHorizon:true,budgetRejected:true}));
