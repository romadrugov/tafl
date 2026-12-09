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
 $('resultUndo').onclick=()=>{if(!historyAllowed()||undoIndex()<0)return;closeResult();undoMove()};
 $('matchResult').onclick=openResult;
}
