import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=readFileSync('www/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});vm.runInContext(src.slice(0,src.indexOf('const $='))+'\nthis.Engine=Engine;',ctx);
const modes=['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk'];
const mode=process.env.TAFL_MODE||'brandubh',pair=(process.env.TAFL_PAIR||'0:1').split(':').map(Number);
const openings=Number(process.env.TAFL_OPENINGS||2),limit=Number(process.env.TAFL_PLIES||120);
assert(modes.includes(mode)&&pair.length===2&&pair.every(x=>Number.isInteger(x)&&x>=0&&x<=3)&&pair[0]<pair[1]);
assert(Number.isInteger(openings)&&openings>=1&&Number.isInteger(limit)&&limit>=1);
function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function runCalibration(Engine,mode,pair,openings,limit,onGame){
 const games=[];
 for(let opening=0;opening<openings;opening++){
  const e=Engine(mode),openingRandom=seeded(20261201+opening*1009);let initial=e.start();
  // Both assignments start at exactly the same reachable board and history.
  // Opening 0 is the canonical initial setup. Subsequent starts diversify by
  // sampling two legal, nonterminal opening turns (one for each side).
  if(opening>0)for(let j=0;j<2;j++){
   const legal=e.moves(initial.b,initial.turn).filter(m=>!e.record(initial,m).win);
   if(!legal.length)break;initial=e.record(initial,legal[Math.floor(openingRandom()*legal.length)]);
  }
  for(const swapped of [false,true]){
   let g=initial;const levels=swapped?[null,pair[1],pair[0]]:[null,pair[0],pair[1]];
   const rng=[null,seeded(703+opening*41+levels[1]*13),seeded(1103+opening*41+levels[2]*13)];
   const telemetry=[null,{calls:0,ms:0,nodes:0,depth:0,maxMs:0,depthCounts:{}},{calls:0,ms:0,nodes:0,depth:0,maxMs:0,depthCounts:{}}];
   for(let ply=0;ply<limit&&!g.win;ply++){
    const side=g.turn,level=levels[side],start=Date.now();
    const r=e.choose(g,level,{random:rng[side]});const ms=Date.now()-start;
    if(!r||!e.moves(g.b,side).some(m=>m.join()===r.m.join()))throw Error('Illegal AI move '+mode+' '+level+' '+ply);
    const t=telemetry[side];t.calls++;t.ms+=ms;t.nodes+=r.nodes;t.depth+=r.depth;t.maxMs=Math.max(t.maxMs,ms);t.depthCounts[r.depth]=(t.depthCounts[r.depth]||0)+1;
    g=e.record(g,r.m);
   }
   const game={mode,pair,opening,openingMoves:initial.log.map(x=>x.m),black:levels[1],white:levels[2],winnerSide:g.win,winnerLevel:g.win===1||g.win===2?levels[g.win]:null,outcome:g.win===3?'draw':g.win?'win':'unfinished',reason:g.why,plies:g.log.length-initial.log.length,telemetry,moves:g.log.map(x=>x.m)};
   games.push(game);onGame(game,games);
  }
 }
 return games;
}
mkdirSync('calibration-results',{recursive:true});const output='calibration-results/'+mode+'-'+pair.join('-')+'.json';
const games=runCalibration(ctx.Engine,mode,pair,openings,limit,(game,all)=>{
 writeFileSync(output,JSON.stringify(all,null,2));console.log(JSON.stringify({...game,moves:undefined}));
});
assert.equal(games.length,openings*2);
