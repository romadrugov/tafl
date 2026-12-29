// One landscape behind the whole club. Every section looks at it from its own place,
// so moving between sections is a glide along the same fjord.
const SCENE_PLACES={
 // y and x shift the mountains, sun is its place on a phone, wide on a computer, o is the strength.
 home:{y:0,x:0,sun:[.74,.2],wide:[.47,.25],o:1},
 online:{y:.2,x:-.1,sun:[.8,.2],wide:[.66,.42],o:.85},
 puzzles:{y:.34,x:.12,sun:[.86,.09],wide:[.8,.44],o:.75},
 learn:{y:.26,x:-.18,sun:[.84,.37],wide:[.7,.66],o:.75},
 profile:{y:.4,x:.2,sun:[.84,.24],wide:[.95,.2],o:.65},
 // The sun goes down when a game begins.
 setup:{y:.44,x:.05,sun:[.8,1.12],wide:[.7,1.12],o:.6},
 game:{y:.55,x:-.05,sun:[.6,1.3],wide:[.6,1.3],o:.5}
};
const sceneBox=document.createElement('div');sceneBox.id='scene';sceneBox.setAttribute('aria-hidden','true');
let sceneSize='',scenePlace=null,sceneQueued=false;
// A northern fjord: snowy mountains, still water with a longship, a spruce shore. At night, northern lights.
function sceneArt(W,H,water){
 const seeded=s=>()=>(s=s*16807%2147483647)/2147483647,path=pts=>pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')+'Z',L=-W*.35,R=W*1.35,deep=H*.16;
 const fade=(id,color,from,to,end='--bg')=>'<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="'+from+'" y2="'+to+'"><stop offset="0" style="stop-color:var('+color+')"/><stop offset="1" style="stop-color:var('+end+')"/></linearGradient>';
 const range=(seed,high,wide,fill)=>{
  const rnd=seeded(seed);let d='',shade='',snow='';
  for(let x=L;x<R;x+=wide*(.95+rnd()*.75)){
   const h=high*(.5+rnd()*.5),w=wide*(.8+rnd()*.5),j=()=>(rnd()-.5)*.1,p=(a,b)=>[x+a*w,water-b*h],top=p(0,1),l1=p(-.27+j(),.7),l2=p(-.55+j(),.36+j()),r1=p(.2+j(),.74),r2=p(.52+j(),.38+j()),down=a=>[x+a*w,water+deep];
   d+=path([down(-1.1),p(-1,0),l2,l1,top,r1,r2,p(1,0),down(1.1)]);
   shade+=path([top,r1,r2,p(1,0),down(1.1),down(.2),p(.16,0),p(-.02,.3),p(.13,.52),p(-.03,.78)]);
   snow+=path([top,r1,p(.1,.68),p(.05,.76),p(-.04,.62),p(-.11,.73),p(-.19,.63),l1]);
  }
  return '<g class="sceneRidge"><path d="'+d+'" fill="url(#'+fill+')"/><path d="'+shade+'" style="fill:var(--shade)"/><path d="'+snow+'" style="fill:var(--snow)"/></g>';
 };
 const ground=x=>water+H*.15-H*.07*Math.min(1.4,Math.abs(x/W-.5)*2)**2-H*.006*Math.sin(x*.017),rnd=seeded(71),spruce=(x,t)=>{const y=ground(x)+3,p=(a,b)=>[x+a*t,y-b*t];return path([p(-.04,0),p(-.04,.08),p(-.23,.08),p(-.1,.36),p(-.17,.36),p(-.07,.64),p(-.11,.64),p(0,1),p(.11,.64),p(.07,.64),p(.17,.36),p(.1,.36),p(.23,.08),p(.04,.08),p(.04,0)])};
 let shore='M'+L+' '+water+H,trees='';for(let x=L;x<=R;x+=16)shore+='L'+x.toFixed(0)+' '+ground(x).toFixed(1);shore+='L'+R+' '+(water+H)+'Z';
 for(let x=L;x<R;x+=H*(.012+rnd()*.03)){const edge=Math.min(1,Math.abs(x/W-.5)*2);if(rnd()<edge*1.25-.2)trees+=spruce(x,H*(.03+rnd()*.055)*(.6+edge*.5))}
 let glints='';for(let i=0;i<26;i++){const y=water+H*(.012+rnd()**1.5*.11),x=L+rnd()*(R-L),l=W*(.02+rnd()*.07);glints+='M'+x.toFixed(0)+' '+y.toFixed(0)+'h'+l.toFixed(0)}
 const lights=(y,h,f,id)=>{let a='',b='';for(let x=-48;x<=W+72;x+=24){const t=x/W*6.3,q=y+Math.sin(t*1.1+f)*H*.045+Math.sin(t*2.7+f*2)*H*.018;a+=(a?'L':'M')+x+' '+q.toFixed(1);b='L'+x+' '+(q-h*(.75+.25*Math.sin(t*1.9+f))).toFixed(1)+b}return '<path style="--turn:'+(13+f*4)+'s" d="'+a+b+'Z" fill="url(#'+id+')"/>'};
 let stars='';for(let i=0;i<46;i++)stars+='<circle cx="'+(rnd()*W).toFixed(0)+'" cy="'+(rnd()*water*.8).toFixed(0)+'" r="'+(.5+rnd()*.8).toFixed(1)+'"/>';
 const glow=(id,color)=>'<linearGradient id="'+id+'" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="'+color+'" stop-opacity="0"/><stop offset=".12" stop-color="'+color+'" stop-opacity=".42"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient>',r=Math.min(W,H)*.052,ship=Math.max(.62,Math.min(1.25,H/800));
 return '<defs>'+fade('sceneFar','--ridge0',water-H*.24,water,'--mist')+fade('sceneNear','--ridge1',water-H*.13,water+H*.02,'--mist')+fade('sceneWater','--water',water,water+H*.2)+fade('sceneShore','--ridge3',water+H*.02,water+H*.25)+glow('sceneGreen','#6fcf9a')+glow('sceneTeal','#4fa8a0')+'</defs>'+
 '<g class="sceneNight"><g class="sceneStars">'+stars+'</g>'+lights(H*.27,H*.24,.6,'sceneGreen')+lights(H*.2,H*.18,2.4,'sceneTeal')+'</g>'+
 '<g class="sceneSun"><circle r="'+r*2.5+'" opacity=".13"/><circle r="'+r*1.65+'" opacity=".2"/><circle r="'+r+'"/></g>'+
 range(1123,H*.27,H*.17,'sceneFar')+range(3571,H*.14,H*.14,'sceneNear')+
 '<g class="sceneRidge"><rect x="'+L+'" y="'+water+'" width="'+(R-L)+'" height="'+H*2+'" fill="url(#sceneWater)"/><path class="sceneGlints" d="'+glints+'"/><g transform="translate(0 '+(water+H*.034)+') scale('+ship+')"><g class="sceneShip" style="--from:'+(-.1*W/ship)+'px;--to:'+(1.1*W/ship)+'px"><path class="shipSail" d="M-15-41Q0-37 15-41Q20-25 15-12Q0-7-15-12Q-10-26-15-41Z"/><path class="shipStripe" d="M-5-39.3Q0-38.6 5-39.3Q8-24 5-9.3Q0-8.6-5-9.3Q-1-25-5-39.3Z"/><path class="shipHull" d="M-1-46h2V-3H29Q37-6 37-18Q34-22 39-24Q43-20 41-15Q40 6 24 7H-24Q-38 6-40-16Q-41-22-36-21Q-37-6-29-3H-1Z"/><path class="sceneGlints" d="M-34 12h60M-18 17h42"/></g></g></g>'+
 '<g class="sceneRidge"><path d="'+shore+trees+'" fill="url(#sceneShore)"/></g>';
}
function sceneBuild(){
 const W=innerWidth,H=innerHeight,size=W+'x'+H;if(size===sceneSize)return false;sceneSize=size;
 sceneBox.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">'+sceneArt(W,H,H*(W>H?.43:.4))+'</svg>';
 return true;
}
function scenePose(p){
 const W=innerWidth,H=innerHeight,[sx,at]=W>=900?p.wide:p.sun,sy=p===SCENE_PLACES.home?Math.max(at,148/H):at,far=[.45,.65,.85,1.05];
 return [['.sceneSun','translate('+(sx*W).toFixed(1)+'px,'+(sy*H).toFixed(1)+'px)'],...far.map((k,i)=>['.sceneRidge:nth-of-type('+(i+3)+')','translate('+(p.x*k*W*.3).toFixed(1)+'px,'+(p.y*H*(.86+k*.13)).toFixed(1)+'px)'])];
}
function sceneWhere(){
 const open=id=>{const el=$(id);return !!el&&!el.hidden&&el.getClientRects().length>0};
 if(open('settingsModal')||open('constructorPage')||open('guidePage'))return null;
 if(open('tutorialPage'))return ['learn',$('tutorialPage')];
 if(open('puzzlePage'))return [$('puzzlePlayView').hidden?'puzzles':'game',$('puzzlePage')];
 if(open('statsPage'))return ['profile',$('statsPage')];
 if(open('onlinePage'))return [$('onlinePage').dataset.view==='game'?'game':'online',document.body];
 if(open('game'))return ['game',document.body];
 if(open('setupStage'))return ['setup',document.body];
 return [document.documentElement.dataset.webHome==='learn'?'learn':'home',document.body];
}
function sceneUpdate(){
 sceneQueued=false;const at=sceneWhere();if(!at)return;
 const [name,host]=at,rebuilt=sceneBuild(),place=SCENE_PLACES[name],before=scenePlace&&SCENE_PLACES[scenePlace];
 document.documentElement.dataset.place=name;
 if(sceneBox.parentElement!==host)host.prepend(sceneBox);
 if(name===scenePlace&&!rebuilt)return;scenePlace=name;
 const from=before&&scenePose(before),glide=from&&!rebuilt&&motionOn();
 scenePose(place).forEach(([q,to],i)=>{const el=sceneBox.querySelector(q);el.style.transform=to;if(glide)el.animate([{transform:from[i][1]},{transform:to}],{duration:1150,easing:'cubic-bezier(.45,0,.15,1)'})});
 sceneBox.style.opacity=place.o;if(glide)sceneBox.animate([{opacity:before.o},{opacity:place.o}],{duration:900});
}
function sceneQueue(){if(!sceneQueued){sceneQueued=true;requestAnimationFrame(sceneUpdate)}}
new MutationObserver(sceneQueue).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','data-view']});
new MutationObserver(sceneQueue).observe(document.documentElement,{attributes:true,attributeFilter:['data-web-home','data-web-desktop']});
addEventListener('resize',sceneQueue);sceneUpdate();

// The board of the open card is alive: it shows the saved game or plays a quiet one.
let lifeWorker=null;
function lifeMove(eng,state){
 return new Promise(resolve=>{
  try{lifeWorker||=new Worker(URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'})));lifeWorker.onmessage=x=>resolve(x.data?.m||null);lifeWorker.onerror=()=>resolve(null);lifeWorker.postMessage({config:eng.config,g:state,level:0,rulesVersion:eng.rulesVersion})}
  catch{resolve(null)}
 });
}
function lifeBoard(){
 if(document.hidden||!motionOn()||scenePlace!=='home'||boardFlightDone||document.querySelector('.modal:not([hidden]),#ruleModal:not([hidden]),dialog[open]'))return null;
 const hero=document.querySelector('#desktopHero .preview');if(hero?.getClientRects().length)return hero;
 if(galleryPrefs.view==='grid')return null;
 const el=$('variants').children[slideIndex]?.querySelector('.preview');return el?.dataset.game&&motionShown(el)?el:null;
}
async function lifeStep(){
 const el=lifeBoard();if(!el||el.dataset.saved)return;
 const life=el.life||(el.life={eng:gameEngine(el.dataset.game),wait:3});life.state||=life.eng.start();
 if(life.wait-->0)return;
 if(life.state.win||life.state.log.length>=36){
  const from=motionSnapshot(el);life.state=life.eng.start();life.wait=3;paintPreview(el,life.eng,life.state);flyBoard(from,el,900);return;
 }
 const m=await lifeMove(life.eng,life.state);if(!m||lifeBoard()!==el)return;
 const before=life.state,next=life.eng.record(before,m);life.state=next;paintPreview(el,life.eng,next);
 await animateBoardMove(before,next.win?{...next,win:0}:next,el);
}
(async()=>{for(;;){await new Promise(r=>setTimeout(r,1300));try{await lifeStep()}catch{}}})();
