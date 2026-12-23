// Read-only. node scripts/daily-pressure.mjs [YYYY-MM-DD ...]
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8'),ui='www/procedural-ui.js',source=read(ui);
const engine=read('www/index.html').split('<script>')[1].split('const $=')[0];
const {Engine,puzzleState}=vm.runInThisContext(
 engine+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+
 '\n;({Engine,puzzleState})');
const {royalPuzzle,ROYAL_DAYS,ROYAL_START}=vm.runInThisContext(source.slice(source.indexOf('const ROYAL_START'),source.indexOf('const royalCache'))+';({royalPuzzle,ROYAL_DAYS,ROYAL_START})');
// True if the same plan wins against every defense. Validate using actual rules.
function fixed(e,g,line){
 const [move,,...tail]=line;
 if(!e.moves(g.b,g.turn).some(m=>m.join()===move.join()))return false;
 const next=e.record(g,move);
 if(!tail.length)return next.win===g.turn;
 if(next.win)return false;
 return e.moves(next.b,next.turn).every(r=>{
  const z=e.record(next,r);return !z.win&&fixed(e,z,tail);
 });
}
function analyze(row){
 const p=royalPuzzle(row),e=Engine(p.config||p.mode,2),g=puzzleState(p,e),opp=3-g.turn;
 const king=g.b.indexOf(3),dist=(a,b)=>Math.abs(a%e.n-b%e.n)+Math.abs(Math.floor(a/e.n)-Math.floor(b/e.n));
 const priority=m=>g.turn===2?dist(m.at(-1),king):(m[0]===king?-1:0);
 function danger(q){
  const attacks=e.moves(q.b,opp).sort((a,b)=>priority(a)-priority(b));
  let inTwo=false;
  for(const a of attacks){
   const z=e.record(q,a);
   if(z.win===opp)return 1;
   if(z.win||inTwo)continue;
   const replies=e.moves(z.b,g.turn).sort((a,b)=>priority(a)-priority(b));
   inTwo=replies.length>0&&replies.every(r=>{
    const t=e.record(z,r);
    if(t.win)return t.win===opp;
    return e.moves(t.b,opp).some(b=>e.record(t,b).win===opp);
   });
  }
  return inTwo?2:0;
 }
 const counts=[0,0,0];
 for(const m of e.moves(g.b,g.turn)){
  if(m.join()===row[2][0].join())continue;
  const q=e.record(g,m),d=q.win?Number(q.win===opp):danger(q);
  counts[d]++;
 }
 return {counts,side:g.turn,depth:p.depth,fixedPlan:fixed(e,g,row[2])};
}
// Pressure is not Elo. A zero here means unresolved within our horizon.
// These filters presume uniqueness was verified with daily.mjs --verify.
function classify([unresolved,immediate,delayed],fixedPlan,depth){
 const total=unresolved+immediate+delayed;
 const pressure=total?(immediate+delayed)/total:0;
 const trapShare=delayed/Math.max(1,unresolved+delayed);
 const hard=!fixedPlan && pressure>=0.8 && delayed>=3 && trapShare>=2/3;
 return {pressure,trapShare,tier:hard?(depth>=3?'deep':'tactical'):
   (fixedPlan&&delayed===0?'straightforward':'review')};
}
const args=process.argv.slice(2);
if(args.some(d=>!/^\d{4}-\d\d-\d\d$/.test(d)))throw Error('Use YYYY-MM-DD dates, or omit to audit the calendar');
let matched=0;
for(const [i,row] of ROYAL_DAYS.entries()){
 const date=new Date((ROYAL_START+i)*86400000).toISOString().slice(0,10);
 if(args.length&&!args.includes(date))continue;
 const {counts,fixedPlan,side,depth}=analyze(row,i);
 const [unresolved,immediate,delayed]=counts;
 console.log(JSON.stringify({date,side,depth,oldEstimate:row[3],unresolved,immediate,delayed,fixedPlan,...classify(counts,fixedPlan,depth)}));
 matched++;
}
if(matched!==new Set(args).size&&args.length)throw Error('Date not found in scheduled calendar');
