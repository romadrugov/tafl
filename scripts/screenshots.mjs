import { chromium } from 'playwright';
import {createServer} from 'node:http';import {readFile,mkdir} from 'node:fs/promises';import {resolve,extname} from 'node:path';import assert from 'node:assert/strict';
const root=resolve('www');const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+(req.url==='/'?'/index.html':req.url.split('?')[0]));if(!p.startsWith(root+'/'))throw Error('path');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'})[extname(p)]||'application/octet-stream');res.end(await readFile(p))}catch{res.writeHead(404);res.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
const savePreviews=process.argv.includes('--screenshots')||process.env.TAFL_SCREENSHOTS==='1';
const capture=async(page,options)=>{if(savePreviews)await page.screenshot(options)};
// The way through the home screen, the same for every page of this test.
const pickGame=async(p,k)=>{if(await p.locator('#galleryStage').isHidden())await p.locator('#homeAll').click();await p.locator('#galleryAll').click();await p.locator('#variants .slide[data-variant="'+k+'"] .galleryTileOpen').click();assert(await p.locator('#homeStage').isVisible());assert.equal(await p.evaluate(()=>homeMode()),k)};
const openOptions=async(p,k)=>{await pickGame(p,k);await p.locator('#homeOptionOpponent').click();await p.locator('#setupStage').waitFor();assert.equal(await p.evaluate(()=>mode),k)};
const openSaved=async(p,k,text='')=>{if(await p.locator('.homeNowAll').isVisible()){await p.locator('.homeNowAll').click();await p.locator('#savedGamesList .savedGameRow[data-game-id]').filter({hasText:await p.evaluate(k=>variants[k].title,k)}).filter({hasText:text}).first().locator('.savedGameOpen').click()}else await p.locator('.homeNow[data-kind=saved] .homeNowMain').click();await p.locator('#board .sq').first().waitFor();assert.equal(await p.evaluate(()=>mode),k)};
const appVersion=JSON.parse(await readFile('package.json','utf8')).version;
try{browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});const localeOrigin='http://127.0.0.1:'+server.address().port;for(const [locale,expected] of [['de-DE','de'],['es-AR','es'],['ja-JP','en']]){const context=await browser.newContext({locale});const probe=await context.newPage();await probe.goto(localeOrigin);await probe.locator('.homeBoard').first().waitFor();assert.equal(await probe.locator('html').getAttribute('lang'),expected);await probe.evaluate(()=>localStorage.setItem('tafl.lang','uk'));await probe.reload();await probe.locator('.homeBoard').first().waitFor();assert.equal(await probe.locator('html').getAttribute('lang'),'uk');await context.close()}const page=await browser.newPage({locale:'en-US',viewport:{width:390,height:790},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const chooseSetting=async(id,value)=>{const isStats=id.startsWith('stats'),opened=isStats&&await page.locator('#statsFiltersModal').isHidden();if(opened)await page.locator('#statsFiltersOpen').click();await page.locator('#'+id+'Picker').click();await page.locator('#pickerOptions button[data-value="'+value+'"]').click();if(opened)await page.locator('#statsFiltersDone').click()};let errs=[];page.on('pageerror',e=>{errs.push(String(e));console.error('Browser error:',e.stack||String(e))});await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('.homeBoard').first().waitFor().catch(e=>{throw Error('Startup failed: '+(errs.join('; ')||e.message))});assert.equal(await page.locator('#brandHeader .brandMark img').getAttribute('src'),'icon.svg');await page.waitForFunction(()=>{const i=document.querySelector('#brandHeader .brandMark img');return i.complete&&i.naturalWidth>0});await mkdir('www/shots',{recursive:true});await mkdir('previews',{recursive:true});await capture(page,{path:'www/shots/gallery.png'});await openOptions(page,'brandubh');await page.locator('#opponents [data-value="ai"]').click();await capture(page,{path:'www/shots/setup.png'});await page.locator('#howToPlay').click();await page.locator('#guidePage').waitFor();assert.equal(await page.locator('.guideCard').count(),14);await page.locator('#guideBack').click();await page.locator('#sides [data-value="1"]').click();await page.locator('#ratedChoice').uncheck();await page.locator('#play').click();await page.locator('#board .sq').first().waitFor();await capture(page,{path:'www/shots/game.png'});// Exercise exact replay, multiple undo/redo, persistence, and branch invalidation.
await page.evaluate(()=>{level=0;(ratedChoice=false,clearSave(mode,opponent),start())});
const snap=()=>page.evaluate(()=>JSON.stringify(hist[hist.length-1]));
const play=async()=>{const m=await page.evaluate(()=>e.moves(hist.at(-1).b,human)[0]);await page.locator('#board .sq').nth(m[0]).click();await page.locator('#board .sq').nth(m[1]).click();await page.waitForFunction(()=>!busy);};
const initial=await snap();await play();const one=await snap();await play();const two=await snap();
assert.notEqual(one,two);await page.locator('#undo').click();assert.equal(await snap(),one);await page.locator('#undo').click();assert.equal(await snap(),initial);
await page.locator('#redo').click();assert.equal(await snap(),one);await page.locator('#redo').click();assert.equal(await snap(),two);assert.equal(await page.locator('#redo').isDisabled(),true);
await page.locator('#undo').click();await page.reload();await openSaved(page,'brandubh');assert.equal(await snap(),one);await page.locator('#redo').click();assert.equal(await snap(),two);
await page.locator('#undo').click();await play();assert.equal(await page.locator('#redo').isDisabled(),true);
console.log('Multi-round redo, exact snapshots, reload and branch invalidation OK');
await page.locator('#matchRules').click();await page.locator('#guidePage').waitFor();await page.locator('#guideBack').click();assert.equal(await page.evaluate(()=>matchPaused),false);await page.reload();await page.evaluate(()=>openSettings());assert.equal(await page.locator('#language option').count(),10);assert.deepEqual(await page.locator('#language option').allTextContents(),['English','Español','Русский','Deutsch','Français','Svenska','Norsk bokmål','Dansk','Polski','Українська']);for(const locale of ["de","fr","sv","nb","da","pl","uk"]){await chooseSetting('language',locale);assert.equal(await page.locator('html').getAttribute('lang'),locale);assert.equal(await page.locator('#settingsTitle').textContent(),await page.evaluate(()=>previewText('Settings')));assert.notEqual(await page.locator('#settingsTitle').textContent(),'Settings');assert(await page.evaluate(()=>tutorialLessons().every(l=>{const v=tutorialLocalizedCopy(l);return v.length===2&&v.every(x=>typeof x==='string'&&x.length>0)&&v[1]!==l.copy[1]})));assert(await page.evaluate(()=>{const dictionaries=[I18N,familyCopy,offlineWords,streakWords,profileWords,progressLabels,progressWords,ratingWords,resultWords,galleryCopy,customCopy,specialCopy,tutorialWords,chapterNames,tutorialExtra,navigationWords,proceduralWords,rankWords,puzzleHomeWords,puzzleEloWords,puzzleWords,journeyWords,tacticsWords,wrongWords,failureWords,puzzleResultWords,onlineWords,accountWords,websiteWords,cloudWords,pushWords];return dictionaries.every(d=>Object.values(d.en).every(v=>typeof v!=='string'||!v.trim()||Object.hasOwn(TAFL_PREVIEW_WORDS,v)))&&pw('depthLabel')(2)!=='2 moves'&&journeyWords[lang].stages.length===5}));assert(await page.evaluate(()=>{const s=puzzleObjectiveText({goal:{kind:'hold'},depth:3},3);const m=puzzleObjectiveText({goal:{kind:'material',target:2},depth:3},3);return !s.includes('Prevent defeat')&&!m.includes('enemy pieces')&&s.includes('3')&&m.includes('2')&&m.includes('3')&&!m.includes('{')}));assert(await page.evaluate(()=>typeof pz('title')==='string'&&typeof ow('noActiveGames')==='string'&&typeof pn('title')==='string'));}await chooseSetting('language','en');assert.deepEqual(await page.locator('#settingsModal .settingsLine:visible label').evaluateAll(xs=>xs.map(x=>x.htmlFor)),['languagePicker','themeSelectPicker','animationEnabled','soundEnabled','hapticEnabled','tutorialVisible']);assert.equal(await page.locator('#settingsVersion').textContent(),'Version '+appVersion);await page.locator('#aboutBtn').click();await page.locator('#guidePage').waitFor();assert.equal(await page.locator('.legalNav').count(),2);assert.equal(await page.locator('.aboutFeature').count(),0);assert.equal(await page.locator('.aboutBrand h1').textContent(),'Tafl Club');assert.equal(await page.locator('.aboutBrand img').getAttribute('src'),'icon.svg');assert.equal(await page.locator('.aboutVersion').textContent(),'Version '+appVersion);assert.equal(await page.locator('#aboutFeedback').getAttribute('href'),'mailto:support.taflclub@gmail.com?subject=TAFL%20Club');assert.equal(await page.locator('#aboutWebsite').getAttribute('href'),'https://taflclub.com/');for(const [locale,path] of [['en',''],['ru','ru/'],['es','es/']])assert.equal(await page.evaluate(locale=>{const old=lang;lang=locale;try{return websiteUrl('delete')}finally{lang=old}},locale),'https://taflclub.com/'+path+'delete-account/');await capture(page,{path:'previews/about.png'});for(const id of ['privacy','terms']){await page.locator('[data-legal="'+id+'"]').click();assert(await page.locator('.legalSection').count()>0);await page.locator('#guideBack').click();assert.equal(await page.locator('.legalNav').count(),2)}await page.locator('#guideBack').click();await page.locator('#closeSettings').click();for(let i=0;i<4;i++){await page.evaluate(i=>openRules(FAMILY_MODES[i]),i);assert.equal(await page.locator('.guideCard').count(),[14,13,17,21][i]);assert(await page.locator('.guideCard .guidePosition').count()>0);if(i===0)await capture(page,{path:'previews/rules.png'});if(i===3){for(const id of ['commander','knight','kingJump','chain','chainEscape','commanders','commCorner']){const card=page.locator('.guideCard[data-rule="'+id+'"]');assert.equal(await card.locator('.guidePosition').count(),2);await card.scrollIntoViewIfNeeded();await capture(card,{path:'previews/berserk-'+id+'.png'})}}await page.locator('#guideBack').click()}await page.evaluate(()=>openSettings());for(const locale of ['es','ru','en']){await chooseSetting('language',locale);await page.locator('#aboutBtn').click();assert.equal(await page.locator('.legalNav').count(),2);for(const id of ['privacy','terms']){await page.locator('[data-legal="'+id+'"]').click();assert(await page.locator('.legalSection').count()>0);await page.locator('#guideBack').click()}await page.locator('#guideBack').click()}
// Appearance preferences: explicit, live system changes, reload persistence and guide colors.
await chooseSetting('themeSelect','light');assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
await capture(page,{path:'previews/light-settings.png'});
await page.locator('#aboutBtn').click();assert.equal(await page.locator('#guidePage').evaluate(x=>getComputedStyle(x).backgroundColor),'rgb(239, 236, 228)');await page.locator('#guideBack').click();
await chooseSetting('themeSelect','dark');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
await chooseSetting('themeSelect','system');await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');await page.emulateMedia({colorScheme:'dark'});await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
await chooseSetting('themeSelect','light');await page.locator('#animationEnabled').uncheck();await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');assert.equal(await page.locator('html').getAttribute('data-motion'),'off');
await page.evaluate(()=>openSettings());assert.equal(await page.locator('#themeSelectValue').textContent(),'Light');assert.equal(await page.locator('#animationEnabled').isChecked(),false);
await page.locator('#animationEnabled').check();await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>document.documentElement.dataset.motion==='on');await page.locator('#closeSettings').click();
// Test actual animation geometry and capture ghost on a controlled Brandubh position.
await page.evaluate(()=>{stop();mode='brandubh';human=1;level=0;e=Engine(mode);hist=[e.start()];future=[];showGame()});
await capture(page,{path:'previews/light-board.png'});
const anim=await page.evaluate(async()=>{stop();let b=Array(e.L).fill(0);b[14]=1;b[16]=2;b[17]=1;b[24]=3;b[25]=2;const before={...e.start(),b,keys:[b.join('')+'1'],turn:1};const after=e.record(before,[14,15]);if(!after.cap.includes(16))throw Error('capture fixture invalid');hist=[before,after];render();const promise=animateBoardMove(before,after);const ghosts=document.querySelectorAll('.capturedGhost').length;const moving=document.querySelector('.movingCell .piece');const running=moving?.getAnimations().length||0;await promise;return {ghosts,running,left:document.querySelectorAll('.capturedGhost,.movingCell').length}});
assert.equal(anim.ghosts,1);assert.equal(anim.running,1);assert.equal(anim.left,0);
await page.evaluate(()=>{animationPreference=false;storeAppearance()});assert.equal(await page.locator('html').getAttribute('data-motion'),'off');
await page.evaluate(async()=>{const before=hist[0],after=hist[1];await animateBoardMove(before,after);if(document.querySelector('.movingCell,.capturedGhost'))throw Error('animations not disabled')});
console.log('Themes, live system theme, persistence, capture animation, movement and reduced motion checks OK');

// Local shared-table play: explicit selection, no AI, alternating turns, separate saves.
await page.reload();await openOptions(page,'brandubh');
assert.equal(await page.locator('#setupActions').isVisible(),true);assert.equal(await page.locator('#play').isDisabled(),false);assert.equal(await page.locator('#opponents [data-value=ai]').getAttribute('aria-pressed'),'true');assert((await page.locator('#opponentPanel').boundingBox()).height<110);await capture(page,{path:'previews/opponent-select.png'});
await page.locator('#opponents [data-value="local"]').click();assert.equal(await page.locator('#sidePanel').isHidden(),true);assert.equal(await page.locator('#levelPanel').isHidden(),true);assert.equal(await page.locator('#playersPanel').isVisible(),true);assert.equal(await page.locator('#playerName0').textContent(),'Player 1');assert.equal(await page.locator('#playerName1').textContent(),'Player 2');await page.locator('#editPlayer0').click();await page.locator('#nameInput').fill('Alice');await page.locator('#nameForm button[type=submit]').click();await page.locator('#editPlayer1').click();await page.locator('#nameInput').fill('Bob');await page.locator('#nameForm button[type=submit]').click();await page.locator('#colorPlayer0').click();assert.deepEqual(await page.evaluate(()=>players.map(p=>p.side)),[1,2]);await page.locator('#colorPlayer1').click();assert.deepEqual(await page.evaluate(()=>players.map(p=>p.side)),[2,1]);await page.locator('#colorPlayer0').click();await capture(page,{path:'previews/local-setup.png'});await page.setViewportSize({width:360,height:640});const sticky=async()=>{const a=await page.locator('#setupActions').boundingBox();assert(a.y>=0&&a.y+a.height<=640);assert(await page.locator('#howToPlay').isVisible());assert(await page.locator('#play').isVisible())};await sticky();await page.locator('#opponents [data-value="ai"]').click();await sticky();await page.evaluate(()=>{$('setupScroll').scrollTop=$('setupScroll').scrollHeight});await sticky();await capture(page,{path:'previews/compact-setup.png'});await page.locator('#opponents [data-value="local"]').click();await sticky();await page.setViewportSize({width:390,height:790});
await page.locator('#play').click();await page.locator('#localBlack').waitFor();assert.equal(await page.locator('#blackPlayerName').textContent(),'Alice');assert.equal(await page.locator('#whitePlayerName').textContent(),'Bob');
assert.equal(await page.locator('.gameTop').isVisible(),true);assert.equal(await page.locator('#undo').isVisible(),true);assert.equal(await page.locator('#redo').isVisible(),true);assert.equal(await page.locator('#redo').isDisabled(),true);assert.equal(await page.locator('.seatMenu').count(),0);assert.equal(await page.locator('#matchTools').isVisible(),true);assert.equal(await page.locator('#resultLog').isHidden(),true);
assert.equal(await page.locator('#localBlack').evaluate(x=>getComputedStyle(x).transform),'matrix(-1, 0, 0, -1, 0, 0)');
assert.equal(await page.locator('#localBlack').evaluate(x=>x.classList.contains('activeSeat')),true);
await capture(page,{path:'previews/local-game.png'});
const localPlay=async()=>{const m=await page.evaluate(()=>e.moves(hist.at(-1).b,hist.at(-1).turn)[0]);await page.locator('#board .sq').nth(m[0]).click();await page.locator('#board .sq').nth(m[1]).click();await page.waitForFunction(()=>!busy);};
const localInitial=await snap();await localPlay();const localOne=await snap();assert.equal(await page.evaluate(()=>hist.at(-1).turn),2);assert.equal(await page.locator('#localWhite').evaluate(x=>x.classList.contains('activeSeat')),true);assert.equal(await page.evaluate(()=>worker===null&&hist.at(-1).log.length===1),true);
await localPlay();const localTwo=await snap();assert.equal(await page.evaluate(()=>hist.at(-1).log.length),2);
await page.locator('#undo').click();assert.equal(await snap(),localOne);assert.equal(await page.locator('#redo').isVisible(),true);await capture(page,{path:'previews/local-toolbar.png'});await page.locator('#undo').click();assert.equal(await snap(),localInitial);await page.locator('#redo').click();assert.equal(await snap(),localOne);await page.locator('#redo').click();assert.equal(await snap(),localTwo);assert.equal(await page.locator('#redo').isVisible(),true);assert.equal(await page.locator('#redo').isDisabled(),true);
await page.locator('#menuBtn').click();assert.equal(await page.locator('#actionModal').isVisible(),true);assert.equal(await page.locator('#actionButtons button').filter({hasText:/Undo|Redo/}).count(),0);await page.locator('#actionButtons button').filter({hasText:/^Save and exit$/}).click();
assert.equal(await page.locator('.homeNow').getAttribute('data-kind'),'saved');assert.equal(await page.locator('.homeNowMain strong').textContent(),'Continue');assert.match(await page.locator('.homeNowMain small').textContent(),/Brandubh · Two players · Move 3/i);
await page.reload();await openSaved(page,'brandubh','Two players');assert.equal(await snap(),localTwo);assert.equal(await page.evaluate(()=>opponent), 'local');assert.equal(await page.locator('#blackPlayerName').textContent(),'Alice');assert.equal(await page.locator('#whitePlayerName').textContent(),'Bob');assert.deepEqual(await page.evaluate(()=>players.map(p=>p.side)),[1,2]);
for(const k of ['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk']){await page.evaluate(k=>{mode=k;opponent='local';(ratedChoice=false,clearSave(mode,opponent),start())},k);await localPlay();await localPlay();assert.equal(await page.evaluate(()=>hist.at(-1).log.length),2);const rect=await page.locator('#board').boundingBox();assert(Math.abs(rect.width-rect.height)<2);assert(rect.y>=0&&rect.y+rect.height<=790);}
await page.setViewportSize({width:360,height:640});const fit=await page.evaluate(()=>{const a=$('localBlack').getBoundingClientRect(),b=$('board').getBoundingClientRect(),c=$('localWhite').getBoundingClientRect();return a.top>=-1&&a.bottom<=b.top&&b.bottom<=c.top&&c.bottom<=innerHeight+1});assert(fit);
console.log('Local two-player mode, nine variants, separate autosaves, single-turn history and compact layout OK');
for(const k of ['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk']){
 await page.evaluate(k=>{mode=k;opponent='local';(ratedChoice=false,clearSave(mode,opponent),start())},k);
 const actual=await page.evaluate(()=>({goals:document.querySelectorAll('#board .goal .squareIcon').length,expected:Array.from({length:e.L},(_,i)=>i).filter(e.goal).length,throne:document.querySelectorAll('#board .throneMark').length,hasThrone:e.restricted(e.T),king:document.querySelectorAll('#board .king .pieceIcon').length,officers:document.querySelectorAll('#board .commander .pieceIcon,#board .knight .pieceIcon').length,plainSpecials:[...document.querySelectorAll('#board .goal,#board .restricted')].every(s=>getComputedStyle(s).backgroundColor===getComputedStyle(document.querySelector('#board .sq:not(.goal):not(.restricted):not(.last):not(.sel):not(.cap)')).backgroundColor),ink:getComputedStyle(document.querySelector('#board .goal .squareIcon')).color}));
 assert.equal(actual.goals,actual.expected);assert.equal(actual.throne,Number(actual.hasThrone));assert.equal(actual.king,1);assert.equal(actual.officers,k==='berserk'?5:0);assert.equal(actual.plainSpecials,true);assert.equal(actual.ink,'rgb(116, 87, 56)');
 await capture(page,{path:'previews/royal-'+k+'.png'});
}
console.log('Royal board SVG symbols on ordinary checkerboard squares verified in all nine variants');

await page.setViewportSize({width:390,height:790});
await page.evaluate(()=>{clockChoice=0;mode='berserk';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start());const b=Array(e.L).fill(0);b[23]=5;b[24]=1;b[26]=1;b[60]=3;b[108]=1;hist=[{...e.start(),b,turn:2,keys:[b.join('')+'2']}];future=[];render()});
await page.locator('#board .sq').nth(23).click();await page.locator('#board .sq').nth(25).click();
assert(await page.locator('#finishChain').isVisible());assert.equal(await page.evaluate(()=>draft.join()),'23,25');assert.equal(await page.evaluate(()=>hist.at(-1).log.length),0);
await page.evaluate(()=>window.taflBack());assert.equal(await page.evaluate(()=>draft.join()),'23,25');await page.evaluate(()=>window.taflBack());
assert(await page.locator('#finishChain').isVisible());await page.locator('#board .sq').nth(27).click();await page.waitForFunction(()=>!busy);
assert.equal(await page.evaluate(()=>hist.at(-1).log.at(-1).m.join()),'23,25,27');assert.equal(await page.evaluate(()=>hist.at(-1).log.at(-1).cap),2);
await page.locator('#undo').click();assert.equal(await page.evaluate(()=>hist.at(-1).b[23]),5);await page.locator('#redo').click();assert.equal(await page.evaluate(()=>hist.at(-1).b[27]),5);
await page.locator('#undo').click();await page.locator('#board .sq').nth(23).click();await page.locator('#board .sq').nth(25).click();await page.locator('#finishChain').click();await page.waitForFunction(()=>!busy);
assert.equal(await page.evaluate(()=>hist.at(-1).log.at(-1).m.join()),'23,25');assert.equal(await page.evaluate(()=>hist.at(-1).turn),1);console.log('Berserk UI: jump, pause, continue, finish, undo and redo OK');


// Results are keyed per game, undo removes result, redo restores it once.
await page.evaluate(()=>{stop();mode='brandubh';opponent='local';e=Engine(mode);gameId=newGameId();const b=Array(e.L).fill(0);b[1]=3;b[24]=1;b[16]=2;const before={...e.start(),b,turn:2,keys:[b.join('')+'2']};hist=[before,e.record(before,[1,0])];future=[];persist();showGame();persist()});
assert.equal(await page.evaluate(()=>readResults().filter(x=>x.id===gameId).length),1);
await page.locator('#resultUndo').click();assert.equal(await page.evaluate(()=>readResults().filter(x=>x.id===gameId).length),0);
await page.locator('#redo').click();assert.equal(await page.evaluate(()=>readResults().filter(x=>x.id===gameId).length),1);
await page.evaluate(()=>{stop();gameId=newGameId();mode='tablut';opponent='ai';human=2;level=1;recordResult({win:2,why:'Король спасся',log:[1,2]});gameId=newGameId();mode='brandubh';human=1;level=0;recordResult({win:2,why:'Король спасся',log:[1]});menu()});
await page.locator('#statsBtn').click();assert(await page.locator('#profileOverview').isVisible());assert(await page.locator('#profileStatistics').isHidden());assert.equal(await page.locator('#profileRatingValue').textContent(),'800');assert.equal(await page.locator('#profilePuzzleRatingValue').count(),0);assert.equal(await page.locator('#profileActivityGrid .activityCell').count(),364);assert.equal(await page.locator('#profileAchievementPreview svg').count(),3);assert(await page.locator('#settingsBtn').isHidden());assert.equal(await page.locator('#brandHeader .badge').count(),0);assert.equal(await page.locator('#profileLocalLabel,#profileRatingStatus,#profileRatingNote').count(),0);assert.equal(await page.locator('#profileVariants .profileVariantRow').count(),4);assert(await page.locator('#profileVariants').isHidden());assert(await page.locator('#profileChart').isHidden());assert.equal(await page.locator('#profileRatingHistory .profileHistoryRow').count(),0);
assert.equal(await page.locator('#profileSince').count(),0);assert(await page.locator('.profileActivity #profileStreakSummary').isVisible());assert.equal(await page.locator('#statsSize option[value="5"]').count(),0);assert.deepEqual(await page.locator('#profileMetrics strong').allTextContents(),['800','3','0']);assert.deepEqual(await page.locator('#profileMetrics small').allTextContents(),['AI rating','Games','Puzzles solved']);assert(await page.locator('#profileActivityGrid [aria-current=date]').evaluate(el=>Number(el.dataset.intensity)>0&&getComputedStyle(el).backgroundColor!=='rgba(0, 0, 0, 0)'));assert(await page.locator('#profileActivityGrid [aria-current=date]').evaluate(el=>el.getBoundingClientRect().right+2<=document.querySelector('#profileActivityScroll').getBoundingClientRect().right));
const profileId=await page.evaluate(()=>localProfile.id);assert.equal(await page.evaluate(()=>localProfile.ratingBase),800);const resultSnapshot=await page.evaluate(()=>localStorage.getItem(RESULTS)),guestName=await page.locator('#profileName').textContent();assert.match(guestName,/^Player #\d{6}$/);await page.locator('#profileQuickEdit').click();assert(await page.locator('#guestSignInCard').isVisible());assert(await page.locator('#settingsProfile').isHidden());assert(await page.locator('#settingsPrivacy').isVisible());await page.locator('#closeSettings').click();assert(await page.locator('#profileOverview').isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem(RESULTS)),resultSnapshot);await capture(page,{path:'previews/profile.png'});await page.locator('#profileStatsTab').click();assert(await page.locator('#profileStatistics').isVisible());
const originalProfileTheme=await page.evaluate(()=>document.documentElement.dataset.theme);
for(const theme of ['light','dark']){
 await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
 for(const selector of ['.profileTabs']){
  const rendered=await page.locator(selector).evaluate(group=>{
   const active=group.querySelector('[aria-selected=true],[aria-pressed=true]'),inactive=group.querySelector('[aria-selected=false],[aria-pressed=false]'),p=getComputedStyle(group,'::before');
   return {active:getComputedStyle(active).backgroundColor,inactive:getComputedStyle(inactive).backgroundColor,pill:p.backgroundColor,width:parseFloat(p.width),height:parseFloat(p.height),activeColor:getComputedStyle(active).color,inactiveColor:getComputedStyle(inactive).color};
  });
  assert.equal(rendered.active,'rgba(0, 0, 0, 0)',selector+' active button must not cover indicator');
  assert.equal(rendered.inactive,'rgba(0, 0, 0, 0)',selector+' inactive button must be transparent');
  assert.notEqual(rendered.pill,'rgba(0, 0, 0, 0)');assert(rendered.width>0&&rendered.height>0);assert.notEqual(rendered.activeColor,rendered.inactiveColor);
 }
 assert(await page.locator('#statsFilters .settingsLine').evaluateAll(rows=>rows.every(row=>getComputedStyle(row).borderBottomWidth==='0px')));
}
await page.evaluate(theme=>document.documentElement.dataset.theme=theme,originalProfileTheme);
assert(await page.locator('#statsFiltersModal').isHidden());await page.locator('#statsFiltersOpen').click();for(const id of ['statsVariant','statsSide','statsLevel','statsSize']){assert(await page.locator('#'+id).isHidden());assert(await page.locator('#'+id+'Picker').isVisible());assert.equal(await page.locator('#'+id+'Picker').getAttribute('aria-haspopup'),'dialog')}await page.locator('#statsFiltersDone').click();assert.deepEqual(await page.locator('#statsAi strong').allTextContents(),['2','1','1','0','50%']);assert.deepEqual(await page.locator('#statsLocal strong').allTextContents(),['1','0','1','0']);
await chooseSetting('statsVariant','tablut');assert.deepEqual(await page.locator('#statsAi strong').allTextContents(),['1','1','0','0','100%']);
await chooseSetting('statsVariant','all');await chooseSetting('statsSide','1');assert.deepEqual(await page.locator('#statsAi strong').allTextContents(),['1','0','1','0','0%']);await chooseSetting('statsSide','all');
await chooseSetting('statsLevel','1');assert.deepEqual(await page.locator('#statsAi strong').allTextContents(),['1','1','0','0','100%']);await chooseSetting('statsLevel','all');
await capture(page,{path:'previews/statistics.png'});await page.locator('#statsBack').click();await page.reload();await page.locator('#statsBtn').click();assert.equal(await page.locator('#profileName').textContent(),guestName);assert.equal(await page.evaluate(()=>localProfile.id),profileId);await page.locator('#profileStatsTab').click();assert.deepEqual(await page.locator('#statsAi strong').allTextContents(),['2','1','1','0','50%']);assert.equal(await page.locator('.recentGame').count(),2);await page.locator('#profileRecentModes [data-kind=local]').click();assert.equal(await page.locator('.recentGame').count(),1);await page.locator('#statsBack').click();
console.log('Statistics filters, separate local record, undo/redo idempotency and reload OK');
// Rated match lifecycle: score exactly once; undo and redo are unavailable.
await page.evaluate(()=>{stop();mode='brandubh';opponent='ai';human=2;level=1;gameId=newGameId();ratedChoice=true;e=Engine(mode);beginRatedMatch();const b=Array(e.L).fill(0);b[1]=3;b[24]=1;const before={...e.start(),b,turn:2,keys:[b.join('')+'2']};hist=[before,e.record(before,[1,0])];future=[];persist();showGame();persist()});
assert.equal(await page.evaluate(()=>ratingSummary(readResults()).count),1);assert.equal(await page.evaluate(()=>ratingSummary(readResults()).value),815);assert(await page.locator('#resultRating').isVisible());assert.equal(await page.locator('#resultRatingDelta').textContent(),'+15');assert.equal(await page.locator('#resultVariantRatingAfter').textContent(),'815');assert.equal(await page.locator('#resultVariantRatingDelta').textContent(),'+15');
assert(await page.locator('#resultUndo').isHidden());assert(await page.locator('#moveControls').isHidden());await page.evaluate(()=>{undoMove();redoMove()});assert.equal(await page.evaluate(()=>ratingSummary(readResults()).value),815);assert.equal(await page.locator('#profileRatingNumber').textContent(),'815');assert.equal(await page.evaluate(()=>adaptiveOpponent(readResults(),'brandubh').strength),800);
await page.evaluate(()=>{const rows=readResults().filter(r=>r.id!==gameId);localStorage.setItem(RESULTS,JSON.stringify(rows));menu()});
// Rated choice is available only for built-in AI games, and persists across app reloads.
await page.evaluate(()=>{setup('brandubh');opponent='ai';human=1;level=1;updateMenu()});assert(await page.locator('#ratedPanel').isVisible());assert(await page.locator('#ratedChoice').isChecked());assert.equal(await page.locator('#ratedChoice').getAttribute('role'),'switch');assert.equal(await page.locator('#ratedChoice').getAttribute('aria-labelledby'),'ratedChoiceLabel');
assert(await page.locator('#levelPanel').isHidden());assert.equal(await page.locator('#matchedOpponent').count(),0);assert.equal(await page.evaluate(()=>adaptiveOpponent(readResults(),'brandubh',7).strength),600);await page.locator('#ratedChoice').uncheck();assert(await page.locator('#levelPanel').isVisible());
await page.locator('#ratedChoiceLabel').click();assert(await page.locator('#ratedChoice').isChecked());assert(await page.locator('#levelPanel').isHidden());
await page.locator('#opponents [data-value="local"]').click();assert(await page.locator('#ratedPanel').isHidden());
await page.locator('#opponents [data-value="ai"]').click();await page.evaluate(()=>{human=1;start()});
const savedRating=await page.evaluate(()=>readSave('brandubh','ai').rating);assert.equal(savedRating.bot,600);assert.equal(savedRating.strength,600);
await page.evaluate(()=>menu());await page.reload();await page.evaluate(()=>resume('brandubh','ai'));assert.deepEqual(await page.evaluate(()=>matchRating),savedRating);assert(await page.locator('#moveControls').isHidden());assert.equal(await page.evaluate(()=>historyAllowed()),false);
await page.evaluate(()=>{clearSave();menu()});
console.log('Rated game, result display, duplicate prevention, locked undo/redo, matchmaking and resume passed');
// Upgrade an existing pre-0.16.11 profile, then restore the fresh test profile.
const migrationBackup=await page.evaluate(()=>({profile:localStorage.getItem(PROFILE_KEY),results:localStorage.getItem(RESULTS)}));
await page.evaluate(()=>{const p={...localProfile};delete p.ratingBase;localStorage.setItem(PROFILE_KEY,JSON.stringify(p));const row={id:'legacy-rating-upgrade',mode:'brandubh',opponent:'ai',human:2,level:1,win:2};row.rating=makeMatchRating(row.id,row.mode,row.opponent,row.human,row.level,true);localStorage.setItem(RESULTS,JSON.stringify([row]))});
await page.reload();assert.equal(await page.evaluate(()=>localProfile.ratingBase),1000);assert.equal(await page.evaluate(()=>ratingSummary(readResults()).value),1049);assert.equal(await page.locator('#profileRatingNumber').textContent(),'1049');
await page.evaluate(b=>{localStorage.setItem(PROFILE_KEY,b.profile);if(b.results===null)localStorage.removeItem(RESULTS);else localStorage.setItem(RESULTS,b.results)},migrationBackup);await page.reload();assert.equal(await page.evaluate(()=>localProfile.ratingBase),800);
console.log('Existing profile migration and fresh profile persistence passed');
const progressBackup=await page.evaluate(()=>localStorage.getItem(RESULTS));
await page.evaluate(()=>{const rows=readResults();for(let i=0;i<26;i++){const mode=i%2?'brandubh':'tablut',id='progress-fixture-'+i;rows.push({id,mode,opponent:'ai',human:2,level:1,win:i%3?2:1,moves:10,why:'Король спасся',at:Date.now()+i,rating:makeMatchRating(id,mode,'ai',2,1,true)})}localStorage.setItem(RESULTS,JSON.stringify(rows));$('statsBtn').click()});
await page.locator('#profileStatsTab').click();assert(await page.locator('#profileChart').isVisible());assert.equal(await page.locator('#profileRatingGraph .profileGraphLine').count(),1);assert.equal(await page.locator('#statsRecent .recentGame').count(),5);assert.equal(await page.locator('#profileVariants [data-rating-variant="brandubh"] small').textContent(),'13 games');
await page.locator('#profileChartRanges [data-range="all"]').click();assert.equal(await page.locator('#profileChartStart').textContent(),'Game 0');await page.locator('#profileRatingGraph').focus();await page.keyboard.press('Home');assert.equal(await page.locator('#profileRatingGraph').getAttribute('aria-valuenow'),'0');await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#profileRatingGraph').getAttribute('aria-valuenow'),'1');assert.match(await page.locator('#profileGraphSelection').textContent(),/^Game 1:/);await page.locator('#profileRatingGraph').click();assert.equal(await page.locator('#profileRatingGraph').evaluate(el=>getComputedStyle(el).outlineStyle),'none');
await page.locator('#statsRecentMore').click();assert(await page.locator('#profileFullHistory').isVisible());assert(await page.locator('#profileMainScroll').isHidden());assert.equal(await page.locator('#profileFullHistoryList .recentGame').count(),20);await page.locator('#profileFullHistoryMore').click();assert.equal(await page.locator('#profileFullHistoryList .recentGame').count(),28);await page.locator('#statsBack').click();assert(await page.locator('#profileStatistics').isVisible());assert.equal(await page.locator('#statsRecent .recentGame').count(),5);await page.locator('#profileRecentModes [data-kind=online]').click();assert.equal(await page.locator('#profileRecentModes [data-kind=online]').getAttribute('aria-pressed'),'true');await page.locator('#profileRecentModes [data-kind=offline]').click();assert.equal(await page.locator('#statsRecent .recentGame').count(),5);
await page.locator('#profileVariants [data-rating-variant="brandubh"]').click();assert.equal(await page.locator('#statsVariant').inputValue(),'brandubh');await chooseSetting('statsVariant','all');
await capture(page,{path:'previews/rating-progress.png'});await page.locator('#statsBack').click();
await page.evaluate(raw=>{localStorage.setItem(RESULTS,raw);renderStreak()},progressBackup);

// Chess clocks: AI selected by default, clock off by default, equal independent budgets, switching, no
// reset by selection, no animation charge, timeout, saved remaining time.
await page.setViewportSize({width:390,height:790});
await openOptions(page,'brandubh');
assert.equal(await page.locator('#clockPanel').isVisible(),true);assert.equal(await page.locator('#clockChoices [data-value="0"]').getAttribute('aria-pressed'),'true');
await page.locator('#opponents [data-value="local"]').click();
assert.equal(await page.locator('#clockPanel').isVisible(),true);await page.locator('#clockChoices [data-value="5"]').click();await capture(page,{path:'previews/clock-setup.png'});
await page.evaluate(()=>{clockChoice=5;mode='brandubh';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start())});
assert.equal(await page.locator('#blackLocalClock').isVisible(),true);assert.equal(await page.locator('#undo').isVisible(),true);assert.equal(await page.locator('#undo').isDisabled(),true);assert.equal(await page.evaluate(()=>clockSide),1);
const beforeClocks=await page.evaluate(()=>clockSnapshot().remaining);
assert(beforeClocks[1]<=300000&&beforeClocks[1]>298000);assert.equal(beforeClocks[2],300000);
await page.evaluate(()=>{clockStarted-=62000});await localPlay();
const afterBlack=await page.evaluate(()=>clockSnapshot().remaining);
assert(afterBlack[1]<239000&&afterBlack[1]>235000);assert(afterBlack[2]>298000);assert.equal(await page.evaluate(()=>clockSide),2);
await page.evaluate(()=>{clockStarted-=20000});await localPlay();
const afterWhite=await page.evaluate(()=>clockSnapshot().remaining);assert(afterWhite[2]<281000&&afterWhite[2]>277000);assert(afterWhite[1]<=afterBlack[1]&&afterWhite[1]>afterBlack[1]-2000);
await capture(page,{path:'previews/local-clock.png'});
await page.locator('#menuBtn').click();await page.locator('#actionButtons button').filter({hasText:/^Save and exit$/}).click();
const savedClock=await page.evaluate(()=>readSave('brandubh','local').clock);assert.equal(savedClock.limit,5);
await page.reload();await openSaved(page,'brandubh','Two players');
const restored=await page.evaluate(()=>clockSnapshot().remaining);assert.equal(restored[2],savedClock.remaining[2]);assert(restored[1]<=savedClock.remaining[1]&&restored[1]>savedClock.remaining[1]-2000);
await page.evaluate(()=>{clockStarted-=400000;clockCheck()});
assert.equal(await page.evaluate(()=>hist.at(-1).win),2);assert.equal(await page.evaluate(()=>hist.at(-1).why),'Время вышло');assert.equal(await page.locator('#blackLocalClock').textContent(),'0:00');assert.equal(await page.evaluate(()=>clockSide),0);
assert.equal(await page.evaluate(()=>readResults().filter(r=>r.id===gameId&&r.win===2&&r.clockMinutes===5).length),1);
assert.equal(await page.evaluate(()=>readSave('brandubh','local')),null);
await page.evaluate(()=>{clockChoice=10;mode='brandubh';opponent='ai';human=1;level=0;(ratedChoice=false,clearSave(mode,opponent),start())});
assert.equal(await page.locator('#blackAiClock').isVisible(),true);assert.equal(await page.evaluate(()=>clockSide),1);
await page.evaluate(()=>{clockStarted-=610000;clockCheck()});assert.equal(await page.evaluate(()=>hist.at(-1).win),2);assert.equal(await page.evaluate(()=>hist.at(-1).why),'Время вышло');
await page.evaluate(()=>{clockChoice=20;mode='brandubh';opponent='ai';human=2;level=0;(ratedChoice=false,clearSave(mode,opponent),start())});
await page.waitForFunction(()=>!busy&&clockSide===2);const aiClocks=await page.evaluate(()=>clockSnapshot().remaining);assert(aiClocks[1]<1200000&&aiClocks[1]>1190000);assert(aiClocks[2]>1198000);
await capture(page,{path:'previews/ai-clock.png'});
await page.evaluate(()=>{clockSuspend()});assert.equal(await page.evaluate(()=>clockStarted),null);
await page.evaluate(()=>{clockStart(2)});assert.equal(await page.evaluate(()=>clockSide),2);
await page.evaluate(()=>{clockChoice=0;mode='brandubh';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start())});assert.equal(await page.locator('#blackLocalClock').isHidden(),true);assert.equal(await page.locator('#undo').isVisible(),true);
console.log('Independent chess clocks, alternating turns, persistence, timeout, AI and local play OK');

// Native Back delegates to this same handler. Pause survives rules/history
// and background visibility changes; no stale worker can commit while paused.
await page.evaluate(()=>{clockChoice=5;mode='brandubh';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start());clockStarted-=12000;window.taflBack()});
assert.equal(await page.locator('#actionModal').isVisible(),true);assert.equal(await page.locator('#menuBtn').getAttribute('aria-label'),'Pause');
const pausedTime=await page.evaluate(()=>clockSnapshot().remaining);
assert.equal(await page.evaluate(()=>matchPaused&&clockSide===0&&clockStarted===null),true);
await page.waitForTimeout(350);assert.deepEqual(await page.evaluate(()=>clockSnapshot().remaining),pausedTime);
await page.evaluate(()=>{clockReady();document.dispatchEvent(new Event('visibilitychange'))});assert.deepEqual(await page.evaluate(()=>clockSnapshot().remaining),pausedTime);
await capture(page,{path:'previews/pause-menu.png'});
await page.evaluate(()=>window.taflBack());assert.equal(await page.locator('#actionModal').isHidden(),true);assert.equal(await page.evaluate(()=>!matchPaused&&clockSide===1&&clockStarted!==null),true);
await page.waitForTimeout(200);assert((await page.evaluate(()=>clockLeft(1)))<pausedTime[1]);assert.equal(await page.evaluate(()=>clockLeft(2)),pausedTime[2]);
// Rules and the move list sit under the board; both freeze the clock and return to the match.
for(const [tool,layer] of [['#matchRules','#guidePage'],['#matchLog','#historyModal']]){
 await page.locator(tool).click();await page.locator(layer).waitFor();assert.equal(await page.evaluate(()=>matchPaused&&clockSide===0),true);
 const frozen=await page.evaluate(()=>clockSnapshot().remaining);await page.waitForTimeout(200);assert.deepEqual(await page.evaluate(()=>clockSnapshot().remaining),frozen);
 await page.evaluate(()=>window.taflBack());assert(await page.locator(layer).isHidden());assert(await page.locator('#actionModal').isHidden());assert.equal(await page.evaluate(()=>!matchPaused&&clockSide===1),true);
}
await page.locator('#menuBtn').click();assert.equal(await page.evaluate(()=>matchPaused),true);
await page.locator('#actionButtons button').filter({hasText:/^Resume$/}).click();assert.equal(await page.evaluate(()=>!matchPaused),true);
await page.evaluate(()=>{clockChoice=5;mode='brandubh';opponent='ai';human=2;level=0;(ratedChoice=false,clearSave(mode,opponent),start());window.taflBack()});
assert.equal(await page.evaluate(()=>matchPaused&&worker===null&&hist.at(-1).log.length===0),true);
const botPaused=await page.evaluate(()=>clockSnapshot().remaining);await page.waitForTimeout(500);
assert.equal(await page.evaluate(()=>hist.at(-1).log.length),0);assert.deepEqual(await page.evaluate(()=>clockSnapshot().remaining),botPaused);
await page.evaluate(()=>window.taflBack());await page.waitForFunction(()=>!busy&&clockSide===2);
assert.equal(await page.evaluate(()=>hist.at(-1).log.length),1);
await page.evaluate(()=>{clockChoice=0;mode='brandubh';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start());window.taflBack()});assert.equal(await page.evaluate(()=>matchPaused),true);await page.evaluate(()=>window.taflBack());assert.equal(await page.evaluate(()=>!matchPaused),true);
await page.evaluate(()=>menu());await page.evaluate(()=>window.taflBack());assert.equal(await page.locator('#settingsModal').isHidden(),true);
await page.evaluate(()=>setup('brandubh'));assert.equal(await page.locator('#setupStage').isVisible(),true);await page.evaluate(()=>window.taflBack());assert.equal(await page.locator('#setupStage').isHidden(),true);assert.equal(await page.locator('#homeStage').isVisible(),true);

// Both modes use exactly the same ordered pause actions.
for(const kind of ['local','ai']){
 await page.evaluate(kind=>{clockChoice=5;mode='brandubh';opponent=kind;human=1;(ratedChoice=false,clearSave(mode,opponent),start());window.taflBack()},kind);
 assert.deepEqual(await page.locator('#actionButtons button').allTextContents(),['Resume','Restart','Save and exit','Exit without saving']);
 assert.equal(await page.locator('#actionButtons button').first().getAttribute('class'),'primary');
 const remaining=await page.evaluate(()=>clockSnapshot().remaining);
 await page.locator('#actionButtons button').filter({hasText:/^Restart$/}).click();
 await page.evaluate(()=>window.taflBack());
 assert.deepEqual(await page.locator('#actionButtons button').allTextContents(),['Resume','Restart','Save and exit','Exit without saving']);
 assert.deepEqual(await page.evaluate(()=>clockSnapshot().remaining),remaining);
 await page.locator('#actionButtons button').filter({hasText:/^Resume$/}).click();
 assert.equal(await page.evaluate(()=>matchPaused),false);
}
// The arrow leaves at once: the match is saved and offered on the home screen.
await page.evaluate(()=>{clockChoice=0;mode='tablut';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start())});const leftId=await page.evaluate(()=>gameId);
await page.locator('#matchBack').click();assert(await page.locator('#actionModal').isHidden());assert(await page.locator('#homeStage').isVisible());assert.equal(await page.evaluate(()=>savedGames()[0].gameId),leftId);
await page.locator('.homeNowMain').click();assert.equal(await page.evaluate(()=>gameId),leftId);await page.evaluate(()=>{clearSave();menu()});
console.log('Pause menu, Back routing, frozen clocks, match tools, exit with autosave, cancelled AI worker and menu order OK');

// UI polish regression: picker dimensions, custom selection, Back,
 // setup header, conditional controls and pause-only game log.
await page.evaluate(()=>{menu();$('settingsBtn').click()});
const langRect=await page.locator('#languagePicker').boundingBox(),themeRect=await page.locator('#themeSelectPicker').boundingBox();
assert.equal(langRect.width,themeRect.width);assert.equal(langRect.height,themeRect.height);
assert.equal(await page.locator('#language').isHidden(),true);assert.equal(await page.locator('#themeSelect').isHidden(),true);
await page.locator('#languagePicker').click();assert.equal(await page.locator('#pickerModal').isVisible(),true);
assert.equal(await page.locator('#pickerOptions button[aria-pressed=true]').getAttribute('data-value'),'en');
await capture(page,{path:'previews/language-picker.png'});await page.evaluate(()=>window.taflBack());
assert.equal(await page.locator('#pickerModal').isHidden(),true);assert.equal(await page.locator('#settingsModal').isVisible(),true);
await chooseSetting('themeSelect','dark');await page.locator('#themeSelectPicker').click();await capture(page,{path:'previews/dark-picker.png'});await page.locator('#pickerClose').click();
await chooseSetting('themeSelect','light');await page.locator('#closeSettings').click();
await page.evaluate(()=>setup('brandubh'));
assert.equal(await page.locator('#homeStage').evaluate(el=>el.inert),true);assert.equal(await page.locator('#clockPanel').isVisible(),true);
assert.equal(await page.locator('#howToPlay').textContent(),'Rules');assert.equal(await page.locator('#setupActions button').count(),1);
const titleBox=await page.locator('.setupHead').boundingBox(),rulesBox=await page.locator('#howToPlay').boundingBox();assert(rulesBox.x>titleBox.x+titleBox.width/2);assert(rulesBox.y>=titleBox.y-1&&rulesBox.y+rulesBox.height<=titleBox.y+titleBox.height+1);
await page.locator('#opponents [data-value="ai"]').click();assert.equal(await page.locator('#clockPanel').isVisible(),true);
await capture(page,{path:'previews/setup-polished.png'});
await page.locator('#setupBack').click();assert.equal(await page.locator('#setupStage').isHidden(),true);assert.equal(await page.locator('#homeStage').evaluate(el=>el.inert),false);assert.equal(await page.locator('#brandHeader').isVisible(),true);
await page.evaluate(()=>{clockChoice=0;mode='brandubh';opponent='ai';human=1;(ratedChoice=false,clearSave(mode,opponent),start())});
assert.equal(await page.locator('#historyBtn').count(),0);assert.equal(await page.locator('#gameActions').isHidden(),true);assert.equal(await page.locator('#matchTools #undo').isVisible(),true);assert.equal(await page.locator('#resultLog').isHidden(),true);
await page.locator('#menuBtn').click();assert.equal(await page.locator('#closeAction').isHidden(),true);assert.equal(await page.locator('#actionText').isHidden(),true);
await capture(page,{path:'previews/pause-polished.png'});await page.locator('#actionButtons button').filter({hasText:/^Restart$/}).click();
assert.equal(await page.locator('#actionText').isVisible(),true);await page.evaluate(()=>window.taflBack());assert.equal(await page.locator('#actionText').isHidden(),true);
console.log('Custom pickers, aligned fields, conditional time control, compact setup and clean pause UI OK');

// Bottom controls for live and completed games, including all result kinds.
for(const kind of ['ai','local']){
 await page.setViewportSize({width:360,height:640});
 await page.evaluate(kind=>{clockChoice=0;mode='brandubh';opponent=kind;human=2;(ratedChoice=false,clearSave(mode,opponent),start());stop();e=Engine(mode);const b=Array(e.L).fill(0);b[1]=3;b[24]=1;b[16]=2;const before={...e.start(),b,turn:2,keys:[b.join('')+'2']};hist=[before];future=[];persist();render()},kind);
 assert.equal(await page.locator('.gameTop #undo').count(),0);
 assert.equal(await page.locator('#moveControls #undo').isVisible(),true);
 assert.equal(await page.locator('#resultLog').isHidden(),true);
 const board=await page.locator('#board').boundingBox(),undo=await page.locator('#undo').boundingBox();assert(undo.y>=board.y+board.height);
 await page.evaluate(()=>{hist.push(e.record(hist.at(-1),[1,0]));persist();render()});
 for(const win of [2,1,3]){
  await page.evaluate(win=>{hist[hist.length-1]={...hist.at(-1),win};persist();render()},win);
  assert.equal(await page.locator('#resultLog').isVisible(),true);
  assert.equal(await page.locator('#resultUndo').isVisible(),true);assert.equal(await page.locator('#resultUndo').isEnabled(),true);assert.equal(await page.locator('#redo').isDisabled(),true);
  assert.equal(await page.locator('#newGameAction').isVisible(),true);assert.equal(await page.locator('#menuGameAction').isVisible(),true);
 }
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.copiedGame=v}}));await page.locator('#resultLog').click();assert(await page.evaluate(()=>window.copiedGame===historyText()&&$('historyModal').hidden));await page.locator('#matchReview').click();await page.locator('.matchReviewSheet').waitFor();await page.locator('.matchReviewSheet header button:last-child').click();await page.evaluate(()=>delete navigator.clipboard);assert(await page.locator('#resultModal').isVisible());
 await capture(page,{path:'previews/'+kind+'-result-controls.png'});
 await page.locator('#resultClose').click();assert(await page.locator('#resultModal').isHidden());assert(await page.locator('#resultReopenLabel').isVisible());assert(await page.locator('#menuBtn .pauseGlyph').isHidden());await page.evaluate(()=>render());assert(await page.locator('#resultModal').isHidden());await page.locator('#menuBtn').click();assert(await page.locator('#resultModal').isVisible());await page.evaluate(()=>window.taflBack());assert(await page.locator('#resultModal').isHidden());await page.locator('#menuBtn').click();assert(await page.locator('#resultModal').isVisible());
 await page.locator('#resultUndo').click();assert.equal(await page.evaluate(()=>hist.at(-1).win),0);assert(await page.locator('#resultReopenLabel').isHidden());assert(await page.locator('#menuBtn .pauseGlyph').isVisible());assert.equal(await page.locator('#resultLog').isHidden(),true);assert.equal(await page.locator('#redo').isVisible(),true);
 await page.locator('#redo').click();assert.equal(await page.locator('#resultLog').isVisible(),true);assert.equal(await page.locator('#redo').isDisabled(),true);
 if(kind==='local'){const rect=await page.locator('#resultModal').boundingBox();assert(rect.y+rect.height<=640+1)}
}
await page.evaluate(()=>{clockChoice=5;mode='brandubh';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start())});
assert.equal(await page.locator('#matchTools').isVisible(),true);
{await page.evaluate(()=>{$('finishChain').hidden=false});const chain=await page.locator('#finishChain').boundingBox(),tools=await page.locator('#matchTools').boundingBox();assert(chain&&chain.height>=40&&chain.y+chain.height<=tools.y+1&&tools.y+tools.height<=641,'chain button fits above the tools '+JSON.stringify([chain,tools]));await page.evaluate(()=>render())}
await page.evaluate(()=>{clockStarted-=400000;clockCheck()});
assert.equal(await page.locator('#resultUndo').isVisible(),true);assert.equal(await page.locator('#resultUndo').isEnabled(),true);assert.equal(await page.locator('#resultLog').isVisible(),true);
console.log('Bottom undo/redo, result-only log, result undo/redo and timed-game restrictions OK');

for(const locale of ['en','es','ru']){
 for(const humanSide of [1,2]){
  await page.evaluate(({locale,humanSide})=>{lang=locale;applyLanguage();clockChoice=0;mode='brandubh';opponent='ai';human=humanSide;(ratedChoice=false,clearSave(mode,opponent),start());stop();render()},{locale,humanSide});
  assert.equal(await page.locator('#title').textContent(),'Brandubh');
  const a=await page.locator('#undo').boundingBox(),b=await page.locator('#redo').boundingBox(),s=await page.locator('#aiBottom').boundingBox();
  assert(a&&b&&s&&Math.abs(a.y-b.y)<1&&a.y>=s.y+s.height-1&&a.y+a.height<=page.viewportSize().height+1);assert(await page.locator('#status').isHidden());
  assert.equal(await page.locator('#redo').isDisabled(),true);
  const black=await page.locator('#blackCard').boundingBox(),white=await page.locator('#whiteCard').boundingBox(),bc=await page.locator('#bc').boundingBox(),wc=await page.locator('#wc').boundingBox();
  const board=await page.locator('#boardWrap').boundingBox(),top=humanSide===1?white:black,bottom=humanSide===1?black:white;
  assert(Math.abs(black.height-white.height)<1&&top.y+top.height<=board.y+1&&bottom.y>=board.y+board.height-1);
  assert(top.height<=54&&bottom.height<=54&&Math.abs(black.x-white.x)<1);
  assert(await page.locator(humanSide===1?'#blackMeta':'#whiteMeta').isHidden());
  assert(await page.locator('#blackAiClock').isHidden());assert(await page.locator('#whiteAiClock').isHidden());
  await page.evaluate(()=>{future=[hist.at(-1)];render()});
  const after=await page.locator('#undo').boundingBox();assert.equal(after.x,a.x);assert.equal(after.y,a.y);
 }
}
await page.evaluate(()=>{lang='en';applyLanguage();clockChoice=0;mode='brandubh';opponent='ai';human=2;(ratedChoice=false,clearSave(mode,opponent),start());stop();render()});
await capture(page,{path:'previews/aligned-game.png'});
console.log('Stable undo/redo positions, left title, bottom status and compact localized player rows on correct sides of board OK');

await page.evaluate(()=>{menu();setup('brandubh')});
await page.locator('#opponents [data-value="ai"]').click();
await page.locator('#ratedChoice').uncheck();assert.equal(await page.locator('#levels button').count(),4);
await page.locator('#levels [data-value="3"]').click();
assert.equal(await page.evaluate(()=>level),3);
assert.match(await page.locator('#levels [data-value="3"]').textContent(),/^Impossible(?:2200)?$/);
await page.evaluate(()=>{clockChoice=0;human=1;(ratedChoice=false,clearSave(mode,opponent),start());stop();persist();render()});
assert.equal(await page.evaluate(()=>readSave('brandubh','ai').level),3);
assert.equal(await page.locator('#whiteLabel').textContent(),'AI 1450');assert(await page.locator('#whiteMeta').isHidden());
await page.evaluate(()=>menu());await page.evaluate(()=>resume('brandubh','ai'));assert.equal(await page.evaluate(()=>level),3);
await page.evaluate(()=>{menu();$('statsBtn').click()});await page.locator('#profileStatsTab').click();assert.equal(await page.locator('#statsLevel option[value="3"]').textContent(),'Impossible');
await page.locator('#statsBack').click();
console.log('Impossible selection, saved match, player card and statistics filter OK');
// Board-first layout at phone widths, in both themes, all three board sizes,
 // both player colors and with/without clocks. No clocks when disabled.
for(const theme of ['light','dark']){
 for(const [modeName,width,height] of [['brandubh',320,600],['tablut',390,844],['berserk',360,640]]){
  for(const humanSide of [1,2]){
   await page.setViewportSize({width,height});
   await page.evaluate(({modeName,humanSide,theme})=>{document.documentElement.dataset.theme=theme;clockChoice=5;mode=modeName;opponent='ai';human=humanSide;level=3;(ratedChoice=false,clearSave(mode,opponent),start());stop();render()},{modeName,humanSide,theme});
   const fit=await page.evaluate(()=>{const top=$('aiTop').getBoundingClientRect(),bottom=$('aiBottom').getBoundingClientRect(),board=$('boardWrap').getBoundingClientRect(),controls=$('matchTools').getBoundingClientRect(),buttons=[...$('matchTools').querySelectorAll('button')].map(b=>b.getBoundingClientRect());return {top:top.bottom<=board.top+1,bottom:bottom.top>=board.bottom-1,controls:controls.top>=bottom.bottom-1&&controls.bottom<=innerHeight+1&&buttons.length===4&&buttons.every(b=>b.height>=44&&b.width>=44&&b.right<=innerWidth),wide:document.documentElement.scrollWidth<=innerWidth+1,visible:bottom.bottom<=innerHeight+1,clock:[...document.querySelectorAll('.aiSeat .aiClock')].every(x=>!x.hidden&&x.getBoundingClientRect().width<80&&Math.abs(x.getBoundingClientRect().top-x.parentElement.getBoundingClientRect().top)<3),side:$('aiBottom').firstElementChild.id}});
   assert(fit.top&&fit.bottom&&fit.controls&&fit.wide&&fit.visible&&fit.clock,JSON.stringify(fit));assert.equal(fit.side,humanSide===1?'blackCard':'whiteCard');
   await capture(page,{path:'previews/compact-'+theme+'-'+modeName+'-'+humanSide+'.png'});
  }
 }
}
await page.evaluate(()=>{clockChoice=5;mode='tablut';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start());stop();render()});
assert.equal(await page.locator('#blackLocalCount').textContent(),'16/16');assert.equal(await page.locator('#whiteLocalCount').textContent(),'8/8');assert(await page.locator('#aiTop').isHidden());
console.log('Compact match rows: light/dark, 320/360/390px, all board sizes, both colors, timer pills, local counts OK');
// Balanced board layout, safe areas, stable position during selection.
for(const [width,height,topInset,bottomInset] of [[393,877,44,24],[390,844,24,24],[320,600,24,24],[360,640,24,24],[844,390,0,0]]){
 await page.setViewportSize({width,height});
 for(const variant of ['brandubh','tablut','berserk']){
  for(const theme of ['light','dark']){
   await page.evaluate(({variant,theme,topInset,bottomInset})=>{document.documentElement.dataset.theme=theme;document.documentElement.style.setProperty('--tafl-top',topInset+'px');document.documentElement.style.setProperty('--tafl-bottom',bottomInset+'px');document.body.style.paddingTop=topInset+'px';document.body.style.paddingBottom=bottomInset+'px';mode=variant;opponent='ai';human=1;clockChoice=5;level=0;(ratedChoice=false,clearSave(mode,opponent),start());stop();render()},{variant,theme,topInset,bottomInset});
   const rect=await page.evaluate(()=>{const b=$('board').getBoundingClientRect(),t=$('aiTop').getBoundingClientRect(),p=$('aiBottom').getBoundingClientRect(),a=$('matchTools').getBoundingClientRect(),head=document.querySelector('.gameTop').getBoundingClientRect(),portrait=innerWidth<innerHeight;return {middle:portrait?(head.bottom+a.top)/2:null,tools:a.bottom<=innerHeight-parseFloat(document.body.style.paddingBottom)+1&&(!portrait||a.top>=p.bottom-1),center:(b.top+b.bottom)/2,top:b.top,width:b.width,fit:t.bottom<=b.top&&p.top>=b.bottom&&p.bottom<=innerHeight+1,horizontal:document.documentElement.scrollWidth<=innerWidth+1}});
   assert(rect.fit&&rect.horizontal&&rect.tools,JSON.stringify({width,height,variant,...rect}));assert(Math.abs(rect.center-(rect.middle??(height+topInset-bottomInset)/2))<22,JSON.stringify(rect));
   await page.evaluate(()=>{sel=e.moves(hist.at(-1).b,human)[0][0];render()});
   const selected=await page.locator('#board').boundingBox();assert(Math.abs(selected.y-rect.top)<1&&Math.abs(selected.width-rect.width)<1);
   await capture(page,{path:'previews/centered-'+width+'-'+height+'-'+variant+'-'+theme+'.png'});
  }
 }
}
await page.evaluate(()=>{document.documentElement.style.removeProperty('--tafl-top');document.documentElement.style.removeProperty('--tafl-bottom');document.body.style.paddingTop='';document.body.style.paddingBottom='';});
console.log('Centered board, safe-area insets, compact screens, landscape and stable selection verified');
for(const [width,height] of [[320,600],[320,568],[844,390],[640,360]]){
 await page.setViewportSize({width,height});
 for(const locale of ['en','es','ru']){
  await page.evaluate(locale=>{lang=locale;applyLanguage();mode='berserk';opponent='ai';human=1;clockChoice=20;level=3;(ratedChoice=false,clearSave(mode,opponent),start());stop();render()},locale);
  const clocks=await page.evaluate(()=>[...document.querySelectorAll('.aiSeat .aiClock')].map(x=>{const r=x.getBoundingClientRect(),line=x.parentElement.getBoundingClientRect(),meta=x.parentElement.querySelector('.playerMeta');return {name:x.parentElement.textContent,inline:!x.hidden&&Math.abs(r.top-line.top)<3,inside:r.right<=line.right+1,full:meta.hidden||meta.scrollWidth<=meta.clientWidth+1}}));
  assert(clocks.every(x=>x.inline&&x.inside&&x.full),JSON.stringify({width,height,locale,clocks}));
 }
}
console.log('Longest difficulty label and 20-minute timer remain inline in all three locales');

// Turn indicator follows the actual side; undo/redo remain the same real
// controls, including timer restrictions and local mode switching.
for(const theme of ['light','dark']){
 for(const side of [1,2]){
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(({theme,side})=>{document.documentElement.dataset.theme=theme;opponent='ai';human=side;mode='brandubh';clockChoice=0;level=0;(ratedChoice=false,clearSave(mode,opponent),start());stop();render()},{theme,side});
  for(const turn of [1,2]){
   await page.evaluate(turn=>{hist[hist.length-1]={...hist.at(-1),turn};render()},turn);
   const x=await page.evaluate(()=>{const p=$('aiBottom').getBoundingClientRect(),c=$('aiBottom').firstElementChild.getBoundingClientRect(),u=$('undo').getBoundingClientRect(),r=$('redo').getBoundingClientRect();return {active:[...document.querySelectorAll('.aiSeat .activePlayer')].map(e=>e.id),inline:u.top>=p.bottom-1&&Math.abs(u.top-r.top)<1&&u.right<=r.left+1&&r.right<=innerWidth,live:$('gameActions').hidden,accessible:$('turnAnnouncement').textContent.length>0}});
   assert.deepEqual(x.active,[turn===1?'blackCard':'whiteCard']);assert(x.inline&&x.live&&x.accessible,JSON.stringify(x));
  }
  await capture(page,{path:'previews/inline-turn-'+theme+'-'+side+'.png'});
 }
}
await page.evaluate(()=>{clockChoice=5;opponent='ai';human=1;(ratedChoice=false,clearSave(mode,opponent),start());stop();render()});assert(await page.locator('#undo').isDisabled());assert(await page.locator('#redo').isDisabled());
await page.evaluate(()=>{clockChoice=0;opponent='local';(ratedChoice=false,clearSave(mode,opponent),start());stop();render()});assert(await page.locator('#matchTools #moveControls').isVisible());
console.log('Active turn indicator, compact inline history, timed restrictions and local toolbar verified');
// Timed results are reversible, including timeout before the first move,
// exact clock checkpoints, redo of terminal state, and statistics.
await page.setViewportSize({width:390,height:844});
await page.evaluate(()=>{clockChoice=5;mode='brandubh';opponent='local';(ratedChoice=false,clearSave(mode,opponent),start());clockStarted-=310000;clockCheck()});
assert(await page.locator('#undo').isEnabled());assert.equal(await page.evaluate(()=>hist.at(-1).timeoutEnd),true);
await page.locator('#resultUndo').click();assert.equal(await page.evaluate(()=>hist.at(-1).win),0);assert(await page.locator('#redo').isEnabled());assert((await page.evaluate(()=>clockLeft(1)))>298000);
await page.locator('#redo').click();assert.equal(await page.evaluate(()=>hist.at(-1).win),2);assert.equal(await page.evaluate(()=>clockLeft(1)),0);
await page.evaluate(()=>{clockChoice=5;mode='brandubh';opponent='ai';human=2;(ratedChoice=false,clearSave(mode,opponent),start());stop();const b=Array(e.L).fill(0);b[1]=3;b[24]=1;b[16]=2;const before={...e.start(),b,turn:2,keys:[b.join('')+'2'],clockAt:[0,280000,250000]};hist=[before];future=[];clockReset(5,[0,280000,240000]);hist.push(stampClock(e.record(before,[1,0])));persist();render()});
assert(await page.locator('#resultUndo').isEnabled());assert(await page.locator('#resultModal').isVisible());
const result=await page.locator('#resultModal').boundingBox(),board=await page.locator('#board').boundingBox();assert(board.y+board.height<=result.y);
assert(await page.locator('#resultLog').isVisible());await capture(page,{path:'previews/timed-result-under-board.png'});
await page.locator('#resultUndo').click();assert.equal(await page.evaluate(()=>hist.at(-1).win),0);assert(await page.locator('#resultModal').isHidden());assert(await page.locator('#redo').isEnabled());assert((await page.evaluate(()=>clockLeft(2)))>248000);assert.equal(await page.evaluate(()=>clockLeft(1)),280000);
assert.equal(await page.evaluate(()=>readResults().filter(x=>x.id===gameId).length),0);
await page.locator('#redo').click();assert.equal(await page.evaluate(()=>hist.at(-1).win),2);assert.equal(await page.evaluate(()=>clockLeft(2)),240000);assert.equal(await page.evaluate(()=>readResults().filter(x=>x.id===gameId).length),1);
console.log('Timed result rollback, timeout rollback, redo, clock restoration and result placement OK');
// Result modal content, localization, small screens and animation completion.
for(const theme of ['light','dark'])for(const locale of ['en','es','ru'])for(const [width,height] of [[320,640],[390,844],[844,390]]){
 await page.setViewportSize({width,height});
 const data=await page.evaluate(({theme,locale})=>{
  document.documentElement.dataset.theme=theme;lang=locale;applyLanguage();render();openResult();
  const box=$('resultModal').querySelector('.resultSheet').getBoundingClientRect(),undo=$('resultUndo').getBoundingClientRect();const actions=[...document.querySelectorAll('#resultModal .resultButtons button')].map(b=>b.getBoundingClientRect()),container=document.querySelector('#resultModal .resultButtons').getBoundingClientRect();const aligned=actions.length===2&&actions.every(b=>Math.abs(b.height-actions[0].height)<1&&Math.abs(b.top-actions[0].top)<1&&b.left>=container.left-1&&b.right<=container.right+1)&&actions[0].right<=actions[1].left;if(!aligned)throw Error('Misaligned result actions '+JSON.stringify(actions));
  return {visible:!$('resultModal').hidden,moves:$('resultTotalMoves').textContent,captures:$('resultTotalCaptures').textContent,undo:!$('resultUndo').disabled,fit:box.top>=0&&box.bottom<=innerHeight+1&&box.left>=0&&box.right<=innerWidth+1&&undo.right<=box.right,scroll:$('resultModal').querySelector('.resultSheet').scrollWidth<=$('resultModal').querySelector('.resultSheet').clientWidth+1};
 },{theme,locale});
 assert(data.visible&&data.undo&&data.fit&&data.scroll&&data.moves==='1'&&data.captures==='0',JSON.stringify({theme,locale,width,height,...data}));
}
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{lang='ru';applyLanguage();render();openResult()});await capture(page,{path:'previews/result-dialog.png'});
// The slider walks through the finished match on the board itself and never changes it.
{const kept=await page.evaluate(()=>JSON.stringify(hist)),shown=()=>page.evaluate(()=>[...$('board').children].map(c=>c.querySelector('.piece')?1:0).join(''));
 const final=await shown();assert.equal(await page.locator('#replayCount').textContent(),'1 / 1');assert(await page.locator('#replayNext').isDisabled());
 await page.locator('#replayPrev').click();assert.equal(await page.locator('#replayCount').textContent(),'0 / 1');assert.notEqual(await shown(),final);assert(await page.locator('#replayPrev').isDisabled());
 await page.locator('#replaySeek').press('ArrowRight');assert.equal(await page.locator('#replayCount').textContent(),'1 / 1');assert.equal(await shown(),final);assert.equal(await page.evaluate(()=>JSON.stringify(hist)),kept)}
await page.evaluate(()=>{resetResult();busy=true;render()});assert(await page.locator('#resultModal').isHidden());await page.evaluate(()=>{busy=false;render()});assert(await page.locator('#resultModal').isVisible());
await page.locator('#resultClose').click();assert(await page.locator('#resultModal').isHidden());assert.equal(await page.locator('#resultReopenLabel').textContent(),'Результат');await capture(page,{path:'previews/result-board-reopen.png'});await page.evaluate(()=>render());assert(await page.locator('#resultModal').isHidden());
await page.locator('#menuBtn').click();assert(await page.locator('#resultModal').isVisible());await page.locator('#menuGameAction').click();assert(await page.locator('#resultModal').isHidden());assert(await page.locator('#homeStage').isVisible());
// Complete the restructured course through actual UI, including automatic
// transitions, animation, exit/resume, reading pages and saved-game isolation.
await page.setViewportSize({width:390,height:844});
await page.evaluate(()=>{menu();lang='ru';applyLanguage();setTutorialVisible(true)});
await page.locator('#navLearn').click();assert(await page.locator('#learnStage').isVisible());assert(await page.locator('#homeStage').isHidden());assert.equal(await page.locator('.learnRule').count(),4);await capture(page,{path:'previews/learn.png'});
const prior=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('tafl.saved.')||k==='tafl.results.v1')));
await page.locator('#learnStart').click();
assert(await page.locator('#tutorialPage').isVisible());assert.equal(await page.locator('#tutorialCounter').textContent(),'1 / 27');
assert.equal(await page.locator('#tutorialBoard .piece').count(),13);
// Leaving even the very first page must produce a resumable course.
await page.locator('#tutorialBack').click();assert.equal(await page.locator('#learnStart').textContent(),'Продолжить');await page.locator('#learnStart').click();assert.equal(await page.locator('#tutorialCounter').textContent(),'1 / 27');assert(await page.locator('#tutorialPrevious').isDisabled());
// Verify that the actual lesson text is anchored near the progress bar,
 // rather than vertically centering the entire lesson. Exercise every page
 // in each language on representative phone sizes and in landscape.
const tutorialInsets=await page.evaluate(()=>Object.fromEntries(['--tafl-top','--tafl-bottom'].map(k=>[k,document.documentElement.style.getPropertyValue(k)])));
for(const [width,height,top,bottom] of [[320,640,24,20],[390,870,62,24],[412,915,30,24],[844,390,0,0]]){
 await page.setViewportSize({width,height});
 await page.evaluate(([top,bottom])=>{document.documentElement.style.setProperty('--tafl-top',top+'px');document.documentElement.style.setProperty('--tafl-bottom',bottom+'px')},[top,bottom]);
 for(const locale of ['en','es','ru']){
  for(let i=0;i<27;i++){
   const m=await page.evaluate(([locale,i])=>{
    lang=locale;loadTutorialLesson(i);
    const rect=id=>$(id).getBoundingClientRect(),board=rect('tutorialBoard'),copy=rect('tutorialInstruction'),chapter=rect('tutorialChapter'),counter=rect('tutorialCounter'),footer=document.querySelector('.tutorialFooter').getBoundingClientRect();
    return {id:tutorialLessons()[i].id,board:board.width,square:Math.abs(board.width-board.height)<1.5,footer:footer.bottom<=innerHeight+1,overlap:innerWidth<innerHeight&&board.top<copy.bottom-1,gap:chapter.top-counter.bottom,body:parseFloat(getComputedStyle($('tutorialInstruction')).fontSize),meta:parseFloat(getComputedStyle($('tutorialChapter')).fontSize),heading:parseFloat(getComputedStyle($('tutorialLessonTitle')).fontSize)};
   },[locale,i]);
   assert(m.square&&m.footer&&!m.overlap&&m.board>=135&&m.gap>=0&&m.gap<=30&&m.body>=15&&m.meta>=13&&m.heading>=24,JSON.stringify({width,height,locale,...m}));
  }
 }
}
await page.evaluate(insets=>{for(const [k,v] of Object.entries(insets))v?document.documentElement.style.setProperty(k,v):document.documentElement.style.removeProperty(k);lang='ru';loadTutorialLesson(0)},tutorialInsets);
await page.setViewportSize({width:390,height:844});
await capture(page,{path:'previews/tutorial-intro.png'});
console.log('Tutorial typography and geometry: 324 page/locale/viewport combinations verified');
for(const [width,height] of [[320,640],[390,844],[844,390]]){await page.setViewportSize({width,height});const fit=await page.evaluate(()=>{const a=$('tutorialBack').getBoundingClientRect(),b=$('tutorialPrevious').getBoundingClientRect(),r=$('tutorialRestart').getBoundingClientRect();return a.top>=0&&r.right<=innerWidth+1&&b.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1});assert(fit,'tutorial navigation fits '+width+'x'+height)}await page.setViewportSize({width:390,height:844});
await page.locator('#tutorialNext').click();assert.equal(await page.locator('#tutorialCounter').textContent(),'2 / 27');
assert.equal(await page.locator('#tutorialBoard .tutorialTarget').count(),5);
await page.locator('#tutorialPrevious').click();assert.equal(await page.locator('#tutorialCounter').textContent(),'1 / 27');await page.locator('#tutorialNext').click();await page.locator('#tutorialRestart').click();assert.equal(await page.locator('#tutorialCounter').textContent(),'1 / 27');await page.locator('#tutorialNext').click();
await page.locator('#tutorialNext').click();
assert(await page.locator('#tutorialNext').isHidden());
await page.evaluate(()=>{document.documentElement.dataset.motion='on';window.tutorialAnimated=0;const original=Element.prototype.animate;Element.prototype.animate=function(...args){if(this.closest('#tutorialBoard'))window.tutorialAnimated++;return original.apply(this,args)}});
await page.locator('#tutorialBoard [data-cell="15"]').click();
await page.locator('#tutorialBoard [data-cell="18"]').click();
assert((await page.evaluate(()=>window.tutorialAnimated))>0);
assert(await page.locator('#tutorialNext').isHidden());
await page.waitForFunction(()=>tutorialLessons()[tutorialSession.index].id==='block');
await page.evaluate(()=>window.taflBack());assert(await page.locator('#tutorialPage').isHidden());
await page.reload();await page.locator('#navLearn').click();await page.locator('#learnStart').click();
assert.equal(await page.locator('#tutorialCounter').textContent(),'4 / 27');
for(let j=3;j<27;j++){
 const l=await page.evaluate(()=>{const s=tutorialSession,l=tutorialLessons()[s.index];return {path:l.path,quiz:l.quiz,index:s.index,id:l.id,read:!!l.read}});
 assert.equal(l.index,j);
 if(l.read){assert(await page.locator('#tutorialNext').isVisible());await page.locator('#tutorialNext').click();continue}
 assert(await page.locator('#tutorialNext').isHidden());
 if(l.quiz)assert(await page.locator('#tutorialHint').isVisible());
 for(const [step,i] of l.path.entries()){
  await page.locator('#tutorialBoard [data-cell="'+i+'"]').click();
  const actual=await page.evaluate(()=>({selected:tutorialSession.selected,path:tutorialSession.path,done:tutorialSession.done,message:tutorialSession.message}));
  if(step===0)assert.equal(actual.selected,i,JSON.stringify(actual));
  else assert.deepEqual(actual.path,l.path.slice(0,step+1),JSON.stringify({id:l.id,step,actual}));
  if(step>0&&step<l.path.length-1)await page.waitForFunction(()=>!tutorialSession.locked);
 }
 assert(await page.evaluate(()=>tutorialSession.done),l.id);
 if(['capture','chain','commanders'].includes(l.id))await capture(page,{path:'previews/tutorial-'+l.id+'.png'});
 await page.waitForFunction(j=>tutorialSession.index===j+1||tutorialSession.complete,j);
 assert.deepEqual(errs,[]);
}
assert(await page.locator('#tutorialNext').isVisible());assert(await page.locator('#tutorialPlay').isVisible());assert(await page.evaluate(()=>tutorialSession.complete));await capture(page,{path:'previews/tutorial-complete.png'});await page.locator('#tutorialNext').click();
assert(await page.locator('#tutorialPage').isHidden());assert(await page.evaluate(()=>document.querySelector('.learnCopy small').textContent.includes(tw('learned'))));
assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('tafl.saved.')||k==='tafl.results.v1'))),prior);
// The switch in settings only controls the suggestion on the home screen; the course stays in its own section.
await page.evaluate(()=>openSettings());await page.locator('#tutorialVisible').uncheck();await page.reload();await page.evaluate(()=>openSettings());assert.equal(await page.locator('#tutorialVisible').isChecked(),false);
await page.locator('#tutorialVisible').check();await page.locator('#closeSettings').click();await page.locator('#navLearn').click();assert(await page.locator('#learnStart').isVisible());
await page.locator('#learnStart').click();assert.equal(await page.locator('#tutorialCounter').textContent(),'1 / 27');await page.evaluate(()=>window.taflBack());
assert(await page.locator('#learnStart').isVisible());
// Finish screen starts an actual game, using the standard save warning.
await page.locator('#learnStart').click();await page.evaluate(()=>{const s=tutorialSession;s.index=tutorialLessons().length-1;s.done=true;rememberTutorialStep(s);advanceTutorial(s)});const existing=await page.evaluate(()=>readSave('brandubh','ai'));await page.locator('#tutorialPlay').click();if(existing){assert(await page.evaluate(id=>savedGames('brandubh','ai').some(d=>d.gameId===id),existing.gameId))}
await page.waitForFunction(()=>!$('game').hidden&&!busy);assert.deepEqual(await page.evaluate(()=>[mode,opponent,human,level,clockLimit,e.n]),['brandubh','ai',2,0,0,7]);assert.equal(await page.evaluate(()=>matchRating),null);assert(await page.locator('#moveControls').isVisible());assert.equal(await page.evaluate(()=>readSave('brandubh','ai')?.rating),undefined);
console.log('Structured tutorial: 5 reading pages, 22 auto-advancing exercises, animation, progress, own section and save isolation OK');
// Every variant and locale uses correct rendered examples and actual piece icons.
await page.evaluate(()=>menu());
for(const theme of ['light','dark'])for(const locale of ['en','es','ru']){
 await page.setViewportSize({width:320,height:640});
 for(const variant of ['brandubh','tablut','hnefatafl','copenhagen','historical','ardri','tawlbwrdd','magpie','berserk']){
  await page.evaluate(({theme,locale,variant})=>{document.documentElement.dataset.theme=theme;lang=locale;openRules(variant)},{theme,locale,variant});
  const actual=await page.evaluate(variant=>{const data=GuideRules(Engine,TutorialLessons,variant),cards=[...document.querySelectorAll('#guideScroll .guideCard')];return {count:cards.length,expected:data.length,overflows:cards.some(c=>c.scrollWidth>c.clientWidth+1),missing:data.some((d,i)=>d.example&&!cards[i].querySelector('.guidePosition')),empty:cards.some(c=>!c.querySelector('p').textContent.trim()),special:variant!=='berserk'||!!document.querySelector('[data-rule="knight"] [data-piece="5"]')&&!!document.querySelector('[data-rule="commander"] [data-piece="4"]')}},variant);
  assert(actual.count===actual.expected&&!actual.overflows&&!actual.missing&&!actual.empty&&actual.special,JSON.stringify({variant,theme,locale,...actual}));
  await page.locator('#guideBack').click();
 }
}
console.log('All 54 localized reference layouts and special piece diagrams verified');
{
 const fp=await browser.newPage({viewport:{width:390,height:790},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const errors=[];fp.on('pageerror',err=>errors.push(String(err)));await fp.goto('http://127.0.0.1:'+server.address().port);
 assert.deepEqual(await fp.locator('#homeBoards .homeBoard').evaluateAll(xs=>xs.map(x=>x.dataset.variant)),['brandubh','tablut','copenhagen','berserk']);
 // A newcomer gets one suggestion, the course, and a casual game that can be undone.
 assert.equal(await fp.locator('#homeNow').getAttribute('data-kind'),'learn');await fp.evaluate(()=>setTutorialVisible(false));assert.notEqual(await fp.locator('#homeNow').getAttribute('data-kind'),'learn');await fp.evaluate(()=>setTutorialVisible(true));assert.equal(await fp.locator('#homeNow').getAttribute('data-kind'),'learn');
 await fp.locator('#homePlay').click();await fp.locator('#board .sq').first().waitFor();assert.equal(await fp.evaluate(()=>[mode,opponent,human,level,clockLimit].join()),'brandubh,ai,2,0,0');assert.equal(await fp.evaluate(()=>matchRating),null);assert(await fp.locator('#undo').isVisible());await fp.evaluate(()=>{clearSave();menu()});
 await openOptions(fp,'brandubh');await fp.locator('#familySizeChoices [data-size="11"]').click();assert.equal(await fp.locator('.homeBoard[data-variant=brandubh] .miniCell').count(),121);
 await fp.locator('#opponents [data-value=ai]').click();assert.equal(await fp.locator('#ratedChoice').isChecked(),false);await fp.locator('#ratedChoice').check();assert(await fp.locator('#ratedPanel').isVisible());assert(await fp.locator('#levelPanel').isHidden());assert.equal(await fp.locator('#familySizeNote,#matchedOpponent').count(),0);assert.equal(await fp.locator('#setupSub').textContent(),'Ireland');assert.equal(await fp.locator('#setupModeLabel').textContent(),'Game mode');assert.equal(await fp.locator('#setupAiName').textContent(),'vs AI');assert.equal(await fp.locator('#randomSideChoice svg').count(),1);assert(await fp.locator('#setupCard .setupOption').evaluateAll(xs=>xs.every(x=>getComputedStyle(x).borderTopWidth==='0px')));assert.deepEqual(await fp.locator('#setupCard > .section').evaluateAll(xs=>xs.map(x=>x.id)),['opponentPanel','ratedPanel','familySizePanel','sidePanel','levelPanel','playersPanel','clockPanel']);assert(await fp.evaluate(()=>{const old=e;e=setupEngine();beginRatedMatch();const result=matchRating?.boardSize===11;e=old;return result}));await fp.locator('#ratedChoice').uncheck();assert(await fp.locator('#levelPanel').isVisible());
 for(const theme of ['light','dark']){
  await fp.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
  for(const id of ['opponents','familySizeChoices','sides','levels','clockChoices']){
   const style=await fp.locator('#'+id).evaluate(group=>{const active=group.querySelector('.active'),inactive=group.querySelector('button:not(.active)'),a=getComputedStyle(active),i=getComputedStyle(inactive),pill=getComputedStyle(group,'::before');return {active:a.color,inactive:i.color,border:i.borderTopWidth,background:i.backgroundColor,pill:pill.backgroundColor,width:parseFloat(pill.width)}});
   assert.equal(style.border,'0px',id);assert.equal(style.background,'rgba(0, 0, 0, 0)',id);assert.equal(style.pill,theme==='light'?'rgb(251, 249, 244)':'rgb(74, 75, 68)',id);assert(style.width>0,id);
  }
 }
 await fp.locator('#opponents [data-value=local]').click();await fp.locator('#play').click();
 assert.equal(await fp.evaluate(()=>e.n),11);assert.equal(await fp.evaluate(()=>matchRating),null);
 const move=await fp.evaluate(()=>e.moves(hist.at(-1).b,hist.at(-1).turn)[0]);for(const i of move)await fp.locator('#board .sq').nth(i).click();await fp.waitForFunction(()=>!busy);
 const board=await fp.evaluate(()=>hist.at(-1).b.join(''));assert.equal(await fp.evaluate(()=>readSave('brandubh','local').boardSize),11);await fp.reload();await openSaved(fp,'brandubh','11×11');assert.equal(await fp.evaluate(()=>e.n),11);assert.equal(await fp.evaluate(()=>hist.at(-1).b.join('')),board);await fp.evaluate(()=>menu());await fp.locator('#statsBtn').click();await fp.locator('#profileStatsTab').click();await fp.locator('#statsFiltersOpen').click();await fp.locator('#statsSizePicker').click();await fp.locator('#pickerOptions [data-value="11"]').click();assert.equal(await fp.locator('#statsSizeValue').textContent(),'11×11');await fp.locator('#statsFiltersDone').click();await fp.locator('#statsBack').click();
 await fp.evaluate(()=>menu());await openOptions(fp,'berserk');assert.deepEqual(await fp.locator('#familySizeChoices button').evaluateAll(xs=>xs.map(x=>x.dataset.size)),['9','11','13']);await fp.locator('#familySizeChoices [data-size="13"]').click();assert.equal(await fp.locator('.homeBoard[data-variant=berserk] .miniCell').count(),169);
 await fp.locator('#opponents [data-value=ai]').click();await fp.locator('#sides [data-value="1"]').click();await fp.locator('#ratedChoice').check();await fp.locator('#play').click();assert.equal(await fp.evaluate(()=>e.n),13);assert.equal(await fp.evaluate(()=>matchRating.boardSize),13);const altRating=await fp.evaluate(()=>readSave('berserk','ai').rating);
 await fp.evaluate(()=>menu());await fp.reload();await openSaved(fp,'berserk','13×13');assert.deepEqual(await fp.evaluate(()=>matchRating),altRating);assert.equal(await fp.evaluate(()=>e.n),13);assert(await fp.locator('#moveControls').isHidden());
 // Finish an alternative-size rated fixture and confirm a single ledger entry.
 await fp.evaluate(()=>{stop();const b=Array(e.L).fill(0);b[1]=3;b[Math.floor(e.L/2)+1]=1;const before={...e.start(),b,turn:2,keys:[b.join('')+'2']};hist=[before,e.record(before,[1,0])];persist();render();persist()});
 assert.equal(await fp.evaluate(()=>ratingSummary(readResults()).count),1);assert.equal(await fp.evaluate(()=>ratingSummary(readResults()).entries[0].boardSize),13);
 assert(await fp.evaluate(()=>{for(const family of FAMILY_MODES)for(const size of familySizes(family)){const row={id:family+'-'+size,mode:family,boardSize:size,opponent:'ai',human:2,level:0,win:2};row.rating=makeMatchRating(row.id,family,'ai',2,0,true,600,size);if(!validRatingMeta(row.rating,row)||ratingSummary([row],null,800).count!==1)return false;if(size!==FAMILY_DEFAULT[family]&&validRatingMeta({...row.rating,boardSize:FAMILY_DEFAULT[family]},row))return false}return true}));await fp.evaluate(()=>{menu();clearSave('brandubh','ai');clearSave('brandubh','local');setup('brandubh');opponent='local';ratedChoice=false;setupSize=7;start();stop();persist();menu();setup('brandubh');opponent='local';ratedChoice=false;setupSize=11;start();stop();persist();menu()});
 const ids=await fp.evaluate(()=>savedGames('brandubh','local').map(d=>d.gameId));assert.equal(ids.length,2);await fp.reload();await fp.locator('.homeNowAll').click();assert.equal(await fp.locator('#savedGamesList .savedGameRow').count(),2);
 await fp.locator('#savedGamesList .savedGameRow').filter({hasText:'7×7'}).locator('.savedGameDelete').click();await fp.locator('#savedGamesList .savedGameRow .danger').click();assert.equal(await fp.locator('#savedGamesList .savedGameRow').count(),1);await fp.locator('#savedGamesList .savedGameOpen').click();assert.equal(await fp.evaluate(()=>e.n),11);
 await fp.evaluate(()=>{menu();setup('brandubh');opponent='ai';ratedChoice=false;updateMenu()});await fp.locator('#randomSideChoice').click();assert.equal(await fp.locator('#randomSideChoice').getAttribute('aria-pressed'),'true');await fp.locator('#play').click();assert(await fp.evaluate(()=>[1,2].includes(human)&&!randomSide));await fp.evaluate(()=>{stop();menu()});
 // Migration of an actual old slot preserves the game ID, board and other saves.
 await fp.evaluate(()=>{const d=readSave('brandubh','local');localStorage.setItem(SAVE+'brandubh.local',JSON.stringify(d));deleteSaved(d.gameId,false)});
 await fp.reload();assert.equal(await fp.evaluate(()=>savedGames('brandubh','local').length),1);assert.equal(await fp.evaluate(()=>readSave('brandubh','local').boardSize),11);assert.equal(await fp.evaluate(()=>localStorage.getItem(SAVE+'brandubh.local')),null);
 // Use a real bot opening, then a terminal fixture to exercise the Rematch UI.
 await fp.evaluate(()=>{setup('brandubh');opponent='ai';human=2;level=0;ratedChoice=false;start()});
 await fp.waitForFunction(()=>!busy&&hist.at(-1).log.length===1);const previous=await fp.evaluate(()=>({id:gameId,move:hist.at(-1).log[0].m,key:hist[0].b.join('')+':'+hist[0].turn}));
 await fp.evaluate(()=>{stop();hist.push({...hist.at(-1),win:2,why:'Король спасся'});persist();render()});
 assert.equal(await fp.locator('#newGameAction').textContent(),'Play again');await fp.locator('#newGameAction').click();
 assert(await fp.evaluate(old=>gameId!==old.id&&openingAvoid?.key===old.key&&openingAvoid.move.join()===old.move.join()&&e.n===7&&human===2,previous));await fp.waitForFunction(()=>!busy);await fp.evaluate(()=>{stop();menu()});
 // A rated next game uses fresh matchmaking, while casual Rematch above stays unchanged.
 // Chosen options stay for the next match, also after a reload.
 await openOptions(fp,'brandubh');await fp.locator('#opponents [data-value=local]').click();await fp.locator('#setupBack').click();assert.equal(await fp.locator('#homeOptionOpponent strong').textContent(),'Two players');assert(await fp.locator('#homeOptionSide').isHidden());
 await fp.reload();assert.equal(await fp.locator('#homeOptionOpponent strong').textContent(),'Two players');await openOptions(fp,'brandubh');await fp.locator('#opponents [data-value=ai]').click();await fp.locator('#ratedChoice').check();
 await fp.evaluate(()=>{human=1;start();stop();hist.push({...hist.at(-1),win:1,why:'Король захвачен'});persist();render()});
 assert.equal(await fp.locator('#newGameAction').textContent(),'Next game');
 const nextRated=await fp.evaluate(()=>({id:gameId,strength:adaptiveOpponent(readResults(),mode,e.n).strength}));
 await fp.locator('#newGameAction').click();assert(await fp.evaluate(old=>gameId!==old.id&&matchRating?.strength===old.strength,nextRated));await fp.evaluate(()=>{stop();menu()});
 // Browser vibration fallback and independent preference, no vibration when off.
 assert.deepEqual(await fp.evaluate(()=>{const events=[];Object.defineProperty(navigator,'vibrate',{configurable:true,value:n=>{events.push(n);return true}});hapticPreference=true;haptic('move');haptic('capture');hapticPreference=false;haptic('move');return events}),[12,35]);
 await fp.evaluate(()=>openSettings());await fp.locator('#hapticEnabled').uncheck();await fp.reload();assert.equal(await fp.evaluate(()=>hapticPreference),false);
 await fp.evaluate(()=>{menu();galleryChange(()=>{galleryPrefs.filter='all'});});await fp.locator('#homeAll').click();
 assert.equal(await fp.locator('.savedManage').count(),0);
 const toolbar=await fp.locator('.galleryToolbar').boundingBox();await fp.evaluate(()=>{const strip=$('variants');strip.scrollLeft+=60;window.scrollTo(70,0)});const fixedToolbar=await fp.locator('.galleryToolbar').boundingBox();assert(Math.abs(toolbar.x-fixedToolbar.x)<1);assert.equal(await fp.evaluate(()=>window.scrollX),0);
 assert(await fp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await fp.locator('#catalogBack').click();await fp.locator('.homeNowAll').click();assert(await fp.locator('#savedGamesModal').isVisible());assert(await fp.locator('#savedGamesList .savedGameOpen').evaluateAll(xs=>xs.some(x=>/AI \d+/.test(x.textContent))));await fp.locator('#savedGamesClose').click();
 assert.deepEqual(errors,[]);await fp.close();
}

// Gallery preferences, persistence, filters, hidden saves and local alignment.
await page.evaluate(()=>{menu();lang='ru';applyLanguage();galleryChange(()=>{galleryPrefs.filter='all';galleryPrefs.hidden=[];galleryPrefs.favorites=[]});setTutorialVisible(true)});await page.locator('#homeAll').click();assert(await page.locator('#galleryStage').isVisible());assert(await page.locator('#homeStage').isHidden());
await page.setViewportSize({width:390,height:844});
assert.equal(await page.locator('#variants .slide').count(),4);
assert(await page.locator('#variants').evaluate(el=>el.classList.contains('galleryGrid')));
await page.locator('#variants [data-variant="brandubh"] .galleryStar').click();await page.locator('#variants [data-variant="berserk"] .galleryStar').click();
await page.locator('#galleryFavorites').click();assert.deepEqual(await page.locator('#variants .slide').evaluateAll(xs=>xs.map(x=>x.dataset.variant)),['brandubh','berserk']);
assert.equal(await page.locator('#gallerySort').count(),0);
assert.equal(await page.locator('#galleryFavorites').getAttribute('aria-pressed'),'true');
assert.equal(await page.locator('#galleryAll').getAttribute('aria-pressed'),'false');
await page.reload();await page.locator('#homeAll').click();assert(await page.locator('#variants').evaluate(el=>el.classList.contains('galleryGrid')));assert.equal(await page.locator('#variants .slide').count(),2);
await page.locator('#galleryAll').click();assert.equal(await page.locator('#variants .slide').first().getAttribute('data-variant'),'brandubh');
const saveBefore=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('tafl.saved.')||k==='tafl.results.v1')));
// Old visibility settings no longer hide any active family.
await page.evaluate(()=>{const raw=JSON.parse(localStorage.getItem(galleryKey)||'{}');raw.hidden=['brandubh'];localStorage.setItem(galleryKey,JSON.stringify(raw))});
await page.reload();await page.locator('#homeAll').click();assert.equal(await page.locator('#variants .slide[data-variant="brandubh"]').count(),1);
assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('tafl.saved.')||k==='tafl.results.v1'))),saveBefore);
await page.evaluate(()=>openSettings());assert.equal(await page.locator('#galleryManageReset').count(),0);assert(!/Visible games/.test(await page.locator('#settingsModal').textContent()));await page.locator('#closeSettings').click();
assert.equal(await page.locator('#variants .slide').count(),4);
assert.equal(await page.locator('#variants .galleryTileOpen').count(),4);
assert.equal(await page.locator('#variants .galleryDescription').count(),0);assert.equal(await page.locator('#brandHeader h1').textContent(),'TAFL Club');assert.match(await page.title(),/^TAFL Club/);
// A tile puts its game on the home table; rules open without choosing it.
await page.locator('#variants [data-variant="berserk"] .rulesMini').click();assert(await page.locator('#guidePage').isVisible());await page.locator('#guideBack').click();assert(await page.locator('#galleryStage').isVisible());
await page.locator('#variants [data-variant="berserk"] .galleryTileOpen').click();assert(await page.locator('#homeStage').isVisible());assert.equal(await page.locator('#homeTitle').textContent(),'Berserk');
await page.locator('#homeAll').click();await page.evaluate(()=>window.taflBack());assert(await page.locator('#homeStage').isVisible());assert.equal(await page.locator('#homeTitle').textContent(),'Berserk');
await page.locator('#homeName').click();await page.locator('#variants [data-variant="brandubh"] .galleryTileOpen').click();assert.equal(await page.locator('#homeTitle').textContent(),'Brandubh');
// Home fits one screen without scrolling: board, three options and Play above the navigation.
for(const theme of ['light','dark'])for(const locale of ['en','es','ru','de','uk'])for(const [width,height] of [[320,568],[320,640],[360,740],[390,844],[412,915],[844,390]]){
 await page.setViewportSize({width,height});await page.evaluate(({theme,locale})=>{document.documentElement.dataset.theme=theme;lang=locale;applyLanguage()},{theme,locale});
 const home=await page.evaluate(()=>{const box=el=>el.getBoundingClientRect(),play=box($('homePlay')),nav=box($('bottomNav')),board=box(document.querySelector('.homeBoard[data-variant=brandubh] .preview')),head=$('brandHeader'),options=[...document.querySelectorAll('.homeOption:not([hidden])')];
  return {board:board.width>=130&&Math.abs(board.width-board.height)<2,play:play.height>=44&&play.bottom<=nav.top+1&&play.top>=0,nav:nav.bottom<=innerHeight+1&&[...$('bottomNav').querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth+1),options:options.length===3&&options.every(o=>box(o).height>=44&&box(o).right<=innerWidth+1&&o.lastElementChild.textContent),header:box(head.querySelector('.brand')).right<=box(head.querySelector('.headerTools')).left+1,overflow:document.documentElement.scrollWidth<=innerWidth+1}});
 assert(Object.values(home).every(Boolean),JSON.stringify({width,height,theme,locale,...home}));
}
await page.evaluate(()=>{lang='ru';applyLanguage()});await page.locator('#homeAll').click();
for(const theme of ['light','dark'])for(const locale of ['en','es','ru'])for(const [width,height] of [[320,640],[360,740],[390,844],[412,915],[844,390]]){
 await page.setViewportSize({width,height});await page.evaluate(({theme,locale})=>{document.documentElement.dataset.theme=theme;lang=locale;applyLanguage()},{theme,locale});
 const geometry=await page.evaluate(()=>{
  const back=$('catalogBack').getBoundingClientRect(),title=$('catalogTitle').getBoundingClientRect();
  const bad=[...$('variants').querySelectorAll('.slide')].map(card=>{
   const top=card.querySelector('.galleryTileTop').getBoundingClientRect(),board=card.querySelector('.preview').getBoundingClientRect(),head=card.querySelector('.slideHead').getBoundingClientRect(),box=card.getBoundingClientRect(),icons=card.querySelector('.galleryCardTools')?.getBoundingClientRect();
   return {id:card.dataset.variant,ok:top.bottom<=board.top+1&&board.bottom<=head.top+1&&head.bottom<=box.bottom+1&&Math.abs(board.width-board.height)<2&&(!icons||icons.right<=top.right+1&&icons.top>=top.top-1&&icons.bottom<=top.bottom+1)&&card.scrollWidth<=card.clientWidth+1};
  }).filter(x=>!x.ok);
  return {bad,header:back.width>=40&&back.right<=title.left+1&&title.right<=innerWidth+1,overflow:document.documentElement.scrollWidth>innerWidth+1};
 });
 assert(geometry.header&&!geometry.overflow&&!geometry.bad.length,JSON.stringify({width,height,theme,locale,...geometry}));
}
// Filter change uses the game's existing entrance animation, respects reduced motion.
await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});
const motion=await page.evaluate(()=>{document.documentElement.dataset.motion='on';$('galleryFavorites').click();const active=getComputedStyle($('variants')).animationName;document.documentElement.dataset.motion='off';$('galleryAll').click();const reduced=getComputedStyle($('variants')).animationName;return {active,reduced}});
assert.deepEqual(motion,{active:'taflAppear',reduced:'none'});
await page.emulateMedia({reducedMotion:'reduce'});
console.log('Gallery geometry: 30 viewport/theme/locale combinations and filter motion verified');
// Privacy settings: native preferences are mocked, no data leaves the test page.
await page.evaluate(()=>{telemetryState={available:true,analytics:false,crashes:false,test:false};telemetryRender()});await page.evaluate(()=>openSettings());assert(await page.locator('#settingsPrivacy').isVisible());assert(await page.locator('#telemetryPref_analytics').isHidden());await page.locator('#settingsPrivacy').click();assert(await page.locator('#telemetryPref_analytics').isVisible());assert(await page.locator('#telemetryTest').isHidden());for(const locale of ['en','ru','es','de','fr','sv','nb','da','pl','uk']){await page.evaluate(l=>{lang=l;applyLanguage()},locale);const data=await page.evaluate(()=>({title:$('settingsTitle').textContent,nav:$('settingsPrivacyLabel').textContent,analytics:$('telemetryLabel_analytics').textContent,crashes:$('telemetryLabel_crashes').textContent}));assert.equal(data.title,data.nav);assert(data.analytics&&data.crashes&&data.title);if(locale!=='en')assert.notEqual(data.analytics,'Usage analytics');}await page.evaluate(()=>{lang='ru';applyLanguage()});await page.locator('#closeSettings').click();assert(await page.locator('#telemetryPref_analytics').isHidden());await page.locator('#closeSettings').click();await page.evaluate(()=>{telemetryState={available:false,analytics:false,crashes:false};telemetryRender()});

await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{lang='ru';applyLanguage();galleryChange(()=>{})});await capture(page,{path:'previews/gallery-grid.png'});
await page.evaluate(()=>{mode='brandubh';opponent='local';clockChoice=5;(ratedChoice=false,clearSave(mode,opponent),start());stop();render()});
await page.waitForFunction(()=>document.querySelector('main').style.getPropertyValue('--local-seat-width'));
const align=await page.evaluate(()=>{const board=$('board').getBoundingClientRect(),white=$('localWhite').querySelector('.seatInner').getBoundingClientRect(),black=$('localBlack').querySelector('.seatInner').getBoundingClientRect();return {white:Math.abs(white.left-board.left),black:Math.abs(black.right-board.right),rotation:getComputedStyle($('localBlack')).transform}});
assert(align.white<=24&&align.black<=24&&align.rotation==='matrix(-1, 0, 0, -1, 0, 0)',JSON.stringify(align));
await capture(page,{path:'previews/local-aligned.png'});
console.log('Home fit, catalogue filters, favorites, choosing a game, persistence, saved-game isolation and local alignment OK');
// Daily streak uses actual results and does not modify saved matches.
await page.evaluate(()=>{menu();$('language').value='ru';$('language').dispatchEvent(new Event('change'));const day=streakLocalDay();localStorage.setItem(RESULTS,JSON.stringify([1,2].map((n)=>({id:'streak-fixture-'+n,mode:'brandubh',opponent:'ai',human:2,level:1,win:2,why:'Король спасся',moves:20,day:day-n,at:Date.now()-n*86400000}))));renderStreak()});
assert.equal(await page.locator('#streakNumber').textContent(),'2');
await page.locator('#streakBtn').click();assert(await page.locator('#streakModal').isVisible());assert.equal(await page.locator('#streakCurrent').textContent(),'2');assert.equal(await page.locator('#streakBest').textContent(),'2');assert.equal(await page.locator('#streakToday').count(),0);
assert.equal(await page.locator('#streakCalendar .streakDay').count(),7);
assert.equal(await page.locator('#streakCalendar .streakFlame').count(),2);
assert.equal(await page.locator('#streakCalendar .today').count(),1);
assert.deepEqual(await page.locator('#streakCalendar .streakDay').evaluateAll(xs=>xs.map(x=>Number(x.dataset.day))),await page.evaluate(()=>Array.from({length:7},(_,i)=>streakLocalDay()-6+i)));
assert.deepEqual(await page.locator('#brandHeader .headerTools button').evaluateAll(xs=>xs.map(x=>x.id)),['streakBtn','statsBtn','settingsBtn']);
await page.evaluate(()=>window.taflBack());assert(await page.locator('#streakModal').isHidden());
await page.evaluate(()=>{stop();mode='brandubh';opponent='local';human=2;gameId='streak-fixture-today';recordResult({win:2,why:'Король спасся',log:[1,2,3]})});
assert.equal(await page.locator('#streakNumber').textContent(),'3');
await page.evaluate(()=>recordResult({win:2,why:'Король спасся',log:[1,2,3]}));assert.equal(await page.locator('#streakNumber').textContent(),'3');
await page.evaluate(()=>recordResult({win:0,why:'',log:[1,2]}));assert.equal(await page.locator('#streakNumber').textContent(),'2');
await page.evaluate(()=>recordResult({win:2,why:'Король спасся',log:[1,2,3]}));assert.equal(await page.locator('#streakNumber').textContent(),'3');
await page.reload();assert.equal(await page.evaluate(()=>lang),'ru');assert.equal(await page.locator('#streakNumber').textContent(),'3');await page.locator('#streakBtn').click();assert.equal(await page.locator('#streakToday').count(),0);assert.equal(await page.locator('#streakCalendar .today.played .streakFlame').count(),1);assert.equal(await page.locator('#streakCalendar .streakFlame').count(),3);
for(const theme of ['light','dark'])for(const locale of ['en','es','ru'])for(const [width,height] of [[320,640],[390,844],[844,390]]){
 await page.setViewportSize({width,height});await page.evaluate(({theme,locale})=>{document.documentElement.dataset.theme=theme;lang=locale;applyLanguage()},{theme,locale});
 const fit=await page.evaluate(()=>{const sheet=document.querySelector('.streakSheet'),r=sheet.getBoundingClientRect(),header=$('brandHeader'),brand=header.querySelector('.brand').getBoundingClientRect(),tools=header.querySelector('.headerTools').getBoundingClientRect(),title=header.querySelector('h1').getBoundingClientRect(),cells=[...document.querySelectorAll('#streakCalendar .streakDay')].map(x=>x.getBoundingClientRect());return r.top>=0&&r.bottom<=innerHeight+1&&sheet.scrollWidth<=sheet.clientWidth+1&&brand.right<=tools.left+1&&title.right<=tools.left+1&&tools.right<=innerWidth+1&&cells.length===7&&cells.every(x=>Math.abs(x.top-cells[0].top)<1&&x.width>=25)&&document.documentElement.scrollWidth<=innerWidth+1});
 assert(fit,JSON.stringify({theme,locale,width,height}));
}
await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{lang='ru';applyLanguage()});await capture(page,{path:'previews/streak.png'});await page.locator('#streakClose').click();
console.log('Streak calendar, old results, daily deduplication, undo, reload, locales and layout verified');
// Only the grid itself scrolls, including under Android's safe-area insets.
await page.evaluate(()=>{galleryChange(()=>{galleryPrefs.filter='all';galleryPrefs.hidden=[]});goView('all')});
for(const [width,height,top,bottom] of [[320,640,24,20],[390,844,62,24],[412,915,30,24],[844,390,0,0]]){
 await page.setViewportSize({width,height});
 const layout=await page.evaluate(([top,bottom])=>{
  const root=document.documentElement,body=document.body;
  const original=[root.style.getPropertyValue('--tafl-top'),root.style.getPropertyValue('--tafl-bottom'),body.style.padding];
  root.style.setProperty('--tafl-top',top+'px');root.style.setProperty('--tafl-bottom',bottom+'px');body.style.padding=top+'px 0 '+bottom+'px';
  const grid=$('variants'),header=document.querySelector('.catalogHead'),toolbar=document.querySelector('.galleryToolbar');
  grid.scrollTop=0;window.scrollTo(0,0);
  const a=header.getBoundingClientRect(),b=toolbar.getBoundingClientRect(),before=grid.firstElementChild.getBoundingClientRect().top;
  grid.scrollTop=grid.scrollHeight;const moved=grid.scrollTop;
  const after=grid.firstElementChild.getBoundingClientRect().top,aa=header.getBoundingClientRect(),bb=toolbar.getBoundingClientRect(),last=grid.lastElementChild.getBoundingClientRect(),bounds=grid.getBoundingClientRect();
  const result={moved,reach:Math.abs(moved-Math.max(0,grid.scrollHeight-grid.clientHeight))<2,header:Math.abs(a.top-aa.top)<1,tabs:Math.abs(b.top-bb.top)<1,content:Math.abs(before-after-moved)<1,bottom:last.bottom<=bounds.bottom+1,within:bounds.bottom<=innerHeight-bottom+1,page:window.scrollY===0,overflow:getComputedStyle(grid).overflowY};
  grid.scrollTop=0;
  for(const [i,key] of ['--tafl-top','--tafl-bottom'].entries())original[i]?root.style.setProperty(key,original[i]):root.style.removeProperty(key);body.style.padding=original[2];
  return result;
 },[top,bottom]);
 assert(layout.reach&&(height>500||layout.moved>0)&&layout.header&&layout.tabs&&layout.content&&layout.bottom&&layout.within&&layout.page&&layout.overflow==='auto',JSON.stringify({width,height,...layout}));
}
await page.setViewportSize({width:390,height:844});await page.locator('#variants').evaluate(el=>el.scrollTop=el.scrollHeight);await capture(page,{path:'previews/gallery-fixed-header.png'});
console.log('Grid scroll isolation, fixed header and filters, and safe areas verified');

// Full custom game flow: editor, validation, save, rules, gameplay, edit snapshot and deletion.
await page.locator('#constructorBtn').click();await page.locator('#constructorPage').waitFor();
assert(await page.locator('#constructorSave').isDisabled());
assert.equal(await page.locator('#constructorName').inputValue(),'TAFL game #1');
assert.equal(await page.locator('#constructor-template-value').textContent(),await page.evaluate(()=>ct('choose')));
assert.equal(await page.locator('#constructorPalette [data-special]').count(),2);assert.equal(await page.locator('#constructorPalette [data-piece]').count(),6);assert.equal(await page.locator('#constructor-officers').count(),0);
assert.equal(await page.locator('#constructorSpecialPalette').count(),0);
assert(await page.locator('#constructorPalette [data-special=throne] .throneMark').count());
assert(await page.locator('#constructorPalette [data-special=exit] .edgeMark').count());
assert(await page.evaluate(()=>document.getElementById('constructorPalette').getBoundingClientRect().bottom<document.getElementById('constructorBoard').getBoundingClientRect().top));
await page.locator('#constructor-template').click();await page.locator('#pickerOptions [data-value="brandubh"]').click();assert.equal(await page.locator('#constructor-template-value').textContent(),'Brandubh');
await page.locator('#constructor-template').click();await page.locator('#pickerOptions [data-value=""]').click();assert(await page.locator('#constructorModal').isVisible());await page.locator('#constructorConfirmCancel').click();assert.equal(await page.locator('#constructor-template-value').textContent(),'Brandubh');
await page.locator('#constructor-template').click();await page.locator('#pickerOptions [data-value=""]').click();await page.locator('#constructorConfirmAccept').click();assert.equal(await page.locator('#constructor-template-value').textContent(),await page.evaluate(()=>ct('choose')));assert.equal(await page.locator('#constructorBoard .piece').count(),0);
await page.locator('#constructorName').fill('Test <custom> 5');
const resizeCustom=async (n,confirm=false)=>{await page.locator('#constructor-size').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))},n);assert.equal(await page.locator('#constructorModal').isVisible(),confirm);if(confirm)await page.locator('#constructorConfirmAccept').click()};
const placeCustom=async (p,i)=>{await page.locator('#constructorPalette [data-piece="'+p+'"]').click();await page.locator('#constructorBoard [data-index="'+i+'"]').click()};
const specialCustom=async (p,i)=>{await page.locator('#constructorPalette [data-special="'+p+'"]').click();await page.locator('#constructorBoard [data-index="'+i+'"]').click()};
assert(await page.locator('#constructorClear').isDisabled());await resizeCustom(9);assert.equal(await page.locator('#constructorBoard .sq').count(),81);await resizeCustom(5);assert.equal(await page.locator('#constructorBoard .sq').count(),25);
assert.equal(await page.locator('#constructorBoard .piece').count(),0);
await specialCustom('throne',18);assert(await page.locator('#constructorClear').isEnabled());await page.locator('#constructorClear').click();assert(await page.locator('#constructorModal').isVisible());await page.locator('#constructorConfirmCancel').click();assert.equal(await page.locator('#constructorBoard .throneMark').count(),1);assert.equal(await page.locator('#constructorPalette [data-special=throne] .throneMark path').getAttribute('d'),await page.locator('#constructorBoard .throneMark path').getAttribute('d'));await page.locator('#constructorClear').click();await page.locator('#constructorConfirmAccept').click();assert.equal(await page.locator('#constructorBoard .throneMark').count(),0);assert(await page.locator('#constructorClear').isDisabled());
await placeCustom(1,6);await placeCustom(3,12);assert(await page.locator('#constructorSave').isDisabled());await specialCustom('exit',2);
await page.locator('#constructor-restrictedCorners').check();
await placeCustom(1,2);assert(await page.locator('#constructorSave').isEnabled());assert.equal(await page.locator('#constructorBoard [data-index="2"] .piece').count(),1);
await placeCustom(0,2);assert.equal(await page.locator('#constructorBoard [data-index="2"] .piece').count(),0);assert.equal(await page.locator('#constructorBoard [data-index="2"] .edgeMark').count(),1);
await placeCustom(0,2);assert(await page.locator('#constructorSave').isDisabled());await specialCustom('exit',2);
await specialCustom('throne',18);await placeCustom(2,18);assert(await page.locator('#constructorSave').isEnabled());await placeCustom(0,18);assert.equal(await page.locator('#constructorBoard [data-index="18"] .throneMark').count(),1);
await placeCustom(3,2);assert(await page.locator('#constructorSave').isDisabled());await placeCustom(3,12);assert(await page.locator('#constructorSave').isEnabled());
await page.locator('#constructor-restrictedCorners').uncheck();await specialCustom('throne',19);assert.equal(await page.locator('#constructorBoard .throneMark').count(),2);await placeCustom(0,18);await placeCustom(0,19);assert.equal(await page.locator('#constructorBoard .throneMark').count(),0);
await placeCustom(4,6);await placeCustom(5,8);assert(await page.locator('#constructorSave').isEnabled());assert(await page.evaluate(()=>constructorCheck().config.officers));assert(await page.locator('#constructorOfficerHelp').isVisible());await page.locator('#constructorOfficerHelp').click();assert(await page.locator('#tutorialPage').isVisible());await page.locator('#tutorialBack').click();await placeCustom(0,8);await placeCustom(1,6);assert(!(await page.evaluate(()=>constructorCheck().config.officers)));
const helpBefore=await page.evaluate(()=>({draft:constructorState(),progress:JSON.stringify(tutorialProgress),locale:lang}));
for(const locale of ['en','ru','es']){
 await page.evaluate(l=>{lang=l;constructorRender()},locale);
 for(let j=0;j<6;j++){
  await page.locator('.constructorHelp').nth(j).click();assert(await page.locator('#tutorialPage').isVisible());assert(await page.locator('#tutorialPage').evaluate(el=>el.classList.contains('constructorHelpMode')));assert(await page.locator('#constructorPage').evaluate(el=>el.inert));
  const count=await page.evaluate(()=>tutorialHelpSession.scenes.length);assert(count>=2);assert(await page.locator('#tutorialPrevious').isDisabled());
  for(let k=0;k<count;k++){assert((await page.locator('#tutorialInstruction').textContent()).length>10);assert(await page.locator('#tutorialBoard .sq').count()>=49);assert.equal(await page.locator('#tutorialCounter').textContent(),(k+1)+' / '+count);if(locale==='ru')await capture(page,{path:'previews/constructor-help-'+j+'-'+k+'.png'});if(k+1<count)await page.locator('#tutorialNext').click()}
  await page.locator('#tutorialPrevious').click();assert.equal(await page.locator('#tutorialCounter').textContent(),(count-1)+' / '+count);await page.locator('#tutorialNext').click();await page.locator('#tutorialNext').click();assert(await page.locator('#tutorialPage').isHidden());assert(await page.locator('#constructorPage').isVisible());
 }
}
await page.locator('.constructorHelp').first().click();await page.evaluate(()=>window.taflBack());assert(await page.locator('#tutorialPage').isHidden());assert(!(await page.locator('#constructorPage').evaluate(el=>el.inert)));
await page.evaluate(l=>{lang=l;constructorRender()},helpBefore.locale);
assert.deepEqual(await page.evaluate(()=>({draft:constructorState(),progress:JSON.stringify(tutorialProgress),locale:lang})),helpBefore);
console.log('All six checkbox help topics and officer palette help, navigation and isolated draft/progress passed');
await page.locator('#constructor-firstTurn').click();assert(await page.locator('#pickerModal').isVisible());assert.equal(await page.locator('#pickerOptions .pickerMark').count(),2);await page.keyboard.press('Escape');assert(!(await page.locator('#pickerModal').isVisible()));assert(await page.locator('#constructorPage').isVisible());await page.locator('#constructor-firstTurn').click();await page.locator('#pickerOptions [data-value="2"]').click();
assert(await page.locator('#constructorSave').isEnabled());assert.equal(await page.locator('#constructorTransfer').count(),0);
const exported=await page.evaluate(()=>({config:constructorCheck().config}));assert.equal(exported.config.boardSize,5);assert.equal(exported.config.firstTurn,2);
const customAI=await page.evaluate(async config=>{const eng=Engine(config),url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'})),w=new Worker(url);try{const result=await new Promise((resolve,reject)=>{w.onmessage=ev=>resolve(ev.data);w.onerror=reject;w.postMessage({config,g:eng.start(),level:0,rulesVersion:2})});return !result.error&&eng.moves(eng.initial(),2).some(m=>m.join()===result.m.join())}finally{w.terminate();URL.revokeObjectURL(url)}},exported.config);assert(customAI);
await capture(page,{path:'previews/constructor.png'});await page.locator('#constructorSave').click();
assert.equal(await page.evaluate(()=>nextCustomTitle()),'TAFL game #2');
const id=await page.evaluate(()=>Object.keys(customGames)[0]);assert(id.startsWith('custom-'));assert.equal(await page.locator('#homeTitle').textContent(),'Test <custom> 5');assert.equal(await page.locator('#homeTitle custom').count(),0);assert.equal(await page.evaluate(()=>homeMode()),id);assert(await page.locator('#homeEdit').isVisible());await page.locator('#homeAll').click();await page.locator('#galleryMy').click();assert.equal(await page.locator('#variants .slide').count(),1);
const card=page.locator('#variants [data-variant="'+id+'"]');assert.equal(await card.locator('h2').textContent(),'Test <custom> 5');assert.equal(await card.locator('h2 custom').count(),0);
await openOptions(page,id);await page.locator('#howToPlay').click();assert(await page.locator('#guidePage').isVisible());assert.equal(await page.locator('.guideCard').count(),15);await page.locator('#guideBack').click();
await page.locator('#opponents [data-value="local"]').click();await page.locator('#play').click();
assert.equal(await page.locator('#board .sq').count(),25);assert.equal(await page.evaluate(()=>hist.at(-1).turn),2);
await page.locator('#board .sq').nth(12).click();await page.locator('#board .sq').nth(7).click();
assert.equal(await page.evaluate(()=>hist.at(-1).log.length),1);assert.equal(await page.evaluate(()=>readSave(mode,'local').customConfig.boardSize),5);
await page.evaluate(()=>menu());await page.locator('#homeEdit').click();
await page.locator('#constructorName').fill('Edited custom');await page.locator('#constructor-size').evaluate(el=>{el.value=7;el.dispatchEvent(new Event('change',{bubbles:true}))});assert(await page.locator('#constructorModal').isVisible());await page.locator('#constructorConfirmCancel').click();assert.equal(await page.locator('#constructor-size').inputValue(),'5');assert.equal(await page.locator('#constructorBoard .piece').count(),2);await resizeCustom(7,true);await placeCustom(1,8);await placeCustom(3,24);await specialCustom('exit',3);await page.locator('#constructorSave').click();
assert.equal(await page.evaluate(id=>customGames[id].config.boardSize,id),7);
await page.reload();assert.equal(await page.evaluate(id=>customGames[id].title,id),'Edited custom');
await openSaved(page,id);assert.equal(await page.locator('#board .sq').count(),25);assert.equal(await page.evaluate(()=>hist.at(-1).log.length),1);
await page.locator('#board .sq').nth(6).click();await page.locator('#board .sq').nth(5).click();await page.waitForFunction(()=>!busy);await page.locator('#board .sq').nth(7).click();await page.locator('#board .sq').nth(2).click();await page.waitForFunction(()=>hist.at(-1).win===2&&!busy);assert.equal(await page.evaluate(id=>readResults().filter(r=>r.mode===id).length,id),1);
await page.evaluate(()=>{(ratedChoice=false,start(true));stop();persist();menu()});await pickGame(page,id);
await page.locator('#homeEdit').click();assert(await page.locator('#constructorPage').isVisible());
await page.locator('#constructorActions .danger').click();assert(await page.locator('#constructorModal').isVisible());await page.locator('#constructorConfirmAccept').click();assert.equal(await page.evaluate(id=>!!customGames[id],id),false);assert.equal(await page.evaluate(id=>readSave(id,'local'),id),null);
assert.equal(await page.locator('[data-variant="'+id+'"]').count(),0);assert.equal(await page.evaluate(id=>readResults().filter(r=>r.mode===id).length,id),1);console.log('Custom constructor special squares, worker, save, rules, snapshot, reload, results, edit and delete passed');
// Puzzle campaign: real navigation and game-style board interactions.
{
const pp=await browser.newPage({viewport:{width:390,height:790},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const puzzleErrors=[];pp.on('pageerror',e=>puzzleErrors.push(String(e)));
await pp.goto('http://127.0.0.1:'+server.address().port);
assert(await pp.locator('#bottomNav').isVisible());assert.equal(await pp.locator('#navGames').getAttribute('aria-current'),'page');
const brandBounds=await pp.locator('#brandHeader').boundingBox();const navBounds=await pp.locator('#bottomNav').boundingBox();assert(navBounds.y+navBounds.height<=791);assert(await pp.locator('#navGames').evaluate(el=>el.classList.contains('navActive')));
await pp.locator('#puzzleOpen').click();assert(await pp.locator('#puzzlePage').isVisible());assert(await pp.locator('#bottomNav').isVisible());assert.equal(await pp.locator('#puzzleOpen').getAttribute('aria-current'),'page');const puzzleBrandBounds=await pp.locator('#brandHeader').boundingBox();for(const k of ['x','y','width','height'])assert(Math.abs(brandBounds[k]-puzzleBrandBounds[k])<1,'Header shifted: '+k);const puzzleNavBounds=await pp.locator('#bottomNav').boundingBox();assert(Math.abs(puzzleNavBounds.x-navBounds.x)<2);assert(Math.abs(puzzleNavBounds.width-navBounds.width)<2);assert(Math.abs(puzzleNavBounds.y-navBounds.y)<3);for(const theme of ['light','dark']){await pp.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);const active=await pp.locator('#puzzleOpen').evaluate(el=>getComputedStyle(el).color),inactive=await pp.locator('#navGames').evaluate(el=>getComputedStyle(el).color);assert.notEqual(active,inactive);assert(await pp.locator('#bottomNav').evaluate(el=>el.classList.contains('segMotion')&&parseFloat(el.style.getPropertyValue('--seg-w'))>0))}
assert(await pp.locator('#puzzleHubView').isVisible());assert.equal(await pp.locator('#tacticsStart, #trainingOpen, #proceduralTitle, .endlessHero').count(),0);
assert(await pp.locator('#puzzlePage #brandHeader').isVisible());assert(await pp.locator('#puzzleMatchHeader').isHidden());assert.deepEqual(await pp.locator('#brandHeader .headerTools button').evaluateAll(xs=>xs.map(x=>x.id)),['streakBtn','statsBtn','settingsBtn']);
await pp.evaluate(()=>openSettings());assert(await pp.locator('#settingsModal').isVisible());await pp.evaluate(()=>window.taflBack());assert(await pp.locator('#settingsModal').isHidden());assert(await pp.locator('#puzzleHubView').isVisible());
await pp.locator('#streakBtn').click();assert(await pp.locator('#streakModal').isVisible());await pp.locator('#streakClose').click();assert(await pp.locator('#puzzleHubView').isVisible());
await pp.locator('#statsBtn').click();assert(await pp.locator('#statsPage').isVisible());await pp.locator('#statsBack').click();assert(await pp.locator('#puzzleHubView').isVisible());
for(const [width,height] of [[320,600],[790,390],[390,790]]){await pp.setViewportSize({width,height});for(const id of ['dailyPuzzleStart','proceduralStart']){await pp.locator('#'+id).scrollIntoViewIfNeeded();const fit=await pp.evaluate(id=>{const r=$(id).getBoundingClientRect(),n=$('bottomNav').getBoundingClientRect(),h=$('brandHeader').getBoundingClientRect();return r.bottom<=n.top+2&&h.top>=0&&r.top>=h.bottom-2&&document.documentElement.scrollWidth<=innerWidth+1},id);assert(fit,'Puzzle action '+id+' must be reachable at '+width+'x'+height)}}
assert.equal(await pp.locator('#puzzleRatingEmpty').count(),0);assert.equal(await pp.locator('.puzzleRecentSection,#puzzleRecentList,#puzzleHistoryMore').count(),0);assert.equal(await pp.locator('#puzzleAdaptiveNote').count(),0);
assert.equal(await pp.evaluate(()=>proceduralRating()),1000);assert.equal(await pp.locator('#proceduralDepthValue').count(),0);assert(await pp.locator('#proceduralCount').isVisible());
const puzzleLedger=await pp.evaluate(()=>JSON.stringify(readResults()));const initialElo=await pp.evaluate(()=>ratingSummary(readResults()).value);
const playPuzzle=async move=>{for(const i of move)await pp.locator('#puzzleBoard .sq').nth(i).click();if(await pp.locator('#puzzleFinish').isVisible()&&await pp.locator('#puzzleFinish').isEnabled())await pp.locator('#puzzleFinish').click();await pp.waitForFunction(()=>puzzleSession&&!puzzleSession.locked)};
await pp.locator('#dailyPuzzleStart').click();

 // Daily: progressive hints, one attempt, preserved lives and assisted success.
 const dailyInitial=await pp.evaluate(()=>({board:puzzleSession.g.b.join(','),turn:puzzleSession.g.turn,remaining:puzzleSession.remaining,log:puzzleSession.g.log.length,rating:proceduralRating(),ledger:JSON.stringify(proceduralStore.ledger),count:profileSolvedCount()}));
 assert([2,3].includes(dailyInitial.remaining));
 assert.equal(await pp.locator('#puzzleTask').textContent(),dailyInitial.remaining===2?'Win the game in two moves':'Win the game in three moves');
 assert.equal(await pp.locator('#puzzleTaskSteps .dailyHeart.alive').count(),5);
 assert(await pp.locator('#puzzleRestart').isHidden());assert(await pp.locator('#puzzleNext').isHidden());
 assert(await pp.locator('#dailyPlayControls #puzzleSolution').isVisible());
 const checkDailyLayout=async(w,h)=>{
  await pp.setViewportSize({width:w,height:h});await pp.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const g=await pp.evaluate(()=>{const r=id=>$(id).getBoundingClientRect(),b=r('puzzleBoard'),a=r('dailyBoardArea'),hint=r('puzzleSolution'),hearts=r('puzzleTaskSteps'),intro=$('puzzlePlayView').querySelector('.puzzleIntro').getBoundingClientRect();return {left:b.left,right:b.right,boardTop:b.top,boardBottom:b.bottom,areaTop:a.top,areaBottom:a.bottom,hintTop:hint.top,hintBottom:hint.bottom,heartsTop:hearts.top,heartsBottom:hearts.bottom,introTop:intro.top,introBottom:intro.bottom}});
  assert(g.left>=14&&g.right<=w-14&&g.hintBottom<=h+1&&g.heartsTop>=g.boardBottom-1,'Daily play fits '+w+'x'+h+' '+JSON.stringify(g));
  if(w<=h){assert(Math.abs((g.introTop-g.areaTop)-(g.boardTop-g.introBottom))<=3,'Daily objective centered');assert(Math.abs((g.heartsTop-g.boardBottom)-(g.hintTop-g.heartsBottom))<=3,'Daily hearts centered')}
 };
 for(const [w,h] of [[320,600],[790,390],[390,790],[800,1280],[1280,800]])await checkDailyLayout(w,h);
 await checkDailyLayout(390,790);await capture(pp,{path:'previews/daily-play.png'});
 await pp.locator('#puzzleSolution').click();assert.equal(await pp.locator('#puzzleBoard .puzzleHintFrom').count(),1);assert.equal(await pp.locator('#puzzleBoard .puzzleHintTo').count(),0);
 await pp.locator('#puzzleSolution').click();assert.equal(await pp.locator('#puzzleBoard .puzzleHintTo').count(),1);
 await pp.evaluate(()=>puzzleSubmit([-1,-2]));assert.equal(await pp.locator('#puzzleTaskSteps .dailyHeart.alive').count(),5);
 assert(await pp.evaluate(async()=>{const s=puzzleSession,m=s.e.moves(s.g.b,s.g.turn).find(m=>!s.solutions.some(x=>x.join()===m.join()));if(!m)return false;await puzzleSubmit(m);return true}));
 assert.equal(await pp.locator('#puzzleTaskSteps .dailyHeart.alive').count(),4);
 assert(await pp.evaluate(v=>puzzleSession.g.b.join(',')===v.board&&puzzleSession.g.turn===v.turn&&puzzleSession.remaining===v.remaining&&puzzleSession.g.log.length===v.log&&proceduralRating()===v.rating&&JSON.stringify(proceduralStore.ledger)===v.ledger&&profileSolvedCount()===v.count,dailyInitial));
 await pp.locator('#puzzleBack').click();assert.equal(await pp.locator('#dailyPuzzleStart').textContent(),'Continue puzzle');
 await pp.reload();await pp.locator('#puzzleOpen').click();await pp.locator('#dailyPuzzleStart').click();assert.equal(await pp.locator('#puzzleTaskSteps .dailyHeart.alive').count(),4);assert(await pp.evaluate(()=>puzzleSession.assisted));
 for(let i=0;i<5;i++){if(await pp.evaluate(()=>puzzleSession.finished))break;await playPuzzle(await pp.evaluate(()=>puzzleSession.solutions[0]))}
 assert(await pp.evaluate(()=>puzzleSession.finished&&!puzzleSession.failed&&dailyPuzzleSolved(dailyPuzzleDay())&&proceduralRating()===1000));
 assert.equal(await pp.locator('#puzzleResultTitle').textContent(),'Daily puzzle solved!');assert(await pp.locator('#dailyResultStreak').isVisible());assert.equal(await pp.locator('#dailyResultWeek .today.played .streakFlame').count(),1);assert(await pp.locator('#puzzleResultRetry').isHidden());
 await capture(pp,{path:'previews/daily-result.png'});await pp.locator('#puzzleResultNext').click();assert(await pp.locator('#dailyPuzzleStart').isHidden());assert.equal(await pp.locator('#dailyHubWeek .today.played .streakFlame').count(),1);assert.equal(await pp.evaluate(()=>startDailyPuzzle()),false);
 await capture(pp,{path:'previews/puzzles-hub.png'});
 // Independent installation: all five lives exhausted, no retry even after reload.
 const failedDaily=await browser.newPage({viewport:{width:390,height:790},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await failedDaily.goto('http://127.0.0.1:'+server.address().port);await failedDaily.locator('#puzzleOpen').click();await failedDaily.locator('#dailyPuzzleStart').click();
 for(let lives=4;lives>=0;lives--){assert(await failedDaily.evaluate(async()=>{const s=puzzleSession,m=s.e.moves(s.g.b,s.g.turn).find(m=>!s.solutions.some(x=>x.join()===m.join()));if(!m)return false;await puzzleSubmit(m);return true}));assert.equal(await failedDaily.locator('#puzzleTaskSteps .dailyHeart.alive').count(),lives)}
 assert(await failedDaily.locator('#puzzleResultModal').isVisible());assert(await failedDaily.locator('#puzzleResultRetry').isHidden());await failedDaily.locator('#puzzleResultNext').click();await failedDaily.reload();await failedDaily.locator('#puzzleOpen').click();assert.equal(await failedDaily.evaluate(()=>dailyAttemptStatus(dailyPuzzleDay())),'failed');assert(await failedDaily.locator('#dailyPuzzleStart').isHidden());assert.equal(await failedDaily.evaluate(()=>startDailyPuzzle()),false);await failedDaily.close();
assert(await pp.evaluate(async()=>{const p=ENDLESS_RESERVE.find(p=>p.mode==='magpie'&&p.depth===2),e=Engine(p.mode,2),g=puzzleState(p,e),m=p.solutions[0],q=e.record(g,m),baseline=p.tree[m.join()];const plan=await puzzleStrategicReply({p,e,remaining:1},q,baseline);return !!plan&&e.moves(q.b,q.turn).some(x=>x.join()===plan.m.join())&&plan.solutions.length>0}));
await pp.locator('#proceduralStart').click();assert(await pp.evaluate(()=>puzzleSession.procedural&&puzzleSession.ratedEligible));assert(await pp.locator('#brandHeader').isHidden());assert(await pp.locator('#puzzleMatchHeader').isVisible());
assert.equal(await pp.locator('#puzzleInstruction,#puzzleHint,#puzzleWrongHint').count(),0);assert(await pp.evaluate(()=>{const side=$('puzzleVariant');return side.classList.contains(puzzleSession.p.turn===1?'black':'white')&&side.textContent===''&&!!side.getAttribute('aria-label')}));
const quiet=await pp.locator('#puzzleBoard').boundingBox();await pp.evaluate(()=>{puzzleSession.message='reply';renderPuzzle()});const replying=await pp.locator('#puzzleBoard').boundingBox();for(const k of ['x','y','width','height'])assert(Math.abs(quiet[k]-replying[k])<1,'Puzzle board shifted: '+k);await pp.evaluate(()=>{puzzleSession.message='';renderPuzzle()});assert(await pp.locator('#puzzleFeedback').isHidden());
const gain=await pp.evaluate(()=>rankedDelta(1000,puzzleSession.difficulty,'solved'));
const id=await pp.evaluate(()=>puzzleSession.p.id);
await playPuzzle(await pp.evaluate(()=>puzzleSession.solutions[0]));
assert(await pp.evaluate(()=>!puzzleSession.finished));
const saved=await pp.evaluate(()=>({board:puzzleSession.g.b.join(''),remaining:puzzleSession.remaining}));
await pp.locator('#puzzleBack').click();assert.equal(await pp.evaluate(()=>proceduralRating()),1000);assert.equal(await pp.locator('#proceduralStart').textContent(),'Start puzzle');
await pp.reload();await pp.locator('#puzzleOpen').click();await pp.locator('#proceduralStart').click();
assert(await pp.evaluate(({id,saved})=>puzzleSession.p.id===id&&puzzleSession.g.b.join('')===saved.board&&puzzleSession.remaining===saved.remaining&&puzzleSession.ratedEligible,{id,saved}));
for(let i=0;i<5;i++){if(await pp.evaluate(()=>puzzleSession.finished))break;await playPuzzle(await pp.evaluate(()=>puzzleSession.solutions[0]))}
assert(await pp.evaluate(()=>puzzleSession.finished));assert.equal(await pp.evaluate(()=>proceduralRating()),1000+gain);assert.equal(await pp.locator('#streakNumber').textContent(),'1');assert(await pp.evaluate(()=>Object.values(proceduralStore.ledger).some(v=>v.outcome==='solved'&&v.day===streakLocalDay())));assert(await pp.locator('#puzzleResultModal').isVisible());assert(await pp.locator('#puzzleResultRating').isHidden());assert(await pp.locator('#puzzleHeaderCount').isHidden());
assert(await pp.locator('#puzzleResultRetry').isHidden());assert.equal(await pp.locator('#puzzleInstruction,#puzzleHint,#puzzleWrongHint').count(),0);assert.equal(await pp.locator('#puzzleResultNext').textContent(),'Next puzzle');assert(await pp.locator('#puzzleSolution').isHidden());await capture(pp,{path:'previews/puzzles-solved.png'});
await pp.locator('#puzzleResultClose').click();assert(await pp.locator('#puzzleResultModal').isHidden());assert(await pp.locator('#puzzleResultReopen').isVisible());await pp.locator('#puzzleResultReopen').click();assert(await pp.locator('#puzzleResultModal').isVisible());assert.equal(await pp.evaluate(()=>proceduralRating()),1000+gain);await pp.locator('#puzzleResultNext').click();const beforeHint=await pp.evaluate(()=>proceduralRating());
assert.equal(await pp.locator('#puzzleHint,#puzzleWrongHint,#puzzleInstruction').count(),0);
const hintBefore=await pp.evaluate(()=>({board:puzzleSession.g.b.join(''),remaining:puzzleSession.remaining,move:puzzleSession.solutions[0]}));assert.equal(await pp.locator('#puzzleSolution').textContent(),'Hint');await pp.locator('#puzzleSolution').click();await pp.locator('#actionButtons button').filter({hasText:'Free hint'}).click();const afterHint=await pp.evaluate(()=>proceduralRating());assert.equal(afterHint,beforeHint);assert(await pp.evaluate(()=>puzzleSession.freeHintUsed));assert(await pp.evaluate(v=>puzzleSession.g.b.join('')===v.board&&puzzleSession.remaining===v.remaining&&puzzleSession.selected===-1&&!$('puzzleBoard').querySelector('.sel')&&$('puzzleBoard').children[v.move[0]].classList.contains('puzzleHintFrom')&&!$('puzzleBoard').querySelector('.puzzleHintTo'),hintBefore));await pp.locator('#puzzleSolution').click();assert(await pp.evaluate(v=>$('puzzleBoard').children[v.move[1]].classList.contains('puzzleHintTo'),hintBefore));assert.equal(await pp.evaluate(()=>proceduralRating()),afterHint);
await pp.evaluate(()=>puzzleFail(puzzleSession));assert.equal(await pp.evaluate(()=>proceduralRating()),afterHint);assert(await pp.evaluate(()=>proceduralStore.ledger[puzzleSession.p.id]?.outcome==='assisted_free'));assert(await pp.locator('#puzzleResultModal').isVisible());assert(await pp.locator('#puzzleResultRetry').isVisible());assert(await pp.locator('#puzzleSolution').isHidden());assert.equal(await pp.locator('#puzzleResultTitle').textContent(),'Not solved');assert.equal(await pp.locator('#puzzleResultMoves,#puzzleResultBudget').count(),0);await capture(pp,{path:'previews/puzzles-failed.png'});await pp.evaluate(()=>window.taflBack());assert(await pp.locator('#puzzleResultModal').isHidden());await pp.locator('#puzzleResultReopen').click();await pp.locator('#puzzleResultRetry').click();for(let i=0;i<5;i++){if(await pp.evaluate(()=>puzzleSession.finished))break;await playPuzzle(await pp.evaluate(()=>puzzleSession.solutions[0]))}assert.equal(await pp.evaluate(()=>proceduralRating()),afterHint);assert(await pp.locator('#puzzleResultRetry').isHidden());assert(await pp.locator('#puzzleResultUnrated').isHidden());
await pp.locator('#puzzleResultNext').click();assert.equal(await pp.evaluate(()=>proceduralRating()),afterHint);
const beforeSkip=await pp.evaluate(()=>proceduralRating());await pp.locator('#puzzleNext').click();assert(await pp.evaluate(()=>proceduralRating())<beforeSkip);
const beforeRestart=await pp.evaluate(()=>proceduralRating());const restartId=await pp.evaluate(()=>puzzleSession.p.id);const restartLedger=await pp.evaluate(()=>JSON.stringify(proceduralStore.ledger));await pp.locator('#puzzleRestart').click();assert.equal(await pp.evaluate(()=>proceduralRating()),beforeRestart);assert(await pp.evaluate(()=>!puzzleSession.ratedEligible));
await playPuzzle(await pp.evaluate(()=>puzzleSession.solutions[0]));assert(await pp.evaluate(()=>!puzzleSession.finished));await pp.locator('#puzzleRestart').click();const afterRestart=await pp.evaluate(()=>proceduralRating());assert.equal(afterRestart,beforeRestart);assert(await pp.evaluate(id=>!puzzleSession.ratedEligible&&puzzleSession.p.id===id&&proceduralStore.restartIds.includes(id)&&puzzleSession.remaining===puzzleSession.p.depth,restartId));assert.deepEqual(JSON.parse(await pp.evaluate(()=>JSON.stringify(proceduralStore.ledger))),JSON.parse(restartLedger));
await pp.locator('#puzzleBack').click();await pp.reload();await pp.locator('#puzzleOpen').click();assert.equal(await pp.evaluate(()=>proceduralRating()),afterRestart);assert.equal(await pp.locator('#puzzleRatingGraph').count(),0);assert.equal(await pp.locator('#puzzleRecentList').count(),0);await pp.evaluate(()=>{const before=proceduralRequest;proceduralRequest=true;updateProceduralUI();if(!proceduralStore.active||!$('proceduralStatus').hidden||!proceduralRequest)throw Error('Resume preparation status');proceduralRequest=before;updateProceduralUI()});await capture(pp,{path:'previews/puzzles-progress.png'});
assert.equal(await pp.locator('#streakNumber').textContent(),'1');await pp.locator('#statsBtn').click();assert.equal(await pp.locator('#profilePuzzleRatingValue').count(),0);assert(await pp.locator('#profileActivityGrid [aria-current=date]').evaluate(el=>Number(el.dataset.intensity)>0));await capture(pp,{path:'previews/profile-activity.png'});await pp.locator('#statsBack').click();
await pp.locator('#proceduralStart').click();assert(await pp.evaluate(id=>puzzleSession.p.id===id&&!puzzleSession.ratedEligible&&proceduralStore.restartIds.includes(id),restartId));await pp.evaluate(()=>puzzleFail(puzzleSession));assert.equal(await pp.evaluate(()=>proceduralRating()),afterRestart);assert(await pp.locator('#puzzleResultUnrated').isHidden());await pp.locator('#puzzleResultRetry').click();for(let i=0;i<5;i++){if(await pp.evaluate(()=>puzzleSession.finished))break;await playPuzzle(await pp.evaluate(()=>puzzleSession.solutions[0]))}assert(await pp.evaluate(()=>puzzleSession.finished&&!puzzleSession.failed));assert.deepEqual(JSON.parse(await pp.evaluate(()=>JSON.stringify(proceduralStore.ledger))),JSON.parse(restartLedger));assert(await pp.locator('#puzzleResultUnrated').isHidden());await pp.locator('#puzzleResultNext').click();
await pp.locator('#puzzleBack').click();
await pp.evaluate(()=>{stopProcedural();proceduralStore.active=null;proceduralStore.seen=ENDLESS_RESERVE.map(p=>p.key);proceduralStore.queue=[];saveProcedural();renderPuzzleHub()});
await pp.locator('#proceduralStart').click();assert(await pp.evaluate(()=>puzzleSession.proceduralReview));const reviewRating=await pp.evaluate(()=>proceduralRating());await pp.locator('#puzzleNext').click();assert.equal(await pp.evaluate(()=>proceduralRating()),reviewRating);
await pp.locator('#puzzleBack').click();assert(await pp.evaluate(()=>!proceduralWorker&&!proceduralActive));
for(const locale of ['ru','es','en']){await pp.evaluate(l=>{lang=l;applyLanguage()},locale);assert(await pp.locator('#puzzleSolvedLabel').textContent());assert(await pp.locator('#navPuzzlesLabel').textContent())}
assert.equal(await pp.evaluate(()=>JSON.stringify(readResults())),puzzleLedger);assert.equal(await pp.evaluate(()=>ratingSummary(readResults()).value),initialElo);
await pp.locator('#navGames').click();assert(await pp.locator('#puzzlePage').isHidden());assert(await pp.locator('main > #brandHeader').isVisible());
assert.deepEqual(puzzleErrors,[]);await pp.close();
console.log('Ranked endless puzzles: navigation, reserve, restart, scoring, persistence, assistance and isolated Elo passed');
}

// Design system contract: check computed primitives across actual screens.
{
 const ds=await browser.newPage({viewport:{width:390,height:790},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const errors=[];ds.on('pageerror',e=>errors.push(String(e)));await ds.goto('http://127.0.0.1:'+server.address().port);
 for(const theme of ['light','dark']){
  await ds.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
  await ds.evaluate(()=>{setup('brandubh');opponent='ai';updateMenu()});
  const style=await ds.evaluate(()=>{const cs=id=>getComputedStyle($(id)),sw=cs('ratedChoice');return {radius:cs('setupCard').borderRadius,separator:cs('ratedPanel').borderTopWidth,footer:cs('setupActions').borderTopWidth,switchWidth:sw.width,switchHeight:sw.height,label:cs('ratedChoiceLabel').fontSize}});
  assert.equal(style.radius,'22px');assert.equal(style.separator,'0px');assert.equal(style.footer,'0px');assert.equal(style.switchWidth,'44px');assert.equal(style.switchHeight,'26px');assert.equal(style.label,'13px');
  await capture(ds,{path:'previews/design-setup-'+theme+'.png'});
  await ds.evaluate(()=>menu());await ds.evaluate(()=>openSettings());
  for(const id of ['soundEnabled','hapticEnabled','animationEnabled','tutorialVisible']){const st=await ds.locator('#'+id).evaluate(x=>({role:x.getAttribute('role'),width:getComputedStyle(x).width,height:getComputedStyle(x).height}));assert.deepEqual(st,{role:'switch',width:'44px',height:'26px'})}
  assert(await ds.locator('#settingsModal .settingsLine').evaluateAll(xs=>xs.every(x=>getComputedStyle(x).borderBottomWidth==='0px')));
  await capture(ds,{path:'previews/design-settings-'+theme+'.png'});await ds.locator('#closeSettings').click();
  await ds.locator('#statsBtn').click();await ds.locator('#profileStatsTab').click();
  const metrics=await ds.locator('#statsAi>div').first().evaluate(x=>({radius:getComputedStyle(x).borderRadius,padding:getComputedStyle(x).padding,font:getComputedStyle(x.querySelector('strong')).fontSize}));assert.equal(metrics.radius,'22px');assert.equal(metrics.padding,'12px');assert.equal(metrics.font,'26px');
  await capture(ds,{path:'previews/design-statistics-'+theme+'.png'});await ds.locator('#statsBack').click();
  await ds.locator('#puzzleOpen').click();assert(await ds.locator('.trainingHubMetrics').isVisible());assert.equal(await ds.locator('.trainingHubMetrics #proceduralCount').count(),1);assert(await ds.locator('#trainingHubRating').isVisible());assert.equal(await ds.locator('#dailyHubWeek .dailyResultDay').count(),7);assert.equal(await ds.locator('#puzzleRatingGraph').count(),0);await capture(ds,{path:'previews/design-puzzles-'+theme+'.png'});await ds.locator('#navGames').click();
 }
 // Retired games remain in storage for compatibility, but are no longer exposed in the UI.
 await ds.evaluate(()=>{menu();for(const d of savedGames())deleteSaved(d.gameId);refreshSave()});
 await ds.evaluate(()=>openSettings());assert(await ds.locator('#galleryManageBtn').isHidden());await ds.locator('#closeSettings').click();
 await ds.evaluate(()=>{mode='magpie';opponent='local';ratedChoice=false;start();stop();persist();menu()});
 const legacy=await ds.evaluate(()=>readSave('magpie','local').gameId);
 await ds.evaluate(()=>openSettings());assert(await ds.locator('#galleryManageBtn').isHidden());await ds.locator('#closeSettings').click();assert(await ds.evaluate(id=>readSave('magpie','local')?.gameId===id&&!currentGameMode('magpie')&&!statsGameOptions().some(([k])=>k==='magpie'),legacy));await ds.evaluate(()=>{resume('magpie','local');openSavedGames('magpie')});assert(await ds.locator('#game').isHidden());assert(await ds.locator('#savedGamesModal').isHidden());
 const lessonInfo=await ds.evaluate(()=>({n:tutorialLessons().length,reading:tutorialLessons().filter(l=>l.read).length,families:[...new Set(tutorialLessons().map(l=>l.variant))].sort()}));assert.deepEqual(lessonInfo,{n:27,reading:5,families:['berserk','brandubh','copenhagen','tablut']});
 await ds.evaluate(()=>{tutorialProgress.started=true;tutorialProgress.next='magpie';openTutorial()});assert.equal(await ds.evaluate(()=>tutorialLessons()[tutorialSession.index].id),'shield');await ds.evaluate(()=>closeTutorial());
 assert.deepEqual(errors,[]);await ds.close();
}
// Mock remote calls; no CI users are created in the production database.
{
 const op=await browser.newPage({viewport:{width:390,height:790},reducedMotion:'reduce'});const errors=[];op.on('pageerror',e=>errors.push(String(e)));let room=null,otherRoom=null,archive=[],invites=[],friends=[],releaseMove=null,delayMove=false,rejectMove=false;const player={code:'ABCDEF123456',public_id:135790,name:'Host',online:true,linked:true},friendPlayer={code:'123456ABCDEF',public_id:246810,name:'Friend',online:true,linked:true};const fixture={id:'mock-room',code:'K7M4P2',family:'brandubh',board_size:7,host_side:1,clock_minutes:0,host_name:'Host',guest_name:null,is_host:true,status:'waiting',moves:[],winner:0,finish_reason:''};
 await op.route('https://nzwzqodtaizvdvrafdul.supabase.co/**',async route=>{const url=route.request().url(),body=route.request().postDataJSON();let data=null;if(url.includes('/auth/'))data={access_token:'mock-access',refresh_token:'mock-refresh',expires_in:3600};else switch(body.action){case 'state':{const selected=body.payload?.room_id===otherRoom?.id&&otherRoom?otherRoom:room;data={room:selected?{...selected,server_now:new Date().toISOString()}:null,rooms:[room,otherRoom].filter(r=>r&&!r.winner).map(r=>({...r,move_count:r.moves.length,moves:undefined})),invites,player,friends};break}case 'profile':data=player;break;case 'friend_search':data=['Friend','246810'].includes(body.payload.name_query)?[friendPlayer]:[];break;case 'friend_request':{data={id:'friend-test',status:'pending',incoming:false,player:friendPlayer};friends=[data];break}case 'friend_rename':{const f=friends.find(x=>x.id===body.payload.friend_id);f.alias=body.payload.alias;data=f;break}case 'friend_accept':{const f=friends.find(x=>x.id===body.payload.friend_id);f.status='accepted';data=f;break}case 'friend_decline':case 'friend_cancel':case 'friend_remove':{const f=friends.find(x=>x.id===body.payload.friend_id);data={...f,status:'removed'};friends=[];break}case 'direct_invite':{data={id:'direct-test',kind:'direct',status:'pending',incoming:false,opponent:friendPlayer.name,family:body.payload.family,board_size:body.payload.board_size,clock_minutes:body.payload.clock_minutes,your_side:body.payload.side};invites=[data,...invites];break}case 'direct_cancel':{const i=invites.find(x=>x.id===body.payload.invite_id);i.status='cancelled';data=i;break}case 'direct_accept':{const i=invites.find(x=>x.id===body.payload.invite_id);room={...fixture,id:'direct-room',family:i.family,board_size:i.board_size,host_side:3-i.your_side,is_host:false,guest_name:'Host',host_name:friendPlayer.name,status:'paired'};i.status='accepted';i.new_room_id=room.id;data=room;break}case 'history':data={items:archive.map(r=>({...r,move_count:r.moves.length,moves:[]})),more:false};break;case 'detail':data=archive.find(r=>r.id===body.payload.room_id)||{error:'ROOM_UNAVAILABLE'};break;case 'invite':{const source=archive.find(r=>r.id===body.payload.room_id);const inv={id:'invite-'+(invites.length+1),source_id:source.id,status:'pending',incoming:false,opponent:source.is_host?source.guest_name:source.host_name,family:source.family,board_size:source.board_size,clock_minutes:source.clock_minutes};invites=[inv,...invites];data=inv;break}case 'decline':case 'cancel_invite':{const i=invites.find(x=>x.id===body.payload.invite_id);i.status=body.action==='decline'?'declined':'cancelled';data=i;break}case 'accept':{const i=invites.find(x=>x.id===body.payload.invite_id),source=archive.find(r=>r.id===i.source_id);room={...source,id:'rematch-'+i.id,host_side:3-source.host_side,moves:[],winner:0,finish_reason:'',status:'paired'};i.status='accepted';i.new_room_id=room.id;data=room;break}case 'current':data=otherRoom&&body.payload?.room_id===otherRoom.id?otherRoom:room;break;case 'create':room={...fixture,...body.payload,host_name:'Host'};data=room;break;case 'preview':data=body.payload.code==='K7M4P2'?{...fixture,is_host:false}:{error:'ROOM_UNAVAILABLE'};break;case 'join':room={...fixture,guest_name:'Guest',is_host:false,status:'paired'};data=room;break;case 'move':if(delayMove)await new Promise(resolve=>releaseMove=resolve);if(rejectMove){data={error:'ILLEGAL_MOVE'};break}room={...room,moves:[...room.moves,body.path]};data=room;break;case 'resign':room={...room,winner:room.is_host?3-room.host_side:room.host_side,finish_reason:'resigned',finished_at:new Date().toISOString()};archive=[room,...archive];data=room;break;case 'close':room=null;break}if(data?.id)data={...data,server_now:new Date().toISOString()};await route.fulfill({json:data})});
 await op.goto('http://127.0.0.1:'+server.address().port);
 await op.evaluate(()=>setup('brandubh'));assert(await op.locator('#opponentPanel').isVisible());assert(await op.locator('#opponents [data-value=online]').isHidden());await op.locator('#setupBack').click();
 await op.locator('#navOnline').click();await op.getByRole('button',{name:'Create game',exact:true}).click();await op.locator('.onlineFamily').first().click();assert.equal(await op.evaluate(()=>opponent),'online');assert(await op.locator('#opponentPanel').isHidden());assert(await op.locator('#ratedPanel').isHidden());assert(await op.locator('#sidePanel').isVisible());assert(await op.locator('#clockPanel').isVisible());await op.locator('#sides [data-value="1"]').click();await op.locator('#play').click();await op.locator('.onlineCodeCard strong').waitFor();assert.equal(await op.locator('.onlineCodeCard strong').textContent(),'K7M4P2');const nativeDialogs=[];op.on('dialog',async d=>{nativeDialogs.push(d.type());await d.dismiss()});await op.getByRole('button',{name:'Close room',exact:true}).click();await op.locator('#actionModal').waitFor();assert.equal(await op.locator('#actionTitle').textContent(),'Close room?');await op.locator('#actionButtons').getByRole('button',{name:'Cancel',exact:true}).click();assert(await op.locator('#actionModal').isHidden());assert.equal(nativeDialogs.length,0);await op.getByRole('button',{name:'Close room',exact:true}).click();await op.locator('#actionButtons').getByRole('button',{name:'Close room',exact:true}).click();await op.locator('.onlineLobbyActions').waitFor();assert.equal(await op.locator('.onlineActiveCard').count(),0);await op.waitForFunction(()=>document.querySelector('#onlineContent').classList.contains('emptyOnlineHub'));assert(await op.locator('.onlineEmptyState svg').isVisible());const emptyStart=await op.locator('.onlineStart').boundingBox(),emptyState=await op.locator('.onlineEmptyState').boundingBox(),emptyActions=await op.locator('.onlineLobbyActions').boundingBox(),emptyNav=await op.locator('#bottomNav').boundingBox();assert(emptyStart.y+emptyStart.height<=emptyState.y&&emptyState.y+emptyState.height<=emptyActions.y+1&&emptyActions.y+emptyActions.height<=emptyNav.y+2,'ways to start come first, links stay above navigation');await op.getByRole('button',{name:'Create game',exact:true}).click();await op.locator('.onlineFamily').first().click();await op.locator('#sides [data-value="1"]').click();await op.locator('#play').click();await op.locator('.onlineCodeCard strong').waitFor();
 await op.locator('#onlineBack').click();await op.getByRole('button',{name:'Open room',exact:true}).waitFor();assert.equal(await op.locator('.onlineSectionTitle').textContent(),'Active games');const lobbyStart=await op.locator('.onlineStart').boundingBox(),lobbyCard=await op.locator('.onlineActiveCard').first().boundingBox(),lobbyActions=await op.locator('.onlineLobbyActions').boundingBox();assert(lobbyStart.y+lobbyStart.height<=lobbyCard.y&&lobbyCard.y+lobbyCard.height<=lobbyActions.y+1,'active games stand between start and links');await op.locator('#navGames').click();await op.locator('#puzzleOpen').click();assert(await op.locator('#puzzleHubView').isVisible());await op.locator('#navOnline').click();await op.getByRole('button',{name:'Open room',exact:true}).click();room={...room,status:'paired',guest_name:'Guest',host_side:1};await op.locator('#onlineBoard .sq').first().waitFor();assert.equal(await op.locator('#onlineHeading').innerText(),'vs Guest');assert.equal(await op.locator('#onlineBoard.board').count(),1);assert.equal(await op.locator('.onlineMatchSeat .activePlayer .count').evaluate(el=>getComputedStyle(el).display),'flex');assert.equal(await op.locator('.onlineBoardWrap .rankLabels span').count(),7);const geom=await op.locator('#onlineBoard').boundingBox();assert(geom.y+geom.height/2>300&&geom.y+geom.height/2<500,'online board vertically centered');for(const [width,height] of [[1024,600],[1280,800]]){await op.setViewportSize({width,height});const b=await op.locator('#onlineBoard').boundingBox(),side=await op.locator('.onlineMatchUpper').boundingBox();assert(b&&b.width>=300&&b.x>=0&&b.y>=0&&b.y+b.height<=height+1&&b.x+b.width<=side.x+2,'Tablet online board geometry');}await capture(op,{path:'previews/tablet-online-match.png'});await op.setViewportSize({width:390,height:790});assert.equal(await op.locator('#onlineBoard .sq.goal').first().evaluate(el=>getComputedStyle(el).boxShadow),'none');const mv=await op.evaluate(()=>onlineEngine.moves(onlineState.b,onlineState.turn)[0]);delayMove=true;await op.locator('#onlineBoard [data-square="'+mv[0]+'"]').click();await op.locator('#onlineBoard [data-square="'+mv[1]+'"]').click();await op.waitForFunction(()=>!!onlinePending);assert.equal(await op.evaluate(()=>onlineRoom.moves.length),0);assert.equal(await op.locator('#onlineBoard [data-square="'+mv[1]+'"] .piece').count(),1);assert.equal(await op.locator('#onlineBoard [data-square="'+mv[0]+'"] .piece').count(),0);assert.equal(await op.locator('#onlineContent').getByText(/Connecting|Sending move/).count(),0);assert.equal(await op.locator('.onlineStatus').textContent(),'Opponent’s turn');for(let i=0;i<100&&!releaseMove;i++)await new Promise(r=>setTimeout(r,10));assert(releaseMove);releaseMove();delayMove=false;await op.waitForFunction(()=>onlineRoom.moves.length===1&&!onlinePending);const reply=await op.evaluate(()=>onlineEngine.moves(onlineState.b,onlineState.turn)[0]);room={...room,moves:[...room.moves,reply]};await op.waitForFunction(()=>onlineRoom.moves.length===2);const bad=await op.evaluate(()=>onlineEngine.moves(onlineState.b,onlineState.turn)[0]);rejectMove=true;await op.locator('#onlineBoard [data-square="'+bad[0]+'"]').click();await op.locator('#onlineBoard [data-square="'+bad[1]+'"]').click();await op.waitForFunction(()=>!onlinePending&&!onlineBusy&&onlineError==='illegal');assert.equal(await op.locator('#onlineBoard [data-square="'+bad[0]+'"] .piece').count(),1);assert.equal(await op.evaluate(()=>onlineRoom.moves.length),2);rejectMove=false;await op.waitForFunction(()=>!onlineError);await capture(op,{path:'previews/online-game.png'});await op.locator('#onlineBack').click();assert.equal(await op.locator('.onlineLobbyTitle').innerText(),'vs Guest');assert.equal(await op.locator('.onlineLobbyTurn').innerText(),'Your turn');otherRoom={...fixture,id:'mock-other',family:'tablut',board_size:9,status:'paired',guest_name:'Second',host_side:2};await op.locator('.onlineActiveCard').nth(1).waitFor();assert.equal(await op.locator('.onlineActiveCard').count(),2);await op.locator('.onlineActiveCard').filter({hasText:'vs Second'}).getByRole('button',{name:'Continue game'}).click();await op.locator('#onlineBoard .sq').first().waitFor();assert.equal(await op.locator('#onlineBoard .sq').count(),81);assert.equal(await op.evaluate(()=>onlineRoom.id),'mock-other');await op.locator('#onlineBack').click();await op.locator('.onlineActiveCard').filter({hasText:'vs Guest'}).getByRole('button',{name:'Continue game'}).click();await op.waitForFunction(()=>onlineRoom?.id==='mock-room'&&onlineRoom.moves.length===2);otherRoom=null;await op.locator('#onlineBack').click();assert.equal(await op.locator('#onlineContent').getByText(/Private · unrated|Current room|Friend connected|Off/).count(),0);await op.reload();await op.locator('#navOnline').click();await op.getByRole('button',{name:'Continue game',exact:true}).click();await op.waitForFunction(()=>onlineRoom.moves.length===2);const beforeMenu=await op.locator('#onlineBoard').boundingBox();await op.locator('#onlineMenuBtn').click();assert(await op.locator('#actionModal').isVisible());assert.deepEqual(await op.locator('#onlineBoard').boundingBox(),beforeMenu);assert.equal(await op.locator('#actionButtons').getByText('Leave game',{exact:true}).count(),0);await op.locator('#actionButtons').getByRole('button',{name:'Game log',exact:true}).click();await op.locator('#historyModal').waitFor();assert.equal(await op.locator('#log .historyRow').count(),1);assert.match(await op.locator('#log .historyRow').textContent(),/⚫.*⚪/);await op.locator('#copyHistory').click();assert.match(await op.locator('#exportText').inputValue(),/Rules JSON:/);assert.match(await op.locator('#exportText').inputValue(),/Host/);assert.match(await op.locator('#exportText').inputValue(),/Guest/);await op.locator('#closeHistory').click();await op.locator('#actionButtons').getByRole('button',{name:'Resign',exact:true}).click();await op.locator('#actionButtons').getByRole('button',{name:'Resign',exact:true}).click();await op.locator('#resultModal').waitFor();assert.equal(await op.locator('#resultTotalMoves').textContent(),'2');assert.equal(await op.locator('#resultBlackName').textContent(),'Host');assert.equal(await op.locator('#resultWhiteName').textContent(),'Guest');assert.equal(await op.locator('#resultModal').getAttribute('data-outcome'),'loss');assert(await op.locator('#resultRating').isHidden());assert(await op.locator('#resultUndo').isHidden());assert.equal(await op.locator('.onlineResult').count(),0);await op.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.copiedGame=v}}));await op.locator('#resultLog').click();assert(await op.evaluate(()=>window.copiedGame===onlineHistoryText()&&$('historyModal').hidden));await op.locator('#matchReview').click();await op.locator('.matchReviewSheet').waitFor();await op.locator('.matchReviewSheet header button:last-child').click();await op.evaluate(()=>delete navigator.clipboard);await op.locator('#resultModal').waitFor();await op.locator('#resultClose').click();assert(await op.locator('#resultModal').isHidden());await op.locator('#onlineMenuBtn').click();await op.locator('#resultModal').waitFor();await op.locator('#newGameAction').click();await op.locator('#onlineResultInvite').getByText(/Invitation sent/).waitFor();await op.locator('#onlineResultInvite').getByRole('button',{name:'Cancel invitation'}).click();await op.locator('#newGameAction').waitFor();await capture(op,{path:'previews/online-result.png'});await op.getByRole('button',{name:'Back to lobby',exact:true}).click();assert.equal(await op.getByRole('button',{name:'Continue game',exact:true}).count(),0);await op.getByRole('button',{name:'Game history',exact:true}).click();await op.getByRole('button',{name:'Replay',exact:true}).click();await op.locator('.onlineReplayPly').waitFor();assert.equal(await op.locator('.onlineReplayPly').textContent(),'0 / 2');await op.getByRole('button',{name:'Final position',exact:true}).click();assert.equal(await op.locator('.onlineReplayPly').textContent(),'2 / 2');for(const height of [790,640]){await op.setViewportSize({width:height===640?360:390,height});await op.waitForFunction(()=>{const p=document.querySelector('#onlineContent'),f=document.querySelector('.onlineReplayFooter'),b=document.querySelector('.onlineReplayBoardSlot .board');return p&&f&&b&&f.getBoundingClientRect().bottom<=p.getBoundingClientRect().bottom+2&&b.getBoundingClientRect().bottom<=f.getBoundingClientRect().top+2});}await op.setViewportSize({width:390,height:790});await capture(op,{path:'previews/online-replay.png'});await op.getByRole('button',{name:'Previous',exact:true}).click();assert.equal(await op.locator('.onlineReplayPly').textContent(),'1 / 2');await op.getByRole('button',{name:'Move 0',exact:true}).click();assert.equal(await op.locator('.onlineReplayPly').textContent(),'0 / 2');await op.getByRole('button',{name:'Game log',exact:true}).click();await op.locator('#historyModal').waitFor();await op.locator('#copyHistory').click();assert.match(await op.locator('#exportText').inputValue(),/Guest/);await op.locator('#closeHistory').click();await op.getByRole('button',{name:'Request rematch',exact:true}).click();await op.getByText(/Invitation sent/).waitFor();await op.locator('#onlineBack').click();await op.locator('#onlineBack').click();await op.getByRole('button',{name:'Invitations',exact:true}).click();await op.getByRole('button',{name:'Cancel invitation',exact:true}).click();await op.waitForFunction(()=>onlineInvites.some(i=>i.id==='invite-2'&&i.status==='cancelled'));const incoming={id:'incoming-test',source_id:archive[0].id,status:'pending',incoming:true,opponent:'Guest',family:'brandubh',board_size:7,clock_minutes:0};invites=[incoming,...invites];await op.getByRole('button',{name:'Decline',exact:true}).waitFor();await op.getByRole('button',{name:'Decline',exact:true}).click();await op.waitForFunction(()=>onlineInvites.some(i=>i.id==='incoming-test'&&i.status==='declined'));invites=[{...incoming,id:'incoming-accept',status:'pending'},...invites];await op.getByRole('button',{name:'Accept',exact:true}).waitFor();await op.getByRole('button',{name:'Accept',exact:true}).click();await op.locator('#onlineBoard .sq').first().waitFor();assert.equal(await op.evaluate(()=>onlineRoom.host_side),2);assert.equal(await op.evaluate(()=>onlineRoom.moves.length),0);await op.locator('#onlineMenuBtn').click();await op.locator('#actionButtons').getByRole('button',{name:'Resign',exact:true}).click();await op.locator('#actionButtons').getByRole('button',{name:'Resign',exact:true}).click();await op.locator('#resultModal').waitFor();await op.getByRole('button',{name:'Back to lobby',exact:true}).click();await op.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=> 'TAFL Club · Room code: K7M4P2'}}));await op.locator('.onlineCodeForm button').click();await op.waitForFunction(()=>$('onlineHubCode').value==='K7M4P2');await op.locator('#onlineHubCode').fill('');assert.equal(await op.locator('.onlineCodeForm button').textContent(),await op.evaluate(()=>ow('paste')));await op.evaluate(()=>{const data=new DataTransfer();data.setData('text','TAFL Club · Room code: K7M4P2');$('onlineHubCode').dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}))});assert.equal(await op.locator('#onlineHubCode').inputValue(),'K7M4P2');await op.locator('.onlineCodeForm button').click();await op.getByRole('button',{name:'Join game',exact:true}).click();await op.locator('#onlineBoard .sq').first().waitFor();assert.equal(await op.evaluate(()=>onlineRoom.is_host),false);room={...room,clock_minutes:5,black_ms:300000,white_ms:300000,turn_started_at:new Date(Date.now()-3000).toISOString()};await op.locator('.onlineClock').first().waitFor();assert.equal(await op.locator('.onlineClock').count(),2);assert.equal(await op.locator('.onlineClock[data-side="2"]').textContent(),'5:00');const remaining=await op.evaluate(()=>onlineClockLeft(1));await op.locator('#onlineMenuBtn').click();await op.waitForFunction(v=>onlineClockLeft(1)<v-500,remaining);await op.locator('#actionButtons').getByRole('button',{name:'Resume',exact:false}).click();await op.reload();await op.locator('#navOnline').click();await op.getByRole('button',{name:'Continue game',exact:true}).click();await op.locator('.onlineClock').first().waitFor();assert(await op.evaluate(v=>onlineClockLeft(1)<v,remaining));room={...room,winner:2,black_ms:0,turn_started_at:null,finish_reason:'timeout'};await op.locator('#resultModal').waitFor();assert.equal(await op.locator('#resultCause').textContent(),'Time ran out');assert.equal(await op.locator('#resultBlackTime').textContent(),'5:00');await op.locator('#resultSummary summary').click();assert(await op.locator('#resultSideTimeLabel').isVisible());await op.getByRole('button',{name:'Back to lobby',exact:true}).click();await op.getByRole('button',{name:'Friends',exact:true}).click();await op.getByRole('button',{name:'Add friend',exact:true}).click();await op.locator('#onlineFriendCode').fill('Friend');assert.equal(await op.locator('#onlineFriendCode').evaluate(el=>getComputedStyle(el).outlineOffset),'-2px');await op.getByRole('button',{name:'Search',exact:true}).click();await op.getByText('ID: 246810',{exact:true}).waitFor();await op.locator('#onlineFriendCode').fill('246810');await op.getByRole('button',{name:'Search',exact:true}).click();await op.getByRole('button',{name:'Send request',exact:true}).click();await op.getByText(/Friend request sent/).waitFor();friends=[{id:'friend-test',status:'pending',incoming:true,player:friendPlayer}];await op.getByRole('button',{name:'Accept',exact:true}).waitFor();await op.getByRole('button',{name:'Accept',exact:true}).click();await op.waitForFunction(()=>onlineFriends.some(f=>f.status==='accepted'));await op.locator('#onlineBack').click();await op.getByRole('button',{name:'Friends',exact:true}).click();assert.equal(await op.locator('.onlineOwnId').count(),0);assert.equal(await op.locator('.onlineFriendAvatar').count(),1);await op.getByRole('button',{name:'Friend options',exact:true}).click();assert.deepEqual(await op.locator('#actionButtons button').allTextContents(),['Rename friend','Remove friend']);await op.getByRole('button',{name:'Rename friend',exact:true}).click();await op.locator('#onlineFriendAlias').fill('My friend');await op.locator('#actionButtons').getByRole('button',{name:'Save',exact:true}).click();await op.locator('.onlineFriendIdentity').getByText('My friend',{exact:true}).waitFor();await op.locator('.onlineFriendCard').getByRole('button',{name:'Play',exact:true}).click();await op.locator('.onlineFamily').first().click();assert.equal(await op.locator('#play').textContent(),'Invite to play');await op.locator('#play').click();await op.getByText(/Invitation sent · Friend/).waitFor();await op.locator('.onlineInviteCard').filter({hasText:'Invitation sent · Friend'}).getByRole('button',{name:'Cancel invitation'}).click();await op.waitForFunction(()=>onlineInvites.some(i=>i.id==='direct-test'&&i.status==='cancelled'));invites=[{id:'direct-incoming',kind:'direct',status:'pending',incoming:true,opponent:'Friend',family:'brandubh',board_size:7,clock_minutes:0,your_side:2},...invites];await op.getByRole('button',{name:'Accept',exact:true}).waitFor();await op.getByRole('button',{name:'Accept',exact:true}).click();await op.locator('#onlineBoard .sq').first().waitFor();assert.equal(await op.evaluate(()=>onlineRoom.id),'direct-room');assert.equal(await op.evaluate(()=>onlineRoom.host_side),1);await op.locator('#onlineBack').click();await op.locator('#navGames').click();archive=Array.from({length:6},(_,i)=>({...fixture,id:'profile-archive-'+i,status:'paired',guest_name:'Guest '+i,winner:2,finished_at:new Date(Date.now()-i*60000).toISOString()}));await op.locator('#statsBtn').click();await op.locator('#profileStatsTab').click();await op.locator('#profileRecentModes [data-kind=online]').click();await op.locator('#statsRecent .profileOnlineGame').nth(4).waitFor();assert.equal(await op.locator('#statsRecent .profileOnlineGame').count(),5);await op.locator('#statsRecentMore').click();await op.locator('#onlineContent .onlineArchiveMeta').nth(5).waitFor();assert.equal(await op.locator('#onlineContent .onlineArchiveMeta').count(),6);await op.locator('#onlineBack').click();await op.locator('#statsRecent .profileOnlineGame').nth(4).waitFor();assert(await op.locator('#profileStatistics').isVisible());await op.locator('#statsRecent .profileOnlineGame').first().click();await op.locator('.onlineReplayPly').waitFor();await op.locator('#onlineBack').click();await op.locator('#profileStatistics').waitFor();await op.locator('#statsRecent .profileOnlineGame').nth(4).waitFor();assert.deepEqual(errors,[]);await op.close();console.log('Online setup isolation, pairing, moves, resume, resignation, joining and profile history passed');
}
// OAuth uses a simulated external browser and verified user records. No real credentials or accounts.
{
 const ap=await browser.newPage({viewport:{width:390,height:790}});const errors=[];ap.on('pageerror',e=>errors.push(String(e)));
 const guest={id:'guest-id',is_anonymous:true,identities:[]},linked={id:'guest-id',is_anonymous:false,email:'test@example.invalid',user_metadata:{full_name:'Google Name',avatar_url:'https://lh3.googleusercontent.com/test-avatar'},identities:[{provider:'google'}]},other={...linked,id:'other-id'};
 let current=guest,exchangeUser=linked,failLink=false,opened='',verifier='',cloudRecords={},mergeCalls=0;
 const session=(u,token)=>({access_token:token,refresh_token:'refresh-'+token,expires_in:3600,user:u});
 await ap.route('https://nzwzqodtaizvdvrafdul.supabase.co/**',async route=>{
  const req=route.request(),url=new URL(req.url());let data,status=200;
  if(url.pathname.endsWith('/signup'))data=session(guest,'guest-token');
  else if(url.pathname.endsWith('/user/identities/authorize')){if(failLink){data={error_code:'identity_already_exists'};status=422}else data={url:'https://accounts.google.com/o/oauth2/v2/auth?test=1'}}
  else if(url.pathname.endsWith('/user'))data=req.headers().authorization==='Bearer guest-token'?guest:current;
  else if(url.pathname.endsWith('/token')&&url.searchParams.get('grant_type')==='pkce'){const body=req.postDataJSON();verifier=body.code_verifier;current=exchangeUser;data=session(exchangeUser,'linked-token')}
  else if(url.pathname.endsWith('/logout')){await route.fulfill({status:204,body:''});return}
  else if(url.pathname.endsWith('/tafl_account_action')){const body=req.postDataJSON();if(body.action==='merge_ticket')data={ticket:'test-ticket'};else if(body.action==='merge_guest'){mergeCalls++;data={ok:true,rooms:2}}else{for(const p of body.payload.patch||[])cloudRecords[p.key]={rev:(cloudRecords[p.key]?.rev||0)+1,value:p.value};data={entries:cloudRecords,conflicts:[]}}}else data={code:'ABCDEF123456',public_id:135790,name:'Host',online:true,linked:true};
  await route.fulfill({status,json:data})
 });
 await ap.goto('http://127.0.0.1:'+server.address().port);
 await ap.evaluate(()=>{accountNative=()=>true;accountApp=()=>({getInfo:async()=>({id:'com.taflclub.test'})});accountExternal=()=>({open:async({url})=>{window.__openedOAuth=url},openWebsite:async v=>{window.testWebsite=v}})});
 await ap.evaluate(()=>onlineAuth());await ap.evaluate(()=>openSettings());assert(await ap.locator('#guestSignInButton').isVisible());assert(await ap.locator('#settingsProfile').isHidden());assert.equal(await ap.locator('#accountDeletionLink').count(),0);await ap.evaluate(()=>openSettings('privacy'));assert(await ap.locator('#guestDataDelete').isVisible());await ap.locator('#guestDataDelete').click();assert.equal(await ap.locator('#actionTitle').textContent(),'Delete guest data?');await ap.locator('#closeAction').click();await ap.evaluate(()=>openSettings('profile'));await ap.evaluate(()=>accountBegin('link'));
 await ap.waitForFunction(()=>!!accountPending()&&!accountBusy);const p=await ap.evaluate(()=>accountPending());assert.equal(p.expected,'guest-id');assert.equal(p.verifier.length,43);
 await ap.evaluate(()=>accountCallback('com.taflclub://auth-callback?code=wrong'));assert(await ap.evaluate(()=>!!accountPending()));
 await ap.evaluate(()=>accountCallback('com.taflclub.test://auth-callback?code=test-code'));await ap.evaluate(()=>openSettings('profile'));assert.equal(verifier,p.verifier);assert.equal(await ap.evaluate(()=>accountUser.id),'guest-id');assert(await ap.locator('#profileAccount').getByText('Google account linked',{exact:true}).isVisible());assert(await ap.locator('#accountDeletionLink').isVisible());assert(await ap.locator('#guestDataSettings').evaluate(el=>el.hidden));assert.equal(await ap.locator('#accountDeletionLink').textContent(),'Delete account');await ap.locator('#accountDeletionLink').click();assert.equal(await ap.locator('#actionTitle').textContent(),'Delete account?');await ap.locator('#closeAction').click();await ap.evaluate(()=>{lang='de';accountRender()});assert.equal(await ap.locator('#accountDeletionLink').textContent(),'Konto löschen');await ap.evaluate(()=>{lang='en';accountRender()});assert(await ap.locator('#profileAvatarEdit').isVisible());await ap.locator('#profileAvatarEdit').click();assert.deepEqual(await ap.locator('#actionButtons button').allTextContents(),['Choose photo','Remove photo']);await ap.locator('#actionButtons').getByRole('button',{name:'Remove photo',exact:true}).click();assert.equal(await ap.evaluate(()=>avatarSource()),'');await ap.evaluate(()=>{settingsBack();settingsBack()});await ap.locator('#statsBtn').click();assert.equal(await ap.locator('#profilePublicId').innerText(),'ID: 135790');await ap.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.testCopiedId=v}}})});await ap.locator('#profilePublicId').click();assert.equal(await ap.evaluate(()=>window.testCopiedId),'135790');assert(await ap.locator('.profileIdentity').evaluate(x=>x.getBoundingClientRect().bottom<=document.querySelector('.profileTabs').getBoundingClientRect().top));await ap.locator('#profileStatsTab').click();assert(await ap.locator('#profilePublicId').isVisible());await ap.locator('#profileQuickEdit').click();assert(await ap.locator('#settingsMain').isVisible());await ap.locator('#settingsProfile').click();assert(await ap.locator('#profileSettings').isVisible());await ap.locator('#closeSettings').click();await ap.locator('#closeSettings').click();assert(await ap.locator('#statsPage').isVisible());assert(await ap.locator('#profileStatistics').isVisible());await ap.locator('#profileQuickEdit').click();await ap.evaluate(()=>window.taflBack());assert(await ap.locator('#profileStatistics').isVisible());await ap.locator('#statsBack').click();await ap.evaluate(()=>openSettings());await ap.locator('#settingsProfile').click();assert.equal(await ap.locator('#profileOnlineId').count(),0);assert.deepEqual(await ap.evaluate(()=>{const local={'result:local':{id:'local',at:1}},remote={'result:remote':{rev:1,value:{id:'remote',at:2}}};const p=cloudPlan(local,remote,{},true);return {keys:Object.keys(p.next).sort(),patch:p.patch.map(x=>x.key)}}),{keys:['result:local','result:remote'],patch:['result:local']});assert.equal(await ap.evaluate(()=>{const r={rev:2,value:{mode:'default'}};const p=cloudPlan({avatar:{mode:'custom',data:'x'}},{avatar:r},{avatar:{rev:1,hash:cloudHash({mode:'google'})}},true);return p.conflicts.length}),1);assert.equal(await ap.locator('#profileCloud').count(),0);assert.equal(await ap.evaluate(()=>accountGoogleName()),'Google Name');assert.equal(await ap.evaluate(()=>accountAvatarUrl()),'https://lh3.googleusercontent.com/test-avatar');assert.equal(await ap.evaluate(()=>accountDefaultName('Player')),true);assert.equal(await ap.evaluate(()=>accountDefaultName('Custom Nick')),false);assert.deepEqual(await ap.evaluate(()=>{const old=localProfile;localProfile={...old,name:'Player'};const changed=accountApplyName(accountUser,'Player'),name=localProfile.name;localProfile={...old,name:'Custom Nick'};const preserved=!accountApplyName(accountUser,'Player')&&localProfile.name==='Custom Nick';localProfile=old;localStorage.setItem(PROFILE_KEY,JSON.stringify(old));return {changed,name,preserved}}),{changed:true,name:'Google Name',preserved:true});
 await ap.locator('#profileAccount').getByRole('button',{name:'Sign out',exact:true}).click();await ap.locator('#actionButtons').getByRole('button',{name:'Sign out',exact:true}).click();await ap.waitForFunction(()=>!onlineStored()&&!accountBusy);
 await ap.evaluate(()=>onlineAuth());failLink=true;await ap.evaluate(()=>accountBegin('link'));assert.equal(await ap.evaluate(()=>onlineStored().access_token),'guest-token');assert.equal(await ap.evaluate(()=>accountMessage),'conflict');failLink=false;exchangeUser=other;await ap.evaluate(()=>accountBegin('link'));await ap.evaluate(()=>accountCallback('com.taflclub.test://auth-callback?code=conflict'));assert.equal(await ap.evaluate(()=>onlineStored().access_token),'guest-token');assert.equal(await ap.evaluate(()=>accountMessage),'conflict');
 exchangeUser=linked;await ap.evaluate(()=>accountBegin('login'));await ap.evaluate(()=>accountCallback('com.taflclub.test://auth-callback?code=recover'));assert.equal(await ap.evaluate(()=>onlineStored().access_token),'linked-token');assert.equal(await ap.evaluate(()=>onlinePlayer.code),'ABCDEF123456');assert.equal(mergeCalls,1);await ap.evaluate(()=>{openSettings('profile');localStorage.setItem('tafl.deletion.fixture','private');localStorage.setItem('tafl.theme','dark')});await ap.locator('#accountDeletionLink').click();await ap.locator('#actionButtons').getByRole('button',{name:'Continue',exact:true}).click();await ap.waitForFunction(()=>accountPending()?.mode==='delete'&&!accountBusy);await ap.evaluate(()=>accountCallback('com.taflclub.test://auth-callback?code=delete-test'));assert.equal(await ap.locator('#actionTitle').textContent(),'Delete account?');await ap.route('**/functions/v1/tafl-delete-account',async route=>{assert.equal(route.request().postDataJSON().confirm,'DELETE_ACCOUNT');await route.fulfill({json:{ok:true}})});await Promise.all([ap.waitForNavigation({waitUntil:'load'}),ap.locator('#actionButtons').getByRole('button',{name:'Delete permanently',exact:true}).click()]);await ap.waitForFunction(()=>!localStorage.getItem('tafl.deletion.fixture')&&!localStorage.getItem('tafl.online.session.v1'));assert.equal(await ap.evaluate(()=>localStorage.getItem('tafl.theme')),'dark');assert.deepEqual(errors,[]);await ap.close();console.log('OAuth PKCE link, conflict preservation, sign-out and recovery passed');
}
const np=await browser.newPage();let registrations=[];await np.route('https://nzwzqodtaizvdvrafdul.supabase.co/**',async route=>{const req=route.request(),body=req.postDataJSON();if(req.url().includes('/tafl_push_device')){registrations.push(body);await route.fulfill({json:{ok:true}})}else if(req.url().includes('/auth/'))await route.fulfill({json:{access_token:'test-access',refresh_token:'test-refresh',expires_in:3600,user:{id:'guest'}}});else await route.fulfill({json:{}})});await np.goto('http://127.0.0.1:'+server.address().port);await np.evaluate(()=>{const handlers={};window.Capacitor={isNativePlatform:()=>true,Plugins:{App:{getInfo:async()=>({id:'com.taflclub.test'})},PushNotifications:{addListener:async(k,f)=>{handlers[k]=f},checkPermissions:async()=>({receive:'prompt'}),requestPermissions:async()=>({receive:'granted'}),createChannel:async()=>{},register:async()=>handlers.registration({value:'mock-fcm-token'})}}};initPush()});await np.evaluate(()=>onlineAuth());await np.evaluate(()=>openSettings());await np.locator('#settingsNotifications').click();await np.waitForFunction(()=>pushToken==='mock-fcm-token'&&!!pushRegistered);assert(await np.locator('#pushMaster').isChecked());assert(await np.locator('#pushCopy').isVisible());assert.deepEqual(await np.locator('#pushCategories .settingsLine label').evaluateAll(xs=>xs.map(x=>x.htmlFor)),['pushPref_games','pushPref_invitations','pushPref_friends','pushPref_streak']);assert(await np.locator('#pushPref_games').isChecked());await np.locator('#pushPref_games').uncheck();await np.waitForFunction(()=>pushRegistered.includes('"games":false'));assert(registrations.some(x=>x.action==='register'&&x.payload.preferences.games===false));await np.locator('#pushMaster').uncheck();await np.waitForFunction(()=>pushRegistered.includes('"invitations":false'));assert(await np.locator('#pushPref_friends').isDisabled());for(const k of ['games','invitations','friends','streak'])assert(!(await np.locator('#pushPref_'+k).isChecked()));await np.locator('#pushMaster').check();await np.waitForFunction(()=>pushRegistered.includes('"invitations":true'));for(const k of ['games','invitations','friends','streak'])assert(await np.locator('#pushPref_'+k).isChecked());await np.locator('#pushPref_streak').uncheck();assert.equal(await np.evaluate(()=>pushPrefs().streak),false);assert.equal(await np.evaluate(()=>streakSummary([],new Date(),[],[streakLocalDay()]).done),true);assert.equal(await np.evaluate(()=>pushQueueRoute({kind:'turn',room_id:'invalid'})),false);await np.close();


// Cloud sync while browsing puzzles: a second device must receive today's
// completed daily without requiring the player to leave the puzzle hub.
{
 const syncPage=await browser.newPage({viewport:{width:390,height:790},reducedMotion:'reduce'});
 const errors=[];syncPage.on('pageerror',e=>errors.push(String(e)));
 const records={};
 await syncPage.route('https://nzwzqodtaizvdvrafdul.supabase.co/**',async route=>{
  const url=route.request().url();
  if(url.includes('/tafl_account_action')){
   const body=route.request().postDataJSON();
   for(const p of body.payload.patch||[])records[p.key]={rev:(records[p.key]?.rev||0)+1,value:p.value};
   await route.fulfill({json:{entries:records,conflicts:[]}});return;
  }
  await route.fulfill({json:{}});
 });
 await syncPage.goto('http://127.0.0.1:'+server.address().port);
 await syncPage.evaluate(()=>{accountUser={id:'daily-sync-test',is_anonymous:false,identities:[{provider:'google'}]};onlineAuth=async()=>({access_token:'mock'});});
 const day=await syncPage.evaluate(()=>dailyPuzzleDay());
 const solved=d=>({rev:1,value:{status:'solved',day:d,at:d*86400000}});
 records['puzzle-progress:daily-'+(day-1)]=solved(day-1);
 records['puzzle-progress:daily-'+day]=solved(day);
 // The replacement puzzle has its own attempt record, separate from streak credit.
 const playKey=await syncPage.evaluate(d=>dailyPlayKey(d),day);
 if(playKey!=='daily-'+day)records['puzzle-progress:'+playKey]={rev:1,value:{revisionResult:'solved',at:day*86400000}};
 await syncPage.locator('#puzzleOpen').click();
 // Ignore unrelated background puzzle generation in this sync fixture.
 await syncPage.evaluate(()=>stopProcedural());
 assert(await syncPage.evaluate(()=>cloudSafe()));
 // Hub entry must schedule the download; no explicit sync or navigation.
 await syncPage.waitForFunction(()=>dailyStreakSummary().current===2&&!cloudTask);
 assert.equal(await syncPage.locator('#dailyHubStreakCount').textContent(),'2');
 assert(await syncPage.locator('#dailyPuzzleStart').isHidden());
 assert.equal(await syncPage.evaluate(()=>startDailyPuzzle()),false);
 // Local progress must upload in the hub. Leave a one-day gap so the
 // streak is unchanged until another device supplies the missing day.
 await syncPage.evaluate(()=>{const d=dailyPuzzleDay()-3;proceduralStore.progress['daily-'+d]={status:'solved',day:d,at:d*86400000};saveProcedural();});
 assert(await syncPage.evaluate(()=>cloudSync(null,accountUser,true)));
 assert.equal(records['puzzle-progress:daily-'+(day-3)].value.status,'solved');
 assert.equal(await syncPage.locator('#dailyHubStreakCount').textContent(),'2');
 // Do not apply a remote change while a puzzle is active.
 records['puzzle-progress:daily-'+(day-2)]=solved(day-2);
 await syncPage.evaluate(()=>{puzzleSession={};});assert.equal(await syncPage.evaluate(()=>cloudSafe()),false);
 assert(await syncPage.evaluate(()=>cloudSync(null,accountUser,true)));
 assert.equal(await syncPage.evaluate(()=>dailyStreakSummary().current),2);
 await syncPage.evaluate(()=>{puzzleSession=null;renderPuzzleHub()});
 await syncPage.waitForFunction(()=>dailyStreakSummary().current===4&&!cloudTask);
 assert.equal(await syncPage.locator('#dailyHubStreakCount').textContent(),'4');
 assert.deepEqual(errors,[]);
 await syncPage.close();console.log('Daily cloud sync: automatic hub download, upload and active-session isolation passed');
}

// Wide tablet regression. Use actual screens, rotate without reinitializing games.
{
 const tab=await browser.newPage({viewport:{width:1280,height:800},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const failures=[];tab.on('pageerror',e=>failures.push(String(e)));
 await tab.goto('http://127.0.0.1:'+server.address().port);
 await tab.locator('.homeBoard[data-variant="brandubh"] .preview').waitFor();
 const fit=async(selector,min=0)=>{const b=await tab.locator(selector).boundingBox(),v=tab.viewportSize();assert(b&&b.width>=min&&b.x>=-2&&b.y>=-2&&b.x+b.width<=v.width+2&&b.y+b.height<=v.height+2,'Tablet geometry '+selector+' '+JSON.stringify(b)+' '+JSON.stringify(v));assert(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Tablet horizontal overflow')};
 for(const [width,height] of [[1024,600],[1280,800],[1440,900]]){
  await tab.setViewportSize({width,height});await fit('#brandHeader');await fit('#bottomNav');await fit('.homeBoard[data-variant="brandubh"] .preview',260);await fit('#homePlay');
  assert(await tab.evaluate(()=>document.querySelector('main').getBoundingClientRect().width>=900));
 }
 await capture(tab,{path:'previews/tablet-gallery.png'});
 await openOptions(tab,'brandubh');
 await fit('#setupCard');await fit('#play');await capture(tab,{path:'previews/tablet-setup.png'});
 await tab.locator('#howToPlay').click();await fit('#guideBack');assert.equal(await tab.locator('.guideCard').count(),14);await capture(tab,{path:'previews/tablet-rules.png'});await tab.locator('#guideBack').click();
 await tab.locator('#sides [data-value="1"]').click();await tab.locator('#ratedChoice').uncheck();await tab.locator('#play').click();await tab.locator('#board .sq').first().waitFor();
 await tab.waitForFunction(()=>!busy&&hist.at(-1).turn===human);const saved=await tab.evaluate(()=>JSON.stringify(hist.at(-1)));
 for(const [width,height] of [[1024,600],[1280,800],[1440,900]]){
  await tab.setViewportSize({width,height});await fit('#board',350);await fit('#menuBtn');await fit('#aiTop');await fit('#aiBottom');await fit('#undo');await fit('#redo');
  const b=await tab.locator('#board').boundingBox(),side=await tab.locator('#aiBottom').boundingBox();assert(b.x+b.width<=side.x+2,'Tablet solo board and actions overlap');assert(Math.abs(b.width-b.height)<2);
 }
 await capture(tab,{path:'previews/tablet-solo.png'});
 await tab.setViewportSize({width:800,height:1280});await fit('#board');assert.equal(await tab.evaluate(()=>JSON.stringify(hist.at(-1))),saved);
 await tab.setViewportSize({width:1280,height:800});await fit('#board',350);
 await tab.reload();await tab.locator('.homeBoard').first().waitFor();await tab.locator('#statsBtn').click();await fit('#statsBack');await capture(tab,{path:'previews/tablet-profile.png'});await tab.locator('#statsBack').click();
 await tab.evaluate(()=>openSettings());await fit('#closeSettings');await capture(tab,{path:'previews/tablet-settings.png'});await tab.locator('#closeSettings').click();
 await tab.locator('#homeAll').click();await tab.locator('#constructorBtn').click();await fit('#constructorBoard',250);await fit('#constructorSave');await capture(tab,{path:'previews/tablet-constructor.png'});await tab.locator('#constructorBack').click();
 await tab.evaluate(()=>openTutorial());await tab.locator('#tutorialBoard .sq').first().waitFor();await fit('#tutorialBoard',300);await fit('#tutorialPrevious');await capture(tab,{path:'previews/tablet-tutorial.png'});await tab.evaluate(()=>closeTutorial());
 await tab.locator('#catalogBack').click();await tab.locator('#puzzleOpen').click();await fit('#proceduralStart');await capture(tab,{path:'previews/tablet-puzzles.png'});await tab.locator('#proceduralStart').click();await tab.locator('#puzzleBoard .sq').first().waitFor();
 for(const [width,height] of [[1024,600],[1280,800]]){await tab.setViewportSize({width,height});await fit('#puzzleBoard',300);await fit('#puzzleRestart');}
 await capture(tab,{path:'previews/tablet-puzzle-play.png'});assert.deepEqual(failures,[]);await tab.close();
 console.log('Tablet landscape gallery, setup, rules, solo game, rotation, profile, settings, editor, tutorial and puzzle geometry OK');
}
assert.deepEqual(errs,[]);console.log('Guide, all variants and locales, setup and game smoke test OK')// Native-only onboarding; use real UI and mock native bridge, never real Google or production writes.
{
 const context=await browser.newContext({locale:'en-US',viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await context.addInitScript(()=>{
  window.startupMock={opens:[],handlers:{}};
  window.Capacitor={isNativePlatform:()=>true,Plugins:{App:{getInfo:async()=>({id:'com.taflclub.test'}),getLaunchUrl:async()=>({}),addListener:async(k,fn)=>{startupMock.handlers[k]=fn;return {remove:async()=>{}}}},TaflAuthBrowser:{open:async(d)=>{startupMock.opens.push(d.url)}},SystemBars:{setStyle:async()=>{}}}};
 });
 const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));await p.route('https://**/*',r=>r.abort());
 await p.goto(localeOrigin);await p.locator('#startupGoogle').waitFor();assert.equal(await p.locator('#startupBrand').textContent(),'Tafl Club');assert.equal(await p.locator('#startupGuest').textContent(),'Continue without an account');assert(await p.locator('main').evaluate(el=>el.inert));assert.equal(await p.evaluate(()=>startupServicesStarted),false);
 await capture(p,{path:'previews/startup-welcome.png'});
 await p.locator('#startupGoogle').click();await p.locator('#startupCancel').waitFor();assert.equal(await p.evaluate(()=>startupMock.opens.length),1);assert(await p.evaluate(()=>!!accountPending()));
 await p.evaluate(()=>accountCallback('com.taflclub.test://auth-callback?error=access_denied'));await p.waitForFunction(()=>!accountBusy&&!accountPending());assert(await p.locator('#startupGoogle').isEnabled());assert(await p.locator('#startupStatus').isVisible());
 await p.locator('#startupGoogle').click();await p.locator('#startupCancel').waitFor();await p.reload();await p.locator('#startupCancel').waitFor();await p.locator('#startupCancel').click();assert(await p.locator('#startupGoogle').isEnabled());
 await p.locator('#startupGuest').click();await p.locator('#startupGuestDialog').waitFor();await p.locator('#startupGuestBack').click();assert(await p.locator('#startupGuestDialog').isHidden());assert(await p.locator('#startupScreen').isVisible());await p.locator('#startupGuest').click();await p.locator('#startupGuestConfirm').click();await p.locator('#startupScreen').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>localStorage.getItem(STARTUP_KEY)),'done');assert.equal(await p.evaluate(()=>startupServicesStarted),true);assert.equal(await p.locator('main').evaluate(el=>el.inert),false);
 const profile=await p.evaluate(()=>localStorage.getItem(PROFILE_KEY));await p.reload();await p.locator('#startupScreen').waitFor({state:'hidden'});await p.locator('.homeBoard').first().waitFor();assert.equal(await p.evaluate(()=>localStorage.getItem(PROFILE_KEY)),profile);
 // Simulate upgrading from a previous version: a stored profile without onboarding state must not be interrupted.
 await p.evaluate(()=>localStorage.removeItem(STARTUP_KEY));await p.reload();await p.locator('.homeBoard').first().waitFor();assert(await p.locator('#startupScreen').isHidden());assert.equal(await p.evaluate(()=>localStorage.getItem(STARTUP_KEY)),'done');assert.deepEqual(errors,[]);
 // A successful PKCE exchange must enter the game and preserve the restored identity.
 let failLogout=true;
 await p.route('https://nzwzqodtaizvdvrafdul.supabase.co/**',async route=>{
  const url=new URL(route.request().url()),user={id:'startup-test-user',is_anonymous:false,email:'startup@example.invalid',user_metadata:{full_name:'First player'},identities:[{provider:'google'}]};
  if(url.pathname.endsWith('/logout'))return route.fulfill(failLogout?{status:500,json:{error:'test failure'}}:{status:204,body:''});
  if(url.pathname.endsWith('/token'))return route.fulfill({json:{access_token:'startup-token',refresh_token:'startup-refresh',expires_in:3600,user}});
  if(url.pathname.endsWith('/user'))return route.fulfill({json:user});
  if(url.pathname.endsWith('/tafl_account_action'))return route.fulfill({json:{entries:{},conflicts:[]}});
  return route.fulfill({json:{code:'ABCDEF123456',public_id:123456,name:'First player',linked:true}});
 });
 await p.evaluate(()=>localStorage.clear());await p.reload();await p.locator('#startupGoogle').waitFor();await p.locator('#startupGoogle').click();await p.locator('#startupCancel').waitFor();
 await p.evaluate(()=>accountCallback('com.taflclub.test://auth-callback?code=mock-startup-code'));
 await p.locator('#startupScreen').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>accountLinked()&&onlineStored()?.access_token==='startup-token'&&localStorage.getItem(STARTUP_KEY)==='done'),true);assert.deepEqual(errors,[]);
 // A failed logout must keep the current session; successful logout returns to welcome.
 await p.evaluate(()=>openSettings('profile'));
 await p.evaluate(()=>accountLogout());assert.equal(await p.evaluate(()=>accountLinked()&&!!onlineStored()),true);assert(await p.locator('#startupScreen').isHidden());
 failLogout=false;await p.locator('#profileAccount').getByRole('button',{name:'Sign out',exact:true}).click();await p.locator('#actionButtons').getByRole('button',{name:'Sign out',exact:true}).click();
 await p.locator('#startupGoogle').waitFor();assert.equal(await p.evaluate(()=>!accountLinked()&&!onlineStored()&&localStorage.getItem(STARTUP_KEY)==='pending'),true);assert(await p.locator('main').evaluate(el=>el.inert));
 await p.reload();await p.locator('#startupGoogle').waitFor();await p.locator('#startupGuest').click();await p.locator('#startupGuestDialog').waitFor();await p.locator('#startupGuestBack').click();assert(await p.locator('#startupGuestDialog').isHidden());assert(await p.locator('#startupScreen').isVisible());await p.locator('#startupGuest').click();await p.locator('#startupGuestConfirm').click();await p.locator('#startupScreen').waitFor({state:'hidden'});assert(await p.locator('#settingsModal').isHidden());assert(await p.locator('.homeBoard').first().isVisible());assert.deepEqual(errors,[]);
 // Exercise native Credential Manager sign-in, cancel and nonce exchange without real Google.
 let nativeExchange=null;
 await p.route('https://nzwzqodtaizvdvrafdul.supabase.co/auth/v1/token?grant_type=id_token',async route=>{
  nativeExchange=route.request().postDataJSON();
  const user={id:'startup-test-user',is_anonymous:false,email:'startup@example.invalid',user_metadata:{full_name:'First player'},identities:[{provider:'google'}]};
  return route.fulfill({json:{access_token:'startup-token',refresh_token:'startup-refresh',expires_in:3600,user}});
 });
 await p.evaluate(()=>{localStorage.clear()});await p.reload();await p.locator('#startupGoogle').waitFor();
 await p.evaluate(()=>{
  Capacitor.Plugins.App.getInfo=async()=>({id:'com.taflclub'});
  window.nativeMock={calls:0,hash:'',cancel:true};
  Capacitor.Plugins.TaflGoogleAuth={signIn:async({nonce})=>{nativeMock.calls++;nativeMock.hash=nonce;if(nativeMock.cancel)throw Object.assign(Error('CANCELLED'),{code:'CANCELLED'});return {idToken:'mock-native-token'}},clear:async()=>{}};
 });
 await p.locator('#startupGoogle').click();await p.waitForFunction(()=>!accountBusy&&nativeMock.calls===1);
 assert(await p.locator('#startupGoogle').isEnabled());assert(await p.locator('#startupStatus').isHidden());assert.equal(nativeExchange,null);
 await p.evaluate(()=>{nativeMock.cancel=false});await p.locator('#startupGoogle').click();await p.locator('#startupScreen').waitFor({state:'hidden'});
 assert.equal(nativeExchange.provider,'google');assert.equal(nativeExchange.id_token,'mock-native-token');assert.match(nativeExchange.nonce,/^[a-f0-9]{64}$/);
 const expectedHash=await p.evaluate(async nonce=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce))),b=>b.toString(16).padStart(2,'0')).join(''),nativeExchange.nonce);
 assert.equal(await p.evaluate(()=>nativeMock.hash),expectedHash);assert.equal(await p.evaluate(()=>startupMock.opens.length),0);
 assert.equal(await p.evaluate(()=>accountLinked()&&onlineStored()?.access_token==='startup-token'),true);assert.deepEqual(errors,[]);
 await context.close();
 console.log('Native startup: first run, Google launch/cancel/success, callback failure, process death, guest, upgrade, reload and sign-out passed');
}
}catch(error){
 try{await mkdir('previews/failures',{recursive:true});let i=0;for(const context of browser?.contexts()||[])for(const page of context.pages())if(!page.isClosed())await page.screenshot({path:`previews/failures/page-${++i}.png`,timeout:5000}).catch(()=>{})}catch{}
 throw error;
}finally{if(browser)await browser.close();server.close()}

