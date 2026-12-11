
const tutorialProgress=(()=>{try{const d=JSON.parse(localStorage.getItem('tafl.tutorial.v1')||'{}');return {visible:d.visible!==false,next:typeof d.next==='string'?d.next:null,done:d.done===true,started:typeof d.started==='boolean'?d.started:(!d.done&&typeof d.next==='string')}}catch{return {visible:true,next:null,done:false,started:false}}})();
let tutorialCourse=null,tutorialSession=null,tutorialAdvanceTimer=null,tutorialHelpSession=null,tutorialHelpCourse=null;
const tutorialWords={
en:{title:'Tutorial',learned:'Completed',hide:'Hide tutorial',show:'Show tutorial',start:'Start',resume:'Continue',again:'Replay',hint:'Hint',next:'Next',finish:'Finish',back:'Back',select:'Select the highlighted piece.',target:'Move to the highlighted square.',choose:'Choose a piece.',invalid:'That move is not allowed.',other:'Try the highlighted move.',retry:'Try another move.',ok:'Correct',capture:'Captured',black:'Black wins',white:'White wins',complete:'Tutorial completed',chain:'Continue with the same piece.'},
ru:{title:'Обучение',learned:'Изучено',hide:'Скрыть обучение',show:'Показывать обучение',start:'Начать',resume:'Продолжить',again:'Повторить',hint:'Подсказка',next:'Далее',finish:'Завершить',back:'Назад',select:'Выбери выделенную фишку.',target:'Нажми на выделенную клетку.',choose:'Выбери фишку.',invalid:'Так ходить нельзя.',other:'Сделай выделенный ход.',retry:'Попробуй другой ход.',ok:'Верно',capture:'Захвачено',black:'Чёрные победили',white:'Белые победили',complete:'Обучение пройдено',chain:'Продолжи той же фигурой.'},
es:{title:'Tutorial',learned:'Completado',hide:'Ocultar tutorial',show:'Mostrar tutorial',start:'Empezar',resume:'Continuar',again:'Repetir',hint:'Pista',next:'Siguiente',finish:'Finalizar',back:'Volver',select:'Elegí la ficha marcada.',target:'Tocá la casilla marcada.',choose:'Elegí una ficha.',invalid:'Esa jugada no está permitida.',other:'Hacé la jugada marcada.',retry:'Probá otra jugada.',ok:'Correcto',capture:'Capturadas',black:'Ganan las negras',white:'Ganan las blancas',complete:'Tutorial completado',chain:'Continuá con la misma ficha.'}};
const chapterNames={en:{intro:'1 · The game',movement:'2 · Movement',capture:'3 · Capture',victory:'4 · Winning',variants:'5 · Variant rules',copenhagen:'6 · Copenhagen',berserk:'7 · Berserk',practice:'8 · Practice'},ru:{intro:'1 · Суть игры',movement:'2 · Передвижение',capture:'3 · Захват',victory:'4 · Победа',variants:'5 · Отличия разновидностей',copenhagen:'6 · Copenhagen',berserk:'7 · Berserk',practice:'8 · Практика'},es:{intro:'1 · El juego',movement:'2 · Movimiento',capture:'3 · Captura',victory:'4 · Victoria',variants:'5 · Reglas de variantes',copenhagen:'6 · Copenhagen',berserk:'7 · Berserk',practice:'8 · Práctica'}};
const tutorialExtra={en:{removed:'Captured pieces are removed from the game.',oneRemoved:'1 piece removed',manyRemoved:'Pieces removed: ',readNext:'Continue',completeText:'You can now play a game. Variant rules are available from the question mark.',finish:'Back to games'},ru:{removed:'Захваченные фишки больше не участвуют в партии.',oneRemoved:'Фишка убрана с доски',manyRemoved:'Убрано фигур: ',readNext:'Продолжить',completeText:'Теперь можно сыграть партию. Правила каждой разновидности доступны по кнопке «?».',finish:'К играм'},es:{removed:'Las fichas capturadas ya no participan en la partida.',oneRemoved:'Ficha retirada del tablero',manyRemoved:'Fichas retiradas: ',readNext:'Continuar',completeText:'Ya podés jugar una partida. Las reglas de cada variante están en el botón «?».',finish:'Volver a los juegos'}};
const navigationWords={en:{resume:'Continue tutorial',restart:'Restart tutorial',previous:'Previous',exit:'Exit tutorial',play:'Play',completeText:'',backToGames:'Back to games'},ru:{resume:'Продолжить обучение',restart:'Начать заново',previous:'Назад',exit:'Выйти из обучения',play:'Играть',completeText:'',backToGames:'К играм'},es:{resume:'Continuar tutorial',restart:'Empezar de nuevo',previous:'Anterior',exit:'Salir del tutorial',play:'Jugar',completeText:'',backToGames:'Volver a los juegos'}};
const tn=k=>(navigationWords[lang]||navigationWords.en)[k];
const tx=k=>(tutorialExtra[lang]||tutorialExtra.en)[k];
const tw=key=>(tutorialWords[lang]||tutorialWords.en)[key];
function tutorialLessons(){return tutorialCourse||(tutorialCourse=TutorialLessons(Engine,true))}
function saveTutorial(){try{localStorage.setItem('tafl.tutorial.v1',JSON.stringify(tutorialProgress))}catch{}}
function galleryModes(){const games=visibleGames();return tutorialProgress.visible&&galleryPrefs.filter==='all'?['tutorial',...games]:games}
function setTutorialVisible(visible){const k=galleryModes()[slideIndex];tutorialProgress.visible=visible;saveTutorial();galleryChange(()=>{if(visible)galleryPrefs.filter='all'},visible?'tutorial':k)}
function tutorialCard(){const card=document.createElement('article');card.className='slide tutorialCard';card.dataset.variant='tutorial';const title=document.createElement('div');title.className='slideHead';const heading=document.createElement('h2');heading.textContent=tw('title');title.append(heading);if(tutorialProgress.done){const badge=document.createElement('span');badge.className='tutorialLearned';badge.textContent='✓ '+tw('learned');title.append(badge)}
 const example=tutorialLessons().find(l=>l.id==='capture'),pic=document.createElement('div');pic.className='preview tutorialPreview';pic.style.gridTemplateColumns='repeat('+example.engine.n+',1fr)';example.b.forEach((p,i)=>{const c=document.createElement('div');c.className='miniCell '+((i%7+Math.floor(i/7))%2?'alt ':'')+(example.engine.goal(i)?'goal ':'')+(example.engine.restricted(i)?'restricted ':'');c.innerHTML=squareIcon(example.engine,i)+(p?'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>':'');if(i===example.path[1])c.classList.add('tutorialTarget');pic.append(c)});
 const actions=document.createElement('div');actions.className='slideActions';const start=document.createElement('button');start.className='primary tutorialStart';start.textContent=tutorialProgress.started?tn('resume'):tw(tutorialProgress.done?'again':'start');start.onclick=()=>openTutorial();const hide=document.createElement('button');hide.className='tutorialHide';hide.textContent=tw('hide');hide.onclick=()=>setTutorialVisible(false);actions.append(start,hide);card.append(title,pic,actions);bindGridCard(card,'tutorial');return card;
}
function openTutorial(){const list=tutorialLessons();const legacy={noThrone:'strong',magpie:'shield',magpieEdge:'shield'},next=legacy[tutorialProgress.next]||tutorialProgress.next;const i=tutorialProgress.started?Math.max(0,list.findIndex(l=>l.id===next)):0;tutorialSession={index:i};loadTutorialLesson(i);$('tutorialPage').hidden=false;$('tutorialPage').scrollTop=0}
function clearTutorialAdvance(){if(tutorialAdvanceTimer!==null){clearTimeout(tutorialAdvanceTimer);tutorialAdvanceTimer=null}}
function loadTutorialLesson(i){clearTutorialAdvance();const l=tutorialLessons()[i];tutorialProgress.started=true;tutorialProgress.next=l.id;saveTutorial();tutorialSession={index:i,b:l.b.slice(),selected:-1,path:[],done:false,cap:[],hint:!l.quiz&&!l.read,message:'',locked:false,complete:false};renderTutorial();$('tutorialPage').scrollTop=0;document.querySelector?.('#tutorialPage .tutorialContent')?.scrollTo?.(0,0)}
function closeTutorial(){if(tutorialHelpSession){closeTutorialHelp();return}if(!tutorialSession)return;clearTutorialAdvance();tutorialSession=null;cancelBoardMotion();$('tutorialPage').hidden=true;settings();refreshSave()}
function tutorialClick(i){
 const s=tutorialSession;if(!s||s.done||s.locked||s.complete)return;const l=tutorialLessons()[s.index],e=l.engine;if(l.read)return;
 const from=s.path.at(-1)??s.selected;
 if(!s.path.length&&e.S[s.b[i]]===l.side){s.selected=i;s.message='';renderTutorial();return}
 if(from<0){s.message=tw('choose');renderTutorial();return}
 const allowed=s.path.length?e.continuations(s.b,from):e.dest(s.b,from);
 if(!allowed.includes(i)){s.message=tw('invalid');renderTutorial();return}
 const path=s.path.length?[...s.path,i]:[from,i],r=e.apply(l.b,path);
 if((!l.quiz||s.hint)&&path.some((x,j)=>x!==l.path[j])){s.message=tw('other');renderTutorial();return}
 if(l.quiz&&(r.cap.length!==l.captures||r.win!==l.winner)){s.message=tw('retry');renderTutorial();return}
 const previous={b:s.b},newCap=r.cap.filter(x=>!s.cap.includes(x));s.b=r.b;s.path=path;s.cap=r.cap;s.selected=i;s.message='';s.locked=true;
 s.done=l.quiz||path.length===l.path.length;
 if(s.done){s.selected=-1;rememberTutorialStep(s);s.message=r.win?tw(r.win===1?'black':'white'):r.cap.length?r.cap.length===1?tx('oneRemoved'):tx('manyRemoved')+r.cap.length:tw('ok')}
 renderTutorial();tutorialAfterMove(s,previous,{b:s.b,last:[from,i],cap:newCap});
}
function rememberTutorialStep(s){const next=tutorialLessons()[s.index+1];tutorialProgress.next=next?.id||null;tutorialProgress.started=!!next;if(!next)tutorialProgress.done=true;saveTutorial()}
function navigateTutorial(i){if(tutorialHelpSession){navigateTutorialHelp(i);return}if(!tutorialSession)return;clearTutorialAdvance();tutorialSession=null;cancelBoardMotion();loadTutorialLesson(Math.max(0,Math.min(tutorialLessons().length-1,i)))}
function tutorialFirstGame(){closeTutorial();setup('brandubh');opponent='ai';human=2;level=0;clockChoice=0;ratedChoice=false;updateMenu();askNew()}
function advanceTutorial(s){if(tutorialSession!==s)return;clearTutorialAdvance();if(s.index+1<tutorialLessons().length)loadTutorialLesson(s.index+1);else{s.complete=true;s.locked=false;renderTutorial()}}
function tutorialAfterMove(s,previous,next){
 const animation=animateBoardMove(previous,next,$('tutorialBoard'));
 Promise.resolve(animation).then(()=>{
  if(tutorialSession!==s)return;
  s.locked=false;
  if(s.done)tutorialAdvanceTimer=setTimeout(()=>advanceTutorial(s),s.cap.length?1550:1150);
 });
}
function renderTutorial(){
 if(tutorialHelpSession){renderTutorialHelp();return}
 const s=tutorialSession;if(!s)return;const list=tutorialLessons(),l=list[s.index],e=l.engine,localized=tutorialLocalizedCopy(l);
 $('tutorialTitle').textContent=tw('title');$('tutorialBack').setAttribute('aria-label',tn('exit'));$('tutorialBack').title=tn('exit');$('tutorialRestart').setAttribute('aria-label',tn('restart'));$('tutorialRestart').title=tn('restart');$('tutorialPreviousLabel').textContent=tn('previous');$('tutorialPrevious').disabled=s.index===0&&!s.complete;$('tutorialPlay').textContent=tn('play');$('tutorialPlay').hidden=!s.complete;$('tutorialCompleteIcon').hidden=!s.complete;$('tutorialCounter').textContent=(s.index+1)+' / '+list.length;$('tutorialProgressBar').style.width=((s.index+(s.done?1:0))/list.length*100)+'%';
 $('tutorialChapter').textContent=(chapterNames[lang]||chapterNames.en)[l.chapter];$('tutorialVariant').textContent=variants[l.variant].title;$('tutorialLessonTitle').textContent=s.complete?tw('complete'):localized[0];$('tutorialInstruction').textContent=s.complete?'':localized[1];$('tutorialInstruction').hidden=s.complete;$('tutorialChapter').hidden=s.complete;$('tutorialVariant').hidden=s.complete;
 const board=$('tutorialBoard');board.hidden=s.complete;board.classList.toggle('tutorialRead',!!l.read);board.style.gridTemplateColumns='repeat('+e.n+',minmax(0,1fr))';if(board.children.length!==e.L){board.replaceChildren();for(let i=0;i<e.L;i++){const cell=document.createElement('button');cell.type='button';cell.dataset.cell=String(i);cell.onclick=()=>tutorialClick(i);board.append(cell)}}
 const from=s.path.at(-1)??s.selected,targets=!l.read&&!s.done&&from>=0?(s.path.length?e.continuations(s.b,from):e.dest(s.b,from)):[];
 const expectedFrom=l.path[Math.max(0,s.path.length-1)],expectedTo=l.path[s.path.length||1];
 s.b.forEach((p,i)=>{const cell=board.children[i];cell.className='sq '+((i%e.n+Math.floor(i/e.n))%2?'alt ':'')+(e.goal(i)?'goal ':'')+(e.restricted(i)?'restricted ':'')+(s.selected===i?'sel ':'')+(s.done&&s.cap.includes(i)?'cap ':'');
 if(l.mark==='special'&&e.restricted(i))cell.classList.add('tutorialTarget');
 if(!s.done&&s.hint&&((from!==expectedFrom&&i===expectedFrom)||(from===expectedFrom&&i===expectedTo)))cell.classList.add('tutorialTarget');
 cell.dataset.cell=String(i);cell.tabIndex=l.read?-1:0;cell.setAttribute('aria-disabled',String(!!l.read));cell.setAttribute('aria-label',e.name(i));cell.innerHTML=squareIcon(e,i)+(p?'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>':!s.done&&targets.includes(i)?'<span class="dot"></span>':'');});
 $('tutorialFeedback').hidden=l.read||s.complete;$('tutorialFeedback').textContent=s.message|| (s.path.length&&!s.done?tw('chain'):s.hint?tw(from!==expectedFrom?'select':'target'):tw('choose'));$('tutorialFeedback').classList.toggle('correct',s.done);
 $('tutorialHint').textContent=tw('hint');$('tutorialHint').hidden=l.read||s.done||s.hint||s.complete;$('tutorialNext').textContent=s.complete?tn('backToGames'):tx('readNext');$('tutorialNext').hidden=!l.read&&!s.complete;$('tutorialNext').disabled=!l.read&&!s.complete;
}
function initTutorial(){$('tutorialVisible').checked=tutorialProgress.visible;$('tutorialVisible').onchange=()=>setTutorialVisible($('tutorialVisible').checked);$('tutorialBack').onclick=closeTutorial;$('tutorialPrevious').onclick=()=>{if(tutorialHelpSession){navigateTutorialHelp(tutorialHelpSession.index-1);return}const s=tutorialSession;if(s&&(s.index>0||s.complete))navigateTutorial(s.complete?s.index:s.index-1)};$('tutorialRestart').onclick=()=>navigateTutorial(0);$('tutorialPlay').onclick=()=>{if(tutorialSession?.complete)tutorialFirstGame()};$('tutorialHint').onclick=()=>{const s=tutorialSession;s.hint=true;s.message='';s.selected=-1;renderTutorial()};$('tutorialNext').onclick=()=>{if(tutorialHelpSession){const s=tutorialHelpSession;if(s.index===s.scenes.length-1)closeTutorialHelp();else navigateTutorialHelp(s.index+1);return}const s=tutorialSession;if(!s)return;if(s.complete){closeTutorial();return}if(!tutorialLessons()[s.index].read)return;rememberTutorialStep(s);advanceTutorial(s)}}

function openTutorialHelp(key,trigger){
 const course=tutorialHelpCourse||(tutorialHelpCourse=ConstructorHelpLessons(Engine,TutorialLessons)),scenes=course[key];if(!scenes?.length)return;
 tutorialHelpSession={key,scenes,index:0,trigger,scroll:$('constructorScroll').scrollTop};$('constructorPage').inert=true;
 $('tutorialPage').classList.add('constructorHelpMode');$('tutorialPage').hidden=false;renderTutorialHelp();$('tutorialBack').focus({preventScroll:true});
}
function closeTutorialHelp(){const s=tutorialHelpSession;if(!s)return;tutorialHelpSession=null;$('tutorialPage').hidden=true;$('tutorialPage').classList.remove('constructorHelpMode');$('tutorialBoard').replaceChildren();$('tutorialRestart').hidden=false;$('constructorPage').inert=false;$('constructorScroll').scrollTop=s.scroll;s.trigger?.focus({preventScroll:true})}
function navigateTutorialHelp(i){const s=tutorialHelpSession;if(!s)return;s.index=Math.max(0,Math.min(s.scenes.length-1,i));renderTutorialHelp()}
function renderTutorialHelp(){
 const s=tutorialHelpSession,l=s.scenes[s.index],e=l.engine,i=lang==='ru'?1:lang==='es'?2:0;
 $('tutorialTitle').textContent=ct(s.key);$('tutorialBack').setAttribute('aria-label',t('close'));$('tutorialBack').title=t('close');$('tutorialRestart').hidden=true;
 $('tutorialPreviousLabel').textContent=tn('previous');$('tutorialPrevious').disabled=s.index===0;$('tutorialNext').textContent=s.index===s.scenes.length-1?t('close'):tw('next');$('tutorialNext').hidden=false;$('tutorialNext').disabled=false;
 $('tutorialPlay').hidden=true;$('tutorialHint').hidden=true;$('tutorialCompleteIcon').hidden=true;$('tutorialChapter').hidden=true;$('tutorialVariant').hidden=true;
 $('tutorialCounter').textContent=(s.index+1)+' / '+s.scenes.length;$('tutorialProgressBar').style.width=((s.index+1)/s.scenes.length*100)+'%';
 $('tutorialLessonTitle').textContent=previewText(l.title[i]);$('tutorialInstruction').textContent=previewText(l.body[i]);$('tutorialInstruction').hidden=false;
 const board=$('tutorialBoard');board.hidden=false;board.classList.add('tutorialRead');board.style.gridTemplateColumns='repeat('+e.n+',minmax(0,1fr))';board.replaceChildren();
 l.b.forEach((p,j)=>{const cell=document.createElement('div');cell.dataset.cell=String(j);cell.className='sq '+((j%e.n+Math.floor(j/e.n))%2?'alt ':'')+(e.goal(j)?'goal ':'')+(e.restricted(j)?'restricted ':'')+(l.marks.includes(j)?'tutorialTarget ':'')+(l.cap.includes(j)?'helpCaptured ':'');cell.setAttribute('aria-label',e.name(j));cell.innerHTML=squareIcon(e,j)+(p?'<span class="piece '+pieceClass(p)+'">'+pieceIcon(p)+'</span>':'');board.append(cell)});
 if(l.path.length){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 '+e.n*48+' '+e.n*48);svg.setAttribute('class','helpMoveArrow');svg.setAttribute('aria-hidden','true');for(let j=1;j<l.path.length;j++){const a=l.path[j-1],b=l.path[j],x=(a%e.n+.5)*48,y=(Math.floor(a/e.n)+.5)*48,u=(b%e.n+.5)*48,v=(Math.floor(b/e.n)+.5)*48,len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len,path=document.createElementNS(ns,'path');path.setAttribute('d','M'+(x+dx*13)+' '+(y+dy*13)+' L'+(u-dx*6)+' '+(v-dy*6)+' M'+(u-dx*17-dy*6)+' '+(v-dy*17+dx*6)+' L'+(u-dx*6)+' '+(v-dy*6)+' L'+(u-dx*17+dy*6)+' '+(v-dy*17-dx*6));svg.append(path)}board.append(svg)}
 $('tutorialFeedback').hidden=!l.path.length&&!l.cap.length;$('tutorialFeedback').classList.toggle('correct',!!l.cap.length);$('tutorialFeedback').textContent=l.path.length?l.path.map(e.name).join(' → '):l.cap.length?tx(l.cap.length===1?'oneRemoved':'manyRemoved')+(l.cap.length>1?l.cap.length:''):'';
 $('tutorialPage').querySelector('.tutorialContent').scrollTop=0;
}
