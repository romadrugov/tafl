import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const html=await readFile('dist/web/index.html','utf8');
const css=await readFile('dist/web/web.css','utf8');
const source=await readFile('dist/web/web-banner.js','utf8');
const native=await readFile('www/index.html','utf8');
const manifest=JSON.parse(await readFile('dist/web/build.json','utf8'));
const ids=['webAdPreview','webAdOnline','webAdPuzzleHub','webAdResult','webAdMatch'];
for(const id of ids){
 assert(!native.includes(id),'Web slot must not enter shared native markup');
 assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
}
assert.match(html,/<div class="carousel" id="variants"[^>]*><\/div><aside id="webAdPreview" hidden[^>]*>/);
assert.equal((html.match(/id="webAdPreview"/g)||[]).length,1);
assert.match(html,/<script src="web-banner\.js"><\/script>/);
assert(manifest.files['web-banner.js']);
assert(!/pagead2\.googlesyndication|adsbygoogle|doubleclick\.net/.test(html+source),'No advertising SDK');
assert(!/\bfetch\b|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|createElement\(/.test(source),'Preview cannot request or persist data');

function simulate(url,lang='en',script=source){
 const slots=Object.fromEntries(ids.map(id=>[id,{hidden:true,textContent:''}])),slot=slots.webAdPreview,root={dataset:{},lang};let mutation;
 vm.runInNewContext(script,{URL,location:{href:url},document:{documentElement:root,getElementById:id=>slots[id]||null},
  MutationObserver:class{constructor(fn){mutation=fn}observe(){}}});
 return {slot,slots,root,changeLanguage(l){root.lang=l;mutation?.()}};
}
const disabledSource=source.replace('SHOW_MOCK_BY_DEFAULT=true','SHOW_MOCK_BY_DEFAULT=false');
assert.notEqual(source,disabledSource);
for(const link of ['https://play.taflclub.com/','https://play.taflclub.com/?adPreview=0','https://play.taflclub.com/?adPreview=true','https://play.taflclub.com/#adPreview=1']){
 const v=simulate(link,'en',disabledSource);assert(Object.values(v.slots).every(s=>s.hidden));assert.equal(v.root.dataset.webAdPreview,undefined);
}
assert(Object.values(simulate('https://play.taflclub.com/').slots).every(s=>!s.hidden));
assert(Object.values(simulate('https://play.taflclub.com/?adPreview=0').slots).every(s=>s.hidden));
const v=simulate('https://play.taflclub.com/?adPreview=1','ru');
assert.equal(v.slot.hidden,false);assert.equal(v.root.dataset.webAdPreview,'true');assert.match(v.slot.textContent,/Тестовый/);
v.changeLanguage('es-AR');assert.match(v.slot.textContent,/Anuncio de prueba/);
for(const l of ['en','ru','es','de','fr','sv','nb','da','pl','uk']){v.changeLanguage(l);assert(v.slot.textContent.length>10)}
assert.match(css,/#webAdPreview\{display:none\}/);
const gate=css.slice(css.indexOf('html[data-web-ad-preview=true]:not([data-startup])'),css.indexOf('display:grid;place-items:center;order:99'));
for(const id of ['game','onlinePage','puzzlePage','setupStage','statsPage','settingsModal','guidePage','constructorPage','tutorialPage'])assert(gate.includes('#'+id+':not([hidden])'));
for(const part of ['data-web-home=learn','data-web-match=true','main:not([inert])','#menu:not([hidden])','#galleryStage:not([hidden])','dialog[open]'])assert(gate.includes(part),part);
assert.match(css,/--web-ad-width,320px/);assert.match(css,/--web-ad-height,100px/);assert.match(css,/--web-ad-gap,40px/);
assert.match(css,/--web-ad-width:728px;--web-ad-height:90px;--web-ad-gap:48px/);
assert.match(css,/pointer-events:none;user-select:none/);
assert.match(html,/<div id="onlineContent"><\/div><aside id="webAdOnline" class="webAdMock" hidden/);
assert.match(html,/<aside id="webAdPuzzleHub" class="webAdMock" hidden[^>]*>[^<]*<\/aside><\/div>\s*<\/div><div id="puzzleJourneyView" hidden>/);
assert.match(html,/<button id="menuGameAction"[^>]*><\/button><\/div><aside id="webAdResult" class="webAdMock" hidden/);
assert.match(html,/<aside id="webAdMatch" class="webAdMock" hidden[^>]*>[^<]*<\/aside><script src="web-banner\.js">/);
assert.match(css,/\.webAdMock\{display:none\}/);
assert(css.includes('#onlinePage[data-view=hub]:not([hidden])>#webAdOnline:not([hidden])'));
assert(css.includes('#puzzlePage:not([hidden]) #puzzleHubView:not([hidden]) #puzzleHomeScroll>#webAdPuzzleHub:not([hidden])'));
assert(css.includes('#resultModal:not([hidden]) .resultSheet>#webAdResult:not([hidden])'));
assert(css.includes('@media(min-width:1600px) and (min-height:700px) and (hover:hover) and (pointer:fine)'));
assert(css.includes('max-width:calc(100% - 325px)'));assert(css.includes('width:160px;height:600px'));
assert.equal(325-160,165);
console.log('Web banner: build, temporary mock default, disable switch, opt-out and opt-in preview, locale, screen gates, responsive CSS and no network: OK (no browser)');
