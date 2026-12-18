import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8'),ui='www/procedural-ui.js',source=read(ui);
const engine=read('www/index.html').split('<script>')[1].split('const $=')[0];
const {Engine,bank,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating}=vm.runInThisContext(
 engine+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+
 '\n'+source.slice(source.indexOf('function estimatePuzzleRating'),source.indexOf('function puzzleBaseDifficulty'))+
 '\n;({Engine,bank:EXPANDED_RESERVE,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating})');
// Count all forced wins, even those with multiple continuations or another
// terminal reason. A unique royal line must survive EVERY legal defense.
// The UI only needs one reply, so keep the one with most choices next turn.
function prove(e,g,depth){
 const side=g.turn;
 let budget=1500000;
 function step(s,m){
  if(--budget<0)throw Error('budget');
  return e.record(s,m);
 }
 // null = no forced win, false = winning but unsuitable, array = strict line.
 function search(s,d){
  let result=null;
  outer:for(const m of e.moves(s.b,side)){
   const q=step(s,m);
   let line=false;
   if(q.win){
    if(q.win!==side)continue;
    if(d===1&&(side===1?!q.b.includes(3):e.goal(q.b.indexOf(3))))line=[m];
   }else{
    if(d===1)continue;
    const replies=e.moves(q.b,q.turn);
    if(!replies.length)continue;
    let strict=true,most=-1;
    for(const r of replies){
     const z=step(q,r);
     if(z.win&&z.win!==side)continue outer;
     const child=z.win?false:search(z,d-1);
     if(child===null)continue outer;
     if(!child){strict=false;continue}
     const count=e.moves(z.b,side).length;
     if(count>most){most=count;line=[m,r,...child]}
    }
    if(!strict)line=false;
   }
   if(result!==null)return false;
   result=line;
  }
  return result;
 }
 try{return search(g,depth)||null}catch(err){if(err.message!=='budget')throw err;return null}
}
const {royalPuzzle,ROYAL_DAYS,ROYAL_START}=vm.runInThisContext(source.slice(source.indexOf('const ROYAL_START'),source.indexOf('const royalCache'))+';({royalPuzzle,ROYAL_DAYS,ROYAL_START})');
const seen=new Set(),motifs=new Set();
const verify=process.argv.includes('--verify');
const today=Math.floor(Date.now()/86400000);
if(!verify&&ROYAL_START+ROYAL_DAYS.length>today+56&&!process.argv.includes('--force'))process.exit();
// The previously published line was unique only against its chosen reply.
if(verify){
 const rejected=royalPuzzle(['procedural-1o8ppr7-ceebjn',[[26,33],[37,35]],[[29,8],[17,31],[8,9]],950]);
 const e=Engine(rejected.config||rejected.mode,2);
 if(prove(e,puzzleState(rejected,e),2))throw Error('Ambiguous reply regression');
}
const calendar=[];
for(const [i,row] of ROYAL_DAYS.entries()){
 const p=royalPuzzle(row);
 if(i&&(ROYAL_START+i+3)%7&&row[3]<=ROYAL_DAYS[i-1][3])throw Error('Rating order '+i);
 if(seen.has(p.key)||motifs.has(p.motif)||p.goal.kind!=='force')throw Error('Duplicate or invalid daily '+i);
 seen.add(p.key);motifs.add(p.motif);calendar.push(p);
 if(!verify)continue;
 const e=Engine(p.config||p.mode,2),g=puzzleState(p,e);
 if(JSON.stringify(prove(e,g,p.depth))!==JSON.stringify(row[2]))throw Error('Unproven '+p.id);
 if(estimatePuzzleRating(p,e,g)!==row[3])throw Error('Rating mismatch '+i);
 let state=g,solutions=p.solutions,tree=p.tree;
 for(let j=0;j<row[2].length;j+=2){
  const m=row[2][j],branch=tree[m.join()];
  if(solutions.length!==1||solutions[0].join()!==m.join())throw Error('Wrong hint '+i);
  state=e.record(state,m);
  if(j===row[2].length-1){
   if(!branch.done||state.win!==p.turn)throw Error('Bad finish '+i);
  }else{
   state=e.record(state,branch.reply);solutions=branch.solutions;tree=branch.tree;
  }
 }
}
if(!calendar.length||(ROYAL_START+calendar.length+3)%7)throw Error('Calendar must end Sunday');
const blackCount=arr=>arr.filter(p=>p.turn===1).length;
if(Math.abs(2*blackCount(calendar)-calendar.length)>1)throw Error('Unbalanced calendar');
for(let i=2;i<calendar.length;i++){
 if(calendar[i].turn===calendar[i-1].turn&&calendar[i].turn===calendar[i-2].turn)throw Error('Three consecutive days on one side');
}
// Walk backwards from Sunday to exclude the partial first week.
for(let end=calendar.length;end>=7;end-=7){
 const week=calendar.slice(end-7,end);
 if(![3,4].includes(blackCount(week)))throw Error('Unbalanced week');
 if(end>=21&&calendar.slice(end-21,end).filter(p=>p.depth===3).length<2)throw Error('Too few three-move puzzles');
}
if(verify){
 console.log('Verified',seen.size,'daily puzzles;',blackCount(calendar),'attacker puzzles;',calendar.filter(p=>p.depth===3).length,'three-move puzzles');
 process.exit();
}
// Balance every new week and keep cumulative side counts within one.
// Each three-week block has two Sundays with a three-move challenge.
const weeks=Math.floor(calendar.length/7);
const targetBlack=blackCount(calendar)*2>calendar.length?3:4;
const longSunday=weeks%3!==1;
const rng=proceduralSeed(today*997+calendar.length),pick=a=>a[Math.floor(rng()*a.length)];
const sources=calendar.map((p,i)=>({p,id:ROYAL_DAYS[i][0]}));
const short=sources.filter(x=>x.p.depth===2);
const long=sources.filter(x=>x.p.depth===3);
const pool=[];
for(const p of bank)seen.add(p.key);
// Cheap rejection only. At least the source line must remain legal and
// forced against its recorded replies. The full proof decides acceptance.
function plausible(e,g,p){
 let tree=p.tree,solutions=p.solutions;
 for(let i=0;i<3;i++){
  const m=solutions[0];
  if(!e.moves(g.b,g.turn).some(a=>a.join()===m.join()))return false;
  g=e.record(g,m);
  if(i===2)return g.win===1&&!g.b.includes(3);
  if(g.win)return false;
  const b=tree[m.join()],replies=e.moves(g.b,g.turn);
  if(!replies.some(r=>r.join()===b.reply.join()))return false;
  if(i===0&&replies.length!==1)return false;
  g=e.record(g,b.reply);if(g.win)return false;
  tree=b.tree;solutions=b.solutions;
 }
}
function generate(source){
 const {p,id}=source,e=Engine(p.config||p.mode,2);
 const cut=Math.floor(rng()*p.opening.length);
 let g=e.start();
 for(const [i,m] of p.opening.entries()){
  const moves=e.moves(g.b,g.turn);
  const next=i===cut?pick(moves):m;
  if(!next||!moves.some(a=>a.join()===next.join()))return;
  g=e.record(g,next);if(g.win)return;
 }
 const key=proceduralKey({...p,board:g.b.join('')});
 if(seen.has(key))return;
 seen.add(key);
 if(p.depth===3&&!plausible(e,g,p))return;
 const row=[id,g.log.map(l=>l.m),null,0];
 const line=prove(e,g,p.depth);if(!line)return;
 row[2]=line;
 const candidate=royalPuzzle(row);
 if(candidate.key!==key||motifs.has(candidate.motif))return;
 motifs.add(candidate.motif);
 row[3]=estimatePuzzleRating(candidate,e,g);
 pool.push({row,side:g.turn,depth:p.depth});
}
function chooseWeek(){
 const sorted=pool.slice().sort((a,b)=>a.row[3]-b.row[3]);
 const history=calendar.slice(-2).map(p=>p.turn);
 function build(start,rows,black){
  if(rows.length===7)return black===targetBlack?rows:null;
  const last=rows.at(-1)?.[3]||0;
  for(let i=start;i<sorted.length;i++){
   const {side,row,depth}=sorted[i];
   if(depth!==(longSunday&&rows.length===6?3:2)||row[3]<=last)continue;
   if(history.at(-1)===side&&history.at(-2)===side)continue;
   if(rows.some(x=>x[0]===row[0]))continue;
   const n=black+Number(side===1);
   if(n>targetBlack||n+6-rows.length<targetBlack)continue;
   history.push(side);
   const result=build(i+1,[...rows,row],n);
   history.pop();
   if(result)return result;
  }
 }
 return build(0,[],0);
}
if(longSunday){
 for(let i=0;i<10000&&!pool.length;i++)generate(pick(long));
 if(!pool.length)throw Error('No verified three-move position');
}
let batch,lastSize=0;
for(let i=0;i<10000&&!batch;i++){
 generate(pick(short));
 if(pool.length>=14&&pool.length!==lastSize){
  lastSize=pool.length;batch=chooseWeek();
 }
}
if(!batch)throw Error('No verified balanced week');
ROYAL_DAYS.push(...batch);
writeFileSync(ui,source.replace(/const ROYAL_DAYS=.*;/,'const ROYAL_DAYS='+JSON.stringify(ROYAL_DAYS)+';'));
writeFileSync('www/index.html',read('www/index.html').replace(/procedural-ui\.js\?royal=\d+/, 'procedural-ui.js?royal='+(2000+ROYAL_DAYS.length)));
console.log('Added',batch.length,'days');
