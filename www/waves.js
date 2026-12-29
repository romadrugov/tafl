// A stone is set down: it presses into its cell, leaves one soft breath around it and nudges its near neighbours.
// The board itself never moves or changes colour. Thin rings are kept for the end of a game.
// Lobby boards stay still. The drawing sits inside the first square, so the board keeps exactly its own children.
const waveBoards=new Map();
let waveRunning=false;
function boardWave(board,cell,kind='move',taken=[]){
 if(!motionOn()||!board||!cell||board.matches('.preview'))return Promise.resolve();
 const now=performance.now(),state=waveBoards.get(board)||{waves:[],rings:[]},cells=board.querySelectorAll('.sq,.miniCell'),n=Math.sqrt(cells.length);
 const c=cells[1].offsetLeft-cells[0].offsetLeft,mid=el=>[el.offsetLeft-cells[0].offsetLeft,el.offsetTop-cells[0].offsetTop],[x,y]=mid(cell);if(!(c>0))return Promise.resolve();
 // a: push of a stone beside the landing, in cells; reach: how far it fades, in cells.
 const push=(px,py,a,reach,v=7,delay=0)=>state.waves.push({x:px,y:py,a:c*a,reach:c*reach,t0:now+delay,v:c*v,w:c*1.1,life:kind==='end'?2600:900});
 const ring=(px,py,r1,ms,o)=>state.rings.push({x:px,y:py,r0:c*.42,r1:c*r1,t0:now,ms,o});
 const breath=(px,py,o,delay=0)=>state.rings.push({x:px,y:py,r0:c*.45,r1:c*.8,t0:now+delay,ms:420,o,soft:true});
 if(kind==='end'){push(x,y,.1,n);ring(x,y,n*1.1,1900,.6)}
 else if(kind!=='open'){state.press={at:[...cells].indexOf(cell),t0:now,deep:kind==='king'?.1:.075};if(!taken.length)push(x,y,.035,1.2);breath(x,y,.3)}
 taken.forEach((el,i)=>{const [px,py]=mid(el);push(px,py,.05,1.2,7,40+i*50);breath(px,py,.34,i*50)});
 state.waves=state.waves.slice(-5);state.id=board.id;waveBoards.set(board,state);
 if(!waveRunning){waveRunning=true;requestAnimationFrame(waveFrame)}
 return new Promise(r=>setTimeout(r,kind==='end'?1100:kind==='move'?320:0));
}
function waveShift(waves,x,y,now){
 let ox=0,oy=0;
 for(const r of waves){const age=(now-r.t0)/1000;if(age<0)continue;const dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy);if(d<1)continue;const f=d-age*r.v;if(Math.abs(f)>r.w*2.6)continue;const a=r.a*Math.exp(-(f*f)/(r.w*r.w))*Math.exp(-d/r.reach);ox+=dx/d*a;oy+=dy/d*a}
 return [ox,oy];
}
function waveClear(board){board.querySelector('.waveCanvas')?.remove();for(const el of board.querySelectorAll('.piece')){el.style.translate='';el.style.scale=''}}
function waveFrame(now){
 for(const [board,state] of [...waveBoards]){
  state.waves=state.waves.filter(r=>now-r.t0<r.life);state.rings=state.rings.filter(r=>now-r.t0<r.ms);
  if(!board.isConnected){waveBoards.delete(board);const next=state.id&&$(state.id);if(next&&next!==board)waveBoards.set(next,state);continue}
  if(!state.waves.length&&!state.rings.length||!motionOn()||!board.offsetWidth){waveClear(board);waveBoards.delete(board);continue}
  waveDraw(board,state,now);
 }
 if(waveBoards.size)requestAnimationFrame(waveFrame);else waveRunning=false;
}
function waveDraw(board,{waves,rings,press},now){
 const cells=board.querySelectorAll('.sq,.miniCell'),n=Math.round(Math.sqrt(cells.length)),first=cells[0],last=cells[cells.length-1];if(n<2)return;
 const c=(last.offsetLeft-first.offsetLeft)/(n-1),W=board.clientWidth,H=board.clientHeight,left=first.offsetLeft+first.offsetWidth/2,top=first.offsetTop+first.offsetHeight/2,D=Math.min(devicePixelRatio||1,2),css=getComputedStyle(board);
 let canvas=board.querySelector('.waveCanvas');
 if(!canvas){canvas=document.createElement('canvas');canvas.className='waveCanvas';canvas.setAttribute('aria-hidden','true')}
 if(canvas.parentElement!==first)first.append(canvas);
 if(canvas.width!==Math.round(W*D)||canvas.height!==Math.round(H*D)){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
 Object.assign(canvas.style,{left:-first.offsetLeft-first.clientLeft+'px',top:-first.offsetTop-first.clientTop+'px',width:W+'px',height:H+'px',borderRadius:css.borderRadius});
 const cx=canvas.getContext('2d');cx.setTransform(D,0,0,D,0,0);cx.globalAlpha=1;cx.clearRect(0,0,W,H);cx.translate(left,top);
 const ink=css.getPropertyValue('--wave').trim();cx.strokeStyle=ink;
 for(const r of rings){const q=(now-r.t0)/r.ms;if(q<0)continue;const e=1-(1-q)**3;
  if(r.soft){const R=r.r0+(r.r1-r.r0)*e,g=cx.createRadialGradient(r.x,r.y,R*.45,r.x,r.y,R);g.addColorStop(0,ink);g.addColorStop(1,ink+'00');cx.fillStyle=g;cx.globalAlpha=r.o*(1-q)**1.5;cx.beginPath();cx.arc(r.x,r.y,R,0,Math.PI*2);cx.fill();continue}
  cx.globalAlpha=r.o*(1-q)**1.5*Math.min(1,q*8);cx.lineWidth=c*(.05-.025*e);cx.beginPath();cx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*e,0,Math.PI*2);cx.stroke()}
 // Rings pass under the stones.
 cx.globalAlpha=1;cx.globalCompositeOperation='destination-out';
 cells.forEach((cell,i)=>{
  const el=cell.querySelector('.piece:not(.capturedGhost)');if(!el)return;
  const [ox,oy]=waveShift(waves,i%n*c,Math.floor(i/n)*c,now),v=Math.abs(ox)+Math.abs(oy)<.05?'':ox.toFixed(2)+'px '+oy.toFixed(2)+'px';if(el.style.translate!==v)el.style.translate=v;
  if(press?.at===i){const q=Math.max(0,now-press.t0)/240,k=q<1?(1-press.deep*Math.sin(Math.PI*q**.6)).toFixed(3):'';if(el.style.scale!==k)el.style.scale=k}
  cx.beginPath();cx.arc(i%n*c+ox,Math.floor(i/n)*c+oy,el.offsetWidth/2,0,Math.PI*2);cx.fill()});
 cx.globalCompositeOperation='source-over';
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
