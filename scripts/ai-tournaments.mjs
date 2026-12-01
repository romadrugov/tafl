import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const OLD='c1528b395a5f54038915c31fd15e9a4b25c95d0d',NEW='089becc21c58a74797b402f73218d612647f6822';
function loadEngine(html){const src=html.match(/<script>([\s\S]*?)<\/script>/)[1];const ctx=vm.createContext({console});vm.runInContext(src.slice(0,src.indexOf('const $='))+'\nthis.Engine=Engine;',ctx);return ctx.Engine}
const mode=process.env.TAFL_MODE||'brandubh',matchup=process.env.TAFL_MATCH||'levels-0-1',openings=Number(process.env.TAFL_OPENINGS||4),limit=Number(process.env.TAFL_PLIES||120);
function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function contestants(matchup){
 const [kind,a,b]=matchup.split('-');if(kind==='levels'&&/^[0-3]$/.test(a)&&/^[0-3]$/.test(b)&&+a<+b)return [{version:'new',level:+a},{version:'new',level:+b}];
 if(kind==='engine'&&/^[1-3]$/.test(a)&&b===undefined)return [{version:'old',level:+a},{version:'new',level:+a}];
 throw Error('Invalid matchup '+matchup)
}
function runTournament(engines,mode,matchup,openings,limit,onGame){
 const pair=contestants(matchup),games=[];
 const rules=engines.new(mode);
 for(let opening=0;opening<openings;opening++){
  const openingRandom=seeded(20261201+opening*1009);let initial=rules.start();
  for(let j=0;j<(opening===0?0:opening===3?4:2);j++){
   const legal=rules.moves(initial.b,initial.turn).filter(m=>!rules.record(initial,m).win);
   if(!legal.length)break;initial=rules.record(initial,legal[Math.floor(openingRandom()*legal.length)])
  }
  for(const swapped of [false,true]){
   const players=[null,...(swapped?[pair[1],pair[0]]:pair)],bots=players.map(p=>p&&engines[p.version](mode));
   let g=initial;const rng=[null,seeded(703+opening*41+players[1].level*13),seeded(1103+opening*41+players[2].level*13)];
   const telemetry=[null,{calls:0,ms:0,nodes:0,depth:0,maxMs:0,depthCounts:{}},{calls:0,ms:0,nodes:0,depth:0,maxMs:0,depthCounts:{}}];
   for(let ply=0;ply<limit&&!g.win;ply++){
    const side=g.turn,t0=Date.now(),r=bots[side].choose(g,players[side].level,{random:rng[side]}),ms=Date.now()-t0;
    if(!r||!rules.moves(g.b,side).some(m=>m.join()===r.m.join()))throw Error('Illegal move '+mode+' '+matchup+' '+ply);
    const t=telemetry[side];t.calls++;t.ms+=ms;t.nodes+=r.nodes;t.depth+=r.depth;t.maxMs=Math.max(t.maxMs,ms);t.depthCounts[r.depth]=(t.depthCounts[r.depth]||0)+1;
    const next=rules.record(g,r.m),other=bots[side].record(g,r.m);
    if(JSON.stringify(next)!==JSON.stringify(other))throw Error('Rules mismatch '+mode+' '+matchup+' '+ply);
    g=next;
   }
   const winner=g.win===1||g.win===2?players[g.win]:null;
   const game={mode,matchup,opening,swapped,openingMoves:initial.log.map(x=>x.m),players,winnerSide:g.win,winner:winner?pair.findIndex(p=>p.version===winner.version&&p.level===winner.level):null,outcome:g.win===3?'draw':g.win?'win':'unfinished',reason:g.why,plies:g.log.length-initial.log.length,telemetry,moves:g.log.map(x=>x.m)};
   games.push(game);onGame(game,games)
  }
 }
 return games
}
const modes=['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk'];
assert(modes.includes(mode)&&Number.isInteger(openings)&&openings>0&&Number.isInteger(limit)&&limit>0);
const engines={old:loadEngine(execFileSync('git',['show',OLD+':www/index.html'],{encoding:'utf8',maxBuffer:8*1024*1024})),new:loadEngine(readFileSync('www/index.html','utf8'))};
assert.equal(execFileSync('git',['show',NEW+':www/index.html'],{encoding:'utf8',maxBuffer:8*1024*1024}),readFileSync('www/index.html','utf8'),'new engine differs from pinned release');
mkdirSync('tournament-results',{recursive:true});const output='tournament-results/'+mode+'-'+matchup+'.json';
const games=runTournament(engines,mode,matchup,openings,limit,(game,all)=>{writeFileSync(output,JSON.stringify(all,null,2));console.log(JSON.stringify({...game,moves:undefined}))});
assert.equal(games.length,openings*2);
