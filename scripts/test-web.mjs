import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('dist/web'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
const server=createServer(async(req,res)=>{try{let path=new URL(req.url,'http://localhost').pathname;if(['/local','/online','/puzzles','/learn','/profile','/settings','/account','/friends','/invitations','/online-history','/join','/online-new'].includes(path))path='/index.html';if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);if(!file.startsWith(root+sep))throw Error('path');res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
await mkdir('previews/web-desktop',{recursive:true});
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
 for(const [width,height] of [[390,844],[844,390],[1024,600],[1366,768],[1920,1080]]){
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
  if(desktop){await page.locator('#desktopProfileTrigger').hover();await page.locator('#desktopAccountMenu [data-route=account]').click()}else{await page.locator('#settingsBtn').click();await page.locator('#settingsProfile').click()}await page.locator('#profileAccount').waitFor();
  assert(await page.locator('#profileAccount button').first().isVisible());
  await page.goto(origin+'/');await page.locator(desktop?'#desktopGallery .desktopGameCard':'.slide').first().waitFor();
  await page.locator(desktop?'#desktopRail [data-route=puzzles]':'#puzzleOpen').click();await page.locator('#puzzlePage').waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'puzzles overflow '+width);
  if(desktop){
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.webDesktop),'true');
   assert(await page.locator('#desktopRail').isVisible());
   assert(await page.locator('#bottomNav').isHidden());
   await page.screenshot({path:'previews/web-desktop/puzzles-'+width+'.png'});
   await page.waitForURL('**/puzzles');
   await page.locator('#puzzleBoard').waitFor();
   await page.screenshot({path:'previews/web-desktop/puzzles-'+width+'.png'});
   await page.locator('#desktopRail [data-route=games]').click();
   await page.locator('#desktopGallery [data-game=brandubh]').waitFor();
   await page.waitForURL('**/local');
   assert(await page.locator('#variants').isHidden());
   assert.equal(await page.locator('#desktopRail .desktopNavButton').count(),4);
   await page.screenshot({path:'previews/web-desktop/home-'+width+'.png'});
   await page.locator('#desktopCollapse').click();
   await page.waitForFunction(()=>document.documentElement.dataset.webCollapsed==='true');
   assert((await page.locator('#desktopRail').boundingBox()).width<=70);
   await page.reload();await page.locator('#desktopGallery .desktopGameCard').first().waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.webCollapsed),'true');
   await page.locator('#desktopCollapse').click();
   await page.locator('#desktopProfileTrigger').hover();await page.locator('#desktopAccountMenu').waitFor();
   await page.screenshot({path:'previews/web-desktop/account-'+width+'.png'});
   await page.locator('#desktopAccountMenu [data-route=profile]').click();await page.locator('#statsPage').waitFor();await page.waitForURL('**/profile');
   await page.screenshot({path:'previews/web-desktop/profile-'+width+'.png'});
   await page.locator('#desktopRail [data-route=learn]').click();await page.locator('#desktopLearnStart').waitFor();await page.waitForURL('**/learn');
   await page.screenshot({path:'previews/web-desktop/learn-'+width+'.png'});
   await page.locator('#desktopLearnStart').click();await page.locator('#desktopLessonList .desktopLessonItem').first().waitFor();
   await page.screenshot({path:'previews/web-desktop/lesson-'+width+'.png'});
   await page.locator('#tutorialBack').click();
   await page.goto(origin+'/online');await page.locator('.onlineActiveSection').waitFor();
   await page.waitForFunction(()=>!onlineBusy);
   assert(await page.locator('#desktopSavedSection').isHidden());
   await page.screenshot({path:'previews/web-desktop/online-'+width+'.png'});
   // Inject only a local fixture for the attention badge: no real account or network writes.
   await page.evaluate(()=>{accountUser={id:'test-user',is_anonymous:false,identities:[{provider:'google'}]};onlineFriends=[{id:'fixture-request',incoming:true,status:'pending',player:{name:'Fixture'}}];onlineInvites=[];renderOnline()});
   await page.locator('#desktopProfileTrigger .desktopAttention').waitFor();
   assert.equal(await page.locator('#desktopProfileTrigger .desktopAttention').textContent(),'1');
   await page.locator('#desktopProfileTrigger').hover();await page.locator('#desktopAccountMenu [data-route=friends]').click();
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
  await page.goto(origin+'/?code=stale&keep=1');await page.locator(desktop?'#desktopGallery .desktopGameCard':'.slide').first().waitFor();
  assert.equal(new URL(page.url()).searchParams.has('code'),false);
  assert.equal(new URL(page.url()).searchParams.get('keep'),'1');
  assert.deepEqual(errors,[],'browser exceptions '+width+'x'+height);
  await context.close();console.log('Web viewport passed: '+width+'x'+height);
 }
 // Test the rewarded interface without contacting ad networks or granting actual game rewards.
 const page=await browser.newPage();await page.route('https://**/*',r=>r.abort());await page.goto(origin+'/');
 const outcomes=await page.evaluate(async()=>{
  let allow=false,mode='earned',calls=0;
  TAFL_WEB_ADS.configure({approved:true,consent:async()=>({canRequestAds:allow}),privacy:async()=>{},adBreak:opts=>{calls++;if(mode==='earned')opts.beforeReward(()=>opts.adViewed());else if(mode==='dismissed')opts.adDismissed();opts.adBreakDone({breakStatus:'viewed'})}});
  const b=TAFL_WEB_ADS.bridge(),denied=await b.showRewardedHint();allow=true;const earned=await b.showRewardedHint();mode='dismissed';const dismissed=await b.showRewardedHint();mode='none';const missing=await b.showRewardedHint();return {denied,earned,dismissed,missing,calls};
 });
 assert.deepEqual(outcomes,{denied:{status:'unavailable'},earned:{status:'earned'},dismissed:{status:'dismissed'},missing:{status:'unavailable'},calls:3});
 await page.close();
}finally{await browser?.close();await new Promise(r=>server.close(r))}
