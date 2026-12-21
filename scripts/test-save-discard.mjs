import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../www/index.html',import.meta.url),'utf8');
const cloud=readFileSync(new URL('../www/cloud.js',import.meta.url),'utf8');
for(const [,script] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script);
const saveCode=html.slice(html.indexOf('function saveKey('),html.indexOf('function refreshSave('));
const persistCode=html.slice(html.indexOf('function persist()'),html.indexOf('function menu()'));
function client(){
 const storage={};
 Object.defineProperties(storage,{getItem:{value:k=>storage[k]??null},setItem:{value:(k,v)=>{storage[k]=String(v)}},removeItem:{value:k=>{delete storage[k]}}});
 const c=vm.createContext({localStorage:storage,SAVE_ID:'tafl.saved.v3.',RESULTS:'results',PROCEDURAL_KEY:'proc',CUSTOM_KEY:'custom',PUZZLE_KEY:'puzzles',TACTICS_KEY:'tactics',PROFILE_KEY:'profile',PUZZLE_RATING_VERSION:1,localProfile:null,customGames:{},modes:['brandubh'],mode:'brandubh',proceduralStore:{},readResults:()=>[],readProcedural:()=>({}),refreshSave(){},renderStreak(){},renderRatingBadge(){},accountRenderAvatar(){},$:()=>({hidden:true}),console,t:k=>k,gameId:'one',hist:[{win:0,log:[]}],recordResult(){},e:{rulesVersion:2,n:7},variants:{brandubh:{n:7}},isCustom:()=>false,opponent:'ai',human:2,level:0,openingAvoid:null,adsUndoUsed:0,ratingResultMeta:()=>null,clockSnapshot:()=>null,players:null,draft:[],clockLimit:0,future:[],setTimeout(){},clearTimeout(){}});
 vm.runInContext(cloud+'\n'+saveCode+'\n'+persistCode,c);
 c.cloudSchedule=()=>{};
 return c
}
const data=(id,at=1,kind='ai')=>({v:1,gameId:id,mode:'brandubh',opponent:kind,human:2,level:0,moves:[],updatedAt:at});
const remote=(d,rev=1)=>({rev,value:d});
const marker='save:discarded:one',key='save:one',other='save:two';
function patch(c,l,r,b={},safe=true){return JSON.parse(JSON.stringify(c.cloudPlan(l,r,b,safe).patch))}
function applyPatch(entries,changes){for(const p of changes){assert.equal(p.base,entries[p.key]?.rev||0);entries[p.key]=remote(p.value,p.base+1)}return entries}
const a=client();
assert(a.persist());a.localStorage.setItem(a.saveKey('two'),JSON.stringify(data('two',2,'local')));
assert.equal(a.savedGames().length,2);
const upload=patch(a,a.cloudCollect(),{});
const inFlight=applyPatch({},upload);
assert(a.deleteSaved('one'));
assert.equal(a.savedGames().length,1);
assert.equal(a.savedGames()[0].gameId,'two');
assert.equal(a.persist(),false,'stale callbacks cannot recreate an explicit discard');
assert.equal(a.cloudCollect()[marker],true);
assert(!a.cloudCollect()[key]);
// The actual bug: upload accepted, baseline not yet committed; deletion must beat cloud.
let plan=patch(a,a.cloudCollect(),inFlight);
assert(plan.some(p=>p.key===key&&p.value===null));
assert(plan.some(p=>p.key===marker&&p.value===true));
applyPatch(inFlight,plan);a.cloudApply(inFlight);
assert.equal(a.savedGames().length,1);
// Offline discard persisted across reopening, remote changes later, and unsafe sync.
const reopened=client();for(const k of Object.keys(a.localStorage))reopened.localStorage.setItem(k,a.localStorage.getItem(k));
const newer={[key]:remote(data('one',999),8),[other]:remote(data('two',2,'local'))};
const baseline={[key]:{rev:1,hash:a.cloudHash(data('one'))}};
for(const safe of [true,false])assert(patch(reopened,reopened.cloudCollect(),newer,baseline,safe).some(p=>p.key===key&&p.value===null&&p.base===8));
// Another updated client and legacy client re-upload: the marker still wins.
const b=client();b.localStorage.setItem(b.saveKey('one'),JSON.stringify(data('one',1000)));
inFlight[key]=remote(data('one',1000),20);
plan=patch(b,b.cloudCollect(),inFlight,baseline);
assert(plan.some(p=>p.key===key&&p.value===null));
applyPatch(inFlight,plan);b.cloudApply(inFlight);
assert.equal(b.savedGames().length,1);
assert(b.saveDiscarded('one'));
assert(!b.persist());
// New device: normal saves remain available, remotely discarded save cannot appear.
const fresh=client();fresh.cloudApply(inFlight);
assert.deepEqual(Array.from(fresh.savedGames(),d=>d.gameId),['two']);
assert(fresh.saveDiscarded('one'));
// Completion alone does not permanently discard; undo in a casual game can save again.
const finished=client();assert(finished.persist());finished.hist[0].win=2;assert(finished.persist());assert(!finished.saveDiscarded('one'));finished.hist[0].win=0;assert(finished.persist());
// A guest with no cloud saves can discard and later sign in without resurrecting anything.
const guest=client();assert(guest.persist());assert(guest.deleteSaved('one'));let guestRemote=applyPatch({},patch(guest,guest.cloudCollect(),{}));assert.equal(guestRemote[marker].value,true);guest.cloudApply(guestRemote);assert.equal(guest.savedGames().length,0);
assert(html.includes("if(clearSave())menu()")&&html.includes("if(clearSave())start(true)"));
console.log('Save/discard regression: OK (local + AI, stale autosave, missing baseline, concurrent revision, unsafe sync, cross-device, guest, normal completion/undo)');
