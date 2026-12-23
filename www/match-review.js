(()=>{
 const by=id=>document.getElementById(id),setText=(node,value)=>{if(node.textContent!==value)node.textContent=value};
 const launch=onlineEl('button',ow('replay'),'secondary');launch.id='matchReview';by('resultLog').after(launch);
  const logLabels={en:'Copy game log',ru:'Скопировать историю партии',es:'Copiar historial de la partida',de:'Partieverlauf kopieren',fr:'Copier la partie',sv:'Kopiera draglistan',nb:'Kopier trekklisten',da:'Kopiér træklisten',pl:'Kopiuj zapis partii',uk:'Скопіювати історію партії'};
 const logLabel=()=>logLabels[lang]||logLabels.en;
 async function copyMatch(b,online,restore=()=>setText(b,logLabel())){
  const value=online?onlineHistoryText():historyText();
  let copied=false;
  try{await navigator.clipboard.writeText(value);copied=true}catch{
   // Everything outside an open modal dialog is inert, so the field must live inside it.
   const field=onlineEl('textarea');field.value=value;field.style.cssText='position:fixed;left:-9999px';(b.closest('dialog')||document.body).append(field);
   try{field.select();copied=document.execCommand('copy')}catch{}finally{field.remove();b.focus({preventScroll:true})}
  }
  if(!copied){window.prompt(t('manualCopy'),value);return}
  const result=b===by('resultLog');b.dataset.copied='true';
  setText(b,result?t('copied'):'✓');clearTimeout(b.copyTimeout);
  b.copyTimeout=setTimeout(()=>{delete b.dataset.copied;restore()},1500)
 }
 // The desktop move log (web/web-desktop.js) shares the same copy action.
 window.TAFL_MATCH_LOG={label:logLabel,copy:copyMatch};
 by('resultLog').onclick=()=>copyMatch(by('resultLog'),onlineResultContext());
 const resultLabel=()=>{setText(launch,ow('replay'));const b=by('resultLog');if(!b.dataset.copied)setText(b,logLabel())};
 new MutationObserver(resultLabel).observe(by('resultModal'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});resultLabel();

 launch.onclick=()=>{
  const online=onlineResultContext(),eng=online?onlineEngine:e,g=online?onlineState:hist.at(-1);
  const reverse=online?onlineSide()===1:flip,states=online?[eng.start()]:hist.slice();
  if(online)for(const m of onlineRoom.moves)states.push(eng.record(states.at(-1),m));
  const dialog=onlineEl('dialog',undefined,'matchReviewSheet'),header=onlineEl('header'),board=onlineEl('div',undefined,'board'),list=onlineEl('div',undefined,'reviewList'),controls=onlineEl('div',undefined,'reviewControls');
  dialog.setAttribute('aria-label',ow('replay'));dialog.tabIndex=-1;board.style.gridTemplateColumns='repeat('+eng.n+',1fr)';
  const button=(label,fn)=>{const b=onlineEl('button',label,'secondary');b.onclick=fn;return b};
  const copy=button(logLabel(),()=>copyMatch(copy,online)),exit=button('×',()=>dialog.close());exit.setAttribute('aria-label',t('back'));
  header.append(copy,exit);const stage=onlineEl('div',undefined,'reviewBoard');stage.append(board);dialog.append(header,stage,controls,list);document.body.append(dialog);
  let ply=g.log.length;const count=onlineEl('span'),first=button('«',()=>seek(0)),prev=button('‹',()=>seek(ply-1)),next=button('›',()=>seek(ply+1)),last=button('»',()=>seek(g.log.length));
  for(const [b,label] of [[first,ow('move')+' 0'],[prev,ow('prev')],[next,ow('nextMove')],[last,ow('finalPosition')]])b.setAttribute('aria-label',label);
  controls.append(first,prev,count,next,last);
  for(const [i,l] of g.log.entries())list.append(button((i+1)+'. '+t(l.s===1?'black':'white')+'  '+l.m.map(eng.name).join('–')+(l.cap?' ×'+l.cap:''),()=>seek(i+1)));
  const keys={ArrowLeft:()=>ply-1,ArrowRight:()=>ply+1,Home:()=>0,End:()=>g.log.length};
  dialog.onkeydown=ev=>{if(keys[ev.key]&&!ev.altKey&&!ev.ctrlKey&&!ev.metaKey){ev.preventDefault();seek(keys[ev.key]())}};
  function seek(i){
   i=Math.max(0,Math.min(g.log.length,i));ply=i;const state=states[i];board.replaceChildren();
   for(let j=0;j<eng.L;j++){
    const k=reverse?eng.L-1-j:j,p=state.b[k],cell=onlineEl('div',undefined,'sq '+((k%eng.n+Math.floor(k/eng.n))%2?'alt ':'')+(eng.goal(k)?'goal ':'')+(eng.restricted(k)?'restricted ':'')+(state.last?.includes(k)?'last ':'')+(state.cap?.includes(k)?'cap ':''));
    cell.innerHTML=squareIcon(eng,k,j)+(p?'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>':'');board.append(cell)
   }
   first.disabled=prev.disabled=!i;last.disabled=next.disabled=i===g.log.length;count.textContent=i+' / '+g.log.length;
   list.querySelector('[aria-current]')?.removeAttribute('aria-current');const row=list.children[i-1];
   if(row){row.setAttribute('aria-current','step');row.scrollIntoView({block:'nearest'})}else list.scrollTop=0;
   // A button that has just been disabled would swallow the next arrow key.
   if(document.activeElement?.disabled)dialog.focus({preventScroll:true})
  }
  dialog.onclose=()=>dialog.remove();dialog.showModal();seek(ply)
 };
})();