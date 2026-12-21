// Web-only visual preview; temporary public mock during layout testing. No ad provider or network requests.
(()=>{
 'use strict';
 const ids=['webAdPreview','webAdOnline','webAdMatch','webAdPuzzleHub','webAdPuzzlePlay'];
 for(const [id,parent] of [['webAdPuzzleHub','puzzleHubView'],['webAdPuzzlePlay','puzzlePlayView']]){
  const host=document.getElementById(parent);if(!host)continue;
  const slot=document.createElement('aside');slot.id=id;slot.className='webAdMock';slot.hidden=true;slot.setAttribute('aria-live','off');
  if(id==='webAdPuzzlePlay')host.insertBefore(slot,host.querySelector('.puzzleFooter'));else host.append(slot);
 }
 const slots=ids.map(id=>document.getElementById(id)).filter(Boolean);
 if(!slots.length)return;
 const root=document.documentElement;
 // Switch to false after layout approval. The explicit preview URL remains available.
 const SHOW_MOCK_BY_DEFAULT=true;
 const requested=new URL(location.href).searchParams.get('adPreview');
 const preview=requested==='1'||(SHOW_MOCK_BY_DEFAULT&&requested!=='0');
 if(!preview)return; // No blank space or storage access when disabled.
 const labels={
  en:'Test advertisement — no real ads',
  ru:'Тестовый баннер — без рекламы',
  es:'Anuncio de prueba — sin publicidad real',
  de:'Testanzeige — keine echte Werbung',
  fr:'Annonce de test — aucune publicité réelle',
  sv:'Testannons — ingen riktig reklam',
  nb:'Testannonse — ingen ekte reklame',
  da:'Testannonce — ingen rigtig reklame',
  pl:'Reklama testowa — bez prawdziwych reklam',
  uk:'Тестовий банер — без справжньої реклами'
 };
 function localize(){
  const lang=(root.lang||'en').toLowerCase().split('-')[0];
  for(const slot of slots)slot.textContent=(labels[lang==='no'?'nb':lang]||labels.en)+' · '+(['webAdMatch','webAdPuzzlePlay'].includes(slot.id)?'300×250':(window.innerWidth>=1000?'728×90':'320×100'));
 }
 localize();
 window.addEventListener('resize',localize);
 new MutationObserver(localize).observe(root,{attributes:true,attributeFilter:['lang']});
 root.dataset.webAdPreview='true';
 for(const slot of slots)slot.hidden=false;
 const match=document.getElementById('webAdMatch');
 window.TAFL_WEB_BANNER=Object.freeze({
  attachMatch(panel,ended=false){
   if(!match||!panel.parentElement)return;
   if(ended){if(match.parentElement===panel.parentElement)match.hidden=true;return}
   let column=panel.parentElement;
   if(!column.classList.contains('webAdMatchColumn')){
    column=document.createElement('div');column.className='webAdMatchColumn';
    panel.before(column);column.append(panel);
   }
   if(match.parentElement!==column)column.append(match);
   if(match.hidden)match.hidden=false;
  }
 });
})();
