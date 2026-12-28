// Shared motion: boards fly and rearrange between screens, stones can be dragged.
// Everything is an overlay on top of the finished screen, so the interface never waits for it.
const MOTION_EASE='cubic-bezier(.22,.8,.2,1)';
const motionOn=()=>document.documentElement.dataset.motion!=='off'&&typeof Element.prototype.animate==='function'&&!document.hidden;
const MOTION_BOARDS='.board,.preview,.dailyPuzzleBoard';
let boardFlightDone=null,boardFlightStop=null,boardDrop=null;
// The computer waits for the board to land before it answers.
function boardFlight(){return boardFlightDone||Promise.resolve()}
function motionShown(el){
 const r=el.getBoundingClientRect();
 if(r.width<40||r.bottom<=0||r.right<=0||r.top>=innerHeight||r.left>=innerWidth)return null;
 if(typeof el.checkVisibility==='function'?!el.checkVisibility({visibilityProperty:true}):!el.offsetParent)return null;
 return r;
}
// A board that belongs to a session gets a key: moves inside it are not flights.
function motionKey(el){
 if(el.id==='board')return 'game:'+gameId+':'+e.n;
 if(el.id==='puzzleBoard')return puzzleSession;
 if(el.id==='tutorialBoard')return tutorialHelpSession?tutorialHelpSession.scenes[tutorialHelpSession.index]:tutorialSession&&tutorialLessons()[tutorialSession.index];
 if(el.id==='onlineBoard')return 'online:'+onlineRoom?.id;
 if(el.closest('.matchReviewSheet'))return 'review';
 return null;
}
function motionPick(target,ignoreCover=false){
 const near=target?.closest?.('.slide,#desktopHero,.desktopGameCard,.dailyPuzzleCard,.desktopRuleCard,.onlineFamily,.galleryGameActions,#setupStage,article')?.querySelector(MOTION_BOARDS);
 if(near&&motionShown(near))return near;
 const hero=document.querySelector('#desktopHero .preview');if(hero&&motionShown(hero))return hero;
 const wanted=document.querySelector('#galleryStage [data-variant="'+CSS.escape(mode)+'"] .preview'),desktop=document.querySelector('#desktopGallery [data-game="'+CSS.escape(mode)+'"] .preview');
 for(const el of [desktop,wanted])if(el){const r=motionShown(el);if(r&&r.left>=-r.width/2&&r.right<=innerWidth+r.width/2&&motionTop(el,r))return el}
 let best=null,size=0;
 for(const el of document.querySelectorAll(MOTION_BOARDS)){
  const r=motionShown(el);if(!r||r.width<=size||!ignoreCover&&!motionTop(el,r))continue;
  best=el;size=r.width;
 }
 return best||(ignoreCover?null:motionPick(null,true));
}
function motionTop(el,r){const hit=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));return !!hit&&el.contains(hit)}
// A stone outside its square keeps the look the square gave it.
function motionLook(node){
 const copy=node.cloneNode(true),css=getComputedStyle(node),icon=node.querySelector('svg'),to=copy.querySelector('svg');
 for(const k of ['background','color','border','borderRadius','boxShadow','display','placeItems'])copy.style[k]=css[k];
 if(icon){const c=getComputedStyle(icon);for(const k of ['width','height','fill','stroke','strokeWidth','position','inset','margin'])to.style[k]=c[k]}
 return copy;
}
// Places are measured on the plank itself, so a board lying in perspective works too.
function motionPieces(el){
 const cells=Array.from(el.querySelectorAll('.sq,.miniCell')),n=Math.round(Math.sqrt(cells.length)),W=el.offsetWidth||1,list=[];
 cells.forEach((cell,i)=>{const node=cell.querySelector('.piece:not(.capturedGhost)');if(!node||!node.offsetWidth)return;
  list.push({node,side:/\b(king|black|white)\b/.exec(node.className)?.[1]||'white',u:(el.clientLeft+(i%n+.5)*el.clientWidth/n)/W,v:(el.clientTop+(Math.floor(i/n)+.5)*el.clientHeight/n)/(el.offsetHeight||1),w:node.offsetWidth/W,copy:motionLook(node)})});
 return list;
}
function motionTilt(el){return parseFloat(getComputedStyle(el).getPropertyValue('--tilt'))||0}
function motionSnapshot(el){
 const seen=el&&motionShown(el);if(!seen)return null;
 const cells=el.querySelectorAll('.sq,.miniCell'),tilt=motionTilt(el),width=el.offsetWidth,height=el.offsetHeight;
 // The middle square stays in the centre of the plank whatever the perspective is.
 const mid=(tilt?cells[(cells.length-1)/2]:el).getBoundingClientRect();
 return {el,tilt,cx:mid.left+mid.width/2,cy:mid.top+mid.height/2,width,height,key:motionKey(el),cells:cells.length,pieces:motionPieces(el),plank:motionPlank(el,{width,height})};
}
// The plank without stones, detached from the styles of its screen.
function motionPlank(el,rect){
 const copy=el.cloneNode(true),css=getComputedStyle(el),n=Math.round(Math.sqrt(copy.querySelectorAll('.sq,.miniCell').length))||1;copy.removeAttribute('id');copy.removeAttribute('data-puzzle');copy.removeAttribute('data-game');
 for(const x of copy.querySelectorAll('.piece,.dot,svg.helpMoveArrow'))x.remove();
 for(const x of copy.querySelectorAll('.sq,.miniCell')){x.className=x.className.replace(/\b(last|sel|cap|tutorialTarget|puzzleHint\w+|movingCell|threatCell|dangerCell|hintFrom|hintTo)\b/g,'');x.removeAttribute('data-cell');x.removeAttribute('aria-label')}
 Object.assign(copy.style,{position:'absolute',left:'0',top:'0',margin:'0',maxWidth:'none',minWidth:'0',maxHeight:'none',boxSizing:'border-box',display:'grid',transform:'none',width:rect.width+'px',height:rect.height+'px',border:css.border,borderRadius:css.borderRadius,padding:css.padding,gap:css.gap,background:css.background,boxShadow:css.boxShadow,gridTemplateColumns:'repeat('+n+',minmax(0,1fr))',gridTemplateRows:'repeat('+n+',minmax(0,1fr))'});
 return copy;
}
// Closest pairs first, so every stone takes the shortest way.
function motionMatch(from,to){
 const ways=[],taken=new Map(),used=new Set();
 for(const p of to)for(const q of from)if(q.side===p.side)ways.push([(q.u-p.u)**2+(q.v-p.v)**2,q,p]);
 for(const [,q,p] of ways.sort((a,b)=>a[0]-b[0]))if(!used.has(q)&&!taken.has(p)){used.add(q);taken.set(p,q)}
 return {pairs:to.map(p=>[taken.get(p)||null,p]),left:from.filter(q=>!used.has(q))};
}
function flyBoard(from,target,ms=620){
 boardFlightStop?.();
 const to=motionSnapshot(target);if(!from||!to||!motionOn())return;
 const same=from.cells===to.cells,{pairs,left}=motionMatch(from.pieces,to.pieces),scale=from.width/to.width,dx=from.cx-to.cx,dy=from.cy-to.cy;
 if(same&&from.tilt===to.tilt&&Math.hypot(dx,dy)<3&&Math.abs(scale-1)<.01&&!left.length&&pairs.every(([q,p])=>q&&Math.hypot(q.u-p.u,q.v-p.v)<.01))return;
 const W=to.width,H=to.height,layer=document.createElement('div'),batch=[];layer.className='boardFlight';layer.setAttribute('aria-hidden','true');layer.inert=true;
 Object.assign(layer.style,{left:to.cx-W/2+'px',top:to.cy-H/2+'px',width:W+'px',height:H+'px'});
 const run=(node,frames,options)=>{const m=node.animate(frames,{duration:ms,easing:MOTION_EASE,fill:'both',...options});batch.push(m);return m};
 // The whole plank travels, turns and stands up or lies down as one body.
 const pose=(x,y,k,tilt)=>'translate('+x+'px,'+y+'px) scale('+k+') perspective('+W*3+'px) rotateX('+tilt+'deg)';
 run(layer,[{transform:pose(dx,dy,scale,from.tilt)},{transform:pose(0,0,1,to.tilt)}]);
 layer.append(to.plank);
 if(!same){const old=from.plank;old.style.transformOrigin='0 0';old.style.transform='scale('+W/from.width+')';layer.prepend(old);run(to.plank,[{opacity:0},{opacity:1}],{duration:ms*.8})}
 const put=p=>{const n=p.copy,w=p.at.w*W;Object.assign(n.style,{position:'absolute',margin:'0',transform:'none',animation:'none',right:'auto',bottom:'auto',left:p.at.u*W-w/2+'px',top:p.at.v*H-w/2+'px',width:w+'px',height:w+'px'});layer.append(n);return n};
 for(const q of left)run(put({copy:q.copy,at:q}),[{transform:'scale(1)',opacity:1},{transform:'scale(0)',opacity:0}],{duration:ms*.6});
 for(const [q,p] of pairs){
  const n=put({copy:p.copy,at:p}),ring=Math.max(Math.abs(p.u-.5),Math.abs(p.v-.5));
  if(!q)run(n,[{transform:'scale(0)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:300,delay:ms*.45+ring*220,easing:'ease-out'});
  else if(!same||Math.hypot(q.u-p.u,q.v-p.v)>.005)run(n,[{transform:'translate('+(q.u-p.u)*W+'px,'+(q.v-p.v)*H+'px) scale('+q.w/p.w+')'},{transform:'none'}],{delay:ring*70});
 }
 // A modal dialog lives in the top layer, so its board flies inside it.
 (target.closest('dialog[open]')||document.body).append(layer);
 const hide=target.animate([{opacity:0},{opacity:0}],{duration:4000});
 let release;boardFlightDone=new Promise(r=>{release=r});
 const stop=()=>{if(boardFlightStop!==stop)return;boardFlightStop=null;boardFlightDone=null;layer.remove();hide.cancel();batch.forEach(m=>m.cancel());release()};
 boardFlightStop=stop;Promise.allSettled(batch.map(m=>m.finished)).then(stop);
}
for(const type of ['resize','wheel','touchmove'])addEventListener(type,()=>boardFlightStop?.(),{passive:true,capture:true});

// Screens: the parts of a new screen settle in one after another.
const MOTION_SCREENS=[
 ['.matchReviewSheet[open]','.matchReviewSheet>:not(.reviewBoard)'],
 ['#settingsModal','#settingsMain .settingsGroupCard,#settingsMain .guestSignInCard,.desktopSettingsRows'],
 ['#constructorPage','#constructorFields,.constructorBoardSection,#constructorRules'],
 ['#tutorialPage','.tutorialIntro,#desktopLessonList'],
 ['#puzzlePlayView','#puzzlePlayView .puzzleIntro,.puzzleFooter,#dailyPlayControls',true],
 ['#puzzleHubView','.dailyPuzzleCard,.puzzleTrainingCard'],
 ['#statsPage','.profileIdentity,.profileTabs,.profileActivity,.profileAchievements,.desktopProfileCard'],
 ['#onlinePage','#onlineContent>*:not(.boardWrap)'],
 ['#game','#game .playerCard,#game .seatInner,.gameTop,#desktopGameLog'],
 ['#setupStage','.setupHead,#setupCard,#setupActions'],
 ['#desktopLearnHome','.desktopCourse,.desktopRuleCard'],
 ['#galleryStage','.galleryToolbar,#variants .slide,#desktopHero .heroText,#desktopGallery .desktopGameCard,#desktopSavedSection']
];
function motionScreen(){for(const row of MOTION_SCREENS){const el=document.querySelector(row[0]);if(el&&el.getClientRects().length)return row}return null}
function settleScreen(row,board){
 let i=0;
 for(const el of document.querySelectorAll(row[1])){
  if(i>9)break;const r=motionShown(el);if(!r)continue;
  // A card that holds the landing board only fades, so the board has a fixed goal.
  el.animate([{opacity:0,transform:row[2]||board&&el.contains(board)?'none':'translateY(14px)'},{opacity:1,transform:'none'}],{duration:380,delay:i++*35,easing:MOTION_EASE,fill:'backwards'});
 }
}
let motionBefore=null;
function motionCapture(target){motionBefore=motionOn()?{board:motionSnapshot(motionPick(target)),screen:motionScreen()?.[0],frames:0}:null}
function motionSettle(){
 const before=motionBefore;if(!before)return;
 const row=motionScreen(),changed=row?.[0]!==before.screen,target=motionPick();
 const moved=target&&before.board&&(target!==before.board.el||motionKey(target)!==before.board.key||target.querySelectorAll('.sq,.miniCell').length!==before.board.cells);
 if(!changed&&!moved){if(before.frames++<4)requestAnimationFrame(motionSettle);return}
 motionBefore=null;
 // Measure and start the flight before the screen begins to move.
 if(moved&&motionTopmost(target))flyBoard(before.board,target);
 if(changed&&row)settleScreen(row,target);
}
function motionTopmost(el){const r=motionShown(el);return !!r&&motionTop(el,r)}
addEventListener('click',ev=>{
 if(!ev.isTrusted||ev.target.closest?.('.board .sq'))return;
 boardFlightStop?.();motionCapture(ev.target);requestAnimationFrame(motionSettle);
},true);

// Waves over the board: a quiet ring when a stone lands, a wide one at the end.
function boardWave(board,cell,reach=1.6,strength=.16,step=55){
 if(!motionOn()||!board||!cell)return Promise.resolve();
 const cells=Array.from(board.querySelectorAll('.sq')),n=Math.sqrt(cells.length),at=cells.indexOf(cell),batch=[];
 cells.forEach((el,i)=>{const d=Math.hypot(i%n-at%n,Math.floor(i/n)-Math.floor(at/n));if(!d||d>reach)return;
  batch.push(el.animate([{filter:'brightness(1)'},{filter:'brightness('+(1+strength*(1-d/(reach+1)))+')'},{filter:'brightness(1)'}],{duration:320,delay:d*step,easing:'ease-out'}))});
 return Promise.allSettled(batch.map(m=>m.finished));
}

// Drag a stone. It drives the ordinary taps, so every rule stays in one place.
let boardDrag=null;
function boardDragCells(board){return board.querySelectorAll('.sq')}
addEventListener('pointerdown',ev=>{
 const cell=ev.target.closest?.('.board .sq'),board=cell?.parentElement;
 if(!cell||ev.button||!ev.isPrimary||cell.tagName!=='BUTTON'||board.id==='constructorBoard'||!cell.querySelector('.piece'))return;
 boardDrag={id:ev.pointerId,board,index:Array.from(boardDragCells(board)).indexOf(cell),x:ev.clientX,y:ev.clientY,ghost:null,over:null};
},true);
function boardDragStart(d){
 const cell=()=>boardDragCells(d.board)[d.index];
 if(!cell()?.classList.contains('sel'))cell()?.click();
 if(!cell()?.classList.contains('sel')||!d.board.querySelector('.dot')){boardDrag=null;return false}
 const piece=cell().querySelector('.piece'),r=piece.getBoundingClientRect(),ghost=motionLook(piece);
 ghost.classList.add('dragGhost');Object.assign(ghost.style,{animation:'none',transform:'none',right:'auto',bottom:'auto',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 d.home=r;d.ghost=ghost;d.board.classList.add('dragging');(d.board.closest('dialog[open]')||document.body).append(ghost);return true;
}
addEventListener('pointermove',ev=>{
 const d=boardDrag;if(!d||ev.pointerId!==d.id)return;
 if(!d.ghost&&(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)<7||!boardDragStart(d)))return;
 d.ghost.style.transform='translate('+(ev.clientX-d.x)+'px,'+(ev.clientY-d.y)+'px) scale(1.12)';
 const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest?.('.sq');
 const next=over&&d.board.contains(over)&&over.querySelector('.dot')?over:null;
 if(next!==d.over){d.over?.classList.remove('dropCell');next?.classList.add('dropCell');d.over=next}
},true);
function boardDragEnd(ev){
 const d=boardDrag;if(!d||ev.pointerId!==d.id)return;boardDrag=null;if(!d.ghost)return;
 const swallow=e2=>{if(!e2.isTrusted)return;e2.stopPropagation();e2.preventDefault()};addEventListener('click',swallow,true);setTimeout(()=>removeEventListener('click',swallow,true),60);
 d.board.classList.remove('dragging');
 if(ev.type==='pointerup'&&d.over?.isConnected){const r=d.ghost.getBoundingClientRect();boardDrop={board:d.board,x:r.left+r.width/2,y:r.top+r.height/2};d.ghost.remove();d.over.click();boardDrop=null;return}
 d.over?.classList.remove('dropCell');
 const done=()=>{d.ghost.remove()},back=motionOn()?d.ghost.animate([{transform:d.ghost.style.transform},{transform:'none'}],{duration:220,easing:MOTION_EASE}):null;
 const cell=boardDragCells(d.board)[d.index];if(cell?.classList.contains('sel'))cell.click();
 if(back){const piece=boardDragCells(d.board)[d.index]?.querySelector('.piece'),hide=piece?.animate([{opacity:0},{opacity:0}],{duration:220});back.finished.catch(()=>{}).then(()=>{done();hide?.cancel()})}else done();
}
addEventListener('pointerup',boardDragEnd,true);addEventListener('pointercancel',boardDragEnd,true);

// First appearance: stones are set on the board of the open screen.
addEventListener('load',()=>requestAnimationFrame(()=>{
 if(!motionOn()||document.documentElement.dataset.startup)return;const el=motionPick();if(!el||!motionTopmost(el))return;
 for(const p of motionPieces(el)){const d=Math.max(Math.abs(p.u-.5),Math.abs(p.v-.5));p.node.animate([{opacity:0,transform:'translateY(-40%) scale(1.25)'},{opacity:1,transform:'none'}],{duration:380,delay:80+d*620,easing:MOTION_EASE,fill:'backwards'})}
}));
