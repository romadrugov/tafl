// Bounded, reproducible procedural tactics. All exported positions replay
// from a legal starting position. Search budgets never count as proof.
function proceduralSeed(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function proceduralKey(p){
 const n=Math.sqrt(p.board.length),forms=[];
 for(let k=0;k<8;k++){let a='';for(let y=0;y<n;y++)for(let x=0;x<n;x++){let u=x,v=y;if(k&1)u=n-1-u;if(k&2)v=n-1-v;if(k&4)[u,v]=[v,u];a+=p.board[v*n+u]}forms.push(a)}
 return p.mode+':'+p.turn+':'+forms.sort()[0];
}
function proceduralHash(s){let a=2166136261,b=0x9e3779b9;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),2246822519)}return (a>>>0).toString(36)+'-'+(b>>>0).toString(36)}
// Tie-breaker for equally sound defenses. Scores are from the moving side's
// perspective; proof outranks this heuristic. Only legal engine moves are used.
function proceduralResistance(e,g,m,z){
 const side=g.turn;if(z.win===side)return 1e9;if(z.win)return z.win===3-side?-1e9:1e8;
 const k=z.b.indexOf(3);if(k<0)return side===1?1e9:-1e9;
 const dist=(a,b)=>Math.abs(a%e.n-b%e.n)+Math.abs(Math.floor(a/e.n)-Math.floor(b/e.n));
 const oldK=g.b.indexOf(3),to=m.at(-1),from=m[0],targets=e.dest(z.b,k),exits=targets.filter(e.goal).length;
 const goals=Array.from({length:e.L},(_,i)=>i).filter(e.goal);
 const exitDistance=Math.min(...goals.map(i=>dist(k,i)));
 let pressure=0,cover=0,nearBlack=0,nearWhite=0;
 for(let i=0;i<z.b.length;i++){
  const d=dist(i,k);if(!d)continue;
  if(e.S[z.b[i]]===1){if(d===1)pressure++;nearBlack+=Math.max(0,5-d)}
  else if(e.S[z.b[i]]===2){if(d===1)cover++;nearWhite+=Math.max(0,4-d)}
 }
 // Block immediate exits, restrict mobility, surround the king, then
 // prefer useful captures and movement toward the threatened area.
 const activity=oldK>=0?dist(from,oldK)-dist(to,k):0;
 const capture=(z.cap||[]).length;
 if(side===1)return -exits*16000-targets.length*150+pressure*900+exitDistance*100+capture*450+nearBlack*38-cover*70+activity*80+Math.max(0,5-dist(to,k))*55;
 // As defenders, keep the king mobile, open escape routes, remove threats,
 // escort the king or make tangible progress toward the exit.
 const kingMoved=g.b[from]===3;
 return exits*16000+targets.length*150-pressure*900-exitDistance*180+capture*450+nearWhite*35+cover*100-nearBlack*35+(kingMoved?120:activity*55)+Math.max(0,4-dist(to,k))*45;
}
function proceduralResistanceMoves(e,g,step=m=>e.record(g,m)){
 return e.moves(g.b,g.turn).map((m,index)=>{const z=step(m);return {m,z,score:proceduralResistance(e,g,m,z),index}}).sort((a,b)=>b.score-a.score||a.index-b.index);
}
function proceduralSearch(e,side,options={}){
 const limit=options.work??80000,deadline=Date.now()+(options.ms??1800);let work=0;
 const cache=new Map();
 function check(){if(++work>limit||((work&127)===0&&Date.now()>deadline))throw Error('Procedural budget')}
 function record(g,m){check();return e.record(g,m)}
 const dist=(a,b)=>Math.abs(a%e.n-b%e.n)+Math.abs(Math.floor(a/e.n)-Math.floor(b/e.n));
 function order(g,m){
  const k=g.b.indexOf(3),to=m.at(-1),piece=g.b[m[0]];
  if(g.turn===2)return piece===3?(e.goal(to)?100000:100+e.dest(g.b,k).length):0;
  return k>=0?(dist(to,k)===1?90:dist(m[0],k)-dist(to,k)):0;
 }
 function moves(g){return e.moves(g.b,g.turn).map(m=>({m,o:order(g,m)})).sort((a,b)=>b.o-a.o).map(x=>x.m)}
 // Full history is included because repetitions affect the real rules.
 function exists(g,left){
  if(g.win)return g.win===side;if(left<1)return false;
  const key=left+'|'+g.keys.at(-1)+'|'+g.keys.slice().sort().join('|');
  if(cache.has(key))return cache.get(key);
  let answer=false;const legal=moves(g),children=[];
  // Test immediate wins before expanding any longer branch.
  for(const m of legal){const q=record(g,m);if(q.win===side){answer=true;break}if(!q.win&&left>1)children.push(q)}
  if(!answer&&left>1)for(const q of children){if(forcedAfter(q,left)){answer=true;break}}
  if(cache.size<12000)cache.set(key,answer);return answer;
 }
 function winning(g,m,left){
  const q=record(g,m);
  if(q.win)return q.win===side;if(left<=1)return false;
  return forcedAfter(q,left);
 }
 function forcedAfter(q,left){
  const replies=moves(q);if(!replies.length)return false;
  for(const reply of replies){const z=record(q,reply);if(z.win!==side&&(z.win||!exists(z,left-1)))return false}
  return true;
 }
 function solutions(g,left){return moves(g).filter(m=>winning(g,m,left))}
 // Opponent moves are ranked by mathematical resistance first. By visiting
 // strategically useful candidates first, equal proofs no longer pick a
 // meaningless first array element. A budget failure never proves anything.
 function bestReply(q,left,allowRefutation=false){
  const replies=proceduralResistanceMoves(e,q,m=>record(q,m));let best=null;
  for(const {m:r,z,score} of replies){
   if(z.win===side)continue;
   if(z.win&&z.win!==side){if(allowRefutation)return {reply:r,z,solutions:[],short:false,score,refuted:true};throw Error('Unproved branch')}
   const short=left>1&&exists(z,left-1);
   if(best&&!best.short&&short)continue;
   const next=solutions(z,left);
   if(!next.length){if(allowRefutation)return {reply:r,z,solutions:[],short:false,score,refuted:true};throw Error('Unproved branch')}
   if(!best||best.short&&!short||best.short===short&&(next.length<best.solutions.length||next.length===best.solutions.length&&score>best.score))best={reply:r,z,solutions:next,short,score};
   // Full horizon + one continuation is optimal. Later candidates have
   // lower tactical scores, so they cannot improve this choice.
   if(!short&&next.length===1)break;
  }
  if(best)return best;
  const r=replies[0];if(!r||r.z.win!==side)throw Error('Missing reply');
  return {reply:r.m,z:r.z,solutions:[],short:true,score:r.score};
 }
 function tree(g,left,sols){
  const result={};
  for(const m of sols){
   const q=record(g,m);if(q.win===side){result[m.join()]={done:true};continue}
   const best=bestReply(q,left-1);
   result[m.join()]={reply:best.reply,solutions:best.solutions,tree:best.solutions.length?tree(best.z,left-1,best.solutions):{}};
  }return result
 }
 return {solutions,exists,tree,bestReply,record,work:()=>work};

}
function proceduralReplyPlan(e,g,side,left,options={}){
 const ranked=proceduralResistanceMoves(e,g);if(!ranked.length)return null;
 const immediate=ranked.find(r=>r.z.win===g.turn);
 if(immediate)return {m:immediate.m,solutions:[],tree:null,exact:true};
 const solver=proceduralSearch(e,side,options);
 try{
  const best=solver.bestReply(g,left,true);
  // Recompute continuations for the actual reply, never reuse another
  // branch's solutions. A later live reply can extend the proof tree.
  let tree=null;
  if(best.solutions.length)try{tree=solver.tree(best.z,left,best.solutions)}catch(err){if(err.message!=='Procedural budget')throw err}
  return {m:best.reply,solutions:best.solutions,tree,exact:true};
 }catch(err){
  if(err.message!=='Procedural budget')throw err;
  if(options.baseline)return {m:options.baseline.reply,solutions:options.baseline.solutions,tree:options.baseline.tree,exact:false};
  // With no certified branch, normal AI remains the primary fallback;
  // the tactical ordering is the safe fallback if AI cannot return.
  const move=e.choose(g,2,{workLimit:60000})?.m;
  return {m:ranked.some(r=>r.m.join()===move?.join())?move:ranked[0].m,solutions:[],tree:null,exact:false};
 }
}
function proceduralCandidate(Engine,mode,opening,depth,options={}){
 const e=Engine(mode,2);let g=e.start();for(const m of opening){g=e.record(g,m);if(g.win)return null}
 if(g.log.length<8||g.win||e.moves(g.b,g.turn).length<5)return null;
 const solver=proceduralSearch(e,g.turn,options);
 try{
  // Reject any shorter win, including an obvious one-turn exit.
  if(solver.exists(g,depth-1))return null;
  const sols=solver.solutions(g,depth);
  if(sols.length!==1)return null;
  const m=sols[0],q=solver.record(g,m),replies=e.moves(q.b,q.turn);
  if(q.win||replies.length<2)return null;
  // A direct king move followed by a trivial exit is a weak motif.
  // Require a non-king setup at depth two or a genuine double threat.
  if(depth===2&&g.turn===2&&g.b[m[0]]===3){
   const k=q.b.indexOf(3),exits=e.dest(q.b,k).filter(e.goal);
   if(exits.length<2||options.strictSetup)return null;
  }
  const tree=solver.tree(g,depth,sols);
  const p={mode,kind:'force',turn:g.turn,depth,opening:g.log.map(l=>l.m),board:g.b.join(''),solutions:sols,tree,theme:'combination',generated:1};
  p.key=proceduralKey(p);p.id='procedural-'+proceduralHash(p.key);
  p.difficulty=650+depth*180+Math.round(Math.log2(Math.max(2,replies.length))*35)+(g.turn===1?70:0);
  p.quality={setup:g.b[m[0]]===3?'king':'piece',replies:replies.length,legal:e.moves(g.b,g.turn).length,proofWork:solver.work()};
  return p;
 }catch(err){if(err.message==='Procedural budget')return null;throw err}
}
// Sample legal prefixes, then branch with real legal moves. Anchors are
// starting points for search, not transformed copies of a finished puzzle.
function proceduralGenerate(Engine,anchors,request={}){
 const rng=proceduralSeed(request.seed??1),depth=request.depth??2,seen=new Set(request.seen||[]);
 const candidates=anchors.filter(p=>(!request.mode||p.mode===request.mode)&&p.depth>=2&&p.opening.length>=10);
 if(!candidates.length)return {puzzle:null,attempts:0,work:0};
 let attempts=0;const start=Date.now(),duration=request.ms??2200;
 while(attempts<(request.attempts??8)&&Date.now()-start<duration){
  attempts++;
  const a=candidates[Math.floor(rng()*candidates.length)],e=Engine(a.mode,2);
  const fresh=attempts%5===0,rewind=2+Math.floor(rng()*Math.min(8,a.opening.length-8)),prefix=fresh?[]:a.opening.slice(0,-rewind);let g=e.start();for(const m of prefix)g=e.record(g,m);
  const steps=fresh?18+Math.floor(rng()*32):attempts%3===1?0:1+Math.floor(rng()*4);
  for(let j=0;j<steps&&!g.win&&Date.now()-start<duration;j++){
   const children=e.moves(g.b,g.turn).map(m=>({m,q:e.record(g,m)})).filter(x=>!x.q.win);if(!children.length)break;
   const max=Math.max(...children.map(x=>x.q.cap.length)),pool=max&&rng()<.55?children.filter(x=>x.q.cap.length===max):children;
   g=pool[Math.floor(rng()*pool.length)].q;
  }
  if(g.win||request.side&&g.turn!==request.side)continue;
  const key=proceduralKey({mode:a.mode,board:g.b.join(''),turn:g.turn});
  if(seen.has(key))continue;seen.add(key);
  const p=proceduralCandidate(Engine,a.mode,g.log.map(l=>l.m),depth,{work:request.work??60000,ms:Math.max(1,duration-(Date.now()-start)),strictSetup:request.strictSetup??false});
  if(p){p.motif=proceduralMotif(p);if(!(request.motifs||[]).includes(p.motif))return {puzzle:p,attempts,ms:Date.now()-start}}
 }
 return {puzzle:null,attempts,ms:Date.now()-start};
}

function proceduralMotif(p){
 const n=Math.sqrt(p.board.length),m=p.solutions[0],k=p.board.indexOf('3');
 const first=p.board[m[0]],to=m.at(-1),dist=(a,b)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n));
 const local=[];for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const x=k%n+dx,y=Math.floor(k/n)+dy;local.push(x<0||y<0||x>=n||y>=n?'x':p.board[y*n+x]);
 }
 // Canonical local pattern of the king, not just the whole-board hash.
 const forms=[];for(let t=0;t<8;t++){let str='';for(let y=0;y<5;y++)for(let x=0;x<5;x++){let u=x,v=y;if(t&1)u=4-u;if(t&2)v=4-v;if(t&4)[u,v]=[v,u];str+=local[v*5+u]}forms.push(str)}
 return p.mode+':'+p.turn+':'+p.depth+':'+first+':'+dist(k,to)+':'+forms.sort()[0];
}

// Availability is a separate concern from proving new positions. Prefer
// unseen exact-depth tasks, then the nearest unseen multi-turn task. If all
// verified tasks have been seen, review the least recently played one.
function endlessPick(pool,seen,depth,last=null){
 const byKey=new Map();for(const p of pool)if(p&&p.depth>=2&&!byKey.has(p.key))byKey.set(p.key,p);
 const all=[...byKey.values()],recent=new Map(seen.map((key,i)=>[key,i]));
 const distance=p=>Math.abs(p.depth-depth);
 const compare=(a,b)=>distance(a)-distance(b)||b.depth-a.depth;
 const fresh=all.filter(p=>!recent.has(p.key)).sort(compare);
 if(fresh.length)return {puzzle:fresh[0],review:false,adjusted:fresh[0].depth!==depth};
 const old=all.filter(p=>p.key!==last);const candidates=old.length?old:all;
 candidates.sort((a,b)=>(recent.get(a.key)??-1)-(recent.get(b.key)??-1)||compare(a,b));
 return candidates.length?{puzzle:candidates[0],review:true,adjusted:candidates[0].depth!==depth}:null;
}
function endlessSearchDepth(preferred,round){
 const depths=preferred===5?[5,3,4,2]:preferred===4?[4,3,4,2]:preferred===3?[3,3,2,3]:[2,2,3,2];
 return depths[round%depths.length];
}
