import {readFileSync} from 'node:fs';
import vm from 'node:vm';import assert from 'node:assert/strict';
const read=p=>readFileSync(p,'utf8'),src=read('www/index.html').match(/<script>([\s\S]*?)<\/script>/)[1],ctx=vm.createContext({console});
vm.runInContext(src.slice(0,src.indexOf('const $='))+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+'\nthis.api={Engine,puzzleEngine,puzzleState,expansionSearch,expandedGoal,expansionLayouts,FAMILY_MODES,familySizes,familyEngine,proceduralKey,puzzleCategory,reserve:EXPANDED_RESERVE};',ctx);
const a=ctx.api,keys=new Set(),ids=new Set(),motifs=new Set(),counts={};
assert.equal(a.reserve.length,600,'Balanced reserve must contain exactly 600 puzzles');
{
 const quotas={2:360,3:180,4:42,5:18};assert.equal(a.reserve.length,600);
 for(const [depth,count] of Object.entries(quotas))assert.equal(a.reserve.filter(p=>p.depth===Number(depth)).length,count,'Reserve quota at depth '+depth);
}
assert.equal(a.expansionLayouts(a.FAMILY_MODES,a.familySizes,a.familyEngine).length,15);
for(const p of a.reserve){
 assert(!keys.has(p.key));keys.add(p.key);assert(p.id&&!ids.has(p.id),'Duplicate or missing puzzle ID');ids.add(p.id);assert(p.motif&&!motifs.has(p.motif),'Duplicate or missing motif');motifs.add(p.motif);assert.equal(p.key,a.proceduralKey(p));assert([2,3,4,5].includes(p.depth));assert(a.familySizes(p.mode).includes(Math.sqrt(p.board.length)));
 const e=a.puzzleEngine(a.Engine,p),g=a.puzzleState(p,e),solver=a.expansionSearch(e,p.turn,p.goal,{work:2000000,ms:12000});
 assert.equal(JSON.stringify(e.config),JSON.stringify(a.familyEngine(p.mode,e.n).config));
 if(p.goal.kind!=='hold')assert(!solver.exists(g,p.depth-1));
 const exact=solver.solutions(g,p.depth);assert.equal(exact.map(m=>m.join()).sort().join('|'),p.solutions.map(m=>m.join()).sort().join('|'));
 function walk(g,left,sols,tree){for(const m of sols){const q=e.record(g,m),b=tree[m.join()];assert(b);
  if(a.expandedGoal(e,q,p.turn,p.goal)){assert(b.done);continue}
  assert(e.moves(q.b,q.turn).some(r=>r.join()===b.reply.join()));const z=e.record(q,b.reply);
  if(a.expandedGoal(e,z,p.turn,p.goal)){assert.equal(b.solutions.length,0);continue}
  assert(left>1&&!z.win);const next=solver.solutions(z,left-1);assert.equal(next.map(m=>m.join()).sort().join('|'),b.solutions.map(m=>m.join()).sort().join('|'));walk(z,left-1,b.solutions,b.tree)
 }}walk(g,p.depth,p.solutions,p.tree);const k=a.puzzleCategory(p)+'/'+p.depth+'/'+p.goal.kind;counts[k]=(counts[k]||0)+1;
}
assert(a.reserve.some(p=>a.puzzleCategory(p)==='black'),'black reserve');assert(a.reserve.some(p=>a.puzzleCategory(p)==='guard'),'white defender reserve');assert(a.reserve.some(p=>p.goal.kind==='material'));assert(a.reserve.some(p=>p.goal.kind==='hold'));console.log(JSON.stringify({expandedVerified:a.reserve.length,counts}));

// Shared rating + calendar regressions, independent of platform and network.
const rankSrc=read('www/procedural-ui.js');
vm.runInContext(['tactics-small','tactics-large','tactics-extra','procedural-reserve','win-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+'\n'+rankSrc.slice(rankSrc.indexOf('const ENDLESS_RESERVE'),rankSrc.indexOf('function readProcedural'))+'\n'+rankSrc.slice(rankSrc.indexOf('// Fixed schedule v1'),rankSrc.indexOf('function dailyActivityRows'))+'\nlet proceduralStore={progress:{},ledger:{},restartIds:[],legacyIds:[]};function saveProcedural(){};this.rankTest={trainingReserve,isWinPuzzle,royalPuzzle,rankedChoose,royalDays:ROYAL_DAYS,studyStart:20822,reserve:ENDLESS_RESERVE,puzzleDifficulty,puzzleBaseDifficulty,dailyPuzzleFor,dailyPuzzleDifficulty,normalizePuzzleSnapshot,calibrationStart,calibrationFinish,store:proceduralStore,setSnapshot(v){puzzleSnapshot=normalizePuzzleSnapshot(v)},start:DAILY_ELO_START,ids:DAILY_ELO_IDS,ratings:DAILY_ELO_RATINGS};',ctx);
const rt=ctx.rankTest;assert.equal(rt.ids.length,84);assert.equal(new Set(rt.ids).size,84);
for(let i=0;i<84;i++){const p=rt.dailyPuzzleFor(rt.start+i);assert.equal(p.id,rt.ids[i]);assert.equal(rt.puzzleBaseDifficulty(p),rt.ratings[i]);if(i%7)assert(rt.ratings[i]>rt.ratings[i-1])}
assert(rt.ids.some((id,i)=>i%7&&rt.dailyPuzzleFor(rt.start+i).depth<rt.dailyPuzzleFor(rt.start+i-1).depth));
const first=rt.dailyPuzzleFor(rt.start),session={procedural:true,p:first,ratedEligible:true,ratingBefore:1000};
rt.calibrationStart(session);rt.calibrationFinish(session,'failed');assert.equal(rt.store.progress['calibration-'+first.id].outcome,'failed');
const replay={...session,calibrationAt:undefined};rt.calibrationStart(replay);rt.calibrationFinish(replay,'solved');assert.equal(rt.store.progress['calibration-'+first.id].outcome,'failed');
const second=rt.dailyPuzzleFor(rt.start+1),assisted={procedural:true,p:second,ratedEligible:true,ratingBefore:1000,assisted:true};rt.calibrationStart(assisted);rt.calibrationFinish(assisted,'solved');assert.equal(rt.store.progress['calibration-'+second.id].outcome,'excluded');
rt.setSnapshot({ratings:{[first.id]:1300},calendar:{[rt.start+84]:{id:first.id,rating:1300}}});assert.equal(rt.puzzleDifficulty(first),1300);assert.equal(rt.dailyPuzzleDifficulty(rt.start,first),rt.ratings[0]);assert.equal(rt.dailyPuzzleFor(rt.start+84).id,first.id);assert.equal(rt.dailyPuzzleDifficulty(rt.start+84,first),1300);console.log('Shared calibration and fixed daily Elo calendar passed');

// The player is only ever asked to win, in all four families and for both sides.
// Exact proofs of these positions run in scripts/daily.mjs --verify.
{
 const bank=rt.trainingReserve(),days=rt.royalDays.slice(rt.studyStart-20805).map(rt.royalPuzzle);
 for(const [name,list,share] of [['training',bank,.2],['daily',days,.2]]){
  assert(list.every(p=>p.goal.kind==='force'&&p.depth>=2&&p.depth<=4&&rt.isWinPuzzle(p)),name+' goals');
  for(const mode of a.FAMILY_MODES)assert(list.filter(p=>p.mode===mode).length>=share*list.length,name+' '+mode);
  for(const side of [1,2])assert(list.filter(p=>p.turn===side).length>=.35*list.length,name+' side '+side);
 }
 assert(!rt.isWinPuzzle({goal:{kind:'material'}})&&!rt.isWinPuzzle({goal:{kind:'hold'}}));
 assert(/request:\{depth,category,kind:'force'/.test(rankSrc),'Positions made on the device must be wins too');
 // A run of training puzzles changes family instead of staying on one board.
 const seen=[],modes=[];for(let i=0;i<40;i++){const c=rt.rankedChoose(bank,seen,new Set(),1000,(i*.37)%1,seen.at(-1));assert(!c.review);seen.push(c.puzzle.key);modes.push(c.puzzle.mode)}
 assert(modes.every((m,i)=>i<1||m!==modes[i-1]),'Same family twice in a row');
 console.log(JSON.stringify({training:bank.length,daily:days.length,onlyWins:true}));
}
