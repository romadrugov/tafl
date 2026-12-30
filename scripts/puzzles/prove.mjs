// Exact proof of "win in N" studies with the production rules engine.
// A study starts from a fresh board and lasts at most seven plies, so the third
// repetition of a position cannot occur and boards alone identify positions.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
export function loadGame(){
 const engine=read('www/index.html').split('<script>')[1].split('const $=')[0],ui=read('www/procedural-ui.js');
 return vm.runInThisContext('(()=>{'+engine+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve','win-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+
  '\n'+ui.slice(ui.indexOf('const ROYAL_START'),ui.indexOf('const royalCache'))+
  '\nreturn {Engine,FAMILY_MODES,FAMILY_DEFAULT,familyEngine,puzzleEngine,puzzleState,proceduralKey,proceduralSeed,studyPuzzle,WIN_RESERVE,royalPuzzle,ROYAL_DAYS,ROYAL_START}})()');
}
export function prover(e,limit=Infinity){
 let work=0;
 const N=Array.from({length:e.L},(_,i)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>{const a=i%e.n+x,b=Math.floor(i/e.n)+y;return a>=0&&b>=0&&a<e.n&&b<e.n?b*e.n+a:-1}));
 const has=(b,s)=>b.some((v,i)=>v&&e.S[v]===s&&e.dest(b,i).length);
 const step=(b,m,s)=>{if(++work>limit)throw Error('Costly proof');const r=e.apply(b,m);if(!r.win&&!has(r.b,3-s))r.win=s;return r};
 // An ordinary step blocks or captures only neighbours of its destination; a
 // shieldwall also takes men on the edge. So a move can stalemate side s only if
 // every man of s with a free neighbouring square is one of those.
 function stalemates(b,s){
  const free=[];
  for(let i=0;i<b.length;i++)if(b[i]&&e.S[b[i]]===s&&!(e.shield&&e.edge(i))&&N[i].some(j=>j>=0&&!b[j]&&!e.restricted(j))){free.push(i);if(free.length>4)return null}
  return m=>free.every(i=>N[m.at(-1)].includes(i));
 }
 // Two disjoint white routes to the edge cannot both be closed by one move.
 function open(b){
  const k=b.indexOf(3),blocked=new Set();
  for(let route=0;route<2;route++){
   const from=new Map([[k,-1]]),q=[k];let end=-1;
   for(let i=0;i<q.length&&end<0;i++){if(e.edge(q[i])){end=q[i];break}for(const j of N[q[i]])if(j>=0&&e.S[b[j]]!==1&&!from.has(j)&&!blocked.has(j)){from.set(j,q[i]);q.push(j)}}
   if(end<0)return false;
   for(let i=end;i!==k&&i>=0;i=from.get(i))blocked.add(i);
   if(end===k)return true;
  }
  return true;
 }
 // Immediate win. Restricts candidates only where the rules make others impossible.
 function win1(b,s){
  const k=b.indexOf(3);
  if(s===2&&e.dest(b,k).some(e.goal))return true;
  const stale=stalemates(b,3-s),closing=s===1&&e.config.encirclement&&!open(b);
  const beside=m=>m.slice(1).some(t=>N[k].includes(t));
  if(!closing&&!e.berserk&&!stale){
   // Ordinary boards: scan straight lines into the king instead of every move.
   if(s===2)return e.fort&&e.moves(b,2).some(m=>(b[m[0]]===3?e.edge(m[1]):e.edge(k))&&step(b,m,2).win===2);
   for(const t of N[k])if(t>=0&&!b[t]&&!e.restricted(t))for(let d=0;d<4;d++){let f=N[t][d];while(f>=0&&!b[f])f=N[f][d];if(f>=0&&e.S[b[f]]===1&&step(b,[f,t],1).win===1)return true}
   return false;
  }
  return e.moves(b,s).some(m=>(m.length>2||stale?.(m)||closing||(s===1?beside(m):e.fort&&(b[m[0]]===3?e.edge(m[1]):e.edge(k))))&&step(b,m,s).win===s);
 }
 const memo=new Map(),killers=[];
 const refutes=(b,m,s,left)=>{const r=step(b,m,3-s);return r.win===3-s||!r.win&&!winIn(r.b,s,left-1)};
 function forced(b,s,left){
  // Most losing tries fail to the same few answers: test those before listing all.
  const known=killers[left]??=[];
  for(let i=0;i<known.length;i++){const m=known[i];
   if(e.S[b[m[0]]]===3-s&&b[m[0]]&&e.dest(b,m[0]).includes(m[1])&&refutes(b,m,s,left)){if(i)known.unshift(...known.splice(i,1));return false}}
  for(const m of e.moves(b,3-s))if(refutes(b,m,s,left)){if(m.length===2){known.unshift(m);if(known.length>4)known.pop()}return false}
  return true;
 }
 function winIn(b,s,left){
  if(left<1)return false;
  const key=left+':'+s+b.join('');if(memo.has(key))return memo.get(key);
  let ok=win1(b,s);
  for(let d=2;d<left&&!ok;d++)ok=winIn(b,s,d);
  if(!ok&&left>1){
   const k=b.indexOf(3),d=m=>Math.abs(m.at(-1)%e.n-k%e.n)+Math.abs(Math.floor(m.at(-1)/e.n)-Math.floor(k/e.n));
   for(const m of e.moves(b,s).sort((x,y)=>d(x)-d(y))){const r=step(b,m,s);if(r.win===s||!r.win&&forced(r.b,s,left)){ok=true;break}}
  }
  if(memo.size>400000)memo.clear();memo.set(key,ok);return ok;
 }
 const solutions=(b,s,left)=>e.moves(b,s).filter(m=>{const r=step(b,m,s);return r.win===s||!r.win&&left>1&&forced(r.b,s,left)});
 return {step,win1,winIn,solutions,clear:()=>{memo.clear();killers.length=0}};
}
const same=(a,b)=>a.map(m=>m.join()).sort().join('|')===b.map(m=>m.join()).sort().join('|');
// Throws unless the puzzle is a shortest forced win, every accepted move is a
// winning one, no winning move is missing and every stored reply is legal.
// The limit keeps the whole check at a couple of minutes; it never counts as a proof.
export function proveStudy(game,p,limit=250000){
 const e=game.puzzleEngine(game.Engine,p),g=game.puzzleState(p,e),v=prover(e,limit),fail=why=>{throw Error(why+' '+p.id)};
 if(p.goal?.kind!=='force')fail('Goal is not a win');
 if(p.depth>4||p.depth>1&&v.winIn(g.b,p.turn,p.depth-1))fail('Shorter win');
 function walk(state,left,solutions,tree){
  const exact=v.solutions(state.b,p.turn,left);
  if(!exact.length||!same(exact,solutions)||!same(exact,Object.keys(tree).map(k=>k.split(',').map(Number))))fail('Solutions');
  for(const m of exact){
   const q=e.record(state,m),branch=tree[m.join()];
   if(q.win){if(q.win!==p.turn||!branch.done)fail('End');continue}
   if(left<2)fail('Too long');
   const z=e.record(q,branch.reply);if(z.win)fail('Reply ends the game');
   walk(z,left-1,branch.solutions,branch.tree);
  }
 }
 walk(g,p.depth,p.solutions,p.tree);
 return {e,g,v};
}
