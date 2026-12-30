// Google Play artwork: node scripts/store-graphics.mjs [locale ...]
// Every picture is one moment of a game, drawn large and in motion. Shapes, marks and colours are the app's own.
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


// Runs in the page of the app, which lends its marks, texts and balance curve. Units are pixels of the finished picture.
function draw({kind,caption,W,H,tablut}){
 const wide=W>H,FX=wide?W*.66:W/2,FY=wide?H*.52:H*.6,u=wide?H/1500:1;let id=0,seed=7;
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647,defs=[],out=[],add=x=>out.push(x),f=x=>(+x).toFixed(1);
 const radial=(stops,at='cx="50%" cy="50%" r="50%"')=>{const n='g'+id++;defs.push(`<radialGradient id="${n}" ${at}>${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`);return `url(#${n})`};
 const linear=(x1,y1,x2,y2,stops)=>{const n='g'+id++;defs.push(`<linearGradient id="${n}" gradientUnits="userSpaceOnUse" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);return `url(#${n})`};
 for(const b of [6,14,30,60,110])defs.push(`<filter id="b${b}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${b}"/></filter>`);
 const dark=radial([[0,'#5a4d45'],[.55,'#2b2420'],[1,'#120e0c']],'cx="42%" cy="24%" r="78%"'),light=radial([[0,'#ffffff'],[.6,'#f3e8d5'],[1,'#d8c7aa']],'cx="42%" cy="24%" r="80%"');
 const glow=(x,y,r,c,a=1)=>add(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${radial([[0,c,a],[.45,c,a*.45],[1,c,0]])}"/>`);
 // p: 1 black, 2 white, 3 king. lift raises the stone towards the viewer: side visible, shadow away.
 const stone=(p,x,y,r,{lift=0,rot=0,blur=0,shadow=.5}={})=>{
  const black=p===1||p===4,side=black?'#0a0706':'#a8926f',h=r*(.1+.1*Math.min(1,lift)),tall=[];
  add(`<g${blur?` filter="url(#b${blur})"`:''}><ellipse cx="${f(x+r*.18*(1+lift))}" cy="${f(y+r*(.2+.75*lift))}" rx="${f(r*.98)}" ry="${f(r*.94)}" fill="#1a0d05" opacity="${shadow}" filter="url(#b${lift>.5?30:14})"/>`+
   `<circle cx="${f(x)}" cy="${f(y+h)}" r="${f(r)}" fill="${side}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${black?dark:light}"/>`+
   (p===3?`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r*.86)}" fill="none" stroke="#a8321a" stroke-width="${f(r*.075)}"/>`:`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r*.93)}" fill="none" stroke="${black?'#8a7565':'#fff'}" stroke-opacity="${black?.35:.7}" stroke-width="${f(r*.03)}"/>`)+
   (piecePaths[p]?`<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${f(r/24*1000*.86)/1000}) translate(-24 -24)" color="${black?'#f6ecdb':'#a8321a'}" fill="${p===3?'#a8321a':'none'}" stroke="${black?'#f6ecdb':'#a8321a'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${piecePaths[p]}"/></g>`:'')+'</g>')};
 // Wake of a moving stone, widest at the stone.
 const wake=(x1,y1,x2,y2,r,c,a=.9)=>{const d=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/d,ny=(x2-x1)/d;
  add(`<path d="M${f(x1)} ${f(y1)}L${f(x2+nx*r*.96)} ${f(y2+ny*r*.96)}L${f(x2-nx*r*.96)} ${f(y2-ny*r*.96)}Z" fill="${linear(x1,y1,x2,y2,[[0,c,0],[1,c,a]])}"/>`);
  for(const k of [-.62,-.2,.3,.7]){const t=.12+rnd()*.3;add(`<path d="M${f(x1+(x2-x1)*t+nx*r*k*(.3+t))} ${f(y1+(y2-y1)*t+ny*r*k*(.3+t))}L${f(x2+nx*r*k)} ${f(y2+ny*r*k)}" stroke="${linear(x1,y1,x2,y2,[[0,'#fff',0],[1,'#fff',.6]])}" stroke-width="${f(r*.035)}" stroke-linecap="round"/>`)}};
 const cell=(x,y,s,rot,mark,angle=0)=>add(`<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><rect x="${f(-s*.48)}" y="${f(-s*.48)}" width="${f(s*.96)}" height="${f(s*.96)}" rx="${f(s*.16)}" fill="${mark?'#c48f50':'#edcd98'}"/>${mark?`<g transform="rotate(${angle}) scale(${s/52}) translate(-24 -24)" color="#97290f" fill="none" stroke="#97290f" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="${markerPaths[mark]}"/></g>`:''}</g>`);
 // Board with n cells of size s, turned in its plane. Returns the place of a cell.
 const board=(cx,cy,n,s,rot)=>{const a=rot*Math.PI/180,at=(i,j)=>{const x=(i-(n-1)/2)*s,y=(j-(n-1)/2)*s;return [cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a)]},z=n*s/2+s*.1;
  add(`<g transform="translate(${f(cx)} ${f(cy)}) rotate(${rot})"><rect x="${-z}" y="${-z+s*.12}" width="${2*z}" height="${2*z}" rx="${s*.3}" fill="#1a0d05" opacity=".55" filter="url(#b30)"/><rect x="${-z}" y="${-z+s*.1}" width="${2*z}" height="${2*z}" rx="${s*.28}" fill="#8f6233"/><rect x="${-z}" y="${-z}" width="${2*z}" height="${2*z}" rx="${s*.28}" fill="#d8ae71"/></g>`);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const [x,y]=at(i,j);if(x<-s||x>W+s||y<-s||y>H+s)continue;const e=n-1,corner=(i===0||i===e)&&(j===0||j===e),mid=i===e/2&&j===e/2;cell(x,y,s,rot,corner?'corner':mid?'throne':'',corner?(i===0?(j===0?0:270):(j===0?90:180)):0)}
  return at};
 const sparks=(x,y,n,r0,r1,c,size=9)=>{for(let k=0;k<n;k++){const a=rnd()*6.283,d=r0+(r1-r0)*Math.pow(rnd(),1.4),l=size*(1+rnd()*4),q=size*(.35+rnd()*.5);add(`<path d="M${f(x+Math.cos(a)*d)} ${f(y+Math.sin(a)*d)}l${f(Math.cos(a)*l)} ${f(Math.sin(a)*l)}" stroke="${c}" stroke-width="${f(q)}" stroke-linecap="round" opacity="${f(.45+rnd()*.55)}"/>`)}};
 const rays=(x,y,n,r0,r1,c,a)=>{for(let k=0;k<n;k++){const t=(k+rnd()*.7)/n*6.283,w=.02+rnd()*.06,r=r1*(.6+rnd()*.4);add(`<path d="M${f(x+Math.cos(t-w)*r0)} ${f(y+Math.sin(t-w)*r0)}L${f(x+Math.cos(t)*r)} ${f(y+Math.sin(t)*r)}L${f(x+Math.cos(t+w)*r0)} ${f(y+Math.sin(t+w)*r0)}Z" fill="${c}" opacity="${a}"/>`)}};
 const night=()=>{add(`<rect width="${W}" height="${H}" fill="${linear(0,0,0,H,[[0,'#0d1413'],[.5,'#14302b'],[1,'#120c09']])}"/>`);
  for(let k=0;k<90;k++)add(`<circle cx="${f(rnd()*W)}" cy="${f(rnd()*H*.5)}" r="${f(1+rnd()*3.2)}" fill="#f2e8d9" opacity="${f(.2+rnd()*.7)}"/>`);
  for(const [y,c,a] of [[.05,'#2f8f74',.75],[.13,'#57b98d',.5],[.22,'#1f6b63',.7]])add(`<path d="M${-W*.2} ${f(H*(y+.13))}C${f(W*.2)} ${f(H*(y-.1))} ${f(W*.45)} ${f(H*(y+.2))} ${f(W*.7)} ${f(H*y)}S${f(W*1.1)} ${f(H*(y+.02))} ${f(W*1.3)} ${f(H*(y-.08))}" fill="none" stroke="${c}" stroke-width="${f(H*.075)}" opacity="${a}" filter="url(#b60)"/>`)};
 // Shade under the headline and at the edges, so that the action holds the eye.
 const shade=(c,top=.95)=>add(wide?`<rect width="${W}" height="${H}" fill="${linear(0,0,W*.56,0,[[0,c,.97],[.62,c,.86],[1,c,0]])}"/>`:`<rect width="${W}" height="${H*.4}" fill="${linear(0,0,0,H*.4,[[0,c,top],[.5,c,top*.86],[1,c,0]])}"/>`);
 const vignette=(c,a)=>add(`<rect width="${W}" height="${H}" fill="${radial([[0,c,0],[.55,c,0],[1,c,a]],`cx="${f(FX/W*100)}%" cy="${f(FY/H*100)}%" r="85%"`)}"/>`);
 let ink='#fbf0dd';

 if(kind==='save'){
  night();const s=212*u,at=board(FX-60*u,FY+130*u,11,s,-16),put=(p,i,j,o)=>stone(p,...at(i,j),s*.37,o);
  for(const [i,j] of [[4,6],[3,4],[5,7],[4,8],[2,6]])put(2,i,j);for(const [i,j] of [[2,3],[7,4],[7,7],[8,6],[3,8],[6,8],[2,8],[8,3]])put(1,i,j);
  vignette('#0c0705',.8);
  const [kx,ky]=[FX+40*u,FY-30*u],[x0,y0]=at(3.1,7.7);wake(x0,y0,kx,ky,250*u,'#c4330f',1);glow(kx,ky,560*u,'#ffb45e',.6);sparks(kx,ky,60,250*u,620*u,'#ffce86',11*u);
  // Hunters come from both sides.
  for(const [x1,y1,x2,y2,r] of [[FX+760*u,FY-60*u,FX+455*u,FY+120*u,150],[FX-800*u,FY-230*u,FX-445*u,FY-110*u,140]]){wake(x1,y1,x2,y2,r*u,'#0a0706',.75);stone(1,x2,y2,r*u,{lift:.7})}
  stone(3,kx,ky,268*u,{lift:1.2,rot:-10});shade('#0d1413');
  stone(1,wide?W*.99:W*.97,H*.97,300*u,{lift:1,blur:14});stone(1,wide?W*.47:W*.02,H*1.0,210*u,{lift:1,blur:6});
 }
 if(kind==='hunt'){
  add(`<rect width="${W}" height="${H}" fill="#6d1d10"/>`);const s=292*u,at=board(FX,FY,7,s,9),[kx,ky]=at(3,3);
  for(const [i,j] of [[1,1],[5,5],[1,4]])stone(1,...at(i,j),s*.38);for(const [i,j] of [[4,4],[2,2]])stone(2,...at(i,j),s*.38);
  add(`<rect width="${W}" height="${H}" fill="#7c1f10" opacity=".34"/>`);vignette('#2a0803',.95);glow(kx,ky,620*u,'#ff7a3c',.75);rays(kx,ky,26,170*u,820*u,'#ffd08a',.28);
  for(const r of [330,470,640])add(`<circle cx="${f(kx)}" cy="${f(ky)}" r="${f(r*u)}" fill="none" stroke="#ffe2b0" stroke-width="${f(12*330/r*u)}" opacity="${f(.75*330/r)}"/>`);
  sparks(kx,ky,80,200*u,720*u,'#ffd79a',12*u);
  for(const [i,j,d] of [[2,3,1],[4,3,1],[3,4,1]]){const [x,y]=at(i,j),[ox,oy]=[x+(x-kx)*1.9,y+(y-ky)*1.9];wake(ox,oy,x,y,s*.44,'#0a0403',.85);stone(1,x,y,s*.44,{lift:.25})}
  stone(3,kx,ky,s*.43,{rot:9});const [tx,ty]=at(3,2);wake(tx+260*u,ty-760*u,tx+30*u,ty-20*u,s*.58,'#0a0403',.9);stone(1,tx+30*u,ty-20*u,s*.58,{lift:1});shade('#4a1208',.96);
 }
 if(kind==='trap'){
  add(`<rect width="${W}" height="${H}" fill="#b5682a"/>`);const s=340*u,at=board(FX-20*u,FY+150*u,7,s,-9),[mx,my]=at(3,2);
  stone(1,...at(1,4),s*.38);stone(2,...at(5,4),s*.38);stone(1,...at(4,4),s*.38);stone(2,...at(2,1),s*.38);
  vignette('#5a2408',.85);glow(mx,my,640*u,'#fff0c4',.95);rays(mx,my,30,90*u,900*u,'#fff4d8',.5);
  sparks(mx,my,90,130*u,760*u,'#fffaf0',14*u);
  for(const [i,q] of [[2,-1],[4,1]]){const [x,y]=at(i,2),X=x-q*40*u;wake(X+q*620*u,y-q*98*u,X,y,s*.47,'#1b0f08',.85);stone(1,X,y,s*.47,{lift:.3})}
  shade('#7a3410',.94);
  // The taken stone flies off the board towards the viewer.
  const [wx,wy]=[mx+30*u,my-335*u];wake(mx,my,wx,wy,205*u,'#fff6e2',.9);stone(2,wx,wy,226*u,{lift:1.5,shadow:.3});
  stone(1,wide?W*.98:W*.03,H*.99,270*u,{lift:1,blur:14});
 }
 if(kind==='puzzle'){
  night();const n=7,s=(wide?178:140),cx=wide?W*.68:W/2-6,cy=wide?H*.53:H*.64;glow(cx+s*3,cy-s*3,900*u,'#ffc46a',.9);const at=board(cx,cy,n,s,wide?-4:-5),B=['.......','2...1..','..11...','.......','...1.1.','.......','.2.....'];
  vignette('#0c0705',.55);const P=[at(2,3),at(6,3),at(6,0)],d='M'+P.map(p=>p.map(f).join(' ')).join('L'),[gx,gy]=P[2];
  glow(gx,gy,430,'#ffd483',1);rays(gx,gy,22,60,620,'#ffe9bd',.38);
  add(`<path d="${d}" fill="none" stroke="#ff9a3d" stroke-width="${s*.62}" stroke-linecap="round" stroke-linejoin="round" opacity=".5" filter="url(#b14)"/><path d="${d}" fill="none" stroke="${linear(...P[0],...gy<0?P[1]:P[2],[[0,'#e0572f',.25],[1,'#ffb347',1]])}" stroke-width="${s*.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff3d6" stroke-width="${s*.07}" stroke-linecap="round" stroke-dasharray="1 ${s*.24}"/>`);
  B.forEach((r,j)=>[...r].forEach((c,i)=>c!=='.'&&stone(+c,...at(i,j),s*.38)));
  for(const [k,a] of [[at(2,3),.35],[at(4,3),.5],[at(6,3),.65]]){add(`<g opacity="${a}">`);stone(3,...k,s*.38,{shadow:.2});add('</g>')}
  sparks(gx,gy,70,90,520,'#ffe2a6',11);stone(3,gx-s*.12,gy+s*.1,s*.86,{lift:1.1,rot:8});shade('#0d1413',.9);
 }
 if(kind==='duel'){
  const cx=FX,cy=FY,s=250*u;add(`<rect width="${W}" height="${H}" fill="#241a14"/>`);const at=board(cx,cy,9,s,-20);
  for(const [p,i,j] of [[1,2,3],[1,3,1],[1,1,5],[1,5,2],[2,6,5],[2,5,7],[2,3,6],[2,7,3]])stone(p,...at(i,j),s*.38);
  // Two sides meet along a bright seam.
  const seam=[[cx+900*u,cy-640*u],[cx+190*u,cy-150*u],[cx+260*u,cy-70*u],[cx-230*u,cy+150*u],[cx-160*u,cy+220*u],[cx-900*u,cy+700*u]],line=seam.map(p=>p.map(f).join(' ')).join('L');
  add(`<path d="M${line}L${-W} ${2*H}L${-W} ${-H}L${2*W} ${-H}Z" fill="#0f1c1c" opacity=".72"/><path d="M${line}L${-W} ${2*H}L${2*W} ${2*H}L${2*W} ${-H}Z" fill="#a32c14" opacity=".62"/>`);
  glow(cx,cy,560*u,'#ffd79a',.85);add(`<path d="M${line}" fill="none" stroke="#ffb45e" stroke-width="${70*u}" stroke-linejoin="round" opacity=".7" filter="url(#b30)"/><path d="M${line}" fill="none" stroke="#fff6e2" stroke-width="${16*u}" stroke-linejoin="round"/>`);
  rays(cx,cy,26,60*u,900*u,'#fff6e2',.5);sparks(cx,cy,90,200*u,800*u,'#ffe9bd',14*u);
  const b=[cx-205*u,cy-200*u],w=[cx+205*u,cy+215*u];wake(b[0]-640*u,b[1]-520*u,...b,255*u,'#0a0706',.95);wake(w[0]+640*u,w[1]+560*u,...w,255*u,'#fff0d4',.8);
  stone(1,...b,262*u,{lift:.9});stone(3,...w,262*u,{lift:.9,rot:-8});glow(cx,cy,190*u,'#fffaf0',1);glow(cx,cy,90*u,'#ffffff',1);shade('#0f1716',.92);
  const tag=(x,y,name,time,p)=>add(`<g transform="translate(${f(x)} ${f(y)})"><rect x="0" y="0" width="${430*u}" height="${128*u}" rx="${44*u}" fill="${p===1?'#17100c':'#fbf0dd'}"/><text x="${42*u}" y="${84*u}" font-size="${56*u}" font-weight="750" fill="${p===1?'#fbf0dd':'#2a2019'}">${name}</text><text x="${390*u}" y="${84*u}" text-anchor="end" font-size="${58*u}" font-weight="800" fill="${p===1?'#ffb45e':'#a32c14'}">${time}</text></g>`);
  if(wide){tag(cx+240*u,cy-560*u,'Alex','0:09',1);tag(cx-560*u,cy+430*u,'Sam','0:12',2)}else{tag(590,cy-470,'Alex','0:09',1);tag(60,cy+520,'Sam','0:12',2)}
 }
 if(kind==='turn'){
  const eng=familyEngine('tablut',9),st=[eng.start()];for(const m of tablut)st.push(eng.record(st.at(-1),m));const {values,keys}=matchBalance(eng,st),n=st.length-1;
  add(`<rect width="${W}" height="${H}" fill="${linear(0,0,0,H,[[0,'#7e2a16'],[.45,'#e08a3c'],[1,'#f6d79a']])}"/>`);
  const L=wide?W*.36:-40,R=W+40,base=wide?H*.74:H*.83,amp=wide?H*.36:H*.36,px=i=>L+i/n*(R-L),py=v=>base-(v+.2)*amp;
  glow(wide?W*.8:W*.72,wide?H*.36:H*.43,520,'#fff0c4',1);add(`<circle cx="${wide?W*.8:W*.72}" cy="${wide?H*.36:H*.43}" r="${wide?170:150}" fill="#fff3d0"/>`);
  for(const [o,c,k] of [[-150,'#b4562c',.55],[-40,'#7d3520',.8]]){let d=`M-60 ${H}`;for(let x=-60;x<=W+60;x+=70)d+=`L${x} ${f(base+o*.6-Math.abs(((x*k/170+(o+150)/60)%2)-1)*300*k+rnd()*46)}`;add(`<path d="${d}L${W+60} ${H}Z" fill="${c}" opacity=".75"/>`)}
  const pts=values.map((v,i)=>[px(i),py(v)]),line=pts.map(p=>p.map(f).join(' ')).join('L');
  add(`<path d="M${wide?-40:L} ${f(pts[0][1])}L${line}L${R} ${H+20}L${wide?-40:L} ${H+20}Z" fill="${linear(0,base-amp,0,H,[[0,'#3a1d12'],[1,'#1a0d08']])}"/>`);
  // The slope is made of board cells.
  defs.push(`<clipPath id="hill"><path d="M${wide?-40:L} ${f(pts[0][1])}L${line}L${R} ${H+20}L${wide?-40:L} ${H+20}Z"/></clipPath>`);add('<g clip-path="url(#hill)"><g opacity=".2">');
  for(let j=0;j<12;j++)for(let i=-3;i<16;i++)cell(i*172+j*46,H*.42+j*166-i*46,172,-15,(i*5+j*3)%17===0?'edge':'');add('</g></g>');
  // Snow under the ridge, as on the mountains of the app.
  add(`<path d="M${line}" fill="none" stroke="#ffb45e" stroke-width="46" stroke-linejoin="round" opacity=".6" filter="url(#b14)"/><path d="M${line}" fill="none" stroke="#fff6e2" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/>`);
  const [a,b]=[keys[0],keys.at(-1)].map(k=>pts[k]),q=wide?1.05:1;
  for(const [x,y] of [a,b]){add(`<path d="M${f(x)} ${f(y)}V${H}" stroke="#fff6e2" stroke-width="6" stroke-dasharray="2 24" stroke-linecap="round" opacity=".55"/>`);add(`<circle cx="${f(x)}" cy="${f(y)}" r="34" fill="#a8321a" stroke="#fff6e2" stroke-width="12"/>`)}
  // The king slides back down, the attackers push from the top.
  const kx=Math.max(a[0]-150*q,wide?0:200),ky=a[1]-110*q;wake(b[0]-60,b[1]-190,kx,ky,150*q,'#e0572f',.9);sparks(kx,ky,40,150,420,'#fff0c4',11);stone(3,kx,ky,168*q,{lift:.4,rot:-24});
  const tops=[[b[0]+30,b[1]-155*q,140],[b[0]+300*q,b[1]-150*q,124],[b[0]-235*q,b[1]-180*q,104]];for(const [x,y,r] of tops)stone(1,x,y,r*q,{lift:.3});shade('#7e2a16',.6);
 }
 if(kind==='build'){
  add(`<rect width="${W}" height="${H}" fill="${radial([[0,'#4f8071'],[.6,'#234a41'],[1,'#10211d']],`cx="${f(FX/W*100)}%" cy="${f(FY/H*100)}%" r="75%"`)}"/>`);
  const s=(wide?188:170),n=9,C=[];glow(FX,FY,820*u,'#ffd483',.7);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i-4,y=j-4,d=Math.hypot(x,y),k=Math.max(0,d-1.5),q=1+k*.19;C.push([d,FX+x*s*q+(rnd()-.5)*s*k*.42,FY+y*s*q+(rnd()-.5)*s*k*.42,s*(1+k*.13),(rnd()-.5)*k*38,i,j])}
  C.sort((a,b)=>a[0]-b[0]);const layout={'4,4':3,'4,3':2,'4,5':2,'3,4':2,'5,4':2,'4,2':1,'4,6':1,'2,4':1,'6,4':1,'3,3':5,'5,6':4,'2,2':1,'6,2':1,'2,6':1};
  for(const [d,x,y,z,r,i,j] of C){if(x<-z||x>W+z||y<-z||y>H+z)continue;add(`<g transform="translate(${f(x+z*.05*d)} ${f(y+z*(.06+.1*d))}) rotate(${f(r)})"><rect x="${f(-z*.48)}" y="${f(-z*.48)}" width="${f(z*.96)}" height="${f(z*.96)}" rx="${f(z*.16)}" fill="#0b1512" opacity=".4" filter="url(#b14)"/></g><g transform="translate(${f(x)} ${f(y+z*.08)}) rotate(${f(r)})"><rect x="${f(-z*.48)}" y="${f(-z*.48)}" width="${f(z*.96)}" height="${f(z*.96)}" rx="${f(z*.16)}" fill="#8f6233"/></g>`);cell(x,y,z,f(r),i===4&&j===4?'throne':d>4.4&&(i+j)%4===0?'edge':'');const p=layout[i+','+j];if(p)stone(p,x+(d>1.5?(rnd()-.5)*30:0),y-(d>1.5?20:0),z*.4*(d>1.5?1.12:1),{lift:d>1.5?.6:0,rot:r})}
  sparks(FX,FY,50,300*u,900*u,'#ffe2a6',9*u);shade('#132a25',.95);stone(1,wide?W*.97:W*.95,H*.98,250*u,{lift:1,blur:14});stone(2,wide?W*.45:W*.04,H*.93,200*u,{lift:1,blur:6});
 }
 if(kind==='banner'){
  night();const s=128,at=board(730,300,9,s,-14);for(const [p,i,j] of [[2,3,4],[2,5,6],[1,2,2],[1,6,2],[1,2,6],[1,7,5]])stone(p,...at(i,j),s*.38);vignette('#0c0705',.75);
  wake(470,520,742,240,140,'#c4330f',1);glow(742,240,330,'#ffb45e',.65);sparks(742,240,60,150,400,'#ffce86',7);for(const [x1,y1,x2,y2,r] of [[1090,170,955,262,76],[590,20,560,150,62]]){wake(x1,y1,x2,y2,r,'#0a0706',.8);stone(1,x2,y2,r,{lift:.7})}
  stone(3,742,240,150,{lift:1.1,rot:-10});add(`<rect width="620" height="${H}" fill="${linear(0,0,560,0,[[0,'#0d1413',.96],[.6,'#0d1413',.7],[1,'#0d1413',0]])}"/>`);stone(1,1000,500,110,{lift:1,blur:6});
  add(`<text x="60" y="238" font-size="118" font-weight="850" letter-spacing="-4" fill="${ink}">Tafl</text><text x="60" y="348" font-size="118" font-weight="850" letter-spacing="-4" fill="${ink}">Club</text>`);
 }
 document.head.insertAdjacentHTML('beforeend',`<style>#poster{position:fixed;inset:0;z-index:99999;overflow:hidden;background:#111;font-family:var(--calm-font)}#poster svg{position:absolute;inset:0;font-family:var(--calm-font)}#poster h1{position:absolute;margin:0;color:${ink};font-weight:850;line-height:1;letter-spacing:-.03em;white-space:pre-line;text-wrap:balance;text-shadow:0 6px 34px #0009;display:grid;${wide?`left:110px;width:${W*.36}px;top:0;height:100%;place-content:center start`:'left:84px;right:84px;top:86px;height:290px;place-content:center;text-align:center'}}</style>`);
 const poster=document.createElement('div');poster.id='poster';poster.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs.join('')}</defs>${out.join('')}</svg>`;
 if(caption!==undefined){const h=document.createElement('h1');h.textContent=(caption||puzzleObjectiveText({strictDaily:true,depth:2},2)).replace(/(^| )(\p{L}) /gu,'$1$2\u00a0');poster.append(h)}
 document.body.append(poster);
}
async function picture(kind,{lang='en',caption,width,height,path,png=false}){
 const context=await browser.newContext({locale:'en-US',viewport:{width,height},colorScheme:'light',reducedMotion:'reduce'});
 await context.route(u=>!u.href.startsWith(origin),r=>r.abort());
 await context.addInitScript(lang=>localStorage.setItem('tafl.lang',lang),lang);
 const page=await context.newPage();await page.goto(origin);await page.locator('.slide').first().waitFor();
 await page.evaluate(draw,{kind,caption,W:width,H:height,tablut:games.tablut});
 await page.evaluate(async()=>{await document.fonts.ready;const h=document.querySelector('#poster h1');if(h){let s=innerWidth>innerHeight?190:150;do h.style.fontSize=s--+'px';while(s>50&&(h.scrollHeight>h.clientHeight||h.scrollWidth>h.clientWidth))}});
 await page.waitForTimeout(150);await page.screenshot({path,type:png?'png':'jpeg',...(png?{}:{quality:88})});await context.close();
}
const PHONE=['save','hunt','trap','puzzle','duel','turn','build'],TABLET=['save','hunt','puzzle','duel'];
const jobs=[];
if(!wanted.length||wanted.includes('shared'))jobs.push(()=>picture('banner',{width:1024,height:500,path:out+'/feature-graphic.png',png:true}));
for(const l of names){const {lang,captions}=locales[l];await mkdir(`${out}/${l}/phone`,{recursive:true});await mkdir(`${out}/${l}/tablet`,{recursive:true});
 for(const [dir,kinds,width,height] of [['phone',PHONE,1080,1920],['tablet',TABLET,2560,1440]])kinds.forEach((k,i)=>jobs.push(()=>picture(k,{lang,caption:captions[k]??'',width,height,path:`${out}/${l}/${dir}/${String(i+1).padStart(2,'0')}.jpg`})))}
const total=jobs.length;await Promise.all(Array.from({length:4},async()=>{for(let j;j=jobs.shift();)await j()}));
await browser.close();server.close();console.log('Store artwork ready:',total,'images');
