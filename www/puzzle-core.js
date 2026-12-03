// Puzzle state is isolated from normal matches and Elo. Exact production rules, not heuristic AI scores.
function puzzleState(p,engine){let g=engine.start();for(const m of p.opening)g=engine.record(g,m);if(g.win||g.turn!==p.turn||g.b.join('')!==p.board)throw Error('Invalid puzzle '+p.id);return g}
function puzzleGoal(p,e,g,q){
 if(p.kind==='defense')return !q.win&&!e.moves(q.b,q.turn).some(m=>e.record(q,m).win===q.turn);
 if(p.kind==='capture')return !q.win&&q.cap.length>=1;
 if(p.kind==='double')return !q.win&&q.cap.length>=2;
 if(p.kind==='escape')return q.win===2&&e.goal(q.b.indexOf(3));
 if(p.kind==='king')return q.win===1&&q.b.indexOf(3)<0;
 return q.win===p.turn;
}
// Exact bounded proof. A budget exhaustion is never interpreted as a loss.
// Search uses record() (including repetition, immobilization and special rules).
function puzzleProof(p,e,g,remaining,limit=Infinity){
 let work=0;
 const step=(state,m)=>{if(++work>limit)throw Error('Puzzle proof budget');return e.record(state,m)};
 function wins(state,left,firstOnly=false){
  const result=[];
  for(const m of e.moves(state.b,state.turn)){
   const q=step(state,m);
   let good=puzzleGoal(p,e,state,q);
   if(!good&&p.kind==='force'&&left>1&&!q.win){
    const replies=e.moves(q.b,q.turn);
    good=replies.length>0&&replies.every(reply=>{const z=step(q,reply);return z.win===p.turn||!z.win&&wins(z,left-1,true).length>0});
   }
   if(good){result.push(m);if(firstOnly)break}
  }
  return result;
 }
 return {solutions:wins(g,remaining),work};
}
function puzzleWinningMoves(p,e,g,remaining){return puzzleProof(p,e,g,remaining).solutions}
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

// Nominal progression only: no claim of empirically measured player difficulty.
// All immediate king escapes come before harder motifs; an adjacent exit is
// always a warm-up. Distance, occupied squares and board size break ties.
function tacticDifficulty(p){
 const n=Math.sqrt(p.board.length),m=p.solutions[0],distance=Math.abs(m[0]%n-m.at(-1)%n)+Math.abs(Math.floor(m[0]/n)-Math.floor(m.at(-1)/n));
 const pieces=[...p.board].filter(c=>c!=='0').length;
 const band=p.kind==='defense'?2:p.depth===3?4:p.depth===2?3:p.theme==='escape'&&distance===1?0:1;
 // Within one-turn tactics, mix king captures and escapes using density,
 // path length and board size rather than separate long blocks of motifs.
 const complexity=n*20+pieces*3+(p.theme==='escape'?distance*9:40)+Math.max(0,m.length-2)*40;
 return band*10000+complexity;
}
function orderedTactics(data){return data.slice().sort((a,b)=>tacticDifficulty(a)-tacticDifficulty(b)||(a.id<b.id?-1:a.id>b.id?1:0))}
function puzzleObjectiveKind(p){
 if(p.kind==='defense')return 'defense';
 if(p.kind==='capture'||p.kind==='double'||p.kind==='king'||p.kind==='escape')return p.kind;
 if(p.depth===1&&p.theme==='kingHunt')return 'king';
 if(p.depth===1&&p.theme==='escape')return 'escape';
 if(p.depth>1&&['king','escape'].includes(p.objective))return p.objective;
 return 'win';
}

// A stronger goal label is allowed only if EVERY accepted winning line and
// EVERY legal opponent reply ends with that motif. Otherwise say "Win".
function provenPuzzleObjective(p,e,g,remaining,solutions){
 const motif=q=>q.b.indexOf(3)<0?'king':e.goal(q.b.indexOf(3))?'escape':'win';
 let result=null;
 const merge=k=>{if(result===null)result=k;else if(result!==k)result='win'};
 for(const m of solutions){
  const q=e.record(g,m);if(q.win===p.turn){merge(motif(q));if(result==='win')return result;continue}
  if(q.win||remaining<=1)return 'win';
  for(const reply of e.moves(q.b,q.turn)){
   const z=e.record(q,reply);
   if(z.win===p.turn)merge(motif(z));
   else if(z.win)return 'win';
   else{const next=puzzleWinningMoves(p,e,z,remaining-1);if(!next.length)return 'win';merge(provenPuzzleObjective(p,e,z,remaining-1,next))}
   if(result==='win')return result;
  }
 }
 return result||'win';
}
