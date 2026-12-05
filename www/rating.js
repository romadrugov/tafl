// Rating is replayed from the completed result ledger, not a mutable counter.
// Preserve opponent strength and algorithm version at match start.
// Working relative Elo anchors after the 648-game follow-up tournament (AI-TOURNAMENT-0.16.7.md).
// Not human-calibrated. Existing results and saves retain their original opponent Elo.
const BOT_RATINGS=Object.freeze([600,1200,1325,1450]),RATING_VERSION=1;
// Rated profile ID is independent of the four casual difficulty categories.
const RATED_STRENGTHS=Object.freeze([400,500,600,700,800,900,1000,1100,1200,1250,1325,1400,1450]);
function strengthLevel(strength){return strength<=800?0:strength<=1250?1:strength<=1400?2:3}
let ratedChoice=true,matchRating=null;
function aiName(value=matchRating?.bot??BOT_RATINGS[level]){return 'AI '+(Number.isFinite(value)?value:'—')}
const ratingWords={
 en:{matched:'Matched opponent',rated:'Rated game',ratedGames:'Rated games',peak:'Highest rating',rating:'Game rating',undo:'Undo makes this game unrated.'},
 ru:{matched:'Подобранный соперник',rated:'Рейтинговая партия',ratedGames:'Рейтинговых партий',peak:'Максимальный рейтинг',rating:'Игровой рейтинг',undo:'После отмены хода партия не влияет на рейтинг.'},
 es:{matched:'Rival asignado',rated:'Partida clasificatoria',ratedGames:'Partidas clasificatorias',peak:'Puntuación máxima',rating:'Puntuación de juego',undo:'Deshacer una jugada anula la clasificación de esta partida.'}
};
const rat=k=>(ratingWords[lang]||ratingWords.en)[k];
function ratingEligible(mode,opponent){return opponent==='ai'&&builtinModes.includes(mode)}
const RATING_STANDARD_SIZE=Object.freeze({brandubh:7,tablut:9,hnefatafl:11,copenhagen:11,historical:11,ardri:7,tawlbwrdd:11,magpie:7,berserk:11});
function ratingBoardAllowed(mode,size){return Number.isInteger(size)&&(mode==='berserk'?[9,11,13].includes(size):['brandubh','tablut','copenhagen'].includes(mode)?[7,9,11,13].includes(size):size===RATING_STANDARD_SIZE[mode])}
function makeMatchRating(id,mode,opponent,human,level,rated,strength,boardSize){
 if(rated!==true||!ratingEligible(mode,opponent)||(boardSize!==undefined&&!ratingBoardAllowed(mode,boardSize))||![1,2].includes(human)||!Number.isInteger(level)||BOT_RATINGS[level]===undefined)return null;
 if(strength!==undefined&&(!RATED_STRENGTHS.includes(strength)||strengthLevel(strength)!==level))return null;
 return {v:RATING_VERSION,id,mode,human,level,bot:strength??BOT_RATINGS[level],...(strength===undefined?{}:{strength}),...(boardSize===undefined?{}:{boardSize})};
}
function validRatingMeta(meta,row){
 return !!meta&&meta.v===1&&meta.id===row.id&&meta.mode===row.mode&&meta.human===row.human&&meta.level===row.level&&ratingEligible(row.mode,row.opponent)&&ratingBoardAllowed(row.mode,row.boardSize??RATING_STANDARD_SIZE[row.mode])&&(meta.boardSize??RATING_STANDARD_SIZE[row.mode])===(row.boardSize??RATING_STANDARD_SIZE[row.mode])&&[1,2].includes(row.human)&&Number.isInteger(row.level)&&row.level>=0&&row.level<=3&&Number.isFinite(meta.bot)&&meta.bot>=100&&meta.bot<=4000&&(meta.strength===undefined||RATED_STRENGTHS.includes(meta.strength)&&meta.strength===meta.bot&&strengthLevel(meta.strength)===row.level);
}
function ratingSummary(rows,variant=null,base=typeof localProfile!=='undefined'&&localProfile?localProfile.ratingBase:PROFILE_BASE_RATING){
 let value=base,peak=value,count=0;const entries=[],seen=new Set();
 for(const row of rows){
  if(!row||(variant&&row.mode!==variant)||seen.has(row.id)||![1,2,3].includes(row.win)||!validRatingMeta(row.rating,row))continue;seen.add(row.id);
  const before=value,score=row.win===3?.5:row.win===row.human?1:0,expected=1/(1+Math.pow(10,(row.rating.bot-before)/400)),k=count<20?64:32;
  const change=Math.round(k*(score-expected));value=Math.max(100,before+change);count++;peak=Math.max(peak,value);
  entries.push({id:row.id,mode:row.mode,boardSize:row.boardSize??RATING_STANDARD_SIZE[row.mode],before,after:value,delta:value-before,bot:row.rating.bot,strength:row.rating.strength,at:row.at,human:row.human,level:row.level,win:row.win});
 }
 return {value,peak,count,entries};
}
function ratingByVariant(rows){return Object.fromEntries(builtinModes.map(k=>[k,ratingSummary(rows,k)]))}
function ratingForResult(id,rows=readResults()){return ratingSummary(rows).entries.find(x=>x.id===id)||null}
const ratingDelta=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
// Choose the closest available AI strength; prefer the stronger bot at a tie.
function matchmakingLevel(value,ratings=BOT_RATINGS){return ratings.reduce((best,r,i)=>Math.abs(r-value)<=Math.abs(ratings[best]-value)?i:best,0)}
function matchmakingRating(rows,variant){const overall=ratingSummary(rows),specific=ratingSummary(rows,variant);const weight=specific.count/(specific.count+5);return Math.round(overall.value*(1-weight)+specific.value*weight)}
function adaptiveOpponent(rows,variant,boardSize){
 const all=ratingSummary(rows),specific=ratingSummary(rows,variant),same=boardSize===undefined?[]:specific.entries.filter(x=>x.boardSize===boardSize),entries=same.length?same:specific.count?specific.entries:all.entries;
 if(!entries.length)return {strength:600,level:0};
 const last=entries.at(-1),placement=all.count<10;
 // Use actual previous opponent and outcome rather than the lagging displayed Elo.
 const previous=last.strength??BOT_RATINGS[last.level];
 let index=matchmakingLevel(previous,RATED_STRENGTHS);
 const score=last.win===3?.5:last.win===last.human?1:0;
 if(last.strength===undefined){
  const estimate=matchmakingLevel(matchmakingRating(rows,variant),RATED_STRENGTHS);
  if(score<.5)index=Math.min(index,estimate);
  else if(score>.5)index=Math.max(Math.min(index,estimate+1),Math.min(estimate,index+1));
 }
 const step=placement?2:1;
 index=Math.max(0,Math.min(RATED_STRENGTHS.length-1,index+(score>.5?step:score<.5?-step:0)));
 const strength=RATED_STRENGTHS[index];return {strength,level:strengthLevel(strength)};
}
function matchedLevel(rows,variant){return adaptiveOpponent(rows,variant).level}
function renderRatingBadge(){const puzzles=!$('puzzlePage').hidden,value=puzzles?proceduralRating():ratingSummary(readResults()).value;$('profileRatingNumber').textContent=String(value);$('statsBtn').setAttribute('aria-label',pt('profile')+' · '+(puzzles?prw('rating'):pt('rating'))+': '+value)}
function renderRatedSetup(){
 const available=ratingEligible(mode,opponent);$('ratedPanel').hidden=!available;$('ratedChoice').checked=ratedChoice;
 $('ratedChoiceLabel').textContent=rat('rated');const automatic=available&&ratedChoice;$('levelPanel').hidden=opponent!=='ai'||automatic;
 for(const b of $('levels').children)b.textContent=difficulty(Number(b.dataset.value));
}
function beginRatedMatch(){const allowed=ratingBoardAllowed(mode,e.n);const selected=allowed&&ratedChoice&&ratingEligible(mode,opponent)?adaptiveOpponent(readResults(),mode,e.n):null;if(selected)level=selected.level;matchRating=makeMatchRating(gameId,mode,opponent,human,level,allowed&&ratedChoice,selected?.strength,e.n)}
function resumeRatedMatch(d){const row={id:gameId,mode,opponent,human,level,boardSize:d.customConfig?.boardSize??d.boardSize??variants[mode].n};matchRating=validRatingMeta(d.rating,row)?{...d.rating}:null;ratedChoice=!!matchRating}
function invalidateMatchRating(){matchRating=null}
function ratingResultMeta(){const row={id:gameId,mode,opponent,human,level,boardSize:e.n};return validRatingMeta(matchRating,row)?{...matchRating}:undefined}
function renderResultRating(){
 const entry=ratingForResult(gameId),root=$('resultRating');root.hidden=!entry;if(!entry)return;
 $('resultRatingLabel').textContent=rat('rating');$('resultRatingBefore').textContent=entry.before;$('resultRatingAfter').textContent=entry.after;
 const delta=$('resultRatingDelta');delta.textContent=ratingDelta(entry.delta);delta.className=entry.delta>0?'statWin':entry.delta<0?'statLoss':'statDraw';
 const v=ratingSummary(readResults(),entry.mode).entries.find(x=>x.id===entry.id);$('resultVariantRatingLabel').textContent=variants[entry.mode].title;$('resultVariantRatingAfter').textContent=v.after;const vd=$('resultVariantRatingDelta');vd.textContent=ratingDelta(v.delta);vd.className=v.delta>0?'statWin':v.delta<0?'statLoss':'statDraw';
}
function initRating(){$('ratedChoice').onchange=()=>{ratedChoice=$('ratedChoice').checked;updateMenu()}}
