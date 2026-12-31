/* Localized illustrated guide. Uses existing Engine and ruleText as the source of truth. */
(()=>{
const copy={
en:{about:'About',how:'How to play',intro:'An ancient contest of escape and siege. One king, two unequal armies.',variants:'Variants',levels:'AI levels',offline:'Offline',screens:'Inside TAFL Club',shots:['Choose a game','Choose your side','The battlefield'],choose:'Explore the rules library',overview:'THE TAF L FAMILY'.replace('TAF L','TAFL'),move:'Move in straight lines',moveText:'Black moves first. Select a piece and tap a highlighted destination. Move horizontally or vertically, without jumping.',capture:'Surround to capture',captureText:'Finish a move with an enemy soldier between two friendly pieces. Empty restricted squares may also help capture.',escape:'The king must escape',escapeCorner:'Reach any of the four corners to win as the defenders.',escapeEdge:'Reach any square on the outer edge to win as the defenders.',king:'Capture the king',weakText:'Two opposite attackers capture the king away from the throne. Three next to it, four on it.',strongText:'Four attackers surround the king, or three next to the throne. A strong king cannot be captured normally on the edge.',special:'Special squares',specialCorner:'Only the king may stop on the throne and the four corners.',specialEdge:'Only the king may stop on the central throne.',full:'Complete rules for this version',extra:'Other ways to finish',return:'Back',step:'STEP',features:'Offline AI · undo · independent saves · EN / ES / RU',shieldTitle:'Shieldwall capture',reconstruction:'These are modern playable rule sets. Provably secure Copenhagen exit forts are detected.'},
es:{about:'Acerca de',how:'Cómo jugar',intro:'Un antiguo duelo de escape y asedio. Un rey, dos ejércitos desiguales.',variants:'Variantes',levels:'Niveles de IA',offline:'Sin conexión',screens:'Dentro de TAFL Club',shots:['Elegí una variante','Elegí tu bando','El campo de batalla'],choose:'Explorá la biblioteca de reglas',overview:'LA FAMILIA TAFL',move:'Movete en línea recta',moveText:'Las negras empiezan. Elegí una pieza y tocá un destino marcado. Movete en horizontal o vertical, sin saltar.',capture:'Rodeá para capturar',captureText:'Terminá una jugada con un soldado rival entre dos piezas propias. Las casillas especiales vacías también pueden ayudar a capturar.',escape:'El rey debe escapar',escapeCorner:'Llegá a cualquiera de las cuatro esquinas para ganar con los defensores.',escapeEdge:'Llegá a cualquier casilla del borde para ganar con los defensores.',king:'Capturá al rey',weakText:'Lejos del trono, dos atacantes opuestos capturan al rey. Tres junto al trono, cuatro encima.',strongText:'Rodeá al rey por cuatro lados, o tres junto al trono. En el borde no se lo puede capturar normalmente.',special:'Casillas especiales',specialCorner:'Solo el rey puede detenerse en el trono y las cuatro esquinas.',specialEdge:'Solo el rey puede detenerse en el trono central.',full:'Reglas completas de esta versión',extra:'Otras formas de terminar',return:'Volver',step:'PASO',features:'IA sin conexión · deshacer · partidas independientes · EN / ES / RU',shieldTitle:'Captura por muro de escudos',reconstruction:'Son variantes modernas jugables. Se detectan fortalezas de escape seguras de Copenhagen.'},
ru:{about:'О приложении',how:'Как играть',intro:'Древнее противостояние осады и побега. Один король, две неравные армии.',variants:'Варианта',levels:'Уровня ИИ',offline:'Офлайн',screens:'TAFL Club изнутри',shots:['Выбор игры','Выбор стороны','Игровое поле'],choose:'Библиотека правил',overview:'СЕМЕЙСТВО ТАФЛ',move:'Двигайся по прямой',moveText:'Чёрные начинают. Выбери фигуру и нажми на подсвеченную клетку. Ходи по горизонтали или вертикали, не перепрыгивая фигуры.',capture:'Зажимай противника',captureText:'Заверши ход так, чтобы вражеский солдат оказался между двумя твоими фигурами. Пустые особые клетки тоже могут участвовать в захвате.',escape:'Спаси короля',escapeCorner:'Защитники побеждают, если король достигает любого из четырёх углов.',escapeEdge:'Защитники побеждают, если король достигает любой клетки на краю доски.',king:'Захвати короля',weakText:'Вдали от трона короля захватывают с двух противоположных сторон. Рядом с троном — с трёх, на троне — с четырёх.',strongText:'Окружи короля с четырёх сторон, рядом с троном — с трёх. На краю сильного короля нельзя захватить обычным способом.',special:'Особые клетки',specialCorner:'Только король может останавливаться на троне и в четырёх углах.',specialEdge:'Только король может останавливаться на центральном троне.',full:'Полные правила этой версии',extra:'Другие условия окончания партии',return:'Назад',step:'ШАГ',features:'Офлайн-ИИ · отмена ходов · отдельные сохранения · EN / ES / RU',shieldTitle:'Захват стеной щитов',reconstruction:'Это современные игровые варианты правил. Распознаются доказуемо защищённые выходные крепости Copenhagen.'}
};
addPreviewLocales(copy);
const L=()=>copy[lang]||copy.en;
const el=(tag,cls,txt)=>{let x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
const page=el('section');page.id='guidePage';page.hidden=true;page.setAttribute('role','dialog');page.setAttribute('aria-modal','true');page.innerHTML='<div class="guideHead"><button id="guideBack" aria-label="Back"><svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button><h2 id="guideTitle"></h2></div><div class="guideScroll" id="guideScroll"></div>';document.body.append(page);
let source=null,kind='about',selected='tablut',fromAbout=false;
const scroll=$('guideScroll');
function labels(){ $('aboutLabel').textContent=L().about;$('howToPlay').textContent=t('rules');$('guideBack').setAttribute('aria-label',L().return);}
function sec(title){let s=el('section','guideSection');s.append(el('h3','',title));scroll.append(s);return s}
const desktopProject=()=>document.documentElement.dataset.webDesktop==='true';
const projectTitle=()=>({en:'About the project',ru:'О проекте',es:'Sobre el proyecto',de:'Über das Projekt',fr:'À propos du projet',sv:'Om projektet',nb:'Om prosjektet',da:'Om projektet',pl:'O projekcie',uk:'Про проєкт'})[lang]||'About the project';
function show(){page.classList.toggle('guideFromSettings',source==='settings');page.hidden=false;scroll.scrollTop=0;scroll.style.animation='none';void scroll.offsetWidth;scroll.style.animation='';$('guideTitle').textContent=kind==='premium'?premiumText()[0]:kind==='about'?(desktopProject()?projectTitle():L().about):kind==='privacy'||kind==='terms'?previewText(legalCopy().titles[kind]):t('rules');}
const guideLocales={en:{before:'Before',after:'After',moves:'Move',captured:'Captured'},ru:{before:'До хода',after:'После хода',moves:'Ход',captured:'Захват'},es:{before:'Antes',after:'Después',moves:'Jugada',captured:'Captura'}};
addPreviewLocales(guideLocales);
const gl=()=>guideLocales[lang]||guideLocales.en;
function guideBounds(ex){
 const e=ex.engine;if(ex.full)return {x:0,y:0,n:e.n};
 const points=[...ex.path,...ex.cap];ex.b.forEach((p,i)=>{if(p)points.push(i)});
 const xs=points.map(i=>i%e.n),ys=points.map(i=>Math.floor(i/e.n));
 const size=Math.min(e.n,Math.max(4,Math.max(...xs)-Math.min(...xs)+2,Math.max(...ys)-Math.min(...ys)+2));
 return {x:Math.max(0,Math.min(e.n-size,Math.floor((Math.min(...xs)+Math.max(...xs)-size+1)/2))),y:Math.max(0,Math.min(e.n-size,Math.floor((Math.min(...ys)+Math.max(...ys)-size+1)/2))),n:size};
}
function guideBoard(ex,after,bounds){
 const e=ex.engine,b=after?ex.after:ex.b,frame=el('figure','guideFrame'),grid=el('div','guideDiagram guidePosition');
 grid.style.gridTemplateColumns='repeat('+bounds.n+',minmax(0,1fr))';
 for(let y=bounds.y;y<bounds.y+bounds.n;y++)for(let x=bounds.x;x<bounds.x+bounds.n;x++){
  const i=y*e.n+x,p=b[i],c=el('div','miniCell '+((x+y)%2?'alt ':'')+(e.restricted(i)?'restricted ':'')+(e.goal(i)?'goal ':''));
  c.dataset.square=e.name(i);if(ex.marks?.includes(i))c.classList.add('guideMarked');if(after&&ex.cap.includes(i))c.classList.add('guideCaptured');if(ex.path.includes(i)&&(!after||i===ex.path.at(-1)))c.classList.add('guideMoved');
  c.innerHTML=squareIcon(e,i);if(p){const piece=el('span','piece '+pieceClass(p));piece.innerHTML=pieceIcon(p);piece.dataset.piece=String(p);c.append(piece)}grid.append(c);
 }
 if(!after&&ex.path.length){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 '+bounds.n*48+' '+bounds.n*48);svg.setAttribute('class','guideMoveArrow');svg.setAttribute('aria-hidden','true');
  const xy=i=>[(i%e.n-bounds.x+.5)*48,(Math.floor(i/e.n)-bounds.y+.5)*48];
  for(let i=1;i<ex.path.length;i++){const [x,y]=xy(ex.path[i-1]),[a,b]=xy(ex.path[i]),len=Math.hypot(a-x,b-y),dx=(a-x)/len,dy=(b-y)/len;const p=document.createElementNS(ns,'path');p.setAttribute('d','M'+(x+dx*15)+' '+(y+dy*15)+' L'+(a-dx*7)+' '+(b-dy*7)+' M'+(a-dx*17-dy*6)+' '+(b-dy*17+dx*6)+' L'+(a-dx*7)+' '+(b-dy*7)+' L'+(a-dx*17+dy*6)+' '+(b-dy*17-dx*6));p.setAttribute('fill','none');p.setAttribute('stroke','#266744');p.setAttribute('stroke-width','3.5');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');svg.append(p)}grid.append(svg);
 }
 frame.append(grid);if(ex.path.length)frame.append(el('figcaption','',after?gl().after:gl().before));return frame;
}
function card(parent,item){const idx=lang==='ru'?1:lang==='es'?2:0,c=el('article','guideCard guideFull');c.dataset.rule=item.id;const title=previewText(item.title[idx]),body=TAFL_PREVIEW_LOCALES.includes(lang)&&['move','edgeSafe'].includes(item.id)?item.body[idx].trim().split(/(?<=\.)\s+/).reduce((acc,part)=>{const joined=acc.pending?acc.pending+' '+part:part;if(TAFL_PREVIEW_WORDS[joined]){acc.out.push(previewText(joined));acc.pending=''}else acc.pending=joined;return acc},{out:[],pending:''}):null;c.append(el('h4','',title),el('p','',body?[...body.out,body.pending].filter(Boolean).join(' '):previewText(item.body[idx])));if(item.example){const ex=item.example,bounds=guideBounds(ex),visual=el('div','guideExamples'+(ex.path.length?' paired':''));visual.append(guideBoard(ex,false,bounds));if(ex.path.length)visual.append(guideBoard(ex,true,bounds));c.append(visual)}parent.append(c)}
const legalTexts={
 en:{titles:{privacy:'Privacy policy',terms:'Terms of use'},privacy:[
 ['Information used','TAFL Club stores your settings, profile, saved games, results, ratings and puzzle progress on your device. Online play uses an account identifier, public player ID, nickname, game moves, results, invitations and friendships. When you connect Google, your account information (including name, email and profile picture) is used for sign-in and profile features. If you choose a custom avatar it can be synced with your profile.'],
 ['Online services','Supabase provides authentication, multiplayer and cloud synchronization. Google Sign-In authenticates your Google account; Firebase Cloud Messaging uses a device token and notification preferences to deliver enabled notifications. If you buy Premium, we store a one-way hash of the purchase with your account so that Premium works on your other devices. Other players can see your public profile and online game information, not your private email.'],
 ['Your choices','Offline play does not require Google sign-in. You can change your nickname and avatar, sign out, or disable notifications in Settings. Uninstalling or clearing app data removes local information, but does not necessarily delete server records. For account deletion or privacy questions, contact the project maintainer at support.taflclub@gmail.com.'],
 ['Changes','This notice may be updated when features or data practices change.']],
 terms:[['Using TAFL Club','TAFL Club is provided for personal play and practice. Follow the game rules and applicable law. Do not abuse online services, impersonate others, harass players, cheat in online games or attempt unauthorized access.'],
 ['Accounts and progress','Keep your account secure. Ratings, results, saved games and online availability may change because of updates or technical issues. Do not rely on the app as the only copy of important information.'],
 ['Availability','The game and online services are provided as available, without a guarantee of uninterrupted access or permanent availability. These terms do not limit rights that cannot legally be waived.'],
 ['Changes and contact','Features and these terms may change. Contact the maintainer at support.taflclub@gmail.com with questions.']]},
 ru:{titles:{privacy:'Политика конфиденциальности',terms:'Условия использования'},privacy:[
 ['Какие данные используются','TAFL Club хранит на устройстве настройки, профиль, сохранённые партии, результаты, рейтинги и прогресс головоломок. Онлайн-игра использует идентификатор аккаунта, публичный ID игрока, имя, ходы, результаты, приглашения и список друзей. При подключении Google данные аккаунта (в том числе имя, электронная почта и фотография) используются для входа и функций профиля. Выбранный пользователем аватар может синхронизироваться с профилем.'],
 ['Онлайн-сервисы','Supabase обеспечивает авторизацию, онлайн-игру и облачную синхронизацию. Google Sign-In используется для входа через Google, Firebase Cloud Messaging — для доставки включённых уведомлений с использованием токена устройства и настроек уведомлений. Если ты купишь премиум, мы сохраним при аккаунте необратимый хеш покупки, чтобы премиум работал на других твоих устройствах. Другим игрокам видны публичный профиль и информация об онлайн-партиях, но не личная электронная почта.'],
 ['Управление данными','Для офлайн-игры вход через Google не требуется. В настройках можно изменить имя и аватар, выйти из аккаунта и отключить уведомления. Удаление приложения или очистка его данных удаляет локальную информацию, но не обязательно серверные записи. Для вопросов о конфиденциальности или удаления аккаунта обратитесь к разработчику по адресу support.taflclub@gmail.com.'],
 ['Изменения','Политика может обновляться при изменении функций или порядка обработки данных.']],
 terms:[['Использование TAFL Club','Приложение предназначено для личной игры и тренировок. Соблюдайте правила игры и применимое законодательство. Запрещены злоупотребление онлайн-сервисами, выдача себя за других, оскорбления игроков, нечестная игра в онлайн-режиме и попытки несанкционированного доступа.'],
 ['Аккаунт и прогресс','Следите за безопасностью аккаунта. Рейтинги, результаты, сохранения и доступность онлайн-игры могут измениться из-за обновлений или технических неполадок. Не используйте приложение как единственное хранилище важной информации.'],
 ['Доступность','Игра и онлайн-сервисы предоставляются по мере доступности, без гарантии бесперебойной работы или постоянной доступности. Эти условия не ограничивают права, которые нельзя ограничить по закону.'],
 ['Изменения и связь','Функции и условия могут изменяться. С вопросами обращайтесь к разработчику по адресу support.taflclub@gmail.com.']]},
 es:{titles:{privacy:'Política de privacidad',terms:'Términos de uso'},privacy:[
 ['Datos utilizados','TAFL Club guarda en tu dispositivo los ajustes, perfil, partidas guardadas, resultados, puntuaciones y progreso de desafíos. El juego en línea utiliza un identificador de cuenta, ID público, nombre, jugadas, resultados, invitaciones y amistades. Al conectar Google, se utiliza la información de la cuenta (incluidos nombre, correo electrónico y foto) para iniciar sesión y gestionar el perfil. El avatar personalizado puede sincronizarse con tu perfil.'],
 ['Servicios en línea','Supabase proporciona autenticación, juego en línea y sincronización en la nube. Google Sign-In permite iniciar sesión con Google; Firebase Cloud Messaging usa un token del dispositivo y tus preferencias para enviar las notificaciones activadas. Si comprás Premium, guardamos con tu cuenta un hash irreversible de la compra para que Premium funcione en tus otros dispositivos. Otros jugadores pueden ver tu perfil público e información de partidas en línea, no tu correo privado.'],
 ['Tus opciones','No hace falta iniciar sesión con Google para jugar sin conexión. En los ajustes podés cambiar el nombre y avatar, cerrar sesión o desactivar notificaciones. Desinstalar la aplicación o borrar sus datos elimina la información local, pero no necesariamente los registros del servidor. Para consultas de privacidad o eliminación de cuenta, contactá al responsable en support.taflclub@gmail.com.'],
 ['Cambios','Este aviso puede actualizarse si cambian las funciones o el tratamiento de datos.']],
 terms:[['Uso de TAFL Club','La aplicación está destinada al juego y entrenamiento personal. Respetá las reglas y las leyes aplicables. No abuses de los servicios en línea, suplantes a otros, acoses a jugadores, hagas trampa en línea ni intentes accesos no autorizados.'],
 ['Cuenta y progreso','Protegé tu cuenta. Las puntuaciones, resultados, partidas guardadas y disponibilidad en línea pueden cambiar por actualizaciones o problemas técnicos. No uses la aplicación como única copia de información importante.'],
 ['Disponibilidad','El juego y los servicios en línea se ofrecen según disponibilidad, sin garantía de acceso continuo o permanente. Estos términos no limitan derechos irrenunciables por ley.'],
 ['Cambios y contacto','Las funciones y estos términos pueden cambiar. Contactá al responsable en support.taflclub@gmail.com si tenés preguntas.']]}
};
Object.assign(legalTexts,{
 "de": {
  "titles": {
   "privacy": "Datenschutzerklärung",
   "terms": "Nutzungsbedingungen"
  },
  "privacy": [
   [
    "Verwendete Informationen",
    "TAFL Club speichert deine Einstellungen, dein Profil, gespeicherte Partien, Ergebnisse, Wertungen und Aufgabenfortschritte auf deinem Gerät. Beim Online-Spiel werden eine Konto-ID, die öffentliche Spieler-ID, dein Spitzname, Spielzüge, Ergebnisse, Einladungen und Freundschaften verwendet. Wenn du Google verbindest, werden deine Kontoinformationen (einschließlich Name, E-Mail-Adresse und Profilbild) für die Anmeldung und Profilfunktionen verwendet. Ein selbst gewählter Avatar kann mit deinem Profil synchronisiert werden."
   ],
   [
    "Online-Dienste",
    "Supabase stellt die Authentifizierung, das Mehrspielerspiel und die Cloud-Synchronisierung bereit. Google Sign-In authentifiziert dein Google-Konto; Firebase Cloud Messaging nutzt ein Gerätetoken und Benachrichtigungseinstellungen, um aktivierte Benachrichtigungen zuzustellen. Wenn du Premium kaufst, speichern wir bei deinem Konto einen nicht umkehrbaren Hash des Kaufs, damit Premium auf deinen anderen Geräten gilt. Andere Spieler können dein öffentliches Profil und Informationen zu Online-Partien sehen, nicht deine private E-Mail-Adresse."
   ],
   [
    "Deine Wahlmöglichkeiten",
    "Offline-Spielen erfordert keine Google-Anmeldung. Du kannst in den Einstellungen deinen Spitznamen und Avatar ändern, dich abmelden oder Benachrichtigungen deaktivieren. Eine Deinstallation oder das Löschen der App-Daten entfernt lokale Informationen, aber nicht unbedingt Serverdaten. Bei Kontolöschung oder Datenschutzfragen wende dich an den Projektbetreuer unter support.taflclub@gmail.com."
   ],
   [
    "Änderungen",
    "Diese Erklärung kann bei Änderungen der Funktionen oder Datenverarbeitung aktualisiert werden."
   ]
  ],
  "terms": [
   [
    "Nutzung von TAFL Club",
    "TAFL Club wird für privates Spielen und Üben bereitgestellt. Beachte die Spielregeln und das geltende Recht. Missbrauche keine Online-Dienste, gib dich nicht als andere aus, belästige keine Spieler, betrüge nicht in Online-Partien und versuche keinen unbefugten Zugriff."
   ],
   [
    "Konten und Fortschritt",
    "Schütze dein Konto. Wertungen, Ergebnisse, gespeicherte Partien und Online-Verfügbarkeit können sich durch Updates oder technische Probleme ändern. Verlasse dich nicht darauf, dass die App die einzige Kopie wichtiger Informationen enthält."
   ],
   [
    "Verfügbarkeit",
    "Das Spiel und die Online-Dienste werden nach Verfügbarkeit bereitgestellt, ohne Garantie für ununterbrochenen Zugriff oder dauerhafte Verfügbarkeit. Diese Bedingungen schränken keine Rechte ein, auf die rechtlich nicht verzichtet werden kann."
   ],
   [
    "Änderungen und Kontakt",
    "Funktionen und diese Bedingungen können sich ändern. Bei Fragen wende dich an den Betreuer unter support.taflclub@gmail.com."
   ]
  ]
 },
 "fr": {
  "titles": {
   "privacy": "Politique de confidentialité",
   "terms": "Conditions d’utilisation"
  },
  "privacy": [
   [
    "Informations utilisées",
    "TAFL Club conserve sur votre appareil vos paramètres, profil, parties sauvegardées, résultats, classements et progression dans les problèmes. Le jeu en ligne utilise un identifiant de compte, un ID public de joueur, un pseudonyme, les coups, les résultats, les invitations et les relations d’amitié. Si vous associez Google, les informations de votre compte (dont le nom, l’adresse e-mail et la photo de profil) servent à la connexion et aux fonctions de profil. Un avatar personnalisé peut être synchronisé avec votre profil."
   ],
   [
    "Services en ligne",
    "Supabase fournit l’authentification, le multijoueur et la synchronisation dans le cloud. Google Sign-In authentifie votre compte Google ; Firebase Cloud Messaging utilise un jeton d’appareil et vos préférences de notification pour envoyer les notifications activées. Si tu achètes Premium, nous conservons avec ton compte une empreinte irréversible de l’achat afin que Premium fonctionne sur tes autres appareils. Les autres joueurs peuvent voir votre profil public et les informations sur vos parties en ligne, mais pas votre adresse e-mail privée."
   ],
   [
    "Vos choix",
    "Le jeu hors ligne ne nécessite pas de connexion à Google. Dans les paramètres, vous pouvez modifier votre pseudonyme et votre avatar, vous déconnecter ou désactiver les notifications. Désinstaller l’application ou effacer ses données supprime les informations locales, mais pas nécessairement les enregistrements du serveur. Pour supprimer votre compte ou poser une question de confidentialité, contactez le responsable du projet à support.taflclub@gmail.com."
   ],
   [
    "Modifications",
    "Cette notice peut être mise à jour si les fonctionnalités ou les pratiques de traitement des données changent."
   ]
  ],
  "terms": [
   [
    "Utilisation de TAFL Club",
    "TAFL Club est fourni pour jouer et s’entraîner à titre personnel. Respectez les règles du jeu et la législation applicable. N’abusez pas des services en ligne, n’usurpez pas l’identité d’autrui, ne harcelez pas les joueurs, ne trichez pas en ligne et ne tentez pas d’accès non autorisé."
   ],
   [
    "Comptes et progression",
    "Protégez votre compte. Les classements, résultats, parties sauvegardées et la disponibilité en ligne peuvent changer en raison de mises à jour ou de problèmes techniques. Ne considérez pas l’application comme l’unique copie d’informations importantes."
   ],
   [
    "Disponibilité",
    "Le jeu et les services en ligne sont fournis selon leur disponibilité, sans garantie d’accès ininterrompu ni de disponibilité permanente. Ces conditions ne limitent pas les droits auxquels il est légalement impossible de renoncer."
   ],
   [
    "Modifications et contact",
    "Les fonctionnalités et ces conditions peuvent changer. Pour toute question, contactez le responsable à support.taflclub@gmail.com."
   ]
  ]
 },
 "sv": {
  "titles": {
   "privacy": "Integritetspolicy",
   "terms": "Användarvillkor"
  },
  "privacy": [
   [
    "Information som används",
    "TAFL Club lagrar dina inställningar, din profil, sparade partier, resultat, rating och pusselframsteg på din enhet. Onlinespel använder ett konto-ID, ett offentligt spelar-ID, smeknamn, speldrag, resultat, inbjudningar och vänrelationer. När du kopplar Google används kontouppgifter (inklusive namn, e-postadress och profilbild) för inloggning och profilfunktioner. En egen avatar kan synkroniseras med profilen."
   ],
   [
    "Onlinetjänster",
    "Supabase tillhandahåller autentisering, flerspelarläge och molnsynkronisering. Google Sign-In autentiserar ditt Google-konto; Firebase Cloud Messaging använder en enhetstoken och aviseringsinställningar för att leverera aktiverade notiser. Om du köper Premium sparar vi en oåterkallelig hash av köpet med ditt konto så att Premium fungerar på dina andra enheter. Andra spelare kan se din offentliga profil och information om onlinepartier, inte din privata e-postadress."
   ],
   [
    "Dina val",
    "Offlinespel kräver ingen Google-inloggning. Du kan ändra smeknamn och avatar, logga ut eller stänga av notiser i inställningarna. Avinstallation eller rensning av appdata tar bort lokal information, men inte nödvändigtvis serverposter. Kontakta projektansvarig på support.taflclub@gmail.com för kontoradering eller integritetsfrågor."
   ],
   [
    "Ändringar",
    "Denna information kan uppdateras när funktioner eller datahantering ändras."
   ]
  ],
  "terms": [
   [
    "Användning av TAFL Club",
    "TAFL Club tillhandahålls för personligt spelande och träning. Följ spelreglerna och gällande lag. Missbruka inte onlinetjänster, utge dig inte för att vara andra, trakassera inte spelare, fuska inte i onlinepartier och försök inte få obehörig åtkomst."
   ],
   [
    "Konton och framsteg",
    "Skydda ditt konto. Rating, resultat, sparade partier och onlinetillgänglighet kan förändras på grund av uppdateringar eller tekniska problem. Förlita dig inte på appen som enda kopia av viktig information."
   ],
   [
    "Tillgänglighet",
    "Spelet och onlinetjänsterna tillhandahålls i mån av tillgänglighet, utan garanti för oavbruten åtkomst eller permanent tillgänglighet. Villkoren begränsar inte rättigheter som enligt lag inte kan avtalas bort."
   ],
   [
    "Ändringar och kontakt",
    "Funktioner och dessa villkor kan ändras. Kontakta projektansvarig på support.taflclub@gmail.com vid frågor."
   ]
  ]
 },
 "nb": {
  "titles": {
   "privacy": "Personvernerklæring",
   "terms": "Bruksvilkår"
  },
  "privacy": [
   [
    "Informasjon som brukes",
    "TAFL Club lagrer innstillingene dine, profilen, lagrede partier, resultater, rating og oppgavefremgang på enheten din. Nettspill bruker en konto-ID, offentlig spiller-ID, kallenavn, trekk, resultater, invitasjoner og vennerelasjoner. Når du kobler til Google, brukes kontoopplysninger (inkludert navn, e-post og profilbilde) til innlogging og profilfunksjoner. En egendefinert avatar kan synkroniseres med profilen."
   ],
   [
    "Nettjenester",
    "Supabase leverer autentisering, flerspillerspill og skysynkronisering. Google Sign-In autentiserer Google-kontoen din; Firebase Cloud Messaging bruker en enhetstoken og varslingsinnstillinger for å levere aktiverte varsler. Hvis du kjøper Premium, lagrer vi en ikke-reversibel hash av kjøpet sammen med kontoen din, slik at Premium virker på de andre enhetene dine. Andre spillere kan se den offentlige profilen din og informasjon om nettpartier, men ikke din private e-postadresse."
   ],
   [
    "Dine valg",
    "Frakoblet spill krever ikke Google-innlogging. Du kan endre kallenavn og avatar, logge ut eller deaktivere varsler i innstillingene. Avinstallering eller sletting av appdata fjerner lokal informasjon, men ikke nødvendigvis serveroppføringer. Ved sletting av konto eller spørsmål om personvern, kontakt prosjektansvarlig på support.taflclub@gmail.com."
   ],
   [
    "Endringer",
    "Denne erklæringen kan oppdateres når funksjoner eller databehandling endres."
   ]
  ],
  "terms": [
   [
    "Bruk av TAFL Club",
    "TAFL Club tilbys for personlig spilling og øving. Følg spillereglene og gjeldende lov. Ikke misbruk nettjenester, utgi deg for å være andre, trakasser spillere, juks i nettpartier eller forsøk uautorisert tilgang."
   ],
   [
    "Kontoer og fremgang",
    "Hold kontoen din sikker. Rating, resultater, lagrede partier og tilgjengelighet på nett kan endres på grunn av oppdateringer eller tekniske problemer. Ikke stol på appen som eneste kopi av viktig informasjon."
   ],
   [
    "Tilgjengelighet",
    "Spillet og nettjenestene tilbys etter tilgjengelighet, uten garanti for uavbrutt tilgang eller permanent tilgjengelighet. Vilkårene begrenser ikke rettigheter som ikke lovlig kan fraskrives."
   ],
   [
    "Endringer og kontakt",
    "Funksjoner og disse vilkårene kan endres. Kontakt prosjektansvarlig på support.taflclub@gmail.com ved spørsmål."
   ]
  ]
 },
 "da": {
  "titles": {
   "privacy": "Privatlivspolitik",
   "terms": "Brugsvilkår"
  },
  "privacy": [
   [
    "Oplysninger der anvendes",
    "TAFL Club gemmer dine indstillinger, profil, gemte partier, resultater, rating og opgavefremskridt på din enhed. Onlinespil anvender et konto-id, offentligt spiller-id, kaldenavn, træk, resultater, invitationer og vennerelationer. Når du tilknytter Google, anvendes kontooplysninger (herunder navn, e-mailadresse og profilbillede) til login og profilfunktioner. En brugerdefineret avatar kan synkroniseres med din profil."
   ],
   [
    "Onlinetjenester",
    "Supabase leverer autentificering, flerspillerspil og skysynkronisering. Google Sign-In autentificerer din Google-konto; Firebase Cloud Messaging bruger en enhedstoken og notifikationsindstillinger til at levere aktiverede notifikationer. Hvis du køber Premium, gemmer vi en ikke-reversibel hash af købet sammen med din konto, så Premium virker på dine andre enheder. Andre spillere kan se din offentlige profil og oplysninger om onlinepartier, men ikke din private e-mailadresse."
   ],
   [
    "Dine valg",
    "Offlinespil kræver ikke Google-login. Du kan ændre kaldenavn og avatar, logge ud eller deaktivere notifikationer i indstillingerne. Afinstallation eller sletning af appdata fjerner lokale oplysninger, men ikke nødvendigvis serverposter. Ved sletning af konto eller spørgsmål om privatliv, kontakt den projektansvarlige på support.taflclub@gmail.com."
   ],
   [
    "Ændringer",
    "Denne meddelelse kan opdateres, når funktioner eller databehandling ændres."
   ]
  ],
  "terms": [
   [
    "Brug af TAFL Club",
    "TAFL Club stilles til rådighed til personligt spil og træning. Følg spillereglerne og gældende lov. Misbrug ikke onlinetjenester, udgiv dig ikke for at være andre, chikanér ikke spillere, snyd ikke i onlinepartier og forsøg ikke uautoriseret adgang."
   ],
   [
    "Konti og fremskridt",
    "Beskyt din konto. Rating, resultater, gemte partier og tilgængelighed online kan ændres på grund af opdateringer eller tekniske problemer. Stol ikke på appen som eneste kopi af vigtige oplysninger."
   ],
   [
    "Tilgængelighed",
    "Spillet og onlinetjenesterne leveres efter tilgængelighed uden garanti for uafbrudt adgang eller permanent tilgængelighed. Disse vilkår begrænser ikke rettigheder, der ikke lovligt kan fraviges."
   ],
   [
    "Ændringer og kontakt",
    "Funktioner og disse vilkår kan ændres. Kontakt den projektansvarlige på support.taflclub@gmail.com ved spørgsmål."
   ]
  ]
 },
 "pl": {
  "titles": {
   "privacy": "Polityka prywatności",
   "terms": "Warunki korzystania"
  },
  "privacy": [
   [
    "Wykorzystywane informacje",
    "TAFL Club zapisuje na urządzeniu ustawienia, profil, zapisane partie, wyniki, rankingi i postępy w łamigłówkach. Gra online korzysta z identyfikatora konta, publicznego ID gracza, pseudonimu, ruchów, wyników, zaproszeń i relacji ze znajomymi. Po połączeniu z Google informacje o koncie (w tym imię i nazwisko, adres e-mail oraz zdjęcie profilowe) są używane do logowania i funkcji profilu. Wybrany własny awatar może być synchronizowany z profilem."
   ],
   [
    "Usługi online",
    "Supabase zapewnia uwierzytelnianie, grę wieloosobową i synchronizację w chmurze. Google Sign-In uwierzytelnia konto Google; Firebase Cloud Messaging używa tokena urządzenia i ustawień powiadomień do dostarczania włączonych powiadomień. Jeśli kupisz Premium, zapisujemy przy Twoim koncie nieodwracalny skrót zakupu, aby Premium działało na Twoich pozostałych urządzeniach. Inni gracze widzą publiczny profil i informacje o partiach online, ale nie prywatny adres e-mail."
   ],
   [
    "Twoje wybory",
    "Gra offline nie wymaga logowania przez Google. W ustawieniach możesz zmienić pseudonim i awatar, wylogować się lub wyłączyć powiadomienia. Odinstalowanie aplikacji lub wyczyszczenie jej danych usuwa informacje lokalne, ale niekoniecznie dane na serwerze. W sprawie usunięcia konta lub prywatności skontaktuj się z opiekunem projektu: support.taflclub@gmail.com."
   ],
   [
    "Zmiany",
    "Niniejsza informacja może być aktualizowana w razie zmian funkcji lub zasad przetwarzania danych."
   ]
  ],
  "terms": [
   [
    "Korzystanie z TAFL Club",
    "TAFL Club jest udostępniany do osobistej gry i ćwiczeń. Przestrzegaj zasad gry i obowiązującego prawa. Nie nadużywaj usług online, nie podszywaj się pod innych, nie nękaj graczy, nie oszukuj w partiach online i nie próbuj uzyskiwać nieuprawnionego dostępu."
   ],
   [
    "Konta i postępy",
    "Dbaj o bezpieczeństwo konta. Rankingi, wyniki, zapisane partie i dostępność online mogą się zmieniać wskutek aktualizacji lub problemów technicznych. Nie traktuj aplikacji jako jedynej kopii ważnych informacji."
   ],
   [
    "Dostępność",
    "Gra i usługi online są udostępniane w miarę dostępności, bez gwarancji nieprzerwanego dostępu ani trwałej dostępności. Warunki te nie ograniczają praw, których zgodnie z prawem nie można się zrzec."
   ],
   [
    "Zmiany i kontakt",
    "Funkcje i niniejsze warunki mogą się zmieniać. W razie pytań skontaktuj się z opiekunem projektu: support.taflclub@gmail.com."
   ]
  ]
 },
 "uk": {
  "titles": {
   "privacy": "Політика конфіденційності",
   "terms": "Умови використання"
  },
  "privacy": [
   [
    "Які дані використовуються",
    "TAFL Club зберігає на твоєму пристрої налаштування, профіль, збережені партії, результати, рейтинги й прогрес головоломок. Онлайн-гра використовує ідентифікатор облікового запису, публічний ID гравця, псевдонім, ходи, результати, запрошення та зв’язки з друзями. Під час підключення Google дані облікового запису (зокрема ім’я, електронна пошта й фото профілю) використовуються для входу та функцій профілю. Вибраний власний аватар може синхронізуватися з профілем."
   ],
   [
    "Онлайн-сервіси",
    "Supabase забезпечує автентифікацію, багатокористувацьку гру та хмарну синхронізацію. Google Sign-In автентифікує твій обліковий запис Google; Firebase Cloud Messaging використовує токен пристрою й налаштування сповіщень для доставки увімкнених сповіщень. Якщо ти придбаєш преміум, ми збережемо з акаунтом незворотний хеш покупки, щоб преміум працював на інших твоїх пристроях. Інші гравці можуть бачити публічний профіль та інформацію про онлайн-партії, але не приватну електронну пошту."
   ],
   [
    "Твій вибір",
    "Офлайн-гра не потребує входу через Google. У налаштуваннях можна змінити псевдонім та аватар, вийти з облікового запису або вимкнути сповіщення. Видалення застосунку чи очищення його даних видаляє локальну інформацію, але не обов’язково серверні записи. Щодо видалення облікового запису або питань конфіденційності звертайся до відповідального за проєкт: support.taflclub@gmail.com."
   ],
   [
    "Зміни",
    "Це повідомлення може оновлюватися зі змінами функцій або порядку обробки даних."
   ]
  ],
  "terms": [
   [
    "Використання TAFL Club",
    "TAFL Club надається для особистої гри й тренування. Дотримуйся правил гри та чинного законодавства. Не зловживай онлайн-сервісами, не видавай себе за інших, не переслідуй гравців, не шахраюй в онлайн-партіях і не намагайся отримати несанкціонований доступ."
   ],
   [
    "Облікові записи й прогрес",
    "Дбай про безпеку свого облікового запису. Рейтинги, результати, збережені партії та доступність онлайн можуть змінюватися через оновлення або технічні проблеми. Не покладайся на застосунок як на єдину копію важливої інформації."
   ],
   [
    "Доступність",
    "Гра й онлайн-сервіси надаються за наявності, без гарантії безперервного доступу чи постійної доступності. Ці умови не обмежують прав, від яких за законом не можна відмовитися."
   ],
   [
    "Зміни й контакт",
    "Функції та ці умови можуть змінюватися. З питаннями звертайся до відповідального за проєкт: support.taflclub@gmail.com."
   ]
  ]
 }
});
const deletionPolicy={"en":"Delete your account from Profile settings or taflclub.com/delete-account/. The account and associated server data are deleted; opponents retain anonymized game history. Local copies on offline devices cannot be erased remotely. Limited operational logs and backups expire under provider retention.","ru":"Удалить аккаунт можно в настройках профиля или на taflclub.com/delete-account/. Аккаунт и связанные серверные данные удаляются; у соперников остаётся обезличенная история партий. Локальные копии на отключённых от интернета устройствах нельзя стереть удалённо. Служебные журналы и резервные копии истекают согласно срокам хранения провайдера.","es":"Podés eliminar tu cuenta en los ajustes del perfil o en taflclub.com/delete-account/. Se eliminan la cuenta y los datos asociados del servidor; tus rivales conservan un historial anonimizado. No se pueden borrar a distancia las copias locales de dispositivos sin conexión. Los registros técnicos y copias de seguridad caducan según la retención del proveedor.","de":"Lösche dein Konto in den Profileinstellungen oder auf taflclub.com/delete-account/. Kontodaten auf dem Server werden gelöscht; Gegner behalten anonymisierte Spielverläufe. Lokale Kopien auf Offline-Geräten können nicht aus der Ferne gelöscht werden. Protokolle und Sicherungen unterliegen den Aufbewahrungsfristen des Anbieters.","fr":"Supprime ton compte dans les paramètres du profil ou sur taflclub.com/delete-account/. Le compte et les données associées du serveur sont supprimés ; les adversaires conservent un historique anonymisé. Les copies locales sur les appareils hors ligne ne peuvent pas être effacées à distance. Les journaux et sauvegardes expirent selon les délais du fournisseur.","sv":"Radera ditt konto i profilinställningarna eller på taflclub.com/delete-account/. Kontot och serverdata raderas; motståndare behåller anonymiserad spelhistorik. Lokala kopior på enheter utan internet kan inte raderas på distans. Loggar och säkerhetskopior upphör enligt leverantörens lagringstid.","nb":"Slett kontoen i profilinnstillingene eller på taflclub.com/delete-account/. Kontoen og tilhørende serverdata slettes; motspillere beholder anonymisert spillhistorikk. Lokale kopier på frakoblede enheter kan ikke slettes eksternt. Logger og sikkerhetskopier utløper etter leverandørens lagringstid.","da":"Slet din konto i profilindstillingerne eller på taflclub.com/delete-account/. Kontoen og serverdata slettes; modstandere beholder anonymiseret spilhistorik. Lokale kopier på enheder uden internet kan ikke slettes eksternt. Logfiler og sikkerhedskopier udløber efter udbyderens opbevaringsfrist.","pl":"Usuń konto w ustawieniach profilu lub na taflclub.com/delete-account/. Konto i powiązane dane serwera zostaną usunięte; przeciwnicy zachowają anonimową historię gier. Lokalnych kopii na urządzeniach offline nie można usunąć zdalnie. Logi i kopie zapasowe wygasają zgodnie z zasadami dostawcy.","uk":"Видали обліковий запис у налаштуваннях профілю або на taflclub.com/delete-account/. Обліковий запис і пов’язані серверні дані видаляються; суперники зберігають знеособлену історію партій. Локальні копії на пристроях без інтернету не можна стерти віддалено. Журнали й резервні копії зберігаються відповідно до строків провайдера."};
const legalCopy=()=>legalTexts[lang]||legalTexts.en;
const feedbackAddress='support.taflclub@gmail.com';
const aboutLabels=()=>({en:{version:'Version',feedback:'Feedback',error:'Could not open the email app'},ru:{version:'Версия',feedback:'Обратная связь',error:'Не удалось открыть почтовое приложение'},es:{version:'Versión',feedback:'Contacto',error:'No se pudo abrir la aplicación de correo'}}[lang]||{version:'Version',feedback:'Feedback',error:'Could not open the email app'});
const aboutIcons={privacy:`<svg class="settingsIcon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg>`,terms:`<svg class="settingsIcon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg>`,mail:`<svg class="settingsIcon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" /></svg>`};
function feedbackLink(){
 const a=el('a','settingsNav aboutFeedback');a.href='mailto:'+feedbackAddress+'?subject=TAFL%20Club';a.id='aboutFeedback';a.innerHTML=aboutIcons.mail;const info=el('span','aboutFeedbackText');info.append(el('strong','',previewText(aboutLabels().feedback)),el('small','',feedbackAddress));a.append(info,Object.assign(el('span','settingsChevron'),{innerHTML:'<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>'}));a.setAttribute('aria-label',previewText(aboutLabels().feedback)+' · '+feedbackAddress);
 a.addEventListener('click',async ev=>{const plugin=window.Capacitor?.Plugins?.TaflAuthBrowser;if(!window.Capacitor?.isNativePlatform?.()||!plugin?.openFeedback)return;ev.preventDefault();try{await plugin.openFeedback()}catch{const status=$('aboutFeedbackStatus');if(status)status.textContent=previewText(aboutLabels().error)}});return a
}
function about(){
 kind='about';scroll.classList.remove('ruleReference');scroll.replaceChildren();
 const hero=el('div',desktopProject()?'desktopProjectIntro':'aboutBrand');const logo=el('img');logo.src='icon.svg';logo.alt='';if(desktopProject()){const body=el('div');body.append(el('h1','','Tafl Club'),el('p','',L().intro));hero.append(logo,body)}else{const version=el('span','aboutVersion',previewText(aboutLabels().version)+' '+document.querySelector('meta[name="tafl-version"]').content);hero.append(logo,el('h1','','Tafl Club'),version);billingBindTestPremium(version)}scroll.append(hero);
 const links=el('div','settingsGroupCard aboutLinks'+(desktopProject()?' desktopProjectLinks':''));
 for(const id of ['privacy','terms']){const b=el('button','settingsNav legalNav');b.type='button';b.dataset.legal=id;b.innerHTML=aboutIcons[id];b.append(el('span','settingsNavLabel',previewText(legalCopy().titles[id])),Object.assign(el('span','settingsChevron'),{innerHTML:'<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>'}));b.onclick=()=>legalPage(id);links.append(b)}
 const website=websiteLink('home','settingsNav aboutWebsite','aboutFeedbackStatus');website.id='aboutWebsite';const icon=el('span');icon.innerHTML='<svg class="settingsIcon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>';const websiteText=el('span','aboutFeedbackText');websiteText.append(el('strong','',websiteWord('website')),el('small','','taflclub.com'));website.replaceChildren(icon.firstElementChild,websiteText,Object.assign(el('span','settingsChevron'),{innerHTML:'<svg class="taflUiIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>'}));links.append(website,feedbackLink());scroll.append(links);const status=el('p','aboutFeedbackStatus');status.id='aboutFeedbackStatus';status.setAttribute('role','status');scroll.append(status);show()
}
const adPrivacyPolicy={"en":["Advertising","Google AdMob may process device identifiers (including advertising ID), IP address, approximate location, ad interactions and diagnostics to deliver and measure ads and prevent fraud. Google UMP manages consent where required. Change advertising choices in Settings → Ad privacy choices when available. Google account sign-in data is not used to target ads. See https://policies.google.com/technologies/partner-sites."],"ru":["Реклама","Google AdMob может обрабатывать идентификаторы устройства (включая рекламный ID), IP-адрес, приблизительное местоположение, взаимодействия с рекламой и диагностические данные для показа и оценки рекламы и предотвращения мошенничества. Google UMP управляет согласием там, где необходимо. Изменить выбор можно в настройках конфиденциальности рекламы, когда этот пункт доступен. Данные входа через Google не используются для таргетинга. Подробнее: https://policies.google.com/technologies/partner-sites."],"es":["Publicidad","Google AdMob puede tratar identificadores del dispositivo (incluido el ID publicitario), dirección IP, ubicación aproximada, interacciones con anuncios y diagnósticos para mostrar y medir anuncios y prevenir fraudes. Google UMP gestiona el consentimiento cuando corresponde. Podés cambiar tus preferencias en Ajustes → Privacidad de anuncios cuando esté disponible. Los datos de inicio de sesión de Google no se usan para segmentar anuncios. https://policies.google.com/technologies/partner-sites."],"de":["Werbung","Google AdMob kann Gerätekennungen (einschließlich Werbe-ID), IP-Adresse, ungefähren Standort, Anzeigeninteraktionen und Diagnosedaten für Anzeigen, Messung und Betrugsprävention verarbeiten. Google UMP verwaltet erforderliche Einwilligungen. Ändere deine Auswahl in den Datenschutzoptionen für Werbung, falls verfügbar. Google-Anmeldedaten werden nicht zur Werbeausrichtung verwendet. https://policies.google.com/technologies/partner-sites."],"fr":["Publicité","Google AdMob peut traiter les identifiants de l’appareil, dont l’identifiant publicitaire, l’adresse IP, la localisation approximative, les interactions et les diagnostics pour diffuser et mesurer les annonces et prévenir la fraude. Google UMP gère le consentement requis. Modifie tes choix dans les paramètres de confidentialité des annonces, si disponibles. Les données de connexion Google ne servent pas au ciblage. https://policies.google.com/technologies/partner-sites."],"sv":["Annonser","Google AdMob kan behandla enhetsidentifierare (inklusive annons-ID), IP-adress, ungefärlig plats, annonsinteraktioner och diagnostik för annonsering, mätning och bedrägeribekämpning. Google UMP hanterar samtycke där det krävs. Ändra dina val i inställningarna för annonssekretess när de är tillgängliga. Googles inloggningsdata används inte för annonsinriktning. https://policies.google.com/technologies/partner-sites."],"nb":["Annonser","Google AdMob kan behandle enhetsidentifikatorer (inkludert annonse-ID), IP-adresse, omtrentlig plassering, annonseinteraksjoner og diagnostikk for annonsering, måling og svindelforebygging. Google UMP håndterer samtykke der det kreves. Endre valgene i innstillingene for personvern for annonser når de er tilgjengelige. Google-innloggingsdata brukes ikke til annonsemålretting. https://policies.google.com/technologies/partner-sites."],"da":["Annoncer","Google AdMob kan behandle enhedsidentifikatorer (inklusive annonce-id), IP-adresse, omtrentlig placering, annonceinteraktioner og diagnostik til annoncering, måling og forebyggelse af svindel. Google UMP håndterer samtykke, hvor det kræves. Skift dine valg i indstillingerne for annonceprivatliv, når de er tilgængelige. Google-loginoplysninger bruges ikke til annoncemålretning. https://policies.google.com/technologies/partner-sites."],"pl":["Reklamy","Google AdMob może przetwarzać identyfikatory urządzenia (w tym identyfikator reklamowy), adres IP, przybliżoną lokalizację, interakcje z reklamami i diagnostykę w celu wyświetlania i pomiaru reklam oraz zapobiegania oszustwom. Google UMP zarządza zgodą, gdy jest wymagana. Zmień wybory w ustawieniach prywatności reklam, jeśli są dostępne. Dane logowania Google nie służą do kierowania reklam. https://policies.google.com/technologies/partner-sites."],"uk":["Реклама","Google AdMob може обробляти ідентифікатори пристрою (зокрема рекламний ID), IP-адресу, приблизне місцеперебування, взаємодії з рекламою та діагностичні дані для показу й оцінювання реклами та запобігання шахрайству. Google UMP керує згодою там, де потрібно. Змінити вибір можна в налаштуваннях конфіденційності реклами, якщо доступні. Дані входу Google не використовуються для таргетингу. https://policies.google.com/technologies/partner-sites."]};
const telemetryPrivacyPolicy={"en":["Analytics and diagnostics","From version 0.21.9, you can separately opt in to usage analytics and crash reports in Settings. Both are off by default. Google Analytics for Firebase measures sessions, app interactions, game modes, board sizes, difficulty and outcomes; it may process app-instance identifiers, device and app details and approximate location derived from IP. Firebase Crashlytics processes diagnostic reports, stack traces, installation identifiers and device/app information; reports can be stored locally before sending. Google processes these data to provide analytics and improve stability. TAFL Club does not attach account names, emails, player IDs, board contents or purchase tokens to its telemetry events. Advertising consent remains separate; analytics is not used for personalized ads. You can disable either option at any time. Disabling stops future collection or submission for that option; it does not automatically erase reports already received by Google."],"ru":["Аналитика и диагностика","Начиная с версии 0.21.9 в настройках можно отдельно разрешить аналитику использования и отправку отчётов об ошибках. По умолчанию обе опции выключены. Google Analytics for Firebase измеряет сессии, взаимодействия с приложением, игровые режимы, размеры досок, сложность и результаты; сервис может обрабатывать идентификаторы экземпляра приложения, сведения об устройстве и приложении, приблизительное местоположение по IP. Firebase Crashlytics обрабатывает диагностические отчёты, стеки ошибок, идентификаторы установки и сведения об устройстве и приложении; отчёты могут храниться локально до отправки. Google обрабатывает эти данные для аналитики и улучшения стабильности. TAFL Club не добавляет имена, email, ID игроков, содержимое досок или токены покупок в события телеметрии. Согласие на рекламу отдельно; аналитика не используется для персонализации рекламы. Любую опцию можно отключить в любое время: это прекращает дальнейший сбор или отправку соответствующих данных, но не удаляет автоматически отчёты, уже полученные Google."],"es":["Analítica y diagnóstico","Desde la versión 0.21.9 podés activar por separado la analítica de uso y el envío de informes de errores en Ajustes. Ambas opciones están desactivadas por defecto. Google Analytics for Firebase mide sesiones, interacciones, modos de juego, tamaños de tablero, dificultad y resultados; puede tratar identificadores de instancia, datos del dispositivo y la aplicación y ubicación aproximada derivada de la IP. Firebase Crashlytics trata informes de diagnóstico, trazas de errores, identificadores de instalación y datos del dispositivo y la app; los informes pueden guardarse localmente antes del envío. Google trata estos datos para ofrecer analítica y mejorar la estabilidad. TAFL Club no añade nombres, correos, ID de jugadores, posiciones de tablero ni tokens de compra a sus eventos de telemetría. El consentimiento publicitario es independiente; la analítica no se utiliza para publicidad personalizada. Podés desactivar cada opción en cualquier momento: se detiene la recopilación o el envío correspondiente, pero no se eliminan automáticamente los informes ya recibidos por Google."],"de":["Analyse und Diagnose","Ab Version 0.21.9 kannst du in den Einstellungen Nutzungsanalyse und Fehlerberichte getrennt aktivieren. Beide sind standardmäßig aus. Google Analytics for Firebase misst Sitzungen, Interaktionen, Spielmodi, Brettgrößen, Schwierigkeitsgrade und Ergebnisse; dabei können App-Instanzkennungen, Geräte- und App-Daten sowie der ungefähre Standort anhand der IP verarbeitet werden. Firebase Crashlytics verarbeitet Diagnoseberichte, Stacktraces, Installationskennungen und Geräte-/App-Daten; Berichte können vor dem Versand lokal gespeichert werden. Google verarbeitet diese Daten für Analysen und Stabilität. TAFL Club fügt seinen Telemetrieereignissen keine Namen, E-Mails, Spieler-IDs, Brettstellungen oder Kauftokens hinzu. Werbeeinwilligungen sind getrennt; keine personalisierte Werbung mittels Analyse. Beide Optionen sind jederzeit abschaltbar; bereits empfangene Berichte werden dadurch nicht automatisch gelöscht."],"fr":["Analyse et diagnostic","À partir de la version 0.21.9, tu peux activer séparément les statistiques d’utilisation et les rapports d’erreurs dans les paramètres. Les deux options sont désactivées par défaut. Google Analytics for Firebase mesure les sessions, interactions, modes, tailles de plateau, difficultés et résultats ; il peut traiter des identifiants d’instance, des informations sur l’appareil et l’application et la localisation approximative issue de l’IP. Firebase Crashlytics traite des rapports de diagnostic, traces d’erreurs, identifiants d’installation et informations techniques ; les rapports peuvent être stockés localement avant l’envoi. Google traite ces données pour l’analyse et la stabilité. TAFL Club n’ajoute pas de noms, e-mails, identifiants de joueurs, positions ni jetons d’achat à ses événements. Le consentement publicitaire est distinct ; pas de publicité personnalisée via l’analyse. Tu peux désactiver chaque option à tout moment, sans suppression automatique des rapports déjà reçus."],"sv":["Analys och diagnostik","Från version 0.21.9 kan du separat aktivera användningsanalys och felrapporter i Inställningar. Båda är avstängda som standard. Google Analytics for Firebase mäter sessioner, interaktioner, spellägen, brädstorlekar, svårighetsgrad och resultat och kan behandla appinstansidentifierare, enhets- och appuppgifter samt ungefärlig plats utifrån IP. Firebase Crashlytics behandlar diagnostik, stackspår, installationsidentifierare och enhets-/appuppgifter; rapporter kan lagras lokalt före sändning. Google behandlar uppgifterna för analys och stabilitet. TAFL Club lägger inte till namn, e-post, spelar-ID, brädpositioner eller köptoken i telemetrihändelser. Reklamsamtycke är separat; analys används inte för anpassad reklam. Båda alternativen kan stängas av när som helst; redan mottagna rapporter raderas inte automatiskt."],"nb":["Analyse og diagnostikk","Fra versjon 0.21.9 kan du aktivere bruksanalyse og feilrapporter separat i innstillingene. Begge er av som standard. Google Analytics for Firebase måler økter, interaksjoner, spillmoduser, brettstørrelser, vanskelighetsgrad og resultater, og kan behandle appinstans-ID, enhets- og appdata og omtrentlig posisjon fra IP. Firebase Crashlytics behandler diagnostikk, stakkspor, installasjons-ID og enhets-/appdata; rapporter kan lagres lokalt før sending. Google behandler dataene for analyse og stabilitet. TAFL Club legger ikke navn, e-post, spiller-ID, brettstillinger eller kjøpstoken til telemetrihendelser. Reklamesamtykke er separat; analyse brukes ikke til personlig tilpasset reklame. Begge valg kan slås av når som helst; allerede mottatte rapporter slettes ikke automatisk."],"da":["Analyse og diagnostik","Fra version 0.21.9 kan du aktivere brugsanalyse og fejlrapporter separat i indstillingerne. Begge er slået fra som standard. Google Analytics for Firebase måler sessioner, interaktioner, spiltilstande, brætstørrelser, sværhedsgrader og resultater og kan behandle appinstans-id'er, enheds- og appdata samt omtrentlig placering ud fra IP. Firebase Crashlytics behandler diagnostik, stakspor, installations-id'er og enheds-/appdata; rapporter kan gemmes lokalt inden afsendelse. Google behandler dataene til analyse og stabilitet. TAFL Club tilføjer ikke navne, e-mail, spiller-id, brætpositioner eller købstokens til telemetrihændelser. Annoncesamtykke er separat; analyse bruges ikke til personligt tilpasset reklame. Begge valg kan slås fra når som helst; allerede modtagne rapporter slettes ikke automatisk."],"pl":["Analityka i diagnostyka","Od wersji 0.21.9 w ustawieniach możesz niezależnie włączyć analitykę użycia i raporty błędów. Domyślnie obie opcje są wyłączone. Google Analytics for Firebase mierzy sesje, interakcje, tryby gry, rozmiary plansz, poziomy trudności i wyniki; może przetwarzać identyfikatory instancji aplikacji, dane urządzenia i aplikacji oraz przybliżoną lokalizację z IP. Firebase Crashlytics przetwarza diagnostykę, ślady stosu, identyfikatory instalacji i dane techniczne; raporty mogą być zapisane lokalnie przed wysłaniem. Google przetwarza dane dla analityki i stabilności. TAFL Club nie dodaje nazw, e-maili, ID graczy, pozycji planszy ani tokenów zakupu do zdarzeń telemetrycznych. Zgoda reklamowa jest odrębna; analityka nie służy reklamom spersonalizowanym. Obie opcje można wyłączyć w dowolnej chwili; wcześniej otrzymane raporty nie są automatycznie usuwane."],"uk":["Аналітика й діагностика","Починаючи з версії 0.21.9 у налаштуваннях можна окремо дозволити аналітику використання та звіти про помилки. Типово обидва параметри вимкнені. Google Analytics for Firebase вимірює сеанси, взаємодії, режими гри, розміри дошки, складність і результати; може обробляти ідентифікатори екземпляра застосунку, дані пристрою й застосунку та приблизне місцезнаходження за IP. Firebase Crashlytics обробляє діагностичні звіти, стеки помилок, ідентифікатори встановлення та технічні дані; звіти можуть зберігатися локально до надсилання. Google обробляє ці дані для аналітики й стабільності. TAFL Club не додає імена, електронні адреси, ID гравців, позиції дошки або токени покупок до подій телеметрії. Згода на рекламу окрема; аналітика не використовується для персоналізованої реклами. Обидва параметри можна вимкнути будь-коли; раніше отримані звіти автоматично не видаляються."]};
function legalPage(id){
 kind=id;scroll.classList.remove('ruleReference');scroll.replaceChildren();
 for(const [title,body] of legalCopy()[id]){const section=el('section','guideSection legalSection');section.append(el('h3','',title),el('p','',body));scroll.append(section)}
 if(id==='privacy'){const telemetry=telemetryPrivacyPolicy[lang]||telemetryPrivacyPolicy.en,telemetrySection=el('section','guideSection legalSection');telemetrySection.append(el('h3','',telemetry[0]),el('p','',telemetry[1]));scroll.append(telemetrySection);const ad=adPrivacyPolicy[lang]||adPrivacyPolicy.en,adSection=el('section','guideSection legalSection');adSection.append(el('h3','',ad[0]),el('p','',ad[1]));scroll.append(adSection);const section=el('section','guideSection legalSection');section.append(el('h3','',deletionText('Delete account')),el('p','',deletionPolicy[lang]||deletionPolicy.en));scroll.append(section)}const contact=feedbackLink();scroll.append(contact);const status=el('p','aboutFeedbackStatus');status.id='aboutFeedbackStatus';status.setAttribute('role','status');scroll.append(status);show()
}
function rules(k,back=false){kind='rules';selected=k;fromAbout=back;scroll.replaceChildren();scroll.classList.add('ruleReference');const v=variants[k],hero=el('div','guideRuleHero guideReferenceHero'),d=el('div');d.append(el('h3','',v.title),el('p','',sub(k)));hero.append(d);scroll.append(hero);const section=el('section','guideSection guideRuleList');scroll.append(section);if(isCustom(k)){const eng=source==='game'&&k===mode?e:gameEngine(k);for(const [label,value] of customRuleSummary(eng.config)){const row=el('article','guideCard guideFull');row.append(el('h4','',label),el('p','',value));section.append(row)}}else for(const item of GuideRules(Engine,TutorialLessons,k,source==='game'&&k===mode?e.rulesVersion:2))card(section,item);show()}
function close(){const previous=source;page.hidden=true;source=null;if(previous==='settings')$('settingsModal').hidden=false;else if(previous==='game'&&matchPaused)showPauseMenu()}
$('guideBack').onclick=()=>{if(kind==='privacy'||kind==='terms'||kind==='rules'&&fromAbout)about();else close()};
window.openPremiumPage=()=>{
 source='settings';kind='premium';scroll.classList.remove('ruleReference');
 const content=el('div','premiumContent');renderPremiumInfo(content);scroll.replaceChildren(content);
 $('settingsModal').hidden=true;show();$('guideBack').focus({preventScroll:true});
};
// In the browser there is no store bridge to attach this handler.
if(window.TAFL_WEB?.enabled&&!billingBridge())$('settingsRemoveAds').onclick=window.openPremiumPage;
$('aboutBtn').onclick=()=>{source='settings';about();$('settingsModal').hidden=true};
$('howToPlay').onclick=()=>{source='setup';rules(mode)};
openRules=(k=mode)=>{source=$('game').hidden?'gallery':'game';rules(k)};
const previousBack=window.taflBack;window.taflBack=()=>{if(!page.hidden){$('guideBack').click();return}previousBack()};
$('gameRules').onclick=()=>openRules(mode);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!page.hidden){ev.stopImmediatePropagation();if(kind==='privacy'||kind==='terms'||kind==='rules'&&fromAbout)about();else close()}},true);
const baseLanguage=applyLanguage;applyLanguage=()=>{baseLanguage();labels()};labels();
})();