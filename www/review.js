// Request a native review only at a natural break, never based on wins or rating.
const REVIEW_MIN_ACTIVITY=5,REVIEW_MIN_DAYS=3,REVIEW_COOLDOWN=90*86400000;
function reviewEligible(days,now,lastAttempt=0){
 if(!Array.isArray(days)||days.length<REVIEW_MIN_ACTIVITY||new Set(days).size<REVIEW_MIN_DAYS)return false;
 return !lastAttempt||now-lastAttempt>=REVIEW_COOLDOWN;
}
let reviewBusy=false,reviewTimer=null;
function reviewMaybe(){
 if(reviewBusy||reviewTimer!==null)return;
 const bridge=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.TaflReview:null;
 if(!bridge?.request)return;
 reviewTimer=setTimeout(async()=>{
  reviewTimer=null;
  try{
   // Do not interrupt gameplay, setup, puzzles, account flows or other dialogs.
   if(document.hidden||stage!=='gallery'||!$('game').hidden||!$('puzzlePage').hidden||!$('tutorialPage').hidden||!$('constructorPage').hidden||!$('statsPage').hidden||!$('settingsModal').hidden||$('guidePage')?.hidden===false||onlineVisible()||document.querySelector('.modal:not([hidden])')||accountBusy||accountResetting||pushTask||navigator.onLine===false)return;
   const days=readResults().filter(streakQualifies).map(streakResultDay).filter(Number.isInteger);
   // Count completed puzzles, regardless of success; skip abandoned tasks.
   for(const row of Object.values(proceduralStore.ledger))if(row&&['solved','failed','assisted','assisted_free'].includes(row.outcome)&&Number.isInteger(row.day))days.push(row.day);
   for(const day of onlineStreakDays())if(Number.isInteger(day))days.push(day);
   if(!reviewEligible(days,Date.now()))return;
   reviewBusy=true;await bridge.request();
  }catch{}finally{reviewBusy=false}
 },1200);
}
