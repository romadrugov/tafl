import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import assert from 'node:assert/strict';
const dest='www/expanded-reserve.js', quotas={2:360,3:180,4:42,5:18};
function read(path){
 const text=readFileSync(path,'utf8');
 const match=text.match(/^\/\/ Exact verified expanded reserve\.\r?\nconst EXPANDED_RESERVE=(\[[\s\S]*\]);\s*$/);
 assert(match,'Invalid checkpoint envelope');
 const data=JSON.parse(match[1]);assert(Array.isArray(data));
 return data;
}
const old=read(dest);
if(process.argv[2]==='--count'){console.log('count='+old.length);process.exit(0)}
const data=read(process.argv[2]),expected=process.argv[3];
assert(data.length>=old.length&&data.length<=600,'Checkpoint must not shrink or exceed 600');
if(expected)assert.equal(data.length,Number(expected),'Unexpected checkpoint count');
for(const field of ['id','key','motif']){
 assert(data.every(p=>typeof p[field]==='string'&&p[field].length),'Missing '+field);
 assert.equal(new Set(data.map(p=>p[field])).size,data.length,'Duplicate '+field);
}
const byKey=new Map(data.map(p=>[p.key,p]));
for(const p of old)assert.deepEqual(byKey.get(p.key),p,'Previously verified puzzle changed or missing: '+p.id);
assert(data.every(p=>Number.isInteger(p.depth)&&Object.hasOwn(quotas,p.depth)),'Invalid depth');
const depths=Object.fromEntries(Object.keys(quotas).map(d=>[d,data.filter(p=>p.depth===Number(d)).length]));
for(const d of Object.keys(quotas))assert(depths[d]<=quotas[d],'Exceeded depth quota '+d);
if(data.length===600)for(const d of Object.keys(quotas))assert.equal(depths[d],quotas[d]);
data.sort((a,b)=>a.key.localeCompare(b.key));
writeFileSync(dest+'.tmp','// Exact verified expanded reserve.\nconst EXPANDED_RESERVE='+JSON.stringify(data)+';\n');
renameSync(dest+'.tmp',dest);
console.log(JSON.stringify({previous:old.length,actual:data.length,depths,remaining:600-data.length}));
