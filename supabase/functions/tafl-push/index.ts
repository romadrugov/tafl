// Private scheduled FCM dispatcher. The scheduler secret is checked through a service-only RPC.
const url=Deno.env.get('SUPABASE_URL')!;
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const messages:Record<string,Record<string,[string,string]>>={
 en:{turn:['Your turn','Your opponent has moved. Continue your game.'],finished:['Game finished','View the result of your online game.'],joined:['Opponent joined','Your online game is ready.'],invite:['Game invitation','Someone invited you to play.'],invite_accepted:['Invitation accepted','Your online game is ready.'],friend_request:['Friend request','You have a new friend request.'],friend_accepted:['Friend request accepted','You have a new friend.']},
 ru:{turn:['Твой ход','Соперник сделал ход. Продолжи партию.'],finished:['Партия завершена','Посмотри результат онлайн-партии.'],joined:['Соперник подключился','Онлайн-партия готова к началу.'],invite:['Приглашение в игру','Тебя приглашают сыграть.'],invite_accepted:['Приглашение принято','Онлайн-партия готова к началу.'],friend_request:['Запрос в друзья','У тебя новый запрос в друзья.'],friend_accepted:['Запрос принят','У тебя новый друг.']},
 es:{turn:['Tu turno','Tu rival hizo una jugada. Continuá la partida.'],finished:['Partida finalizada','Mirá el resultado de tu partida en línea.'],joined:['Rival conectado','Tu partida en línea está lista.'],invite:['Invitación a jugar','Te invitaron a jugar.'],invite_accepted:['Invitación aceptada','Tu partida en línea está lista.'],friend_request:['Solicitud de amistad','Tenés una nueva solicitud.'],friend_accepted:['Solicitud aceptada','Tenés un nuevo amigo.']},
 de:{"turn":["Du bist am Zug","Dein Gegner hat gezogen. Setze deine Partie fort."],"finished":["Partie beendet","Sieh dir das Ergebnis deiner Online-Partie an."],"joined":["Gegner beigetreten","Deine Online-Partie ist bereit."],"invite":["Spieleinladung","Du wurdest zu einer Partie eingeladen."],"invite_accepted":["Einladung angenommen","Deine Online-Partie ist bereit."],"friend_request":["Freundschaftsanfrage","Du hast eine neue Freundschaftsanfrage."],"friend_accepted":["Freundschaftsanfrage angenommen","Du hast einen neuen Freund."]},
 fr:{"turn":["À toi de jouer","Ton adversaire a joué. Continue ta partie."],"finished":["Partie terminée","Consulte le résultat de ta partie en ligne."],"joined":["Adversaire connecté","Ta partie en ligne est prête."],"invite":["Invitation à jouer","Tu as reçu une invitation à jouer."],"invite_accepted":["Invitation acceptée","Ta partie en ligne est prête."],"friend_request":["Demande d’amitié","Tu as reçu une nouvelle demande d’amitié."],"friend_accepted":["Demande d’amitié acceptée","Tu as un nouveau contact."]},
 sv:{"turn":["Din tur","Din motståndare har gjort sitt drag. Fortsätt partiet."],"finished":["Partiet är slut","Se resultatet av ditt nätparti."],"joined":["Motståndaren har anslutit","Ditt nätparti är redo."],"invite":["Spelinbjudan","Du har blivit inbjuden att spela."],"invite_accepted":["Inbjudan accepterad","Ditt nätparti är redo."],"friend_request":["Vänförfrågan","Du har en ny vänförfrågan."],"friend_accepted":["Vänförfrågan accepterad","Du har en ny vän."]},
 nb:{"turn":["Din tur","Motstanderen har gjort sitt trekk. Fortsett partiet."],"finished":["Partiet er ferdig","Se resultatet av nettpartiet ditt."],"joined":["Motstanderen har blitt med","Nettpartiet ditt er klart."],"invite":["Spillinvitasjon","Du har blitt invitert til å spille."],"invite_accepted":["Invitasjon godtatt","Nettpartiet ditt er klart."],"friend_request":["Venneforespørsel","Du har en ny venneforespørsel."],"friend_accepted":["Venneforespørsel godtatt","Du har en ny venn."]},
 da:{"turn":["Din tur","Din modstander har trukket. Fortsæt partiet."],"finished":["Partiet er slut","Se resultatet af dit onlineparti."],"joined":["Modstanderen er med","Dit onlineparti er klar."],"invite":["Spilinvitation","Du er blevet inviteret til at spille."],"invite_accepted":["Invitation accepteret","Dit onlineparti er klar."],"friend_request":["Venneanmodning","Du har en ny venneanmodning."],"friend_accepted":["Venneanmodning accepteret","Du har en ny ven."]},
 pl:{"turn":["Twój ruch","Przeciwnik wykonał ruch. Kontynuuj partię."],"finished":["Partia zakończona","Zobacz wynik swojej partii online."],"joined":["Przeciwnik dołączył","Twoja partia online jest gotowa."],"invite":["Zaproszenie do gry","Ktoś zaprosił Cię do gry."],"invite_accepted":["Zaproszenie przyjęte","Twoja partia online jest gotowa."],"friend_request":["Zaproszenie do znajomych","Masz nowe zaproszenie do znajomych."],"friend_accepted":["Zaproszenie przyjęte","Masz nowego znajomego."]},
 uk:{"turn":["Твій хід","Суперник зробив хід. Продовжуй партію."],"finished":["Партію завершено","Переглянь результат онлайн-партії."],"joined":["Суперник приєднався","Твоя онлайн-партія готова."],"invite":["Запрошення до гри","Тебе запросили зіграти."],"invite_accepted":["Запрошення прийнято","Твоя онлайн-партія готова."],"friend_request":["Запит у друзі","У тебе новий запит у друзі."],"friend_accepted":["Запит прийнято","У тебе новий друг."]}
};
const enc=new TextEncoder();
const b64=(x:Uint8Array)=>btoa(String.fromCharCode(...x)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const segment=(x:unknown)=>b64(enc.encode(JSON.stringify(x)));
let cached:{value:string,until:number}|null=null;
async function accessToken(){
 if(cached&&cached.until>Date.now()+60000)return cached.value;
 const sa=JSON.parse(Deno.env.get('FIREBASE_SERVICE_ACCOUNT')||'{}');
 if(sa.project_id!=='tafl-club-2e9fb'||typeof sa.client_email!=='string'||typeof sa.private_key!=='string')throw Error('FCM_CONFIG');
 const pem=sa.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,'');
 const pk=Uint8Array.from(atob(pem),c=>c.charCodeAt(0));
 const key=await crypto.subtle.importKey('pkcs8',pk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const now=Math.floor(Date.now()/1000),endpoint='https://oauth2.googleapis.com/token';
 const unsigned=segment({alg:'RS256',typ:'JWT'})+'.'+segment({iss:sa.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:endpoint,iat:now,exp:now+3600});
 const signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,enc.encode(unsigned));
 const assertion=unsigned+'.'+b64(new Uint8Array(signature));
 const r=await fetch(endpoint,{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error('FCM_OAUTH_'+r.status);
 const data=await r.json();if(typeof data.access_token!=='string')throw Error('FCM_OAUTH');
 cached={value:data.access_token,until:Date.now()+Math.min(3600,Number(data.expires_in)||3600)*1000};return cached.value;
}
async function rpc(action:string,payload:Record<string,unknown>){
 const r=await fetch(url+'/rest/v1/rpc/tafl_push_worker',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify({action,payload}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('QUEUE_RPC_'+r.status);return await r.json();
}
async function send(d:any,token:string){
 const [title,body]=(messages[d.locale]||messages.en)[d.kind]||messages.en.turn;
 const ttl=Math.max(0,Math.min(86400,Math.floor((new Date(d.expires_at).getTime()-Date.now())/1000)));
 if(!ttl)return {status:'failed',error:'EXPIRED'};
 const data:Record<string,string>={kind:d.kind,object_id:d.object_id};if(d.room_id)data.room_id=d.room_id;
 const tag=d.room_id?'room:'+d.room_id:d.kind+':'+d.object_id;
 const message={token:d.token,notification:{title,body},data,android:{priority:'high',ttl:ttl+'s',restricted_package_name:d.package_name,notification:{channel_id:'tafl_general',tag,visibility:'PRIVATE'}}};
 const r=await fetch('https://fcm.googleapis.com/v1/projects/tafl-club-2e9fb/messages:send',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({message}),signal:AbortSignal.timeout(8000)});
 if(r.ok)return {status:'sent',error:''};
 const failure=await r.json().catch(()=>({})),code=failure.error?.details?.find((x:any)=>typeof x.errorCode==='string')?.errorCode||failure.error?.status||'HTTP_'+r.status;
 return {status:code==='UNREGISTERED'?'invalid':r.status===429||r.status>=500||r.status===401||r.status===403?'retry':'failed',error:String(code).slice(0,100)};
}
Deno.serve(async req=>{
 if(req.method!=='POST')return json({error:'METHOD'},405);
 const ticket=req.headers.get('x-tafl-worker')||'';
 if(!/^[a-f0-9]{64}$/.test(ticket))return json({error:'UNAUTHORIZED'},401);
 try{
  const auth=await fetch(url+'/rest/v1/rpc/tafl_push_authorize',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify({ticket}),signal:AbortSignal.timeout(10000)});
  const check=await auth.json().catch(()=>({}));if(!auth.ok||!check?.ok||typeof check.secret!=='string')return json({error:'UNAUTHORIZED'},401);
  const secret=check.secret;
  // No token or private credential is emitted in the response or logs.
  const token=await accessToken();
  const job=await req.json().catch(()=>({}));if(job.health===true)return json({ok:true,firebase_auth:true});
  const batch=await rpc('claim',{secret});if(!Array.isArray(batch))throw Error('QUEUE_CLAIM');
  const counts={sent:0,retry:0,invalid:0,failed:0};
  // Bound parallelism; a lease protects each attempt from concurrent workers.
  for(let i=0;i<batch.length;i+=5)await Promise.all(batch.slice(i,i+5).map(async d=>{
   let result:{status:string,error:string};try{result=await send(d,token)}catch{result={status:'retry',error:'NETWORK'}}
   await rpc('complete',{secret,id:d.id,lease_id:d.lease_id,...result});counts[result.status as keyof typeof counts]++;
  }));
  return json({ok:true,...counts});
 }catch(e){const msg=e instanceof Error?e.message:'UNKNOWN';const safe=/^(FCM_(CONFIG|OAUTH(_[0-9]{3})?)|QUEUE_(RPC_[0-9]{3}|CLAIM))$/.test(msg)?msg:'DISPATCH_FAILED';console.error('tafl-push:',safe);return json({error:safe},503)}
});
