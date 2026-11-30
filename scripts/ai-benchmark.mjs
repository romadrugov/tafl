import {readFileSync} from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const src=readFileSync('www/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});vm.runInContext(src.slice(0,src.indexOf('const $='))+'\nthis.Engine=Engine;',ctx);
const modes=(process.env.TAFL_MODES||'brandubh,tablut,hnefatafl,copenhagen,historical,ardri,tawlbwrdd,magpie,berserk').split(',');
const pairs=(process.env.TAFL_PAIRS||'0:1,1:2,2:3').split(',').map(x=>x.split(':').map(Number));
const repetitions=Number(process.env.TAFL_GAMES||1),limit=Number(process.env.TAFL_PLIES||120),workLimit=process.env.TAFL_WORK===undefined?undefined:Number(process.env.TAFL_WORK);
const seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
for(const mode of modes)for(const pair of pairs){
 const stats={mode,levels:pair,games:0,blackWins:0,whiteWins:0,draws:0,unfinished:0,wins:[0,0,0,0],plies:0,ms:[0,0,0,0],calls:[0,0,0,0],maxMs:[0,0,0,0],depth:[0,0,0,0],workLimit};
 for(let run=0;run<repetitions;run++)for(const swapped of [false,true]){
  const e=ctx.Engine(mode),levels=swapped?[0,pair[1],pair[0]]:[0,pair[0],pair[1]],random=seed(20261130+run);let g=e.start();stats.games++;
  for(let i=0;i<limit&&!g.win;i++){
   const side=g.turn,l=levels[side],t=Date.now(),r=e.choose(g,l,{random,workLimit}),ms=Date.now()-t;
   assert(r&&e.moves(g.b,side).some(m=>m.join()===r.m.join()),mode+' illegal AI move');
   g=e.record(g,r.m);stats.plies++;stats.ms[l]+=ms;stats.calls[l]++;stats.maxMs[l]=Math.max(stats.maxMs[l],ms);stats.depth[l]+=r.depth;
  }
  if(g.win===1){stats.blackWins++;stats.wins[levels[1]]++}else if(g.win===2){stats.whiteWins++;stats.wins[levels[2]]++}else if(g.win===3)stats.draws++;else stats.unfinished++;
 }
 console.log(JSON.stringify(stats));
}
