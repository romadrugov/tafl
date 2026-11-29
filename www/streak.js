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
 en:{title:'Daily streak',current:'Current streak',best:'Best streak',done:'Today completed',todo:'Finish a game today',previous:'Previous month',next:'Next month',played:'Played',today:'Today',days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun']},
 ru:{title:'Серия дней',current:'Текущая серия',best:'Рекорд',done:'Сегодня выполнено',todo:'Заверши партию сегодня',previous:'Предыдущий месяц',next:'Следующий месяц',played:'Сыграно',today:'Сегодня',days:['Пн','Вт','Ср','Чт','Пт','Сб','Вс']},
 es:{title:'Racha diaria',current:'Racha actual',best:'Récord',done:'Hoy completado',todo:'Terminá una partida hoy',previous:'Mes anterior',next:'Mes siguiente',played:'Jugado',today:'Hoy',days:['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']}
};
const streakText=k=>(streakWords[lang]||streakWords.en)[k];
const streakLocale=()=>({en:'en-US',ru:'ru-RU',es:'es-AR'}[lang]||'en-US');
const streakMonthOf=day=>{const d=new Date(day*STREAK_DAY);return d.getUTCFullYear()*12+d.getUTCMonth()};
let streakMonth=null,streakLastDay=null;
function renderStreak(){
 const info=streakSummary(readResults());streakLastDay=info.today;
 const button=$('streakBtn');$('streakNumber').textContent=info.current;
 button.classList.toggle('streakActive',info.current>0);button.classList.toggle('streakDone',info.done);
 button.setAttribute('aria-label',streakText('title')+': '+info.current);button.title=streakText('title');
 if($('streakModal').hidden)return;
 const latest=streakMonthOf(info.today);if(streakMonth===null||streakMonth>latest)streakMonth=latest;
 $('streakTitle').textContent=streakText('title');$('streakCurrent').textContent=info.current;$('streakBest').textContent=info.best;
 $('streakCurrentLabel').textContent=streakText('current');$('streakBestLabel').textContent=streakText('best');
 $('streakToday').textContent=streakText(info.done?'done':'todo');$('streakToday').classList.toggle('done',info.done);
 $('streakClose').setAttribute('aria-label',t('close'));$('streakPrev').setAttribute('aria-label',streakText('previous'));$('streakNext').setAttribute('aria-label',streakText('next'));
 $('streakNext').disabled=streakMonth>=latest;
 const year=Math.floor(streakMonth/12),month=streakMonth%12,first=new Date(Date.UTC(year,month,1)),last=new Date(Date.UTC(year,month+1,0));
 $('streakMonth').textContent=new Intl.DateTimeFormat(streakLocale(),{month:'long',year:'numeric',timeZone:'UTC'}).format(first);
 const grid=$('streakCalendar');grid.replaceChildren();
 for(const label of streakText('days')){const cell=document.createElement('span');cell.className='streakWeekday';cell.textContent=label;grid.append(cell)}
 const offset=(first.getUTCDay()+6)%7;
 for(let i=0;i<offset;i++){const cell=document.createElement('span');cell.setAttribute('aria-hidden','true');grid.append(cell)}
 for(let i=1;i<=last.getUTCDate();i++){
  const d=Date.UTC(year,month,i)/STREAK_DAY,cell=document.createElement('span'),played=info.days.has(d);
  cell.className='streakDay'+(played?' played':'')+(d===info.today?' today':'')+(d>info.today?' future':'');
  cell.textContent=i;cell.dataset.day=String(d);
  cell.setAttribute('aria-label',new Intl.DateTimeFormat(streakLocale(),{dateStyle:'long',timeZone:'UTC'}).format(new Date(d*STREAK_DAY))+(played?' · '+streakText('played'):'')+(d===info.today?' · '+streakText('today'):''));
  if(d===info.today)cell.setAttribute('aria-current','date');grid.append(cell);
 }
}
function openStreak(){streakMonth=streakMonthOf(streakLocalDay());$('streakModal').hidden=false;renderStreak()}
function closeStreak(){$('streakModal').hidden=true;$('streakBtn').focus({preventScroll:true})}
function initStreak(){
 // Older results have timestamps only. Freeze their inferred local date once,
 // so traveling later does not shift already counted days.
 try{const rows=JSON.parse(localStorage.getItem(RESULTS)||'[]');if(Array.isArray(rows)){let changed=false;for(const row of rows){if(row&&typeof row==='object'&&!Number.isInteger(row.day)){const day=streakResultDay(row);if(day!==null){row.day=day;changed=true}}}if(changed)localStorage.setItem(RESULTS,JSON.stringify(rows))}}catch{}
 $('streakBtn').onclick=openStreak;$('streakClose').onclick=closeStreak;
 $('streakPrev').onclick=()=>{streakMonth--;renderStreak()};$('streakNext').onclick=()=>{if(streakMonth<streakMonthOf(streakLocalDay())){streakMonth++;renderStreak()}};
 $('streakModal').onclick=ev=>{if(ev.target===$('streakModal'))closeStreak()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderStreak()});
 window.addEventListener('focus',renderStreak);
 setInterval(()=>{if(streakLocalDay()!==streakLastDay)renderStreak()},15000);
 renderStreak();
}
