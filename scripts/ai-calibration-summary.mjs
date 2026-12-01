import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
const dir=process.argv[2]||'calibration-results';
const files=readdirSync(dir).filter(x=>x.endsWith('.json'));
const games=files.flatMap(x=>JSON.parse(readFileSync(dir+'/'+x,'utf8')));
const rows=[];
for(const mode of [...new Set(games.map(g=>g.mode))])for(const pair of ['0:1','0:2','0:3','1:2','1:3','2:3']){
 const data=games.filter(g=>g.mode===mode&&g.pair.join(':')===pair);if(!data.length)continue;
 const [a,b]=pair.split(':').map(Number),low=data.filter(g=>g.winnerLevel===a).length,high=data.filter(g=>g.winnerLevel===b).length,draw=data.filter(g=>g.outcome==='draw').length,unfinished=data.filter(g=>g.outcome==='unfinished').length,completed=low+high+draw;
 rows.push({mode,pair,low,high,draw,unfinished,completed,highScore:completed?(high+draw/2)/completed:null,blackWins:data.filter(g=>g.winnerSide===1).length,whiteWins:data.filter(g=>g.winnerSide===2).length});
}
const stats=Array.from({length:4},(_,level)=>{const samples=games.flatMap(g=>[1,2].filter(s=>(s===1?g.black:g.white)===level).map(s=>g.telemetry[s]));const calls=samples.reduce((a,t)=>a+t.calls,0);return {level,calls,meanDepth:calls?samples.reduce((a,t)=>a+t.depth,0)/calls:null,meanMs:calls?samples.reduce((a,t)=>a+t.ms,0)/calls:null}});
const lines=['# TAFL production AI calibration','', 'Games: '+games.length+' / 216; completed: '+games.filter(g=>g.outcome!=='unfinished').length+'. Unfinished games are excluded from score, not treated as draws.','', '| Variant | Levels | Lower wins | Higher wins | Draw | Unfinished | Higher score | Black wins | White wins |','|---|---|---:|---:|---:|---:|---:|---:|---:|',...rows.map(r=>'| '+[r.mode,r.pair,r.low,r.high,r.draw,r.unfinished,r.highScore===null?'—':(100*r.highScore).toFixed(1)+'%',r.blackWins,r.whiteWins].join(' | ')+' |'),'','| Level | Moves | Mean depth | Mean ms |','|---|---:|---:|---:|',...stats.map(r=>'| '+[r.level,r.calls,r.meanDepth?.toFixed(2)??'—',r.meanMs?.toFixed(0)??'—'].join(' | ')+' |'),'','This is a relative-strength pilot, not a human Elo calibration. Small samples and shared openings require additional testing before changing rating anchors.'];
writeFileSync('calibration-summary.md',lines.join('\n')+'\n');writeFileSync('calibration-summary.json',JSON.stringify({games:games.length,rows,stats},null,2));console.log(lines.join('\n'));
