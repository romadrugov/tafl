// Puzzle state is isolated from normal matches and Elo. Exact production rules, not heuristic AI scores.
function puzzleState(p,engine){let g=engine.start();for(const m of p.opening)g=engine.record(g,m);if(g.win||g.turn!==p.turn||g.b.join('')!==p.board)throw Error('Invalid puzzle '+p.id);return g}
function puzzleGoal(p,e,g,q){
 if(p.kind==='capture')return !q.win&&q.cap.length>=1;
 if(p.kind==='double')return !q.win&&q.cap.length>=2;
 if(p.kind==='escape')return q.win===2&&e.goal(q.b.indexOf(3));
 if(p.kind==='king')return q.win===1&&q.b.indexOf(3)<0;
 return q.win===p.turn;
}
function puzzleWinningMoves(p,e,g,remaining){
 return e.moves(g.b,g.turn).filter(m=>{const q=e.record(g,m);if(puzzleGoal(p,e,g,q))return true;if(p.kind!=='force'||remaining<=1||q.win)return false;
  const replies=e.moves(q.b,q.turn);return replies.length>0&&replies.every(reply=>{const next=e.record(q,reply);return next.win===p.turn||!next.win&&puzzleWinningMoves(p,e,next,remaining-1).length>0});
 });
}
function puzzleReply(p,e,g,remaining){
 let best=null;for(const m of e.moves(g.b,g.turn)){
  const q=e.record(g,m),solutions=q.win===p.turn?[]:q.win?null:puzzleWinningMoves(p,e,q,remaining);
  if(solutions===null||(!q.win&&!solutions.length))throw Error('Unproved puzzle branch '+p.id);
  const candidate={m,q,solutions,score:q.win===p.turn?Infinity:solutions.length};
  if(!best||candidate.score<best.score)best=candidate;
 }
 return best;
}

// Campaign is derived from immutable puzzle IDs and the existing local progress ledger.
const PUZZLE_STAGES=Object.freeze(['capture','escape','king','double','force']);
const puzzleStageFor=p=>PUZZLE_STAGES.indexOf(p.kind);
function puzzleJourney(data,progress){
 const stages=PUZZLE_STAGES.map((kind,index)=>{
  const tasks=data.filter(p=>p.kind===kind).sort((a,b)=>Math.sqrt(a.board.length)-Math.sqrt(b.board.length));
  const solved=tasks.filter(p=>progress[p.id]?.status==='solved').length;
  return {index,kind,tasks,solved,total:tasks.length,complete:tasks.length>0&&solved===tasks.length};
 });
 let unlocked=true;
 for(const stage of stages){stage.unlocked=unlocked;unlocked=unlocked&&stage.complete}
 const current=stages.find(s=>s.unlocked&&!s.complete)||stages.at(-1);
 return {stages,current:current.index,complete:stages.every(s=>s.complete),solved:stages.reduce((sum,s)=>sum+s.solved,0),total:data.length,medals:stages.filter(s=>s.complete&&s.unlocked).length};
}
