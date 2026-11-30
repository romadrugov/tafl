// Streak is derived from the existing result ledger, never from a second
// mutable counter. Undo, redo and multiple games on one date stay consistent.
const STREAK_DAY=86400000;
function streakLocalDay(date=new Date()){
 if(!(date instanceof Date)||!Number.isFinite(date.getTime()))return null;
 return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/STREAK_DAY;
}
function streakResultDay(row){
 if(Number.isInteger(row.day)&&row.day>=0&&row.day<1000000)return row.day;
 return streakLocalDay(new Date(row.at));
}
function streakQualifies(row){
 return [1,2,3].includes(row.win)&&['ai','local'].includes(row.opponent)&&Number.isInteger(row.moves)&&row.moves>0&&(row.why!=='Время вышло'||row.moves>=2);
}
function streakSummary(rows,now=new Date()){
 const today=streakLocalDay(now),days=new Set();
 for(const row of rows){if(!streakQualifies(row))continue;const d=streakResultDay(row);if(d!==null&&d<=today)days.add(d)}
 const ordered=[...days].sort((a,b)=>a-b);let best=0,run=0,last=null;
 for(const d of ordered){run=last!==null&&d===last+1?run+1:1;best=Math.max(best,run);last=d}
 const done=days.has(today);let current=0,day=done?today:today-1;while(days.has(day)){current++;day--}
 return {today,days,current,best,done};
}
const streakWords={
 en:{title:'Daily streak',current:'Current streak',best:'Best streak',done:'Today completed',todo:'Finish a game today',week:'Last 7 days',played:'Played',today:'Today',days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun']},
 ru:{title:'Серия дней',current:'Текущая серия',best:'Рекорд',done:'Сегодня выполнено',todo:'Заверши партию сегодня',week:'Последние 7 дней',played:'Сыграно',today:'Сегодня',days:['Пн','Вт','Ср','Чт','Пт','Сб','Вс']},
 es:{title:'Racha diaria',current:'Racha actual',best:'Récord',done:'Hoy completado',todo:'Terminá una partida hoy',week:'Últimos 7 días',played:'Jugado',today:'Hoy',days:['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']}
};
const streakText=k=>(streakWords[lang]||streakWords.en)[k];
const streakLocale=()=>({en:'en-US',ru:'ru-RU',es:'es-AR'}[lang]||'en-US');
let streakLastDay=null;
function streakWeek(info){return Array.from({length:7},(_,i)=>{const day=info.today-6+i;return {day,date:new Date(day*STREAK_DAY),played:info.days.has(day),today:day===info.today}})}
function renderStreak(){
 const info=streakSummary(readResults());streakLastDay=info.today;
 const button=$('streakBtn');$('streakNumber').textContent=info.current>999?'999+':info.current;
 button.classList.toggle('streakActive',info.current>0);button.classList.toggle('streakDone',info.done);
 button.setAttribute('aria-label',streakText('title')+': '+info.current);button.title=streakText('title');
 if($('streakModal').hidden)return;
 $('streakTitle').textContent=streakText('title');$('streakCurrent').textContent=info.current;$('streakBest').textContent=info.best;
 $('streakCurrentLabel').textContent=streakText('current');$('streakBestLabel').textContent=streakText('best');
 $('streakToday').textContent=streakText(info.done?'done':'todo');$('streakToday').classList.toggle('done',info.done);
 $('streakClose').setAttribute('aria-label',t('close'));
 $('streakWeekTitle').textContent=streakText('week');
 const grid=$('streakCalendar');grid.replaceChildren();
 const format=new Intl.DateTimeFormat(streakLocale(),{dateStyle:'long',timeZone:'UTC'});
 for(const {day,date,played,today} of streakWeek(info)){
  const cell=document.createElement('div');cell.className='streakDay'+(played?' played':'')+(today?' today':'');cell.dataset.day=String(day);
  cell.setAttribute('aria-label',format.format(date)+(played?' · '+streakText('played'):'')+(today?' · '+streakText('today'):''));
  if(today)cell.setAttribute('aria-current','date');
  const weekday=document.createElement('span');weekday.className='streakWeekday';weekday.textContent=streakText('days')[(date.getUTCDay()+6)%7];
  const slot=document.createElement('span');slot.className='streakSlot';slot.setAttribute('aria-hidden','true');
  if(played){const king=document.createElement('span');king.className='piece '+pieceClass(3);king.innerHTML=pieceIcon(3);slot.append(king)}
  const number=document.createElement('span');number.className='streakDate';number.textContent=date.getUTCDate();
  cell.append(weekday,slot,number);grid.append(cell);
 }
}
function openStreak(){$('streakModal').hidden=false;renderStreak()}
function closeStreak(){$('streakModal').hidden=true;$('streakBtn').focus({preventScroll:true})}
function initStreak(){
 // Older results have timestamps only. Freeze their inferred local date once,
 // so traveling later does not shift already counted days.
 try{const rows=JSON.parse(localStorage.getItem(RESULTS)||'[]');if(Array.isArray(rows)){let changed=false;for(const row of rows){if(row&&typeof row==='object'&&!Number.isInteger(row.day)){const day=streakResultDay(row);if(day!==null){row.day=day;changed=true}}}if(changed)localStorage.setItem(RESULTS,JSON.stringify(rows))}}catch{}
 $('streakBtn').onclick=openStreak;$('streakClose').onclick=closeStreak;
 $('streakModal').onclick=ev=>{if(ev.target===$('streakModal'))closeStreak()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderStreak()});
 window.addEventListener('focus',renderStreak);
 setInterval(()=>{if(streakLocalDay()!==streakLastDay)renderStreak()},15000);
 renderStreak();
}
