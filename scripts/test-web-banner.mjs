import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const html=await readFile('dist/web/index.html','utf8');
const css=await readFile('dist/web/web.css','utf8');
const source=await readFile('dist/web/web-banner.js','utf8');
const native=await readFile('www/index.html','utf8');
const manifest=JSON.parse(await readFile('dist/web/build.json','utf8'));
const ids=['webAdPreview','webAdOnline','webAdMatch'];
for(const id of ids){
 assert(!native.includes(id),'Web slot must not enter shared native markup');
 assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
}
assert.match(html,/<div class="carousel" id="variants"[^>]*><\/div><aside id="webAdPreview" hidden[^>]*>/);
assert.equal((html.match(/id="webAdPreview"/g)||[]).length,1);
assert.match(html,/<script src="web-banner\.js"><\/script>/);
assert(manifest.files['web-banner.js']);
assert(!/pagead2\.googlesyndication|adsbygoogle|doubleclick\.net/.test(html+source),'No advertising SDK');
assert(!/\bfetch\b|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/.test(source),'Preview cannot request or persist data');

assert.deepEqual([...source.matchAll(/createElement\(([^)]+)\)/g)].map(m=>m[1]),["'aside'","'div'"]);
function node(){
 return {hidden:true,textContent:'',className:'',parentElement:null,children:[],
  setAttribute(){},
  querySelector(selector){return this.children.find(x=>'.'+x.className===selector)||null},
  insertBefore(child,anchor){if(anchor)anchor.before(child);else this.append(child)},
  get classList(){return {contains:c=>this.className.split(' ').includes(c)}},
  remove(){if(this.parentElement){const siblings=this.parentElement.children;siblings.splice(siblings.indexOf(this),1);this.parentElement=null}},
  append(child){child.remove();this.children.push(child);child.parentElement=this},
  before(child){const parent=this.parentElement;child.remove();parent.children.splice(parent.children.indexOf(this),0,child);child.parentElement=parent}
 };
}
function simulate(url,lang='en',script=source){
 const slots=Object.fromEntries(ids.map(id=>[id,Object.assign(node(),{id})])),slot=slots.webAdPreview,root={dataset:{},lang},window={innerWidth:1200,addEventListener(){}};let mutation;
 const body=node(),hub=node(),play=node(),footer=node();footer.className='puzzleFooter';play.append(footer);
 const all={...slots,puzzleHubView:hub,puzzlePlayView:play};
 for(const s of Object.values(all))body.append(s);
 vm.runInNewContext(script,{URL,window,location:{href:url},document:{documentElement:root,getElementById:id=>all[id]||hub.children.find(x=>x.id===id)||play.children.find(x=>x.id===id)||null,createElement:tag=>{assert(['aside','div'].includes(tag));return node()}},
  MutationObserver:class{constructor(fn){mutation=fn}observe(){}}});
 slots.webAdPuzzleHub=hub.children[0];slots.webAdPuzzlePlay=play.children[0];assert.equal(play.children[1],footer);
 return {slot,slots,root,window,changeLanguage(l){root.lang=l;mutation?.()}};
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
assert.match(css,/--web-ad-width,320px/);assert.match(css,/--web-ad-height,100px/);assert.match(css,/margin-block:auto 12px/);
assert.match(css,/--web-ad-width:728px;--web-ad-height:90px;--web-ad-gap:48px/);
assert.match(css,/pointer-events:none;user-select:none/);
const puzzleLayout=css.slice(css.indexOf('/* Active web puzzles mirror'));
assert(css.includes('--desktop-match-workspace:1200px;--desktop-match-panel:minmax(240px,310px)'));
assert(css.includes('--desktop-match-board-width:min(100%,600px,max(220px,calc(100dvh - 84px)))'));
assert(css.includes('--match-board-width:var(--desktop-match-board-width)'));
assert(puzzleLayout.includes('grid-template-columns:minmax(0,1fr) var(--desktop-match-panel)'));
assert(puzzleLayout.includes('grid-column:1;grid-row:1/-1;align-self:center;justify-self:center'));
assert(puzzleLayout.includes('width:var(--desktop-match-board-width);max-width:100%'));
assert(puzzleLayout.includes('display:grid;grid-column:2;grid-row:8;align-self:end;justify-self:center'));
assert(puzzleLayout.includes('width:300px;max-width:100%;height:250px;margin:24px 0 0'));
assert(puzzleLayout.includes('#webAdPuzzlePlay{visibility:hidden}'));
assert(puzzleLayout.includes('@media(min-width:1250px) and (min-height:700px)'));
assert(puzzleLayout.includes('grid-column:2;grid-row:3;align-self:start;'));
assert(!puzzleLayout.includes('--puzzle-ad-extra'));
assert.match(html,/<div id="onlineContent"><\/div><aside id="webAdOnline" class="webAdMock" hidden/);
assert(!html.includes('id="webAdPuzzleHub"')&&!html.includes('id="webAdResult"'));
assert(css.includes('#webAdPuzzleHub')&&css.includes('#webAdPuzzlePlay')&&!css.includes('#webAdResult'));
assert.match(v.slots.webAdPuzzlePlay.textContent,/300×250/);
assert.match(v.slots.webAdPuzzleHub.textContent,/728×90/);
assert.match(v.slot.textContent,/728×90/);
assert.match(v.slots.webAdMatch.textContent,/300×250/);
assert.match(html,/<aside id="webAdMatch" class="webAdMock" hidden[^>]*>[^<]*<\/aside><script src="web-banner\.js">/);
assert.match(css,/\.webAdMock\{display:none\}/);
assert(css.includes('#onlinePage[data-view=hub]:not([hidden])>#webAdOnline:not([hidden])'));
assert.match(html,/<script src="web-banner\.js"><\/script><script src="web-desktop\.js"><\/script>/);
const desktop=await readFile('dist/web/web-desktop.js','utf8');
assert(desktop.includes('TAFL_WEB_BANNER?.attachMatch(panel,ended)'));
assert(css.includes('.webAdMatchColumn{display:contents}'));
assert(css.includes('@media(min-height:700px)'));
assert(css.includes('#game .webAdMatchColumn{grid-row:4}'));
assert(css.includes('#onlineContent .webAdMatchColumn{grid-row:3}'));
assert(css.includes('gap:32px;min-width:0;min-height:0;grid-column:2'));
assert(css.includes('width:300px;max-width:100%;height:250px;margin:0 auto'));
assert(!css.includes('max-width:calc(100% - 325px)'));
const match=v.slots.webAdMatch,api=v.window.TAFL_WEB_BANNER,local=node(),online=node(),log=node(),onlineLog=node();
local.append(log);api.attachMatch(log);const wrapper=log.parentElement;
assert.equal(wrapper.className,'webAdMatchColumn');assert.equal(wrapper.children[1],match);
api.attachMatch(log);assert.equal(local.children.length,1);assert.equal(wrapper.children.length,2);
api.attachMatch(log,true);assert(match.hidden);
api.attachMatch(log);assert(!match.hidden);
online.append(onlineLog);api.attachMatch(onlineLog);assert.equal(onlineLog.parentElement.children[1],match);assert.equal(wrapper.children.length,1);
onlineLog.parentElement.remove();const newLog=node();online.append(newLog);api.attachMatch(newLog);assert.equal(newLog.parentElement.children[1],match);
assert.equal(simulate('https://play.taflclub.com/?adPreview=0').window.TAFL_WEB_BANNER,undefined);
console.log('Web banner: build, temporary mock default, disable switch, opt-out and opt-in preview, locale, screen gates, responsive CSS, match slot lifecycle and no network: OK (no browser)');
