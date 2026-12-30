// Google Play artwork: node scripts/store-graphics.mjs [locale ...]
// Every picture shows one thing, large. Boards, stones and the landscape are the app's own code and styles.
// Captions and the shown game live in store/graphics.json, the result in store/graphics.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {mkdir,readFile} from 'node:fs/promises';
import {extname,resolve} from 'node:path';
const root=resolve('www'),out=resolve('store/graphics');
const {games,locales}=JSON.parse(await readFile('store/graphics.json','utf8'));
const wanted=process.argv.slice(2),names=Object.keys(locales).filter(x=>!wanted.length||wanted.includes(x));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+(req.url==='/'?'/index.html':req.url.split('?')[0]));if(!p.startsWith(root+'/'))throw Error('path');const body=await readFile(p);res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');res.end(body)}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});

const STYLE=`
#poster{position:fixed;inset:0;z-index:99999;overflow:hidden;background:var(--bg);color:var(--text);font-family:var(--calm-font)}
#poster .land{position:absolute;left:0;bottom:0;width:100%;height:100%}#poster .land svg{width:100%;height:100%;overflow:visible}
#poster h1{position:absolute;z-index:5;left:20px;right:20px;top:34px;height:92px;margin:0;display:grid;place-content:center;text-align:center;text-wrap:balance;white-space:pre-line;font-weight:800;line-height:1.06;letter-spacing:-.022em;color:inherit}
#poster .stage{position:absolute;inset:0}
#poster .b{position:absolute;transform-origin:0 0}
#poster .b .board{position:relative;display:grid;width:343px;height:343px;margin:0;max-width:none;max-height:none}
#poster .over{position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:4}
#poster .card{position:absolute;background:var(--panel);border-radius:26px;box-shadow:0 14px 34px #2a1c0a30}
#poster .name{position:absolute;text-align:center;font-weight:750;font-size:17px;line-height:1.15}#poster .name small{display:block;font-weight:550;font-size:12px;color:var(--muted)}
#poster .seat{display:flex;align-items:center;gap:14px;padding:0 20px 0 14px;height:78px;left:26px;right:26px}
#poster .seat b{flex:1;font-size:23px;font-weight:750}#poster .goal b{font-size:20px;line-height:1.15;text-wrap:balance}#poster[data-kind=friend] .stone .black{box-shadow:0 0 0 2px #a98f73}#poster.wide .goal b{font-size:32px}
#poster .seat i{font-style:normal;font-size:27px;font-weight:700;font-variant-numeric:tabular-nums}
#poster .stone{position:relative;display:block;flex:none;margin:0;padding:0;border:0;aspect-ratio:auto;background:none!important;box-shadow:none!important;border-radius:50%;overflow:visible}#poster .stone .piece{position:absolute;inset:0;width:100%;height:100%;margin:0;transform:none}
#poster.red{background:#9a3320;color:#fbf0dd}
#poster.wide h1{left:64px;right:auto;width:440px;top:0;height:100%;text-align:left;place-content:center start;font-size:64px}
`;
// Runs in the page. Everything is placed in a 360x640 (phone) or 1280x800 (tablet) picture.
function draw({kind,caption,wide,tablut}){
 const el=(cls,parent,html='')=>{const x=document.createElement('div');x.className=cls;x.innerHTML=html;parent.append(x);return x};
 const at=(x,o)=>{for(const k in o)x.style[k]=typeof o[k]==='number'?o[k]+'px':o[k];return x};
 const poster=el((wide?'wide ':'')+(kind==='king'||kind==='banner'?'red':''),document.body);poster.id='poster';poster.dataset.kind=kind;
 if(kind!=='king'&&kind!=='banner')el('land',poster,document.querySelector('#scene').innerHTML);
 if(caption)el('',poster).outerHTML='<h1></h1>';const h=poster.querySelector('h1');if(h)h.textContent=caption.replace(/(^| )(\p{L}) /gu,'$1$2\u00a0').replace('. ','.\n');
 if(wide&&kind!=='king')poster.insertAdjacentHTML('beforeend','<div style="position:absolute;z-index:4;inset:0 auto 0 0;width:520px;background:var(--bg);border-radius:0 44px 44px 0;box-shadow:8px 0 30px #0003"></div>');
 if(kind==='four')poster.querySelector('.land').style.opacity=.4;
 const stage=el('stage',poster);
 const stone=(p,size,parent=stage)=>{const x=el('stone sq',parent,'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>');return at(x,{width:size,height:size})};
 // A real board of the app, scaled to the asked width.
 const board=(eng,state,x,y,w,opt={})=>{const wrap=at(el('b',stage),{left:x,top:y,width:343,height:343,transform:'scale('+w/343+')'}),b=el('board',wrap);b.style.gridTemplateColumns='repeat('+eng.n+',1fr)';
  for(let i=0;i<eng.L;i++){const p=state.b[i],c=el('sq '+(eng.goal(i)?'goal ':'')+(eng.restricted(i)?'restricted ':'')+(opt.last?.includes(i)?'last ':''),b,squareIcon(eng,i)+(p?'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>':''));if(opt.fade?.includes(i))c.querySelector('.piece').style.opacity=.5}
  // Path of a move through cell centres.
  if(opt.path){const s=343/eng.n,pt=i=>[(i%eng.n+.5)*s,(Math.floor(i/eng.n)+.5)*s],ps=opt.path.map(pt),[ax,ay]=ps.at(-2),[bx,by]=ps.at(-1),d=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/d,uy=(by-ay)/d,a=s*.2,tip=[bx-ux*(opt.stop??0)*s,by-uy*(opt.stop??0)*s];
   const [sx,sy]=ps[0],[nx,ny]=ps[1],q=Math.hypot(nx-sx,ny-sy);ps[0]=[sx+(nx-sx)/q*s*.46,sy+(ny-sy)/q*s*.46];ps[ps.length-1]=tip;
   b.insertAdjacentHTML('beforeend','<svg class="over" viewBox="0 0 343 343" fill="none" stroke="#a8321a" stroke-width="'+s*.11+'" stroke-linecap="round" stroke-linejoin="round"><path d="M'+ps.map(p=>p.join(' ')).join('L')+'"/><path d="M'+[tip[0]-ux*a-uy*a,tip[1]-uy*a+ux*a]+'L'+tip+'L'+[tip[0]-ux*a+uy*a,tip[1]-uy*a-ux*a]+'"/></svg>')}
  return wrap};
 const parse=s=>({b:[...s].map(Number)});
 if(kind==='king'||kind==='banner'){
  const eng=familyEngine('brandubh',7),w=kind==='banner'?640:wide?826:512,s=w/7,cx=kind==='banner'?722:wide?900:180,cy=kind==='banner'?250:wide?400:388;
  board(eng,eng.start(),cx-s*3.5,cy-s*3.5,w);
  poster.style.background=kind==='king'||kind==='banner'?'var(--tray)':'';
  if(kind==='king'&&!wide)poster.insertAdjacentHTML('beforeend','<div style="position:absolute;z-index:4;inset:0 0 auto;height:138px;background:#9a3320;border-radius:0 0 34px 34px;box-shadow:0 8px 26px #0005"></div>');
  else poster.insertAdjacentHTML('beforeend','<div style="position:absolute;z-index:4;inset:0 auto 0 0;width:'+(wide?520:420)+'px;background:#9a3320;border-radius:0 44px 44px 0;box-shadow:8px 0 30px #0005"></div>');
  if(kind==='banner')poster.insertAdjacentHTML('beforeend','<b style="position:absolute;z-index:5;left:56px;top:0;height:500px;display:grid;align-content:center;font-size:104px;line-height:.95;font-weight:800;letter-spacing:-.03em">Tafl<br>Club</b>');
 }
 if(kind==='four'){
  const all=[['brandubh',7],['tablut',9],['copenhagen',11],['berserk',11]],w=wide?300:156,gx=wide?34:16,x0=wide?566:16,y0=wide?52:150,dy=wide?366:236;
  all.forEach(([m,n],i)=>{const eng=familyEngine(m,n),x=x0+(i%2)*(w+gx),y=y0+Math.floor(i/2)*dy;board(eng,eng.start(),x,y,w);at(el('name',stage,MODE_TITLE(m)+'<small>'+n+'×'+n+'</small>'),{left:x,width:w,top:y+w+(wide?10:12),fontSize:wide?22:17})});
 }
 if(kind==='puzzle'){
  const eng=familyEngine('brandubh',7),w=wide?640:332;
  board(eng,parse('0000000'+'2000100'+'0011000'+'0030000'+'0001010'+'0000000'+'0200000'),wide?580:14,wide?36:158,w,{path:[23,27,6],stop:0});
  const goal=puzzleObjectiveText({strictDaily:true,depth:2},2),c=at(el('card seat goal',stage),wide?{left:580,right:'auto',width:640,top:694}:{left:14,right:14,top:520});stone(2,wide?50:42,c);c.insertAdjacentHTML('beforeend','<b></b>');c.querySelector('b').textContent=goal
 }
 if(kind==='friend'){
  const eng=familyEngine('tablut',9),states=[eng.start()];for(const m of tablut.slice(0,9))states.push(eng.record(states.at(-1),m));
  const w=wide?620:440;board(eng,states.at(-1),wide?590:-40,wide?90:150,w,{last:states.at(-1).last});
  const seat=(p,name,time,o)=>{const c=at(el('card seat',stage),o);stone(p,46,c);c.insertAdjacentHTML('beforeend','<b>'+name+'</b><i>'+time+'</i>')};
  seat(1,'Alex','8:42',wide?{left:560,right:'auto',width:330,top:56}:{top:168});seat(2,'Sam','9:15',wide?{left:930,right:'auto',width:310,top:666}:{top:532});
 }
 if(kind==='learn'){
  // Black closes a white stone in between two of its own and takes it.
  const eng=familyEngine('copenhagen',11),b=Array(121).fill(0),c=(y,x)=>y*11+x;b[c(3,2)]=1;b[c(3,3)]=2;b[c(1,4)]=1;b[c(4,3)]=3;b[c(4,2)]=2;b[c(1,2)]=1;
  const s=wide?150:98,w=s*11;board(eng,{b},wide?900-s*3.5:180-s*3.5,wide?400-s*3:389-s*3,w,{path:[c(1,4),c(3,4)],stop:.02,fade:[c(3,3)]});
  if(!wide)poster.insertAdjacentHTML('beforeend','<div style="position:absolute;z-index:4;inset:0 0 auto;height:138px;background:var(--bg);border-radius:0 0 34px 34px;box-shadow:0 8px 26px #0003"></div>');
 }
 if(kind==='review'){
  const eng=familyEngine('tablut',9),states=[eng.start()];for(const m of tablut)states.push(eng.record(states.at(-1),m));
  const {values,keys}=matchBalance(eng,states),k=keys.at(-1),n=states.length-1,W=wide?660:328,H=wide?250:170,X=wide?570:16,Y=wide?500:446,px=i=>22+i/n*(W-44),py=v=>H/2-v*(H/2-26);
  const bw=wide?400:262;board(eng,states[k],wide?700:49,wide?48:146,bw,{last:states[k].last});
  const path=values.map((v,i)=>px(i).toFixed(1)+' '+py(v).toFixed(1)).join('L');
  at(el('card',stage,'<svg width="'+W+'" height="'+H+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 '+H/2+'H'+(W-22)+'" stroke="var(--line)" stroke-width="2" stroke-dasharray="1 7"/><path d="M'+path+'L'+px(n)+' '+H/2+'L22 '+H/2+'Z" fill="#a8321a22"/><path d="M'+path+'" stroke="#a8321a" stroke-width="5"/><path d="M'+px(k)+' 14V'+(H-14)+'" stroke="var(--text)" stroke-width="3"/>'+keys.map(i=>'<circle cx="'+px(i)+'" cy="'+py(values[i])+'" r="'+(i===k?11:8)+'" fill="#a8321a" stroke="var(--panel)" stroke-width="4"/>').join('')+'</svg>'),{left:X,top:Y,width:W,height:H});
 }
 if(kind==='build'){
  const eng=familyEngine('brandubh',7),b=Array(49).fill(0);for(const i of [3,21,27,45])b[i]=1;b[10]=4;b[38]=4;for(const i of [17,23,25,31])b[i]=2;b[24]=3;b[22]=5;
  const w=wide?600:332,x=wide?600:14,y=wide?44:150;board(eng,{b},x,y,w);
  const tw=wide?560:328,tray=at(el('card',stage),{left:wide?620:16,top:wide?676:516,width:tw,height:wide?92:78,display:'flex',alignItems:'center',justifyContent:'space-around',padding:'0 12px'});
  for(const p of [1,2,3,4,5])stone(p,wide?58:46,tray);
  // One stone on its way from the tray to an empty cell.
  const s=w/7,q=at(stone(1,s*.86),{position:'absolute',left:x+s*5.05,top:y+s*5.2,filter:'drop-shadow(0 12px 9px #2a1c0a66)'});q.style.zIndex=6;
 }
}
async function picture(kind,{lang='en',caption='',wide=false,width,height,scale,path,png=false,dark=false}){
 const context=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:scale,colorScheme:dark?'dark':'light',reducedMotion:'reduce'});
 await context.route(u=>!u.href.startsWith(origin),r=>r.abort());
 await context.addInitScript(lang=>localStorage.setItem('tafl.lang',lang),lang);
 const page=await context.newPage();await page.goto(origin);await page.locator('.slide').first().waitFor();
 await page.addStyleTag({content:STYLE});
 await page.evaluate(()=>{window.MODE_TITLE=m=>({brandubh:'Brandubh',tablut:'Tablut',copenhagen:'Copenhagen',berserk:'Berserk'})[m]});
 await page.evaluate(draw,{kind,caption,wide,tablut:games.tablut});
 await page.evaluate(async()=>{await document.fonts.ready;const h=document.querySelector('#poster h1');if(h){let s=h.closest('.wide')?72:37;do h.style.fontSize=s--+'px';while(s>20&&(h.scrollHeight>h.clientHeight||h.scrollWidth>h.clientWidth))}});
 await page.waitForTimeout(250);await page.screenshot({path,type:png?'png':'jpeg',...(png?{}:{quality:88})});await context.close();
}
const PHONE=['king','four','puzzle','friend','learn','review','build'],TABLET=['king','four','puzzle','review'],DARK=['friend'];
const jobs=[];
if(!wanted.length||wanted.includes('shared'))jobs.push(()=>picture('banner',{width:1024,height:500,scale:1,path:out+'/feature-graphic.png',png:true}));
for(const l of names){const {lang,captions}=locales[l];await mkdir(`${out}/${l}/phone`,{recursive:true});await mkdir(`${out}/${l}/tablet`,{recursive:true});
 const file=(dir,i)=>`${out}/${l}/${dir}/${String(i+1).padStart(2,'0')}.jpg`;
 PHONE.forEach((k,i)=>jobs.push(()=>picture(k,{lang,caption:captions[i],width:360,height:640,scale:3,path:file('phone',i),dark:DARK.includes(k)})));
 TABLET.forEach((k,i)=>jobs.push(()=>picture(k,{lang,caption:captions[PHONE.indexOf(k)],wide:true,width:1280,height:800,scale:2,path:file('tablet',i)})))}
const total=jobs.length;await Promise.all(Array.from({length:4},async()=>{for(let j;j=jobs.shift();)await j()}));
await browser.close();server.close();console.log('Store artwork ready:',total,'images');
