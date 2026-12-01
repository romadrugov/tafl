import {readFileSync} from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const src=readFileSync('www/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];const ctx=vm.createContext({console});vm.runInContext(src.slice(0,src.indexOf('const $='))+'\nthis.Engine=Engine;',ctx);

function compatibilitySignature(Engine,mode,revision){
 const e=Engine(mode,revision),roundtrip=Engine(JSON.parse(JSON.stringify(e.config||{})),revision);
 // Roundtrip is optional for the 0.14.1 baseline; caller supplies a wrapper.
 let hash=2166136261,plies=0,positions=0,choices=0,seed=0x7142+revision;
 function feed(x){const s=JSON.stringify(x);for(let i=0;i<s.length;i++){hash^=s.charCodeAt(i);hash=Math.imul(hash,16777619)>>>0}}
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 feed([e.n,e.initial(),e.repeatLoss]);
 for(let game=0;game<3;game++){
  let g=e.start(),q=roundtrip.start();feed(g);
  for(let ply=0;ply<70&&!g.win;ply++){
   const legal=e.moves(g.b,g.turn),other=roundtrip.moves(q.b,q.turn);
   if(JSON.stringify(legal)!==JSON.stringify(other))throw Error('Config roundtrip moves '+mode);
   feed(legal);positions++;choices+=legal.length;
   for(const m of legal.slice(0,4))feed(e.apply(g.b,m));
   const m=legal[Math.floor(rng()*legal.length)];g=e.record(g,m);q=roundtrip.record(q,m);
   if(JSON.stringify(g)!==JSON.stringify(q))throw Error('Config roundtrip record '+mode);
   feed([g.b,g.turn,g.win,g.why,g.cap,g.last]);plies++;
  }
 }
 return {hash:hash.toString(16).padStart(8,'0'),plies,positions,choices};
}

function customTests(Engine){
 const check=(ok,msg)=>{if(!ok)throw Error('Custom config: '+msg)};
 const make=(n,coords,extra={})=>{const b=Array(n*n).fill(0);for(const [x,y,p] of coords)b[y*n+x]=p;return {schemaVersion:1,boardSize:n,initialBoard:b,...extra}};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 // Arbitrary interior escape and multiple thrones survive JSON and worker transport.
 const custom=Engine(make(5,[[2,2,3],[1,0,1]],{escapeSquares:[7,23],throneSquares:[6,18],restrictedCorners:true,firstTurn:2,encirclement:false}));
 check(custom.goal(7)&&custom.goal(23)&&!custom.goal(0)&&custom.isThrone(6)&&custom.isThrone(18)&&!custom.isThrone(12),'explicit special squares');
 check(custom.record(custom.start(),[12,7]).win===2,'interior escape');
 check(Engine(JSON.parse(JSON.stringify(custom.config))).isThrone(18),'special squares roundtrip');
 // Starting on a restricted square is legal in explicit custom layouts, but returning is not.
 for(const p of [1,2,4,5])for(const cell of [6,7])for(const restrictedCorners of [true,false]){
  const b=Array(25).fill(0);b[16]=3;b[23]=1;b[cell]=p;
  const e=Engine({schemaVersion:1,boardSize:5,initialBoard:b,escapeSquares:[6],throneSquares:[7],restrictedCorners,officers:p>=4,encirclement:false,firstTurn:p===1||p===4?1:2});
  const to=cell+5;check(e.start().b[cell]===p&&e.dest(e.initial(),cell).includes(to),'occupied special square departure '+p+'/'+cell);
  const r=e.record(e.start(),[cell,to]);check(r.b[to]===p&&r.b[cell]===0,'legal departure');
  check(e.dest(r.b,to).includes(cell)===(cell===6&&!restrictedCorners),'return restriction');
  check(Engine(JSON.parse(JSON.stringify(e.config))).start().b[cell]===p,'occupied special square JSON roundtrip');
 }
 const occupied=Engine(make(5,[[1,4,3],[2,2,2],[1,2,1],[3,0,1]],{escapeSquares:[0],throneSquares:[12],encirclement:false}));
 check(occupied.record(occupied.start(),[3,13]).cap.includes(12),'capture soldier on occupied throne');
 for(const occupant of [0,1,2]){
  const b=Array(25).fill(0);b[12]=3;b[7]=occupant;b[11]=b[13]=b[22]=1;
  const e=Engine({schemaVersion:1,boardSize:5,initialBoard:b,escapeSquares:[0],throneSquares:[7],encirclement:false});
  const r=e.record(e.start(),[22,17]);check((r.win===1)===(occupant!==2),'occupied throne is not hostile when occupied by defender');
 }
 const kingOnExit=make(5,[[2,2,3],[1,0,1]],{escapeSquares:[12],throneSquares:[]});let rejectedKing=false;try{Engine(kingOnExit)}catch{rejectedKing=true}check(rejectedKing,'king on exit still rejected');
 // Special pieces work with arbitrary explicit exits, even with a weak or step-moving king.
 const officer=Engine(make(5,[[0,0,3],[1,1,4],[2,1,2],[1,3,5],[2,3,1]],{escapeSquares:[14],throneSquares:[],restrictedCorners:false,officers:true,kingMovement:'step',encirclement:false}));
 check(officer.dest(officer.initial(),6).includes(8)&&officer.apply(officer.initial(),[6,8]).b[7]===2,'commander jump without capture');
 check(officer.dest(officer.initial(),16).includes(18)&&officer.apply(officer.initial(),[16,18]).cap.includes(17),'knight jump with capture');
 check(Engine(JSON.parse(JSON.stringify(officer.config))).officers,'officer config roundtrip');
 // Different setup and board size, edge escape, no throne, white starts.
 const x=make(5,[[2,2,3],[1,1,2],[3,1,1],[4,3,1]],{escape:'edge',throne:false,restrictedCorners:false,firstTurn:2});
 const e=Engine(x),start=e.start();check(e.n===5&&e.startA===2&&e.startW===1&&start.turn===2,'custom size, counts and first turn');
 check(!e.restricted(e.T)&&e.goal(1)&&e.name(24)==='E1','custom squares');
 x.initialBoard[12]=0;check(e.initial()[12]===3,'input copy');const b=e.initial();b[12]=0;check(e.initial()[12]===3,'initial board copy');check(Object.isFrozen(e.config),'immutable config');
 check(e.record(start,[12,2]).win===2,'edge escape');
 const step=Engine({...e.config,kingMovement:'step'});check(step.dest(step.initial(),12).length===4,'one-square king movement');
 const large=Engine(make(13,[[6,6,3],[3,3,1],[7,7,2]],{kingCapture:'strong'}));check(large.n===13&&large.name(168)==='M1'&&large.moves(large.initial(),1).length>0,'13x13');
 // Strong and weak captures with identical starting position.
 const c=make(7,[[2,2,3],[1,2,1],[3,0,1]],{encirclement:false});const weak=Engine(c),strong=Engine({...c,kingCapture:'strong'});check(weak.record(weak.start(),[3,17]).win===1&&!strong.record(strong.start(),[3,17]).win,'king strength independent');
 // Independent capture chain: two ordinary captures in one turn, no officers.
 const chain=Engine(make(7,[[1,2,2],[3,2,1],[4,2,2],[2,4,1],[2,5,2],[5,5,3],[6,3,1]],{firstTurn:2,captureChains:true,encirclement:false}));
 const chainPath=[15,16,23];check(chain.moves(chain.initial(),2).some(m=>same(m,chainPath)),'ordinary capture chain generated');check(chain.record(chain.start(),chainPath).cap.length===2,'ordinary chain atomic');
 const noChain=Engine({...chain.config,captureChains:false});check(!noChain.moves(noChain.initial(),2).some(m=>m.length>2),'chain independently disabled');
 // Configurable repetition and revision survives JSON transport and AI worker.
 const cyc=Engine(make(7,[[2,2,3],[5,5,1]],{repetition:'whiteLoss',repetitionCount:2}));
 let q=cyc.start();for(const m of [[40,39],[16,9],[39,40],[9,16]])q=cyc.record(q,m);
 check(q.win===1&&q.log.length===4,'twofold repetition');
 const draw=Engine({...cyc.config,repetition:'draw'});q=draw.start();for(const m of [[40,39],[16,9],[39,40],[9,16]])q=draw.record(q,m);check(q.win===3,'draw repetition');
 const serialized=Engine(JSON.parse(JSON.stringify(e.config)));check(same(serialized.start(),start),'JSON transport');
 const workerEngine=new Function(Engine.toString()+';return Engine')();const worker=workerEngine(JSON.parse(JSON.stringify(e.config)));const ai=worker.choose(worker.start(),0,{random:()=>.5});check(ai&&worker.moves(worker.initial(),2).some(m=>same(m,ai.m)),'standalone worker with custom rules');
 const bad=[null,'unknown',{}, {...e.config,schemaVersion:2},{...e.config,boardSize:6},{...e.config,initialBoard:'0'.repeat(25)},{...e.config,initialBoard:'3'.repeat(25)},{...e.config,initialBoard:e.config.initialBoard.slice(1)},{...e.config,kingMovement:'diagonal'},{...e.config,throne:'true'},{...e.config,repetitionCount:1},{...e.config,exitFort:true},{...e.config,officers:true},{...e.config,typo:true}];
 for(const config of bad){let rejected=false;try{Engine(config)}catch{rejected=true}check(rejected,'invalid input rejected '+JSON.stringify(config))}
 return {invalidRejected:bad.length,customBoardSizes:[5,7,13],customWorker:true};
}

const golden={
  "brandubh:1": {
    "hash": "ee5077ae",
    "plies": 210,
    "positions": 210,
    "choices": 7077
  },
  "brandubh:2": {
    "hash": "6be0bb25",
    "plies": 146,
    "positions": 146,
    "choices": 4816
  },
  "tablut:1": {
    "hash": "c0d4c24f",
    "plies": 210,
    "positions": 210,
    "choices": 15338
  },
  "tablut:2": {
    "hash": "37e10813",
    "plies": 196,
    "positions": 196,
    "choices": 14176
  },
  "hnefatafl:1": {
    "hash": "8dc45c9b",
    "plies": 210,
    "positions": 210,
    "choices": 22986
  },
  "hnefatafl:2": {
    "hash": "08d6d36a",
    "plies": 210,
    "positions": 210,
    "choices": 22147
  },
  "copenhagen:1": {
    "hash": "8dc45c9b",
    "plies": 210,
    "positions": 210,
    "choices": 22986
  },
  "copenhagen:2": {
    "hash": "81ba1197",
    "plies": 210,
    "positions": 210,
    "choices": 22147
  },
  "historical:1": {
    "hash": "fa002aed",
    "plies": 168,
    "positions": 168,
    "choices": 17912
  },
  "historical:2": {
    "hash": "ac471a3b",
    "plies": 210,
    "positions": 210,
    "choices": 23700
  },
  "ardri:1": {
    "hash": "c87809c8",
    "plies": 95,
    "positions": 95,
    "choices": 3796
  },
  "ardri:2": {
    "hash": "603144ba",
    "plies": 106,
    "positions": 106,
    "choices": 4113
  },
  "tawlbwrdd:1": {
    "hash": "580f4b29",
    "plies": 210,
    "positions": 210,
    "choices": 23534
  },
  "tawlbwrdd:2": {
    "hash": "bdce8f50",
    "plies": 210,
    "positions": 210,
    "choices": 23679
  },
  "magpie:1": {
    "hash": "06090085",
    "plies": 210,
    "positions": 210,
    "choices": 6727
  },
  "magpie:2": {
    "hash": "d0879d20",
    "plies": 210,
    "positions": 210,
    "choices": 6454
  },
  "berserk:1": {
    "hash": "10070224",
    "plies": 210,
    "positions": 210,
    "choices": 23270
  },
  "berserk:2": {
    "hash": "da5c4304",
    "plies": 210,
    "positions": 210,
    "choices": 23392
  }
};
for(const [id,expected] of Object.entries(golden)){const [mode,revision]=id.split(':');assert.deepEqual(compatibilitySignature(ctx.Engine,mode,Number(revision)),expected,id)}
console.log('All 18 legacy preset fingerprints match 0.14.1');console.log(customTests(ctx.Engine));

// Constructor visual help uses the real rules engine and remains independent of tutorial progress.
vm.runInContext(readFileSync('www/tutorial-data.js','utf8')+'\n'+readFileSync('www/constructor-help-data.js','utf8')+'\nthis.help=ConstructorHelpLessons(Engine,TutorialLessons);',ctx);
assert.equal(Object.keys(ctx.help).length,7);assert.equal(Object.values(ctx.help).flat().length,22);
for(const scenes of Object.values(ctx.help))for(const scene of scenes){assert.equal(scene.b.length,scene.engine.L);assert.equal(scene.title.length,3);assert.equal(scene.body.length,3);assert(scene.marks.every(i=>i>=0&&i<scene.engine.L));}
console.log('All 22 constructor visual help scenes validated by engine');

// Profile identity and summary must be stable without changing the result ledger.
const profileStore=new Map();
const profileApi=new Function('localStorage','newGameId','builtinModes',readFileSync('www/profile.js','utf8')+'\nreturn {loadProfile,profileNormalize,profileSummary,PROFILE_KEY};')({getItem:k=>profileStore.get(k)??null,setItem:(k,v)=>profileStore.set(k,v)},()=> 'local-test-id',['brandubh','tablut']);
const localIdentity=profileApi.loadProfile();
assert.equal(profileApi.loadProfile().id,localIdentity.id);
assert.equal(localIdentity.ratingBase,800);assert.equal(profileApi.loadProfile().ratingBase,800);
const oldIdentity={v:1,id:'old-player',name:'Existing',createdAt:123,avatar:'default'};
profileStore.set(profileApi.PROFILE_KEY,JSON.stringify(oldIdentity));
assert.deepEqual(profileApi.loadProfile(),{...oldIdentity,ratingBase:1000});
assert.equal(profileApi.loadProfile().ratingBase,1000);
profileStore.delete(profileApi.PROFILE_KEY);
assert.equal(profileApi.profileNormalize(null,()=> 'recovered',123,true).ratingBase,1000);
profileStore.set(profileApi.PROFILE_KEY,JSON.stringify(localIdentity));
assert.equal(profileApi.loadProfile().ratingBase,800);
assert.equal(profileApi.profileNormalize({...localIdentity,name:'  Test Player  '},()=> 'different-id').name,'Test Player');
const profileRows=[{mode:'brandubh',opponent:'ai',win:2,human:2},{mode:'tablut',opponent:'ai',win:1,human:2},{mode:'brandubh',opponent:'local',win:2}];
const originalRows=JSON.stringify(profileRows);
assert.deepEqual(profileApi.profileSummary(profileRows),{games:3,ai:2,winRate:50,byVariant:{brandubh:2,tablut:1}});
assert.equal(profileApi.profileSummary([]).winRate,null);
assert.equal(JSON.stringify(profileRows),originalRows);
console.log('Local profile identity, normalization, and result summary passed');

const ratingApi=new Function('builtinModes','PROFILE_BASE_RATING',readFileSync('www/rating.js','utf8')+'\nreturn {ratingSummary,makeMatchRating,validRatingMeta,matchmakingLevel,matchmakingRating,matchedLevel,adaptiveOpponent,RATED_STRENGTHS,strengthLevel};')(['brandubh','tablut'],1000);
const ratedRow=(id,win,level=1,extra={})=>{const row={id,mode:'brandubh',opponent:'ai',human:2,level,win,...extra};return {...row,rating:ratingApi.makeMatchRating(id,row.mode,row.opponent,row.human,row.level,true)}};
const aRated=ratedRow('a',2),bRated=ratedRow('b',1);
assert.equal(ratingApi.ratingSummary([]).value,1000);
assert.equal(ratingApi.ratingSummary([aRated]).value,1049);
assert.equal(ratingApi.ratingSummary([aRated,aRated]).count,1);
assert.equal(ratingApi.ratingSummary([aRated,bRated]).count,2);
assert.equal(ratingApi.ratingSummary([{...aRated,rating:undefined}]).value,1000);
assert.equal(ratingApi.ratingSummary([ratedRow('local',2,1,{opponent:'local'}),ratedRow('custom',2,1,{mode:'custom-1'})]).count,0);
assert.equal(ratingApi.ratingSummary([ratedRow('draw',3)]).value,1017);
assert.equal(ratingApi.ratingSummary([ratedRow('loss',1)]).value,985);
assert.equal(ratingApi.ratingSummary([JSON.parse(JSON.stringify(aRated))]).value,1049);
console.log('Rating ledger, Elo, exclusion, duplicate prevention and JSON persistence passed');

const variantRows=[aRated,ratedRow('tablut-1',1,1,{mode:'tablut'}),ratedRow('brandubh-2',2)];
assert.equal(ratingApi.ratingSummary(variantRows,'brandubh').count,2);
assert.equal(ratingApi.ratingSummary(variantRows,'tablut').value,985);
assert.equal(ratingApi.ratingSummary(variantRows,'brandubh').value,ratingApi.ratingSummary([variantRows[0],variantRows[2]]).value);
assert.equal(ratingApi.ratingSummary(variantRows,'berserk').value,1000);
assert.equal(ratingApi.ratingSummary(variantRows.filter(x=>x.id!=='a'),'brandubh').value,1049);
const graphApi=new Function(readFileSync('www/profile.js','utf8')+'\nreturn ratingGraphData;')();
assert.equal(graphApi([]),null);
const graphEntries=Array.from({length:35},(_,i)=>({before:1000+i,after:1001+i}));
assert.deepEqual(graphApi(graphEntries,'20').points,Array.from({length:21},(_,i)=>1015+i));
assert.equal(graphApi(graphEntries,'all').start,0);
assert.equal(graphApi(graphEntries,'all').end,35);
console.log('Independent variant ratings and graph ranges passed');

assert.deepEqual([700,899,900,1262,1263,1387,1388,2500].map(v=>ratingApi.matchmakingLevel(v)),[0,0,1,1,2,2,3,3]);
assert.equal(ratingApi.matchedLevel([],'brandubh'),0);
assert(ratingApi.adaptiveOpponent([ratedRow('loss-to-medium',1)],'brandubh').strength<1200);
assert(ratingApi.adaptiveOpponent([aRated],'brandubh').strength>=1200);
const strongRun=Array.from({length:30},(_,i)=>ratedRow('strong-'+i,2,2));
assert(ratingApi.matchmakingRating(strongRun,'brandubh')>=1263);
assert(ratingApi.matchedLevel(strongRun,'brandubh')>=2);
console.log('Adaptive matchmaking thresholds, rating progression and variant weighting passed');

// Existing 0.16.3 matches keep the exact opponent Elo, including saved in-progress matches.
for(const [level,oldBot,newBot] of [[0,800,600],[1,1200,1200],[2,1600,1325],[3,2200,1450],[0,600,600],[2,1300,1325],[3,1500,1450]]){
 const row=ratedRow('legacy-'+level+'-'+oldBot,2,level),legacy={...row,rating:{...row.rating,bot:oldBot}};
 assert.equal(row.rating.bot,newBot);assert(ratingApi.validRatingMeta(legacy.rating,legacy));
 assert.equal(ratingApi.ratingSummary([legacy]).value,1000+Math.round(64*(1-1/(1+Math.pow(10,(oldBot-1000)/400)))));
}
console.log('Recalibrated matchmaking and historical Elo preservation passed');

// Mixed historical ledgers must keep exact scores across every calibration generation.
const historicalBots=[[800,1200,1600,2200],[600,1200,1300,1500],[600,1200,1325,1450]];
const historicalRows=Array.from({length:36},(_,i)=>{const level=i%4,row=ratedRow('history-'+i,i%5===0?3:i%3===0?1:2,level,{mode:i%2?'tablut':'brandubh'});return {...row,rating:{...row.rating,bot:historicalBots[Math.floor(i/12)][level]}}});
let expectedRating=1000;const historicalSummary=ratingApi.ratingSummary(JSON.parse(JSON.stringify(historicalRows)));
for(const [i,row] of historicalRows.entries()){
 const entry=historicalSummary.entries[i],score=row.win===3?.5:row.win===row.human?1:0;
 assert.equal(entry.before,expectedRating);assert.equal(entry.bot,row.rating.bot);
 expectedRating=Math.max(100,expectedRating+Math.round((i<20?64:32)*(score-1/(1+Math.pow(10,(row.rating.bot-expectedRating)/400)))));
 assert.equal(entry.after,expectedRating);
}
assert.equal(historicalSummary.value,expectedRating);assert.equal(historicalSummary.count,36);
console.log('Mixed historical rating generations and exact replay passed');

// Adaptive placement, persistence, and exact historical rating compatibility.
assert.equal(ratingApi.RATED_STRENGTHS.length,13);
const adaptiveRows=[];
function playAdaptive(win,variant='brandubh'){
 const bot=ratingApi.adaptiveOpponent(adaptiveRows,variant),id='adaptive-'+adaptiveRows.length;
 const row={id,mode:variant,opponent:'ai',human:2,level:bot.level,win};
 row.rating=ratingApi.makeMatchRating(id,variant,'ai',2,bot.level,true,bot.strength);
 assert(ratingApi.validRatingMeta(row.rating,row));assert.equal(row.rating.bot,bot.strength);
 adaptiveRows.push(row);return bot.strength;
}
const outcomes=[1,1,2,2,2,3,2,2,2,1,2,1];
assert.deepEqual(outcomes.map(x=>playAdaptive(x)),[600,400,400,600,800,1000,1000,1200,1325,1450,1400,1450]);
assert.equal(ratingApi.adaptiveOpponent(adaptiveRows,'brandubh').strength,1400);
assert.equal(ratingApi.adaptiveOpponent(adaptiveRows,'tablut').strength,1400);
const saved=JSON.parse(JSON.stringify(adaptiveRows[0]));assert(ratingApi.validRatingMeta(saved.rating,saved));assert.equal(saved.rating.strength,600);
assert.equal(ratingApi.validRatingMeta({...saved.rating,strength:999},saved),false);assert.equal(ratingApi.validRatingMeta({...saved.rating,bot:700},saved),false);
assert.equal(ratingApi.makeMatchRating('bad','brandubh','ai',2,3,true,400),null);
assert.equal(ratingApi.ratingSummary(adaptiveRows).count,adaptiveRows.length);
console.log('Adaptive placement, floor, progression, draw, transfer, metadata and historical compatibility passed');

// New profiles use 800; historical profiles retain 1000. Same K schedule and actual recorded opponent.
const first800=(win)=>{const row=ratedRow('new-800-'+win,win,0);row.rating=ratingApi.makeMatchRating(row.id,row.mode,row.opponent,row.human,row.level,true,600);return row};
assert.equal(ratingApi.ratingSummary([],null,800).value,800);
assert.equal(ratingApi.ratingSummary([first800(2)],null,800).value,815);
assert.equal(ratingApi.ratingSummary([first800(1)],null,800).value,751);
assert.equal(ratingApi.ratingSummary([first800(3)],null,800).value,783);
assert.equal(ratingApi.ratingSummary([first800(2)],'brandubh',800).value,815);
assert.equal(ratingApi.ratingSummary([first800(2)],'tablut',800).value,800);
assert.deepEqual(ratingApi.ratingSummary(historicalRows,null,1000),historicalSummary);
const actualProfileApi=new Function('builtinModes','localStorage','newGameId','readResults',readFileSync('www/profile.js','utf8')+'\n'+readFileSync('www/rating.js','utf8')+'\nreturn {init:()=>{localProfile=loadProfile();return localProfile},ratingSummary,adaptiveOpponent,PROFILE_KEY};');
const migratedStore=new Map(),storage={getItem:k=>migratedStore.get(k)??null,setItem:(k,v)=>migratedStore.set(k,v)};
const realApi=actualProfileApi(['brandubh','tablut'],storage,()=> 'fresh',()=>historicalRows);
assert.equal(realApi.init().ratingBase,1000);assert.deepEqual(realApi.ratingSummary(historicalRows),historicalSummary);
migratedStore.clear();
const newApi=actualProfileApi(['brandubh','tablut'],storage,()=> 'new',()=>[]);
assert.equal(newApi.init().ratingBase,800);assert.equal(newApi.ratingSummary([]).value,800);
assert.deepEqual(newApi.adaptiveOpponent([],'brandubh'),{strength:600,level:0});
assert.equal(newApi.ratingSummary([first800(2)]).value,815);
assert.equal(newApi.init().ratingBase,800);
assert.equal(newApi.ratingSummary([first800(2)]).value,815);
console.log('New 800 rating, legacy profile migration, recovered ledger, per-variant base and persistence passed');
