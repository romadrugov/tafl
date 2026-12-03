import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=readFileSync('www/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+readFileSync('www/puzzle-data.js','utf8')+'\n'+readFileSync('www/puzzle-core.js','utf8')+'\n'+['small','large','extra'].map(k=>readFileSync('www/tactics-'+k+'.js','utf8')).join('\n')+'\nthis.api={Engine,PUZZLE_DATA,puzzleState,puzzleWinningMoves,puzzleReply,puzzleGoal,puzzleJourney,puzzleProof,provenPuzzleObjective,tacticDifficulty,orderedTactics,adjacentEscape,tacticGroup,puzzleObjectiveKind,TACTICS_DATA:[...TACTICS_SMALL,...TACTICS_LARGE,...TACTICS_EXTRA]};',ctx);
const {Engine,PUZZLE_DATA,puzzleState,puzzleWinningMoves,puzzleReply,puzzleGoal,puzzleJourney,puzzleProof,provenPuzzleObjective,tacticDifficulty,orderedTactics,adjacentEscape,tacticGroup,puzzleObjectiveKind,TACTICS_DATA}=ctx.api;
const sets=x=>x.map(m=>m.join()).sort().join('|');
const ids=new Set(),positions=new Set(),coverage=new Set();let solutions=0,replies=0,chains=0;
assert.equal(PUZZLE_DATA.length,39);
for(const p of PUZZLE_DATA){
 assert(!ids.has(p.id));ids.add(p.id);
 const e=Engine(p.mode,2),g=puzzleState(p,e),position=p.mode+':'+g.b.join('')+':'+g.turn;
 assert(!positions.has(position));positions.add(position);
 assert(g.log.length>0);assert.equal(p.depth,p.kind==='force'?2:1);
 assert.equal(g.b.filter(v=>v===3).length,1);
 coverage.add(p.mode+':'+p.kind);
 const wins=puzzleWinningMoves(p,e,g,p.depth);
 assert(wins.length>0,p.id);assert.equal(sets(wins),sets(p.solutions),p.id+' exact solution set');
 assert(e.moves(g.b,g.turn).length>wins.length,p.id+' must have a wrong move');
 solutions+=wins.length;
 for(const m of wins){
  if(m.length>2)chains++;
  const q=e.record(g,m);
  if(puzzleGoal(p,e,g,q))continue;
  assert.equal(p.depth,2);assert.equal(q.win,0);
  for(const reply of e.moves(q.b,q.turn)){
   const z=e.record(q,reply);
   assert(z.win===p.turn||!z.win&&puzzleWinningMoves(p,e,z,p.depth-1).length,p.id+' unproved reply');replies++;
  }
  const selected=puzzleReply(p,e,q,p.depth-1);assert(selected);
  assert(selected.q.win===p.turn||selected.solutions.length>0);
 }
}
for(const mode of ['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk'])for(const kind of ['capture','double','escape','king'])assert(coverage.has(mode+':'+kind));
assert.equal(solutions,46);assert.equal(replies,175);assert(chains>=2);
console.log(JSON.stringify({puzzles:PUZZLE_DATA.length,solutions,replies,chains,variants:9,reachable:true,exact:true}));

// The campaign is based on actual independently solved tasks, not a mutable unlock flag.
const progress={};let journey=puzzleJourney(PUZZLE_DATA,progress);
assert.equal(journey.stages.length,5);assert.equal(journey.stages.filter(s=>s.unlocked).length,1);
assert.equal(journey.stages.map(s=>s.total).join(','),'9,9,9,9,3');
const legacy=journey.stages[2].tasks[0];progress[legacy.id]={status:'solved'};journey=puzzleJourney(PUZZLE_DATA,progress);assert.equal(journey.solved,1);assert.equal(journey.stages[2].unlocked,false);
for(let index=0;index<5;index++){
 const stage=puzzleJourney(PUZZLE_DATA,progress).stages[index];assert(stage.unlocked);
 for(const p of stage.tasks)progress[p.id]={status:'solved'};
 const last=stage.tasks.at(-1);progress[last.id]={status:'assisted'};
 const blocked=puzzleJourney(PUZZLE_DATA,progress);assert.equal(blocked.current,index);assert.equal(blocked.stages[index].complete,false);
 if(index<4)assert.equal(blocked.stages[index+1].unlocked,false);
 progress[last.id]={status:'solved'};
 const advanced=puzzleJourney(PUZZLE_DATA,progress);assert.equal(advanced.medals,index+1);
 if(index<4)assert.equal(advanced.current,index+1);
}
journey=puzzleJourney(PUZZLE_DATA,JSON.parse(JSON.stringify(progress)));assert.equal(journey.complete,true);assert.equal(journey.solved,39);assert.equal(journey.medals,5);
console.log('Five sequential levels, assisted gating, existing progress and full completion passed');

// Challenge positions are independent of the 39 guided lessons. Prove every
// allowed first move, shortest winning horizon, and stored response branch.
const tacticalCounts={};let nodes=0,treeNodes=0;const tacticModes=new Set();
function checkTree(p,e,g,left,solutions,tree){
 assert.equal(Object.keys(tree).sort().join('|'),solutions.map(m=>m.join()).sort().join('|'),p.id+' tree coverage');
 for(const m of solutions){const q=e.record(g,m),branch=tree[m.join()];treeNodes++;
  if(puzzleGoal(p,e,g,q)){assert.equal(branch.done,true);continue}
  assert(left>1&&!q.win);assert(e.moves(q.b,q.turn).some(r=>r.join()===branch.reply.join()));
  const next=e.record(q,branch.reply);assert(!next.win||next.win===p.turn);
  const exact=next.win?[]:puzzleProof(p,e,next,left-1).solutions;assert.equal(sets(exact),sets(branch.solutions));checkTree(p,e,next,left-1,exact,branch.tree);
 }
}
assert.equal(TACTICS_DATA.length,172);
for(const p of TACTICS_DATA){
 assert(!ids.has(p.id));ids.add(p.id);tacticModes.add(p.mode);
 const e=Engine(p.mode,2),g=puzzleState(p,e),key=p.mode+':'+g.b.join('')+':'+g.turn;
 assert(!positions.has(key),p.id+' duplicated');positions.add(key);assert(g.log.length>0);assert.equal(p.solutions.length,1);assert(e.moves(g.b,g.turn).length>1);
 const exact=puzzleProof(p,e,g,p.depth);nodes+=exact.work;assert.equal(sets(exact.solutions),sets(p.solutions),p.id);
 if(p.kind==='defense')assert.equal(puzzleProof({kind:'force',turn:p.turn},e,g,1).solutions.length,0);
 if(p.depth>1){assert.equal(puzzleProof(p,e,g,p.depth-1).solutions.length,0,p.id+' shorter win');checkTree(p,e,g,p.depth,p.solutions,p.tree)}
 const k=p.kind==='defense'?'defense':String(p.depth);tacticalCounts[k]=(tacticalCounts[k]||0)+1;
}
assert.equal(tacticModes.size,9);assert.equal(tacticalCounts[1],133);assert.equal(tacticalCounts[2],30);assert.equal(tacticalCounts[3],2);assert.equal(tacticalCounts.defense,7);
assert.throws(()=>puzzleProof({kind:'force',turn:1},Engine('brandubh',2),Engine('brandubh',2).start(),2,1),/Puzzle proof budget/);
console.log(JSON.stringify({tactics:TACTICS_DATA.length,tacticalCounts,variants:tacticModes.size,proofWork:nodes,replyTreeNodes:treeNodes}));

const sorted=orderedTactics(TACTICS_DATA);assert.equal(sorted.length,160);assert.equal(new Set(sorted.map(p=>p.id)).size,160);
assert.equal(TACTICS_DATA.filter(adjacentEscape).length,13);assert.equal(sorted.filter(adjacentEscape).length,1);assert(adjacentEscape(sorted[0]));
assert.equal(sorted.slice(0,7).map(tacticGroup).join(','),'escape,capture,escape,terminal,combination,capture,defense');
assert.equal(sorted.filter(p=>p.depth===2).length,30);assert.equal(sorted.filter(p=>p.depth===3).length,2);assert.equal(sorted.filter(p=>p.kind==='defense').length,7);
assert.equal(sorted.map(p=>p.id).join('|'),orderedTactics(TACTICS_DATA).map(p=>p.id).join('|'));
assert.equal(TACTICS_DATA.filter(p=>!sorted.some(s=>s.id===p.id)&&!adjacentEscape(p)).length,0);
for(const p of TACTICS_DATA){const e=Engine(p.mode,2),g=puzzleState(p,e);if(p.depth>1){assert.equal(p.objective,provenPuzzleObjective(p,e,g,p.depth,p.solutions));assert.equal(puzzleObjectiveKind(p),'escape')}if(p.kind==='defense')assert.equal(puzzleObjectiveKind(p),'defense')}
console.log('One adjacent-exit warmup, 12 archived duplicates, diverse first seven tasks, and all 32 specific multi-turn objectives proved');
