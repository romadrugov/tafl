// Run from repo root: npm run generate:puzzles (regenerates the tactical collection).
// The guided 39-puzzle path is never modified.
import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8');
const src=read('www/index.html').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+read('www/puzzle-core.js')+'\n'+read('www/puzzle-data.js')+'\n'+read('scripts/puzzle-generator.js')+'\nthis.api={Engine,puzzleProof,puzzleState,puzzleGoal,puzzleReply,generateTactics,buildPuzzleTree,provenPuzzleObjective,PUZZLE_DATA};',ctx);
const {Engine,puzzleProof,puzzleState,puzzleGoal,puzzleReply,generateTactics,buildPuzzleTree,provenPuzzleObjective,PUZZLE_DATA}=ctx.api;
const small=generateTactics(Engine,puzzleProof,['brandubh','ardri','magpie'],PUZZLE_DATA,{quota:8,deepQuota:4,games:65,deepAttempts:130,budget:22000});
const large=generateTactics(Engine,puzzleProof,['tablut','hnefatafl','copenhagen','historical','tawlbwrdd','berserk'],PUZZLE_DATA,{quota:8,deepQuota:3,games:55,deepAttempts:100,budget:22000});
const all=[...small.data,...large.data],extra=[],seen=new Set([...PUZZLE_DATA,...all].map(p=>p.mode+':'+p.turn+':'+p.board)),counts={};
for(const p of all.filter(p=>p.depth===1)){
 const e=Engine(p.mode,2);if(p.opening.length<2)continue;let g=e.start();const states=[g];for(const m of p.opening){g=e.record(g,m);states.push(g)}
 const prev=states.at(-2),side=prev.turn,key=p.mode+':'+side+':'+prev.b.join(''),k=p.mode+':'+side;
 if((counts[k]||0)>=3||seen.has(key))continue;
 const moves=e.moves(prev.b,side);if(moves.length<2)continue;
 const good=[];let win=false;
 for(const m of moves){const q=e.record(prev,m);if(q.win===side){win=true;break}if(q.win)continue;if(!e.moves(q.b,q.turn).some(r=>e.record(q,r).win===q.turn))good.push(m);if(good.length>1)break}
 if(!win&&good.length===1){counts[k]=(counts[k]||0)+1;seen.add(key);extra.push({id:'tactic-'+p.mode+'-defense-'+side+'-'+counts[k],mode:p.mode,kind:'defense',turn:side,depth:1,opening:prev.log.map(l=>l.m),board:prev.b.join(''),solutions:good,theme:'defense'})}
}
const deeper=[];
for(const p of small.data.filter(p=>p.depth===2)){
 const e=Engine(p.mode,2);let g=e.start();for(const m of p.opening.slice(0,-2))g=e.record(g,m);
 const key=p.mode+':'+g.turn+':'+g.b.join('');if(seen.has(key)||e.moves(g.b,g.turn).length>25||g.win||g.turn!==p.turn)continue;
 try{if(puzzleProof({kind:'force',turn:g.turn},e,g,2,40000).solutions.length)continue;const r=puzzleProof({kind:'force',turn:g.turn},e,g,3,160000);if(r.solutions.length===1){seen.add(key);deeper.push({id:'tactic-'+p.mode+'-3-'+g.turn+'-'+(deeper.length+1),mode:p.mode,kind:'force',turn:g.turn,depth:3,opening:g.log.map(l=>l.m),board:g.b.join(''),solutions:r.solutions,theme:'combination'})}}catch(err){if(err.message!=='Puzzle proof budget')throw err}
 if(deeper.length>=3)break;
}
const sets=x=>x.map(m=>m.join()).sort().join('|');
const outputs=[];
for(const [name,data] of [['SMALL',small.data],['LARGE',large.data],['EXTRA',[...extra,...deeper]]]){
 for(const p of data){const e=Engine(p.mode,2),g=puzzleState(p,e);if(sets(puzzleProof(p,e,g,p.depth).solutions)!==sets(p.solutions))throw Error('Invalid puzzle '+p.id);if(p.depth>1){p.tree=buildPuzzleTree(p,e,g,p.depth,p.solutions,puzzleGoal,puzzleReply);p.objective=provenPuzzleObjective(p,e,g,p.depth,p.solutions)}}
 outputs.push(['www/tactics-'+name.toLowerCase()+'.js','// Generated offline; exact tactical proof and precomputed reply tree.\nconst TACTICS_'+name+'='+JSON.stringify(data)+';\n']);
}
if(outputs.reduce((n,[p,content])=>n+JSON.parse(content.slice(content.indexOf('=[')+1,-2)).length,0)!==172)throw Error('Collection changed; review IDs and update proof fixtures before publishing');
for(const [p,content] of outputs)writeFileSync(p,content);
console.log(JSON.stringify({small:small.stats,large:large.stats,defenses:extra.length,threeTurns:deeper.length,total:all.length+extra.length+deeper.length},null,2));
