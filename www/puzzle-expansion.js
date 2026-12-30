// Exact adversarial goals. Old IDs and Elo remain unchanged.
function puzzleEngine(Engine,p){return Engine(p.config||p.mode,2)}
function puzzleCategory(p){return p.turn===1?'black':p.board[p.solutions[0][0]]==='3'?'king':'guard'}
function expandedMaterial(e,b,side){return b.reduce((n,v)=>n+(v!==3&&e.S[v]===3-side?1:0),0)}
function expandedGoal(e,g,side,goal){
 if(g.win&&g.win!==side)return false;
 if(goal.kind==='material')return goal.start-expandedMaterial(e,g.b,side)>=goal.target;
 if(goal.kind==='hold')return g.win===side||(!g.win&&g.log.length>=goal.until&&g.turn===side);
 return g.win===side;
}
function expandedThreat(e,g,side){return e.moves(g.b,side).some(m=>e.apply(g.b,m).win===side)}
function expansionSearch(e,side,goal,options={}){
 const deadline=Date.now()+(options.ms??1500),limit=options.work??160000;let work=0;
 const cache=new Map(),met=g=>expandedGoal(e,g,side,goal);
 function step(g,m){if(++work>limit||((work&63)===0&&Date.now()>deadline))throw Error('Expansion budget');return e.record(g,m)}
 const moves=g=>e.moves(g.b,g.turn).sort((a,b)=>{
  const k=g.b.indexOf(3),d=m=>Math.abs(m.at(-1)%e.n-k%e.n)+Math.abs(Math.floor(m.at(-1)/e.n)-Math.floor(k/e.n));
  return g.turn===2?(g.b[b[0]]===3?1:0)-(g.b[a[0]]===3?1:0):d(a)-d(b)
 });
 // Most bad moves have an immediate tactical refutation. Check those
 // before entering the expensive universal reply search.
 const directLoss=q=>goal.kind==='hold'&&moves(q).some(m=>{const z=e.apply(q.b,m);return z.win===q.turn});

 function exists(g,left){
  if(met(g))return true;if(g.win||left<1)return false;
  const k=left+'|'+g.log.length+'|'+g.keys.slice().sort().join('|')+'|'+g.keys.at(-1);if(cache.has(k))return cache.get(k);
  let ok=false;const children=[];
  if(goal.kind==='material'&&left===1){const need=goal.target-(goal.start-expandedMaterial(e,g.b,side));for(const m of moves(g)){if(e.apply(g.b,m).cap.length<need)continue;if(met(step(g,m))){ok=true;break}}if(cache.size<30000)cache.set(k,ok);return ok}
  for(const m of moves(g)){const q=step(g,m);if(met(q)){ok=true;break}if(!q.win&&(left>1||goal.kind==='hold'))children.push(q)}
  if(!ok)for(const q of children){if(after(q,left)){ok=true;break}}
  if(cache.size<30000)cache.set(k,ok);return ok;
 }
 function after(q,left){
  if(met(q))return true;if(q.win||left<1||left===1&&goal.kind!=='hold')return false;
  if(directLoss(q))return false;
  const replies=moves(q);if(!replies.length)return false;
  const next=[];for(const r of replies){const z=step(q,r);if(met(z))continue;if(z.win||left<=1)return false;next.push(z)}
  for(const z of next)if(!exists(z,left-1))return false;return true;
 }
 function solutions(g,left,max=Infinity){
  if(g.win||left<1)return [];const result=[];
  for(const m of moves(g)){const q=step(g,m);if(met(q)||after(q,left)){result.push(m);if(result.length>=max)break}}return result;
 }
 function bestReply(q,left,refute=false){
  const replies=proceduralResistanceMoves(e,q,m=>step(q,m));let best=null,terminal=null;
  for(const {m,z,score} of replies){
   if(met(z)){if(!terminal)terminal={reply:m,z,solutions:[],score};continue}
   if(z.win||left<1||!exists(z,left)){if(refute)return {reply:m,z,solutions:[],score,refuted:true};throw Error('Unproved expansion branch')}
   const next=solutions(z,left);
   if(!best||next.length<best.solutions.length)best={reply:m,z,solutions:next,score};
   if(!refute)break;
  }return best||terminal||null;
 }
 function tree(g,left,sols){
  const out={};for(const m of sols){const q=step(g,m);if(met(q)){out[m.join()]={done:true};continue}
   const b=bestReply(q,left-1);if(!b)throw Error('Missing expansion reply');
   out[m.join()]={reply:b.reply,solutions:b.solutions,tree:b.solutions.length?tree(b.z,left-1,b.solutions):{}};
  }return out;
 }
 return {met,step,exists,solutions,tree,bestReply,work:()=>work};
}
function expansionCandidate(Engine,layout,g,depth,kind,options={}){
 const e=puzzleEngine(Engine,layout),side=g.turn;
 if(g.win||g.log.length<8||![2,3,4,5].includes(depth))return null;
 const goal=kind==='material'?{kind,target:options.target??2,start:expandedMaterial(e,g.b,side)}:kind==='hold'?{kind,until:g.log.length+2*depth}:{kind:'force'};
 if(kind==='material'&&goal.start<goal.target)return null;
 if(kind==='hold'&&(!expandedThreat(e,g,3-side)||expandedThreat(e,g,side)))return null;
 const solver=expansionSearch(e,side,goal,options);
 try{
  if(kind!=='hold'&&solver.exists(g,depth-1))return null;
  const sols=solver.solutions(g,depth,9);
  if(!sols.length||sols.length>8||kind==='force'&&sols.length!==1||e.moves(g.b,side).length<sols.length+3||kind!=='force'&&sols.length>Math.max(2,Math.floor(e.moves(g.b,side).length*.3)))return null;
  if(side===2&&options.category==='guard'&&sols.some(m=>g.b[m[0]]===3))return null;
  const category=side===1?'black':g.b[sols[0][0]]===3?'king':'guard';
  if(options.category&&category!==options.category)return null;
  if(kind==='force'&&side===2&&depth===2&&category==='king'){
   const z=solver.step(g,sols[0]);if(!z.win&&e.dest(z.b,z.b.indexOf(3)).filter(e.goal).length<2)return null;
  }
  const p={mode:layout.mode,...(layout.config?{config:layout.config}:{}),kind:'force',goal,turn:side,depth,opening:g.log.map(l=>l.m),board:g.b.join(''),solutions:sols,tree:solver.tree(g,depth,sols),theme:kind==='hold'?'defense':kind==='material'?'capture':'combination',generated:1,expanded:1};
  p.key=proceduralKey(p);p.id='procedural-'+proceduralHash(p.key);p.motif=proceduralMotif(p);return p;
 }catch(err){if(err.message==='Expansion budget')return null;throw err}
}
function expansionReplyPlan(e,g,side,left,goal,options={}){
 const ranked=proceduralResistanceMoves(e,g);if(!ranked.length)return null;
 const solver=expansionSearch(e,side,goal,options);
 try{
  const b=solver.bestReply(g,left,true);if(!b)return null;
  let tree=null;if(b.solutions.length)try{tree=solver.tree(b.z,left,b.solutions)}catch(err){if(err.message!=='Expansion budget')throw err;if(options.baseline){const old=options.baseline;return {m:old.reply,solutions:old.solutions,tree:old.tree,exact:false}}}
  return {m:b.reply,solutions:b.solutions,tree,exact:true};
 }catch(err){
  if(err.message!=='Expansion budget')throw err;
  const b=options.baseline;if(b)return {m:b.reply,solutions:b.solutions,tree:b.tree,exact:false};
  const instant=ranked.find(r=>r.z.win===g.turn);return {m:(instant||ranked[0]).m,solutions:[],tree:null,exact:false};
 }
}
function expansionLayouts(families,sizes,make){return families.flatMap(mode=>sizes(mode).map(n=>({mode,n,config:make(mode,n).config})))}
function expansionGenerate(Engine,anchors,request={}){
 const rng=proceduralSeed(request.seed??1),depth=request.depth??2,category=request.category,seen=new Set(request.seen||[]),motifs=new Set(request.motifs||[]);
 const layouts=request.layouts||[],start=Date.now(),ms=request.ms??1500;let attempts=0;
 const matching=anchors.filter(p=>layouts.some(l=>l.mode===p.mode&&l.n===Math.sqrt(p.board.length))&&p.opening.length>=8);
 function examine(layout,g,kind){
  if(Date.now()-start>=ms||g.win||category==='black'&&g.turn!==1||category&&category!=='black'&&g.turn!==2)return null;
  const key=proceduralKey({mode:layout.mode,turn:g.turn,board:g.b.join('')});if(seen.has(key))return null;
  const p=expansionCandidate(Engine,layout,g,depth,kind,{category,target:request.target??(depth>=4?2:1),work:request.work??120000,ms:Math.min(request.candidateMs??180,Math.max(1,ms-(Date.now()-start)))});
  return p&&!motifs.has(p.motif)?p:null;
 }
 const kinds=request.kind?[request.kind]:['hold','material','force'];
 const tactical=matching.filter(p=>p.turn===(category==='black'?1:2)&&(p.kind==='defense'||p.goal&&puzzleCategory(p)===category));
 if(tactical.length){const a=tactical[Math.floor(rng()*tactical.length)],layout=layouts.find(l=>l.mode===a.mode&&l.n===Math.sqrt(a.board.length)),spec={mode:a.mode,...(Engine(a.mode,2).n!==layout.n?{config:layout.config}:{})},e=puzzleEngine(Engine,spec);let g=e.start();const rewind=1+2*Math.floor(rng()*3);try{for(const m of a.opening.slice(0,-rewind))g=e.record(g,m);const variants=e.moves(g.b,g.turn).map(m=>({m,roll:rng()})).sort((a,b)=>a.roll-b.roll);for(const {m} of variants){if(Date.now()-start>=ms*.6)break;const z=e.record(g,m);const p=examine(spec,z,request.kind||a.goal?.kind||'hold');if(p)return {puzzle:p,attempts:++attempts,ms:Date.now()-start}}}catch{}}
 while(attempts<(request.attempts??60)&&Date.now()-start<ms){
  const kind=kinds[attempts%kinds.length],a=matching.length&&rng()<.6?matching[Math.floor(rng()*matching.length)]:null;attempts++;
  const layout=a?layouts.find(l=>l.mode===a.mode&&l.n===Math.sqrt(a.board.length)):layouts[Math.floor(rng()*layouts.length)];if(!layout)break;
  const spec={mode:layout.mode,...(Engine(layout.mode,2).n!==layout.n?{config:layout.config}:{})},e=puzzleEngine(Engine,spec);let g=e.start();
  if(a){const rewind=Math.floor(rng()*Math.min(12,a.opening.length-7));try{for(const m of a.opening.slice(0,a.opening.length-rewind))g=e.record(g,m)}catch{continue}
   const p=examine(spec,g,kind);if(p)return {puzzle:p,attempts,ms:Date.now()-start};}
  const steps=a?3+Math.floor(rng()*8):35+Math.floor(rng()*55);
  for(let i=0;i<steps&&!g.win&&Date.now()-start<ms;i++){
   const children=e.moves(g.b,g.turn).map(m=>({m,q:e.record(g,m)})).filter(x=>!x.q.win);if(!children.length)break;
   const max=Math.max(...children.map(x=>x.q.cap.length)),pool=max&&rng()<.82?children.filter(x=>x.q.cap.length===max):children;g=pool[Math.floor(rng()*pool.length)].q;
   if(g.log.length>=8&&(kind==='hold'||i%3===0)){const p=examine(spec,g,kind);if(p)return {puzzle:p,attempts,ms:Date.now()-start}}
  }
 }return {puzzle:null,attempts,ms:Date.now()-start};
}

// "Win in N" studies: [family, board, tree, rating]. A tree lists every winning
// move as [move] or [move, best defence, next tree]. The goal is always to win.
const studyConfigs=new Map();
function studyTree(nodes){
 const tree={};
 for(const [m,reply,next] of nodes)tree[m.join()]=next?{reply,solutions:next.map(x=>x[0]),tree:studyTree(next)}:{done:true};
 return tree;
}
function studyDepth(nodes){return nodes[0][2]?1+studyDepth(nodes[0][2]):1}
function studyPuzzle([mode,board,nodes,rating]){
 const n=Math.sqrt(board.length),turn='14'.includes(board[nodes[0][0][0]])?1:2,id=mode+n;
 if(!studyConfigs.has(id))studyConfigs.set(id,familyEngine(mode,n).config);
 const p={mode,config:{...studyConfigs.get(id),firstTurn:turn,initialBoard:board},kind:'force',goal:{kind:'force'},turn,depth:studyDepth(nodes),opening:[],board,solutions:nodes.map(x=>x[0]),tree:studyTree(nodes),theme:'combination',generated:1,expanded:1,studyRating:rating};
 p.key=proceduralKey(p);p.id='procedural-'+proceduralHash(p.key);p.motif=proceduralMotif(p);return p;
}
