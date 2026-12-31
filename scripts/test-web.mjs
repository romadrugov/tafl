import {createServer} from 'node:http';
import {readFile,mkdir,readdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
// All parts run by default. Name some to run only them: npm run web:test -- phone review
const PARTS=['start','phone','desktop','help','review'],parts=process.argv.slice(2),part=name=>!parts.length||parts.includes(name);
assert(parts.every(name=>PARTS.includes(name)),'Unknown part, use: '+PARTS.join(' '));
const root=resolve('dist/web'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
const server=createServer(async(req,res)=>{try{let path=new URL(req.url,'http://localhost').pathname;if(['/local','/online','/puzzles','/learn','/profile','/settings','/account','/friends','/invitations','/online-history','/join','/online-new'].includes(path))path='/index.html';if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);if(!file.startsWith(root+sep))throw Error('path');res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
await mkdir('previews/web-desktop',{recursive:true});
// Cloudflare Pages answers a rewrite to /index.html with a redirect to /, which
// loses the section. Without a rule and without 404.html it serves the app itself.
assert.doesNotMatch(await readFile(resolve(root,'_redirects'),'utf8'),/index\.html/,'Section links must not be rewritten to index.html');
assert(!(await readdir(root)).includes('404.html'),'404.html would disable the app fallback for section links');
for(const file of await readdir(root)){if(!/\.(html|js|css|svg)$/.test(file))continue;assert(!/\bTAFL(?: |%20|&nbsp;)(?:Club|CLUB)\b|\bTafl(?: |%20|&nbsp;)CLUB\b/.test(await readFile(resolve(root,file),'utf8')),'Noncanonical web brand in '+file)}
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
 if(part('start')){
 // Local midnight regression: identical calendar date means identical puzzle ID.
 for(const [timezoneId,before,after] of [['America/Argentina/Buenos_Aires','2026-12-17T02:59:59Z','2026-12-17T03:00:00Z'],['Asia/Tokyo','2026-12-16T14:59:59Z','2026-12-16T15:00:00Z']]){
  const ctx=await browser.newContext({timezoneId});await ctx.route('https://**/*',r=>r.abort());const p=await ctx.newPage();await p.goto(origin);await p.waitForFunction(()=>typeof dailyPuzzleDay==='function'&&typeof streakLocalDay==='function');const values=await p.evaluate(([a,b])=>[dailyPuzzleDay(new Date(a)),dailyPuzzleDay(new Date(b))],[before,after]);assert.deepEqual(values,[Date.UTC(2026,11,16)/86400000,Date.UTC(2026,11,17)/86400000]);await ctx.close();
 }
 // A reload must restore the current screen without a second click.
 for(const width of [390,1366]){
  const ctx=await browser.newContext({viewport:{width,height:844}});
  await ctx.route('https://**/*',r=>r.abort());
  const page=await ctx.newPage();page.setDefaultTimeout(6000);
  for(const [route,selector] of [['settings','#settingsMain'],['profile','#statsPage'],['puzzles','#puzzlePage'],['friends','#onlinePage[data-view=friends]'],['online','#onlinePage[data-view=hub]'],['learn',width===390?'#tutorialPage':'#desktopLearnStart']]){
   await page.goto(origin+'/'+route);await page.locator(selector).waitFor();
   if(route==='profile')await page.locator('#profileStatsTab').click();
   await page.reload();await page.locator(selector).waitFor();
   if(route==='profile')await page.locator('#profileStatistics').waitFor();
   assert.equal(new URL(page.url()).pathname,'/'+route)
  }
  await page.goto(origin+'/');await page.evaluate(()=>showStats());await page.reload();await page.locator('#statsPage').waitFor();
  await page.goto(origin+'/');await page.evaluate(()=>setup('tablut'));await page.reload();await page.locator('#setupStage').waitFor();assert.equal(await page.evaluate(()=>mode),'tablut');
  await ctx.close()
 }
 // Hold back the final shell script to reproduce a slow cold reload. No mobile layout
 // may become visible before the desktop route is ready, even with saved dark/collapsed state.
 for(const [path,width,height] of [['/settings',1366,768],['/online',1024,600],['/',390,844]]){
  const context=await browser.newContext({viewport:{width,height},locale:'en-US'});
  await context.route('https://**/*',r=>r.abort());
  await context.addInitScript(()=>{localStorage.setItem('tafl.theme','dark');localStorage.setItem('tafl.web.rail.v3','1')});
  const page=await context.newPage();let release,seen;
  const blocked=new Promise(r=>{seen=r}),gate=new Promise(r=>{release=r});
  await page.route('**/web-desktop.js',async r=>{seen();await gate;await r.continue()});
  try{
   await page.goto(origin+path,{waitUntil:'commit'});await blocked;
   await page.waitForFunction(()=>document.body&&document.getElementById('bottomNav'));
   const before=await page.evaluate(()=>({boot:document.documentElement.dataset.webBoot,mode:document.documentElement.dataset.webDesktop,collapsed:document.documentElement.dataset.webCollapsed,theme:document.documentElement.dataset.theme,opacity:getComputedStyle(document.body).opacity,bottom:getComputedStyle(document.getElementById('bottomNav')).display}));
   assert.equal(before.theme,'dark');
   if(width>=1000){assert.equal(before.boot,'desktop');assert.equal(before.mode,'true');assert.equal(before.collapsed,'true');assert.equal(before.opacity,'0');assert.equal(before.bottom,'none')}
   else{assert.equal(before.boot,undefined);assert.equal(before.opacity,'1')}
  }finally{release()}
  await page.waitForLoadState('domcontentloaded');
  if(width>=1000){
   await page.locator(path==='/settings'?'#desktopSettingsPage':'#desktopOnlineLobby').waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.webBoot),undefined);
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).opacity),'1');
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.webCollapsed),'true');
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');
   assert(await page.locator('#bottomNav').isHidden());
  }else{await page.locator('#bottomNav').waitFor();assert(await page.locator('#desktopRail').isHidden())}
  await context.close();
 }
 // A failed desktop script must not strand the user behind the startup gate.
 {
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  await page.route('https://**/*',r=>r.abort());await page.route('**/web-desktop.js',r=>r.abort());
  await page.goto(origin+'/');await page.waitForLoadState('domcontentloaded');
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.webBoot),undefined);
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).opacity),'1');
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.webDesktop),'false');
  await page.close();
 }
 }

 for(const [width,height] of [[390,844],[844,390],[1024,600],[1366,768],[1920,1080]].filter(([w])=>part(w>=1000?'desktop':'phone'))){
  const context=await browser.newContext({viewport:{width,height},locale:'en-US'});
  await context.route('https://**/*',r=>r.abort());
  const page=await context.newPage(),errors=[];const desktop=width>=1000;page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(origin+'/');await page.locator(desktop?'#desktopGallery .desktopGameCard':'.slide').first().waitFor();
  assert.equal(await page.evaluate(()=>window.TAFL_WEB.enabled),true);
  assert.equal(await page.evaluate(()=>accountRedirect()),origin+'/');
  assert.equal(await page.evaluate(async()=>{const p=await accountPkce();return p.verifier.length===43&&p.challenge.length===43}),true);
  assert.equal(await page.evaluate(()=>accountPendingStorage()===sessionStorage),true);
  assert.equal(await page.evaluate(()=>window.TAFL_WEB.matchesCallback(new URL(location.origin+'/?code=fixture'),location.origin+'/')),true);
  assert.equal(await page.evaluate(()=>window.TAFL_WEB.matchesCallback(new URL(location.origin+'/other/?code=fixture'),location.origin+'/')),false);
  assert.equal(await page.evaluate(()=>window.TAFL_WEB.matchesCallback(new URL('https://example.com/?code=fixture'),location.origin+'/')),false);
  assert.equal(await page.evaluate(()=>adsBridge()===null),true,'Ads must be disabled by default');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'horizontal overflow '+width);
  if(desktop){await page.locator('#desktopProfileTrigger').hover();await page.locator('#desktopAccountMenu [data-route=settings]').click();await page.waitForURL('**/settings')}else{await page.locator('#statsBtn').click();await page.locator('#profileQuickEdit').click()}await page.locator('#guestSignInButton').waitFor();assert(await page.locator('#settingsProfile').isHidden());
  const premium=page.locator(desktop?'#desktopSetting_settingsRemoveAds':'#settingsRemoveAds');assert(await premium.locator('.premiumCrown').isVisible());await premium.click();
  await page.locator('#guidePage .premiumContent').waitFor();
  assert(await page.locator('#actionModal').isHidden());assert(await page.locator('#settingsModal').isHidden());
  assert.equal(await page.locator('#guideTitle').textContent(),'Premium');assert.equal(await page.locator('.premiumBenefit').count(),3);
  assert.match((await page.locator('.premiumNote').allTextContents()).join(' '),/Sign in with Google.*Android app/);
  assert(await page.locator('#guideScroll').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.locator('#guideBack').click();await premium.waitFor();assert(await page.locator('#guidePage').isHidden());
  await page.goto(origin+'/');await page.locator(desktop?'#desktopGallery .desktopGameCard':'.slide').first().waitFor();
  await page.locator(desktop?'#desktopRail [data-route=puzzles]':'#puzzleOpen').click();await page.locator('#puzzlePage').waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'puzzles overflow '+width);
  await page.locator('#dailyPuzzleStart').waitFor();assert(await page.locator('#puzzleHubView').isVisible());assert(await page.locator('#puzzleBoard').isHidden());assert(await page.locator('#dailyPuzzleBoard .sq').count()>=49);assert.equal(await page.evaluate(()=>new Set(DAILY_PUZZLE_IDS).size),346);assert.equal(await page.evaluate(()=>EXPANDED_RESERVE.length),600);assert.deepEqual(await page.evaluate(()=>[2,3,4,5].map(d=>EXPANDED_RESERVE.filter(p=>p.depth===d).length)),[360,180,42,18]);assert.equal(await page.evaluate(()=>new Set(DAILY_ELO_IDS).size),84);assert(await page.evaluate(()=>{const ids=DAILY_ELO_IDS,all=ids.map(id=>ENDLESS_RESERVE.find(p=>p.id===id));if(all.some(p=>!p))return false;for(let i=0;i<84;i+=7){const w=all.slice(i,i+7);if(w.some((p,j)=>puzzleBaseDifficulty(p)!==DAILY_ELO_RATINGS[i+j]||j&&puzzleBaseDifficulty(p)<=puzzleBaseDifficulty(w[j-1])))return false}return all.some((p,i)=>i%7&&p.depth<all[i-1].depth)&&dailyPuzzleFor(DAILY_WEEKLY_CUTOVER-1).id===DAILY_PUZZLE_IDS[(DAILY_WEEKLY_CUTOVER-1)%DAILY_PUZZLE_IDS.length]&&dailyPuzzleFor(DAILY_WEEKLY_CUTOVER).id===DAILY_WEEKLY_IDS[2]&&legacyDailyPuzzleFor(DAILY_ELO_START).id===ids[0]&&legacyDailyPuzzleFor(DAILY_ELO_START+84)===null}));assert(await page.evaluate(()=>DAILY_PUZZLE_IDS.every(id=>ENDLESS_RESERVE.some(p=>p.id===id))));assert(await page.evaluate(()=>dailyPuzzleFor(dailyPuzzleDay()).id!==dailyPuzzleFor(dailyPuzzleDay()+1).id));
  assert(await page.evaluate(()=>cloudSafe()));
  assert.equal(await page.locator('#dailyHubWeek .dailyResultDay').count(),7);assert.equal(await page.locator('#dailyHubWeek .today').count(),1);
  assert.equal(await page.locator('#dailyHubStreakCount').textContent(),await page.evaluate(()=>String(dailyStreakSummary().current)));
  assert.equal(await page.locator('#proceduralCount').textContent(),await page.evaluate(()=>String(trainingSolvedCount())));
  assert.equal(await page.locator('#trainingHubRating').textContent(),await page.evaluate(()=>new Intl.NumberFormat(lang).format(proceduralRating())));
  assert(await page.evaluate(()=>{const today=21000,p={['daily-'+(today-3)]:{status:'solved'},['daily-'+(today-2)]:{status:'solved'},['daily-'+(today-1)]:{status:'solved'},'procedural-test':'solved'};const a=dailyStreakSummary(today,p),b=dailyStreakSummary(today,{...p,['daily-'+today]:{status:'solved'}}),c=dailyStreakSummary(today+2,p);return a.current===3&&b.current===4&&c.current===0&&a.days.size===3&&b.done&&dailyStreakSummary(today,{...p,['daily-'+today]:{status:'failed'}}).current===0}));
  const hubGeometry=await page.evaluate(()=>{const board=$('dailyPuzzleBoard').getBoundingClientRect(),frame=$('dailyPuzzleBoard').parentElement.getBoundingClientRect(),scroll=$('puzzleHomeScroll'),button=$('dailyPuzzleStart').getBoundingClientRect();return {width:board.width,height:board.height,frame:frame.height,scroll:scroll.scrollHeight-scroll.clientHeight,button:button.height}});
  assert(hubGeometry.width>=70&&Math.abs(hubGeometry.width-hubGeometry.height)<=2&&hubGeometry.height<=hubGeometry.frame+2,'daily preview fits '+JSON.stringify(hubGeometry));
  if(width===390)assert(hubGeometry.scroll<=2,'mobile puzzle hub fits '+JSON.stringify(hubGeometry));
  await page.screenshot({path:'previews/web-desktop/puzzle-hub-'+width+'.png'});
 // Desktop puzzle and offline match geometry share the same workspace, board
 // cap, and side panel. Check actual rectangles, not just CSS class names.
 const checkDesktopPuzzleLayout=async(w,h,daily)=>{
  const g=await page.evaluate(()=>{
   const rect=selector=>document.querySelector(selector).getBoundingClientRect().toJSON(),root=$('puzzlePage'),style=getComputedStyle(root);
   const board=rect('#puzzleBoard'),intro=rect('#puzzlePlayView .puzzleIntro'),header=rect('#puzzleMatchHeader');
   const controls=rect(root.dataset.dailyPlay==='true'?'#dailyPlayControls':'.puzzleFooter');
   const ad=rect('#webAdPuzzlePlay'),adDisplay=getComputedStyle($('webAdPuzzlePlay')).display;
   const labels=Array.from(document.querySelectorAll('.puzzleCoordinates'),el=>({rect:el.getBoundingClientRect().toJSON(),text:el.textContent}));
   const buttons=Array.from(document.querySelectorAll('.puzzleFooter button:not([hidden]),#dailyPlayControls button:not([hidden])')).filter(el=>el.getClientRects().length).map(el=>({rect:el.getBoundingClientRect().toJSON(),title:el.title,label:el.getAttribute('aria-label'),size:getComputedStyle(el).fontSize}));
   return {board,intro,header,controls,ad,adDisplay,labels,buttons,rail:rect('#desktopRail'),taskSize:parseFloat(getComputedStyle($('puzzleTask')).fontSize),n:puzzleSession.e.n,expectedFiles:Array.from({length:puzzleSession.e.n},(_,i)=>puzzleSession.e.name(i).replace(/\d+$/,'').toUpperCase()).join('')};
  });
  const {board,intro,header,controls,ad,adDisplay}=g;
  assert(Math.abs(board.width-board.height)<=1&&board.width<=560&&board.width>=180,'square reduced puzzle board: '+JSON.stringify(g));
  assert(board.left>=g.rail.right-1&&board.top>=0&&board.bottom<=h+1&&intro.right<=w-1,'board and panel fit: '+JSON.stringify(g));
  assert(intro.left-board.right>=35&&Math.abs(intro.width-310)<=1,'right-side panel: '+JSON.stringify(g));
  assert(Math.abs(header.left-board.left)<=1&&header.bottom<board.top&&Math.abs(intro.top-board.top)<=1,'header above board, task aligned to board top: '+JSON.stringify(g));
  assert(Math.abs(controls.left-intro.left)<=1&&controls.top-intro.bottom>=8&&controls.top-intro.bottom<=12,'controls directly under task: '+JSON.stringify(g));
  assert(g.labels.length===3&&g.labels[0].text===g.expectedFiles&&g.labels[1].text===g.expectedFiles,'engine file labels');
  assert(g.buttons.length&&g.buttons.every(b=>!b.title&&b.label&&b.size==='0px'&&b.rect.width>=44&&Math.abs(b.rect.height-46)<=1),'icon-only actions with localized labels and no duplicate native tooltip: '+JSON.stringify(g.buttons));
  if(!daily){const buttons=g.buttons;assert(Math.abs(buttons[0].rect.left-controls.left)<=1&&Math.abs(buttons.at(-1).rect.right-controls.right)<=1&&buttons.every(b=>Math.abs(b.rect.width-buttons[0].rect.width)<=1),'equal-width actions fill the panel')}
  if(adDisplay!=='none'){
   assert.equal(ad.width,300);assert.equal(ad.height,250);
   assert(ad.left>=intro.left-1&&ad.right<=intro.right+1&&ad.top-controls.bottom>=24&&Math.abs(ad.bottom-board.bottom)<=1,'ad aligned with board bottom: '+JSON.stringify(g));
  }
  if(daily)assert(await page.locator('#dailyPlayControls #puzzleTaskSteps').isVisible());
  const tip=page.locator('.desktopRailTip');
  const actions=page.locator('#puzzleBack,.puzzleFooter button:not([hidden]):enabled,#dailyPlayControls button:not([hidden]):enabled');
  for(const target of await actions.all()){
   if(!await target.isVisible())continue;
   await target.hover();await tip.waitFor();
   assert.equal(await tip.textContent(),await target.getAttribute('aria-label'));
   const bounds=await tip.boundingBox(),button=await target.boundingBox();
   assert(bounds.x>=0&&bounds.x+bounds.width<=w&&bounds.y>=0&&bounds.y+bounds.height<=h);
   assert(bounds.y>=button.y+button.height||bounds.y+bounds.height<=button.y,'tooltip outside action');
   await page.mouse.move(board.left+board.width/2,board.top+board.height/2);assert(await tip.isHidden());
  }

 };
  if(width===390||width===1366){
   const initial=await page.evaluate(()=>({id:dailyPuzzleFor().id,rating:proceduralRating(),count:profileSolvedCount(),active:JSON.stringify(proceduralStore.active),ledger:JSON.stringify(proceduralStore.ledger)}));
   await page.locator('#dailyPuzzleStart').click();assert(await page.evaluate(id=>puzzleSession.p.id===id&&puzzleSession.dailyDay===dailyPuzzleDay()&&!puzzleSession.ratedEligible,initial.id));

 // Daily mistakes never advance the board or deduct personal Elo.
 const dailyInitial=await page.evaluate(()=>({board:puzzleSession.g.b.join(','),turn:puzzleSession.g.turn,remaining:puzzleSession.remaining,log:puzzleSession.g.log.length,rating:proceduralRating(),ledger:JSON.stringify(proceduralStore.ledger),count:profileSolvedCount()}));
 assert.equal(await page.locator('#puzzleTask').textContent(),await page.evaluate(()=>['Win the game in one move','Win the game in two moves','Win the game in three moves'][puzzleSession.remaining-1]));
 assert(await page.evaluate(()=>puzzleSession.p.strictDaily&&puzzleSession.solutions.length===1&&['king','escape'].includes(puzzleObjectiveKind(puzzleSession.p))));
 assert.equal(await page.locator('#puzzleTaskSteps .dailyHeart.alive').count(),5);
 assert(await page.locator('#puzzleRestart').isHidden());assert(await page.locator('#puzzleNext').isHidden());assert(await page.locator('#puzzleBack').isVisible());
 assert(await page.locator('#dailyPlayControls #puzzleSolution').isVisible());assert.equal(await page.locator('#dailyPlayControls #puzzleTaskSteps').count(),1);
 const checkDailyLayout=async(w,h)=>{
  if(w>=1000){await checkDesktopPuzzleLayout(w,h,true);return}
  const g=await page.evaluate(()=>{const rect=id=>document.getElementById(id).getBoundingClientRect(),board=rect('puzzleBoard'),area=rect('dailyBoardArea'),intro=$('puzzlePlayView').querySelector('.puzzleIntro').getBoundingClientRect(),hearts=rect('puzzleTaskSteps'),hint=rect('puzzleSolution');return {left:board.left-area.left,right:area.right-board.right,boardLeft:board.left,boardRight:board.right,boardTop:board.top,boardBottom:board.bottom,heartsTop:hearts.top,heartsBottom:hearts.bottom,heartsCenter:(hearts.left+hearts.right)/2,hintTop:hint.top,hintBottom:hint.bottom,hintLeft:hint.left,hintRight:hint.right,areaTop:area.top,areaBottom:area.bottom,introTop:intro.top,introBottom:intro.bottom,taskSize:parseFloat(getComputedStyle($('puzzleTask')).fontSize),variantSize:parseFloat(getComputedStyle($('puzzleTitle')).fontSize)}});
  assert(g.boardLeft>=15&&g.boardRight<=w-15,'daily board side gutters: '+JSON.stringify(g));
  assert(g.hintBottom<=h+1&&g.boardBottom<=g.heartsTop+1&&g.boardBottom<=g.hintTop+1,'controls below board and visible: '+JSON.stringify(g));
  assert(g.taskSize>=g.variantSize+6,'daily objective is primary: '+JSON.stringify(g));
  if(h>550||w<=h){
   assert(Math.abs((g.introTop-g.areaTop)-(g.boardTop-g.introBottom))<=2,'objective vertically centered above board: '+JSON.stringify(g));
   assert(Math.abs((g.heartsTop-g.boardBottom)-(g.hintTop-g.heartsBottom))<=2,'lives vertically centered between board and hint: '+JSON.stringify(g));
   assert(Math.abs(g.hintLeft-g.boardLeft)<=2&&Math.abs(g.hintRight-g.boardRight)<=2,'hint spans board width: '+JSON.stringify(g));
   assert(Math.abs(g.heartsCenter-(g.boardLeft+g.boardRight)/2)<=2,'lives centered: '+JSON.stringify(g));
   assert(g.areaBottom-g.hintBottom<=3,'hint anchored at bottom, no unused trailing space: '+JSON.stringify(g));
   assert(g.hintTop>=g.heartsBottom,'hint below lives: '+JSON.stringify(g));
  }
 };
 await checkDailyLayout(width,height);
 if(width===390){for(const [w,h] of [[420,740],[320,600],[390,844],[844,390]]){await page.setViewportSize({width:w,height:h});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await checkDailyLayout(w,h);await page.screenshot({path:'previews/web-desktop/daily-layout-'+w+'x'+h+'.png'})}await page.setViewportSize({width,height});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))}
 await page.screenshot({path:'previews/web-desktop/daily-play-'+width+'.png'});
 // The first hint reveals a piece only. The next one reveals exactly one destination.
 const hintMove=await page.evaluate(()=>puzzleSession.solutions[0].slice());
 await page.locator('#puzzleSolution').click();
 assert.equal(await page.locator('#puzzleBoard .puzzleHintFrom').count(),1);
 assert.equal(await page.locator('#puzzleBoard .puzzleHintTo').count(),0);
 assert(await page.locator('#puzzleBoard .sq').nth(hintMove[0]).evaluate(el=>el.classList.contains('puzzleHintFrom')));
 await page.locator('#puzzleSolution').click();
 assert.equal(await page.locator('#puzzleBoard .puzzleHintTo').count(),1);
 assert(await page.locator('#puzzleBoard .sq').nth(hintMove[1]).evaluate(el=>el.classList.contains('puzzleHintTo')));
 assert(await page.evaluate(v=>puzzleSession.g.b.join(',')===v.board&&puzzleSession.g.log.length===v.log&&puzzleSession.remaining===v.remaining&&proceduralRating()===v.rating&&puzzleSession.dailyLives===5&&puzzleSession.assisted,dailyInitial));
 if(hintMove.length===2)assert(await page.locator('#puzzleSolution').isDisabled());
 // Exercise a real multi-capture prefix shape independently of today's puzzle.
 assert(await page.evaluate(()=>{const s={solutions:[[2,4,8,9]],path:[],hint:0};let h=puzzleHintState(s);if(h.next!==1||h.targets.length)return false;s.hint=h.next;h=puzzleHintState(s);if(h.from!==2||h.next!==2||h.targets.length)return false;s.hint=h.next;h=puzzleHintState(s);if(h.targets.join()!=='4'||h.next!==3)return false;s.path=[2,4];h=puzzleHintState(s);if(h.from!==4||h.targets.length||h.next!==3)return false;s.hint=h.next;h=puzzleHintState(s);if(h.targets.join()!=='8'||h.next!==4)return false;s.hint=h.next;return !puzzleCanReveal(s)&&puzzleHintState(s).targets.join()==='8,9'}));
 await page.evaluate(()=>puzzleSubmit([-1,-2]));assert.equal(await page.locator('#puzzleTaskSteps .dailyHeart.alive').count(),5);
 for(let lives=4;lives>=(width===390?0:4);lives--){
  assert(await page.evaluate(async()=>{const s=puzzleSession,m=s.e.moves(s.g.b,s.g.turn).find(m=>!s.solutions.some(x=>x.join()===m.join()));if(!m)return false;await puzzleSubmit(m);return true}));
  assert.equal(await page.locator('#puzzleTaskSteps .dailyHeart.alive').count(),lives);
  assert(await page.evaluate(v=>puzzleSession.g.b.join(',')===v.board&&puzzleSession.g.turn===v.turn&&puzzleSession.remaining===v.remaining&&puzzleSession.g.log.length===v.log&&proceduralRating()===v.rating&&JSON.stringify(proceduralStore.ledger)===v.ledger&&profileSolvedCount()===v.count,dailyInitial));
  assert(await page.locator('#puzzleWrongDialog').isHidden());
  if(lives>0){assert(await page.locator('#puzzleFeedback').isVisible());assert(await page.evaluate(()=>!puzzleSession.finished))}
 }
 if(width===390){
  assert(await page.locator('#puzzleResultModal').isVisible());assert(await page.locator('#puzzleResultNext').isVisible());assert(await page.locator('#puzzleResultRetry').isHidden());assert(await page.evaluate(()=>puzzleSession.failed&&dailyAttemptStatus(dailyPuzzleDay())==='failed'));assert(await page.locator('#dailyResultStreak').isVisible());assert.equal(await page.locator('#dailyResultWeek .today[data-status=failed]').count(),1);assert.equal(await page.locator('#dailyResultStreakCount').textContent(),'0');
  await page.locator('#puzzleResultNext').click();assert(await page.locator('#dailyPuzzleStart').isHidden());assert(await page.locator('#dailyPuzzleBoard').isHidden());assert.equal(await page.evaluate(()=>startDailyPuzzle()),false);
  await page.reload();await page.locator('#puzzlePage').waitFor();
  assert.equal(await page.evaluate(()=>dailyAttemptStatus(dailyPuzzleDay())),'failed');assert.equal(await page.locator('#dailyHubWeek .today[data-status=failed]').count(),1);assert(await page.locator('#dailyPuzzleStart').isHidden());assert.equal(await page.evaluate(()=>startDailyPuzzle()),false);
 }else{
  await page.locator('#puzzleBack').click();assert.equal(await page.locator('#dailyPuzzleStart').textContent(),'Continue puzzle');
  await page.reload();await page.locator('#desktopRail [data-route=puzzles]').waitFor();if(await page.locator('#puzzlePage').isHidden())await page.locator('#desktopRail [data-route=puzzles]').click();
  await page.locator('#dailyPuzzleStart').click();assert.equal(await page.locator('#puzzleTaskSteps .dailyHeart.alive').count(),4);
  assert(await page.evaluate(v=>puzzleSession.g.b.join(',')===v.board&&puzzleSession.assisted&&proceduralRating()===v.rating,dailyInitial));
   for(let i=0;i<5;i++){if(await page.evaluate(()=>puzzleSession.finished))break;await page.evaluate(()=>puzzleSubmit(puzzleSession.solutions[0].slice()));await page.waitForFunction(()=>puzzleSession&&!puzzleSession.locked)}
   await page.locator('#puzzleResultModal').waitFor();assert(await page.evaluate(()=>puzzleSession.finished&&!puzzleSession.failed&&dailyPuzzleSolved(dailyPuzzleDay())));assert.equal(await page.evaluate(()=>proceduralRating()),initial.rating);assert.equal(await page.evaluate(()=>JSON.stringify(proceduralStore.ledger)),initial.ledger);assert.equal(await page.evaluate(()=>JSON.stringify(proceduralStore.active)),initial.active);assert.equal(await page.evaluate(()=>profileSolvedCount()),initial.count+1);assert(await page.evaluate(()=>dailyActivityRows().some(x=>x.day===streakLocalDay())));
   assert.equal(await page.locator('#puzzleResultTitle').textContent(),'Daily puzzle solved!');assert.equal(await page.locator('#puzzleResultModal').getAttribute('data-outcome'),'win');assert(await page.locator('#dailyResultStreak').isVisible());assert.equal(await page.locator('#dailyResultStreakCount').textContent(),await page.evaluate(()=>String(dailyStreakSummary().current)));assert.equal(await page.locator('#dailyResultWeek .dailyResultDay').count(),7);assert.equal(await page.locator('#dailyResultWeek .today.played').count(),1);assert(await page.locator('#puzzleResultRetry').isHidden());assert(await page.locator('#puzzleResultNext').isVisible());assert.equal(await page.locator('#puzzleResultNext').textContent(),'Back to puzzles');await page.screenshot({path:'previews/web-desktop/daily-result-'+width+'.png',animations:'disabled'});await page.locator('#puzzleResultNext').click();await page.locator('.dailyPuzzleCard[data-state=solved]').waitFor();assert(await page.locator('#puzzleHubView').isVisible());assert.equal(await page.locator('#dailyHubWeek .today.played').count(),1);assert.equal(await page.locator('#dailyHubStreakCount').textContent(),await page.evaluate(()=>String(dailyStreakSummary().current)));await page.screenshot({path:'previews/web-desktop/puzzle-hub-solved-'+width+'.png'});await page.reload();await page.locator(desktop?'#desktopRail [data-route=puzzles]':'#puzzleOpen').waitFor();if(await page.locator('#puzzlePage').isHidden())await page.locator(desktop?'#desktopRail [data-route=puzzles]':'#puzzleOpen').click();await page.locator('.dailyPuzzleCard[data-state=solved]').waitFor();assert.equal(await page.evaluate(()=>profileSolvedCount()),initial.count+1);assert.equal(await page.evaluate(()=>dailyPuzzleFor().id),initial.id);
   assert(await page.locator('#dailyPuzzleStart').isHidden());assert(await page.locator('#dailyPuzzleBoard').isHidden());assert.equal(await page.evaluate(()=>startDailyPuzzle()),false);assert.equal(await page.locator('#dailyHubWeek .today.played .streakFlame').count(),1);
 }

  }
  if(desktop){
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.webDesktop),'true');
   assert(await page.locator('#desktopRail').isVisible());
   assert(await page.locator('#bottomNav').isHidden());
   await page.screenshot({path:'previews/web-desktop/puzzles-'+width+'.png'});
   await page.waitForURL('**/puzzles');
   await page.locator('#proceduralStart').click();await page.locator('#puzzleBoard').waitFor();assert(await page.locator('#puzzleRestart').isVisible());assert(await page.locator('.puzzleFooter #puzzleSolution').isVisible());assert(await page.locator('.puzzleIntro #puzzleTaskSteps').isVisible());assert(await page.locator('#dailyPlayControls').isHidden());assert(await page.locator('#dailyBoardArea').isHidden());assert(await page.locator('.puzzlePlayContent > .puzzleBoardSlot #puzzleBoard').isVisible());
   await checkDesktopPuzzleLayout(width,height,false);
   assert(await page.locator('#puzzleRestart svg').isHidden(),'consistent text-only training actions');
   const beforeHint=await page.evaluate(()=>({rating:proceduralRating(),board:puzzleSession.g.b.join(','),move:puzzleSession.solutions[0].slice()}));
   assert(await page.evaluate(()=>puzzleReveal()));assert.equal(await page.locator('#puzzleBoard .puzzleHintFrom').count(),1);assert.equal(await page.locator('#puzzleBoard .puzzleHintTo').count(),0);
   assert(await page.evaluate(()=>puzzleReveal()));assert.equal(await page.locator('#puzzleBoard .puzzleHintTo').count(),1);
   assert(await page.evaluate(v=>puzzleSession.freeHintUsed&&puzzleSession.hint===2&&proceduralRating()===v.rating&&puzzleSession.g.b.join(',')===v.board&&proceduralStore.active.hint===2,beforeHint));
   await page.screenshot({path:'previews/web-desktop/puzzles-'+width+'.png'});
   await page.locator('#desktopRail [data-route=games]').click();
   await page.locator('#desktopGallery [data-game=brandubh]').waitFor();
   await page.waitForURL('**/local');
   assert(await page.locator('#variants').isHidden());
   assert.equal(await page.locator('#desktopRail .desktopNavButton').count(),4);
   assert.equal(await page.locator('#desktopBrandLink').textContent(),'Tafl Club');
   assert.equal(await page.locator('#desktopBrandLink').getAttribute('href'),'/local');
   const activeNav=page.locator('#desktopRail [data-route=games]');await page.mouse.move(width-5,height-5);
   const navStyle=()=>activeNav.evaluate(b=>{const c=getComputedStyle(b);return [c.backgroundColor,c.color,c.boxShadow,c.filter,c.borderColor]});
   await activeNav.evaluate(b=>Promise.all(b.getAnimations().map(a=>a.finished.catch(()=>{}))));
   const beforeHover=await navStyle();await activeNav.hover();assert.deepEqual(await navStyle(),beforeHover,'active navigation must not change on hover');
   await activeNav.evaluate(b=>Promise.all(b.getAnimations().map(a=>a.finished.catch(()=>{}))));assert.deepEqual(await navStyle(),beforeHover,'active navigation must stay unchanged after hover settles');
   const tools=page.locator('#desktopUtility button');assert.equal(await tools.count(),4);
   assert.deepEqual(await tools.evaluateAll(bs=>bs.map(b=>b.dataset.route||b.id)),['friends','invitations','desktopThemeToggle','desktopCollapse']);
   const expanded=await tools.evaluateAll(bs=>bs.map(b=>({x:b.getBoundingClientRect().x,y:b.getBoundingClientRect().y})));assert(expanded[0].x<expanded[1].x&&expanded[1].x<expanded[2].x&&expanded[2].x<expanded[3].x&&Math.abs(expanded[0].y-expanded[3].y)<2);
   await page.screenshot({path:'previews/web-desktop/home-'+width+'.png'});
   await page.locator('#desktopCollapse').click();
   await page.waitForFunction(()=>document.documentElement.dataset.webCollapsed==='true');
   assert((await page.locator('#desktopRail').boundingBox()).width<=70);
   const stacked=await page.locator('#desktopUtility button').evaluateAll(bs=>bs.map(b=>({x:b.getBoundingClientRect().x,y:b.getBoundingClientRect().y})));assert(stacked[0].y<stacked[1].y&&stacked[1].y<stacked[2].y&&stacked[2].y<stacked[3].y&&Math.abs(stacked[0].x-stacked[3].x)<2);
   await page.locator('#desktopUtility [data-route=friends]').hover();assert(await page.locator('#desktopAccountMenu').isHidden());
   const tip=page.locator('.desktopRailTip');
   for(const selector of ['#desktopUtility [data-route=friends]','#desktopRail [data-route=puzzles]','#desktopThemeToggle','#desktopCollapse']){
    const target=page.locator(selector);await target.hover();await tip.waitFor();
    assert.equal(await tip.textContent(),await target.getAttribute('aria-label'));assert((await tip.boundingBox()).x>=(await page.locator('#desktopRail').boundingBox()).width)
   }
   await page.mouse.move(450,250);assert(await tip.isHidden());
   await page.reload();await page.locator('#desktopGallery .desktopGameCard').first().waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.webCollapsed),'true');
   await page.locator('#desktopCollapse').click();
   await page.locator('#desktopProfileTrigger').hover();await page.locator('#desktopAccountMenu').waitFor();
   assert.deepEqual(await page.locator('#desktopAccountMenu button').evaluateAll(bs=>bs.map(b=>b.dataset.route)),['profile','settings','auth']);
   await page.screenshot({path:'previews/web-desktop/account-'+width+'.png'});
   await page.locator('#desktopAccountMenu [data-route=profile]').click();await page.locator('#statsPage').waitFor();await page.waitForURL('**/profile');
   await page.locator('#profileOverview').waitFor();
   assert.equal(await page.locator('#profileMetrics strong').count(),3);assert.equal(await page.locator('.activityCell').count(),364);assert.equal(await page.locator('#profileAchievementPreview svg').count(),3);assert.equal(await page.locator('#profilePuzzleRatingValue').count(),0);
   await page.locator('.clubMore').click();
   assert.equal(await page.locator('.clubGrid article').count(),30);
   assert.equal(await page.locator('.clubGrid progress').count(),30);
   assert.deepEqual(await page.evaluate(()=>clubCounts([{opponent:'ai',win:1,human:1,why:'Король захвачен',moves:6,day:10,clockMinutes:5},{opponent:'local',win:2,moves:8,day:11}],[{outcome:'solved',day:12}],4,[],[])),[1,1,0,1,0,1,4,1,3,1]);
   await page.screenshot({path:'previews/web-desktop/achievements-'+width+'.png'});
   await page.keyboard.press('Escape');await page.locator('.clubCollection').waitFor({state:'detached'});
   assert(await page.locator('#profileQuickEdit').isHidden());assert(await page.locator('#statsBack').isHidden());assert(await page.locator('#statsTitle').isHidden());assert(await page.locator('#profileStatistics').isHidden());assert.equal(await page.locator('#profileActivityDetail').textContent(),await page.locator('.activityCell[aria-current=date]').getAttribute('title'));assert(!((await page.locator('#profileActivityDetail').textContent()).includes('activities')));assert.equal(await page.locator('#statsGamePanel .statsNote').count(),0);assert(Math.abs((await page.locator('.profileActivity').boundingBox()).width-(await page.locator('.profileAchievements').boundingBox()).width)<2);
   await context.grantPermissions(['clipboard-read','clipboard-write']);await page.evaluate(()=>{onlinePlayer={...onlinePlayer,public_id:'123456'};onlineRenderProfileId()});await page.locator('#profilePublicId').click();await page.waitForFunction(async()=>await navigator.clipboard.readText()==='123456');
   const activity=page.locator('#profileActivityScroll');assert.equal(await activity.evaluate(e=>getComputedStyle(e).scrollbarWidth),'none');
   await activity.evaluate(e=>{e.scrollLeft=e.scrollWidth});
   const end=await activity.evaluate(e=>e.scrollLeft),dayBefore=await page.locator('#profileActivityDetail').textContent();
   if(end>25){const b=await activity.boundingBox();await page.mouse.move(b.x+b.width*.3,b.y+48);await page.mouse.down();await page.mouse.move(b.x+b.width*.75,b.y+48,{steps:8});await page.mouse.up();assert((await activity.evaluate(e=>e.scrollLeft))<end-20,'mouse drag must move calendar '+width);assert.equal(await page.locator('#profileActivityDetail').textContent(),dayBefore,'drag must not select a day');const day=await activity.evaluate(e=>{const r=e.getBoundingClientRect();return [...e.querySelectorAll('button:not(:disabled)')].find(b=>{const q=b.getBoundingClientRect();return q.left>=r.left+5&&q.right<=r.right-5&&b.getAttribute('aria-pressed')!=='true'})?.dataset.day});assert(day);await activity.locator('[data-day="'+day+'"]').click();assert.equal(await activity.locator('[data-day="'+day+'"]').getAttribute('aria-pressed'),'true');await activity.evaluate(e=>{e.scrollLeft=e.scrollWidth})}
   await page.screenshot({path:'previews/web-desktop/profile-'+width+'.png'});
   await page.locator('#profileStatsTab').click();await page.locator('#profileStatistics').waitFor();
   await page.screenshot({path:'previews/web-desktop/profile-games-empty-'+width+'.png'});
   await page.evaluate(()=>{const now=Date.now(),fixture=Array.from({length:15},(_,i)=>{const id='desktop-test-'+i,mode=i%2?'tablut':'brandubh',boardSize=i%2?9:7;return {id,mode,boardSize,opponent:'ai',human:1,level:0,win:i%3?1:2,moves:10,at:now-i*86400000,day:streakLocalDay(new Date(now-i*86400000)),rating:makeMatchRating(id,mode,'ai',1,0,true,600,boardSize)}});const old={id:'retired-fixture',mode:'ardri',boardSize:7,opponent:'ai',human:1,level:0,win:1,moves:10,at:now,day:streakLocalDay(new Date(now)),rating:makeMatchRating('retired-fixture','ardri','ai',1,0,true,600,7)};localStorage.setItem(RESULTS,JSON.stringify([...fixture,old]));galleryPrefs.favorites.push('ardri');renderProfile()});
   await page.evaluate(()=>renderStats());
   await page.locator('#profileRatingGraph .profileGraphLine').waitFor();
   const assertGamesLayout=async()=>{const geometry=await page.evaluate(()=>{const panel=document.querySelector('#statsGamePanel'),rect=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}},blocks=[...panel.children].filter(el=>!el.hidden&&el.getClientRects().length&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0).map(el=>({name:el.id||el.className||el.tagName,...rect(el)})),p=rect(panel),overlap=[];for(let i=0;i<blocks.length;i++)for(let j=i+1;j<blocks.length;j++){const a=blocks[i],b=blocks[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)overlap.push([a.name,b.name])}return {overlap,outside:blocks.filter(b=>b.left<p.left-2||b.right>p.right+2).map(b=>b.name),chart:rect(document.querySelector('.profileGraphCard')),variants:rect(document.querySelector('.webProfileVariants'))}});assert.deepEqual(geometry.overlap,[],'overlapping games blocks '+width+' '+JSON.stringify(geometry));assert.deepEqual(geometry.outside,[],'games overflow '+width);if(width>1200)assert(geometry.chart.right<=geometry.variants.left+1&&Math.abs(geometry.chart.top-geometry.variants.top)<2,'chart and ratings must be side by side '+width);else assert(geometry.chart.bottom<=geometry.variants.top+1,'chart and ratings must stack '+width)};
   await page.locator('#profileRecentModes [data-kind=local]').click();
   assert(await page.locator('#statsLocal').isVisible());assert(await page.locator('#statsAi').isHidden());assert(await page.locator('.profileGraphCard').isHidden());
   assert.equal(await page.locator('#statsRecent .recentGame').count(),0);
   await page.locator('#statsFiltersOpen').click();assert(await page.locator('#statsLevel').isHidden());await page.locator('#statsFiltersDone').click();
   await page.locator('#profileRecentModes [data-kind=offline]').click();
   await assertGamesLayout();await page.evaluate(()=>{lang='ru';applyLanguage();renderStats()});await assertGamesLayout();await page.screenshot({path:'previews/web-desktop/profile-games-ru-'+width+'.png'});await page.evaluate(()=>{lang='en';applyLanguage();renderStats()});
   assert.equal(await page.locator('#statsRecent .recentGame').count(),5);assert.equal(await page.locator('#statsVariant option[value=ardri]').count(),0);assert.equal(await page.locator('#statsSize option[value="5"]').count(),0);
   await page.locator('#statsRecentMore').click();assert(await page.locator('#profileFullHistory').isVisible());assert.equal(await page.locator('#profileFullHistoryList .recentGame').count(),15);await page.screenshot({path:'previews/web-desktop/profile-history-'+width+'.png'});
   await page.locator('#profileFullFilters').click();await page.locator('#statsVariant').selectOption('brandubh');await page.locator('#statsFiltersDone').click();assert.equal(await page.locator('#profileFullHistoryList .recentGame').count(),8);await page.locator('#statsBack').click();
   const plot=page.locator('#profileRatingGraph');await plot.focus();await page.keyboard.press('Home');const initial=await plot.getAttribute('aria-valuenow');await page.keyboard.press('End');assert.notEqual(await plot.getAttribute('aria-valuenow'),initial);
   await page.locator('#profileChartRanges [data-range="all"]').click();await page.screenshot({path:'previews/web-desktop/profile-games-'+width+'.png'});
   // Delay the detail request and verify no archive list is shown in the meantime.
   await page.evaluate(()=>{const fixture={id:'web-profile-replay',family:'brandubh',board_size:7,host_side:1,is_host:true,host_name:'Player',guest_name:'Friend',status:'paired',winner:2,finish_reason:'resigned',clock_minutes:0,moves:[],move_count:0,finished_at:new Date().toISOString()};window.webProfileCalls=[];window.webOriginalRpc=onlineRpc;window.webOriginalOwner=profileRecentOwner;profileRecentOwner=()=> 'web-profile-fixture';onlineRpc=async(action,payload)=>{window.webProfileCalls.push(action);if(action==='history')return {items:[fixture],more:false};if(action==='detail'){await new Promise(r=>setTimeout(r,350));return fixture}if(action==='state')return {room:null,rooms:[],invites:[],friends:[]};return window.webOriginalRpc(action,payload)}});
   await page.locator('#profileRecentModes [data-kind=online]').click();await page.locator('#statsRecent .profileOnlineGame').waitFor();assert.equal(await page.locator('#statsRecent .profileOnlineGame>span').first().evaluate(el=>getComputedStyle(el).textAlign),'left');
   await page.evaluate(()=>{window.webProfileCalls=[]});await page.locator('#statsRecent .profileOnlineGame').click();await page.waitForFunction(()=>onlineVisible()&&onlineView==='archiveGame');assert.equal(await page.locator('#onlineContent .onlineArchiveMeta').count(),0);await page.locator('.onlineReplayPly').waitFor();assert.deepEqual(await page.evaluate(()=>window.webProfileCalls.filter(x=>x==='history'||x==='detail')),['detail']);await page.locator('#onlineBack').click();await page.locator('#statsRecent .profileOnlineGame').waitFor();assert(await page.locator('#profileStatistics').isVisible());
   await page.locator('#statsRecentMore').click();await page.locator('#onlineContent .onlineArchiveMeta').waitFor();await page.getByRole('button',{name:'Replay',exact:true}).click();await page.locator('.onlineReplayPly').waitFor();await page.locator('#onlineBack').click();await page.locator('#onlineContent .onlineArchiveMeta').waitFor();await page.locator('#onlineBack').click();await page.locator('#statsRecent .profileOnlineGame').waitFor();assert(await page.locator('#profileStatistics').isVisible());
   await page.locator('#profileRecentModes [data-kind=offline]').click();await page.evaluate(()=>{onlineRpc=window.webOriginalRpc;profileRecentOwner=window.webOriginalOwner;delete window.webOriginalRpc;delete window.webOriginalOwner;delete window.webProfileCalls});
   await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.documentElement.dataset.webDesktop==='false');assert(await page.locator('#profileQuickEdit').isVisible());assert(await page.locator('#profileStatistics').isVisible());
   await page.setViewportSize({width,height});await page.waitForFunction(()=>document.documentElement.dataset.webDesktop==='true');assert(await page.locator('#profileStatistics').isVisible());
   await page.evaluate(()=>{localStorage.removeItem(RESULTS);renderProfile();renderStats()});

   await page.locator('#desktopBrandLink').click();await page.waitForURL('**/local');await page.locator('#desktopGallery [data-game=brandubh]').waitFor();
   await page.locator('#desktopThemeToggle').click();const switchedTheme=await page.evaluate(()=>document.documentElement.dataset.theme);
   assert.equal(await page.evaluate(()=>localStorage.getItem('tafl.theme')),switchedTheme);
   await page.locator('#desktopProfileTrigger').hover();await page.locator('#desktopAccountMenu [data-route=settings]').click();
   await page.waitForURL('**/settings');await page.locator('#desktopSettingsPage').waitFor();
   assert.equal(await page.locator('#desktopSettingsPage .desktopSettingsRow').count(),3);
   assert(await page.locator('#closeSettings').isHidden());assert.equal(await page.locator('#desktopSetting_themeSelect').count(),0);assert.equal(await page.locator('.desktopSettingsVersion').count(),0);
   // Visibility alone does not detect a popover painted behind a full-page settings panel.
   const assertAccountHit=async()=>{
    await page.locator('#desktopProfileTrigger').hover();
    await page.locator('#desktopAccountMenu').waitFor();
    const hits=await page.locator('#desktopAccountMenu button').evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
    assert(hits.length===3&&hits.every(Boolean),'profile menu must be above workspace panels '+width);
   };
   await assertAccountHit();await page.screenshot({path:'previews/web-desktop/settings-account-'+width+'.png'});
   await page.locator('#desktopAccountMenu [data-route=profile]').click();await page.waitForURL('**/profile');
   await page.locator('#desktopProfileTrigger').hover();await page.locator('#desktopAccountMenu [data-route=settings]').click();await page.waitForURL('**/settings');await page.locator('#desktopSettingsPage').waitFor();
   await page.locator('#desktopCollapse').click();await page.waitForFunction(()=>document.documentElement.dataset.webCollapsed==='true');
   await assertAccountHit();await page.locator('#desktopAccountMenu [data-route=settings]').click();
   await page.locator('#desktopCollapse').click();await page.waitForFunction(()=>document.documentElement.dataset.webCollapsed==='false');

   assert(await page.locator('#hapticEnabled').isHidden());assert(await page.locator('#tutorialVisible').isHidden());assert(await page.locator('#settingsNotifications').isHidden());
   await page.locator('#desktopThemeToggle').click();assert.notEqual(await page.evaluate(()=>document.documentElement.dataset.theme),switchedTheme);
   await page.locator('#desktopThemeToggle').click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),switchedTheme);
   const motion=page.locator('#desktopSetting_animationEnabled');const checkSwitch=async(checked)=>{await motion.setChecked(checked);await motion.evaluate(b=>Promise.all(b.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{}))));const g=await motion.evaluate(b=>{const p=getComputedStyle(b,'::before'),r=b.getBoundingClientRect();return {width:r.width,height:r.height,left:parseFloat(p.left),top:parseFloat(p.top),knob:parseFloat(p.width),transform:p.transform}});assert(g.width===40&&g.height===22&&g.left===(checked?20:2)&&g.top===2&&g.knob===16&&g.transform==='none'&&g.left+g.knob<g.width,'switch geometry '+JSON.stringify(g))};await checkSwitch(false);assert.equal(await page.evaluate(()=>localStorage.getItem('tafl.animations')),'off');await checkSwitch(true);
   const sound=page.locator('#desktopSetting_soundEnabled');await sound.setChecked(false);assert.equal(await page.evaluate(()=>localStorage.getItem('tafl.sound')),'off');
   await page.locator('#desktopSetting_language').selectOption('ru');await page.waitForFunction(()=>document.documentElement.lang==='ru');
   await page.locator('#desktopSetting_language').selectOption('en');await page.waitForFunction(()=>document.documentElement.lang==='en');
   await page.screenshot({path:'previews/web-desktop/settings-'+width+'.png'});
   await page.locator('#desktopSetting_aboutBtn').click();await page.locator('#guidePage').waitFor();assert.equal(await page.locator('#guideTitle').textContent(),'About the project');assert.equal(await page.locator('.desktopProjectIntro h1').textContent(),'Tafl Club');assert.equal(await page.locator('.desktopProjectIntro p').textContent(),'An ancient contest of escape and siege. One king, two unequal armies.');await assertAccountHit();await page.mouse.move(width-5,height-5);assert.equal(await page.locator('.aboutVersion').count(),0);assert(await page.locator('[data-legal=privacy]').isVisible());await page.screenshot({path:'previews/web-desktop/about-'+width+'.png'});await page.locator('[data-legal=privacy]').click();await page.locator('.legalSection').first().waitFor();await page.locator('#desktopBrandLink').click();await page.waitForURL('**/local');await page.locator('#desktopProfileTrigger').hover();await page.locator('#desktopAccountMenu [data-route=settings]').click();await page.locator('#desktopSettingsPage').waitFor();
   await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.documentElement.dataset.webDesktop==='false');assert(await page.locator('#desktopSettingsPage').isHidden());assert(await page.locator('#settingsProfile').isHidden());assert(await page.locator('#guestSignInCard').isVisible());
   await page.setViewportSize({width,height});await page.waitForFunction(()=>document.documentElement.dataset.webDesktop==='true');await page.locator('#desktopBrandLink').click();await page.waitForURL('**/local');

   await page.locator('#desktopRail [data-route=learn]').click();await page.locator('#desktopLearnStart').waitFor();await page.waitForURL('**/learn');
   await page.screenshot({path:'previews/web-desktop/learn-'+width+'.png'});
   await page.locator('#desktopLearnStart').click();await page.locator('#desktopLessonList .desktopLessonItem').first().waitFor();
   await page.screenshot({path:'previews/web-desktop/lesson-'+width+'.png'});
   await page.locator('#tutorialBack').click();
   await page.goto(origin+'/online');await page.locator('#desktopOnlineLobby').waitFor();
   await page.waitForFunction(()=>!onlineBusy);
   assert(await page.locator('#desktopSavedSection').isHidden());
   // Mock successful state read and reproduce the screenshot scenario: a friend, no active games.
   await page.evaluate(()=>{onlineError='';onlineNotice='';onlineBusy=false;onlineRooms=[];onlineFriends=[{id:'accepted-fixture',status:'accepted',score:{wins:5,losses:3,draws:1},player:{name:'Long player name for layout',online:false}}];onlineInvites=[];renderOnline()});
   await page.locator('#desktopOnlineLobby .desktopLobbyFriend').waitFor();assert.equal(await page.locator('#desktopOnlineLobby .onlineFriendScore').textContent(),'5:3');
   const assertLobbyFit=async()=>{
    const fit=await page.evaluate(()=>{const g=document.querySelector('.desktopLobbyGames').getBoundingClientRect(),f=document.querySelector('.desktopLobbyFriends').getBoundingClientRect(),h=document.querySelector('.desktopLobbyHeader').getBoundingClientRect();return g.right<=f.left+1&&g.top>=h.bottom-1&&f.top>=h.bottom-1&&f.right<=innerWidth+1&&g.width>160&&f.width>180});
    assert(fit,'online lobby panels must never overlap '+width)
   };
   await assertLobbyFit();
   assert((await page.locator('.desktopLobbyGames').boundingBox()).height<260,'empty lobby should be compact');
   await page.screenshot({path:'previews/web-desktop/online-'+width+'.png'});
   await page.evaluate(()=>{onlineRooms=[{id:'fixture-room-1',family:'brandubh',board_size:7,clock_minutes:5,status:'paired',is_host:true,host_side:1,host_name:'Fixture',guest_name:'Another player',move_count:2,moves:[]},{id:'fixture-room-2',family:'copenhagen',board_size:11,clock_minutes:0,status:'waiting',is_host:true,host_side:2,host_name:'Fixture',move_count:0,moves:[]}];onlineInvites=[{id:'fixture-invite',incoming:true,status:'pending'}];renderOnline()});
   await page.locator('.desktopLobbyRoom').first().waitFor();assert.equal(await page.locator('.desktopLobbyRoom').count(),2);
   await assertLobbyFit();assert(await page.locator('.desktopLobbyInbox').isVisible());
   await page.screenshot({path:'previews/web-desktop/online-active-'+width+'.png'});
   await page.locator('#desktopCollapse').click();await page.waitForFunction(()=>document.documentElement.dataset.webCollapsed==='true');await assertLobbyFit();
   await page.locator('#desktopCollapse').click();await page.waitForFunction(()=>document.documentElement.dataset.webCollapsed==='false');
   // Check navigation without making a server-side room or invitation.
   await page.locator('.desktopLobbyActions .desktopLobbyPrimary').click();await page.locator('.onlineFamily').first().waitFor();
   await page.locator('#onlineBack').click();await page.locator('#desktopOnlineLobby').waitFor();
   await page.locator('.desktopLobbyActions .desktopLobbyButton').first().click();await page.locator('#onlineCode').waitFor();
   await page.locator('#onlineBack').click();await page.locator('#desktopOnlineLobby').waitFor();
   await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.documentElement.dataset.webDesktop==='false');
   assert(await page.locator('#desktopOnlineLobby').isHidden());assert(await page.locator('.onlineLobbyActions').isVisible());
   await page.setViewportSize({width,height});await page.waitForFunction(()=>document.documentElement.dataset.webDesktop==='true');
   await page.waitForFunction(()=>!onlineBusy);

   // Inject only a local fixture for the attention badge: no real account or network writes.
   await page.evaluate(()=>{accountUser={id:'test-user',is_anonymous:false,identities:[{provider:'google'}]};onlineFriends=[{id:'fixture-request',incoming:true,status:'pending',player:{name:'Fixture'}}];onlineInvites=[];renderOnline()});
   await page.locator('#desktopUtility [data-route=friends] .desktopUtilityBadge').waitFor();
   assert.equal(await page.locator('#desktopUtility [data-route=friends] .desktopUtilityBadge').textContent(),'1');
   assert(await page.locator('#desktopUtility [data-route=invitations] .desktopUtilityBadge').isHidden());
   await page.locator('#desktopUtility [data-route=friends]').click();
   await page.waitForURL('**/friends');await page.locator('.onlineFriendsList').waitFor();
   await page.goto(origin+'/learn');await page.locator('#desktopLearnStart').waitFor();

   await page.goto(origin+'/local');await page.locator('#desktopGallery [data-game=brandubh]').waitFor();
   await page.locator('#desktopGallery [data-game=brandubh] .desktopGameActions .primary').click();
   await page.locator('#setupStage').waitFor();
   await page.locator('#opponents [data-value=local]').click();
   await page.locator('#clockChoices [data-value="5"]').click();
   await page.screenshot({path:'previews/web-desktop/setup-'+width+'.png'});
   await page.locator('#play').click();await page.locator('#desktopGameLog').waitFor();
   assert.equal(await page.evaluate(()=>opponent),'local');assert.equal(await page.evaluate(()=>e.n),7);assert.equal(await page.evaluate(()=>clockLimit),5);
   const move=await page.evaluate(()=>{const g=hist.at(-1);return e.moves(g.b,g.turn)[0].map(e.name)});
   for(const square of move)await page.locator('#board .sq[aria-label="'+square+'"]').click();
   await page.locator('#desktopGameLog .desktopLogRow').first().waitFor();
   const fit=await page.evaluate(()=>{const a=$('board').getBoundingClientRect(),r=$('desktopRail').getBoundingClientRect(),l=$('desktopGameLog').getBoundingClientRect();return a.width>=180&&a.left>=r.right-1&&a.right<=innerWidth+1&&a.bottom<=innerHeight+1&&l.left>=a.right-2});
   assert(fit,'match board must fit alongside sidebar and notation '+width);
   await page.screenshot({path:'previews/web-desktop/game-'+width+'.png'});
   await page.waitForFunction(()=>!busy);
   await page.evaluate(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>window.logCopy=value}});
   });
   await page.locator('#desktopGameLog .desktopLogCopy').click();
   assert(await page.evaluate(()=>window.logCopy===historyText()));
   assert.equal(await page.locator('.desktopLogControls').count(),0);
   await page.evaluate(()=>{
    clockHalt();const g=hist.at(-1),second=e.record(g,e.moves(g.b,g.turn)[0]);
    hist.push({...second,win:1,why:'Время вышло'});render()
   });
   await page.locator('#resultLog').click();assert(await page.evaluate(()=>window.logCopy===historyText()&&$('historyModal').hidden));
   await page.locator('#resultClose').click();
   await page.locator('#desktopGameLog button.desktopLogRow').first().click();
   assert.equal(await page.locator('.desktopLogControls span').textContent(),'1 / 2');
   await page.locator('.desktopLogControls button').nth(1).click();
   assert.equal(await page.locator('#board .last').count(),0);
   await page.locator('.desktopLogControls button').nth(2).click();
   await page.locator('#desktopGameLog .desktopLogCopy').click();
   assert(await page.evaluate(()=>hist.length===3&&hist.at(-1).win===1&&window.logCopy===historyText()));
   await page.locator('.desktopLogControls button').last().click();
   assert.equal(await page.locator('.desktopLogControls span').textContent(),'2 / 2');
   // The desktop layer must not remove mobile controls when the viewport changes.
   await page.setViewportSize({width:390,height:844});
   await page.waitForFunction(()=>document.documentElement.dataset.webDesktop==='false');
   assert(await page.locator('#desktopRail').isHidden());
   assert(await page.locator('#desktopGameLog').isHidden());
   await page.setViewportSize({width,height});
   await page.waitForFunction(()=>document.documentElement.dataset.webDesktop==='true');
  }else{
   assert(await page.locator('#desktopRail').isHidden());
   assert(await page.locator('#bottomNav').isVisible());
  }
  // Paired room, both orientations. Simulate server snapshots without writing to a live game.
  if(desktop)for(const host of [true,false]){
   await page.goto(origin+'/');await page.locator('#desktopGallery .desktopGameCard').first().waitFor();
   await page.evaluate(host=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>window.copiedLog=value}});
    const eng=familyEngine('brandubh',7,2),states=[eng.start()],moves=[];
    for(let i=0;i<3;i++){const g=states.at(-1),m=eng.moves(g.b,g.turn)[0];moves.push(m);states.push(eng.record(g,m))}
    window.expectedBoards=states.map(g=>host?g.b.slice().reverse():g.b);
    $('menu').hidden=true;$('onlinePage').hidden=false;
    onlineRoom={id:'online-log-'+host,family:'brandubh',board_size:7,clock_minutes:0,status:'paired',host_side:1,is_host:host,host_name:'Alpha',guest_name:'Beta',winner:0,moves};
    onlineEnterGame();renderOnline();
   },host);
   const log=page.locator('#desktopOnlineLog');
   await log.locator('.desktopLogCopy').click();
   assert(await page.evaluate(()=>window.copiedLog===onlineHistoryText()&&window.copiedLog.includes('Alpha')&&window.copiedLog.includes('Beta')));
   assert.equal(await log.locator('button.desktopLogRow,.desktopLogControls').count(),0);
   await page.evaluate(()=>{onlineRoom={...onlineRoom,winner:2,finish_reason:'resigned'};renderOnline();window.finalRoom=JSON.stringify(onlineRoom);window.copiedLog=null});
   await page.locator('#resultLog').waitFor();assert.equal(await page.locator('#resultLog').textContent(),'Copy game log');
   await page.locator('#resultLog').click();assert(await page.evaluate(()=>window.copiedLog===onlineHistoryText()&&$('historyModal').hidden));
   await page.locator('#resultClose').click();
   const verifyPly=async ply=>{
    assert.equal(await log.locator('.desktopLogControls span').textContent(),ply+' / 3');
    assert(await page.evaluate(ply=>JSON.stringify(onlineRoom)===window.finalRoom&&onlineState.log.length===3&&Array.from($('onlineBoard').children).every((cell,j)=>{
     const p=window.expectedBoards[ply][j];return p?cell.querySelector('.piece')?.className==='piece '+pieceClass(p):!cell.querySelector('.piece')
    }),ply));
   };
   await log.locator('button.desktopLogRow').nth(1).click();await verifyPly(2);
   const arrows=log.locator('.desktopLogControls button');
   for(const [index,ply] of [[0,0],[2,1],[3,3],[1,2]]){await arrows.nth(index).click();await verifyPly(ply)}
   await page.evaluate(()=>{window.copiedLog=null});await log.locator('.desktopLogCopy').click();
   assert(await page.evaluate(()=>window.copiedLog===onlineHistoryText()));
  }
  // The full list uses the same score on desktop and mobile; unknown and pending scores are not fabricated.
  await page.goto(origin+'/');await page.locator(desktop?'#desktopGallery .desktopGameCard':'.slide').first().waitFor();
  await page.evaluate(()=>openOnline());await page.waitForFunction(()=>!onlineBusy);
  await page.evaluate(()=>{onlineError='';onlineNotice='';onlineFriends=[{id:'score-a',status:'accepted',score:{wins:7,losses:2,draws:1},player:{name:'A',online:true}},{id:'score-b',status:'accepted',score:{wins:0,losses:0,draws:0},player:{name:'B',online:false}},{id:'score-c',status:'accepted',player:{name:'C',online:false}},{id:'score-d',status:'pending',score:{wins:9,losses:9,draws:0},player:{name:'D',online:false}}];onlineView='friends';renderOnline()});
  await page.locator('.onlineFriendCard').first().waitFor();assert.deepEqual(await page.locator('.onlineFriendCard .onlineFriendScore').allTextContents(),['7:2','0:0']);assert.equal(await page.locator('.onlineFriendCard').count(),3);
  await page.screenshot({path:'previews/web-desktop/friend-score-'+width+'.png'});
  await page.evaluate(()=>{
   onlineStopPoll();onlineError='';
   const p={name:'Alex Long Player Name',code:'PEERTEST',public_id:123456,online:true,linked:true};
   onlineFriends[0].player=p;
   const room={id:'joint',family:'brandubh',board_size:7,is_host:true,host_side:1,winner:1,move_count:0,finished_at:'2026-12-14T12:00:00Z'};
   onlineRpc=async action=>{
    if(action==='player_overview')return {player:p,totals:{games:24,wins:12,draws:1},score:{wins:7,losses:2,draws:1},recent:[room]};
    if(action==='detail')return {...room,host_name:'Viewer',guest_name:p.name,moves:[]};
    throw Error(action)
   };
   renderOnline()
  });
  await page.locator('.onlineFriendCard .peerLink.onlineFriendIdentity').first().click();
  await page.locator('.peerScoreLine').waitFor();
  assert.deepEqual(await page.locator('.peerMetrics strong').allTextContents(),['24','12','50%']);
  assert.equal(await page.locator('.peerScoreLine strong').textContent(),'7 : 2');
  assert.equal(await page.locator('.peerId').textContent(),'ID: 123456');
  assert(await page.locator('#statsPage').isHidden());
  assert(await page.locator('.peerProfile').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.screenshot({path:'previews/web-desktop/player-'+width+'.png'});
  await page.locator('.peerActions .onlineFriendMore').click();await page.locator('#actionModal').waitFor();await page.locator('#closeAction').click();
  await page.locator('.peerProfile .recentGame').click();await page.locator('.onlineReplaySummary').waitFor();
  await page.locator('#onlineBack').click();await page.locator('.peerProfile').waitFor();
  await page.locator('#onlineBack').click();await page.locator('.onlineFriendsList').waitFor();
  await page.goto(origin+'/?code=stale&keep=1');await page.locator(desktop?'#desktopGallery .desktopGameCard':'.slide').first().waitFor();
  assert.equal(new URL(page.url()).searchParams.has('code'),false);
  assert.equal(new URL(page.url()).searchParams.get('keep'),'1');
  assert.deepEqual(errors,[],'browser exceptions '+width+'x'+height);
  await context.close();console.log('Web viewport passed: '+width+'x'+height);
 }
 // Casual help, dragging and continuing from a reviewed position.
 for(const [width,height,mobile] of part('help')?[[360,640,true],[390,844,true],[1366,768,false]]:[]){
  const context=await browser.newContext({viewport:{width,height},locale:'ru-RU',hasTouch:mobile,isMobile:mobile});await context.route('https://**/*',r=>r.abort());
  const page=await context.newPage(),errors=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(String(e)));await page.goto(origin);
  const begin=rated=>page.evaluate(rated=>{setup('brandubh');ratedChoice=rated;human=1;start()},rated),at=i=>page.evaluate(i=>{const q=$('board').children[i].getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]},i);
  await begin(true);assert(await page.evaluate(()=>!!matchRating&&$('assistHint').hidden&&$('assistThreats').hidden),'rated games have no help');
  await page.evaluate(()=>menu());await begin(false);
  const fit=await page.evaluate(()=>{const a=$('blackCard').getBoundingClientRect(),b=$('moveControls').getBoundingClientRect();return a.right<=b.left+1&&b.right<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth+1});assert(fit,'match tools fit '+width);
  await page.locator('#assistHint').click();await page.locator('.sq.hintFrom').waitFor();assert.equal(await page.locator('.sq.hintTo').count(),1);
  const move=await page.evaluate(()=>e.moves(hist.at(-1).b,1)[0]),from=await at(move[0]),to=await at(move[1]);
  await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(from[0]+10,from[1]+4);await page.mouse.move(2,2,{steps:3});await page.mouse.up();
  await page.waitForFunction(()=>!document.querySelector('.dragGhost'));assert(await page.evaluate(()=>hist.length===1&&sel===-1),'a stone dropped outside returns');
  await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(from[0]+10,from[1]+4);await page.mouse.move(...to,{steps:4});await page.mouse.up();
  assert.deepEqual(await page.evaluate(()=>hist[1]?.log.at(-1).m),move,'dragging plays the move');
  await page.waitForFunction(()=>!busy&&hist.length===3,null,{timeout:20000});
  // One white stone stands between two attackers' lines: it is marked, its neighbours are not.
  assert.deepEqual(await page.evaluate(()=>{const eng=Engine('brandubh'),b=Array(49).fill(0);b[24]=3;b[9]=2;b[8]=1;b[45]=1;b[10]=0;b[3]=1;b[38]=2;return [...threatenedCells(eng,b,2)]}),[9],'threatened stones');
  await page.evaluate(()=>{stop();let g=hist.at(-1),k=0;while(!g.win&&k++<200){g=e.record(g,e.choose(g,0).m||e.moves(g.b,g.turn)[0]);hist.push(stampClock(g))}busy=false;render()});
  await page.locator('#matchReview').click();await page.locator('.reviewLine input').fill('2');assert.match(await page.locator('.reviewControls span').textContent(),/^2 /);
  await page.locator('.reviewHere').click();assert(await page.evaluate(()=>hist.length===3&&!matchRating&&!$('game').hidden&&$('resultModal').hidden&&!hist.at(-1).win),'play from a reviewed position');
  await page.waitForFunction(()=>!document.querySelector('.boardFlight'));
  await page.evaluate(()=>{menu();openConstructor()});await page.locator('#constructorSymmetry').click();await page.locator('#constructorBoard [data-index="1"]').click();
  assert.equal(await page.evaluate(()=>constructorDraft.config.initialBoard.filter(Boolean).length),4,'symmetry sets four stones');
  // Board flights leave nothing behind, also with motion switched off.
  await page.evaluate(()=>{$('constructorPage').hidden=true;constructorDraft=null;setup('brandubh')});await page.locator('#familySizeChoices [data-size="11"]').click();await page.waitForFunction(()=>!document.querySelector('.boardFlight'));
  await page.evaluate(()=>{animationPreference=false;storeAppearance()});await page.locator('#familySizeChoices [data-size="9"]').click();assert.equal(await page.locator('.boardFlight').count(),0);assert.equal(await page.locator('#setupPreview .miniCell').count(),81);
  // A wave crosses the board and leaves it as it was.
  await page.evaluate(()=>{animationPreference=true;storeAppearance();start();boardWave($('board'),$('board').children[0],'move')});await page.locator('#board .waveCanvas').waitFor();
  assert.deepEqual(await page.evaluate(async()=>{const cell=$('board').children[8],look=()=>getComputedStyle(cell).backgroundColor+JSON.stringify(cell.getBoundingClientRect()),seen=new Set([look()]);for(let i=0;i<20;i++){await new Promise(requestAnimationFrame);seen.add(look())}return seen.size}),1,'a wave leaves the board itself still');
  assert.equal(await page.evaluate(()=>$('board').children.length),await page.evaluate(()=>e.L));
  await page.waitForFunction(()=>!waveBoards.size&&!document.querySelector('.waveCanvas,[data-waving]'));
  assert(await page.evaluate(()=>[...$('board').querySelectorAll('.piece,.squareIcon')].every(x=>!x.style.translate)),'stones return to their squares');
  // One landscape follows the player; the lobby board opens as a real game and shows the saved one.
  await page.evaluate(()=>{animationPreference=true;storeAppearance();menu()});await page.waitForFunction(()=>document.documentElement.dataset.place==='home');
  assert.equal(await page.locator('#scene').count(),1);
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#galleryStage .preview')).transform),'none','the lobby board faces the player');
  assert.equal(await page.evaluate(async()=>{const b=document.querySelector('#galleryStage .preview');await boardWave(b,b.children[0]);return waveBoards.has(b)}),false,'the lobby board makes no waves');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'the lobby board stays inside the window');
  if(!mobile){
   assert.equal(await page.locator('#desktopHero .preview').getAttribute('data-saved'),'true','the lobby board shows the saved game');
   await page.locator('.desktopGameCard[data-game=tablut]').hover();await page.locator('#desktopHero .preview[data-game=tablut]').waitFor();
   const inside=await page.evaluate(()=>{const a=document.querySelector('#desktopHero .preview').getBoundingClientRect(),b=$('galleryStage').getBoundingClientRect();return a.right<=b.right+1&&a.left>=b.left});assert(inside,'the lobby board is not cut');
   await page.locator('.heroActions .primary').click();assert.equal(await page.evaluate(()=>mode),'tablut');
  }else{await page.evaluate(()=>setup('tablut'))}
  await page.waitForFunction(()=>document.documentElement.dataset.place==='setup');
  assert.deepEqual(errors,[],'browser exceptions in help '+width);await context.close();console.log('Casual help and motion passed: '+width+'x'+height);
 }
 // The review window after a game: every layout, a local game and both sides of an online one.
 for(const [width,height] of part('review')?[[320,568],[390,844],[844,390],[768,1024],[1024,600],[1100,1400],[1366,768]]:[]){
  const context=await browser.newContext({viewport:{width,height},locale:width===768?'ru-RU':'en-US'});
  await context.route('https://**/*',r=>r.abort());
  const page=await context.newPage(),errors=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(String(e)));
  const sheet=page.locator('.matchReviewSheet'),counter=page.locator('.reviewControls span'),step=n=>page.locator('.reviewControls button').nth(n);
  // Compare the drawn board with the recorded position, in the orientation of the match.
  const settled=()=>page.waitForFunction(()=>!document.querySelector('.boardFlight,.capturedGhost')&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect?.target?.closest?.('.matchReviewSheet')));
  const shows=async(ply,total)=>{
   await settled();
   assert.equal(await counter.textContent(),ply+' / '+total);
   assert(await page.evaluate(ply=>Array.from(document.querySelectorAll('.matchReviewSheet .board>.sq')).every((cell,j)=>{
    const p=window.reviewBoards[ply][j],piece=cell.querySelector('.piece');return p?piece?.className==='piece '+pieceClass(p):!piece
   }),ply),'position '+ply+' at '+width+'x'+height);
   assert.equal(await page.locator('.reviewList [aria-current]').count(),ply?1:0)
  };
  const check=async(total,name)=>{
   await page.locator('#matchReview').click();await sheet.waitFor();await shows(total,total);
   const fit=await page.evaluate(()=>{
    const box=q=>document.querySelector(q).getBoundingClientRect(),s=box('.matchReviewSheet'),b=box('.matchReviewSheet .board'),c=box('.reviewControls'),l=box('.reviewList'),h=box('.matchReviewSheet header');
    const inside=[b,c,l,h].every(r=>r.left>=s.left-1&&r.right<=s.right+1&&r.top>=s.top-1&&r.bottom<=s.bottom+1);
    const apart=[c,l,h].every(r=>r.left>=b.right-1||r.top>=b.bottom-1||r.bottom<=b.top+1);
    return {screen:s.left>=-1&&s.top>=-1&&s.right<=innerWidth+1&&s.bottom<=innerHeight+1,inside,apart,square:Math.abs(b.width-b.height)<=2,large:b.width>=Math.min(innerWidth,innerHeight)*.45,list:l.height>=60,sizes:[s,b,c,l,h].map(r=>[r.width,r.height].map(Math.round).join('x')).join(' ')}
   });
   const {sizes,...ok}=fit;console.log('Review '+name+' '+width+'x'+height+': '+sizes);
   assert.deepEqual(ok,{screen:true,inside:true,apart:true,square:true,large:true,list:true},name+' review layout '+width+'x'+height);
   await page.screenshot({path:'previews/web-desktop/review-'+name+'-'+width+'x'+height+'.png'});
   assert(await step(2).isDisabled()&&await step(3).isDisabled());
   await step(0).click();await shows(0,total);assert(await step(0).isDisabled()&&await step(1).isDisabled());
   await step(2).click();await shows(1,total);await step(3).click();await shows(total,total);await step(1).click();await shows(total-1,total);
   await page.locator('.reviewList button').nth(1).click();await shows(2,total);
   // The keyboard keeps working after it reaches either end.
   await page.keyboard.press('ArrowRight');await shows(3,total);await page.keyboard.press('End');await page.keyboard.press('ArrowRight');await shows(total,total);
   await page.keyboard.press('Home');await page.keyboard.press('ArrowLeft');await shows(0,total);
   await page.locator('.matchReviewSheet header button').first().click();
   await page.waitForFunction(()=>window.reviewCopy===(onlineResultContext()?onlineHistoryText():historyText()));
   await page.keyboard.press('Escape');await sheet.waitFor({state:'detached'});assert(await page.locator('#resultModal').isVisible());
   await page.locator('#matchReview').click();await sheet.waitFor();await page.locator('.matchReviewSheet header button').last().click();
   await sheet.waitFor({state:'detached'});assert(await page.locator('#resultModal').isVisible())
  };
  const ready=async()=>{
   await page.goto(origin+'/');await page.locator(await page.evaluate(()=>document.documentElement.dataset.webDesktop==='true')?'#desktopGallery .desktopGameCard':'.slide').first().waitFor();
   // Without the Clipboard API the text must still be copied while the modal is open.
   await page.evaluate(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined});
    document.execCommand=()=>{window.reviewCopy=document.activeElement.value;return true};
    window.reviewGame=eng=>{const states=[eng.start()];while(states.length<13){const g=states.at(-1),all=eng.moves(g.b,g.turn);states.push(eng.record(g,all[states.length*7%all.length]))}return states}
   })
  };
  await ready();await page.evaluate(()=>setup('brandubh'));await page.locator('#opponents [data-value=local]').click();await page.locator('#play').click();
  await page.waitForFunction(()=>!$('game').hidden&&!busy);
  const total=await page.evaluate(()=>{
   const states=window.reviewGame(e),end=states.findIndex(g=>g.win),game=end<0?states:states.slice(0,end+1);
   if(!game.at(-1).win)game[game.length-1]={...game.at(-1),win:1,why:'Время вышло'};
   window.reviewBoards=game.map(g=>flip?g.b.slice().reverse():g.b);hist.splice(0,hist.length,...game);window.reviewKept=JSON.stringify(hist);render();return game.length-1
  });
  assert(total>=4,'fixture game is long enough');
  assert.equal(await page.locator('#matchReview').textContent(),await page.evaluate(()=>ow('replay')));
  await page.locator('#resultModal .resultSheet').screenshot({path:'previews/web-desktop/review-result-'+width+'x'+height+'.png'});
  await check(total,'local');assert(await page.evaluate(()=>JSON.stringify(hist)===window.reviewKept),'review must not change the match');
  for(const host of [true,false]){
   await ready();
   const count=await page.evaluate(host=>{
    const eng=familyEngine('brandubh',7,2),states=window.reviewGame(eng),end=states.findIndex(g=>g.win),game=end<0?states:states.slice(0,end+1);
    window.reviewBoards=game.map(g=>host?g.b.slice().reverse():g.b);
    $('menu').hidden=true;$('onlinePage').hidden=false;
    onlineRoom={id:'review-'+host,family:'brandubh',board_size:7,clock_minutes:0,status:'paired',host_side:1,is_host:host,host_name:'Alpha',guest_name:'Beta',winner:2,finish_reason:'resigned',moves:game.at(-1).log.map(l=>l.m)};
    onlineEnterGame();renderOnline();return game.length-1
   },host);
   await page.locator('#resultModal').waitFor();await check(count,host?'host':'guest')
  }
  assert.deepEqual(errors,[],'review exceptions '+width+'x'+height);
  await context.close();console.log('Review window passed: '+width+'x'+height)
 }
 if(part('start')){
 // Test the rewarded interface without contacting ad networks or granting actual game rewards.
 const page=await browser.newPage();await page.route('https://**/*',r=>r.abort());await page.goto(origin+'/');
 const outcomes=await page.evaluate(async()=>{
  let allow=false,mode='earned',calls=0;
  TAFL_WEB_ADS.configure({approved:true,consent:async()=>({canRequestAds:allow}),privacy:async()=>{},adBreak:opts=>{calls++;if(mode==='earned')opts.beforeReward(()=>opts.adViewed());else if(mode==='dismissed')opts.adDismissed();opts.adBreakDone({breakStatus:'viewed'})}});
  const b=TAFL_WEB_ADS.bridge(),denied=await b.showRewardedHint();allow=true;const earned=await b.showRewardedHint();mode='dismissed';const dismissed=await b.showRewardedHint();mode='none';const missing=await b.showRewardedHint();return {denied,earned,dismissed,missing,calls};
 });
 assert.deepEqual(outcomes,{denied:{status:'unavailable'},earned:{status:'earned'},dismissed:{status:'dismissed'},missing:{status:'unavailable'},calls:3});
 await page.close();
 }
 console.log('Web parts passed: '+(parts.length?parts:PARTS).join(' '));
}finally{await browser?.close();await new Promise(r=>server.close(r))}

