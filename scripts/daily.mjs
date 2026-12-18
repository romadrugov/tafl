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
 let budget=550000;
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
if(verify){
 console.log('Verified',seen.size,'daily puzzles;',calendar.filter(p=>p.turn===1).length,'attacker puzzles');
 process.exit();
}
// Keep published dates immutable. Vary legal openings, then prove from scratch.
// Retries on later days sample different openings even if a batch fell short.
const rng=proceduralSeed(today*997+calendar.length),pick=a=>a[Math.floor(rng()*a.length)];
const anchors=bank.filter(p=>p.goal.kind==='force'&&p.board.length<=81);
const attackers=calendar.map((p,i)=>({p,id:ROYAL_DAYS[i][0]})).filter(x=>x.p.turn===1);
const pool=[];
for(const p of bank)seen.add(p.key);
function generate(attack){
 const {p,id}=attack?pick(attackers):{p:pick(anchors)};
 const e=Engine(p.config||p.mode,2);
 const cut=attack?Math.floor(rng()*p.opening.length):Math.max(0,p.opening.length-1-Math.floor(rng()*8));
 let g=e.start();
 for(const [i,m] of p.opening.entries()){
  const moves=e.moves(g.b,g.turn);
  const next=i===cut||(!attack&&i>cut)?pick(moves):m;
  if(!next||!moves.some(a=>a.join()===next.join()))return;
  g=e.record(g,next);if(g.win)return;
 }
 const key=proceduralKey({...p,board:g.b.join('')});
 if(seen.has(key))return;
 seen.add(key);
 const line=prove(e,g,2);if(!line)return;
 const row=[id||p.id,g.log.slice(attack?0:cut).map(l=>l.m),line,0];
 const candidate=royalPuzzle(row);
 if(candidate.key!==key||motifs.has(candidate.motif))return;
 motifs.add(candidate.motif);
 row[3]=estimatePuzzleRating(candidate,e,g);
 pool.push({row,side:g.turn});
}
function week(){
 for(const black of pool.filter(x=>x.side===1)){
  const rows=[black.row];
  for(const {row} of pool.filter(x=>x.side===2).sort((a,b)=>a.row[3]-b.row[3])){
   if(rows.some(r=>r[3]===row[3]||r[0]===row[0]))continue;
   rows.push(row);
   if(rows.length===7)return rows.sort((a,b)=>a[3]-b[3]);
  }
 }
}
let batch;
for(let i=0;i<12000&&!batch;i++){
 generate(attackers.length&&i%2===0);
 if(pool.length>=12)batch=week();
}
if(!batch)throw Error('No verified week');
ROYAL_DAYS.push(...batch);
writeFileSync(ui,source.replace(/const ROYAL_DAYS=.*;/,'const ROYAL_DAYS='+JSON.stringify(ROYAL_DAYS)+';'));
writeFileSync('www/index.html',read('www/index.html').replace(/procedural-ui\.js\?royal=\d+/, 'procedural-ui.js?royal='+ROYAL_DAYS.length));
console.log('Added',batch.length,'days');
