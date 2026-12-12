import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('www'),out=resolve('store-preview');
const listings=JSON.parse(await readFile('store/listings.json','utf8'));
const headings={"en-US":["One king. Two armies.","Four ways to play","Endless tactical puzzles","Challenge a friend online","Learn by playing","Create your own board"],"ru-RU":["Один король. Две армии.","Четыре варианта игры","Бесконечные головоломки","Играй с друзьями онлайн","Учись в игре","Создавай свои доски"],"es-419":["Un rey. Dos ejércitos.","Cuatro formas de jugar","Desafíos sin fin","Jugá con amigos online","Aprendé jugando","Creá tu propio tablero"],"de-DE":["Ein König. Zwei Heere.","Vier Spielvarianten","Endlose Taktikrätsel","Spiele online mit Freunden","Lerne beim Spielen","Erstelle eigene Bretter"],"fr-FR":["Un roi. Deux armées.","Quatre variantes","Des défis sans fin","Joue en ligne avec tes amis","Apprends en jouant","Crée ton propre plateau"],"sv-SE":["En kung. Två arméer.","Fyra spelvarianter","Oändliga taktikpussel","Spela online med vänner","Lär dig genom att spela","Skapa egna bräden"],"nb-NO":["Én konge. To hærer.","Fire spillvarianter","Endeløse oppgaver","Spill på nett med venner","Lær mens du spiller","Lag dine egne brett"],"da-DK":["Én konge. To hære.","Fire spilvarianter","Uendelige taktikopgaver","Spil online med venner","Lær ved at spille","Skab dine egne brætter"],"pl-PL":["Jeden król. Dwie armie.","Cztery warianty gry","Niekończące się łamigłówki","Graj online ze znajomymi","Ucz się przez grę","Twórz własne plansze"],"uk":["Один король. Дві армії.","Чотири варіанти гри","Нескінченні головоломки","Грай з друзями онлайн","Навчайся у грі","Створюй власні дошки"]};
const codes={'en-US':'en','ru-RU':'ru','es-419':'es','de-DE':'de','fr-FR':'fr','sv-SE':'sv','nb-NO':'nb','da-DK':'da','pl-PL':'pl','uk':'uk'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+(req.url==='/'?'/index.html':req.url.split('?')[0]));if(!p.startsWith(root+'/'))throw Error('path');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'})[extname(p)]||'application/octet-stream');res.end(await readFile(p))}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
const data=b=>'data:image/png;base64,'+b.toString('base64');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const base='html,body{margin:0;width:100%;height:100%;overflow:hidden}*{box-sizing:border-box}body{font-family:Arial,sans-serif;background:#f6eddd;color:#382c20}';
const logo='data:image/svg+xml;base64,'+(await readFile('www/icon.svg')).toString('base64');
async function canvas(page,html,path,w,h){await page.setViewportSize({width:w,height:h});await page.setContent('<!doctype html><meta charset="utf-8"><style>'+base+'</style>'+html);await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});await page.screenshot({path,animations:'disabled'});}
async function appPage(locale,width=390,height=800,scale=3){const p=await browser.newPage({locale,viewport:{width,height},deviceScaleFactor:scale,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());await p.addInitScript(({code})=>{localStorage.setItem('tafl.lang',code);localStorage.setItem('tafl.theme','light')},{code:codes[locale]});await p.goto(origin);await p.locator('.slide').first().waitFor();assert.equal(await p.locator('html').getAttribute('lang'),codes[locale]);await p.evaluate(()=>{themePreference='light';applyAppearance()});return {p,errors}}
async function game(p){await p.evaluate(()=>{mode='copenhagen';setup(mode);opponent='ai';human=1;randomSide=false;clockChoice=0;level=2;ratedChoice=false;start();stop();let state=hist.at(-1);for(let i=0;i<6;i++){const legal=e.moves(state.b,state.turn);const viable=legal.map(m=>e.record(state,m)).filter(g=>!g.win);if(!viable.length)break;state=viable[Math.floor(viable.length*.4)];hist.push(state)}future=[];render()});await p.locator('#board .sq').first().waitFor();assert(await p.locator('#game').isVisible())}
async function capture(p,selector){await p.locator(selector).waitFor({state:'visible'});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));return p.screenshot({animations:'disabled'})}
async function promo(p,img,head,path,dark){let bg=dark?'#241e18':'#f6eddd',fg=dark?'#f6eddd':'#382c20',accent=dark?'#dcb77a':'#8b6535';await canvas(p,`<main style="height:100%;background:${bg};color:${fg};display:flex;flex-direction:column;align-items:center;padding:60px 64px 48px"><div style="display:flex;align-items:center;gap:16px;font-size:33px;font-weight:700;letter-spacing:5px;color:${accent}"><img src="${logo}" style="width:52px;height:52px;border-radius:10px">TAFL CLUB</div><h1 style="font-size:73px;line-height:1.06;letter-spacing:-2px;text-align:center;margin:28px 0 38px;min-height:156px;display:grid;place-items:center;max-width:940px">${esc(head)}</h1><div style="width:728px;height:1493px;overflow:hidden;border-radius:42px;border:8px solid ${dark?'#5c4933':'#d0b995'};box-shadow:0 16px 50px #0003"><img src="${data(img)}" style="width:100%;height:100%;object-fit:contain;display:block;background:#f6eddd"></div></main>`,path,1080,1920)}
try{
 await mkdir(out,{recursive:true});
 const comp=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 for(const locale of Object.keys(listings)){
  assert(headings[locale]?.length===6);const dir=resolve(out,locale);await mkdir(dir+'/phone',{recursive:true});await mkdir(dir+'/tablet',{recursive:true});await writeFile(dir+'/listing.json',JSON.stringify(listings[locale],null,2));
  const {p,errors}=await appPage(locale);
  await game(p);const main=await capture(p,'#board'),board=await p.locator('#board').screenshot({animations:'disabled'});
  await p.evaluate(()=>{menu();galleryChange(()=>{galleryPrefs.view='grid';galleryPrefs.filter='all';galleryPrefs.hidden=[]})});
  const gallery=await capture(p,'#variants');
  await p.locator('#puzzleOpen').click();await p.locator('#proceduralStart').click();const puzzle=await capture(p,'#puzzleBoard');
  // New context for the remaining screens avoids interfering with live puzzle state.
  await p.close();
  const b=await appPage(locale);const q=b.p;
  await q.evaluate(()=>{const eng=familyEngine('tablut',9,2);let g=eng.start();const moves=[];for(let i=0;i<4;i++){const legal=eng.moves(g.b,g.turn);const m=legal[Math.floor(legal.length*.35)];moves.push(m);g=eng.record(g,m)}$('menu').hidden=true;$('onlinePage').hidden=false;onlineRoom={id:'store-example',family:'tablut',board_size:9,host_side:1,is_host:true,host_name:'Alex',guest_name:'Sam',status:'paired',moves,winner:0,clock_minutes:0,finish_reason:''};onlineEnterGame();renderOnline();syncBottomNav();onlineStopPoll()});
  const online=await capture(q,'#onlineBoard');
  await q.evaluate(()=>{closeOnline();openTutorial()});const tutorial=await capture(q,'#tutorialBoard');
  await q.evaluate(()=>closeTutorial());await q.locator('#constructorBtn').click();const constructor=await capture(q,'#constructorBoard');
  assert.deepEqual([...errors,...b.errors],[]);await q.close();
  const images=[main,gallery,puzzle,online,tutorial,constructor];
  for(let i=0;i<images.length;i++)await promo(comp,images[i],headings[locale][i],dir+'/phone/'+String(i+1).padStart(2,'0')+'.png',i%2===0);
  await canvas(comp,`<main style="height:100%;background:#241e18;color:#f6eddd;display:flex;align-items:center;padding:48px 68px;gap:40px"><div style="width:480px"><div style="display:flex;align-items:center;gap:13px;color:#dcb77a;font-size:25px;letter-spacing:4px;font-weight:700"><img src="${logo}" style="width:46px;height:46px;border-radius:8px">TAFL CLUB</div><h1 style="font:600 57px/1.05 Georgia,serif;letter-spacing:-1px;margin:28px 0 0">${esc(headings[locale][0])}</h1></div><img src="${data(board)}" style="width:355px;height:355px;border-radius:12px;box-shadow:0 15px 35px #0005"></main>`,dir+'/feature-graphic.png',1024,500);
  // Genuine tablet layout, not stretched phone artwork.
  const t=await appPage(locale,1280,800,2);await game(t.p);await t.p.screenshot({path:dir+'/tablet/01-game.png',animations:'disabled'});await t.p.evaluate(()=>{menu();galleryChange(()=>{galleryPrefs.view='grid';galleryPrefs.filter='all'})});await t.p.screenshot({path:dir+'/tablet/02-games.png',animations:'disabled'});assert.deepEqual(t.errors,[]);await t.p.close();
  console.log('Store previews rendered:',locale);
 }
 await canvas(comp,`<img src="${logo}" style="display:block;width:512px;height:512px">`,out+'/icon-512.png',512,512);
 await comp.close();
 await writeFile(out+'/README.txt','TAFL Club: draft localized Google Play preview assets. Six phone screenshots 1080x1920, two tablet screenshots 2560x1600, feature graphic 1024x500, listing JSON per locale. Actual WebView frontend rendered in isolated Chromium, online match uses local fictional Alex/Sam example, no external requests. Review against Play-installed Android before uploading. No store metadata or release writes.\n');
}finally{await browser.close();server.close()}
