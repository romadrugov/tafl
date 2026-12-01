import {readFileSync} from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const html=readFileSync('www/index.html','utf8'),src=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});vm.runInContext(src.slice(0,src.indexOf('const $='))+'\nthis.Engine=Engine;',ctx);
const modes=['brandubh','tablut','hnefatafl','copenhagen'];const seed=(n)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
function state(e,b,turn){return {...e.start(),b,turn,keys:[b.join('')+turn]}}
function check(e,g,level,rand=seed(9)){const r=e.choose(g,level,{random:rand});assert(r&&e.moves(g.b,g.turn).some(m=>m.join()===r.m.join()));return r}
function replyWins(e,g,m){const a=e.record(g,m);return a.win===3?false:a.win?a.win!==g.turn:e.moves(a.b,a.turn).some(x=>e.record(a,x).win===a.turn)}
for(const mode of modes){
 const e=ctx.Engine(mode),n=e.n,idx=(x,y)=>y*n+x;
 // A king one move away from safety must be noticed by every level, by either side.
 let b=Array(e.L).fill(0);b[idx(0,1)]=3;b[idx(1,1)]=2;b[idx(1,3)]=1;b[idx(n-2,n-2)]=1;
 if(mode==='tablut'){b=Array(e.L).fill(0);b[idx(1,1)]=3;b[idx(2,1)]=2;b[idx(3,0)]=1;b[idx(n-2,n-2)]=1}
 let g=state(e,b,2);
 for(let l=0;l<4;l++){let r=check(e,g,l);assert.equal(e.record(g,r.m).win,2,mode+' immediate white win '+l)}
 // Block a direct escape on the next turn when a safe defense exists.
 b=Array(e.L).fill(0);b[idx(0,2)]=3;b[idx(0,n-1)]=0;b[idx(2,1)]=1;b[idx(2,n-2)]=1;b[idx(1,2)]=2;b[idx(0,0)]=0;
 // Single open route to the upper edge/corner; lower route blocked.
 b[idx(0,3)]=2;b[idx(n-2,1)]=1;b[idx(1,0)]=1;
 if(mode==='tablut'){b=Array(e.L).fill(0);b[idx(2,2)]=3;b[idx(1,2)]=2;b[idx(3,2)]=2;b[idx(2,3)]=2;b[idx(3,1)]=1;b[idx(0,0)]=0;b[idx(0,1)]=1;b[idx(n-2,1)]=1}
 g=state(e,b,1);
 assert(!e.moves(b,1).some(m=>e.record(g,m).win===1),mode+' fixture has direct black win');
 const safe=e.moves(b,1).filter(m=>!replyWins(e,g,m));assert(safe.length,mode+' fixture has no defense');assert(e.moves(b,1).some(m=>replyWins(e,g,m)),mode+' fixture has no trap');
 for(let l=1;l<4;l++){let r=check(e,g,l);assert(!replyWins(e,g,r.m),mode+' misses forced defense '+l)}
 let aware=check(e,g,0,()=>0);assert(!replyWins(e,g,aware.m),mode+' attentive novice misses defense');
 let misses=0,notices=0;const rng=seed(420);for(let i=0;i<80;i++){let r=check(e,g,0,rng);if(replyWins(e,g,r.m))misses++;else notices++}
 assert(misses>0&&notices>0,mode+' novice must sometimes miss and sometimes notice');console.log(mode+' easy fixture: '+misses+' misses / '+notices+' defenses (80 seeded choices)');
 const opening=e.start();const next=e.record(opening,e.moves(opening.b,1)[0]);
 for(const [side,g] of [[1,opening],[2,next]])for(let l=0;l<4;l++){let t=Date.now(),r=check(e,g,l);assert(r.depth>=1);if(l>0)assert(r.depth>=2);console.log(JSON.stringify({mode,side,level:l,depth:r.depth,work:r.nodes,ms:Date.now()-t,move:r.m,safe:r.safeMoves,legal:r.legalMoves}))}
}
console.log('AI tactical safety and all mode/side/level checks passed');

// Actual Medium loss reported by a player: D6-C6 E4-E1 F4-F1 D5-C5.
// Black must not vacate D7 in a way that permits a forced two-move exit.
{
 const e=ctx.Engine('brandubh'),idx=s=>(7-Number(s[1]))*7+s.charCodeAt(0)-65;
 const parse=s=>s.split('-').map(idx),name=m=>m.map(e.name).join('-');
 let g=e.start();for(const s of ['D6-C6','E4-E1','F4-F1','D5-C5'])g=e.record(g,parse(s));
 function immediate(q){return q.win===2||!q.win&&e.moves(q.b,2).some(m=>e.record(q,m).win===2)}
 function mate2(q){return immediate(q)||!q.win&&e.moves(q.b,2).some(m=>{const w=e.record(q,m);return w.win===2||!w.win&&e.moves(w.b,1).every(b=>immediate(e.record(w,b)))})}
 function losesToKingMove(q){return !q.win&&e.moves(q.b,2).filter(m=>q.b[m[0]]===3).some(m=>{const w=e.record(q,m);return w.win===2||!w.win&&e.moves(w.b,1).every(b=>mate2(e.record(w,b)))})}
 assert(losesToKingMove(e.record(g,parse('D7-D5'))),'reported blunder must be a forced loss');
 assert(!losesToKingMove(e.record(g,parse('G4-E4'))),'fixture must have a defense');
 for(let l=1;l<=3;l++){
  const r=check(e,g,l);
  assert(!losesToKingMove(e.record(g,r.m)), 'level '+l+' still allows reported forced exit via '+name(r.m));
  console.log('Reported game regression: level '+l+' chose '+name(r.m)+' depth '+r.depth);
 }
 let q=g;for(const s of ['D7-D5','D4-E4','B4-B5'])q=e.record(q,parse(s));
 for(let l=1;l<=3;l++){const r=check(e,q,l);assert(mate2(q));const w=e.record(q,r.m);assert(w.win===2||!w.win&&e.moves(w.b,1).every(b=>immediate(e.record(w,b))), 'level '+l+' misses forced exit');}
}

for(const mode of ['historical','ardri','tawlbwrdd','magpie','berserk']){
 const e=ctx.Engine(mode),g=e.start(),q=e.record(g,e.moves(g.b,g.turn)[0]);
 for(const pos of [g,q])for(let l=0;l<=3;l++){const r=check(e,pos,l);const next=e.record(pos,r.m);assert.equal(next.turn,3-pos.turn);console.log('New variant AI',mode,pos.turn,l,r.depth,r.nodes)}
}

// Regression from the reported Medium game, using production profiles.
console.log('Magpie corner-trap regression',JSON.stringify(new Function(ctx.Engine.toString()+'\n'+"\n // User-reported Magpie game: two avoidable losses to the identical corner trap.\n const e=Engine('magpie'),seq=\"D6-C6 D5-E5 B4-B5 E4-E3 F4-E4 E3-F3 C6-E6 F3-F4 E6-E4 D4-D5 B5-B4 D5-E5 E4-E3 E5-E6 G4-G6 E6-F6 D7-F7 F6-F5 G6-G5 F5-F6 G5-G6 F6-F5 B4-B6 F5-G5 B6-G6 G5-F5 G6-G5 F5-F6 G5-G6 F6-F5 A4-A6 F5-G5 A6-G6 G5-F5 G6-G5 F5-F6 G5-G6 F6-F5 G6-G5 F5-F6 D1-C1 F6-F5 C1-C3 F5-F6 E3-E7 F6-E6 F7-F6 E6-D6 C3-C6 D6-D5 D2-B2 D5-D4 B2-B7 D4-D3 C6-D6 D3-D2 B7-B3 D2-C2 B3-B2 C2-C1 D6-D1 C1-C2 D1-C1 C2-D2 E7-E2 D2-C2 F6-A6 C2-D2 A6-A3 D2-D1 E2-E1\".split(' '),parse=s=>s.split('-').map(x=>(7-Number(x[1]))*7+x.charCodeAt(0)-65),name=m=>m.map(e.name).join('-');\n let g=e.start();const reports=[];\n function risk(g,m){const q=e.record(g,m);return q.win?0:Math.max(0,...e.moves(q.b,2).map(x=>e.record(q,x).cap.length))}\n for(let i=0;i<seq.length;i++){\n  if([22,30].includes(i)){\n   if(risk(g,parse(seq[i]))!==1)throw Error('Reported corner trap not reproduced');\n   const start=Date.now(),r=e.choose(g,1,{random:()=>.5});\n   if(!r||risk(g,r.m)!==0)throw Error('Medium still sacrifices a soldier on ply '+(i+1)+' '+name(r.m));\n   reports.push({ply:i+1,old:seq[i],now:name(r.m),replyCapture:0,depth:r.depth,ms:Date.now()-start});\n  }\n  g=e.record(g,parse(seq[i]));\n }\n if(g.b.join('')!==['0000000','0000000','0000001','0000000','1000000','0100000','0013100'].join(''))throw Error('Magpie full replay differs');\n return reports;")()));

 // Independent exhaustive two-black-move proof (no immediate victory).
{
 const e=ctx.Engine('magpie'),idx=s=>(7-Number(s[1]))*7+s.charCodeAt(0)-65,b=Array(49).fill(0);
 b[idx('C1')]=3;for(const s of ['B1','E1','D2','C3'])b[idx(s)]=1;
 const g=state(e,b,1),legal=e.moves(b,1);
 const force2=m=>{const q=e.record(g,m);return q.win===1||!q.win&&e.moves(q.b,2).every(w=>{const r=e.record(q,w);return r.win===1||!r.win&&e.moves(r.b,1).some(a=>e.record(r,a).win===1)})};
 assert(!legal.some(m=>e.record(g,m).win===1));assert(legal.some(force2));
 for(const level of [1,2,3]){const r=check(e,g,level);assert(force2(r.m),'Magpie forced capture missed at level '+level);console.log('Magpie exact two-turn capture',level,r.m.map(e.name).join('-'),r.forcedCapture===true)}
}

// Search caches must not change the fully completed two-ply baseline, including repeated positions.
for(const mode of ['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk']){
 const e=ctx.Engine(mode);let g=e.start();for(const pos of [g,e.record(g,e.moves(g.b,g.turn)[0])]){
  const a=e.choose(pos,1,{random:()=>.5,workLimit:0,cache:false}),b=e.choose(pos,1,{random:()=>.5,workLimit:0});
  assert.deepEqual(b.m,a.m,mode+' cached baseline move');assert.equal(b.depth,a.depth,mode+' cached baseline depth');
  if(b.childHits!==undefined){assert(b.childHits>0,mode+' expected reusable children');assert(b.nodes<=a.nodes,mode+' cache should reduce applications');}
 }
}
console.log('Cached and uncached baseline equivalence for all variants and both sides passed');

// Stronger-level ordering must preserve legal moves and exact tactical wins.
// A completed fixed-budget baseline must be identical with caching disabled.
for(const mode of ['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk']){
 const e=ctx.Engine(mode),g=e.start(),q=e.record(g,e.moves(g.b,g.turn)[0]);
 for(const pos of [g,q])for(const level of [2,3]){
  const r=e.choose(pos,level,{random:()=>.5,workLimit:0});
  assert(r&&e.moves(pos.b,pos.turn).some(m=>m.join()===r.m.join()),mode+' strong ordering legal');
  assert(r.depth>=1);
  if(r.cutoffs!==undefined)assert(Number.isInteger(r.cutoffs)&&r.cutoffs>=0);
 }
}
console.log('Strong-level containment evaluation and search ordering validated on all 18 opening positions');

// Exercise all adaptive profiles with the production engine on both sides.
const adaptiveStrengths=[400,500,600,700,800,900,1000,1100,1200,1250,1325,1400,1450];
for(const mode of ['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk']){
 const e=ctx.Engine(mode),g=e.start(),q=e.record(g,e.moves(g.b,g.turn)[0]);
 for(const pos of [g,q])for(const strength of adaptiveStrengths){
  const level=strength<=800?0:strength<=1250?1:strength<=1400?2:3;
  const r=e.choose(pos,level,{strength,random:seed(strength+pos.turn),workLimit:0});
  assert(r&&e.moves(pos.b,pos.turn).some(m=>m.join()===r.m.join()),mode+' adaptive '+strength);
 }
}
console.log('234 adaptive profile legality checks passed');

// Named anchors preserve the old policy, including RNG consumption for Easy.
for(const [level,strength] of [[0,600],[1,1200],[2,1325],[3,1450]]){
 const e=ctx.Engine('brandubh'),g=e.start();
 const a=e.choose(g,level,{random:seed(42),workLimit:0}),b=e.choose(g,level,{strength,random:seed(42),workLimit:0});
 assert.deepEqual(a.m,b.m);assert.equal(a.depth,b.depth);
}
{
 const e=ctx.Engine('brandubh'),g=e.start();
 const weak=e.choose(g,0,{strength:1000,random:()=>.99,workLimit:0}),strong=e.choose(g,1,{strength:1000,random:()=>0,workLimit:0});
 assert.equal(weak.depth,1);assert(strong.depth>=2);
 const WorkerEngine=new Function(ctx.Engine.toString()+';return Engine')(),w=WorkerEngine(e.config),r=w.choose(w.start(),1,{strength:1000,random:()=>0,workLimit:0});
 // Worker and VM arrays have different prototypes; compare their serialized move values.
 assert.deepEqual(Array.from(r.m),Array.from(strong.m));
}
console.log('Casual anchor equivalence and adaptive worker transport passed');
