// Web-only, opt-in visual preview. No ad provider or network requests.
(()=>{
 'use strict';
 const slot=document.getElementById('webAdPreview');
 if(!slot)return;
 const root=document.documentElement;
 const preview=new URL(location.href).searchParams.get('adPreview')==='1';
 if(!preview)return; // Default remains hidden; no blank space or storage access.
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
  slot.textContent=labels[lang==='no'?'nb':lang]||labels.en;
 }
 localize();
 new MutationObserver(localize).observe(root,{attributes:true,attributeFilter:['lang']});
 root.dataset.webAdPreview='true';
 slot.hidden=false;
})();
