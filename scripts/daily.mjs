// Daily calendar and training bank. Every position is "win in N moves".
//   node scripts/daily.mjs                 append weeks when under 56 days are left
//   node scripts/daily.mjs --verify        prove the calendar and the training bank
//   node scripts/daily.mjs --rebuild DIR   rebuild both from mined candidates (*.jsonl)
// Weeks: the four families take turns day by day, ratings rise from Monday to Sunday.
import {readFileSync,writeFileSync,readdirSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {availableParallelism,tmpdir} from 'node:os';
import {join} from 'node:path';
import {loadGame,proveStudy} from './puzzles/prove.mjs';

const game=loadGame(),{ROYAL_DAYS,ROYAL_START,WIN_RESERVE,FAMILY_MODES}=game;
// 4 January 2027, a Monday. Earlier dates were already played and stay as they were.
const STUDY_START=20822,FIRST=STUDY_START-ROYAL_START,TARGETS=[850,925,1000,1075,1200,1275,1400],BANK_PER_FAMILY=200;
const familyOf=i=>FAMILY_MODES[(i-FIRST)%4];
if(!isMainThread){
 for(const [name,row] of workerData){
  try{const p=FAMILY_MODES.includes(row[0])?game.studyPuzzle(row):game.royalPuzzle(row);proveStudy(game,p)}catch(err){parentPort.postMessage(name+': '+err.message)}
 }
 process.exit();
}
// Returns the names of the rows that failed the exact proof.
async function proofs(jobs){
 const n=Math.min(availableParallelism(),jobs.length)||1,failed=[],parts=Array.from({length:n},()=>[]);
 // Larger boards and deeper wins take longest, so deal them out evenly.
 const cost=([,r])=>r.length===4&&FAMILY_MODES.includes(r[0])?r[1].length*20**game.studyPuzzle(r).depth:0;
 jobs.map(j=>[cost(j),j]).sort((a,b)=>b[0]-a[0]).forEach(([,j],i)=>parts[i%n].push(j));
 await Promise.all(parts.map(part=>new Promise((done,reject)=>{const w=new Worker(new URL(import.meta.url),{workerData:part});w.on('message',m=>failed.push(m));w.on('error',reject);w.on('exit',c=>c?reject(Error('Proof worker '+c)):done())})));
 return failed;
}
function checkCalendar(days,bank){
 const keys=new Set(),fail=(why,i)=>{throw Error(why+' '+i)};
 if((ROYAL_START+days.length+3)%7)fail('Incomplete week',days.length);
 let run=0,last=0;
 days.forEach((row,i)=>{
  const p=game.royalPuzzle(row);if(keys.has(p.key))fail('Repeated position',i);keys.add(p.key);
  if(i<FIRST)return;
  if(row[0]!==familyOf(i))fail('Family order',i);
  if((i-FIRST)%7&&row[3]<=days[i-1][3])fail('Difficulty order',i);
  run=p.turn===last?run+1:1;last=p.turn;if(run>3)fail('Same side too long',i);
 });
 const ids=new Set();
 for(const row of bank){const p=game.studyPuzzle(row);if(keys.has(p.key)||ids.has(p.id))fail('Repeated training position',p.id);ids.add(p.id)}
}
// Estimate, not calibrated Elo: length, tempting near misses, different answers
// to different defences, an enemy threat on the board, a helper instead of the king.
function rate(c){
 const [near,distinct,quiet,counter,king]=c.f[0],later=c.f.slice(1,-1).reduce((s,f)=>s+Math.min(4,f[0]),0);
 const r={2:800,3:1125,4:1425}[c.depth]+50*Math.min(near,6)+40*Math.min(later,4)+30*Math.min(Math.max(0,distinct-2),4)+50*counter+30*quiet+10*(c.n-7)+(c.turn===1?40:king?0:90)-40*(c.tree.length-1);
 return 25*Math.round(r/25);
}
const plain=c=>c.turn===2&&c.f[0][4]&&!c.f[0][0]&&!c.f[0][3]&&c.depth===2;
function candidates(dir,used){
 const list=[],seen=new Set(used);
 for(const f of readdirSync(dir).filter(f=>f.endsWith('.jsonl')).sort())for(const line of readFileSync(join(dir,f),'utf8').split('\n')){
  if(!line.endsWith('}'))continue;
  const c=JSON.parse(line);if(c.depth>(c.n>7?3:4))continue;// longer proofs on large boards take minutes
  const row=[c.mode,c.board,c.tree,rate(c)],p=game.studyPuzzle(row);
  if(seen.has(p.key))continue;seen.add(p.key);list.push({...c,row,rating:row[3],motif:p.motif,file:f});
 }
 return list;
}
const takenGames=new Set(),takenMotifs=new Set();
const free=c=>!takenGames.has(c.file+c.game)&&!takenMotifs.has(c.motif);
const take=c=>{takenGames.add(c.file+c.game);takenMotifs.add(c.motif);return c.row};
function addWeek(days,pool){
 const added=[];
 for(let d=0;d<7;d++){
  const i=days.length,mode=familyOf(i),before=d?days[i-1][3]:0,sides=days.slice(-3).map(r=>game.royalPuzzle(r).turn);
  const fits=pool.filter(c=>c.mode===mode&&c.n===game.FAMILY_DEFAULT[mode]&&c.rating>before&&c.rating<(TARGETS[d+1]??9999)&&free(c)&&!(sides.length===3&&sides.every(s=>s===c.turn))&&(d<2||!plain(c)));
  // Stay near the day's target, prefer the side that has played less, then the longer win.
  const want=(((i-FIRST)>>2)+i)%2+1,score=c=>Math.abs(c.rating-TARGETS[d])+(c.turn===want?0:90)-(d>3?20*c.depth:0);
  let best=null;for(const c of fits)if(!best||score(c)<score(best))best=c;
  if(!best)throw Error('No candidate for '+mode+' on weekday '+d);
  take(best);days.push(best.row);added.push(best);
 }
 return added;
}
// Choose, prove what was chosen, drop what failed and choose again until all is proved.
async function provenChoice(pool,choose){
 const known=new Set(ROYAL_DAYS),proved=new Set();
 for(;;){
  takenGames.clear();takenMotifs.clear();
  const result=choose(pool),rows=[...result.days,...result.bank].filter(r=>!known.has(r)&&!proved.has(r));
  if(!rows.length)return result;
  const failed=new Set((await proofs(rows.map((r,i)=>['row '+i,r]))).map(f=>rows[+f.split(/[ :]/)[1]]));
  for(const r of rows)if(!failed.has(r))proved.add(r);
  console.log('Proved',rows.length-failed.size,'rejected',failed.size);
  pool=pool.filter(c=>!failed.has(c.row));
 }
}
function save(days,bank){
 const ui='www/procedural-ui.js',index='www/index.html',old=readFileSync(ui,'utf8');
 writeFileSync(ui,old.replace(/const ROYAL_DAYS=.*;/,()=>'const ROYAL_DAYS='+JSON.stringify(days)+';'));
 writeFileSync(index,readFileSync(index,'utf8').replace(/procedural-ui\.js\?royal=\d+/,'procedural-ui.js?royal='+(7000+days.length)));
 if(bank)writeFileSync('www/win-reserve.js','// Training bank: [family, board, winning tree, rating]. Built and proved by scripts/daily.mjs.\nconst WIN_RESERVE='+JSON.stringify(bank)+';\n');
}
const bankJobs=rows=>rows.map((r,i)=>['bank '+i,r]),dayJobs=(rows,from=0)=>rows.map((r,i)=>['day '+(i+from),r]);

if(process.argv.includes('--verify')){
 checkCalendar(ROYAL_DAYS,WIN_RESERVE);
 const failed=await proofs([...dayJobs(ROYAL_DAYS),...bankJobs(WIN_RESERVE)]);
 if(failed.length)throw Error('Unproved puzzles:\n'+failed.join('\n'));
 console.log('Verified',ROYAL_DAYS.length,'calendar entries and',WIN_RESERVE.length,'training positions');
}else if(process.argv.includes('--rebuild')){
 const dir=process.argv[process.argv.indexOf('--rebuild')+1],kept=ROYAL_DAYS.slice(0,FIRST);
 const {days,bank}=await provenChoice(candidates(dir,kept.map(r=>game.royalPuzzle(r).key)),pool=>{
  const days=kept.slice(),bank=[];for(let w=0;w<50;w++)addWeek(days,pool);
 for(const mode of FAMILY_MODES){
  const rows=[];
  // Attackers and defenders by turns, spread over the whole range of difficulty.
  for(let k=0;k<BANK_PER_FAMILY;k++){
   const side=k%2+1,target=850+(k*37%100)*9;let best=null,score=0;
   for(const pass of [side,3-side]){for(const c of pool){if(c.mode!==mode||c.turn!==pass||!free(c)||plain(c)&&k%10)continue;
    const s=Math.abs(c.rating-target)+(c.n===game.FAMILY_DEFAULT[mode]?0:60)-10*c.depth;if(!best||s<score){best=c;score=s}}if(best)break}
   if(!best)break;rows.push(take(best));
  }
  bank.push(...rows);
 }
  return {days,bank};
 });
 checkCalendar(days,bank);save(days,bank);
 console.log('Calendar',days.length,'training',bank.length);
}else{
 const today=Math.floor(Date.now()/86400000);
 if(ROYAL_START+ROYAL_DAYS.length>today+56&&!process.argv.includes('--force'))process.exit();
 const dir=mkdtempSync(join(tmpdir(),'tafl-'));
 try{
  execFileSync('g++',['-O3','scripts/puzzles/mine.cpp','-o',join(dir,'mine')]);
  const run=promisify(execFile);
  await Promise.all(FAMILY_MODES.map(async(mode,i)=>{
   const n=game.FAMILY_DEFAULT[mode],{stdout}=await run(join(dir,'mine'),[mode,String(n),game.familyEngine(mode,n).config.initialBoard,String(today*10+i),'420',n===7?'4':'3','0.85'],{maxBuffer:1e9});
   writeFileSync(join(dir,mode+'.jsonl'),stdout);
  }));
  const old=ROYAL_DAYS.slice(FIRST).map(r=>game.royalPuzzle(r).motif);
  const {days}=await provenChoice(candidates(dir,[...ROYAL_DAYS.map(r=>game.royalPuzzle(r).key),...WIN_RESERVE.map(r=>game.studyPuzzle(r).key)]),pool=>{
   const days=ROYAL_DAYS.slice();for(const m of old)takenMotifs.add(m);addWeek(days,pool);return {days,bank:[]};
  });
  checkCalendar(days,WIN_RESERVE);save(days);console.log('Extended daily calendar to',days.length);
 }finally{rmSync(dir,{recursive:true,force:true})}
}
