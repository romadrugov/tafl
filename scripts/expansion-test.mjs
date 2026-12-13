import {readFileSync} from 'node:fs';
import vm from 'node:vm';import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8'),src=read('www/index.html').match(/<script>([\s\S]*?)<\/script>/)[1],ctx=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+'\nthis.api={Engine,puzzleEngine,puzzleState,expansionSearch,expandedGoal,expansionLayouts,FAMILY_MODES,familySizes,familyEngine,proceduralKey,puzzleCategory,reserve:EXPANDED_RESERVE};',ctx);
const a=ctx.api,keys=new Set(),ids=new Set(),motifs=new Set(),counts={};
assert(a.reserve.length>=360,'Expanded reserve must contain at least 360 puzzles');
if(process.env.TAFL_REQUIRE_BALANCED_RESERVE==='1'||a.reserve.length>=600){
 const quotas={2:360,3:180,4:42,5:18};assert.equal(a.reserve.length,600);
 for(const [depth,count] of Object.entries(quotas))assert.equal(a.reserve.filter(p=>p.depth===Number(depth)).length,count,'Reserve quota at depth '+depth);
}
assert.equal(a.expansionLayouts(a.FAMILY_MODES,a.familySizes,a.familyEngine).length,15);
for(const p of a.reserve){
 assert(!keys.has(p.key));keys.add(p.key);assert(p.id&&!ids.has(p.id),'Duplicate or missing puzzle ID');ids.add(p.id);assert(p.motif&&!motifs.has(p.motif),'Duplicate or missing motif');motifs.add(p.motif);assert.equal(p.key,a.proceduralKey(p));assert([2,3,4,5].includes(p.depth));assert(a.familySizes(p.mode).includes(Math.sqrt(p.board.length)));
 const e=a.puzzleEngine(a.Engine,p),g=a.puzzleState(p,e),solver=a.expansionSearch(e,p.turn,p.goal,{work:2000000,ms:12000});
 assert.equal(JSON.stringify(e.config),JSON.stringify(a.familyEngine(p.mode,e.n).config));
 if(p.goal.kind!=='hold')assert(!solver.exists(g,p.depth-1));
 const exact=solver.solutions(g,p.depth);assert.equal(exact.map(m=>m.join()).sort().join('|'),p.solutions.map(m=>m.join()).sort().join('|'));
 function walk(g,left,sols,tree){for(const m of sols){const q=e.record(g,m),b=tree[m.join()];assert(b);
  if(a.expandedGoal(e,q,p.turn,p.goal)){assert(b.done);continue}
  assert(e.moves(q.b,q.turn).some(r=>r.join()===b.reply.join()));const z=e.record(q,b.reply);
  if(a.expandedGoal(e,z,p.turn,p.goal)){assert.equal(b.solutions.length,0);continue}
  assert(left>1&&!z.win);const next=solver.solutions(z,left-1);assert.equal(next.map(m=>m.join()).sort().join('|'),b.solutions.map(m=>m.join()).sort().join('|'));walk(z,left-1,b.solutions,b.tree)
 }}walk(g,p.depth,p.solutions,p.tree);const k=a.puzzleCategory(p)+'/'+p.depth+'/'+p.goal.kind;counts[k]=(counts[k]||0)+1;
}
assert(a.reserve.some(p=>a.puzzleCategory(p)==='black'),'black reserve');assert(a.reserve.some(p=>a.puzzleCategory(p)==='guard'),'white defender reserve');assert(a.reserve.some(p=>p.goal.kind==='material'));assert(a.reserve.some(p=>p.goal.kind==='hold'));console.log(JSON.stringify({expandedVerified:a.reserve.length,counts}));
