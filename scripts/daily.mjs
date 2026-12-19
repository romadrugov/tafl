import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8'),ui='www/procedural-ui.js',source=read(ui);
const engine=read('www/index.html').split('<script>')[1].split('const $=')[0];
const {Engine,bank,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating}=vm.runInThisContext(
 engine+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+
 '\n'+source.slice(source.indexOf('function estimatePuzzleRating'),source.indexOf('function puzzleBaseDifficulty'))+
 '\n;({Engine,bank:EXPANDED_RESERVE,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating})');
const {royalPuzzle,ROYAL_DAYS,ROYAL_START}=vm.runInThisContext(source.slice(source.indexOf('const ROYAL_START'),source.indexOf('const royalCache'))+';({royalPuzzle,ROYAL_DAYS,ROYAL_START})');
// For new Brandubh studies only. From a fresh board the third repetition
// cannot happen in seven plies. Include immobilisation and encirclement.
function inspect(board,side,depth){
 const e=Engine({...Engine('brandubh',2).config,initialBoard:board,firstTurn:side,boardSize:Math.sqrt(board.length)},2),start=e.start(),opp=3-side;
 const has=(b,s)=>b.some((v,i)=>e.S[v]===s&&e.dest(b,i).length);
 const step=(b,m,s)=>{const r=e.apply(b,m);if(!r.win&&!has(r.b,3-s))r.win=s;return r};
 const cache=new Map();
 let budget=2500000;
 function search(b,d){
  if(--budget<0)throw Error('limit');
  const key=d+b.join('');
  if(cache.has(key))return cache.get(key);
  const result=solve(b,d);cache.set(key,result);return result;
 }
 // null: no forced win. false: wins but unsuitable for unique hints.
 function solve(b,d){
  let found=null;
  outer:for(const m of e.moves(b,side)){
   const q=step(b,m,side);
   let candidate=false;
   if(q.win){
    if(q.win!==side)continue;
    if(side===1?!q.b.includes(3):e.goal(q.b.indexOf(3)))candidate={line:[m],vary:false,short:false,width:0};
   }else{
    if(d===1)continue;
    let valid=true;const replies=[];
    for(const r of e.moves(q.b,opp)){
     const z=step(q.b,r,opp);
     if(z.win===opp)continue outer;
     const child=z.win?false:search(z.b,d-1);
     if(child===null)continue outer;
     if(!child)valid=false;
     else replies.push({r,child,caps:z.cap.length,board:z.b});
    }
    if(valid&&replies.length){
     const len=Math.max(...replies.map(x=>x.child.line.length));
     const longest=replies.filter(x=>x.child.line.length===len);
     const count=new Map();
     for(const x of longest){const k=x.child.line[0].join();count.set(k,1+(count.get(k)||0))}
     if(side===2)for(const x of longest)x.check=e.moves(x.board,opp).some(a=>step(x.board,a,opp).win===opp);
     const weight=x=>1000*Number(!!x.check)+100*x.caps+10*x.child.width-count.get(x.child.line[0].join())/longest.length;
     longest.sort((a,b)=>weight(b)-weight(a));
     const {r,child}=longest[0];
     candidate={line:[m,r,...child.line],vary:count.size>1||child.vary,short:replies.some(x=>x.child.short||x.child.line.length!==len),width:Math.max(count.size,child.width)};
    }
   }
   if(found!==null||candidate===false)return false;
   found=candidate;
  }
  return found;
 }
 const x=search(start.b,depth);
 if(!x||x.line.length!==2*depth-1)return;
 return x;
}
function analyze(row,i){
 const p=royalPuzzle(row),e=Engine(p.config||p.mode,2),g=puzzleState(p,e),opp=3-g.turn;
 const act=(q,m)=>{
 const r=e.apply(q.b,m),turn=3-q.turn;
 if(!r.win&&!r.b.some((v,i)=>e.S[v]===turn&&e.dest(r.b,i).length))r.win=q.turn;
 return {b:r.b,turn,win:r.win};
 };
 const king=g.b.indexOf(3),dist=(a,b)=>Math.abs(a%e.n-b%e.n)+Math.abs(Math.floor(a/e.n)-Math.floor(b/e.n));
 const priority=m=>g.turn===2?dist(m.at(-1),king):(m[0]===king?-1:0);
 function danger(q){
  const attacks=e.moves(q.b,opp).sort((a,b)=>priority(a)-priority(b));
  let inTwo=false;
  for(const a of attacks){
   const z=act(q,a);
   if(z.win===opp)return 1;
   if(z.win||inTwo)continue;
   const replies=e.moves(z.b,g.turn).sort((a,b)=>priority(a)-priority(b));
   inTwo=replies.length>0&&replies.every(r=>{
    const t=act(z,r);
    if(t.win)return t.win===opp;
    return e.moves(t.b,opp).some(b=>act(t,b).win===opp);
   });
  }
  return inTwo?2:0;
 }
 const counts=[0,0,0],safe=[];
 for(const m of e.moves(g.b,g.turn)){
  if(m.join()===row[2][0].join())continue;
  const q=act(g,m),d=q.win?Number(q.win===opp):danger(q);
  counts[d]++;if(!d&&g.b[m[0]]===3)safe.push(m);
 }
 return {i,counts,safe};
}
function playable(b){
 const n=Math.sqrt(b.length),max={7:8,9:16,11:24}[n],k=b.indexOf('3');
 if(!max||!/^[0123]+$/.test(b)||k<0||b.lastIndexOf('3')!==k||[0,n-1,b.length-n,b.length-1].some(i=>b[i]!=='0')||'12'.includes(b[(b.length-1)/2])||b.split('1').length-1>max||b.split('2').length-1>max/2)return false;
 if(k%n&&k%n!==n-1&&k>=n&&k<b.length-n&&[-1,1,n,-n].every(j=>b[k+j]==='1'))return false;
 const seen=new Set([...b].flatMap((v,i)=>v==='2'||v==='3'?[i]:[]));
 for(const i of seen){
  if(! (i%n)||i%n===n-1||i<n||i>=b.length-n)return true;
  for(const j of [-1,1,n,-n])if(b[i+j]!=='1')seen.add(i+j);
 }
 return false;
}
function traps(e,b,s,correct){
 let count=0;
 const wins=z=>e.moves(z,s).some(m=>e.apply(z,m).win===s);
 for(const m of e.moves(b,s)){
  if(m.join()===correct.join())continue;
  const z=e.apply(b,m);if(z.win||!wins(z.b))continue;
  let blocks=0;
  for(const r of e.moves(z.b,3-s)){
   const t=e.apply(z.b,r);if(t.win===3-s){blocks=4;break}
   if(!wins(t.b)&&++blocks>3)break;
  }
  if(blocks>0&&blocks<=3)count++;
 }
 return count;
}
function metrics(row){
 const [n,o,t]=analyze(row).counts,total=n+o+t;
 return {total,p:(o+t)/total,t:t/total};
}
function study(b,side,depth,d){
 if(!playable(b)||depth!==(d>=4?3:2))return;
 const x=inspect(b,side,depth);
 if(!x||d>=5&&!x.vary)return;
 const L=x.line,row=['study',b,L,0],m=metrics(row);
 if(m.total<6||m.p<[0,.2,.4,.6,.75,.85,.85][d]||d>=4&&m.t<.08)return;
 let score=750+(side===1?400:450)*m.p+300*m.t+75*x.vary;
 if(d>=4){
  const e=Engine(royalPuzzle(row).config,2),start=e.start().b,q=e.apply(start,L[0]).b,rs=e.moves(q,3-side);
  let second,z;
  // A fixed plan is allowed only on weekdays. Seek counterplay on move two.
  for(const r of !x.vary&&!x.short?rs:[L[1]]){
   const t=e.apply(q,r);
   if(!x.vary&&!t.cap.length&&!e.moves(t.b,3-side).some(a=>e.apply(t.b,a).win===3-side))continue;
   const g=metrics(['study',t.b.join(''),L.slice(2),0]);
   if(g.total>=6&&g.p>=.78){second=g;z=t.b;L[1]=r;break}
  }
  if(!second)return;
  score=1050+300*m.p+150*m.t+150*second.p+50*second.t;
  if(d>=5){
   if(rs.length<2||second.t<.5||d===6&&m.p<.95&&Math.min(m.p,second.p)<.9)return;
   const first=traps(e,start,side,L[0]),next=traps(e,z,side,L[2]);
   if(first<1||next<2)return;
   const after=e.apply(z,L[2]).b,ends=new Set();let best=-1;
   for(const r of e.moves(after,3-side)){
    const t=e.apply(after,r),wins=e.moves(t.b,side).filter(a=>e.apply(t.b,a).win===side);
    if(t.win||wins.length!==1)return;
    ends.add(wins[0].join());
    const value=10*Number(e.moves(t.b,3-side).some(a=>e.apply(t.b,a).win===3-side))+t.cap.length;
    if(value>best){best=value;L[3]=r;L[4]=wins[0]}
   }
   if(ends.size<2)return;
   score=1150+250*m.p+200*second.p+40*Math.min(first,4)+35*Math.min(next,3)+20*Math.min(ends.size,4);
   if(Math.min(m.p,second.p)>=.9&&next>=4)score+=150;
  }
 }
 row[3]=25*Math.round(score/25);return row;
}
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

const verify=process.argv.includes('--verify'),today=Math.floor(Date.now()/86400000);
if(!verify&&ROYAL_START+ROYAL_DAYS.length>today+56&&!process.argv.includes('--force'))process.exit();
const keys=new Set(),colors=[];
function accept(row,i){
 const p=royalPuzzle(row),d=(ROYAL_START+i+3)%7;
 if(keys.has(p.key)||i&&d&&row[3]<=ROYAL_DAYS[i-1][3]||i>2&&colors.at(-1)===p.turn&&colors.at(-2)===p.turn)throw Error('Calendar order or repeat '+i);
 colors.push(p.turn);keys.add(p.key);
 if(d===6&&i>=6&&![3,4].includes(colors.slice(-7).filter(x=>x===1).length))throw Error('Week balance '+i);
 if(verify&&(i===1||i===2)){
  const {picks,benchmarks}=JSON.parse(read('scripts/weekend/report.json'));
  const proof=proveTrial(benchmarks[picks[i-1]].raw);
  if(!proof||!proof.stages.every(t=>t.near&&t.cover<t.decoys)||JSON.stringify(proof.row.slice(0,3))!==JSON.stringify(row.slice(0,3)))throw Error('Trial proof '+i);
 }else if(verify&&i&&JSON.stringify(study(row[1],p.turn,p.depth,d))!==JSON.stringify(row))throw Error('Invalid study '+i);
}
ROYAL_DAYS.forEach(accept);
if((ROYAL_START+ROYAL_DAYS.length+3)%7)throw Error('Incomplete week');
if(verify){console.log('Verified',colors.length,'calendar entries');process.exit()}
const rand=proceduralSeed(ROYAL_START+colors.length),pick=a=>a[Math.floor(rand()*a.length)];
// Append a complete week only. Reprove mutations, refusing weaker substitutes.
const pattern=colors.filter(x=>x===1).length*2>colors.length?'2212211':'2121211';
for(let d=0;d<7;d++){
 const side=+pattern[d],bases=ROYAL_DAYS.filter((r,i)=>i>2&&(ROYAL_START+i+3)%7===d&&royalPuzzle(r).turn===side);
 let row;
 for(let attempt=0;attempt<1500&&!row;attempt++){
  const base=pick(bases),b=[...base[1]],f=pick(b.flatMap((v,i)=>'12'.includes(v)?[i]:[])),t=Math.floor(rand()*b.length);
  if(b[t]!=='0')continue;
  b[t]=b[f];b[f]='0';
  const board=b.join(''),depth=(base[2].length+1)/2;
  let r;
  try{r=study(board,side,depth,d)}catch(err){if(err.message==='limit')continue;throw err}
  if(r&&!keys.has(royalPuzzle(r).key)&&(!d||r[3]>ROYAL_DAYS.at(-1)[3])&&r[3]<=[875,1025,1300,1425,1700,1875,2050][d])row=r;
 }
 if(!row)throw Error('No proven study for weekday '+d);
 accept(row,colors.length);ROYAL_DAYS.push(row);
}
writeFileSync(ui,source.replace(/const ROYAL_DAYS=.*;/,'const ROYAL_DAYS='+JSON.stringify(ROYAL_DAYS)+';'));
writeFileSync('www/index.html',read('www/index.html').replace(/procedural-ui\.js\?royal=\d+/,'procedural-ui.js?royal='+(5000+ROYAL_DAYS.length)));
console.log('Extended daily calendar to',ROYAL_DAYS.length);
