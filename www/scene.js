// One landscape behind the whole club. Every section looks at it from its own place,
// so moving between sections is a glide over the same mountains.
const SCENE_PLACES={
 // y and x shift the mountains, sun is its place on a phone, wide on a computer, o is the strength.
 home:{y:0,x:0,sun:[.74,.2],wide:[.74,.2],o:1},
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
function sceneRidge(seed,W,base,amp,H){
 let s=seed;const rnd=()=>(s=s*16807%2147483647)/2147483647,left=-W*.35,right=W*1.35,peaks=Array.from({length:Math.round(W*1.7/170)+4},()=>({x:left+rnd()*(right-left),h:(.35+rnd()*.65)*amp,w:55+rnd()*105})),f=rnd()*9;let d='';
 for(let x=left;x<=right;x+=10){let y=0;for(const p of peaks)y=Math.max(y,p.h*Math.exp(-Math.pow(Math.abs(x-p.x)/p.w,1.35)));y+=amp*.05*Math.sin(x*.031+f)+amp*.028*Math.sin(x*.083+f*2);d+=(d?'L':'M')+x.toFixed(0)+' '+(base-y).toFixed(1)}
 return d+'L'+right+' '+(base+H*.34)+'L'+left+' '+(base+H*.34)+'Z';
}
function sceneBuild(){
 const W=innerWidth,H=innerHeight,size=W+'x'+H;if(size===sceneSize)return false;sceneSize=size;
 const base=H*(W>H?.42:.37),rows=[[11,base-H*.03,H*.25],[29,base+H*.02,H*.2],[53,base+H*.075,H*.15],[97,base+H*.13,H*.085]],r=Math.min(W,H)*(W>H?.1:.115);
 sceneBox.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><defs>'+rows.map((q,i)=>'<linearGradient id="sceneFill'+i+'" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="'+(q[1]-q[2])+'" y2="'+(q[1]+H*.07)+'"><stop offset="0" style="stop-color:var(--ridge'+i+')"/><stop offset="1" style="stop-color:var(--bg)"/></linearGradient>').join('')+'</defs><g class="sceneSun"><circle r="'+r+'"/></g>'+rows.map((q,i)=>'<g class="sceneRidge"><path style="--drift:'+(46-i*9)+'s;--far:'+(i+1)*7+'px" d="'+sceneRidge(q[0],W,q[1],q[2],H)+'" fill="url(#sceneFill'+i+')"/></g>').join('')+'<g class="sceneBirds"><path d="M0 0q7-7 13 0q6-7 13 0M32 12q5-5 10 0q5-5 10 0M46-9q4-4 8 0q4-4 8 0"/></g></svg>';
 return true;
}
function scenePose(p){
 const W=innerWidth,H=innerHeight,[sx,at]=W>=900?p.wide:p.sun,sy=p===SCENE_PLACES.home?Math.max(at,148/H):at,far=[.45,.65,.85,1.05];
 return [['.sceneSun','translate('+(sx*W).toFixed(1)+'px,'+(sy*H).toFixed(1)+'px)'],...far.map((k,i)=>['.sceneRidge:nth-of-type('+(i+2)+')','translate('+(p.x*k*W*.3).toFixed(1)+'px,'+(p.y*H*(.86+k*.13)).toFixed(1)+'px)']),['.sceneBirds','translate('+((sx>.5?sx-.3:sx+.16)*W).toFixed(1)+'px,'+((sy-.02)*H).toFixed(1)+'px)']];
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
