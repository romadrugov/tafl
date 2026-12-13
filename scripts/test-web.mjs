import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const root=resolve('dist/web'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
const server=createServer(async(req,res)=>{try{let path=new URL(req.url,'http://localhost').pathname;if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);if(!file.startsWith(root+sep))throw Error('path');res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
 for(const [width,height] of [[390,844],[844,390],[1366,768],[1920,1080]]){
  const context=await browser.newContext({viewport:{width,height},locale:'en-US'});
  await context.route('https://**/*',r=>r.abort());
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(origin+'/');await page.locator('.slide').first().waitFor();
  assert.equal(await page.evaluate(()=>window.TAFL_WEB.enabled),true);
  assert.equal(await page.evaluate(()=>accountRedirect()),origin+'/');
  assert.equal(await page.evaluate(async()=>{const p=await accountPkce();return p.verifier.length===43&&p.challenge.length===43}),true);
  assert.equal(await page.evaluate(()=>accountPendingStorage()===sessionStorage),true);
  assert.equal(await page.evaluate(()=>window.TAFL_WEB.matchesCallback(new URL(location.origin+'/?code=fixture'),location.origin+'/')),true);
  assert.equal(await page.evaluate(()=>window.TAFL_WEB.matchesCallback(new URL(location.origin+'/other/?code=fixture'),location.origin+'/')),false);
  assert.equal(await page.evaluate(()=>window.TAFL_WEB.matchesCallback(new URL('https://example.com/?code=fixture'),location.origin+'/')),false);
  assert.equal(await page.evaluate(()=>adsBridge()===null),true,'Ads must be disabled by default');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'horizontal overflow '+width);
  await page.locator('#settingsBtn').click();await page.locator('#settingsProfile').click();await page.locator('#profileAccount').waitFor();
  assert(await page.locator('#profileAccount button').first().isVisible());
  await page.reload();await page.locator('.slide').first().waitFor();
  await page.locator('#puzzleOpen').click();await page.locator('#puzzlePage').waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'puzzles overflow '+width);
  await page.goto(origin+'/?code=stale&keep=1');await page.locator('.slide').first().waitFor();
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
