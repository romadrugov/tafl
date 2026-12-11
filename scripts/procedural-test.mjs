import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8');
const src=read('www/index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+['procedural','puzzle-core','tactics-small','tactics-large','tactics-extra','procedural-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+'\nthis.api={Engine,proceduralGenerate,proceduralSearch,proceduralKey,proceduralMotif,proceduralResistance,proceduralResistanceMoves,proceduralReplyPlan,endlessPick,endlessSearchDepth,puzzleProof,puzzleState,anchors:[...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA],reserve:PROCEDURAL_RESERVE};',ctx);
const {Engine,proceduralGenerate,proceduralSearch,proceduralKey,proceduralMotif,proceduralResistance,proceduralResistanceMoves,proceduralReplyPlan,endlessPick,endlessSearchDepth,puzzleProof,puzzleState,anchors,reserve}=ctx.api;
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

// Exhaust every known position; a playable multi-turn review is guaranteed.
const pool=[...reserve,...anchors.filter(p=>p.depth>=2&&p.tree)].map(p=>({...p,key:proceduralKey(p)}));
const unique=new Set(pool.map(p=>p.key));assert.equal(unique.size,37);
for(const depth of [2,3,4,5]){
 let seen=[],last=null;
 for(let i=0;i<100;i++){
  const chosen=endlessPick(pool,seen,depth,last);assert(chosen?.puzzle);assert(chosen.puzzle.depth>=2);assert.notEqual(chosen.puzzle.key,last);
  assert.equal(chosen.review,i>=unique.size);assert.equal(chosen.adjusted,chosen.puzzle.depth!==depth);
  seen=seen.filter(k=>k!==chosen.puzzle.key);seen.push(chosen.puzzle.key);last=chosen.puzzle.key;
 }
}
assert.equal(endlessPick(pool,[],3).puzzle.depth,3);assert.equal(endlessPick(pool,[],5).puzzle.depth,3);assert.equal([0,1,2,3].map(i=>endlessSearchDepth(5,i)).join(','),'5,3,4,2');
console.log('400 requests across depth preferences, reserve exhaustion, no immediate repeats and search diversification passed');

// Magpie: model the screenshot after A3-A2, with no capture available.
// Black should play near A2 rather than randomly shuffling the far flank.
{
 const e=Engine('magpie',2),g={...e.start(),b:Array(49).fill(0),turn:1};
 for(const i of [13,19,22,33])g.b[i]=1;g.b[35]=3;g.b[44]=2;
 const ranked=proceduralResistanceMoves(e,g);
 assert(!ranked.some(r=>r.z.win===1),'no instant black win in this position');
 const plan=proceduralReplyPlan(e,g,2,1,{work:200000,ms:5000});
 assert(plan.exact);assert.equal(plan.solutions.length,1);
 assert([28,36].includes(plan.m.at(-1)),'black should occupy A3 or B2: '+plan.m);
 const q=e.record(g,plan.m);assert.equal(q.b[35],3);assert.equal(e.record(q,plan.solutions[0]).win,2);
}
// On every bundled two-turn combination, prove the selected reply has
// minimal winning continuations and maximizes resistance among ties.
let resistanceChecks=0;
for(const p of pool.filter(p=>p.depth===2)){
 const e=Engine(p.mode,2),g=puzzleState(p,e);
 for(const m of p.solutions){
  const q=e.record(g,m);if(q.win)continue;
  const ranked=proceduralResistanceMoves(e,q),candidates=ranked.filter(r=>!r.z.win).map(r=>({...r,count:puzzleProof(p,e,r.z,1,5000000).solutions.length}));
  assert(candidates.every(r=>r.count>0),p.id+' forced reply');
  if(!candidates.length)continue;
  const min=Math.min(...candidates.map(r=>r.count)),expected=candidates.find(r=>r.count===min);
  const plan=proceduralReplyPlan(e,q,p.turn,1,{work:1000000,ms:10000});
  assert(plan.exact,p.id);assert.equal(plan.m.join(),expected.m.join(),p.id+' tactical tiebreak');assert.equal(plan.solutions.length,min);resistanceChecks++;
  const baseline=p.tree[m.join()];const limited=proceduralReplyPlan(e,q,p.turn,1,{work:0,ms:1000,baseline});
  assert.equal(limited.m.join(),baseline.reply.join(),p.id+' verified timeout fallback');
 }
}
assert(resistanceChecks>10);console.log('Strategic Magpie defense, '+resistanceChecks+' reserve branches and verified fallback passed');
const rankSource=read('www/procedural-ui.js');const rankCtx=vm.createContext({});vm.runInContext(rankSource.slice(rankSource.indexOf('const PUZZLE_BASE'),rankSource.indexOf('function readProcedural'))+'\nthis.rank={rankedLedger,rankedScore,rankedDelta,rankedDepth,rankedSettle,rankedStats,rankedTarget};',rankCtx);const rank=rankCtx.rank;
const ranked={ledger:rank.rankedLedger(null),depth:3};assert.equal(rank.rankedScore(ranked.ledger),1000);
assert.equal(rank.rankedDelta(1000,1000,'solved'),20);assert.equal(rank.rankedDelta(1000,1000,'failed'),-20);
assert.equal(rank.rankedDelta(1000,1200,'solved'),30);assert.equal(rank.rankedDelta(1000,1200,'failed'),-10);
assert.equal(rank.rankedSettle(ranked,'procedural-a',3,'solved',true,1000),20);assert.equal(rank.rankedScore(ranked.ledger),1020);
assert.equal(rank.rankedSettle(ranked,'procedural-a',3,'failed',true,1000),0);assert.equal(rank.rankedScore(ranked.ledger),1020);
for(const outcome of ['failed','assisted','skipped'])assert(rank.rankedSettle(ranked,'procedural-'+outcome,2,outcome,true,850)<0);
const zeroBefore=rank.rankedScore(ranked.ledger);assert.equal(rank.rankedSettle(ranked,'procedural-freehint',2,'assisted_free',true,850),0);assert.equal(rank.rankedScore(ranked.ledger),zeroBefore);assert.equal(ranked.ledger['procedural-freehint'].outcome,'assisted_free');
const restartBefore=rank.rankedScore(ranked.ledger);assert.equal(rank.rankedSettle(ranked,'procedural-restart',2,'restarted',true,850),0);assert.equal(rank.rankedScore(ranked.ledger),restartBefore);assert.equal(Object.hasOwn(ranked.ledger,'procedural-restart'),false);ranked.restartIds=['procedural-restart'];for(const outcome of ['solved','failed','assisted','skipped'])assert.equal(rank.rankedSettle(ranked,'procedural-restart',2,outcome,true,850),0);assert.equal(rank.rankedScore(ranked.ledger),restartBefore);
assert.equal(rank.rankedScore(rank.rankedLedger({'procedural-old-restart':{depth:2,difficulty:1000,outcome:'restarted'}})),980);
const before=rank.rankedScore(ranked.ledger);assert.equal(rank.rankedSettle(ranked,'procedural-c',5,'solved',false,1800),0);assert.equal(rank.rankedScore(ranked.ledger),before);
assert.equal(rank.rankedScore(rank.rankedLedger(JSON.parse(JSON.stringify(ranked.ledger)))),before);
assert.equal(rank.rankedStats(ranked.ledger).peak,1020);assert.equal(rank.rankedStats(ranked.ledger).best,1);assert.equal(rank.rankedStats(ranked.ledger).accuracy,25);
assert.equal(rank.rankedScore(rank.rankedLedger({'procedural-old':{depth:3,outcome:'solved'}})),1000);
assert.deepEqual([.1,.5,.9,.99].map(x=>rank.rankedTarget(1000,x)),[775,965,1150,1325]);
console.log('Elo, outcomes, replay, migration, peak, streak and matchmaking distribution passed');

const dated={ledger:rank.rankedLedger(null),depth:3};const date=new Date(2026,11,5,12);rank.rankedSettle(dated,'procedural-date',3,'solved',true,1000,'brandubh',date);const restored=rank.rankedLedger(JSON.parse(JSON.stringify(dated.ledger)));assert.equal(restored['procedural-date'].at,date.getTime());assert.equal(restored['procedural-date'].day,Date.UTC(2026,11,5)/86400000);assert.equal(rank.rankedScore(restored),1020);console.log('Puzzle calendar metadata round-trip passed');
