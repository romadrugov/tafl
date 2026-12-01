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
