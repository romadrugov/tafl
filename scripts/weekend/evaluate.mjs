import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8'),ui='www/procedural-ui.js',source=read(ui);
const engine=read('www/index.html').split('<script>')[1].split('const $=')[0];
const {Engine,bank,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating}=vm.runInThisContext(
 engine+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+
 '\n'+source.slice(source.indexOf('function estimatePuzzleRating'),source.indexOf('function puzzleBaseDifficulty'))+
 '\n;({Engine,bank:EXPANDED_RESERVE,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating})');
const {royalPuzzle,ROYAL_DAYS,ROYAL_START}=vm.runInThisContext(source.slice(source.indexOf('const ROYAL_START'),source.indexOf('const royalCache'))+';({royalPuzzle,ROYAL_DAYS,ROYAL_START})');
// Read a legal game prefix and a proposed line. Never trust the mining shortcut.
function proveTrial(raw){
 const a=raw.trim().split(/ +/),board=a[10],side=+a[11],opp=3-side;
 const pairs=v=>v.flatMap((x,i)=>i%2?[]:[[+x,+v[i+1]]]);
 const opening=pairs(a.slice(14)),line=pairs([...a.slice(12,14),...a.slice(2,10)]);
 const normal=Engine('brandubh',2);let g=normal.start();
 for(const m of opening){if(g.win)return;g=normal.record(g,m)}
 if(g.win||g.turn!==side||g.b.join('')!==board||board.split('2').length<3||board.split('1').length<6)return;
 const row=['study',board,line,0],p=royalPuzzle(row),e=Engine(p.config,2);
 const step=(b,m,s)=>{let t=e.apply(b,m);if(!t.win&&!t.b.some((v,i)=>e.S[v]===3-s&&e.dest(t.b,i).length))t.win=s;return t};
 const memo=new Map();
 function solve(b,d,all=false){
 const key=d+':'+b.join('');
 if(!all&&memo.has(key))return memo.get(key);
 const out=[];
 outer:for(const m of e.moves(b,side)){
 const t=step(b,m,side);
 if(t.win===opp)continue;
 if(!t.win){
 if(d===1)continue;
 for(const r of e.moves(t.b,opp)){
 const q=step(t.b,r,opp);
 if(q.win===opp||(!q.win&&!solve(q.b,d-1).length))continue outer;
 }
 }
 out.push(m);if(!all)break;
 }
 memo.set(key,out);return out;
 }
 let b=g.b;const stages=[];
 for(let j=0;j<5;j+=2){
 let d=3-j/2,m=line[j],wins=solve(b,d,true);
 if(wins.length!==1||wins[0].join()!==m.join())return;
 const t=step(b,m,side);
 if(j===4){if(t.win!==side||(side===1?t.b.includes(3):!e.goal(t.b.indexOf(3))))return;break}
 if(t.win)return;
 let alternatives=0,distinct=new Set(),short=0;
 for(const r of e.moves(t.b,opp)){
 const z=step(t.b,r,opp);
 if(z.win)return;
 const v=solve(z.b,d-1,true);
 if(!v.length)return;
 if(d===3&&v.some(k=>step(z.b,k,side).win)){short++;continue}
 if(!v.some(k=>k.join()===line[j+2].join()))alternatives++;
 if(v.length===1)distinct.add(v[0].join())
 }
 if(!alternatives||distinct.size<2)return;
 const options=[];
 for(const f of e.moves(b,side)){
 const z=step(b,f,side);if(z.win)continue;
 const threat=e.moves(z.b,side).some(k=>step(z.b,k,side).win===side);
 const r=e.moves(z.b,opp),instant=r.filter(k=>step(z.b,k,opp).win===opp);
 const pos=z.b.indexOf(3),dist=Math.abs(pos%7-f[1]%7)+Math.abs((pos/7|0)-(f[1]/7|0));
 let appeal=4*z.cap.length+3*Number(threat)+2*Number(side===1?dist<=1:b[f[0]]===3)-7*Number(!!instant.length);
 options.push({f,z,r,appeal,instant});
 }
 let chosen=options.find(x=>x.f.join()===m.join()),plausible=options.filter(x=>x!==chosen&&!x.instant.length&&x.appeal>0).sort((a,b)=>b.appeal-a.appeal).slice(0,8);
 let refs=[],near=0;
 for(let x of plausible){
 const stops=x.r.filter(k=>{const z=step(x.z.b,k,opp);return z.win===opp||!z.win&&!solve(z.b,d-1).length});
 if(stops.length<=Math.max(3,x.r.length*.35))near++;
 refs.push(stops.map(k=>k.join()))
 }
 const cover=Math.max(0,...[...new Set(refs.flat())].map(k=>refs.filter(r=>r.includes(k)).length));
 const ranks=[0,1].map(l=>{const values=options.map(x=>l===0?x.z.cap.length:x.appeal);return values.filter(v=>v>=values[options.indexOf(chosen)]).length});
 stages.push({alternatives,distinct:distinct.size,short,decoys:refs.length,near,cover,ranks});
 g=normal.record(normal.record(g,m),line[j+1]);if(g.win)return;b=g.b;
 }
 if(normal.record(g,line[4]).win!==side)return;
 return {row,key:p.key,side,stages,raw};
}
function bench(x){
 const p=royalPuzzle(x.row),e=Engine(p.config,2);
 let g=e.start(),results=[];
 for(let j=0;j<5;j++){
 if(j%2===0)results.push([400,800,1200,1325,1450].map(strength=>{
 let hits=0,tries=strength>=1200?1:5;
 for(let seed=0;seed<tries;seed++){let v=e.choose(g,1,{strength,random:proceduralSeed(4321+seed*739+j)});hits+=Number(v.m.join()===x.row[2][j].join())}
 return hits/tries;
 }));
 g=e.record(g,x.row[2][j]);
 }
 return results
}
// Run from repository root. Input comes from mine.cpp | rank.cpp.
if(process.argv.includes('--replay')){
 const report=JSON.parse(read('scripts/weekend/report.json'));
 for(const i of report.picks){
  const expected=report.benchmarks[i],x=proveTrial(expected.raw);
  if(!x||x.key!==expected.key||JSON.stringify(x.row)!==JSON.stringify(expected.row)||!x.stages.every(s=>s.near&&s.cover<s.decoys))throw Error('Invalid trial '+i);
 }
 console.log('Replayed 10 studies');
}else{
 const lines=read(0).trim().split('\n').filter(Boolean),seen=new Set();
 for(const l of lines){
  const x=proveTrial(l);
  if(!x||seen.has(x.key)||!x.stages.every(s=>s.near&&s.cover<s.decoys))continue;
  seen.add(x.key);console.log(JSON.stringify({...x,bot:bench(x)}));
 }
}
