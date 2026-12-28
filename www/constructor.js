// Local custom-game catalog. Saved matches carry their own immutable rules snapshot.
const CUSTOM_KEY='tafl.custom.v1';
const customGames=Object.create(null);
const isCustom=k=>typeof k==='string'&&/^custom-[a-z0-9-]{8,80}$/.test(k);
const escapeCustomText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const customCopy={
en:{custom:'Custom',create:'Create game',edit:'Edit game',name:'Game name',template:'Template',choose:'None',size:'Board size',board:'Initial position',clear:'Clear board',empty:'Empty',black:'Attacker',white:'Defender',king:'King',commander:'Commander',knight:'Knight',firstTurn:'First move',escape:'King escape',corners:'Corners',edge:'Any edge',kingMovement:'King movement',rook:'Any distance',step:'One square',kingCapture:'King capture',weak:'Two sides',strong:'Four sides',edgeKing:'Four sides / edge counts',throne:'Throne',restrictedCorners:'Restricted corners',encirclement:'Encirclement victory',blockedKing:'Trapped lone king loses',shieldwall:'Shieldwall',exitFort:'Exit fort',officers:'Commanders and knights',captureChains:'Capture chains',repetition:'Repetition outcome',draw:'Draw',whiteLoss:'White loses',repetitionCount:'Repetition threshold',rules:'Rules',save:'Save',saved:'Saved',duplicate:'Duplicate',remove:'Delete game',deleteQuestion:'Delete this custom game and its unfinished matches? Completed statistics will stay.',discard:'Discard unsaved changes?',reset:'Replace the board and settings?',resize:'Changing the size clears the board. Continue?',clearQuestion:'Clear the board?',on:'On',off:'Off',transfer:'Import / export rules',export:'Export JSON',import:'Import JSON',importHint:'Paste game JSON here',importQuestion:'Replace the current draft with the imported game?',invalidName:'Enter a name (1–40 characters).',invalidBoard:'Place one king and at least one attacker. The king cannot start on an exit.',invalidRules:'Incompatible rules or starting position. Check the settings and board.',storageError:'Could not save. Check available storage.',invalidImport:'Invalid game JSON.',copy:'Copy JSON',saveHint:'Existing saved matches keep their original rules.',noMove:'A side with no legal move loses.',armed:'The king helps capture soldiers. Empty restricted squares are hostile.',throneDetail:'On the throne, capture the king from four sides; beside it, three.',chainDetail:'After a capture, continuing with the same piece is optional; further steps must capture or let the king escape.',officerDetail:'Commanders jump over ordinary defenders without capturing; knights jump over ordinary attackers and capture them. The king jumps to/from restricted squares. Two commanders, or a commander and a restricted corner, can capture the king away from the throne.'},
ru:{custom:'Своя игра',create:'Создать игру',edit:'Редактировать игру',name:'Название игры',template:'Шаблон',choose:'Нет',size:'Размер доски',board:'Начальная расстановка',clear:'Очистить',empty:'Ластик',black:'Нападающий',white:'Защитник',king:'Король',commander:'Командир',knight:'Рыцарь',firstTurn:'Первый ход',escape:'Побег короля',corners:'Углы',edge:'Любой край',kingMovement:'Ход короля',rook:'Как ладья',step:'Одна клетка',kingCapture:'Захват короля',weak:'С двух сторон',strong:'С четырёх сторон',edgeKing:'С четырёх / край учитывается',throne:'Трон',restrictedCorners:'Особые углы',encirclement:'Победа окружением',blockedKing:'Запертый одинокий король проигрывает',shieldwall:'Стена щитов',exitFort:'Выходная крепость',officers:'Командиры и рыцари',captureChains:'Цепочки захватов',repetition:'Исход повторения',draw:'Ничья',whiteLoss:'Белые проигрывают',repetitionCount:'Количество повторений',rules:'Правила',save:'Сохранить',saved:'Сохранено',duplicate:'Создать копию',remove:'Удалить игру',deleteQuestion:'Удалить эту игру и её незавершённые партии? Статистика завершённых партий сохранится.',discard:'Отменить несохранённые изменения?',reset:'Заменить расстановку и правила?',resize:'При смене размера доска очистится. Продолжить?',clearQuestion:'Очистить доску?',on:'Вкл.',off:'Выкл.',transfer:'Импорт / экспорт правил',export:'Экспорт JSON',import:'Импорт JSON',importHint:'Вставь JSON игры',importQuestion:'Заменить текущий черновик импортированной игрой?',invalidName:'Введи название (1–40 символов).',invalidBoard:'Нужны один король и хотя бы один нападающий. Король не может начинать на выходе.',invalidRules:'Несовместимые правила или расстановка. Проверь параметры и доску.',storageError:'Не удалось сохранить. Проверь свободное место.',invalidImport:'Некорректный JSON игры.',copy:'Копировать JSON',saveHint:'Сохранённые партии продолжатся по исходным правилам.',noMove:'Сторона без допустимых ходов проигрывает.',armed:'Король участвует в захватах. Пустые особые клетки враждебны.',throneDetail:'На троне короля захватывают с четырёх сторон, рядом с троном — с трёх.',chainDetail:'После захвата можно продолжить ход той же фигурой: каждый следующий шаг должен захватывать или выводить короля.',officerDetail:'Командир прыгает через обычного защитника без захвата, рыцарь — через обычного нападающего с захватом. Король прыгает на особую клетку или с неё. Вне трона и соседних клеток короля захватывают два командира или командир и особый угол.'},
es:{custom:'Personalizado',create:'Crear juego',edit:'Editar juego',name:'Nombre del juego',template:'Plantilla',choose:'Ninguna',size:'Tamaño del tablero',board:'Posición inicial',clear:'Limpiar',empty:'Borrar',black:'Atacante',white:'Defensor',king:'Rey',commander:'Comandante',knight:'Caballero',firstTurn:'Primer turno',escape:'Escape del rey',corners:'Esquinas',edge:'Cualquier borde',kingMovement:'Movimiento del rey',rook:'Como torre',step:'Una casilla',kingCapture:'Captura del rey',weak:'Dos lados',strong:'Cuatro lados',edgeKing:'Cuatro / cuenta el borde',throne:'Trono',restrictedCorners:'Esquinas restringidas',encirclement:'Victoria por cerco',blockedKing:'Rey solo atrapado pierde',shieldwall:'Muro de escudos',exitFort:'Fortaleza de salida',officers:'Comandantes y caballeros',captureChains:'Capturas encadenadas',repetition:'Resultado de repetición',draw:'Empate',whiteLoss:'Pierden las blancas',repetitionCount:'Cantidad de repeticiones',rules:'Reglas',save:'Guardar',saved:'Guardado',duplicate:'Duplicar',remove:'Eliminar juego',deleteQuestion:'¿Eliminar este juego y sus partidas pendientes? Se conservan las estadísticas.',discard:'¿Descartar los cambios sin guardar?',reset:'¿Reemplazar posición y reglas?',resize:'Cambiar el tamaño limpia el tablero. ¿Continuar?',clearQuestion:'¿Limpiar el tablero?',on:'Sí',off:'No',transfer:'Importar / exportar reglas',export:'Exportar JSON',import:'Importar JSON',importHint:'Pegá el JSON del juego',importQuestion:'¿Reemplazar el borrador con el juego importado?',invalidName:'Ingresá un nombre (1–40 caracteres).',invalidBoard:'Colocá un rey y al menos un atacante. El rey no puede empezar en una salida.',invalidRules:'Reglas o posición incompatibles. Revisá los ajustes y el tablero.',storageError:'No se pudo guardar. Revisá el espacio disponible.',invalidImport:'JSON de juego inválido.',copy:'Copiar JSON',saveHint:'Las partidas guardadas mantienen sus reglas originales.',noMove:'El bando sin jugadas legales pierde.',armed:'El rey ayuda a capturar. Las casillas restringidas vacías son hostiles.',throneDetail:'En el trono, el rey se captura por cuatro lados; al lado, por tres.',chainDetail:'Después de capturar, podés seguir con la misma pieza: cada paso debe capturar o permitir la salida del rey.',officerDetail:'El comandante salta sobre un defensor común sin capturarlo; el caballero salta y captura a un atacante común. El rey salta desde o hacia una casilla restringida. Fuera del trono y sus vecinas, dos comandantes o un comandante y una esquina restringida pueden capturar al rey.'}
};
const specialCopy={
 en:{special:'Special squares',exit:'Exit',eraseSpecial:'Remove special square',restrictedCorners:'King-only exits and corners',encirclementHelp:'Attackers win if all defenders, including the king, are cut off from the edge.',blockedKingHelp:'Attackers win if the king is the last defender, on the edge, and has no legal moves. Requires corner exits and a strong king.',shieldwallHelp:'Capture a line of at least two enemy soldiers on the edge by enclosing both ends and blocking their inward squares. Requires restricted corners.',exitFortHelp:'Defenders win if the king reaches a secure fort on an edge. Requires shieldwall, corner exits and a strong king.',restrictedCornersHelp:'Only the king may stop on exit squares or corners; empty restricted squares help capture soldiers.',officersHelp:'Adds commanders and knights with special jumps. Requires restricted corner exits and a strong rook-moving king.',captureChainsHelp:'After capturing, the same piece may continue with another capture or a king escape.'},
 ru:{special:'Особые клетки',exit:'Выход',eraseSpecial:'Удалить особую клетку',restrictedCorners:'Выходы и углы только для короля',encirclementHelp:'Нападающие побеждают, если все защитники вместе с королём отрезаны от края доски.',blockedKingHelp:'Нападающие побеждают, если король остался один на краю и не имеет ходов. Нужны угловые выходы и сильный король.',shieldwallHelp:'Ряд из двух и более фигур у края захватывается, если заблокированы оба конца и все клетки со стороны центра. Нужны особые углы.',exitFortHelp:'Защитники выигрывают, если король построил защищённую крепость на краю. Нужны стена щитов, угловые выходы и сильный король.',restrictedCornersHelp:'На выходах и углах может останавливаться только король. Пустые особые клетки помогают захвату.',officersHelp:'Командиры и рыцари получают особые прыжки. Нужны особые угловые выходы и сильный король с ходом ладьи.',captureChainsHelp:'После захвата та же фигура может продолжить ход новым захватом или побегом короля.'},
 es:{special:'Casillas especiales',exit:'Salida',eraseSpecial:'Quitar casilla especial',restrictedCorners:'Salidas y esquinas solo para el rey',encirclementHelp:'Los atacantes ganan si todos los defensores, incluido el rey, quedan aislados del borde.',blockedKingHelp:'Los atacantes ganan si el rey está solo en el borde y no tiene jugadas. Requiere salidas en las esquinas y rey fuerte.',shieldwallHelp:'Capturá dos o más soldados del borde cerrando ambos extremos y las casillas interiores. Requiere esquinas restringidas.',exitFortHelp:'Los defensores ganan si el rey alcanza una fortaleza segura en el borde. Requiere muro de escudos, salidas en esquinas y rey fuerte.',restrictedCornersHelp:'Solo el rey puede detenerse en salidas y esquinas. Las casillas restringidas vacías ayudan a capturar.',officersHelp:'Agrega comandantes y caballeros con saltos especiales. Requiere salidas restringidas en esquinas y rey fuerte con movimiento de torre.',captureChainsHelp:'Tras capturar, la misma pieza puede seguir con otra captura o la salida del rey.'}
};
for(const l of Object.keys(specialCopy))Object.assign(customCopy[l],specialCopy[l]);
const ct=k=>(customCopy[lang]||customCopy.en)[k]??k;
const CUSTOM_NUMBER_KEY='tafl.custom.nextNumber.v1';
function nextCustomNumber(){let n=1;try{const stored=Number(localStorage.getItem(CUSTOM_NUMBER_KEY));if(Number.isSafeInteger(stored)&&stored>0)n=stored}catch{}for(const row of Object.values(customGames)){const m=/^TAFL game #(\d+)$/i.exec(row.title);if(m&&Number.isSafeInteger(Number(m[1]))&&Number(m[1])<Number.MAX_SAFE_INTEGER)n=Math.max(n,Number(m[1])+1)}return n}
function nextCustomTitle(){return 'TAFL game #'+nextCustomNumber()}
function customTitle(value){return typeof value==='string'?value.trim().slice(0,40):''}
function customNormalize(row){
 if(!row||!isCustom(row.id)||!customTitle(row.title))throw Error('Invalid custom game');
 const eng=Engine(row.config);
 return {id:row.id,title:customTitle(row.title),config:eng.config};
}
function loadCustomGames(){
 for(const l of Object.keys(customCopy))I18N[l].customVariant=customCopy[l].custom;
 try{const rows=JSON.parse(localStorage.getItem(CUSTOM_KEY)||'[]');if(!Array.isArray(rows))return;for(const row of rows){try{const q=customNormalize(row);customGames[q.id]=q}catch{}}}catch{}
 syncCustomCatalog();
}
function syncCustomCatalog(){
 for(const k of Object.keys(variants))if(isCustom(k))delete variants[k];
 modes.splice(0,modes.length,...FAMILY_MODES);
 for(const q of Object.values(customGames)){variants[q.id]={title:q.title,n:q.config.boardSize,sub:'customVariant'};modes.push(q.id)}
}
function gameEngine(k,revision=2){return Engine(isCustom(k)?customGames[k]?.config:k,revision)}
function statsGameOptions(){const map=new Map(modes.filter(currentGameMode).map(k=>[k,variants[k].title]));for(const row of readResults())if(currentGameMode(row.mode)&&!map.has(row.mode)&&row.variantTitle)map.set(row.mode,row.variantTitle);return [...map]}
function saveCustomRows(rows){localStorage.setItem(CUSTOM_KEY,JSON.stringify(rows));if(typeof cloudSchedule==='function')cloudSchedule()}
function putCustomGame(title,config,id=null){
 const row=customNormalize({id:id||'custom-'+newGameId().toLowerCase(),title,config});
 const next=Object.values(customGames);const index=next.findIndex(q=>q.id===row.id);if(index>=0)next[index]=row;else next.push(row);
 const number=index<0?nextCustomNumber():null;saveCustomRows(next);customGames[row.id]=row;if(number!==null){try{localStorage.setItem(CUSTOM_NUMBER_KEY,String(Math.max(number+1,nextCustomNumber())))}catch{}}syncCustomCatalog();return row;
}
function removeCustomGame(id){
 if(!customGames[id])return;
 // Preserve statistics and result titles. Never delete any built-in save.
 saveCustomRows(Object.values(customGames).filter(q=>q.id!==id));
 delete customGames[id];syncCustomCatalog();
 clearSave(id,'ai');clearSave(id,'local');
 galleryPrefs.favorites=galleryPrefs.favorites.filter(k=>k!==id);galleryPrefs.hidden=galleryPrefs.hidden.filter(k=>k!==id);delete galleryPrefs.recent[id];saveGalleryPrefs();
}
const customRuleFields=[
 ['firstTurn',[1,2]],['kingMovement',['rook','step']],['kingCapture',['weak','strong','edge']],['restrictedCorners'],['encirclement'],['blockedKing'],['shieldwall'],['exitFort'],['captureChains'],['repetition',['draw','whiteLoss']],['repetitionCount',[2,3,4,5]]
];
function customValue(k,v){if(typeof v==='boolean')return ct(v?'on':'off');if(k==='firstTurn')return t(v===1?'black':'white');if(k==='kingCapture'&&v==='edge')return ct('edgeKing');return typeof v==='number'?String(v):ct(v)}
function customRuleSummary(config){
 const n=config.boardSize,coords=a=>a.map(i=>'ABCDEFGHIJKLM'[i%n]+(n-Math.floor(i/n))).join(', ');const eng=Engine(config);const rows=[[ct('exit'),coords(Array.from({length:n*n},(_,i)=>i).filter(eng.goal))],[ct('throne'),coords(Array.from({length:n*n},(_,i)=>i).filter(eng.isThrone))||ct('off')],...customRuleFields.map(([k])=>[ct(k),customValue(k,config[k])]),[ct('officers'),customValue('officers',config.officers)]];
 rows.push([ct('rules'),ct('noMove')+' '+ct('armed')+(config.throne?' '+ct('throneDetail'):'')+(config.captureChains?' '+ct('chainDetail'):'')+(config.officers?' '+ct('officerDetail'):'')]);
 return rows;
}
let constructorDraft=null,constructorOriginal='',constructorPiece=1;
function constructorState(){return JSON.stringify({title:constructorDraft?.title,config:constructorDraft?.config})}
function editableConfig(config){const n=config.boardSize,L=n*n,C=[0,n-1,L-n,L-1];return {...config,officers:Array.from(config.initialBoard,Number).some(p=>p===4||p===5),initialBoard:Array.from(config.initialBoard,Number),escapeSquares:config.escapeSquares?[...config.escapeSquares]:Array.from({length:L},(_,i)=>i).filter(i=>config.escape==='corners'?C.includes(i):i<n||i>=L-n||i%n===0||i%n===n-1),throneSquares:config.throneSquares?[...config.throneSquares]:config.throne?[(L-1)/2]:[]}}
function blankConfig(){const c=editableConfig(Engine('brandubh').config);return {...c,initialBoard:Array(c.boardSize**2).fill(0),escapeSquares:[],throneSquares:[],throne:false,restrictedCorners:false}}
let constructorModalTrigger=null,constructorCancel=null;
function closeConstructorModal(accepted=false){const cancel=constructorCancel,trigger=constructorModalTrigger;constructorCancel=null;constructorModalTrigger=null;$('constructorModal').hidden=true;trigger?.focus({preventScroll:true});if(!accepted)cancel?.()}
function showConstructorModal(title,trigger){constructorCancel=null;constructorModalTrigger=trigger;$('constructorModalClose').setAttribute('aria-label',t('close'));$('constructorModalTitle').textContent=title;$('constructorModalBody').replaceChildren();$('constructorModal').hidden=false;return $('constructorModalBody')}
function constructorFailure(){const body=showConstructorModal(ct('save'),document.activeElement);body.append(constructorEl('p','',ct('storageError')))}
function constructorHelp(k,trigger){openTutorialHelp(k,trigger)}
function constructorEl(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
function constructorButton(label,fn,cls=''){const b=constructorEl('button',cls,label);b.type='button';b.onclick=fn;return b}
function constructorHasBoard(c){return c.initialBoard.some(Boolean)||c.escapeSquares.length>0||c.throneSquares.length>0}
function constructorConfirm(message,fn,{trigger=document.activeElement,onCancel=null,title=ct('confirmTitle'),confirmLabel=ct('confirmAction')}={}){
 const body=showConstructorModal(title,trigger);constructorCancel=onCancel;body.append(constructorEl('p','',ct(message)));const actions=constructorEl('div','constructorConfirmActions');
 const cancel=constructorButton(t('cancel'),()=>closeConstructorModal()),ok=constructorButton(confirmLabel,()=>{closeConstructorModal(true);fn()},'primary');ok.id='constructorConfirmAccept';cancel.id='constructorConfirmCancel';actions.append(cancel,ok);body.append(actions);cancel.focus({preventScroll:true});
}
for(const [l,title,action] of [['en','Confirm','Continue'],['ru','Подтверждение','Продолжить'],['es','Confirmar','Continuar']])Object.assign(customCopy[l],{confirmTitle:title,confirmAction:action});
function constructorCheck(){
 const title=customTitle(constructorDraft.title),c=constructorDraft.config;c.officers=c.initialBoard.some(p=>p===4||p===5);
 let msg='',eng=null;
 if(!title)msg=ct('invalidName');
 else if(c.initialBoard.filter(x=>x===3).length!==1||!c.initialBoard.some(x=>x===1||x===4))msg=ct('invalidBoard');
 else try{eng=Engine(c)}catch{msg=ct('invalidRules')}
 $('constructorSave').disabled=!!msg;
 return msg?null:eng;
}
function constructorSelect(parent,key,values,selected,onchange,labelFn=v=>customValue(key,v)){
 const row=constructorEl('div','settingsLine constructorField'),label=constructorEl('label','',ct(key)),button=constructorButton('',()=>openChoicePicker(ct(key),button,values.map(v=>({value:v,label:labelFn(v)})),selected,v=>{onchange(v);if(key!=='template'){selected=v;value.textContent=labelFn(v)}}),'settingPicker');button.id='constructor-'+key;label.id=button.id+'-label';label.htmlFor=button.id;const value=constructorEl('span','',labelFn(selected));value.id=button.id+'-value';button.append(value);button.insertAdjacentHTML('beforeend',$( 'languagePicker').querySelector('svg').outerHTML);button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');button.setAttribute('aria-labelledby',label.id+' '+value.id);row.append(label,button);parent.append(row);return button;
}
function constructorSize(parent,c,q){
 const row=constructorEl('label','constructorField'),caption=constructorEl('span','',ct('size')+' · '+c.boardSize+'×'+c.boardSize),slider=constructorEl('input');slider.type='range';slider.id='constructor-size';slider.min=5;slider.max=13;slider.step=2;slider.value=c.boardSize;
 const reset=()=>{slider.value=String(c.boardSize);caption.textContent=ct('size')+' · '+c.boardSize+'×'+c.boardSize};
 slider.oninput=()=>caption.textContent=ct('size')+' · '+slider.value+'×'+slider.value;
 slider.onchange=()=>{const n=Number(slider.value);if(n===c.boardSize)return;const apply=()=>{q.config={...c,boardSize:n,initialBoard:Array(n*n).fill(0),escapeSquares:[],throneSquares:[],throne:false,officers:false};constructorRender()};if(constructorHasBoard(c)){reset();constructorConfirm('resize',apply,{trigger:slider,onCancel:reset})}else apply()};row.append(caption,slider);parent.append(row)
}
function constructorBoardRender(){
 const c=constructorDraft.config,n=c.boardSize,L=n*n,T=(L-1)/2,C=[0,n-1,L-n,L-1],board=$('constructorBoard'),palette=$('constructorPalette');
 const eng={n,T,C,isThrone:i=>c.throneSquares.includes(i),restricted:i=>c.throneSquares.includes(i)||c.restrictedCorners&&(C.includes(i)||c.escapeSquares.includes(i)),goal:i=>c.escapeSquares.includes(i)};
 palette.replaceChildren();
 for(const [p,key] of [[0,'empty'],[1,'black'],[2,'white'],[3,'king'],[4,'commander'],[5,'knight']]){
  const b=constructorButton('',()=>{constructorPiece=p;constructorBoardRender()},'constructorToken');b.dataset.piece=p;b.setAttribute('aria-label',ct(key));b.setAttribute('aria-pressed',String(constructorPiece===p));b.title=ct(key);
  if(p){const token=constructorEl('span','piece '+pieceClass(p));token.innerHTML=pieceIcon(p);b.append(token)}else b.append(constructorEl('span','constructorErase','×'));
  palette.append(b);
 }
 // Use the same square marker renderer as the actual board. Interior exits,
 // edge exits and corner exits automatically get their proper in-game symbol.
 const iconEngine={n:5,T:12,C:[0,4,20,24],isThrone:i=>i===12,restricted:i=>i===12,goal:i=>i===2};
 for(const [p,key,index] of [['exit','exit',2],['throne','throne',12]]){
  const b=constructorButton('',()=>{constructorPiece=p;constructorBoardRender()},'constructorToken constructorSpecialToken');b.dataset.special=p;b.title=ct(key);b.setAttribute('aria-label',ct(key));b.setAttribute('aria-pressed',String(constructorPiece===p));
  const mark=constructorEl('span','constructorSquareToken');mark.innerHTML=squareIcon(iconEngine,index);b.append(mark);palette.append(b);
 }
 const help=$('constructorOfficerHelp');help.hidden=constructorPiece!==4&&constructorPiece!==5;help.textContent=ct('officers')+' · ?';
 board.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';board.replaceChildren();
 for(let i=0;i<L;i++){
  const p=c.initialBoard[i],b=constructorButton('',()=>{
   const spots=constructorSymmetry&&constructorPiece!==3?symmetryCells(i,n):[i];
   if(constructorPiece===0){for(const at of spots){if(p)c.initialBoard[at]=0;else{c.escapeSquares=c.escapeSquares.filter(j=>j!==at);c.throneSquares=c.throneSquares.filter(j=>j!==at)}}c.throne=c.throneSquares.length>0;constructorBoardRender();constructorCheck();return}
   if(typeof constructorPiece==='string'){const target=constructorPiece==='exit'?'escapeSquares':'throneSquares';const existed=target&&c[target].includes(i);for(const key of ['escapeSquares','throneSquares'])c[key]=c[key].filter(j=>!spots.includes(j));if(target&&!existed)c[target].push(...spots);c.throne=c.throneSquares.length>0;constructorBoardRender();constructorCheck();return}
   if(constructorPiece===3){for(let j=0;j<L;j++)if(c.initialBoard[j]===3)c.initialBoard[j]=0}
   for(const at of spots)if(at===i||c.initialBoard[at]!==3)c.initialBoard[at]=p===constructorPiece?0:constructorPiece;constructorBoardRender();constructorCheck();
  },'sq '+((i%n+Math.floor(i/n))%2?'alt ':'')+(eng.goal(i)?'goal ':'')+(eng.restricted(i)?'restricted ':''));
  b.dataset.index=i;b.setAttribute('aria-label','ABCDEFGHIJKLM'[i%n]+(n-Math.floor(i/n))+(p?' · '+ct(['empty','black','white','king','commander','knight'][p]):''));b.innerHTML=squareIcon(eng,i);
  if(p){const token=constructorEl('span','piece '+pieceClass(p));token.innerHTML=pieceIcon(p);b.append(token)}board.append(b);
 }
 $('constructorSymmetry').textContent=asw('symmetry');$('constructorSymmetry').setAttribute('aria-pressed',String(constructorSymmetry));$('constructorClear').disabled=!constructorHasBoard(c);$('constructorCounts').textContent=ct('black')+': '+c.initialBoard.filter(p=>p===1||p===4).length+' · '+ct('white')+': '+c.initialBoard.filter(p=>p===2||p===5).length+' · '+ct('king')+': '+c.initialBoard.filter(p=>p===3).length;
}
function constructorRuleFieldsChanged(c){const initial=blankConfig();return customRuleFields.some(([k])=>c[k]!==initial[k])}
function constructorRender(){
 const q=constructorDraft,c=q.config;
 $('constructorTitle').textContent=ct(q.id?'edit':'create');$('constructorBack').setAttribute('aria-label',t('back'));$('constructorSave').textContent=ct('save');$('constructorBoardTitle').textContent=ct('board');$('constructorClear').textContent=ct('clear');
 const fields=$('constructorFields');fields.replaceChildren();
 const label=constructorEl('label','constructorField'),input=constructorEl('input');input.id='constructorName';input.type='text';input.maxLength=40;input.autocomplete='off';input.value=q.title;input.oninput=()=>{q.title=input.value;constructorCheck()};label.append(constructorEl('span','',ct('name')),input);fields.append(label);
 const template=constructorSelect(fields,'template',['',...FAMILY_MODES],q.template||'',k=>{if(k===(q.template||''))return;const apply=()=>{q.template=k;q.config=k?editableConfig(Engine(k).config):blankConfig();constructorRender()};if(constructorHasBoard(q.config)||constructorRuleFieldsChanged(q.config))constructorConfirm('reset',apply,{trigger:template});else apply()},k=>k?variants[k].title:ct('choose'));
 constructorSize(fields,c,q);
 constructorBoardRender();
 const rules=$('constructorRules');rules.replaceChildren(constructorEl('h3','',ct('rules')));
 for(const [k,values] of customRuleFields){
  if(values)constructorSelect(rules,k,values,c[k],v=>{c[k]=v;constructorBoardRender();constructorCheck()});
  else{const row=constructorEl('div','constructorToggle'),check=constructorEl('input');check.id='constructor-'+k;check.type='checkbox';check.setAttribute('role','switch');check.checked=c[k];check.onchange=()=>{c[k]=check.checked;constructorBoardRender();constructorCheck()};const label=constructorEl('label','',ct(k));label.htmlFor=check.id;const help=constructorButton('?',()=>constructorHelp(k,help),'constructorHelp');help.dataset.rule=k;help.setAttribute('aria-label',ct(k)+' · ?');row.append(label,help,check);rules.append(row)}
 }
 const actions=$('constructorActions');actions.replaceChildren();
 if(q.id){actions.append(constructorEl('p','constructorHint',ct('saveHint')),constructorButton(ct('duplicate'),()=>{const eng=constructorCheck();if(!eng)return;try{const row=putCustomGame(q.title,eng.config);finishConstructor(row.id)}catch{constructorFailure()} }),constructorButton(ct('remove'),()=>constructorConfirm('deleteQuestion',()=>{try{removeCustomGame(q.id);finishConstructor(null)}catch{constructorFailure()}}),'danger'))}
 constructorCheck();
}
function openConstructor(k=null){
 const row=k?customGames[k]:null;if(k&&!row)return;
 constructorDraft={id:row?.id||null,title:row?.title||nextCustomTitle(),template:'',config:row?editableConfig(row.config):blankConfig()};constructorOriginal=constructorState();constructorPiece=1;
 $('constructorPage').hidden=false;constructorRender();$('constructorScroll').scrollTop=0;
}
function finishConstructor(id){
 $('constructorPage').hidden=true;constructorDraft=null;
 if(id){galleryPrefs.filter='my';galleryPrefs.hidden=galleryPrefs.hidden.filter(k=>k!==id);saveGalleryPrefs()}
 settings();refreshSave();slideIndex=Math.max(0,galleryModes().indexOf(id));goSlide(slideIndex,false);
 if(id&&galleryPrefs.view==='grid')requestAnimationFrame(()=>$('variants').querySelector('[data-variant="'+id+'"]')?.scrollIntoView({block:'nearest'}));
}
function closeConstructor(){
 const exit=()=>{$('constructorPage').hidden=true;constructorDraft=null;$('constructorBtn').focus({preventScroll:true})};if(constructorDraft&&constructorOriginal!==constructorState())constructorConfirm('discard',exit,{trigger:$('constructorBack')});else exit();
}
function initConstructor(){
 $('constructorSymmetry').onclick=()=>{constructorSymmetry=!constructorSymmetry;$('constructorSymmetry').setAttribute('aria-pressed',String(constructorSymmetry))};
 $('constructorOfficerHelp').onclick=()=>constructorHelp('officers',$('constructorOfficerHelp'));
 $('constructorModalClose').onclick=()=>closeConstructorModal();$('constructorModal').onclick=e=>{if(e.target===$('constructorModal'))closeConstructorModal()};$('constructorBtn').onclick=()=>openConstructor();$('constructorBack').onclick=closeConstructor;
 $('constructorSave').onclick=()=>{const eng=constructorCheck();if(!eng)return;try{const q=putCustomGame(constructorDraft.title,eng.config,constructorDraft.id);finishConstructor(q.id)}catch{constructorFailure()}};
 $('constructorClear').onclick=()=>{if(!constructorHasBoard(constructorDraft.config))return;constructorConfirm('clearQuestion',()=>{constructorDraft.config.initialBoard.fill(0);constructorDraft.config.escapeSquares=[];constructorDraft.config.throneSquares=[];constructorDraft.config.throne=false;constructorBoardRender();constructorCheck()},{trigger:$('constructorClear'),confirmLabel:ct('clear')})};
}
