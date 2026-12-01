import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
const dir=process.argv[2]||'tournament-results',files=readdirSync(dir).filter(x=>x.endsWith('.json')),games=files.flatMap(f=>JSON.parse(readFileSync(dir+'/'+f,'utf8')));
const expected=648,seen=new Set();for(const g of games){const id=[g.mode,g.matchup,g.opening,g.swapped].join(':');if(seen.has(id))throw Error('duplicate '+id);seen.add(id)}
function aggregate(data){
 const first=data.filter(g=>g.winner===0).length,second=data.filter(g=>g.winner===1).length,draw=data.filter(g=>g.outcome==='draw').length,unfinished=data.filter(g=>g.outcome==='unfinished').length,completed=first+second+draw;
 const score=completed?(second+draw/2)/completed:null;
 const paired=new Map();for(const g of data){const key=g.mode+':'+g.matchup+':'+g.opening;const a=paired.get(key)||[];a.push(g);paired.set(key,a)}
 const pairScores=[...paired.values()].filter(a=>a.length===2&&a.every(g=>g.outcome!=='unfinished')).map(a=>a.reduce((s,g)=>s+(g.winner===1?1:g.outcome==='draw'?.5:0),0)/2);
 return {games:data.length,first,second,draw,unfinished,completed,score,completePairs:pairScores.length,pairedScore:pairScores.length?pairScores.reduce((a,b)=>a+b,0)/pairScores.length:null,blackWins:data.filter(g=>g.winnerSide===1).length,whiteWins:data.filter(g=>g.winnerSide===2).length}
}
const matchups=['levels-0-1','levels-0-2','levels-0-3','levels-1-2','levels-1-3','levels-2-3','engine-1','engine-2','engine-3'];
const rows=matchups.map(matchup=>({matchup,...aggregate(games.filter(g=>g.matchup===matchup))}));
const details=[...new Set(games.map(g=>g.mode))].sort().flatMap(mode=>matchups.map(matchup=>({mode,matchup,...aggregate(games.filter(g=>g.mode===mode&&g.matchup===matchup))})));
const telemetry=[];for(const tournament of ['levels','engine'])for(const version of ['old','new'])for(let level=0;level<4;level++){
 const ts=games.filter(g=>g.matchup.startsWith(tournament)).flatMap(g=>[1,2].filter(s=>g.players[s].version===version&&g.players[s].level===level).map(s=>g.telemetry[s]));
 const calls=ts.reduce((a,t)=>a+t.calls,0);if(calls)telemetry.push({tournament,version,level,calls,meanDepth:ts.reduce((a,t)=>a+t.depth,0)/calls,meanMs:ts.reduce((a,t)=>a+t.ms,0)/calls,meanNodes:ts.reduce((a,t)=>a+t.nodes,0)/calls})
}
const pct=v=>v===null?'—':(100*v).toFixed(1)+'%';
const line=r=>'| '+[r.mode||'All',r.matchup,r.games,r.first,r.second,r.draw,r.unfinished,pct(r.score),r.completePairs,pct(r.pairedScore),r.blackWins,r.whiteWins].join(' | ')+' |';
const heading=['| Variant | Matchup | Games | First wins | Second wins | Draws | Unfinished | Second score | Complete pairs | Paired score | Black wins | White wins |','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|'];
const lines=['# TAFL 0.16.7 — two tournaments','','Coverage: '+games.length+' / '+expected+' games. Completed: '+games.filter(g=>g.outcome!=='unfinished').length+'.','Engine matchups: first = 0.16.5, second = 0.16.6, same difficulty. Level matchups: first = lower, second = higher; both 0.16.6. Unfinished games excluded, not draws. Paired score uses only openings where both color assignments finished.','', '## Aggregate results',...heading,...rows.map(line),'','## Per variant',...heading,...details.map(line),'','## Search telemetry','| Tournament | Engine | Level | Moves | Mean depth | Mean ms | Mean move applications |','|---|---|---:|---:|---:|---:|---:|',...telemetry.map(t=>'| '+[t.tournament,t.version,t.level,t.calls,t.meanDepth.toFixed(2),t.meanMs.toFixed(0),t.meanNodes.toFixed(0)].join(' | ')+' |'),'','These results measure relative bot strength only; four paired openings per cell and time-dependent search introduce uncertainty.'];
writeFileSync('tournament-summary.md',lines.join('\n')+'\n');writeFileSync('tournament-summary.json',JSON.stringify({expected,games:games.length,rows,details,telemetry},null,2));console.log(lines.join('\n'));
if(games.length!==expected)process.exitCode=1;
