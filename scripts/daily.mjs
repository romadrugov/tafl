import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8'),ui='www/procedural-ui.js',source=read(ui);
const engine=read('www/index.html').split('<script>')[1].split('const $=')[0];
const {Engine,bank,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating}=vm.runInThisContext(
 engine+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+
 '\n'+source.slice(source.indexOf('function estimatePuzzleRating'),source.indexOf('function puzzleBaseDifficulty'))+
 '\n;({Engine,bank:EXPANDED_RESERVE,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating})');
// Prove the objective against every legal reply. Never accept a timeout as proof.
function prove(e,g,depth){
 const side=g.turn,won=q=>q.win===side&&(side===1?!q.b.includes(3):e.goal(q.b.indexOf(3)));
 let budget=350000;
 function step(s,m){if(--budget<0)throw Error('budget');return e.record(s,m)}
 function solve(s,d,all){
  const wins=[];
  outer:for(const m of e.moves(s.b,side)){
   const q=step(s,m);
   if(won(q))wins.push({m});
   else if(d>1&&!q.win){
    let defended=false;
    for(const r of e.moves(q.b,q.turn)){
     const z=step(q,r);
     if(z.win)continue outer;
     const replies=solve(z,d-1,false);
     if(!replies.length)continue outer;
     defended=true;
    }
    if(!defended)continue;
    wins.push({m,forced:true});
   }
   if(wins.length>=(all?2:1))break;
  }
  return wins;
 }
 function line(s,d){
  const wins=solve(s,d,true);
  if(wins.length!==1)return null;
  const {m,forced}=wins[0];
  if(d===1)return [m];
  if(!forced)return null;
  const q=step(s,m);
  for(const r of e.moves(q.b,q.turn)){
   const next=line(step(q,r),d-1);
   if(next)return [m,r,...next];
  }
  return null;
 }
 try{return line(g,depth)}catch(err){if(err.message!=='budget')throw err;return null}
}
const {royalPuzzle,ROYAL_DAYS,ROYAL_START}=vm.runInThisContext(source.slice(source.indexOf('const ROYAL_START'),source.indexOf('const royalCache'))+';({royalPuzzle,ROYAL_DAYS,ROYAL_START})');
const seen=new Set();
function check(row,verify){
 const p=royalPuzzle(row),e=Engine(p.config||p.mode,2),g=puzzleState(p,e);
 if(seen.has(p.key)||p.goal.kind!=='force'||g.win)throw Error('Duplicate or invalid daily');
 if(verify&&JSON.stringify(prove(e,g,p.depth))!==JSON.stringify(row[2]))throw Error('Unproven '+p.id);
 seen.add(p.key);
}
for(const [i,row] of ROYAL_DAYS.entries()){
 if(i&&(ROYAL_START+i+3)%7&&row[3]<=ROYAL_DAYS[i-1][3])throw Error('Rating order');
 check(row,process.argv.includes('--verify'));
}
if(process.argv.includes('--verify')){
 if(!seen.size)throw Error('Empty calendar');
 console.log('Verified',seen.size);process.exit();
}
const today=Math.floor(Date.now()/86400000);
if(ROYAL_START+ROYAL_DAYS.length>today+56&&!process.argv.includes('--force'))process.exit();
const pool=[];
const rng=proceduralSeed(ROYAL_DAYS.length+739),pick=a=>a[Math.floor(rng()*a.length)];
const seeds=bank.filter(p=>p.goal.kind==='force'&&p.depth<=3);
function generate(){
 const seed=pick(seeds),e=Engine(seed.config||seed.mode,2),count=1+Math.floor(rng()*4);
 let g=e.start();
 for(const m of seed.opening.slice(0,-count))g=e.record(g,m);
 const suffix=[];
 for(let j=0;j<count;j++){
  const m=pick(e.moves(g.b,g.turn));if(!m)return;
  suffix.push(m);g=e.record(g,m);if(g.win)return;
 }
 const key=proceduralKey({...seed,board:g.b.join('')});
 if(seen.has(key)||bank.some(p=>p.key===key))return;
 const line=prove(e,g,seed.depth);if(!line)return;
 const row=[seed.id,suffix,line,0];
 row[3]=estimatePuzzleRating(royalPuzzle(row),e,g);
 check(row,false);pool.push(row);
}
const before=ROYAL_DAYS.length;
function appendWeek(count){
 const week=[],used=new Set();
 for(let i=0;i<count;i++){
  const target=[775,800,825,925,950,1000,1075][7-count+i];
  const row=pool.filter(r=>r[3]>(week.at(-1)?.[3]||0)&&!used.has(r[0]))
   .sort((a,b)=>Math.abs(a[3]-target)-Math.abs(b[3]-target))[0];
  if(!row)return false;
  used.add(row[0]);week.push(row);
 }
 for(const row of week)pool.splice(pool.indexOf(row),1);
 ROYAL_DAYS.push(...week);return true;
}
for(let i=0;i<1200;i++){
 generate();
 if(pool.length>=12&&appendWeek(7))break;
}
if(before===ROYAL_DAYS.length)throw Error('No verified week');
writeFileSync(ui,source.replace(/const ROYAL_DAYS=.*;/,'const ROYAL_DAYS='+JSON.stringify(ROYAL_DAYS)+';'));
console.log('Added',ROYAL_DAYS.length-before,'days');
writeFileSync('www/index.html',read('www/index.html').replace(/procedural-ui\.js\?royal=\d+/, 'procedural-ui.js?royal='+ROYAL_DAYS.length));
