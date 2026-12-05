import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import vm from 'node:vm';import assert from 'node:assert/strict';
const src=readFileSync('www/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({console});vm.runInContext(src.slice(0,src.indexOf('const $='))+'\nthis.api={Engine,FAMILY_MODES,FAMILY_DEFAULT,familySizes,familyEngine};',ctx);
const {Engine,FAMILY_MODES,FAMILY_DEFAULT,familySizes,familyEngine}=ctx.api;
const results=[];let count=0;
for(const family of FAMILY_MODES)for(const size of familySizes(family)){
 const e=familyEngine(family,size),g=e.start();count++;
 assert.equal(e.n,size);assert.equal(g.b.length,size*size);assert.equal(g.b[(size*size-1)/2],3);
 assert.equal(e.startA,({7:8,9:16,11:24,13:32})[size]);assert.equal(e.startW,({7:4,9:8,11:12,13:16})[size]);
 assert.equal(g.b.filter(v=>v===4).length,family==='berserk'?4:0);assert.equal(g.b.filter(v=>v===5).length,family==='berserk'?1:0);
 assert.equal(e.goal(0),true);assert.equal(e.goal(1),family==='tablut');assert.equal(e.strong,['copenhagen','berserk'].includes(family));
 const copy=Engine(JSON.parse(JSON.stringify(e.config)));assert.equal(JSON.stringify(copy.start()),JSON.stringify(g));
 if(size===FAMILY_DEFAULT[family])assert.equal(JSON.stringify(e.config),JSON.stringify(Engine(family).config));
 for(const side of [1,2])assert(e.moves(g.b,side).length>0);
 const row={family,size,standard:size===FAMILY_DEFAULT[family],black:0,white:0,draw:0,unfinished:0,plies:0};
 // A deliberately small deterministic screening tournament; not statistical calibration.
 for(let match=0;match<2;match++){
  let state=e.start(),seed=(size*100+match*17+family.length)>>>0;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let ply=0;ply<40&&!state.win;ply++){
   const legal=e.moves(state.b,state.turn);assert(legal.length);const ai=e.choose(state,0,{random:rng,workLimit:1500});assert(ai&&legal.some(m=>m.join()===ai.m.join()),family+' '+size+' illegal AI move');const next=e.record(state,ai.m),other=copy.record(state,ai.m);assert.equal(JSON.stringify(next),JSON.stringify(other));state=next;
  }
  row.plies+=state.log.length;row[({1:'black',2:'white',3:'draw'})[state.win]||'unfinished']++;
 }
 results.push(row);console.log(JSON.stringify(row));
}
assert.equal(count,15);mkdirSync('previews',{recursive:true});writeFileSync('previews/family-balance.json',JSON.stringify({method:'2 seeded novice self-play games per layout, 40-ply cap; screening only',results},null,2));console.log('All 15 family layouts and 30 screening games passed');
