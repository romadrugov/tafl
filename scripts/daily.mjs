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
// Uncalibrated difficulty estimates. No weekday terms: rate candidates
// before scheduling them. A decoy survives at least two actual replies.
function studyRating(b,turn,x){
 const scale=Math.min(4,Math.floor(x.rootMoves/40));
 let score;
 if(turn===2){
  const guard=b[x.line[0][0]]===2;
  score=1150+25*scale+25*Math.min(20,x.decoys)+(guard?225:0)+75*(x.choices-1);
 }else{
  const spread=x.answers.reduce((a,b)=>a+b,0)-Math.max(...x.answers);
  score=775+50*scale+75*Math.min(4,x.choices-1)+25*Math.min(6,spread)
      +25*Math.min(12,x.decoys)+175*Math.min(3,x.almost);
 }
 return Math.min(2050,score);
}
// Evaluate every legal defense to the winning move. For other moves
// count near misses only if just one defense refutes the whole attack.
function attackProof(e,g){
 const actions=e.moves(g.b,1);
 let decoys=0,almost=0,best=null;
 for(const m of actions){
  const q=e.record(g,m);if(q.win===1)return null;
  if(q.win)continue;
  const replies=e.moves(q.b,2),lines=[],counts=new Map();
  let failed=0,ambiguous=false;
  for(const r of replies){
   const z=e.record(q,r);
   if(z.win===1){ambiguous=true;continue}
   let finish=null;
   if(!z.win)for(const t of e.moves(z.b,1)){
    const f=e.apply(z.b,t);if(!f.win&&!f.b.some((v,i)=>e.S[v]===2&&e.dest(f.b,i).length))f.win=1;
    if(f.win===1){
     if(finish||f.b.includes(3))ambiguous=true;
     finish=t;
     if(failed)break;
    }
   }
   if(!finish){if(++failed>=2)break;continue}
   lines.push([m,r,finish]);
   counts.set(finish.join(),1+(counts.get(finish.join())||0));
  }
  if(failed){if(lines.length>=2)decoys++;if(failed===1&&lines.length>=4)almost++;continue}
  if(best||ambiguous||!lines.length)return null;
  lines.sort((a,b)=>counts.get(a[2].join())-counts.get(b[2].join()));
  best={line:lines[0],answers:[...counts.values()],choices:counts.size};
 }
 return best&&{...best,rootMoves:actions.length,decoys,almost};
}
// Three moves cannot produce a third occurrence from a fresh composition.
// Brandubh has no chains, jumping or exit forts. White can only win by
// escape or by leaving Black without a legal move. Count BOTH for uniqueness.
function studyProof(e,board){
 const n=e.n,adj=Array.from({length:n*n},(_,i)=>[i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].filter(j=>j>=0&&j<n*n));
 const mobile=(b,s)=>{for(let i=0;i<b.length;i++)if(e.S[b[i]]===s&&e.dest(b,i).length)return true;return false};
 function safeAttacker(b){
  for(let i=0;i<b.length;i++)if(b[i]===1){
   let clear=0,safe=true;
   for(const j of adj[i]){
    if(e.S[b[j]]===2||e.restricted(j)){safe=false;break}
    if(!b[j])clear++;
   }
   if(safe&&clear>=2)return true;
  }
  return false;
 }
 // A free black slide that ends away from all white men, with at least
 // two exits, refutes every non-edge approach in the penultimate turn.
 function quiet(b){
  for(let i=0;i<b.length;i++)if(b[i]===1)for(const t of e.dest(b,i)){
   if(adj[t].some(j=>e.S[b[j]]===2||e.restricted(j)))continue;
   if(adj[t].filter(j=>!b[j]||j===i).length<2)continue;
   const blocked=new Set([t,...adj[t]]);
   const step=Math.abs(i-t)<n?Math.sign(t-i):n*Math.sign(t-i);
   for(let j=i+step;j!==t;j+=step)blocked.add(j);
   return blocked;
  }
 }
 function finish(b){
  const k=b.indexOf(3),escape=e.edge(k)?e.dest(b,k).filter(e.goal):[];
  if(escape.length>1)return false;
  if(!safeAttacker(b)){
   for(const m of e.moves(b,2)){
    if(e.goal(m[1]))continue;
    if(!mobile(e.apply(b,m).b,1))return false;
   }
  }
  return escape.length?[[k,escape[0]]]:null;
 }
 let decoys=0,rootMoves=0;
 const continuations=new Map();
 function search(b,d){
  if(d===1)return finish(b);
  if(e.dest(b,b.indexOf(3)).some(e.goal))return false;
  let result=null;
  const actions=e.moves(b,2),blocked=d===2?quiet(b):null,k=b.indexOf(3);
  if(d===3)rootMoves=actions.length;
  outer:for(const m of actions){
   if(blocked&&!e.edge(m[0]===k?m[1]:k)&&!blocked.has(m[1])){
    // A capture could remove the sliding attacker.
    if(!adj[m[1]].some(i=>b[i]===1))continue;
   }
   const q=e.apply(b,m);
   if(q.win||!mobile(q.b,1))return false;
   let strict=true,best=null,weight=-1,passed=0;
   const branches=[];
   for(const r of e.moves(q.b,1)){
    const z=e.apply(q.b,r);
    const next=z.win||!mobile(z.b,2)?null:search(z.b,d-1);
    if(next===null){if(d===3&&passed>=2)decoys++;continue outer}
    if(!next){strict=false;continue}
    branches.push([r,next]);
    if(d===2){
     const score=e.dest(z.b,z.b.indexOf(3)).length;
     if(score>weight){best=[m,r,...next];weight=score}
    }
    passed++;
   }
   if(!strict||result)return false;
   if(d===3){
    for(const [,next] of branches){const k=next[0].join();continuations.set(k,(continuations.get(k)||0)+1)}
    branches.sort((a,b)=>continuations.get(a[1][0].join())-continuations.get(b[1][0].join()));
    const [r,next]=branches[0];best=[m,r,...next];
   }
   result=best;
  }
  return result;
 }
 const line=search(board,3);
 if(!line)return null;
 return {line,decoys,rootMoves,choices:continuations.size,answers:[...continuations.values()]};
}
function validate(row){
 const p=royalPuzzle(row),e=Engine(p.config||p.mode,2),g=puzzleState(p,e);
 const board=g.b,composed=row[0]==='study';
 if(composed){
  const max={7:8,9:16,11:24}[e.n];
  if(!max||board.filter(x=>x===1).length>max||board.filter(x=>x===2).length>max/2||board.some((v,i)=>v===1&&e.restricted(i)))throw Error('Invalid composition');
 }
 if(composed&&!(p.turn===2&&p.depth===2)){
  if(p.depth!==(p.turn===2?3:2))throw Error('Unsupported depth');
  const result=p.turn===2?studyProof(e,board):attackProof(e,g);
  if(!result||JSON.stringify(result.line)!==JSON.stringify(row[2]))throw Error('Failed proof '+p.id);
  if(studyRating(board,p.turn,result)!==row[3])throw Error('Estimate mismatch');
 }else{
  if(JSON.stringify(prove(e,g,p.depth))!==JSON.stringify(row[2]))throw Error('Failed proof '+p.id);
  if(estimatePuzzleRating(p,e,g)+(p.depth===3?225:0)!==row[3])throw Error('Legacy estimate mismatch');
 }
 let state=g,solutions=p.solutions,tree=p.tree;
 for(let j=0;j<row[2].length;j+=2){
  const m=row[2][j],branch=tree[m.join()];
  if(solutions.length!==1||solutions[0].join()!==m.join())throw Error('Wrong hint');
  state=e.record(state,m);
  if(j===row[2].length-1){
   if(!branch.done||state.win!==p.turn||(p.turn===1?state.b.includes(3):!e.goal(state.b.indexOf(3))))throw Error('Bad finish');
  }else{
   state=e.record(state,branch.reply);solutions=branch.solutions;tree=branch.tree;
  }
 }
}
const verify=process.argv.includes('--verify');
const today=Math.floor(Date.now()/86400000);
if(!verify&&ROYAL_START+ROYAL_DAYS.length>today+56&&!process.argv.includes('--force'))process.exit();
// The previously published line was unique only against its chosen reply.
if(verify){
 const rejected=royalPuzzle(['procedural-1o8ppr7-ceebjn',[[26,33],[37,35]],[[29,8],[17,31],[8,9]],950]);
 const e=Engine(rejected.config||rejected.mode,2);
 if(prove(e,puzzleState(rejected,e),2))throw Error('Ambiguous reply regression');
}
const keys=new Set(),motifs=new Set(),colors=[];
let balance=0;
function fresh(p){return !keys.has(p.key)&&!motifs.has(p.motif)}
function accept(row){
 const i=colors.length,d=(ROYAL_START+i+3)%7,p=royalPuzzle(row);
 if(!fresh(p)||p.goal.kind!=='force')throw Error('Duplicate or invalid '+i);
 if(i&&d&&row[3]<=ROYAL_DAYS[i-1][3])throw Error('Rating order '+i);
 if(i&&(row[3]<[0,0,0,1200,1300,1550,1750][d]||(d===6&&p.depth!==3)))throw Error('Difficulty '+i);
 if(colors.at(-1)===p.turn&&colors.at(-2)===p.turn)throw Error('Color run '+i);
 colors.push(p.turn);balance+=p.turn===1?1:-1;
 if(d===6&&i>=6&&(Math.abs(balance)>1||![3,4].includes(colors.slice(-7).filter(x=>x===1).length)))throw Error('Balance '+i);
 keys.add(p.key);motifs.add(p.motif);
}
for(const row of ROYAL_DAYS){accept(row);if(verify)validate(row)}
if((ROYAL_START+ROYAL_DAYS.length+3)%7)throw Error('Incomplete week');
if(verify){console.log('Verified',colors.length,'daily puzzles');process.exit(0)}

// Extend only at a week boundary. Exhausting a pool must never lower a floor.
const reserve=JSON.parse(read('scripts/daily-reserve.json')).map(row=>({row,p:royalPuzzle(row)}));
const random=proceduralSeed(ROYAL_DAYS.length+ROYAL_START);
const pick=a=>a[Math.floor(random()*a.length)];
function generate(side,eligible,d){
 const short=side===2&&d<3;
 const bases=short?ROYAL_DAYS.map(royalPuzzle).filter(p=>p.turn===2&&p.depth===2&&p.mode==='brandubh').map(p=>['study',p.board]):ROYAL_DAYS.filter(r=>r[0]==='study'&&(r[2].length===3?1:2)===side&&eligible(r));
 for(let attempt=0;attempt<500&&bases.length;attempt++){
  const base=pick(bases),b=Array.from(base[1],Number),n=Math.sqrt(b.length);
  const from=pick(b.flatMap((x,i)=>x===1||x===2?[i]:[])),to=Math.floor(random()*b.length);
  if(b[to]||[0,n-1,b.length-n,b.length-1,(b.length-1)/2].includes(to))continue;
  b[to]=b[from];b[from]=0;
  const e=Engine({...Engine('brandubh',2).config,boardSize:n,firstTurn:side,initialBoard:b.join('')},2);
  if(short){
   const state=e.start(),line=prove(e,state,2);
   if(!line)continue;
   const row=['study',b.join(''),line,900],p=royalPuzzle(row);
   row[3]=estimatePuzzleRating(p,e,state);
   if(eligible(row)&&fresh(p))return row;
   continue;
  }
  const proof=side===1?attackProof(e,e.start()):studyProof(e,b);
  if(!proof)continue;
  const row=['study',b.join(''),proof.line,studyRating(b,side,proof)];
  if(eligible(row)&&fresh(royalPuzzle(row)))return row;
 }
 throw Error('No qualifying study for side '+side);
}
const pattern=balance<0?'1121122':'1212122';
for(let d=0;d<7;d++){
 const side=Number(pattern[d]),target=[825,925,1050,1275,1450,1675,1850][d];
 const eligible=r=>r[3]>=[700,900,1000,1200,1350,1575,1750][d]&&r[3]<=[875,975,1175,1325,1550,1725,2050][d]&&(d<5||r[2].length===5);
 const options=reserve.filter(({p,row})=>p.turn===side&&fresh(p)&&eligible(row))
  .sort((a,b)=>Math.abs(a.row[3]-target)-Math.abs(b.row[3]-target));
 const row=options[0]?.row||generate(side,eligible,d);
 validate(row);accept(row);ROYAL_DAYS.push(row);
}
writeFileSync(ui,source.replace(/const ROYAL_DAYS=.*;/,'const ROYAL_DAYS='+JSON.stringify(ROYAL_DAYS)+';'));
writeFileSync('www/index.html',read('www/index.html').replace(/procedural-ui\.js\?royal=\d+/,'procedural-ui.js?royal='+(2000+ROYAL_DAYS.length)));
console.log('Extended daily calendar to',ROYAL_DAYS.length);
