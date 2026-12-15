// Pure rating and calendar helpers. Integration must preserve existing daily IDs and Elo ledger snapshots.
function estimatePuzzleRating(p,e,g){
 const anchors={2:850,3:1050,4:1250,5:1450};
 if(!anchors[p.depth]||!p.solutions?.length)throw Error('Unsupported puzzle');
 const samples=[];
 function walk(state,solutions,tree,left,level){
  if(!solutions?.length||state.win||samples.length>=32)return;
  const legal=e.moves(state.b,state.turn).length;
  const m=solutions[0],after=e.record(state,m);
  const replies=after.win?1:e.moves(after.b,after.turn).length;
  const choices=solutions.length;
  const pressure=65*Math.log2(Math.max(1,legal)/20)+35*Math.log2(Math.max(1,replies)/12)-65*Math.log2(choices);
  samples.push({level,pressure});
  if(left<=1||!tree)return;
  for(const move of solutions){
   const branch=tree[move.join()];
   if(!branch?.reply||!branch.solutions?.length)continue;
   const next=e.record(e.record(state,move),branch.reply);
   walk(next,branch.solutions,branch.tree,left-1,level+1);
  }
 }
 walk(g,p.solutions,p.tree,p.depth,0);
 const root=samples[0]?.pressure??0,rest=samples.slice(1);
 const later=rest.length?rest.reduce((s,x)=>s+x.pressure,0)/rest.length:root;
 const pieces=g.b.filter(Boolean).length;
 const raw=anchors[p.depth]+.65*root+.35*later+3*(pieces-12)+18*(e.n-9)+(p.turn===1?40:0)+(g.b[p.solutions[0][0]]!==3?20:-20)+(p.goal?.kind==='hold'?35:p.goal?.kind==='material'?25:0);
 return Math.max(400,Math.min(2400,Math.round(raw/25)*25));
}

function calibratedPuzzleRating(base,attempts){
 if(!Number.isInteger(base)||base<400||base>2400)throw Error('Invalid base rating');
 const unique=new Map();
 for(const a of attempts){
  if(!a.playerId||a.assisted||a.repeat||!Number.isFinite(a.playerRating)||a.playerRating<100||a.playerRating>4000||!['solved','failed'].includes(a.outcome)||unique.has(a.playerId))continue;
  unique.set(a.playerId,a);
 }
 if(unique.size<10)return base;
 let rating=base;
 // A modest prior shrinks noisy corrections toward the engine estimate.
 for(let i=0;i<12;i++){
  let gradient=12*(base-rating)/400, curvature=12/400;
  for(const a of unique.values()){
   const expected=1/(1+10**((rating-a.playerRating)/400));
   gradient+=expected-(a.outcome==='solved'?1:0);
   curvature+=Math.log(10)/400*expected*(1-expected);
  }
  rating=Math.max(base-300,Math.min(base+300,rating+gradient/curvature));
 }
 return Math.max(400,Math.min(2400,Math.round(rating/25)*25));
}

function planDailyWeek(candidates,locked=[],seed=0){
 // locked: existing published slots with {day,id,rating}; rating is the frozen publication rating.
 const slots=Array(7).fill(null),used=new Set(),pool=new Map();
 for(const p of candidates)if(p.id&&Number.isFinite(p.rating)&&p.rating>=400&&p.rating<=2400&&!pool.has(p.id))pool.set(p.id,p);
 for(const p of locked){
  if(!Number.isInteger(p.day)||p.day<0||p.day>6||slots[p.day]||used.has(p.id)||!Number.isFinite(p.rating))throw Error('Invalid published calendar');
  slots[p.day]={...p};used.add(p.id);
 }
 const targets=[750,900,1050,1200,1350,1500,1700];
 // deterministic tie break, independent of depth and input order
 function tie(id,day){let h=(seed^day)>>>0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
 // Pick contiguous segments of missing days between already-published slots.
 // Reserve enough higher-rated distinct candidates to complete the segment.
 for(let start=0;start<7;){
  if(slots[start]){start++;continue}
  let end=start;while(end<7&&!slots[end])end++;
  let lower=start?slots[start-1].rating:400,upper=end<7?slots[end].rating:2400;
  const available=[...pool.values()].filter(p=>!used.has(p.id)&&p.rating>=lower&&p.rating<=upper).sort((a,b)=>a.rating-b.rating||a.id.localeCompare(b.id));
  if(available.length<end-start)throw Error('Insufficient candidates to preserve published calendar');
  for(let day=start;day<end;day++){
   const remaining=end-day-1;
   const eligible=available.slice(0,available.length-remaining);
   eligible.sort((a,b)=>Math.abs(a.rating-targets[day])-Math.abs(b.rating-targets[day])||tie(a.id,day)-tie(b.id,day)||a.id.localeCompare(b.id));
   const p=eligible[0];slots[day]={...p,day};used.add(p.id);
   const index=available.findIndex(x=>x.id===p.id);available.splice(0,index+1);
  }
  start=end;
 }
 if(slots.some((p,i)=>i&&p.rating<slots[i-1].rating))throw Error('Published slots are not monotonic');
 return slots;
}
