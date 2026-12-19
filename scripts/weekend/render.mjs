import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8'),ui='www/procedural-ui.js',source=read(ui);
const engine=read('www/index.html').split('<script>')[1].split('const $=')[0];
const {Engine,bank,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating}=vm.runInThisContext(
 engine+'\n'+['procedural','puzzle-expansion','puzzle-core','expanded-reserve'].map(k=>read('www/'+k+'.js')).join('\n')+
 '\n'+source.slice(source.indexOf('function estimatePuzzleRating'),source.indexOf('function puzzleBaseDifficulty'))+
 '\n;({Engine,bank:EXPANDED_RESERVE,puzzleState,proceduralKey,proceduralSeed,estimatePuzzleRating})');
const {royalPuzzle,ROYAL_DAYS,ROYAL_START}=vm.runInThisContext(source.slice(source.indexOf('const ROYAL_START'),source.indexOf('const royalCache'))+';({royalPuzzle,ROYAL_DAYS,ROYAL_START})');
const {picks,benchmarks}=JSON.parse(read('scripts/weekend/report.json'));
const pack=picks.map(i=>{
 const {row,side}=benchmarks[i],e=Engine(royalPuzzle(row).config,2);let g=e.start(),states=[];
 for(let j=0;j<=5;j++){
 if(!!g.win!==(j===5))throw Error('terminal');
 states.push([g.b.join(''),j%2?[]:e.moves(g.b,side)]);
 if(j<5)g=e.record(g,row[2][j]);
 }
 return {side,states,line:row[2]};
});
writeFileSync('www/daily-lab.html',read('www/daily-lab.html').replace(/const pack=.*?,el=id=>/,'const pack='+JSON.stringify(pack)+',el=id=>'));
