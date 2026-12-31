// Per-record cloud synchronization. Only explicit gameplay/profile fields leave this device.
const CLOUD_BASE='tafl.cloud.baseline.v1',CLOUD_BACKUP='tafl.cloud.conflicts.v1',AVATAR_KEY='tafl.avatar.v1';
let cloudTask=null,cloudTimer=null,cloudStatus='',cloudLast=0,cloudOwner='',cloudInitialized=false;
const cloudWords={
 en:{sync:'Cloud sync',ready:'Synced',syncing:'Syncing…',error:'Sync unavailable. Local data is safe.',conflict:'A concurrent edit was kept in a local recovery copy.',now:'Sync now',avatar:'Change avatar',avatarRemove:'Remove photo',avatarChoose:'Choose photo',avatarError:'Could not load that image.',merge:'Sign in and merge progress',mergeHint:'If Google already has an account, sign in to it and merge your guest games, friends and local progress.',mergeTitle:'Merge guest progress?',mergeText:'Your guest games and friends will be transferred to the selected Google account. Local progress will be combined with its cloud history.',mergeFailed:'Could not merge accounts. Your current session has not changed.',cloudRequired:'Link Google to enable cloud sync.'},
 ru:{sync:'Облачная синхронизация',ready:'Синхронизировано',syncing:'Синхронизация…',error:'Синхронизация недоступна. Локальные данные сохранены.',conflict:'Конфликт изменений: локальная версия сохранена в резервной копии.',now:'Синхронизировать',avatar:'Изменить аватар',avatarRemove:'Удалить фото',avatarChoose:'Выбрать фото',avatarError:'Не удалось загрузить изображение.',merge:'Войти и объединить прогресс',mergeHint:'Если аккаунт Google уже существует, войди в него и объедини гостевые партии, друзей и локальный прогресс.',mergeTitle:'Объединить гостевой прогресс?',mergeText:'Гостевые партии и друзья будут перенесены в выбранный аккаунт Google. Локальный прогресс объединится с облачной историей.',mergeFailed:'Не удалось объединить аккаунты. Текущий сеанс не изменён.',cloudRequired:'Привяжи Google для облачной синхронизации.'},
 es:{sync:'Sincronización en la nube',ready:'Sincronizado',syncing:'Sincronizando…',error:'No se pudo sincronizar. Tus datos locales están a salvo.',conflict:'Una edición simultánea quedó guardada en una copia local.',now:'Sincronizar ahora',avatar:'Cambiar avatar',avatarRemove:'Eliminar foto',avatarChoose:'Elegir foto',avatarError:'No se pudo cargar la imagen.',merge:'Ingresar y combinar progreso',mergeHint:'Si ya tenés una cuenta de Google, ingresá y combiná tus partidas, amigos y progreso local.',mergeTitle:'¿Combinar el progreso de invitado?',mergeText:'Tus partidas y amigos se transferirán a la cuenta de Google elegida. Tu progreso local se combinará con el historial en la nube.',mergeFailed:'No se pudieron combinar las cuentas. Tu sesión actual no cambió.',cloudRequired:'Vinculá Google para sincronizar en la nube.'}
};
const cw=k=>(cloudWords[lang]||cloudWords.en)[k];
const cloudOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function cloudJson(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
function cloudStable(v){if(v===null||typeof v!=='object')return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(cloudStable).join(',')+']';return '{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+':'+cloudStable(v[k])).join(',')+'}'}
function cloudHash(v){const s=cloudStable(v??null);let a=2166136261,b=0x9e3779b9;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),1597334677)}return s.length+':'+(a>>>0).toString(16)+':'+(b>>>0).toString(16)}
function cloudKey(k){return /^(result|save|custom|puzzle-ledger|puzzle-progress|legacy-puzzle|legacy-tactic):[A-Za-z0-9_.:-]{1,120}$|^(profile|avatar|puzzle-active|puzzle-meta)$/.test(k)}
function cloudCollect(){
 const out=Object.create(null),put=(k,v)=>{if(cloudKey(k)&&v!==undefined&&v!==null)out[k]=v};
 if(localProfile)put('profile',{name:localProfile.name,ratingBase:localProfile.ratingBase});
 put('avatar',cloudJson(AVATAR_KEY,null));
 for(const r of readResults())put('result:'+r.id,r);
 for(const d of savedGames())put('save:'+d.gameId,d);
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith(SAVE_ID+SAVE_DISCARD)))if(localStorage.getItem(k)==='true')put('save:'+k.slice(SAVE_ID.length),true);
 for(const r of Object.values(customGames))put('custom:'+r.id,r);
 const p=cloudJson(PROCEDURAL_KEY,{});
 for(const [k,v] of Object.entries(p.ledger||{})){const {before,delta,after,...entry}=v;put('puzzle-ledger:'+k,entry)}
 for(const [k,v] of Object.entries(p.progress||{}))put('puzzle-progress:'+k,v);
 if(p.active)put('puzzle-active',p.active);
 const meta={seen:p.seen||[],categories:p.categories||[],motifs:p.motifs||[],legacyIds:p.legacyIds||[],restartIds:p.restartIds||[]};if(Object.values(meta).some(a=>a.length))put('puzzle-meta',meta);
 for(const [prefix,key] of [['legacy-puzzle',PUZZLE_KEY],['legacy-tactic',TACTICS_KEY]])for(const [k,v] of Object.entries(cloudJson(key,{})))put(prefix+':'+k,v);
 return out
}
function cloudBaseline(owner){const s=cloudJson(CLOUD_BASE,{});return s.owner===owner&&s.entries&&typeof s.entries==='object'?s.entries:{}}
function cloudBackUp(k,v){if(v===undefined||v===null)return;const backup=cloudJson(CLOUD_BACKUP,[]);backup.push({owner:cloudOwner,key:k,value:v,at:Date.now()});try{localStorage.setItem(CLOUD_BACKUP,JSON.stringify(backup.slice(-30)))}catch{throw Error('CLOUD_LOCAL_FULL')}}
function cloudChoose(k,local,remote,initial=false){
 if(local===null||local===undefined)return remote;
 if(remote===null||remote===undefined)return remote;
 if(k==='profile'){if(accountDefaultName(remote.name)&&!accountDefaultName(local.name))return {...remote,name:local.name};return remote}
 if(k==='puzzle-meta'){const out={};for(const [field,max] of [['seen',2000],['categories',12],['motifs',500],['legacyIds',10000],['restartIds',10000]])out[field]=[...new Set([...(remote[field]||[]),...(local[field]||[])])].slice(-max);return out}
 if(k==='puzzle-active'&&local.p?.id===remote.p?.id){return {...remote,rewardedHintUsed:!!(local.rewardedHintUsed||remote.rewardedHintUsed),freeHintUsed:!!(local.freeHintUsed||remote.freeHintUsed),assisted:!!(local.assisted||remote.assisted)}}
 if(k.startsWith('save:'))return (local.updatedAt||0)>(remote.updatedAt||0)?local:remote;
 if(k.startsWith('result:'))return (local.at||0)>(remote.at||0)?local:remote;
 if(/^puzzle-progress:daily-\d+$/.test(k)){const terminal=v=>v?.status==='solved'||v?.status==='failed';if(terminal(local)&&!terminal(remote))return local;if(terminal(remote)&&!terminal(local))return remote;if(terminal(local)&&terminal(remote))return (local.at||Infinity)<(remote.at||Infinity)?local:remote;if(local.status==='active'&&remote.status==='active'){const chosen=(local.updatedAt||0)>(remote.updatedAt||0)?local:remote;return {...chosen,state:{...chosen.state,dailyLives:Math.min(local.state?.dailyLives??5,remote.state?.dailyLives??5),assisted:!!(local.state?.assisted||remote.state?.assisted),freeHintUsed:!!(local.state?.freeHintUsed||remote.state?.freeHintUsed),rewardedHintUsed:!!(local.state?.rewardedHintUsed||remote.state?.rewardedHintUsed)}}}}
 if(k.startsWith('puzzle-progress:calibration-')){const a=Number(local.at)||Infinity,b=Number(remote.at)||Infinity;if(a!==b)return a<b?local:remote;return remote.outcome==='excluded'&&['solved','failed'].includes(local.outcome)?local:remote}
 if(k.startsWith('puzzle-ledger:'))return (local.at||Infinity)<(remote.at||Infinity)?local:remote;
 if(k.startsWith('puzzle-progress:')||k.startsWith('legacy-')){const solved=v=>v==='solved'||v?.status==='solved';if(solved(local)&&!solved(remote))return local}
 return remote
}
function cloudPlan(local,remote,baseline,canApply){
 const patch=[],next=Object.create(null),conflicts=[];
 for(const k of new Set([...Object.keys(local),...Object.keys(remote),...Object.keys(baseline)])){
  if(!cloudKey(k))continue;const l=local[k]??null,r=remote[k]?.value??null,rev=remote[k]?.rev||0,prior=baseline[k],lh=cloudHash(l),rh=cloudHash(r);
  // The separate immutable marker survives legacy clients, which only see a null save.
  // A discard wins regardless of revision, clock, missing baseline or a concurrent edit.
  const marker='save:'+SAVE_DISCARD;
  if(k.startsWith(marker)&&(l===true||r===true)){
   if(r!==true)patch.push({key:k,base:rev,value:true});next[k]=true;continue
  }
  if(k.startsWith('save:')&&!k.startsWith(marker)&&(local[marker+k.slice(5)]===true||remote[marker+k.slice(5)]?.value===true)){
   if(r!==null)patch.push({key:k,base:rev,value:null});next[k]=null;continue
  }
  let choice=r;
  if(!prior){if(!rev)choice=l;else if(l!==null&&lh!==rh)choice=cloudChoose(k,l,r,true)}
  else if(lh!==prior.hash){if(rev===prior.rev)choice=l;else if(lh===rh)choice=r;else{choice=cloudChoose(k,l,r);conflicts.push({k,v:cloudHash(choice)===lh?r:l})}}
  if(lh!==rh&&l!==null&&cloudHash(choice)!==lh&&!prior&&rev)conflicts.push({k,v:l});
  if(!canApply&&cloudHash(choice)!==lh)choice=r;
  if(cloudHash(choice)!==rh)patch.push({key:k,base:rev,value:choice});
  next[k]=choice
 }
 return {patch,next,conflicts}
}
function cloudApply(entries){
 const values=Object.create(null);for(const [k,v] of Object.entries(entries))if(cloudKey(k)&&v?.value!==null&&v?.value!==undefined)values[k]=v.value;
 const rows=prefix=>Object.entries(values).filter(([k])=>k.startsWith(prefix+':')).map(([,v])=>v);
 const map=prefix=>Object.fromEntries(Object.entries(values).filter(([k])=>k.startsWith(prefix+':')).map(([k,v])=>[k.slice(prefix.length+1),v]));
 const write=(k,v)=>{if(v===null)localStorage.removeItem(k);else{const raw=JSON.stringify(v);if(localStorage.getItem(k)!==raw)localStorage.setItem(k,raw)}};
 // Preserve the local installation identifier. Rating is reconstructed from the chronological ledger.
 if(values.profile){const p={...localProfile,name:cleanName(values.profile.name),ratingBase:values.profile.ratingBase===1000?1000:800};write(PROFILE_KEY,p);localProfile=p}
 write(AVATAR_KEY,values.avatar??null);
 const result=rows('result').filter(r=>r&&typeof r.id==='string').sort((a,b)=>(a.at||0)-(b.at||0)||a.id.localeCompare(b.id));write(RESULTS,result);
 const saves=map('save');
 for(const [id,v] of Object.entries(saves))if(id.startsWith(SAVE_DISCARD)&&v===true)write(SAVE_ID+id,true);
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith(SAVE_ID)&&!k.startsWith(SAVE_ID+SAVE_DISCARD))){const id=k.slice(SAVE_ID.length);if(!cloudOwn(saves,id)||saveDiscarded(id)||result.some(r=>r.id===id))localStorage.removeItem(k)}
 for(const [id,d] of Object.entries(saves))if(!id.startsWith(SAVE_DISCARD)&&validSaved(d)&&d.gameId===id&&!saveDiscarded(id)&&!result.some(r=>r.id===id))write(SAVE_ID+id,d);
 const custom=rows('custom');if(cloudHash(custom)!==cloudHash(Object.values(customGames))){write(CUSTOM_KEY,custom);for(const k of Object.keys(customGames))delete customGames[k];loadCustomGames();if(!modes.includes(mode))mode='brandubh';if(typeof renderGallery==='function')renderGallery();else if(typeof renderVariants==='function')renderVariants()}
 const p=cloudJson(PROCEDURAL_KEY,{}),meta=values['puzzle-meta']||{},ledger=Object.entries(map('puzzle-ledger')).sort((a,b)=>(a[1].at||0)-(b[1].at||0)||a[0].localeCompare(b[0]));
 p.ratingVersion=PUZZLE_RATING_VERSION;p.ledger=Object.fromEntries(ledger);p.progress=map('puzzle-progress');
 for(const k of ['seen','categories','motifs','legacyIds','restartIds'])p[k]=Array.isArray(meta[k])?meta[k]:[];
 p.active=values['puzzle-active']||null;if(p.active&&p.ledger[p.active.p?.id])p.active=null;
 write(PROCEDURAL_KEY,p);proceduralStore=readProcedural();
 write(PUZZLE_KEY,map('legacy-puzzle'));write(TACTICS_KEY,map('legacy-tactic'));
 refreshSave();renderStreak();renderRatingBadge();if(!$('puzzlePage').hidden&&puzzleArea==='hub')updateProceduralUI();accountRenderAvatar();if(!$('statsPage').hidden||!$('profileSettings').hidden){renderProfile();if(profileTab==='statistics')renderStats()}
}
function cloudManagedKey(k){return k.startsWith(SAVE_ID)||[RESULTS,PROCEDURAL_KEY,CUSTOM_KEY,PUZZLE_KEY,TACTICS_KEY,AVATAR_KEY,PROFILE_KEY].includes(k)}
function cloudApplyAtomic(entries){const original=Object.fromEntries(Object.keys(localStorage).filter(cloudManagedKey).map(k=>[k,localStorage.getItem(k)]));try{cloudApply(entries)}catch(e){for(const k of Object.keys(localStorage).filter(cloudManagedKey))localStorage.removeItem(k);for(const [k,v] of Object.entries(original))localStorage.setItem(k,v);localProfile=loadProfile();proceduralStore=readProcedural();for(const k of Object.keys(customGames))delete customGames[k];loadCustomGames();throw e}}
function cloudSafe(){const idlePuzzles=$('puzzlePage').hidden||(puzzleArea==='hub'&&!puzzleSession);return $('game').hidden&&idlePuzzles&&$('constructorPage').hidden&&stage==='gallery'&&!onlineVisible()}
async function cloudRpc(action,payload,session){const x=await onlineFetch('/rest/v1/rpc/tafl_account_action',{action,payload},session.access_token);if(x?.error)throw Error(x.error);return x}
// The tutorial switch lives on the device. After a reinstall, an account that has already played does not need the lesson again.
function cloudHideTutorial(){
 if(localStorage.getItem('tafl.tutorial.v1')!==null||!tutorialProgress.visible)return;
 const puzzles=cloudJson(PROCEDURAL_KEY,{});
 if(readResults().length||Object.keys({...puzzles.ledger,...puzzles.progress}).length)setTutorialVisible(false);
}
async function cloudSync(session=null,user=accountUser,force=false){
 if(cloudTask)return cloudTask;
 if(!accountLinked(user))return false;
 const owner=user.id;let retryWhenSafe=false;cloudOwner=owner;cloudStatus='syncing';cloudRender();
 cloudTask=(async()=>{
  try{
   session=session||await onlineAuth();if(accountUser?.id!==owner)return false;
   const initialLocal=cloudCollect(),baseline=cloudBaseline(owner),safe=cloudSafe(),first=await cloudRpc('cloud_sync',{patch:[]},session);if(!first?.entries||typeof first.entries!=='object')throw Error('CLOUD_INVALID');
   let remote=first.entries,plan=cloudPlan(initialLocal,remote,baseline,safe);
   if(safe)for(const x of plan.conflicts)cloudBackUp(x.k,x.v);
   if(plan.patch.length){let reply=await cloudRpc('cloud_sync',{patch:plan.patch},session);if(reply?.conflicts?.length){remote=reply.entries;plan=cloudPlan(initialLocal,remote,baseline,safe);if(safe)for(const x of plan.conflicts)cloudBackUp(x.k,x.v);reply=plan.patch.length?await cloudRpc('cloud_sync',{patch:plan.patch},session):{entries:remote,conflicts:[]}}if(reply?.conflicts?.length)throw Error('CLOUD_CONFLICT');remote=reply.entries}
   if(accountUser?.id!==owner||cloudHash(initialLocal)!==cloudHash(cloudCollect())){retryWhenSafe=accountUser?.id===owner;cloudStatus='';return false}
   const applied=safe&&cloudSafe();retryWhenSafe=!applied&&cloudSafe();
   if(applied){const visible=Object.fromEntries(Object.entries(remote).filter(([k,v])=>cloudKey(k)&&v?.value!==null&&v?.value!==undefined).map(([k,v])=>[k,v.value]));if(cloudHash(visible)!==cloudHash(initialLocal))cloudApplyAtomic(remote)}
   if(applied)cloudHideTutorial();
   const now=cloudCollect(),next=applied?{}:{...baseline};
   for(const [k,v] of Object.entries(remote))if(applied||cloudHash(now[k]??null)===cloudHash(v.value??null))next[k]={rev:v.rev,hash:cloudHash(now[k]??null)};
   // Missing local-only keys were never uploaded, so don't mark them synced.
   localStorage.setItem(CLOUD_BASE,JSON.stringify({owner,entries:next}));
   cloudLast=Date.now();cloudStatus=plan.conflicts.length&&applied?'conflict':'ready';return true
  }catch(e){cloudStatus='error';return false}finally{cloudTask=null;cloudRender();if(retryWhenSafe&&accountUser?.id===owner&&cloudSafe())cloudSchedule()}
 })();return cloudTask
}
function cloudRender(){const root=$('profileCloud');if(!root)return;root.replaceChildren();if(!accountLinked()){root.hidden=true;return}root.hidden=false;root.append(onlineEl('strong',cw('sync')),onlineEl('small',cw(cloudStatus||'syncing')));const b=onlineBtn(cw('now'),()=>cloudSync(null,accountUser,true));b.disabled=!!cloudTask||accountBusy;root.append(b)}
function cloudSchedule(){if(!cloudInitialized||!accountLinked())return;clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>cloudSync(),1500)}
function cloudClearLocal(){
 // Called only after confirmed upload on sign-out; authentication and device preferences stay separate.
 for(const k of Object.keys(localStorage))if(k.startsWith(SAVE_ID)||[RESULTS,PROCEDURAL_KEY,CUSTOM_KEY,PUZZLE_KEY,TACTICS_KEY,AVATAR_KEY,CLOUD_BASE,PROFILE_KEY].includes(k))localStorage.removeItem(k);
 localProfile=loadProfile();proceduralStore=readProcedural();for(const k of Object.keys(customGames))delete customGames[k];syncCustomCatalog();if(typeof renderGallery==='function')renderGallery();else if(typeof renderVariants==='function')renderVariants();cloudOwner='';cloudStatus='';cloudLast=0;refreshSave();renderStreak();renderRatingBadge();if(!$('statsPage').hidden||!$('profileSettings').hidden)renderProfile()
}
function avatarLocal(){return cloudJson(AVATAR_KEY,null)}
function avatarSource(){if(!accountLinked())return '';const local=avatarLocal();if(local?.mode==='default')return '';if(local?.mode==='custom'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(local.data||'')&&local.data.length<=240000)return local.data;return accountAvatarUrl()}
function avatarPaint(img,src){if(!img)return;if(!src){img.hidden=true;img.removeAttribute('src');return}if(img.getAttribute('src')===src)return;img.hidden=true;img.onload=()=>{if(img.getAttribute('src')===src)img.hidden=false};img.onerror=()=>{img.hidden=true};img.src=src}
function avatarRender(){const src=avatarSource();avatarPaint($('profileGoogleAvatar'),src);avatarPaint($('profileSettingsAvatar'),src);avatarPaint($('profileHeaderAvatar'),src)}
function avatarSet(v){if(!accountLinked())return;try{if(v===null)localStorage.removeItem(AVATAR_KEY);else localStorage.setItem(AVATAR_KEY,JSON.stringify(v));avatarRender();cloudSchedule()}catch{accountMessage='avatarError';accountRender()}}
async function avatarFile(file){if(!accountLinked())return;
 if(!file||file.size>20*1024*1024||!/^image\/(jpeg|png|webp|heic|heif|gif|bmp)$/.test(file.type))throw Error('image');
 const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=320;const side=Math.min(img.naturalWidth,img.naturalHeight);if(!side)throw Error('image');const c=canvas.getContext('2d');c.fillStyle='#eee';c.fillRect(0,0,320,320);c.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,320,320);let data=canvas.toDataURL('image/jpeg',.84);if(data.length>240000)data=canvas.toDataURL('image/jpeg',.65);if(data.length>240000)throw Error('image');avatarSet({mode:'custom',data})}finally{URL.revokeObjectURL(url)}
}
function initCloud(){
 if(cloudInitialized)return;cloudInitialized=true;
 $('profileAvatarEdit').onclick=()=>accountLinked()&&showAction(cw('avatar'),'',[[cw('avatarChoose'),'primary',()=>{closeAction(true);$('profileAvatarFile').click()}],[cw('avatarRemove'),'danger',()=>{closeAction(true);avatarSet({mode:'default'})}]]);
 $('profileAvatarFile').onchange=async()=>{const f=$('profileAvatarFile').files?.[0];$('profileAvatarFile').value='';if(f)try{await avatarFile(f)}catch{accountMessage='avatarError';accountRender()}};
 setInterval(()=>{if(!document.hidden&&accountLinked()&&!accountBusy)cloudSync()},60000);
 document.addEventListener('visibilitychange',()=>{if(accountLinked()&&!accountBusy)cloudSync()});
 window.addEventListener('online',()=>{if(accountLinked())cloudSync()});
 if(onlineStored())accountRefresh()
}
