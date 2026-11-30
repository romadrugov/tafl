// Local custom-game catalog. Saved matches carry their own immutable rules snapshot.
const CUSTOM_KEY='tafl.custom.v1';
const customGames=Object.create(null);
const isCustom=k=>typeof k==='string'&&/^custom-[a-z0-9-]{8,80}$/.test(k);
const escapeCustomText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const customCopy={
en:{custom:'Custom',create:'Create game',edit:'Edit game',name:'Game name',template:'Start from a variant',choose:'Choose a template',size:'Board size',board:'Initial position',clear:'Clear board',empty:'Empty',black:'Attacker',white:'Defender',king:'King',commander:'Commander',knight:'Knight',firstTurn:'First move',escape:'King escape',corners:'Corners',edge:'Any edge',kingMovement:'King movement',rook:'Any distance',step:'One square',kingCapture:'King capture',weak:'Two sides',strong:'Four sides',edgeKing:'Four sides / edge counts',throne:'Throne',restrictedCorners:'Restricted corners',encirclement:'Encirclement victory',blockedKing:'Trapped lone king loses',shieldwall:'Shieldwall',exitFort:'Exit fort',officers:'Commanders and knights',captureChains:'Capture chains',repetition:'Repetition outcome',draw:'Draw',whiteLoss:'White loses',repetitionCount:'Repetition threshold',rules:'Rules',save:'Save',saved:'Saved',duplicate:'Duplicate',remove:'Delete game',deleteQuestion:'Delete this custom game and its unfinished matches? Completed statistics will stay.',discard:'Discard unsaved changes?',reset:'Replace the board and settings?',resize:'Changing the size clears the board. Continue?',clearQuestion:'Clear the board?',on:'On',off:'Off',transfer:'Import / export rules',export:'Export JSON',import:'Import JSON',importHint:'Paste game JSON here',importQuestion:'Replace the current draft with the imported game?',invalidName:'Enter a name (1–40 characters).',invalidBoard:'Place one king and at least one attacker; soldiers cannot occupy restricted squares.',invalidRules:'Incompatible rules or starting position. Check the settings and board.',storageError:'Could not save. Check available storage.',invalidImport:'Invalid game JSON.',copy:'Copy JSON',saveHint:'Existing saved matches keep their original rules.',noMove:'A side with no legal move loses.',armed:'The king helps capture soldiers. Empty restricted squares are hostile.',throneDetail:'On the throne, capture the king from four sides; beside it, three.',chainDetail:'After a capture, continuing with the same piece is optional; further steps must capture or let the king escape.',officerDetail:'Commanders jump over ordinary defenders without capturing; knights jump over ordinary attackers and capture them. The king jumps to/from restricted squares. Two commanders, or a commander and a restricted corner, can capture the king away from the throne.'},
ru:{custom:'Своя игра',create:'Создать игру',edit:'Редактировать игру',name:'Название игры',template:'Основа из готовой игры',choose:'Выбрать шаблон',size:'Размер доски',board:'Начальная расстановка',clear:'Очистить',empty:'Ластик',black:'Нападающий',white:'Защитник',king:'Король',commander:'Командир',knight:'Рыцарь',firstTurn:'Первый ход',escape:'Побег короля',corners:'Углы',edge:'Любой край',kingMovement:'Ход короля',rook:'Как ладья',step:'Одна клетка',kingCapture:'Захват короля',weak:'С двух сторон',strong:'С четырёх сторон',edgeKing:'С четырёх / край учитывается',throne:'Трон',restrictedCorners:'Особые углы',encirclement:'Победа окружением',blockedKing:'Запертый одинокий король проигрывает',shieldwall:'Стена щитов',exitFort:'Выходная крепость',officers:'Командиры и рыцари',captureChains:'Цепочки захватов',repetition:'Исход повторения',draw:'Ничья',whiteLoss:'Белые проигрывают',repetitionCount:'Количество повторений',rules:'Правила',save:'Сохранить',saved:'Сохранено',duplicate:'Создать копию',remove:'Удалить игру',deleteQuestion:'Удалить эту игру и её незавершённые партии? Статистика завершённых партий сохранится.',discard:'Отменить несохранённые изменения?',reset:'Заменить расстановку и правила?',resize:'При смене размера доска очистится. Продолжить?',clearQuestion:'Очистить доску?',on:'Вкл.',off:'Выкл.',transfer:'Импорт / экспорт правил',export:'Экспорт JSON',import:'Импорт JSON',importHint:'Вставь JSON игры',importQuestion:'Заменить текущий черновик импортированной игрой?',invalidName:'Введи название (1–40 символов).',invalidBoard:'Нужны один король и хотя бы один нападающий. Воины не могут стоять на особых клетках.',invalidRules:'Несовместимые правила или расстановка. Проверь параметры и доску.',storageError:'Не удалось сохранить. Проверь свободное место.',invalidImport:'Некорректный JSON игры.',copy:'Копировать JSON',saveHint:'Сохранённые партии продолжатся по исходным правилам.',noMove:'Сторона без допустимых ходов проигрывает.',armed:'Король участвует в захватах. Пустые особые клетки враждебны.',throneDetail:'На троне короля захватывают с четырёх сторон, рядом с троном — с трёх.',chainDetail:'После захвата можно продолжить ход той же фигурой: каждый следующий шаг должен захватывать или выводить короля.',officerDetail:'Командир прыгает через обычного защитника без захвата, рыцарь — через обычного нападающего с захватом. Король прыгает на особую клетку или с неё. Вне трона и соседних клеток короля захватывают два командира или командир и особый угол.'},
es:{custom:'Personalizado',create:'Crear juego',edit:'Editar juego',name:'Nombre del juego',template:'Partir de una variante',choose:'Elegí una plantilla',size:'Tamaño del tablero',board:'Posición inicial',clear:'Limpiar',empty:'Borrar',black:'Atacante',white:'Defensor',king:'Rey',commander:'Comandante',knight:'Caballero',firstTurn:'Primer turno',escape:'Escape del rey',corners:'Esquinas',edge:'Cualquier borde',kingMovement:'Movimiento del rey',rook:'Como torre',step:'Una casilla',kingCapture:'Captura del rey',weak:'Dos lados',strong:'Cuatro lados',edgeKing:'Cuatro / cuenta el borde',throne:'Trono',restrictedCorners:'Esquinas restringidas',encirclement:'Victoria por cerco',blockedKing:'Rey solo atrapado pierde',shieldwall:'Muro de escudos',exitFort:'Fortaleza de salida',officers:'Comandantes y caballeros',captureChains:'Capturas encadenadas',repetition:'Resultado de repetición',draw:'Empate',whiteLoss:'Pierden las blancas',repetitionCount:'Cantidad de repeticiones',rules:'Reglas',save:'Guardar',saved:'Guardado',duplicate:'Duplicar',remove:'Eliminar juego',deleteQuestion:'¿Eliminar este juego y sus partidas pendientes? Se conservan las estadísticas.',discard:'¿Descartar los cambios sin guardar?',reset:'¿Reemplazar posición y reglas?',resize:'Cambiar el tamaño limpia el tablero. ¿Continuar?',clearQuestion:'¿Limpiar el tablero?',on:'Sí',off:'No',transfer:'Importar / exportar reglas',export:'Exportar JSON',import:'Importar JSON',importHint:'Pegá el JSON del juego',importQuestion:'¿Reemplazar el borrador con el juego importado?',invalidName:'Ingresá un nombre (1–40 caracteres).',invalidBoard:'Colocá un rey y al menos un atacante. Los soldados no pueden ocupar casillas restringidas.',invalidRules:'Reglas o posición incompatibles. Revisá los ajustes y el tablero.',storageError:'No se pudo guardar. Revisá el espacio disponible.',invalidImport:'JSON de juego inválido.',copy:'Copiar JSON',saveHint:'Las partidas guardadas mantienen sus reglas originales.',noMove:'El bando sin jugadas legales pierde.',armed:'El rey ayuda a capturar. Las casillas restringidas vacías son hostiles.',throneDetail:'En el trono, el rey se captura por cuatro lados; al lado, por tres.',chainDetail:'Después de capturar, podés seguir con la misma pieza: cada paso debe capturar o permitir la salida del rey.',officerDetail:'El comandante salta sobre un defensor común sin capturarlo; el caballero salta y captura a un atacante común. El rey salta desde o hacia una casilla restringida. Fuera del trono y sus vecinas, dos comandantes o un comandante y una esquina restringida pueden capturar al rey.'}
};
const ct=k=>(customCopy[lang]||customCopy.en)[k]??k;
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
 modes.splice(0,modes.length,...builtinModes);
 for(const q of Object.values(customGames)){variants[q.id]={title:q.title,n:q.config.boardSize,sub:'customVariant'};modes.push(q.id)}
}
function gameEngine(k,revision=2){return Engine(isCustom(k)?customGames[k]?.config:k,revision)}
function statsGameOptions(){const map=new Map(modes.map(k=>[k,variants[k].title]));for(const row of readResults())if(!map.has(row.mode)&&row.variantTitle)map.set(row.mode,row.variantTitle);return [...map]}
function saveCustomRows(rows){localStorage.setItem(CUSTOM_KEY,JSON.stringify(rows))}
function putCustomGame(title,config,id=null){
 const row=customNormalize({id:id||'custom-'+newGameId().toLowerCase(),title,config});
 const next=Object.values(customGames).filter(q=>q.id!==row.id).concat(row);
 saveCustomRows(next);customGames[row.id]=row;syncCustomCatalog();return row;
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
 ['firstTurn',[1,2]],['escape',['corners','edge']],['kingMovement',['rook','step']],['kingCapture',['weak','strong','edge']],['throne'],['restrictedCorners'],['encirclement'],['blockedKing'],['shieldwall'],['exitFort'],['officers'],['captureChains'],['repetition',['draw','whiteLoss']],['repetitionCount',[2,3,4,5]]
];
function customValue(k,v){if(typeof v==='boolean')return ct(v?'on':'off');if(k==='firstTurn')return t(v===1?'black':'white');if(k==='kingCapture'&&v==='edge')return ct('edgeKing');return typeof v==='number'?String(v):ct(v)}
function customRuleSummary(config){
 const rows=customRuleFields.map(([k])=>[ct(k),customValue(k,config[k])]);
 rows.push([ct('rules'),ct('noMove')+' '+ct('armed')+(config.throne?' '+ct('throneDetail'):'')+(config.captureChains?' '+ct('chainDetail'):'')+(config.officers?' '+ct('officerDetail'):'')]);
 return rows;
}
let constructorDraft=null,constructorOriginal='',constructorPiece=1;
function constructorState(){return JSON.stringify({title:constructorDraft?.title,config:constructorDraft?.config})}
function editableConfig(config){return {...config,initialBoard:Array.from(config.initialBoard,Number)}}
function constructorEl(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
function constructorButton(label,fn,cls=''){const b=constructorEl('button',cls,label);b.type='button';b.onclick=fn;return b}
function constructorConfirm(message,fn){if(window.confirm(ct(message)))fn()}
function constructorCheck(){
 const err=$('constructorError'),title=customTitle(constructorDraft.title),c=constructorDraft.config;
 let msg='',eng=null;
 if(!title)msg=ct('invalidName');
 else if(c.initialBoard.filter(x=>x===3).length!==1||!c.initialBoard.some(x=>x===1||x===4))msg=ct('invalidBoard');
 else try{eng=Engine(c);if(!eng.moves(eng.initial(),eng.config.firstTurn).length)throw Error('no moves')}catch{msg=ct('invalidRules')}
 err.textContent=msg;err.hidden=!msg;$('constructorSave').disabled=!!msg;
 return msg?null:eng;
}
function constructorSelect(parent,key,values,selected,onchange,labelFn=v=>customValue(key,v)){
 const row=constructorEl('label','constructorField'),label=constructorEl('span','',ct(key)),select=constructorEl('select');select.id='constructor-'+key;
 for(const v of values){const o=constructorEl('option','',labelFn(v));o.value=String(v);select.append(o)}
 select.value=String(selected);select.onchange=()=>onchange(values.find(v=>String(v)===select.value));row.append(label,select);parent.append(row);return select;
}
function constructorBoardRender(){
 const c=constructorDraft.config,n=c.boardSize,L=n*n,T=(L-1)/2,C=[0,n-1,L-n,L-1],board=$('constructorBoard'),palette=$('constructorPalette');
 const eng={n,T,C,restricted:i=>c.throne&&i===T||c.restrictedCorners&&C.includes(i),goal:i=>c.escape==='corners'?C.includes(i):i<n||i>=L-n||i%n===0||i%n===n-1};
 if(!c.officers&&constructorPiece>3)constructorPiece=1;
 palette.replaceChildren();
 for(const [p,key] of [[0,'empty'],[1,'black'],[2,'white'],[3,'king'],...(c.officers?[[4,'commander'],[5,'knight']]:[])]){
  const b=constructorButton('',()=>{constructorPiece=p;constructorBoardRender()},'constructorToken');b.dataset.piece=p;b.setAttribute('aria-label',ct(key));b.setAttribute('aria-pressed',String(constructorPiece===p));b.title=ct(key);
  if(p){const token=constructorEl('span','piece '+pieceClass(p));token.innerHTML=pieceIcon(p);b.append(token)}else b.append(constructorEl('span','constructorErase','×'));
  palette.append(b);
 }
 board.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';board.replaceChildren();
 for(let i=0;i<L;i++){
  const p=c.initialBoard[i],b=constructorButton('',()=>{
   if(constructorPiece===3){for(let j=0;j<L;j++)if(c.initialBoard[j]===3)c.initialBoard[j]=0}
   c.initialBoard[i]=p===constructorPiece?0:constructorPiece;constructorBoardRender();constructorCheck();
  },'sq '+((i%n+Math.floor(i/n))%2?'alt ':'')+(eng.goal(i)?'goal ':'')+(eng.restricted(i)?'restricted ':''));
  b.dataset.index=i;b.setAttribute('aria-label','ABCDEFGHIJKLM'[i%n]+(n-Math.floor(i/n))+(p?' · '+ct(['empty','black','white','king','commander','knight'][p]):''));b.innerHTML=squareIcon(eng,i);
  if(p){const token=constructorEl('span','piece '+pieceClass(p));token.innerHTML=pieceIcon(p);b.append(token)}board.append(b);
 }
 $('constructorCounts').textContent=ct('black')+': '+c.initialBoard.filter(p=>p===1||p===4).length+' · '+ct('white')+': '+c.initialBoard.filter(p=>p===2||p===5).length+' · '+ct('king')+': '+c.initialBoard.filter(p=>p===3).length;
}
function constructorRender(){
 const q=constructorDraft,c=q.config;
 $('constructorTitle').textContent=ct(q.id?'edit':'create');$('constructorBack').setAttribute('aria-label',t('back'));$('constructorSave').textContent=ct('save');$('constructorBoardTitle').textContent=ct('board');$('constructorClear').textContent=ct('clear');
 const fields=$('constructorFields');fields.replaceChildren();
 const label=constructorEl('label','constructorField'),input=constructorEl('input');input.id='constructorName';input.type='text';input.maxLength=40;input.autocomplete='off';input.value=q.title;input.oninput=()=>{q.title=input.value;constructorCheck()};label.append(constructorEl('span','',ct('name')),input);fields.append(label);
 const template=constructorSelect(fields,'template',['',...builtinModes],'',k=>{if(!k)return;constructorConfirm('reset',()=>{q.config=editableConfig(Engine(k).config);constructorRender()});template.value=''},k=>k?variants[k].title:ct('choose'));
 const size=constructorSelect(fields,'size',[5,7,9,11,13],c.boardSize,n=>{if(n===c.boardSize)return;constructorConfirm('resize',()=>{q.config={...c,boardSize:n,initialBoard:Array(n*n).fill(0)};q.config.initialBoard[(n*n-1)/2]=3;constructorRender()});size.value=String(q.config.boardSize)},n=>n+'×'+n);
 constructorBoardRender();
 const rules=$('constructorRules');rules.replaceChildren(constructorEl('h3','',ct('rules')));
 for(const [k,values] of customRuleFields){
  if(values)constructorSelect(rules,k,values,c[k],v=>{c[k]=v;constructorBoardRender();constructorCheck()});
  else{const row=constructorEl('label','constructorToggle'),check=constructorEl('input');check.id='constructor-'+k;check.type='checkbox';check.checked=c[k];check.onchange=()=>{c[k]=check.checked;constructorBoardRender();constructorCheck()};row.append(constructorEl('span','',ct(k)),check);rules.append(row)}
 }
 const actions=$('constructorActions');actions.replaceChildren();
 if(q.id){actions.append(constructorEl('p','constructorHint',ct('saveHint')),constructorButton(ct('duplicate'),()=>{const eng=constructorCheck();if(!eng)return;try{const row=putCustomGame(q.title,eng.config);finishConstructor(row.id)}catch{$('constructorError').hidden=false;$('constructorError').textContent=ct('storageError')} }),constructorButton(ct('remove'),()=>constructorConfirm('deleteQuestion',()=>{try{removeCustomGame(q.id);finishConstructor(null)}catch{$('constructorError').hidden=false;$('constructorError').textContent=ct('storageError')}}),'danger'))}
 $('constructorTransferTitle').textContent=ct('transfer');$('constructorJSON').placeholder=ct('importHint');$('constructorExport').textContent=ct('export');$('constructorImport').textContent=ct('import');
 constructorCheck();
}
function openConstructor(k=null){
 const row=k?customGames[k]:null;if(k&&!row)return;
 constructorDraft={id:row?.id||null,title:row?.title||'',config:editableConfig(row?.config||Engine('brandubh').config)};constructorOriginal=constructorState();constructorPiece=1;
 $('constructorJSON').value='';$('constructorTransfer').open=false;$('constructorPage').hidden=false;constructorRender();$('constructorScroll').scrollTop=0;
}
function finishConstructor(id){
 $('constructorPage').hidden=true;constructorDraft=null;
 if(id){galleryPrefs.filter='all';galleryPrefs.hidden=galleryPrefs.hidden.filter(k=>k!==id);saveGalleryPrefs()}
 settings();refreshSave();slideIndex=Math.max(0,galleryModes().indexOf(id));goSlide(slideIndex,false);
 if(id&&galleryPrefs.view==='grid')requestAnimationFrame(()=>$('variants').querySelector('[data-variant="'+id+'"]')?.scrollIntoView({block:'nearest'}));
}
function closeConstructor(){
 if(constructorDraft&&constructorOriginal!==constructorState()&&!window.confirm(ct('discard')))return;
 $('constructorPage').hidden=true;constructorDraft=null;$('constructorBtn').focus({preventScroll:true});
}
function initConstructor(){
 $('constructorBtn').onclick=()=>openConstructor();$('constructorBack').onclick=closeConstructor;
 $('constructorSave').onclick=()=>{const eng=constructorCheck();if(!eng)return;try{const q=putCustomGame(constructorDraft.title,eng.config,constructorDraft.id);finishConstructor(q.id)}catch{$('constructorError').hidden=false;$('constructorError').textContent=ct('storageError')}};
 $('constructorClear').onclick=()=>constructorConfirm('clearQuestion',()=>{constructorDraft.config.initialBoard.fill(0);constructorBoardRender();constructorCheck()});
 $('constructorExport').onclick=()=>{const eng=constructorCheck();if(!eng)return;$('constructorJSON').value=JSON.stringify({title:customTitle(constructorDraft.title),config:eng.config},null,2);$('constructorJSON').focus();$('constructorJSON').select()};
 $('constructorImport').onclick=()=>{try{const raw=JSON.parse($('constructorJSON').value),title=customTitle(raw.title),eng=Engine(raw.config);if(!title)throw Error('name');constructorConfirm('importQuestion',()=>{constructorDraft.title=title;constructorDraft.config=editableConfig(eng.config);constructorRender()})}catch{$('constructorError').hidden=false;$('constructorError').textContent=ct('invalidImport')}};
}
