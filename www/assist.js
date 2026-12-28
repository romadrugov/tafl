// Help inside casual games: a hint, threatened stones, and play from any reviewed position.
const assistWords={
 en:{hint:'Hint',threats:'Show threats',safe:'No threats right now',here:'Play from here',turn:'Turning point',symmetry:'Symmetry'},
 ru:{hint:'Подсказка',threats:'Показать угрозы',safe:'Сейчас угроз нет',here:'Играть отсюда',turn:'Перелом',symmetry:'Симметрия'},
 es:{hint:'Pista',threats:'Mostrar amenazas',safe:'No hay amenazas ahora',here:'Jugar desde aquí',turn:'Punto de inflexión',symmetry:'Simetría'},
 de:{hint:'Tipp',threats:'Bedrohungen zeigen',safe:'Gerade keine Bedrohung',here:'Ab hier spielen',turn:'Wendepunkt',symmetry:'Symmetrie'},
 fr:{hint:'Indice',threats:'Voir les menaces',safe:'Aucune menace pour le moment',here:'Jouer à partir d’ici',turn:'Tournant',symmetry:'Symétrie'},
 sv:{hint:'Tips',threats:'Visa hot',safe:'Inga hot just nu',here:'Spela härifrån',turn:'Vändpunkt',symmetry:'Symmetri'},
 nb:{hint:'Hint',threats:'Vis trusler',safe:'Ingen trusler nå',here:'Spill herfra',turn:'Vendepunkt',symmetry:'Symmetri'},
 da:{hint:'Hint',threats:'Vis trusler',safe:'Ingen trusler lige nu',here:'Spil herfra',turn:'Vendepunkt',symmetry:'Symmetri'},
 pl:{hint:'Podpowiedź',threats:'Pokaż zagrożenia',safe:'Teraz nic nie grozi',here:'Graj od tego miejsca',turn:'Punkt zwrotny',symmetry:'Symetria'},
 uk:{hint:'Підказка',threats:'Показати загрози',safe:'Зараз загроз немає',here:'Грати звідси',turn:'Перелом',symmetry:'Симетрія'}
};
const asw=k=>(assistWords[lang]||assistWords.en)[k];
const ASSIST_KEY='tafl.threats.v1';
let assistThreats=(()=>{try{return localStorage.getItem(ASSIST_KEY)==='1'}catch{return false}})(),assistHint=null,assistWorker=null;
const assistIcons={
 hint:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" />',
 threats:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" />'
};
function assistButton(id,icon,fn){const b=document.createElement('button');b.type='button';b.id=id;b.className='historyIcon';b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+assistIcons[icon]+'</svg>';b.onclick=fn;$('moveControls').append(b);return b}
// Rated games stay without help, exactly like undo.
function assistAllowed(){return opponent==='ai'&&!matchRating}
function assistReady(){const g=hist.at(-1);return assistAllowed()&&!!g&&!g.win&&!matchPaused&&!busy&&g.turn===human&&!draft.length}
let threatCache={};
// Stones the other side can take on its next move, and a king it can win with.
function threatenedCells(eng,b,side){
 if(threatCache.b===b&&threatCache.side===side)return threatCache.cells;
 const cells=new Set(),other=3-side;
 for(const m of eng.moves(b,other)){const r=eng.apply(b,m);for(const c of r.cap)cells.add(c);if(r.win===other&&b.includes(3))cells.add(b.indexOf(3))}
 threatCache={b,side,cells};return cells;
}
function assistDraw(){
 const hint=$('assistHint'),eye=$('assistThreats');if(!hint)return;
 const on=assistAllowed(),g=hist.at(-1);hint.hidden=eye.hidden=!on;if(!on||!g)return;
 for(const [b,k] of [[hint,'hint'],[eye,'threats']]){const label=asw(k);if(b.title!==label){b.title=label;b.setAttribute('aria-label',label)}}
 eye.setAttribute('aria-pressed',String(assistThreats));hint.disabled=!assistReady()||!!assistWorker;eye.disabled=!!g.win;
 const cell=i=>$('board').children[flip?e.L-1-i:i];
 if(assistThreats&&assistReady())for(const i of threatenedCells(e,g.b,human))cell(i)?.classList.add(e.S[g.b[i]]===human?'threatCell':'dangerCell');
 if(assistHint?.position===g&&!g.win){cell(assistHint.move[0])?.classList.add('hintFrom');cell(assistHint.move.at(-1))?.classList.add('hintTo')}
}
function assistStop(){assistWorker?.terminate();assistWorker=null}
function requestHint(){
 if(!assistReady()||assistWorker)return;const position=hist.at(-1);
 const show=o=>{assistStop();if(hist.at(-1)!==position||!o?.m)return render();assistHint={position,move:o.m};sel=-1;render()};
 try{assistWorker=new Worker(URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'})));assistWorker.onmessage=x=>show(x.data);assistWorker.onerror=()=>show(null);assistWorker.postMessage({mode,config:e.config,g:position,level:Math.max(2,level),rulesVersion:e.rulesVersion});$('assistHint').disabled=true}
 catch{assistWorker=null;show(e.choose(position,Math.max(1,level)))}
}
// Continue a finished or running game against the computer from an earlier position.
function playFrom(states,ply){
 const state=states[ply];if(!state||state.win||opponent==='online')return false;
 const line=states.slice(0,ply+1),eng=e;stop();assistStop();clockReset(0);clockChoice=0;gameId=newGameId();adsRestoreUndo(0);invalidateMatchRating();ratedChoice=false;openingAvoid=null;
 e=eng;hist=line.map(s=>{const q={...s};delete q.clockAt;return q});future=[];closeAction();persist();showGame();return true;
}
// How the balance went: -1 defenders, 1 attackers. Relative to the opening position.
function matchBalance(eng,states){
 const raw=states.map(s=>s.win?(s.win===1?1:s.win===2?-1:0):Math.tanh((eng.evaluate(s.b,s.turn,1))/190));
 const values=raw.map((v,i)=>i&&i<raw.length-1?(raw[i-1]+2*v+raw[i+1])/4:v);
 const keys=raw.map((v,i)=>[i?Math.abs(v-raw[i-1]):0,i]).filter(([d,i])=>i&&d>.3).sort((a,b)=>b[0]-a[0]).filter(([,i],k,all)=>!all.slice(0,k).some(x=>Math.abs(x[1]-i)<raw.length*.08)).slice(0,3).map(x=>x[1]).sort((a,b)=>a-b);
 return {values,keys};
}
assistButton('assistHint','hint',requestHint);
assistButton('assistThreats','threats',()=>{assistThreats=!assistThreats;try{localStorage.setItem(ASSIST_KEY,assistThreats?'1':'0')}catch{}render();if(assistThreats&&assistReady()&&!$('board').querySelector('.threatCell,.dangerCell')){const s=$('assistNote');s.textContent=asw('safe');s.classList.remove('show');void s.offsetWidth;s.classList.add('show')}});
{const note=document.createElement('span');note.id='assistNote';note.setAttribute('role','status');$('moveControls').append(note)}

// Symmetry in the editor: one tap sets stones on all four sides.
let constructorSymmetry=false;
function symmetryCells(i,n){
 const x=i%n-(n-1)/2,y=Math.floor(i/n)-(n-1)/2,at=(a,b)=>(b+(n-1)/2)*n+a+(n-1)/2;
 return [...new Set([at(x,y),at(-y,x),at(-x,-y),at(y,-x)])];
}
