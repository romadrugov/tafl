// Terminal presentation only: the existing history and clocks are authoritative.
const resultWords={en:{moves:'Moves',captures:'Captures',taken:'Captured',time:'Time used',local:'Local game',victory:'Victory',defeat:'Defeat',draw:'Draw',wins:' wins',inspect:'View board',reopen:'Result'},ru:{moves:'Ходы',captures:'Захваты',taken:'Взято',time:'Время',local:'Игра вдвоём',victory:'Победа!',defeat:'Поражение',draw:'Ничья',wins:' — победа',inspect:'Посмотреть доску',reopen:'Результат'},es:{moves:'Jugadas',captures:'Capturas',taken:'Capturas',time:'Tiempo',local:'Partida local',victory:'¡Victoria!',defeat:'Derrota',draw:'Empate',wins:' gana',inspect:'Ver tablero',reopen:'Resultado'}};
const rt=k=>(resultWords[lang]||resultWords.en)[k];
let resultSeen=null,resultHistoryReturn=false;
function resultMetrics(log){
 const sides=[null,{moves:0,captures:0},{moves:0,captures:0}];
 for(const l of log){if(l.s!==1&&l.s!==2)continue;sides[l.s].moves++;sides[l.s].captures+=Number.isFinite(l.cap)?l.cap:0}
 return {sides,moves:sides[1].moves+sides[2].moves,captures:sides[1].captures+sides[2].captures};
}
function resultName(side){return opponent==='local'?sideName(side):side===human?t('you'):aiName()}
function closeResult(){ const wasOpen=!$('resultModal').hidden;$('resultModal').hidden=true;resultHistoryReturn=false;if(wasOpen&&hist.at(-1)?.win&&!$('game').hidden)$('menuBtn').focus({preventScroll:true}) }
function resetResult(){closeResult();resultSeen=null}
function renderResultSheet(g){$('onlineResultInvite').hidden=true;$('onlineResultInvite').replaceChildren();$('newGameAction').disabled=false;$('menuGameAction').textContent=t('mainMenu');$('menuGameAction').disabled=false;$('newGameAction').textContent=offlineWord(matchRating&&opponent==='ai'?'nextGame':'rematch');
 const node=$('resultModal'),draw=g.win===3,local=opponent==='local',won=g.win===human;
 node.dataset.outcome=draw?'draw':local||won?'win':'loss';
 $('resultTitle').textContent=draw?rt('draw'):local?resultName(g.win)+rt('wins'):rt(won?'victory':'defeat');
 $('resultCause').textContent=reason(g.why);
 renderResultRating();
 $('resultMeta').textContent=variants[mode].title+' · '+e.n+'×'+e.n+' · '+(local?rt('local'):t(human===1?'attack':'defend')+' · '+difficulty(level));
 $('resultClose').setAttribute('aria-label',rt('inspect'));$('resultClose').title=rt('inspect');
 $('resultUndo').setAttribute('aria-label',t('undo'));$('resultUndo').title=t('undo');$('resultUndo').hidden=!!matchRating;$('resultUndo').disabled=!historyAllowed()||undoIndex()<0;
 const m=resultMetrics(g.log);$('resultTotalMoves').textContent=m.moves;$('resultTotalCaptures').textContent=m.captures;
 $('resultMovesLabel').textContent=rt('moves');$('resultCapturesLabel').textContent=rt('captures');$('resultSideMovesLabel').textContent=rt('moves');$('resultSideCapturesLabel').textContent=rt('taken');$('resultSideTimeLabel').textContent=rt('time');$('resultSideTimeLabel').hidden=!clockLimit;
 node.classList.toggle('resultTimed',!!clockLimit);
 for(const [side,color] of [[1,'Black'],[2,'White']]){
  $('result'+color+'Name').textContent=resultName(side);
  $('result'+color+'Moves').textContent=m.sides[side].moves;
  $('result'+color+'Captures').textContent=m.sides[side].captures;
  const time=$('result'+color+'Time');time.hidden=!clockLimit;if(clockLimit)time.textContent=clockFormat(Math.max(0,clockLimit*60000-clockLeft(side)));
  $('result'+color+'Row').classList.toggle('resultWinner',g.win===side);
 }
}
function openResult(){
 const g=hist.at(-1);if(!g?.win||busy||$('game').hidden)return;
 resultSeen=g;renderResultSheet(g);$('resultModal').hidden=false;
}
function syncResultToolbar(ended){const button=$('menuBtn'),label=$('resultReopenLabel');label.textContent=rt('reopen');label.hidden=!ended;button.classList.toggle('resultReopen',ended);button.setAttribute('aria-label',ended?rt('reopen'):t('pauseGame'));button.title=ended?rt('reopen'):t('pauseGame');button.setAttribute('aria-haspopup','dialog');button.disabled=ended&&busy;}
function syncResult(g){
 syncResultToolbar(!!g.win);
 if(!g.win||$('game').hidden){resetResult();return}
 if(busy)return;
 if(resultSeen!==g){openResult();return}
 if(!$('resultModal').hidden)renderResultSheet(g);
}
function initResult(){
 $('resultClose').onclick=closeResult;
 $('resultModal').onclick=ev=>{if(ev.target===$('resultModal'))closeResult()};
 $('resultUndo').onclick=adsRequestUndo;
 $('matchResult').onclick=openResult;initDock();
}

// The finished board steps back and the result stands under it (beside it on a phone held sideways).
// The board only gets a transform, so its real size and every rule of its screen stay as they were.
const dockResults=[['resultModal',()=>onlineVisible?.()&&onlineView==='game'?document.querySelector('#onlineContent .boardWrap'):$('boardWrap')],['puzzleResultModal',()=>document.querySelector('#puzzlePlayView .puzzleBoardSlot')]];
let docked=null,dockLast='';
function dockPose(){const css=getComputedStyle(docked.board()||document.body);return css.transform==='none'?'none':css.transform}
function dockGlide(el,from,duration=640){return el.animate([{transform:from},{transform:getComputedStyle(el).transform}],{duration,easing:MOTION_EASE})}
function dockPlace(){
 if(!docked)return;const root=document.documentElement,sheet=docked.modal.querySelector('.resultSheet'),wrap=docked.board();if(!wrap)return;
 const key=[innerWidth,innerHeight,sheet.offsetHeight,sheet.scrollHeight].join();if(key===dockLast)return;
 const running=docked.motion?.playState==='running',rest=running?640-(docked.motion.currentTime||0):0,pose=running&&getComputedStyle(wrap).transform;
 docked.motion?.cancel();for(const k of ['x','y','s'])root.style.removeProperty('--dock-'+k);
 const box=docked.modal.getBoundingClientRect(),flat=wrap.getBoundingClientRect(),cs=getComputedStyle(root),top=(parseFloat(cs.getPropertyValue('--tafl-top'))||0)+12;
 const side=innerWidth>innerHeight&&innerHeight<=560,wide=!side&&root.dataset.webDesktop==='true';
 // On a computer the result keeps to the column of the board and leaves the move log in view.
 let left=10,width=box.width-20;
 if(side){width=Math.min(430,box.width*.54);left=box.width-width-14}
 else{const most=wide?Math.max(flat.width,520):560;if(width>most){width=most;left=Math.max(10,Math.min(box.width-width-10,flat.left-box.left+(flat.width-width)/2))}}
 sheet.style.setProperty('--dock-left',left+'px');sheet.style.setProperty('--dock-width',width+'px');
 const s={left:box.left+left,right:box.left+left+width,top:box.top+sheet.offsetTop},area=side?{l:10,r:s.left-14,t:top,b:innerHeight-12}:{l:s.left,r:s.right,t:top+(wide?10:0),b:s.top-(wide?26:16)};
 const k=Math.min(side?1.4:.9,(area.r-area.l)/flat.width,(area.b-area.t)/flat.height);
 root.style.setProperty('--dock-x',(area.l+area.r)/2-flat.left-flat.width/2+'px');root.style.setProperty('--dock-y',(area.t+area.b)/2-flat.top-flat.height/2+'px');root.style.setProperty('--dock-s',Math.max(.2,k));
 dockLast=[innerWidth,innerHeight,sheet.offsetHeight,sheet.scrollHeight].join();
 // Late text can change the height of the result: the board bends its way instead of jumping.
 if(running)docked.motion=dockGlide(wrap,pose,Math.max(200,rest));
}
function dockSync(){
 const open=dockResults.find(([id])=>!$(id).hidden);
 if((open?.[0]||null)===(docked?.modal.id||null))return;
 const root=document.documentElement,moving=typeof motionOn==='function'&&motionOn();
 if(docked){
  const was=docked,wrap=was.board(),from=wrap&&dockPose();was.motion?.cancel();was.size.disconnect();docked=null;dockLast='';delete root.dataset.dock;
  // Back to the same board: it grows into its place. Any other screen starts from its own layout.
  if(moving&&wrap&&from!=='none'&&motionShown(wrap)&&motionKey(wrap.querySelector('.board'))===was.key)dockGlide(wrap,from);
 }
 if(!open)return;
 const board=open[1],wrap=board();if(!wrap)return;
 docked={modal:$(open[0]),board,key:motionKey(wrap.querySelector('.board')),size:new ResizeObserver(dockPlace)};
 root.dataset.dock=root.dataset.webDesktop==='true'?'beside':'over';dockPlace();
 const sheet=docked.modal.querySelector('.resultSheet');docked.size.observe(sheet);
 if(!moving)return;
 docked.motion=dockGlide(wrap,'none');
 sheet.animate([{transform:'translateY(64px)',opacity:0},{transform:'none',opacity:1}],{duration:520,delay:90,easing:MOTION_EASE,fill:'backwards'});
 [...sheet.children].forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,delay:180+i*55,easing:MOTION_EASE,fill:'backwards'}));
}
function initDock(){const watch=new MutationObserver(dockSync);for(const [id] of dockResults)watch.observe($(id),{attributes:true,attributeFilter:['hidden']});addEventListener('resize',dockPlace)}
