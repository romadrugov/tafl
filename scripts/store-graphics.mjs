// Google Play artwork from the real app: node scripts/store-graphics.mjs [locale ...]
// Captions and the shown games live in store/graphics.json, the result in store/graphics.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {mkdir,readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
const root=resolve('www'),out=resolve('store/graphics');
const {games,locales}=JSON.parse(await readFile('store/graphics.json','utf8'));
const wanted=process.argv.slice(2),names=Object.keys(locales).filter(x=>!wanted.length||wanted.includes(x));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{if(req.url==='/blank'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html>')}try{const p=resolve(root,'.'+(req.url==='/'?'/index.html':req.url.split('?')[0]));if(!p.startsWith(root+'/'))throw Error('path');const body=await readFile(p);res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');res.end(body)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});

// A Tuesday whose daily puzzle is not on the small Brandubh board.
const DAY=new Date('2027-01-05T10:00:00');
const show=(page,name,moves)=>page.evaluate(([name,moves])=>{
 stop();mode=name;opponent='ai';human=2;level=1;ratedChoice=false;clockChoice=0;clearSave(mode,opponent);start();stop();
 const states=[e.start()];for(const m of moves)states.push(e.record(states.at(-1),m));
 hist=states;future=[];busy=false;showGame();render();
},[name,moves]);
const SCENES={
 game:page=>show(page,'copenhagen',games.copenhagen),
 lobby:page=>page.evaluate(()=>goSlide(galleryModes().indexOf('berserk'),false)),
 daily:page=>page.evaluate(()=>{openPuzzles();startDailyPuzzle()}),
 setup:async page=>{await page.evaluate(()=>goSlide(galleryModes().indexOf('tablut'),false));await page.waitForFunction(()=>$('lobbyPanel').dataset.open==='tablut');await page.locator('#lobbyMain').click()},
 review:async page=>{await show(page,'tablut',games.tablut);await page.evaluate(()=>document.getElementById('matchReview').click());await page.locator('.matchReviewSheet').waitFor();await page.locator('.reviewKey').last().evaluate(x=>x.click())},
 tutorial:page=>page.evaluate(()=>{openTutorial();loadTutorialLesson(0)}),
 dark:page=>show(page,'berserk',games.berserk)
};
const PHONE=['game','lobby','daily','setup','review','tutorial','dark'];
const TABLET=['game','daily','tutorial','dark'];
const PAPER=['#9a3320','#4f5b4a','#d3a45f','#e9dfcb','#4a3423','#4f5b4a','#120d0a'];

async function scene(name,lang,viewport,scale){
 const context=await browser.newContext({locale:'en-US',viewport,deviceScaleFactor:scale,isMobile:true,hasTouch:true,colorScheme:name==='dark'?'dark':'light',reducedMotion:'reduce'});
 await context.route(u=>!u.href.startsWith(origin),r=>r.abort());
 await context.addInitScript(lang=>localStorage.setItem('tafl.lang',lang),lang);
 const page=await context.newPage();await page.clock.setFixedTime(DAY);
 await page.goto(origin);await page.locator('.slide').first().waitFor();await page.evaluate(()=>document.fonts.ready);
 await SCENES[name](page);await page.waitForTimeout(700);
 await page.evaluate(()=>document.activeElement?.blur());
 const png=await page.screenshot({type:'png'});
 const bar=await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg'));
 await context.close();return {png,bar};
}
const FONT=`<link rel="stylesheet" href="${origin}/calm.css">`;
async function compose(html,width,height,path,type='png'){
 const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage();
 await page.goto(origin+'/blank');await page.setContent('<!doctype html>'+FONT+html,{waitUntil:'load'});
 await page.evaluate(async()=>{await document.fonts.load('800 60px "Commissioner Variable"','Aя');await document.fonts.ready;
  const h=document.querySelector('h1');if(h){let s=92;do h.style.fontSize=s--+'px';while(s>50&&(h.scrollHeight>h.clientHeight||h.scrollWidth>h.clientWidth))}});
 await page.screenshot({path,type,...(type==='jpeg'?{quality:86}:{})});await context.close();
}
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
async function phone(name,i,locale){
 const {lang,captions}=locales[locale],{png,bar}=await scene(name,lang,{width:390,height:690},2.2);
 const light=['#d3a45f','#e9dfcb'].includes(PAPER[i]);
 await compose(`<style>*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;background:${PAPER[i]};font-family:"Commissioner Variable"}
 h1{position:absolute;left:70px;right:70px;top:52px;height:226px;display:grid;place-content:center;text-align:center;text-wrap:balance;font-weight:800;line-height:1.08;letter-spacing:-.02em;color:${light?'#2a2019':'#fbf0dd'}}
 .phone{position:absolute;left:109px;top:300px;width:862px;padding:14px;border-radius:78px;background:#1c1511;box-shadow:0 30px 70px #0005${PAPER[i]==='#120d0a'?',0 0 0 2px #4b3f34':''}}
 .screen{border-radius:64px;overflow:hidden;background:${bar};padding-top:34px}img{display:block;width:834px}</style>
 <h1>${esc(captions[i])}</h1><div class="phone"><div class="screen"><img src="data:image/png;base64,${png.toString('base64')}"></div></div>`,1080,1920,`${out}/${locale}/phone/${String(i+1).padStart(2,'0')}.jpg`,'jpeg');
}
async function tablet(name,i,locale){
 const {png}=await scene(name,locales[locale].lang,{width:1280,height:800},2);
 await compose(`<style>*{margin:0}img{display:block;width:2560px}</style><img src="data:image/png;base64,${png.toString('base64')}">`,2560,1600,`${out}/${locale}/tablet/${String(i+1).padStart(2,'0')}.jpg`,'jpeg');
}
async function shared(){
 const icon=await readFile('www/icon.svg','utf8');
 await compose(`<style>*{margin:0}svg{display:block;width:512px;height:512px}</style>${icon}`,512,512,out+'/icon-512.png');
 const {png}=await scene('game','en',{width:1280,height:800},2);
 // Board only, straight and cropped by the edge of the banner.
 await compose(`<style>*{margin:0;box-sizing:border-box}body{width:1024px;height:500px;overflow:hidden;background:#9a3320;font-family:"Commissioner Variable"}
 .mark{position:absolute;left:44px;top:92px;width:210px}.mark path:first-child{fill:none}
 b{position:absolute;left:64px;top:300px;font-size:80px;font-weight:800;letter-spacing:-.02em;color:#fbf0dd}
 .board{position:absolute;left:500px;top:-60px;width:620px;height:620px;border-radius:26px;overflow:hidden;box-shadow:0 20px 60px #0006}
 .board img{position:absolute;width:1147px;left:-55px;top:-46px}</style>
 <div class="mark">${icon}</div><b>Tafl Club</b><div class="board"><img src="data:image/png;base64,${png.toString('base64')}"></div>`,1024,500,out+'/feature-graphic.png');
}
const jobs=wanted.length&&!wanted.includes('shared')?[]:[shared];
for(const l of names){await mkdir(`${out}/${l}/phone`,{recursive:true});await mkdir(`${out}/${l}/tablet`,{recursive:true});PHONE.forEach((n,i)=>jobs.push(()=>phone(n,i,l)));TABLET.forEach((n,i)=>jobs.push(()=>tablet(n,i,l)))}
const total=jobs.length;await Promise.all(Array.from({length:4},async()=>{for(let j;j=jobs.shift();)await j()}));
await browser.close();server.close();console.log('Store artwork ready:',total,'images');
