import {readFileSync} from 'node:fs';import vm from 'node:vm';
const src=readFileSync('www/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];const ctx=vm.createContext({console});vm.runInContext(src.slice(0,src.indexOf('const $='))+'\nthis.Engine=Engine;',ctx);

function auditEngine(Engine){
 const modes=['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk'];
 let checks=0,plies=0,games=0,finished=0,limits=0;const perMode={};
 function check(ok,msg){checks++;if(!ok)throw Error('Rules audit: '+msg)}
 function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
 const seed=(n)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 const at=(e,x,y)=>y*e.n+x;
 const state=(e,b,side)=>({...e.start(),b,turn:side,keys:[b.join('')+side]});
 function fixture(e,ps,side,path,cap,win=0){
  const b=Array(e.L).fill(0);for(const [x,y,p] of ps)b[at(e,x,y)]=p;
  const m=path.map(([x,y])=>at(e,x,y)),g=state(e,b,side);
  check(e.moves(b,side).some(x=>same(x,m)),'fixture legal '+e.n+' '+path);
  const r=e.record(g,m);check(r.cap.length===cap&&r.win===win,'fixture outcome '+e.n+' '+path+' '+r.why+' cap '+r.cap.length);
  check(same(g.b,b),'fixture source immutable');return r;
 }
 function oracle(e,b,f){
  const out=[],p=b[f];if(!p)return out;
  const x=f%e.n,y=Math.floor(f/e.n);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const inside=(x,y)=>x>=0&&y>=0&&x<e.n&&y<e.n;
   for(let step=1;inside(x+step*dx,y+step*dy);step++){
    const i=at(e,x+step*dx,y+step*dy);if(b[i])break;
    if(p===3||!e.restricted(i))out.push(i);
    if(e.magpie&&p===3)break;
   }
   if(e.berserk&&[3,4,5].includes(p)&&inside(x+2*dx,y+2*dy)){
    const over=at(e,x+dx,y+dy),to=at(e,x+2*dx,y+2*dy);
    if(!b[to]&&b[over]===(p===4?2:1)&&(p===3?(e.restricted(f)||e.restricted(to)):!e.restricted(to)))out.push(to);
   }
  }
  return out.sort((a,b)=>a-b);
 }
 for(const [mi,k] of modes.entries()){
  const e=Engine(k),n=e.n,m=n>>1;
  const before={checks,plies,games,finished,limits};
  check(e.initial().filter(p=>p===3).length===1,k+' exactly one king');
  // Repetition: build a real four-ply cycle in a sparse position, twice.
  for(const revision of [1,2]){
   const q=Engine(k,revision),b=Array(q.L).fill(0);b[at(q,2,2)]=3;b[at(q,n-2,n-2)]=1;
   let g=state(q,b,1);
   for(let i=0;i<2;i++)for(const [f,t] of [[[n-2,n-2],[n-3,n-2]],[[2,2],[2,1]],[[n-3,n-2],[n-2,n-2]],[[2,1],[2,2]]])g=q.record(g,[at(q,...f),at(q,...t)]);
   const loss=['historical','ardri','tawlbwrdd','berserk'].includes(k)||revision===2&&['brandubh','tablut','copenhagen'].includes(k);
   check(g.win===(loss?1:3)&&g.log.length===8&&q.repeatLoss===loss,k+' repetition revision '+revision);
   check(g.why===(loss?'Повторение: поражение белых':'Троекратное повторение'),k+' repetition reason');
  }
  // Normal captures, safe self-entry, king armed, and no diagonal capture.
  fixture(e,[[1,2,1],[2,2,2],[3,0,1],[m,m,3]],1,[[3,0],[3,2]],1);
  fixture(e,[[1,2,1],[3,2,1],[2,0,2],[m,m,3]],2,[[2,0],[2,2]],0);
  fixture(e,[[3,1,3],[2,2,1],[1,2,2],[n-2,n-2,1]],2,[[3,1],[3,2]],1);
  // King capture away from throne. In strong modes two pieces are not enough.
  fixture(e,[[1,2,1],[2,2,3],[3,0,1]],1,[[3,0],[3,2]],e.strong?0:1,e.strong?0:1);
  if(e.strong)fixture(e,[[1,2,1],[2,2,3],[2,1,1],[2,3,1],[3,0,1]],1,[[3,0],[3,2]],1,1);
  if(!e.throneless){
   fixture(e,[[m,m,3],[m-1,m,1],[m+1,m,1],[m,m+1,1],[m,0,1]],1,[[m,0],[m,m-1]],1,1);
   fixture(e,[[m,m-1,3],[m-1,m-1,1],[m+1,m-1,1],[m,0,1]],1,[[m,0],[m,m-2]],1,1);
   const b=Array(e.L).fill(0);b[at(e,m-2,m)]=1;b[at(e,1,1)]=3;check(!e.dest(b,at(e,m-2,m)).includes(e.T)&&e.dest(b,at(e,m-2,m)).includes(at(e,m+1,m)),k+' throne pass but not stop');
  }
  if(e.corner){fixture(e,[[0,1,3],[m,m,1]],2,[[0,1],[0,0]],0,2);fixture(e,[[1,0,2],[2,2,1],[m,m,3]],1,[[2,2],[2,0]],1)}
  else fixture(e,[[m,2,3],[1,m,1]],2,[[m,2],[m,0]],0,2);
  // Seeded complete games: both sides, legal paths, board conservation,
  // capture metadata, deterministic replay and terminal-state enforcement.
  const rng=seed(3000+mi);
  for(let game=0;game<16;game++){
   let g=e.start();const initial=g.b.slice();games++;
   for(let ply=0;ply<180&&!g.win;ply++){
    for(let f=0;f<e.L;f++)if(g.b[f])check(same([...e.dest(g.b,f)].sort((a,b)=>a-b),oracle(e,g.b,f)),k+' destination oracle '+ply+' '+f);
    const moves=e.moves(g.b,g.turn);check(moves.length>0,k+' nonterminal has moves');
    const m=moves[Math.floor(rng()*moves.length)],b=g.b.slice(),side=g.turn;
    const next=e.record(g,m),applied=e.apply(b,m);
    check(same(b,g.b)&&same(next.b,applied.b)&&same(next.cap,applied.cap),k+' atomic apply/record');
    check(next.turn===3-side&&next.log.length===g.log.length+1&&next.keys.length===g.keys.length+1,k+' turn/history');
    check(next.keys.at(-1)===next.b.join('')+next.turn,k+' position key');
    check(b.filter(Boolean).length-next.b.filter(Boolean).length===next.cap.length,k+' capture conservation');
    check(b.filter(p=>e.S[p]===side).length===next.b.filter(p=>e.S[p]===side).length,k+' own pieces preserved');
    check(next.b.every(p=>Number.isInteger(p)&&p>=0&&p<=(e.berserk?5:3)),k+' piece codes');
    check(next.b.filter(p=>p===3).length===(next.why==='Король захвачен'?0:1),k+' king conservation');
    plies++;g=next;
   }
   if(g.win){finished++;check((()=>{try{e.record(g,[0,1]);return false}catch{return true}})(),k+' terminal rejects moves')}else limits++;
   let q=e.start();for(const row of g.log)q=e.record(q,row.m);check(same(q,g),k+' exact replay');check(same(initial,e.initial()),k+' initial unchanged');
  }
  perMode[k]={checks:checks-before.checks,plies:plies-before.plies,games:games-before.games,finished:finished-before.finished,limits:limits-before.limits};
 }
 // Copenhagen: shieldwall in all rotations, king survives, gaps prevent capture.
 for(let rot=0;rot<4;rot++){
  const e=Engine('copenhagen'),transform=(x,y)=>{for(let j=0;j<rot;j++)[x,y]=[e.n-1-y,x];return [x,y]};
  const run=(king,gap)=>fixture(e,[[2,0,king?3:2],[3,0,2],[1,0,1],[2,1,1],[3,1,gap?0:1],[4,3,1],...(king?[[7,7,2]]:[[5,5,3]])].map(([x,y,p])=>[...transform(x,y),p]),1,[[4,3],[4,0]].map(([x,y])=>transform(x,y)),gap?0:king?1:2);
  run(false,false);run(true,false);run(false,true);
 }
 // Magpie user's final position: side gaps matter; C1/E1 alone do not catch D1.
 {const e=Engine('magpie'),b=['0000000','0000000','0000001','0000000','1000000','0100000','0013100'].join('').split('').map(Number);
  check(b.length===49,'Magpie fixture dimensions');
  const g=state(e,b,2);check(e.dest(b,45).includes(38),'D1 can move to D2');
 }
 return {checks,plies,games,finished,limits,perMode};
}

console.log(JSON.stringify(auditEngine(ctx.Engine),null,2));
