import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=readFileSync('www/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+readFileSync('www/puzzle-data.js','utf8')+'\n'+readFileSync('www/puzzle-core.js','utf8')+'\nthis.api={Engine,PUZZLE_DATA,puzzleState,puzzleWinningMoves,puzzleReply,puzzleGoal,puzzleJourney};',ctx);
const {Engine,PUZZLE_DATA,puzzleState,puzzleWinningMoves,puzzleReply,puzzleGoal,puzzleJourney}=ctx.api;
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
