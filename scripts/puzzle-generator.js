// Reproducible offline generator. Only exhaustive proven wins are exported.
// All positions are reachable by replay from the standard starting board.
// Set quota per side for one-turn and two-turn puzzles; exhausted budgets are skipped.
function generateTactics(Engine,puzzleProof,modes,existing,options={}){
 const quota=options.quota??6,deepQuota=options.deepQuota??2,seed=options.seed??172026;
 const result=[],stats=[];
 function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
 function canonical(b,n,turn){
  const forms=[];for(let k=0;k<8;k++){let a='';for(let y=0;y<n;y++)for(let x=0;x<n;x++){let u=x,v=y;if(k&1)u=n-1-u;if(k&2)v=n-1-v;if(k&4)[u,v]=[v,u];a+=b[v*n+u]}forms.push(a)}
  return turn+':'+forms.sort()[0];
 }
 for(const mode of modes){
  const e=Engine(mode,2),rng=seeded(seed+[...mode].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0),0));
  const seen=new Set(existing.filter(p=>p.mode===mode).map(p=>canonical([...p.board].map(Number),e.n,p.turn)));
  const counts={1:{1:0,2:0},2:{1:0,2:0}},metric={mode,positions:0,exhausted:0,counts};
  let deepAttempts=0;
  function full(){return [1,2].every(s=>counts[1][s]>=quota&&counts[2][s]>=deepQuota)}
  function add(g,depth,solutions,used){
   const side=g.turn,key=canonical(g.b,e.n,side);
   if(used.has(side+':'+depth)||seen.has(key)||solutions.length!==1)return false;
   if(counts[depth][side]>=(depth===1?quota:deepQuota))return false;
   const m=solutions[0],q=e.record(g,m);
   const p={id:'tactic-'+mode+'-'+depth+'-'+side+'-'+(counts[depth][side]+1),mode,kind:'force',turn:side,depth,opening:g.log.map(l=>l.m),board:g.b.join(''),solutions,theme:depth===1?(side===1?'kingHunt':'escape'):'combination'};
   if(depth===1)p.theme=q.b.indexOf(3)<0?'kingHunt':e.goal(q.b.indexOf(3))?'escape':'terminal';
   result.push(p);seen.add(key);used.add(side+':'+depth);counts[depth][side]++;return true;
  }
  for(let game=0;game<(options.games??100)&&!full();game++){
   let g=e.start();const used=new Set();
   for(let ply=0;ply<100&&!g.win&&!full();ply++){
    const side=g.turn,legal=e.moves(g.b,side);if(!legal.length)break;metric.positions++;
    const candidates=legal.map(m=>({m,q:e.record(g,m)})),wins=candidates.filter(x=>x.q.win===side);
    if(ply>=4&&wins.length===1)add(g,1,wins.map(x=>x.m),used);
    // Try forced wins only on relatively narrow positions and when the
    // player has no immediate win. The proof still checks ALL legal moves.
    if(ply>=10&&!wins.length&&counts[2][side]<deepQuota&&!used.has(side+':2')&&deepAttempts<(options.deepAttempts??100)&&legal.length<=(e.n<=7?65:45)&&ply%3===0){
     // An immediate winning threat after at least one candidate makes a
     // two-turn tactic plausible. This is merely a generation prefilter.
     const plausible=candidates.some(({q})=>!q.win&&(side===2?e.dest(q.b,q.b.indexOf(3)).some(e.goal):q.cap.length>0));
     if(plausible){
      deepAttempts++;
      try{const proof=puzzleProof({kind:'force',turn:side},e,g,2,options.budget??16000);if(proof.solutions.length===1)add(g,2,proof.solutions,used)}catch(err){if(err.message!=='Puzzle proof budget')throw err;metric.exhausted++}
     }
    }
    const available=candidates.filter(x=>!x.q.win);if(!available.length)break;
    const max=available.reduce((a,x)=>Math.max(a,x.q.cap.length),0),pool=max&&rng()<.65?available.filter(x=>x.q.cap.length===max):available;
    g=pool[Math.floor(rng()*pool.length)].q;
   }
  }
  stats.push(metric)
 }
 return {data:result,stats}
}

// Precompute one fully verified defensive reply for every accepted player move.
function buildPuzzleTree(p,e,g,left,solutions,puzzleGoal,puzzleReply){
 const branches={};for(const m of solutions){const q=e.record(g,m);if(puzzleGoal(p,e,g,q)){branches[m.join()]={done:true};continue}const r=puzzleReply(p,e,q,left-1);if(!r)throw Error('Missing reply '+p.id);branches[m.join()]={reply:r.m,solutions:r.solutions,tree:r.q.win===p.turn?{}:buildPuzzleTree(p,e,r.q,left-1,r.solutions,puzzleGoal,puzzleReply)}}return branches;
}
