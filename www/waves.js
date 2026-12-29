// The board answers a stone like water: its cells and stones sway around the landing.
// Lobby boards stay still. The drawing sits inside the first square, so the board keeps exactly its own children.
const waveBoards=new Map();
let waveRunning=false;
function boardWave(board,cell,kind='move',taken=[]){
 if(!motionOn()||!board||!cell||board.matches('.preview'))return Promise.resolve();
 const now=performance.now(),state=waveBoards.get(board)||{waves:[],rings:[]},cells=board.querySelectorAll('.sq,.miniCell'),n=Math.sqrt(cells.length);
 const c=cells[1].offsetLeft-cells[0].offsetLeft,mid=el=>[el.offsetLeft-cells[0].offsetLeft,el.offsetTop-cells[0].offsetTop],[x,y]=mid(cell);if(!(c>0))return Promise.resolve();
 const add=(a,o={})=>state.waves.push({x:o.x??x,y:o.y??y,a:c*a,t0:now+(o.delay||0),v:c*(o.v||11),w:c*(o.w||.62),k:o.k||2.3,life:o.life||1500});
 const ring=(px,py,r0,r1,ms,w,delay=0)=>state.rings.push({x:px,y:py,r0:c*r0,r1:c*r1,t0:now+delay,ms,w});
 if(kind==='end'){for(let i=0;i<3;i++)add(.34-i*.08,{delay:i*230,v:9,w:1.1,k:1.2,life:2600});ring(x,y,.5,n*1.2,1700,3);ring(x,y,.5,n,1700,2,240)}
 else if(kind==='open')add(.1,{v:9,w:.8});
 else add(kind==='king'?.16:.11);
 taken.forEach((el,i)=>{const [px,py]=mid(el);ring(px,py,.3,.95,650,2,i*70);add(.09,{x:px,y:py,delay:60+i*70})});
 state.waves=state.waves.slice(-7);state.id=board.id;waveBoards.set(board,state);
 if(!waveRunning){waveRunning=true;requestAnimationFrame(waveFrame)}
 return new Promise(r=>setTimeout(r,kind==='end'?1100:kind==='move'?320:0));
}
function waveShift(waves,x,y,now){
 let ox=0,oy=0;
 for(const r of waves){const age=(now-r.t0)/1000;if(age<0)continue;const dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy)||1,f=d-age*r.v;if(Math.abs(f)>r.w*2.6)continue;const a=r.a*Math.exp(-(f*f)/(r.w*r.w))*Math.exp(-age*r.k);ox+=dx/d*a;oy+=dy/d*a}
 return [ox,oy];
}
function waveClear(board){delete board.dataset.waving;board.querySelector('.waveCanvas')?.remove();for(const el of board.querySelectorAll('.piece,.squareIcon'))el.style.translate=''}
function waveFrame(now){
 for(const [board,state] of [...waveBoards]){
  state.waves=state.waves.filter(r=>now-r.t0<r.life);state.rings=state.rings.filter(r=>now-r.t0<r.ms);
  if(!board.isConnected){waveBoards.delete(board);const next=state.id&&$(state.id);if(next&&next!==board)waveBoards.set(next,state);continue}
  if(!state.waves.length&&!state.rings.length||!motionOn()||!board.offsetWidth){waveClear(board);waveBoards.delete(board);continue}
  waveDraw(board,state,now);
 }
 if(waveBoards.size)requestAnimationFrame(waveFrame);else waveRunning=false;
}
function waveDraw(board,{waves,rings},now){
 const cells=board.querySelectorAll('.sq,.miniCell'),n=Math.round(Math.sqrt(cells.length)),first=cells[0],last=cells[cells.length-1];if(n<2)return;
 const c=(last.offsetLeft-first.offsetLeft)/(n-1),W=board.clientWidth,H=board.clientHeight,left=first.offsetLeft+first.offsetWidth/2,top=first.offsetTop+first.offsetHeight/2,D=Math.min(devicePixelRatio||1,2),css=getComputedStyle(board);
 let canvas=board.querySelector('.waveCanvas');
 if(!canvas){canvas=document.createElement('canvas');canvas.className='waveCanvas';canvas.setAttribute('aria-hidden','true')}
 if(canvas.parentElement!==first)first.append(canvas);
 if(canvas.width!==Math.round(W*D)||canvas.height!==Math.round(H*D)){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
 Object.assign(canvas.style,{left:-first.offsetLeft-first.clientLeft+'px',top:-first.offsetTop-first.clientTop+'px',width:W+'px',height:H+'px'});
 board.dataset.waving='';
 const cx=canvas.getContext('2d');cx.setTransform(D,0,0,D,0,0);cx.globalAlpha=1;cx.clearRect(0,0,W,H);cx.translate(left,top);
 const half=first.clientWidth/2,round=first.offsetWidth*.17,paint=Object.fromEntries(['cell','cell-goal','cell-last','cell-sel'].map(k=>[k,css.getPropertyValue('--'+k)]));
 cells.forEach((cell,i)=>{
  const x=i%n*c,y=Math.floor(i/n)*c,k=cell.classList,p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const px=x+a*half,py=y+b*half,[ox,oy]=waveShift(waves,px,py,now);return [px+ox,py+oy]});
  cx.fillStyle=paint[k.contains('sel')?'cell-sel':k.contains('last')?'cell-last':k.contains('goal')||k.contains('restricted')?'cell-goal':'cell'];
  cx.beginPath();cx.moveTo((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);for(const q of [1,2,3,0])cx.arcTo(...p[q],...p[(q+1)%4],round);cx.closePath();cx.fill()});
 cx.strokeStyle=css.getPropertyValue('--special-ink');
 for(const r of rings){const q=(now-r.t0)/r.ms;if(q<0)continue;const e=1-(1-q)**3;cx.globalAlpha=.9*(1-e);cx.lineWidth=r.w;cx.beginPath();cx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*e,0,Math.PI*2);cx.stroke()}
 cells.forEach((cell,i)=>{
  const [ox,oy]=waveShift(waves,i%n*c,Math.floor(i/n)*c,now),still=Math.abs(ox)+Math.abs(oy)<.05;
  for(const el of cell.children)if(el.matches('.piece:not(.capturedGhost),.squareIcon')){const k=el.matches('.piece')?.8:1,v=still?'':ox*k+'px '+oy*k+'px';if(el.style.translate!==v)el.style.translate=v}});
}

// Sounds of wood on wood. A move sounds when its stone lands.
let soundWaiting=null,soundLanding=0;
function soundNote(f,d,v,type='sine',at=0){const t=audio.currentTime+at,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f*1.5,t);o.frequency.exponentialRampToValueAtTime(f,t+.02);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d+.02)}
function soundTick(v,at=0){const t=audio.currentTime+at,n=audio.sampleRate*.03|0,b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**6;const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1500;f.Q.value=.8;g.gain.value=v;s.connect(f).connect(g).connect(audio.destination);s.start(t)}
function soundPlay(kind,piece=1){
 if(!sound||!audio||audio.state!=='running')return;
 try{
  if(kind==='tap'){soundTick(.1);soundNote(520,.04,.05);return}
  const side=piece===4?1:piece===5?2:piece;
  soundTick(.5);soundNote(side===1?190:side===3?150:240,.13,.32);soundNote(side===1?410:520,.05,.1,'triangle');
  if(kind==='capture'){soundTick(.3,.05);soundNote(320,.09,.15,'sine',.05);soundNote(250,.12,.15,'sine',.12)}
  const chord=kind==='end'?[262,330,392,523]:kind==='lost'?[262,220,175]:[];
  chord.forEach((f,i)=>{soundNote(f,.9,.16,'sine',.16+i*.13);soundNote(f*2.76,.12,.03,'sine',.16+i*.13)});
 }catch{}
}
function tone(kind='move'){
 const wait=soundLanding-performance.now();if(wait>0){soundLanding=0;setTimeout(()=>soundPlay(kind),wait);return}
 clearTimeout(soundWaiting?.timer);const mine=soundWaiting={kind};mine.timer=setTimeout(()=>{if(soundWaiting===mine)soundWaiting=null;soundPlay(kind)},40);
}
// The move animation tells when the stone touches the board.
function toneLanding(ms,piece){
 if(soundWaiting){const {kind,timer}=soundWaiting;clearTimeout(timer);soundWaiting=null;setTimeout(()=>soundPlay(kind,piece),ms)}
 else{const at=performance.now()+ms;soundLanding=at;setTimeout(()=>{if(soundLanding===at)soundLanding=0},60)}
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest?.('button,select,input[type=checkbox]');if(!el||el.disabled)return;
 if(el.matches('.sq')&&!el.querySelector('.piece'))return;soundPlay('tap');
},true);
