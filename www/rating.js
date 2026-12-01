// Rating is replayed from the completed result ledger, not a mutable counter.
// Preserve opponent strength and algorithm version at match start.
const BOT_RATINGS=Object.freeze([800,1200,1600,2200]),RATING_VERSION=1;
let ratedChoice=true,matchRating=null;
const ratingWords={
 en:{rated:'Rated game',ratedGames:'Rated games',peak:'Highest rating',rating:'Game rating',undo:'Undo makes this game unrated.'},
 ru:{rated:'Рейтинговая партия',ratedGames:'Рейтинговых партий',peak:'Максимальный рейтинг',rating:'Игровой рейтинг',undo:'После отмены хода партия не влияет на рейтинг.'},
 es:{rated:'Partida clasificatoria',ratedGames:'Partidas clasificatorias',peak:'Puntuación máxima',rating:'Puntuación de juego',undo:'Deshacer una jugada anula la clasificación de esta partida.'}
};
const rat=k=>(ratingWords[lang]||ratingWords.en)[k];
function ratingEligible(mode,opponent){return opponent==='ai'&&builtinModes.includes(mode)}
function makeMatchRating(id,mode,opponent,human,level,rated){
 return rated===true&&ratingEligible(mode,opponent)&&[1,2].includes(human)&&Number.isInteger(level)&&BOT_RATINGS[level]!==undefined?{v:RATING_VERSION,id,mode,human,level,bot:BOT_RATINGS[level]}:null;
}
function validRatingMeta(meta,row){
 return !!meta&&meta.v===1&&meta.id===row.id&&meta.mode===row.mode&&meta.human===row.human&&meta.level===row.level&&ratingEligible(row.mode,row.opponent)&&[1,2].includes(row.human)&&Number.isInteger(row.level)&&row.level>=0&&row.level<=3&&Number.isFinite(meta.bot)&&meta.bot>=100&&meta.bot<=4000;
}
function ratingSummary(rows,variant=null){
 let value=PROFILE_BASE_RATING,peak=value,count=0;const entries=[],seen=new Set();
 for(const row of rows){
  if(!row||(variant&&row.mode!==variant)||seen.has(row.id)||![1,2,3].includes(row.win)||!validRatingMeta(row.rating,row))continue;seen.add(row.id);
  const before=value,score=row.win===3?.5:row.win===row.human?1:0,expected=1/(1+Math.pow(10,(row.rating.bot-before)/400)),k=count<20?64:32;
  const change=Math.round(k*(score-expected));value=Math.max(100,before+change);count++;peak=Math.max(peak,value);
  entries.push({id:row.id,mode:row.mode,before,after:value,delta:value-before,bot:row.rating.bot,at:row.at,human:row.human,level:row.level,win:row.win});
 }
 return {value,peak,count,entries};
}
function ratingByVariant(rows){return Object.fromEntries(builtinModes.map(k=>[k,ratingSummary(rows,k)]))}
function ratingForResult(id,rows=readResults()){return ratingSummary(rows).entries.find(x=>x.id===id)||null}
const ratingDelta=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
function renderRatedSetup(){
 const available=ratingEligible(mode,opponent);$('ratedPanel').hidden=!available;$('ratedChoice').checked=ratedChoice;
 $('ratedChoiceLabel').textContent=rat('rated');
 for(const b of $('levels').children){const level=Number(b.dataset.value);b.textContent=difficulty(level);if(available&&ratedChoice){const sub=document.createElement('small');sub.className='botRating';sub.textContent=String(BOT_RATINGS[level]);b.append(sub)}}
}
function beginRatedMatch(){matchRating=makeMatchRating(gameId,mode,opponent,human,level,ratedChoice)}
function resumeRatedMatch(d){const row={id:gameId,mode,opponent,human,level};matchRating=validRatingMeta(d.rating,row)?{...d.rating}:null;ratedChoice=!!matchRating}
function invalidateMatchRating(){matchRating=null}
function ratingResultMeta(){const row={id:gameId,mode,opponent,human,level};return validRatingMeta(matchRating,row)?{...matchRating}:undefined}
function renderResultRating(){
 const entry=ratingForResult(gameId),root=$('resultRating');root.hidden=!entry;if(!entry)return;
 $('resultRatingLabel').textContent=rat('rating');$('resultRatingBefore').textContent=entry.before;$('resultRatingAfter').textContent=entry.after;
 const delta=$('resultRatingDelta');delta.textContent=ratingDelta(entry.delta);delta.className=entry.delta>0?'statWin':entry.delta<0?'statLoss':'statDraw';
 const v=ratingSummary(readResults(),entry.mode).entries.find(x=>x.id===entry.id);$('resultVariantRatingLabel').textContent=variants[entry.mode].title;$('resultVariantRatingAfter').textContent=v.after;const vd=$('resultVariantRatingDelta');vd.textContent=ratingDelta(v.delta);vd.className=v.delta>0?'statWin':v.delta<0?'statLoss':'statDraw';
}
function initRating(){$('ratedChoice').onchange=()=>{ratedChoice=$('ratedChoice').checked;renderRatedSetup()}}
