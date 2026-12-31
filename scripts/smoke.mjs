import {readFileSync} from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const html=readFileSync('www/index.html','utf8');const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);
// Advertising module must execute before inline app startup. Parse it even on web-only CI.
const adsIndex=html.indexOf('<script src="ads.js"></script>'),startupIndex=html.indexOf('<script src="startup.js"></script>');
assert(adsIndex>=0&&startupIndex>adsIndex&&html.indexOf('startupStart();')>startupIndex,'Ad and startup modules must load before initialization');
const startup=readFileSync('www/startup.js','utf8');new vm.Script(startup);const startupCalls=[];vm.runInNewContext(startup+'\nstartupServices();startupServices();',{initPush:()=>startupCalls.push('push'),initAds:()=>startupCalls.push('ads'),initTelemetrySettings:()=>startupCalls.push('telemetry')});assert.deepEqual(startupCalls,['push','ads','telemetry'],'Start native services only once after onboarding');
assert.equal(html.split('<script src="ads.js"></script>').length,2);
vm.runInNewContext(readFileSync('www/ads.js','utf8')+'\ninitAds();',{window:{}});

const end=script.indexOf('const $=');assert(end>0);
const ctx=vm.createContext({console});vm.runInContext(script.slice(0,end)+'\nthis.Engine=Engine;',ctx);
for(const [mode,n,black,white] of [['brandubh',7,8,4],['tablut',9,16,8],['hnefatafl',11,24,12],['copenhagen',11,24,12]]){const e=ctx.Engine(mode);let g=e.start();assert.equal(e.n,n);assert.equal(g.b.filter(x=>x===1).length,black);assert.equal(g.b.filter(x=>x===2).length,white);assert.equal(g.b.filter(x=>x===3).length,1);for(let i=0;i<6&&!g.win;i++){const moves=e.moves(g.b,g.turn);assert(moves.length);g=e.record(g,moves[0]);}console.log(mode,'OK');}

// Copenhagen exit-fort proof: valid stable U-wall, rotations, holes, internal
// attackers, trapped king, ordinary captures and shieldwall-vulnerable posts.
{
 const e=ctx.Engine('copenhagen'),n=e.n,at=(x,y)=>y*n+x;
 const make=(rot=0)=>{let b=Array(e.L).fill(0);const set=(x,y,v)=>{for(let i=0;i<rot;i++)[x,y]=[n-1-y,x];b[at(x,y)]=v};for(const [x,y] of [[3,0],[3,1],[4,1],[5,1],[6,1],[6,0]])set(x,y,2);set(4,0,3);set(8,8,1);return b};
 for(let r=0;r<4;r++)assert(e.exitFort(make(r)),'rotated secure fort '+r);
 const b=make();assert.equal(e.apply(b,[at(8,8),at(8,7)]).win,2);assert.equal(e.apply(b,[at(4,0),at(5,0)]).why,'Выходная крепость');
 const gap=b.slice();gap[at(5,1)]=0;assert(!e.exitFort(gap),'open wall');
 const invaded=b.slice();invaded[at(5,0)]=1;assert(!e.exitFort(invaded),'attacker in interior');
 const trapped=b.slice();trapped[at(5,0)]=2;assert(!e.exitFort(trapped),'king cannot move');
 const loose=Array(e.L).fill(0);for(const [x,y] of [[3,0],[6,0],[3,1],[5,1],[4,2]])loose[at(x,y)]=2;loose[at(4,0)]=3;loose[at(8,8)]=1;assert(!e.exitFort(loose),'sealed but vulnerable wall: D9/F9 can capture E9');
 assert(!ctx.Engine('hnefatafl').exitFort(b),'Copenhagen only');
 // Both published diagrams from https://aagenielsen.dk/copenhagen_rules.php
 // (edgefort.png and taget10.png), represented as their bottom-edge coordinates.
 const diagrams=[
  {king:[4,10],white:[[3,10],[6,10],[4,9],[5,9]]},
  {king:[5,10],white:[[4,10],[6,10],[4,9],[6,9],[4,8],[5,8]]}
 ];
 for(const d of diagrams)for(let rot=0;rot<4;rot++){
  const a=Array(e.L).fill(0),set=(x,y,v)=>{for(let i=0;i<rot;i++)[x,y]=[n-1-y,x];a[at(x,y)]=v};
  set(...d.king,3);for(const xy of d.white)set(...xy,2);set(8,3,1);
  assert(e.exitFort(a),'published exit fort rotation '+rot);
 }
 console.log('Copenhagen exit-fort invariant, published examples, rotations and negative cases OK');
}

for(const [mode,n] of [['historical',11],['ardri',7],['tawlbwrdd',11],['magpie',7],['berserk',11]]) {
 const e=ctx.Engine(mode),g=e.start();
 assert.equal(e.n,n);assert.equal(g.b.filter(x=>e.S[x]===1).length,n===7?8:24);assert.equal(g.b.filter(x=>e.S[x]===2).length,n===7?5:13);
 assert.equal(e.goal(1),['historical','ardri','tawlbwrdd'].includes(mode));
 assert.equal(e.restricted(e.T),!['ardri','tawlbwrdd'].includes(mode));
 let q=g;for(let i=0;i<6&&!q.win;i++){const m=e.moves(q.b,q.turn)[0];q=e.record(q,m)}
 console.log(mode,'opening, moves and replay OK');
}
{
 const e=ctx.Engine('magpie'),b=Array(e.L).fill(0);b[24]=3;assert.equal(e.dest(b,24).length,4);b.fill(0);b[3]=3;b[2]=b[4]=1;b[17]=1;assert.equal(e.apply(b,[17,10]).win,1);
}
{
 const e=ctx.Engine('berserk'),idx=(x,y)=>y*11+x;
 const b=Array(e.L).fill(0);b[idx(1,2)]=5;b[idx(2,2)]=1;b[idx(4,2)]=1;b[idx(5,5)]=3;b[idx(9,9)]=1;
 const g={...e.start(),b,turn:2,keys:[b.join('')+'2']},m=[idx(1,2),idx(3,2),idx(5,2)];
 assert(e.moves(b,2).some(x=>x.join()===m.join()),'chain generated');const q=e.record(g,m);assert.equal(q.cap.length,2);assert.equal(q.turn,1);assert.equal(q.log.length,1);assert.equal(q.b[idx(5,2)],5);
 assert.throws(()=>e.record(g,[idx(1,2),idx(3,2),idx(3,3)]),'no quiet continuation');
 assert.equal(e.initial().filter(p=>p===4).length,4);assert.equal(e.initial().filter(p=>p===5).length,1);
 let c=Array(e.L).fill(0);c[idx(3,3)]=3;c[idx(2,3)]=4;c[idx(4,6)]=4;assert.equal(e.apply(c,[idx(4,6),idx(4,3)]).win,1);
 console.log('Berserk jumps, optional capture chains, commander capture and atomic history OK');
}

{
 const e=ctx.Engine('tawlbwrdd'),b=e.initial();assert.equal(b[4*11+5],2);assert.equal(b[2*11+5],2);assert.equal(b[1*11+5],1);assert.equal(b[1*11+4],1);assert.equal(b[1*11+6],1);assert.equal(b[4*11+4],0);
}

const lessonSrc=readFileSync('www/tutorial-data.js','utf8');const tutorialRenderCtx=vm.createContext({console});
vm.runInContext(script.slice(0,end)+'\n'+lessonSrc+'\n'+"\nfunction node(){return {children:[],style:{},dataset:{},className:'',classList:{add(){},toggle(){}},hidden:false,disabled:false,textContent:'',innerHTML:'',setAttribute(){},append(x){this.children.push(x)},replaceChildren(){this.children=[]}}}\nconst nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},document={createElement:node};\nconst variants=Object.fromEntries(['brandubh','tablut','hnefatafl','ardri','magpie','berserk','copenhagen'].map(k=>[k,{title:k}]));\nconst squareIcon=()=>'',pieceIcon=()=>'',pieceClass=()=>'',localStorage={getItem:()=>null,setItem:()=>{}};\nlet lang='en';const clearTimeout=()=>{};\n"+'\n'+readFileSync('www/locales-preview.js','utf8')+'\n'+readFileSync('www/tutorial-locales.js','utf8')+'\n'+readFileSync('www/tutorial.js','utf8')+'\n'+"\ntutorialAfterMove=s=>{s.locked=false};\nlet count=0,reading=0;const course=tutorialLessons();\nif(course.length!==27||course[0].id!=='intro'||course[1].id!=='board')throw Error('Course structure');\naddPreviewLocales(tutorialWords,chapterNames,tutorialExtra,navigationWords);\nfor(const locale of ['en','es','ru',...TAFL_PREVIEW_LOCALES]){\n lang=locale;\n for(const [i,l] of course.entries()){\n  loadTutorialLesson(i);\n  const expected=tutorialLocalizedCopy(l,locale);\n  if($('tutorialLessonTitle').textContent!==expected[0]||$('tutorialInstruction').textContent!==expected[1])throw Error('Tutorial copy '+locale+' '+l.id);\n  if(TAFL_PREVIEW_LOCALES.includes(locale)&&(!TAFL_TUTORIAL_TRANSLATIONS[l.id]||expected[1]===l.copy[1]))throw Error('Missing lesson translation '+locale+' '+l.id);\n  if(l.read){if($('tutorialNext').hidden||$('tutorialNext').disabled)throw Error('Reading button '+l.id);reading++;continue}\n  if(!$('tutorialNext').hidden)throw Error('Unexpected next '+l.id);\n  for(const x of l.path)$('tutorialBoard').children[x].onclick();\n  if(!tutorialSession.done||!$('tutorialNext').hidden||tutorialSession.path.join()!==l.path.join())throw Error('Render failed '+locale+' '+l.id);\n  renderTutorial();$('tutorialBoard').children[l.path.at(-1)].onclick();\n  if(!tutorialSession.done)throw Error('Terminal render failed '+l.id);\n  count++;\n }\n}\nif(count!==220||reading!==50)throw Error('Incomplete tutorial regression');\n",tutorialRenderCtx);console.log('All 220 tutorial exercise render sequences and 50 reading screens passed across ten languages');

const guideCtx=vm.createContext({console});vm.runInContext(script.slice(0,end)+'\n'+lessonSrc+'\n'+readFileSync('www/guide-data.js','utf8')+'\nfor(const k of ["brandubh","tablut","hnefatafl","copenhagen","historical","ardri","tawlbwrdd","magpie","berserk"]){const cards=GuideRules(Engine,TutorialLessons,k);if(!cards.length||cards.some(c=>c.title.length!==3||c.body.length!==3))throw Error("Guide "+k);console.log(k,cards.length,"reference cards verified")}',guideCtx);

vm.runInNewContext(readFileSync('www/streak.js','utf8')+"\n\nconst check=(a,msg)=>{if(!a)throw Error('Streak: '+msg)};\nconst now=new Date(2026,10,29,12),today=streakLocalDay(now);\nconst game=(day,extra={})=>({day,win:2,opponent:'ai',moves:20,...extra});\nconst cases=[\n [[],0,0,false],\n [[game(today)],1,1,true],\n [[game(today),game(today),game(today-1)],2,2,true],\n [[game(today-1),game(today-2)],2,2,false],\n [[game(today-2),game(today-3)],0,2,false],\n [[game(today),game(today-2),game(today-3),game(today-4)],1,3,true],\n [[game(today,{moves:0,why:'Время вышло'}),game(today,{moves:1,why:'Время вышло'})],0,0,false],\n [[game(today,{opponent:'local',win:3}),game(today+1)],1,1,true],\n [[game(today,{win:0}),game(today,{opponent:'tutorial'})],0,0,false],\n [[{...game(today),day:undefined,at:now.getTime()}],1,1,true]\n];\nfor(const [rows,current,best,done] of cases){const a=streakSummary(rows,now);check(a.current===current&&a.best===best&&a.done===done,JSON.stringify({rows,current,best,done,actual:a}))}\ncheck(streakLocalDay(new Date(2027,0,1,0,0))-streakLocalDay(new Date(2026,11,31,23,59))===1,'year boundary');\ncheck(streakLocalDay(new Date(2026,2,9))-streakLocalDay(new Date(2026,2,8))===1,'DST boundary');\nconst rows=[game(today-1),game(today)];check(streakSummary(rows,now).current===2,'complete');rows.pop();check(streakSummary(rows,now).current===1,'undo');rows.push(game(today));check(streakSummary(rows,now).current===2,'redo');\n",{console});console.log('Streak calendar dates, unique days, completion, expiry, undo/redo and exclusions passed');

vm.runInNewContext(readFileSync('www/streak.js','utf8')+"\nconst now=new Date(2026,11,5,12),day=streakLocalDay(now);const game={day:day-1,win:2,opponent:'ai',moves:10};const p=[{outcome:'solved',day},{outcome:'solved',day},{outcome:'failed',day:day-2},{outcome:'solved'},{outcome:'solved',day:day+1}];const info=streakSummary([game],now,p);if(info.current!==2||info.best!==2||!info.done||info.days.size!==2)throw Error('Combined streak');if(streakSummary([],now,[{outcome:'assisted',day}]).done)throw Error('Assisted puzzle streak');");
console.log('Combined games and ranked puzzle streak passed');

// Device locale, explicit preference and unsupported-language fallback.
const localeCases=[["","de-DE","de"],[null,"es-AR","es"],[null,"ru-RU","ru"],[null,"fr-CA","fr"],[null,"sv-SE","sv"],[null,"nb-NO","nb"],[null,"no-NO","nb"],[null,"nn-NO","en"],[null,"da-DK","da"],[null,"pl-PL","pl"],[null,"uk-UA","uk"],[null,"ja-JP","en"],["ru","de-DE","ru"],["bad","es-AR","es"],[null,null,"en"]];
vm.runInNewContext(readFileSync('www/locales-preview.js','utf8')+'\nfor(const [saved,system,expected] of localeCases){if(resolveTaflLocale(saved,system)!==expected)throw Error("Locale selection: "+system)}',{localeCases});
console.log('Device language selection passed');

// Rewarded undo eligibility and saved quota: isolated browser-independent policy tests.
{
 const ads=readFileSync('www/ads.js','utf8');
 const ac=vm.createContext({window:{},console});
 vm.runInContext(ads,ac);
 for(const [used,kind,rated,native,online,expected] of [[0,'ai',false,true,true,false],[1,'ai',false,true,true,true],[1,'local',false,true,true,false],[1,'ai',true,true,true,false],[1,'ai',false,false,true,false],[1,'ai',false,true,false,false]]){
  assert.equal(vm.runInContext('adsUndoNeedsAd('+[used,kind,rated,native,online].map(JSON.stringify).join(',')+')',ac),expected);
 }
 vm.runInContext('adsRestoreUndo(1)',ac);assert.equal(vm.runInContext('adsUndoUsed',ac),1);
 vm.runInContext('adsRestoreUndo(undefined)',ac);assert.equal(vm.runInContext('adsUndoUsed',ac),0);
 console.log('Rewarded undo policy and saved quota passed');
}

// Undo animation maps removed moves back to the original squares, including captures.
{
 const begin=script.indexOf('function undoPieceOrigins('),end=script.indexOf('function animateUndo(',begin);
 assert(begin>=0&&end>begin);
 const uc=vm.createContext({});
 vm.runInContext(script.slice(begin,end),uc);
 const got=vm.runInContext('Array.from(undoPieceOrigins({b:[1,2,0,0,0]},[{log:[{m:[0,2]}],cap:[1]},{log:[{m:[2,4]}],cap:[]}]))',uc);
 assert.equal(JSON.stringify(got),'[[0,4]]');
 console.log('Undo reverse movement mapping passed');
}

// Mocked SDK: an earned hint is unique; failed/cancelled ads never reveal.
{
 const src=readFileSync('www/ads.js','utf8');
 const fixture="\nasync function checkHintFlow(status){\n let puzzleSession={p:{id:'procedural-fixture'},procedural:true,ratedEligible:true,ratedSettled:false,assisted:false,freeHintUsed:false,rewardedHintUsed:false,locked:false,finished:false},proceduralStore={ledger:{},restartIds:[]},lang='en',buttons=[],reveals=0,adCalls=0;\n const nodes={puzzlePage:{hidden:false},actionModal:{classList:{add(){}}},closeAction:{hidden:false},actionButtons:{querySelectorAll:()=>buttons.map(()=>({append(){}}))}};\n const $=k=>nodes[k],document={createElement:()=>({})},navigator={onLine:true},window={Capacitor:{isNativePlatform:()=>true,Plugins:{TaflAds:{showRewardedHint:async()=>{adCalls++;return {status}},prepareRewarded:async()=>{}}}}};\n const t=k=>k,previewText=k=>k,puzzleHintMove=()=>[0,1],puzzleCanReveal=()=>true,renderPuzzle=()=>{},closeAction=()=>{},showAction=(title,text,actions)=>{buttons=actions};\n const puzzleReveal=rewarded=>{reveals++;if(rewarded)puzzleSession.rewardedHintUsed=true;else puzzleSession.freeHintUsed=puzzleSession.assisted=true};\n adsAfterReturn=async()=>{};\n adsRequestHint();\n if(buttons.length!==3||nodes.closeAction.hidden!==true)throw Error('Hint choices');\n if(status==='free'){buttons[1][2]();if(!puzzleSession.freeHintUsed||adCalls!==0||reveals!==1)throw Error('Free hint');return}\n if(status==='dialogcancel'){buttons[2][2]();if(reveals||adCalls)throw Error('Cancel');return}\n await buttons[0][2]();\n if(puzzleSession.locked||adsHintPending)throw Error('Hint lock remained');\n if(status==='earned'){if(!puzzleSession.rewardedHintUsed||puzzleSession.freeHintUsed||reveals!==1)throw Error('Reward');adsRequestHint();if(buttons.length!==2)throw Error('Second rewarded hint');buttons[0][2]();if(!puzzleSession.freeHintUsed||adCalls!==1)throw Error('Second free hint')}\n else if(reveals||puzzleSession.rewardedHintUsed||puzzleSession.freeHintUsed)throw Error('Unconfirmed hint');\n}\n";
 const run=new Function(fixture.replace('async function checkHintFlow(status){','async function checkHintFlow(status){\n'+src)+'\nreturn checkHintFlow')();
 for(const status of ['earned','cancelled','unavailable','free','dialogcancel'])await run(status);
 console.log('Rewarded hint selection, reward, cancellation and one-hint quota passed');
}

// Interstitial pacing regression.

{
 const src=readFileSync('www/ads.js','utf8');
 // Execute the same module in a lexical scope containing the mock browser dependencies.
 const check=new Function('assert',`return (async()=>{const mem=new Map();const localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};const navigator={onLine:true};let shown=0,next=0,status='shown';const window={Capacitor:{isNativePlatform:()=>true,Plugins:{TaflAds:{showInterstitial:async()=>{shown++;return {status}},prepareInterstitial:async()=>{}}}}};\n`+src+`\nadsAfterReturn=async()=>{};for(let i=0;i<4;i++)adsCountPuzzle({procedural:true,finished:true,p:{id:'p'+i}});adsCountPuzzle({procedural:true,finished:true,p:{id:'p0'}});assert.equal(adsReadPacing().count,4);await adsBetween('puzzles',()=>true,()=>next++);assert.equal(shown,0);adsCountPuzzle({procedural:true,finished:true,p:{id:'p4'}});await adsBetween('puzzles',()=>true,()=>next++);assert.equal(shown,1);assert.equal(adsReadPacing().count,0);const wait=ms=>{const s=adsReadPacing();s.last-=ms;adsWritePacing(s)};await adsBetween('games',()=>true,()=>next++);assert.equal(shown,1);wait(290000);await adsBetween('games',()=>true,()=>next++);assert.equal(shown,1);assert.equal(next,4);next=2;wait(10000);await adsBetween('games',()=>true,()=>next++);assert.equal(shown,2);assert.equal(next,3);wait(300000);const p=adsReadPacing();status='unavailable';await adsBetween('games',()=>true,()=>next++);assert.equal(shown,3);assert.equal(next,4);assert.equal(adsReadPacing().last,p.last);navigator.onLine=false;await adsBetween('games',()=>true,()=>next++);assert.equal(shown,3);assert.equal(next,5);navigator.onLine=true;adsConsentAllowed=false;await adsBetween('games',()=>true,()=>next++);assert.equal(shown,3);assert.equal(next,6);})()`);
 await check(assert);console.log('Interstitial puzzle quota, five-minute gap, duplicate prevention, consent and offline fallback passed');
}
