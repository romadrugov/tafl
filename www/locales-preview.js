// Shared translations for the seven additional supported languages.
const TAFL_PREVIEW_LOCALES=["de","fr","sv","nb","da","pl","uk"];
const TAFL_SUPPORTED_LOCALES=["en","ru","es",...TAFL_PREVIEW_LOCALES];
function resolveTaflLocale(saved,system){if(typeof saved==='string'&&TAFL_SUPPORTED_LOCALES.includes(saved))return saved;const primary=String(system||'').trim().toLowerCase().split(/[-_]/)[0];return TAFL_SUPPORTED_LOCALES.includes(primary)?primary:primary==='no'?'nb':'en'}

const TAFL_PREVIEW_WORDS={
 "Settings": [
  "Einstellungen",
  "Paramètres",
  "Inställningar",
  "Innstillinger",
  "Indstillinger",
  "Ustawienia",
  "Налаштування"
 ],
 "Account": [
  "Konto",
  "Compte",
  "Konto",
  "Konto",
  "Konto",
  "Konto",
  "Обліковий запис"
 ],
 "Appearance": [
  "Darstellung",
  "Apparence",
  "Utseende",
  "Utseende",
  "Udseende",
  "Wygląd",
  "Вигляд"
 ],
 "Game": [
  "Spiel",
  "Partie",
  "Spel",
  "Spill",
  "Spil",
  "Gra",
  "Гра"
 ],
 "Language": [
  "Sprache",
  "Langue",
  "Språk",
  "Språk",
  "Sprog",
  "Język",
  "Мова"
 ],
 "System": [
  "System",
  "Système",
  "System",
  "System",
  "System",
  "Systemowy",
  "Системна"
 ],
 "Light": [
  "Hell",
  "Clair",
  "Ljust",
  "Lyst",
  "Lyst",
  "Jasny",
  "Світла"
 ],
 "Dark": [
  "Dunkel",
  "Sombre",
  "Mörkt",
  "Mørkt",
  "Mørkt",
  "Ciemny",
  "Темна"
 ],
 "Animations": [
  "Animationen",
  "Animations",
  "Animationer",
  "Animasjoner",
  "Animationer",
  "Animacje",
  "Анімації"
 ],
 "Game sounds": [
  "Spielgeräusche",
  "Sons du jeu",
  "Spelljud",
  "Spilllyder",
  "Spillyde",
  "Dźwięki gry",
  "Звуки гри"
 ],
 "Vibration": [
  "Vibration",
  "Vibration",
  "Vibration",
  "Vibrasjon",
  "Vibration",
  "Wibracje",
  "Вібрація"
 ],
 "Show tutorial": [
  "Tutorial anzeigen",
  "Afficher le tutoriel",
  "Visa handledning",
  "Vis veiledning",
  "Vis vejledning",
  "Pokaż samouczek",
  "Показувати навчання"
 ],
 "Hide tutorial": [
  "Tutorial ausblenden",
  "Masquer le tutoriel",
  "Dölj handledning",
  "Skjul veiledning",
  "Skjul vejledning",
  "Ukryj samouczek",
  "Приховати навчання"
 ],
 "Tutorial": [
  "Tutorial",
  "Tutoriel",
  "Handledning",
  "Veiledning",
  "Vejledning",
  "Samouczek",
  "Навчання"
 ],
 "About": [
  "Über das Spiel",
  "À propos",
  "Om spelet",
  "Om spillet",
  "Om spillet",
  "O grze",
  "Про гру"
 ],
 "About the game": [
  "Über das Spiel",
  "À propos du jeu",
  "Om spelet",
  "Om spillet",
  "Om spillet",
  "O grze",
  "Про гру"
 ],
 "Version": [
  "Version",
  "Version",
  "Version",
  "Versjon",
  "Version",
  "Wersja",
  "Версія"
 ],
 "Official website": [
  "Offizielle Website",
  "Site officiel",
  "Officiell webbplats",
  "Offisielt nettsted",
  "Officiel hjemmeside",
  "Oficjalna strona",
  "Офіційний сайт"
 ],
 "Feedback": [
  "Feedback",
  "Commentaires",
  "Feedback",
  "Tilbakemelding",
  "Feedback",
  "Opinie",
  "Зворотний зв’язок"
 ],
 "Profile": [
  "Profil",
  "Profil",
  "Profil",
  "Profil",
  "Profil",
  "Profil",
  "Профіль"
 ],
 "Overview": [
  "Übersicht",
  "Aperçu",
  "Översikt",
  "Oversikt",
  "Oversigt",
  "Przegląd",
  "Огляд"
 ],
 "Statistics": [
  "Statistik",
  "Statistiques",
  "Statistik",
  "Statistikk",
  "Statistik",
  "Statystyki",
  "Статистика"
 ],
 "Player": [
  "Spieler",
  "Joueur",
  "Spelare",
  "Spiller",
  "Spiller",
  "Gracz",
  "Гравець"
 ],
 "Player name": [
  "Spielername",
  "Nom du joueur",
  "Spelarnamn",
  "Spillernavn",
  "Spillernavn",
  "Nazwa gracza",
  "Ім’я гравця"
 ],
 "Edit profile": [
  "Profil bearbeiten",
  "Modifier le profil",
  "Redigera profil",
  "Rediger profil",
  "Rediger profil",
  "Edytuj profil",
  "Редагувати профіль"
 ],
 "Name": [
  "Name",
  "Nom",
  "Namn",
  "Navn",
  "Navn",
  "Nazwa",
  "Ім’я"
 ],
 "Game rating": [
  "Spielwertung",
  "Classement de jeu",
  "Spelrating",
  "Spillrating",
  "Spilrating",
  "Ranking gry",
  "Ігровий рейтинг"
 ],
 "Highest rating": [
  "Höchste Wertung",
  "Meilleur classement",
  "Högsta rating",
  "Høyeste rating",
  "Højeste rating",
  "Najwyższy ranking",
  "Найвищий рейтинг"
 ],
 "Games played": [
  "Gespielte Partien",
  "Parties jouées",
  "Spelade partier",
  "Spilte partier",
  "Spillede partier",
  "Rozegrane partie",
  "Зіграні партії"
 ],
 "No games yet": [
  "Noch keine Partien",
  "Aucune partie",
  "Inga partier än",
  "Ingen partier ennå",
  "Ingen partier endnu",
  "Brak partii",
  "Ще немає партій"
 ],
 "Win rate": [
  "Siegquote",
  "Taux de victoire",
  "Vinstprocent",
  "Seiersprosent",
  "Sejrsprocent",
  "Odsetek zwycięstw",
  "Відсоток перемог"
 ],
 "Wins": [
  "Siege",
  "Victoires",
  "Vinster",
  "Seire",
  "Sejre",
  "Zwycięstwa",
  "Перемоги"
 ],
 "Losses": [
  "Niederlagen",
  "Défaites",
  "Förluster",
  "Tap",
  "Nederlag",
  "Porażki",
  "Поразки"
 ],
 "Draws": [
  "Remis",
  "Parties nulles",
  "Remier",
  "Remiser",
  "Remiser",
  "Remisy",
  "Нічиї"
 ],
 "Daily streak": [
  "Tägliche Serie",
  "Série quotidienne",
  "Daglig svit",
  "Daglig rekke",
  "Daglig stime",
  "Dzienna seria",
  "Щоденна серія"
 ],
 "Current streak": [
  "Aktuelle Serie",
  "Série actuelle",
  "Aktuell svit",
  "Nåværende rekke",
  "Aktuel stime",
  "Bieżąca seria",
  "Поточна серія"
 ],
 "Best streak": [
  "Beste Serie",
  "Meilleure série",
  "Bästa svit",
  "Beste rekke",
  "Bedste stime",
  "Najlepsza seria",
  "Найкраща серія"
 ],
 "Last 7 days": [
  "Letzte 7 Tage",
  "7 derniers jours",
  "Senaste 7 dagarna",
  "Siste 7 dager",
  "Seneste 7 dage",
  "Ostatnie 7 dni",
  "Останні 7 днів"
 ],
 "Today": [
  "Heute",
  "Aujourd’hui",
  "I dag",
  "I dag",
  "I dag",
  "Dzisiaj",
  "Сьогодні"
 ],
 "Played": [
  "Gespielt",
  "Joué",
  "Spelat",
  "Spilt",
  "Spillet",
  "Rozegrano",
  "Зіграно"
 ],
 "Notifications": [
  "Benachrichtigungen",
  "Notifications",
  "Notiser",
  "Varsler",
  "Notifikationer",
  "Powiadomienia",
  "Сповіщення"
 ],
 "Enable notifications": [
  "Benachrichtigungen aktivieren",
  "Activer les notifications",
  "Aktivera notiser",
  "Aktiver varsler",
  "Aktivér notifikationer",
  "Włącz powiadomienia",
  "Увімкнути сповіщення"
 ],
 "Game moves and results": [
  "Spielzüge und Ergebnisse",
  "Coups et résultats",
  "Drag och resultat",
  "Trekk og resultater",
  "Træk og resultater",
  "Ruchy i wyniki",
  "Ходи та результати"
 ],
 "Game invitations": [
  "Spieleinladungen",
  "Invitations à jouer",
  "Spelinbjudningar",
  "Spillinvitasjoner",
  "Spilinvitationer",
  "Zaproszenia do gry",
  "Запрошення до гри"
 ],
 "Friend requests": [
  "Freundschaftsanfragen",
  "Demandes d’amitié",
  "Vänförfrågningar",
  "Venneforespørsler",
  "Venneanmodninger",
  "Zaproszenia do znajomych",
  "Запити в друзі"
 ],
 "Guest account": [
  "Gastkonto",
  "Compte invité",
  "Gästkonto",
  "Gjestekonto",
  "Gæstekonto",
  "Konto gościa",
  "Гостьовий обліковий запис"
 ],
 "Google account linked": [
  "Google-Konto verbunden",
  "Compte Google associé",
  "Google-konto kopplat",
  "Google-konto tilknyttet",
  "Google-konto tilknyttet",
  "Konto Google połączone",
  "Обліковий запис Google під’єднано"
 ],
 "Sign in with Google": [
  "Mit Google anmelden",
  "Se connecter avec Google",
  "Logga in med Google",
  "Logg inn med Google",
  "Log ind med Google",
  "Zaloguj się przez Google",
  "Увійти через Google"
 ],
 "Sign out": [
  "Abmelden",
  "Se déconnecter",
  "Logga ut",
  "Logg ut",
  "Log ud",
  "Wyloguj się",
  "Вийти з облікового запису"
 ],
 "Choose photo": [
  "Foto auswählen",
  "Choisir une photo",
  "Välj foto",
  "Velg bilde",
  "Vælg foto",
  "Wybierz zdjęcie",
  "Вибрати фото"
 ],
 "Remove photo": [
  "Foto entfernen",
  "Supprimer la photo",
  "Ta bort foto",
  "Fjern bilde",
  "Fjern foto",
  "Usuń zdjęcie",
  "Видалити фото"
 ],
 "Request account deletion": [
  "Kontolöschung beantragen",
  "Demander la suppression du compte",
  "Begär kontoradering",
  "Be om sletting av konto",
  "Anmod om sletning af konto",
  "Poproś o usunięcie konta",
  "Запросити видалення облікового запису"
 ],
 "New game": [
  "Neues Spiel",
  "Nouvelle partie",
  "Nytt spel",
  "Nytt spill",
  "Nyt spil",
  "Nowa gra",
  "Нова гра"
 ],
 "Start game": [
  "Spiel starten",
  "Commencer la partie",
  "Starta spel",
  "Start spill",
  "Start spil",
  "Rozpocznij grę",
  "Почати гру"
 ],
 "Continue": [
  "Fortsetzen",
  "Continuer",
  "Fortsätt",
  "Fortsett",
  "Fortsæt",
  "Kontynuuj",
  "Продовжити"
 ],
 "Back": [
  "Zurück",
  "Retour",
  "Tillbaka",
  "Tilbake",
  "Tilbage",
  "Wstecz",
  "Назад"
 ],
 "Close": [
  "Schließen",
  "Fermer",
  "Stäng",
  "Lukk",
  "Luk",
  "Zamknij",
  "Закрити"
 ],
 "Cancel": [
  "Abbrechen",
  "Annuler",
  "Avbryt",
  "Avbryt",
  "Annuller",
  "Anuluj",
  "Скасувати"
 ],
 "Save": [
  "Speichern",
  "Enregistrer",
  "Spara",
  "Lagre",
  "Gem",
  "Zapisz",
  "Зберегти"
 ],
 "Delete": [
  "Löschen",
  "Supprimer",
  "Ta bort",
  "Slett",
  "Slet",
  "Usuń",
  "Видалити"
 ],
 "Menu": [
  "Menü",
  "Menu",
  "Meny",
  "Meny",
  "Menu",
  "Menu",
  "Меню"
 ],
 "Main menu": [
  "Hauptmenü",
  "Menu principal",
  "Huvudmeny",
  "Hovedmeny",
  "Hovedmenu",
  "Menu główne",
  "Головне меню"
 ],
 "Rules": [
  "Regeln",
  "Règles",
  "Regler",
  "Regler",
  "Regler",
  "Zasady",
  "Правила"
 ],
 "Game variant": [
  "Spielvariante",
  "Variante du jeu",
  "Spelvariant",
  "Spillvariant",
  "Spilvariant",
  "Wariant gry",
  "Варіант гри"
 ],
 "Your side": [
  "Deine Seite",
  "Votre camp",
  "Din sida",
  "Din side",
  "Din side",
  "Twoja strona",
  "Твоя сторона"
 ],
 "Attackers": [
  "Angreifer",
  "Attaquants",
  "Angripare",
  "Angripere",
  "Angribere",
  "Atakujący",
  "Нападники"
 ],
 "Defenders": [
  "Verteidiger",
  "Défenseurs",
  "Försvarare",
  "Forsvarere",
  "Forsvarere",
  "Obrońcy",
  "Захисники"
 ],
 "King": [
  "König",
  "Roi",
  "Kung",
  "Konge",
  "Konge",
  "Król",
  "Король"
 ],
 "Black": [
  "Schwarz",
  "Noirs",
  "Svart",
  "Svart",
  "Sort",
  "Czarne",
  "Чорні"
 ],
 "White": [
  "Weiß",
  "Blancs",
  "Vit",
  "Hvit",
  "Hvid",
  "Białe",
  "Білі"
 ],
 "Difficulty": [
  "Schwierigkeit",
  "Difficulté",
  "Svårighetsgrad",
  "Vanskelighetsgrad",
  "Sværhedsgrad",
  "Trudność",
  "Складність"
 ],
 "Easy": [
  "Leicht",
  "Facile",
  "Lätt",
  "Lett",
  "Let",
  "Łatwy",
  "Легко"
 ],
 "Medium": [
  "Mittel",
  "Moyenne",
  "Medel",
  "Middels",
  "Mellem",
  "Średni",
  "Середньо"
 ],
 "Hard": [
  "Schwer",
  "Difficile",
  "Svårt",
  "Vanskelig",
  "Svær",
  "Trudny",
  "Складно"
 ],
 "Impossible": [
  "Unmöglich",
  "Impossible",
  "Omöjligt",
  "Umulig",
  "Umulig",
  "Niemożliwy",
  "Неможливо"
 ],
 "AI": [
  "KI",
  "IA",
  "AI",
  "KI",
  "AI",
  "AI",
  "ШІ"
 ],
 "vs AI": [
  "Gegen KI",
  "Contre l’IA",
  "Mot AI",
  "Mot KI",
  "Mod AI",
  "Przeciw AI",
  "Проти ШІ"
 ],
 "Computer": [
  "Computer",
  "Ordinateur",
  "Dator",
  "Datamaskin",
  "Computer",
  "Komputer",
  "Комп’ютер"
 ],
 "Game mode": [
  "Spielmodus",
  "Mode de jeu",
  "Spelläge",
  "Spillmodus",
  "Spiltilstand",
  "Tryb gry",
  "Режим гри"
 ],
 "Two players": [
  "Zwei Spieler",
  "Deux joueurs",
  "Två spelare",
  "To spillere",
  "To spillere",
  "Dwóch graczy",
  "Два гравці"
 ],
 "Random": [
  "Zufällig",
  "Aléatoire",
  "Slumpmässigt",
  "Tilfeldig",
  "Tilfældig",
  "Losowo",
  "Випадково"
 ],
 "Board size": [
  "Brettgröße",
  "Taille du plateau",
  "Brädstorlek",
  "Brettstørrelse",
  "Brætstørrelse",
  "Rozmiar planszy",
  "Розмір дошки"
 ],
 "Rated game": [
  "Wertungsspiel",
  "Partie classée",
  "Rankat parti",
  "Rangert parti",
  "Rangeret parti",
  "Gra rankingowa",
  "Рейтингова гра"
 ],
 "Rated games": [
  "Wertungsspiele",
  "Parties classées",
  "Rankade partier",
  "Rangerte partier",
  "Rangerede partier",
  "Gry rankingowe",
  "Рейтингові ігри"
 ],
 "Time control": [
  "Bedenkzeit",
  "Cadence",
  "Tidskontroll",
  "Tidskontroll",
  "Tidskontrol",
  "Kontrola czasu",
  "Контроль часу"
 ],
 "Off": [
  "Aus",
  "Désactivé",
  "Av",
  "Av",
  "Fra",
  "Wył.",
  "Вимкнено"
 ],
 "On": [
  "An",
  "Activé",
  "På",
  "På",
  "Til",
  "Wł.",
  "Увімкнено"
 ],
 "You": [
  "Du",
  "Vous",
  "Du",
  "Du",
  "Du",
  "Ty",
  "Ти"
 ],
 "Your turn": [
  "Du bist am Zug",
  "À vous de jouer",
  "Din tur",
  "Din tur",
  "Din tur",
  "Twój ruch",
  "Твій хід"
 ],
 "Opponent’s turn": [
  "Gegner ist am Zug",
  "Tour de l’adversaire",
  "Motståndarens tur",
  "Motstanderens tur",
  "Modstanderens tur",
  "Ruch przeciwnika",
  "Хід суперника"
 ],
 "Undo": [
  "Rückgängig",
  "Annuler le coup",
  "Ångra",
  "Angre",
  "Fortryd",
  "Cofnij",
  "Скасувати хід"
 ],
 "Redo": [
  "Wiederholen",
  "Rétablir",
  "Gör om",
  "Gjør om",
  "Gentag",
  "Ponów",
  "Повторити хід"
 ],
 "Pause": [
  "Pause",
  "Pause",
  "Paus",
  "Pause",
  "Pause",
  "Pauza",
  "Пауза"
 ],
 "Resume": [
  "Fortsetzen",
  "Reprendre",
  "Fortsätt",
  "Fortsett",
  "Fortsæt",
  "Wznów",
  "Відновити"
 ],
 "Restart": [
  "Neu starten",
  "Recommencer",
  "Starta om",
  "Start på nytt",
  "Start forfra",
  "Zacznij od nowa",
  "Почати заново"
 ],
 "Save and exit": [
  "Speichern und verlassen",
  "Enregistrer et quitter",
  "Spara och avsluta",
  "Lagre og avslutt",
  "Gem og afslut",
  "Zapisz i wyjdź",
  "Зберегти й вийти"
 ],
 "Exit without saving": [
  "Ohne Speichern verlassen",
  "Quitter sans enregistrer",
  "Avsluta utan att spara",
  "Avslutt uten å lagre",
  "Afslut uden at gemme",
  "Wyjdź bez zapisywania",
  "Вийти без збереження"
 ],
 "Game menu": [
  "Spielmenü",
  "Menu de la partie",
  "Spelmeny",
  "Spillmeny",
  "Spilmenu",
  "Menu gry",
  "Меню гри"
 ],
 "Game over": [
  "Spiel beendet",
  "Partie terminée",
  "Partiet är slut",
  "Partiet er over",
  "Partiet er slut",
  "Koniec gry",
  "Гру завершено"
 ],
 "You win!": [
  "Du gewinnst!",
  "Vous avez gagné !",
  "Du vann!",
  "Du vant!",
  "Du vandt!",
  "Wygrywasz!",
  "Ти переміг!"
 ],
 "You lost": [
  "Du hast verloren",
  "Vous avez perdu",
  "Du förlorade",
  "Du tapte",
  "Du tabte",
  "Przegrywasz",
  "Ти програв"
 ],
 "Victory": [
  "Sieg",
  "Victoire",
  "Seger",
  "Seier",
  "Sejr",
  "Zwycięstwo",
  "Перемога"
 ],
 "Defeat": [
  "Niederlage",
  "Défaite",
  "Förlust",
  "Tap",
  "Nederlag",
  "Porażka",
  "Поразка"
 ],
 "Draw": [
  "Remis",
  "Match nul",
  "Remi",
  "Remis",
  "Remis",
  "Remis",
  "Нічия"
 ],
 "Result": [
  "Ergebnis",
  "Résultat",
  "Resultat",
  "Resultat",
  "Resultat",
  "Wynik",
  "Результат"
 ],
 "Moves": [
  "Züge",
  "Coups",
  "Drag",
  "Trekk",
  "Træk",
  "Ruchy",
  "Ходи"
 ],
 "moves": [
  "Züge",
  "coups",
  "drag",
  "trekk",
  "træk",
  "ruchy",
  "ходи"
 ],
 "Captures": [
  "Schläge",
  "Captures",
  "Slag",
  "Slag",
  "Slag",
  "Bicia",
  "Захоплення"
 ],
 "Game history": [
  "Spielverlauf",
  "Historique des parties",
  "Partihistorik",
  "Partihistorikk",
  "Partihistorik",
  "Historia partii",
  "Історія партій"
 ],
 "Next game": [
  "Nächstes Spiel",
  "Partie suivante",
  "Nästa spel",
  "Neste spill",
  "Næste spil",
  "Następna gra",
  "Наступна гра"
 ],
 "Saved games": [
  "Gespeicherte Partien",
  "Parties sauvegardées",
  "Sparade partier",
  "Lagrede partier",
  "Gemte partier",
  "Zapisane partie",
  "Збережені партії"
 ],
 "The king escaped": [
  "Der König ist entkommen",
  "Le roi s’est échappé",
  "Kungen flydde",
  "Kongen unnslapp",
  "Kongen undslap",
  "Król uciekł",
  "Король утік"
 ],
 "The king was captured": [
  "Der König wurde gefangen",
  "Le roi a été capturé",
  "Kungen tillfångatogs",
  "Kongen ble fanget",
  "Kongen blev fanget",
  "Król został pojmany",
  "Короля захоплено"
 ],
 "Finish turn": [
  "Zug beenden",
  "Terminer le tour",
  "Avsluta turen",
  "Avslutt turen",
  "Afslut turen",
  "Zakończ turę",
  "Завершити хід"
 ],
 "All": [
  "Alle",
  "Tout",
  "Alla",
  "Alle",
  "Alle",
  "Wszystkie",
  "Усі"
 ],
 "Favorites": [
  "Favoriten",
  "Favoris",
  "Favoriter",
  "Favoritter",
  "Favoritter",
  "Ulubione",
  "Обране"
 ],
 "My": [
  "Meine",
  "Mes jeux",
  "Mina",
  "Mine",
  "Mine",
  "Moje",
  "Мої"
 ],
 "Games": [
  "Spiele",
  "Jeux",
  "Spel",
  "Spill",
  "Spil",
  "Gry",
  "Ігри"
 ],
 "Custom": [
  "Benutzerdefiniert",
  "Personnalisé",
  "Anpassat",
  "Egendefinert",
  "Brugerdefineret",
  "Własne",
  "Власні"
 ],
 "Create game": [
  "Spiel erstellen",
  "Créer une partie",
  "Skapa spel",
  "Opprett spill",
  "Opret spil",
  "Utwórz grę",
  "Створити гру"
 ],
 "Edit game": [
  "Spiel bearbeiten",
  "Modifier le jeu",
  "Redigera spel",
  "Rediger spill",
  "Rediger spil",
  "Edytuj grę",
  "Редагувати гру"
 ],
 "Game name": [
  "Spielname",
  "Nom du jeu",
  "Spelnamn",
  "Spillnavn",
  "Spilnavn",
  "Nazwa gry",
  "Назва гри"
 ],
 "Clear board": [
  "Brett leeren",
  "Vider le plateau",
  "Töm brädet",
  "Tøm brettet",
  "Ryd brættet",
  "Wyczyść planszę",
  "Очистити дошку"
 ],
 "Special squares": [
  "Sonderfelder",
  "Cases spéciales",
  "Specialrutor",
  "Spesialfelt",
  "Specialfelter",
  "Pola specjalne",
  "Особливі клітини"
 ],
 "Throne": [
  "Thron",
  "Trône",
  "Tron",
  "Trone",
  "Trone",
  "Tron",
  "Трон"
 ],
 "Corners": [
  "Ecken",
  "Coins",
  "Hörn",
  "Hjørner",
  "Hjørner",
  "Rogi",
  "Кути"
 ],
 "Commander": [
  "Kommandant",
  "Commandant",
  "Befälhavare",
  "Kommandant",
  "Kommandant",
  "Dowódca",
  "Командир"
 ],
 "Knight": [
  "Ritter",
  "Cavalier",
  "Riddare",
  "Ridder",
  "Ridder",
  "Rycerz",
  "Лицар"
 ],
 "Online": [
  "Online",
  "En ligne",
  "Online",
  "På nett",
  "Online",
  "Online",
  "Онлайн"
 ],
 "Join game": [
  "Spiel beitreten",
  "Rejoindre une partie",
  "Gå med i spel",
  "Bli med i spill",
  "Deltag i spil",
  "Dołącz do gry",
  "Приєднатися до гри"
 ],
 "Active games": [
  "Aktive Partien",
  "Parties actives",
  "Aktiva partier",
  "Aktive partier",
  "Aktive partier",
  "Aktywne gry",
  "Активні ігри"
 ],
 "No active games": [
  "Keine aktiven Partien",
  "Aucune partie active",
  "Inga aktiva partier",
  "Ingen aktive partier",
  "Ingen aktive partier",
  "Brak aktywnych gier",
  "Немає активних ігор"
 ],
 "Choose a game": [
  "Spiel auswählen",
  "Choisir un jeu",
  "Välj spel",
  "Velg spill",
  "Vælg spil",
  "Wybierz grę",
  "Вибрати гру"
 ],
 "Room code": [
  "Raumcode",
  "Code de salle",
  "Rumskod",
  "Romkode",
  "Rumkode",
  "Kod pokoju",
  "Код кімнати"
 ],
 "Copy code": [
  "Code kopieren",
  "Copier le code",
  "Kopiera kod",
  "Kopier kode",
  "Kopiér kode",
  "Kopiuj kod",
  "Копіювати код"
 ],
 "Close room": [
  "Raum schließen",
  "Fermer la salle",
  "Stäng rum",
  "Lukk rom",
  "Luk rum",
  "Zamknij pokój",
  "Закрити кімнату"
 ],
 "Friends": [
  "Freunde",
  "Amis",
  "Vänner",
  "Venner",
  "Venner",
  "Znajomi",
  "Друзі"
 ],
 "Invitations": [
  "Einladungen",
  "Invitations",
  "Inbjudningar",
  "Invitasjoner",
  "Invitationer",
  "Zaproszenia",
  "Запрошення"
 ],
 "Add friend": [
  "Freund hinzufügen",
  "Ajouter un ami",
  "Lägg till vän",
  "Legg til venn",
  "Tilføj ven",
  "Dodaj znajomego",
  "Додати друга"
 ],
 "Player ID": [
  "Spieler-ID",
  "ID du joueur",
  "Spelar-ID",
  "Spiller-ID",
  "Spiller-ID",
  "ID gracza",
  "ID гравця"
 ],
 "Copy ID": [
  "ID kopieren",
  "Copier l’ID",
  "Kopiera ID",
  "Kopier ID",
  "Kopiér ID",
  "Kopiuj ID",
  "Копіювати ID"
 ],
 "Search": [
  "Suchen",
  "Rechercher",
  "Sök",
  "Søk",
  "Søg",
  "Szukaj",
  "Шукати"
 ],
 "Accept": [
  "Annehmen",
  "Accepter",
  "Acceptera",
  "Godta",
  "Acceptér",
  "Akceptuj",
  "Прийняти"
 ],
 "Decline": [
  "Ablehnen",
  "Refuser",
  "Avböj",
  "Avslå",
  "Afslå",
  "Odrzuć",
  "Відхилити"
 ],
 "Play": [
  "Spielen",
  "Jouer",
  "Spela",
  "Spill",
  "Spil",
  "Graj",
  "Грати"
 ],
 "Continue game": [
  "Spiel fortsetzen",
  "Continuer la partie",
  "Fortsätt spelet",
  "Fortsett spillet",
  "Fortsæt spillet",
  "Kontynuuj grę",
  "Продовжити гру"
 ],
 "Resign": [
  "Aufgeben",
  "Abandonner",
  "Ge upp",
  "Gi opp",
  "Giv op",
  "Poddaj się",
  "Здатися"
 ],
 "Connecting…": [
  "Verbindung wird hergestellt…",
  "Connexion…",
  "Ansluter…",
  "Kobler til…",
  "Forbinder…",
  "Łączenie…",
  "Підключення…"
 ],
 "Puzzles": [
  "Aufgaben",
  "Problèmes",
  "Pussel",
  "Oppgaver",
  "Opgaver",
  "Łamigłówki",
  "Головоломки"
 ],
 "Endless puzzles": [
  "Endlose Aufgaben",
  "Problèmes infinis",
  "Oändliga pussel",
  "Uendelige oppgaver",
  "Uendelige opgaver",
  "Nieskończone łamigłówki",
  "Нескінченні головоломки"
 ],
 "Puzzle rating": [
  "Aufgabenwertung",
  "Classement des problèmes",
  "Pusselrating",
  "Oppgaverating",
  "Opgaverating",
  "Ranking łamigłówek",
  "Рейтинг головоломок"
 ],
 "Solve puzzle": [
  "Aufgabe lösen",
  "Résoudre un problème",
  "Lös pussel",
  "Løs oppgave",
  "Løs opgave",
  "Rozwiąż łamigłówkę",
  "Розв’язати задачу"
 ],
 "Continue puzzle": [
  "Aufgabe fortsetzen",
  "Continuer le problème",
  "Fortsätt pusslet",
  "Fortsett oppgaven",
  "Fortsæt opgaven",
  "Kontynuuj łamigłówkę",
  "Продовжити задачу"
 ],
 "Next puzzle": [
  "Nächste Aufgabe",
  "Problème suivant",
  "Nästa pussel",
  "Neste oppgave",
  "Næste opgave",
  "Następna łamigłówka",
  "Наступна задача"
 ],
 "Solved": [
  "Gelöst",
  "Résolu",
  "Löst",
  "Løst",
  "Løst",
  "Rozwiązano",
  "Розв’язано"
 ],
 "Solved!": [
  "Gelöst!",
  "Résolu !",
  "Löst!",
  "Løst!",
  "Løst!",
  "Rozwiązano!",
  "Розв’язано!"
 ],
 "Not solved": [
  "Nicht gelöst",
  "Non résolu",
  "Inte löst",
  "Ikke løst",
  "Ikke løst",
  "Nierozwiązano",
  "Не розв’язано"
 ],
 "Hint": [
  "Hinweis",
  "Indice",
  "Ledtråd",
  "Hint",
  "Tip",
  "Wskazówka",
  "Підказка"
 ],
 "Show solution": [
  "Lösung zeigen",
  "Afficher la solution",
  "Visa lösning",
  "Vis løsning",
  "Vis løsning",
  "Pokaż rozwiązanie",
  "Показати розв’язок"
 ],
 "Try again": [
  "Erneut versuchen",
  "Réessayer",
  "Försök igen",
  "Prøv igjen",
  "Prøv igen",
  "Spróbuj ponownie",
  "Спробувати ще раз"
 ],
 "Skip puzzle": [
  "Aufgabe überspringen",
  "Passer le problème",
  "Hoppa över pussel",
  "Hopp over oppgave",
  "Spring opgave over",
  "Pomiń łamigłówkę",
  "Пропустити задачу"
 ],
 "Capture the king": [
  "König fangen",
  "Capturer le roi",
  "Fånga kungen",
  "Fang kongen",
  "Fang kongen",
  "Pojmij króla",
  "Захопити короля"
 ],
 "Capture a piece": [
  "Figur schlagen",
  "Capturer une pièce",
  "Slå en pjäs",
  "Slå en brikke",
  "Slå en brik",
  "Zbij pionek",
  "Захопити фігуру"
 ],
 "Next": [
  "Weiter",
  "Suivant",
  "Nästa",
  "Neste",
  "Næste",
  "Dalej",
  "Далі"
 ],
 "Previous": [
  "Zurück",
  "Précédent",
  "Föregående",
  "Forrige",
  "Forrige",
  "Poprzedni",
  "Попередній"
 ],
 "Completed": [
  "Abgeschlossen",
  "Terminé",
  "Slutfört",
  "Fullført",
  "Gennemført",
  "Ukończono",
  "Завершено"
 ],
 "Start": [
  "Start",
  "Commencer",
  "Starta",
  "Start",
  "Start",
  "Rozpocznij",
  "Почати"
 ],
 "Finish": [
  "Beenden",
  "Terminer",
  "Avsluta",
  "Avslutt",
  "Afslut",
  "Zakończ",
  "Завершити"
 ],
 "Correct": [
  "Richtig",
  "Correct",
  "Rätt",
  "Riktig",
  "Korrekt",
  "Poprawnie",
  "Правильно"
 ],
 "How to play": [
  "Spielanleitung",
  "Comment jouer",
  "Så spelar du",
  "Slik spiller du",
  "Sådan spiller du",
  "Jak grać",
  "Як грати"
 ],
 "Ireland": [
  "Irland",
  "Irlande",
  "Irland",
  "Irland",
  "Irland",
  "Irlandia",
  "Ірландія"
 ],
 "Lapland": [
  "Lappland",
  "Laponie",
  "Lappland",
  "Lappland",
  "Lapland",
  "Laponia",
  "Лапландія"
 ],
 "Play against": [
  "Spielen gegen",
  "Jouer contre",
  "Spela mot",
  "Spill mot",
  "Spil mod",
  "Graj przeciwko",
  "Грати проти"
 ],
 "Solo game": [
  "Einzelspiel",
  "Partie solo",
  "Enspelarspel",
  "Enspillerspill",
  "Solospil",
  "Gra jednoosobowa",
  "Одиночна гра"
 ],
 "Same device": [
  "Gleiches Gerät",
  "Même appareil",
  "Samma enhet",
  "Samme enhet",
  "Samme enhed",
  "To samo urządzenie",
  "Один пристрій"
 ],
 "Local two-player game": [
  "Lokales Spiel zu zweit",
  "Partie locale à deux",
  "Lokalt spel för två",
  "Lokalt spill for to",
  "Lokalt spil for to",
  "Lokalna gra dwuosobowa",
  "Локальна гра вдвох"
 ],
 "Black wins": [
  "Schwarz gewinnt",
  "Les noirs gagnent",
  "Svart vinner",
  "Svart vinner",
  "Sort vinder",
  "Czarne wygrywają",
  "Чорні перемагають"
 ],
 "White wins": [
  "Weiß gewinnt",
  "Les blancs gagnent",
  "Vit vinner",
  "Hvit vinner",
  "Hvid vinder",
  "Białe wygrywają",
  "Білі перемагають"
 ],
 "Recent games": [
  "Letzte Partien",
  "Parties récentes",
  "Senaste partier",
  "Siste partier",
  "Seneste partier",
  "Ostatnie partie",
  "Останні партії"
 ],
 "No completed games yet": [
  "Noch keine beendeten Partien",
  "Aucune partie terminée",
  "Inga avslutade partier än",
  "Ingen fullførte partier ennå",
  "Ingen afsluttede partier endnu",
  "Brak ukończonych partii",
  "Ще немає завершених ігор"
 ],
 "Players": [
  "Spieler",
  "Joueurs",
  "Spelare",
  "Spillere",
  "Spillere",
  "Gracze",
  "Гравці"
 ],
 "Player 1": [
  "Spieler 1",
  "Joueur 1",
  "Spelare 1",
  "Spiller 1",
  "Spiller 1",
  "Gracz 1",
  "Гравець 1"
 ],
 "Player 2": [
  "Spieler 2",
  "Joueur 2",
  "Spelare 2",
  "Spiller 2",
  "Spiller 2",
  "Gracz 2",
  "Гравець 2"
 ],
 "Edit name": [
  "Namen bearbeiten",
  "Modifier le nom",
  "Redigera namn",
  "Rediger navn",
  "Rediger navn",
  "Edytuj nazwę",
  "Редагувати ім’я"
 ],
 "Switch color": [
  "Farbe wechseln",
  "Changer de couleur",
  "Byt färg",
  "Bytt farge",
  "Skift farve",
  "Zmień kolor",
  "Змінити колір"
 ],
 "Time expired": [
  "Zeit abgelaufen",
  "Temps écoulé",
  "Tiden är slut",
  "Tiden er ute",
  "Tiden er gået",
  "Czas minął",
  "Час вичерпано"
 ],
 "Time remaining": [
  "Verbleibende Zeit",
  "Temps restant",
  "Återstående tid",
  "Gjenværende tid",
  "Resterende tid",
  "Pozostały czas",
  "Залишок часу"
 ],
 "Game paused": [
  "Spiel pausiert",
  "Partie en pause",
  "Spelet pausat",
  "Spillet satt på pause",
  "Spillet sat på pause",
  "Gra wstrzymana",
  "Гру призупинено"
 ],
 "Game log": [
  "Zugliste",
  "Journal de partie",
  "Draglista",
  "Trekkliste",
  "Trækliste",
  "Zapis partii",
  "Журнал партії"
 ],
 "Rematch": [
  "Revanche",
  "Revanche",
  "Revansch",
  "Omspill",
  "Revanche",
  "Rewanż",
  "Реванш"
 ],
 "No saved games": [
  "Keine gespeicherten Partien",
  "Aucune partie sauvegardée",
  "Inga sparade partier",
  "Ingen lagrede partier",
  "Ingen gemte partier",
  "Brak zapisanych partii",
  "Немає збережених партій"
 ],
 "Delete this saved game?": [
  "Diese gespeicherte Partie löschen?",
  "Supprimer cette partie sauvegardée ?",
  "Ta bort det sparade partiet?",
  "Slette det lagrede partiet?",
  "Slet det gemte parti?",
  "Usunąć zapisaną partię?",
  "Видалити збережену партію?"
 ],
 "Casual": [
  "Ungewertet",
  "Non classé",
  "Orankat",
  "Urangert",
  "Urangeret",
  "Bez rankingu",
  "Без рейтингу"
 ],
 "Rated": [
  "Gewertet",
  "Classé",
  "Rankat",
  "Rangert",
  "Rangeret",
  "Rankingowa",
  "Рейтингова"
 ],
 "Archived saved games": [
  "Archivierte Partien",
  "Parties archivées",
  "Arkiverade partier",
  "Arkiverte partier",
  "Arkiverede partier",
  "Zarchiwizowane partie",
  "Архів збережених партій"
 ],
 "Privacy policy": [
  "Datenschutzerklärung",
  "Politique de confidentialité",
  "Integritetspolicy",
  "Personvernerklæring",
  "Privatlivspolitik",
  "Polityka prywatności",
  "Політика конфіденційності"
 ],
 "Terms of use": [
  "Nutzungsbedingungen",
  "Conditions d’utilisation",
  "Användarvillkor",
  "Bruksvilkår",
  "Brugsvilkår",
  "Warunki korzystania",
  "Умови використання"
 ],
 "Variants": [
  "Varianten",
  "Variantes",
  "Varianter",
  "Varianter",
  "Varianter",
  "Warianty",
  "Варіанти"
 ],
 "Offline": [
  "Offline",
  "Hors ligne",
  "Offline",
  "Frakoblet",
  "Offline",
  "Offline",
  "Офлайн"
 ],
 "Before": [
  "Vorher",
  "Avant",
  "Före",
  "Før",
  "Før",
  "Przed",
  "До ходу"
 ],
 "After": [
  "Nachher",
  "Après",
  "Efter",
  "Etter",
  "Efter",
  "Po",
  "Після ходу"
 ],
 "Move": [
  "Zug",
  "Coup",
  "Drag",
  "Trekk",
  "Træk",
  "Ruch",
  "Хід"
 ],
 "Captured": [
  "Geschlagen",
  "Capturé",
  "Slaget",
  "Slått",
  "Slået",
  "Zbito",
  "Захоплено"
 ],
 "Escape with the king": [
  "Mit dem König entkommen",
  "S’échapper avec le roi",
  "Fly med kungen",
  "Unnslipp med kongen",
  "Undslip med kongen",
  "Ucieknij królem",
  "Виведи короля"
 ],
 "Win": [
  "Gewinnen",
  "Gagner",
  "Vinn",
  "Vinn",
  "Vind",
  "Wygraj",
  "Переможи"
 ],
 "Capture at least two pieces": [
  "Mindestens zwei Figuren schlagen",
  "Capturer au moins deux pièces",
  "Slå minst två pjäser",
  "Slå minst to brikker",
  "Slå mindst to brikker",
  "Zbij co najmniej dwa pionki",
  "Захопи щонайменше дві фігури"
 ],
 "Prevent the opponent from winning on their next move": [
  "Verhindere den Sieg des Gegners im nächsten Zug",
  "Empêcher l’adversaire de gagner au prochain coup",
  "Hindra motståndaren från att vinna i nästa drag",
  "Hindre motstanderen i å vinne på neste trekk",
  "Forhindr modstanderen i at vinde i næste træk",
  "Nie pozwól przeciwnikowi wygrać w następnym ruchu",
  "Не дай супернику перемогти наступним ходом"
 ],
 "Your moves": [
  "Deine Züge",
  "Vos coups",
  "Dina drag",
  "Dine trekk",
  "Dine træk",
  "Twoje ruchy",
  "Твої ходи"
 ],
 "Move limit": [
  "Zuglimit",
  "Limite de coups",
  "Draggräns",
  "Trekkgrense",
  "Trækgrænse",
  "Limit ruchów",
  "Ліміт ходів"
 ],
 "Back to puzzles": [
  "Zurück zu den Aufgaben",
  "Retour aux problèmes",
  "Tillbaka till pusslen",
  "Tilbake til oppgavene",
  "Tilbage til opgaverne",
  "Wróć do łamigłówek",
  "До головоломок"
 ],
 "Solved with help": [
  "Mit Hilfe gelöst",
  "Résolu avec aide",
  "Löst med hjälp",
  "Løst med hjelp",
  "Løst med hjælp",
  "Rozwiązano z pomocą",
  "Розв’язано з допомогою"
 ],
 "Solution shown": [
  "Lösung angezeigt",
  "Solution affichée",
  "Lösning visad",
  "Løsning vist",
  "Løsning vist",
  "Pokazano rozwiązanie",
  "Розв’язок показано"
 ],
 "Opponent replies…": [
  "Gegner antwortet…",
  "L’adversaire répond…",
  "Motståndaren svarar…",
  "Motstanderen svarer…",
  "Modstanderen svarer…",
  "Przeciwnik odpowiada…",
  "Суперник відповідає…"
 ],
 "Ranked success": [
  "Erfolgsquote",
  "Taux de réussite classé",
  "Rankad träffsäkerhet",
  "Rangert treffprosent",
  "Rangeret succesrate",
  "Skuteczność rankingowa",
  "Успішність у рейтингу"
 ],
 "Recent results": [
  "Letzte Ergebnisse",
  "Résultats récents",
  "Senaste resultat",
  "Siste resultater",
  "Seneste resultater",
  "Ostatnie wyniki",
  "Останні результати"
 ],
 "With help": [
  "Mit Hilfe",
  "Avec aide",
  "Med hjälp",
  "Med hjelp",
  "Med hjælp",
  "Z pomocą",
  "З допомогою"
 ],
 "Skipped": [
  "Übersprungen",
  "Passé",
  "Överhoppat",
  "Hoppet over",
  "Sprunget over",
  "Pominięto",
  "Пропущено"
 ],
 "All games": [
  "Alle Spiele",
  "Tous les jeux",
  "Alla spel",
  "Alle spill",
  "Alle spil",
  "Wszystkie gry",
  "Усі ігри"
 ],
 "Practice · unrated": [
  "Training · ungewertet",
  "Entraînement · non classé",
  "Träning · orankat",
  "Trening · urangert",
  "Træning · urangeret",
  "Trening · bez rankingu",
  "Тренування · без рейтингу"
 ],
 "in one move": [
  "in einem Zug",
  "en un coup",
  "på ett drag",
  "på ett trekk",
  "på ét træk",
  "w jednym ruchu",
  "за один хід"
 ],
 "within {n} of your moves": [
  "innerhalb von {n} eigenen Zügen",
  "en {n} de vos coups maximum",
  "inom {n} egna drag",
  "innen {n} egne trekk",
  "inden for {n} egne træk",
  "w maks. {n} własnych ruchach",
  "за {n} своїх ходи"
 ],
 "Prevent defeat for {n} of your moves": [
  "Verhindere eine Niederlage für {n} eigene Züge",
  "Éviter la défaite pendant {n} de vos coups",
  "Undvik förlust under {n} egna drag",
  "Unngå tap i {n} egne trekk",
  "Undgå nederlag i {n} egne træk",
  "Uniknij porażki przez {n} własnych ruchów",
  "Не програй протягом {n} своїх ходів"
 ],
 "Capture {target} enemy pieces within {n} of your moves": [
  "Schlage {target} gegnerische Figuren in höchstens {n} eigenen Zügen",
  "Capturer {target} pièces adverses en {n} de vos coups maximum",
  "Slå {target} motståndarpjäser inom {n} egna drag",
  "Slå {target} motstanderbrikker innen {n} egne trekk",
  "Slå {target} modstanderbrikker inden for {n} egne træk",
  "Zbij {target} pionków przeciwnika w maks. {n} własnych ruchach",
  "Захопи фігури суперника: {target} за {n} своїх ходи"
 ],
 "Select the highlighted piece.": [
  "Wähle die markierte Figur.",
  "Sélectionnez la pièce indiquée.",
  "Välj den markerade pjäsen.",
  "Velg den markerte brikken.",
  "Vælg den markerede brik.",
  "Wybierz zaznaczony pionek.",
  "Вибери позначену фігуру."
 ],
 "Move to the highlighted square.": [
  "Ziehe auf das markierte Feld.",
  "Déplacez-la vers la case indiquée.",
  "Flytta till den markerade rutan.",
  "Flytt til det markerte feltet.",
  "Flyt til det markerede felt.",
  "Przesuń na zaznaczone pole.",
  "Перемісти на позначену клітину."
 ],
 "Choose a piece.": [
  "Wähle eine Figur.",
  "Choisissez une pièce.",
  "Välj en pjäs.",
  "Velg en brikke.",
  "Vælg en brik.",
  "Wybierz pionek.",
  "Вибери фігуру."
 ],
 "That move is not allowed.": [
  "Dieser Zug ist nicht erlaubt.",
  "Ce coup n’est pas autorisé.",
  "Det draget är inte tillåtet.",
  "Det trekket er ikke tillatt.",
  "Det træk er ikke tilladt.",
  "Ten ruch jest niedozwolony.",
  "Цей хід заборонений."
 ],
 "Try the highlighted move.": [
  "Probiere den markierten Zug.",
  "Essayez le coup indiqué.",
  "Prova det markerade draget.",
  "Prøv det markerte trekket.",
  "Prøv det markerede træk.",
  "Spróbuj zaznaczonego ruchu.",
  "Спробуй позначений хід."
 ],
 "Try another move.": [
  "Probiere einen anderen Zug.",
  "Essayez un autre coup.",
  "Prova ett annat drag.",
  "Prøv et annet trekk.",
  "Prøv et andet træk.",
  "Spróbuj innego ruchu.",
  "Спробуй інший хід."
 ],
 "Tutorial completed": [
  "Tutorial abgeschlossen",
  "Tutoriel terminé",
  "Handledning slutförd",
  "Veiledning fullført",
  "Vejledning gennemført",
  "Samouczek ukończony",
  "Навчання пройдено"
 ],
 "Continue with the same piece.": [
  "Ziehe mit derselben Figur weiter.",
  "Continuez avec la même pièce.",
  "Fortsätt med samma pjäs.",
  "Fortsett med samme brikke.",
  "Fortsæt med samme brik.",
  "Kontynuuj tym samym pionkiem.",
  "Продовжуй тією самою фігурою."
 ],
 "Continue tutorial": [
  "Tutorial fortsetzen",
  "Continuer le tutoriel",
  "Fortsätt handledningen",
  "Fortsett veiledningen",
  "Fortsæt vejledningen",
  "Kontynuuj samouczek",
  "Продовжити навчання"
 ],
 "Restart tutorial": [
  "Tutorial neu starten",
  "Recommencer le tutoriel",
  "Starta om handledningen",
  "Start veiledningen på nytt",
  "Start vejledningen forfra",
  "Zacznij samouczek od nowa",
  "Почати навчання заново"
 ],
 "Exit tutorial": [
  "Tutorial verlassen",
  "Quitter le tutoriel",
  "Avsluta handledningen",
  "Avslutt veiledningen",
  "Afslut vejledningen",
  "Wyjdź z samouczka",
  "Вийти з навчання"
 ],
 "Back to games": [
  "Zurück zu den Spielen",
  "Retour aux jeux",
  "Tillbaka till spelen",
  "Tilbake til spillene",
  "Tilbage til spillene",
  "Wróć do gier",
  "До ігор"
 ],
 "1 · The game": [
  "1 · Das Spiel",
  "1 · Le jeu",
  "1 · Spelet",
  "1 · Spillet",
  "1 · Spillet",
  "1 · Gra",
  "1 · Гра"
 ],
 "2 · Movement": [
  "2 · Bewegung",
  "2 · Déplacements",
  "2 · Förflyttning",
  "2 · Bevegelse",
  "2 · Bevægelse",
  "2 · Ruch",
  "2 · Переміщення"
 ],
 "3 · Capture": [
  "3 · Schlagen",
  "3 · Capture",
  "3 · Slag",
  "3 · Slag",
  "3 · Slag",
  "3 · Bicie",
  "3 · Захоплення"
 ],
 "4 · Winning": [
  "4 · Sieg",
  "4 · Victoire",
  "4 · Vinst",
  "4 · Seier",
  "4 · Sejr",
  "4 · Zwycięstwo",
  "4 · Перемога"
 ],
 "5 · Variant rules": [
  "5 · Variantenregeln",
  "5 · Règles des variantes",
  "5 · Variantregler",
  "5 · Variantregler",
  "5 · Variantregler",
  "5 · Zasady wariantów",
  "5 · Правила варіантів"
 ],
 "8 · Practice": [
  "8 · Übung",
  "8 · Entraînement",
  "8 · Övning",
  "8 · Øvelse",
  "8 · Øvelse",
  "8 · Ćwiczenia",
  "8 · Практика"
 ],
 "Captured pieces are removed from the game.": [
  "Geschlagene Figuren werden entfernt.",
  "Les pièces capturées sont retirées du jeu.",
  "Slagna pjäser tas bort från spelet.",
  "Slåtte brikker fjernes fra spillet.",
  "Slåede brikker fjernes fra spillet.",
  "Zbite pionki usuwa się z gry.",
  "Захоплені фігури знімаються з гри."
 ],
 "1 piece removed": [
  "1 Figur entfernt",
  "1 pièce retirée",
  "1 pjäs borttagen",
  "1 brikke fjernet",
  "1 brik fjernet",
  "Usunięto 1 pionek",
  "Знято 1 фігуру"
 ],
 "Pieces removed: ": [
  "Entfernte Figuren: ",
  "Pièces retirées : ",
  "Borttagna pjäser: ",
  "Fjernede brikker: ",
  "Fjernede brikker: ",
  "Usunięte pionki: ",
  "Зняті фігури: "
 ],
 "You can now play a game. Variant rules are available from the question mark.": [
  "Du kannst jetzt spielen. Die Variantenregeln findest du beim Fragezeichen.",
  "Vous pouvez maintenant jouer. Les règles des variantes sont accessibles via le point d’interrogation.",
  "Nu kan du spela. Variantregler finns vid frågetecknet.",
  "Nå kan du spille. Variantreglene finnes ved spørsmålstegnet.",
  "Nu kan du spille. Variantreglerne findes ved spørgsmålstegnet.",
  "Możesz już zagrać. Zasady wariantów znajdziesz pod znakiem zapytania.",
  "Тепер можна грати. Правила варіантів доступні за знаком питання."
 ],
 "Play with a friend": [
  "Mit einem Freund spielen",
  "Jouer avec un ami",
  "Spela med en vän",
  "Spill med en venn",
  "Spil med en ven",
  "Graj ze znajomym",
  "Грати з другом"
 ],
 "Create a private room or join a friend.": [
  "Erstelle einen privaten Raum oder tritt einem Freund bei.",
  "Créez une salle privée ou rejoignez un ami.",
  "Skapa ett privat rum eller anslut till en vän.",
  "Opprett et privat rom eller bli med en venn.",
  "Opret et privat rum eller slut dig til en ven.",
  "Utwórz prywatny pokój lub dołącz do znajomego.",
  "Створи приватну кімнату або приєднайся до друга."
 ],
 "Online room": [
  "Online-Raum",
  "Salle en ligne",
  "Onlinerum",
  "Nettrom",
  "Onlinerum",
  "Pokój online",
  "Онлайн-кімната"
 ],
 "Enter your friend’s room code": [
  "Raumcode deines Freundes eingeben",
  "Saisissez le code de salle de votre ami",
  "Ange din väns rumskod",
  "Skriv inn vennens romkode",
  "Indtast din vens rumkode",
  "Wpisz kod pokoju znajomego",
  "Введи код кімнати друга"
 ],
 "Invite friend": [
  "Freund einladen",
  "Inviter un ami",
  "Bjud in vän",
  "Inviter venn",
  "Invitér ven",
  "Zaproś znajomego",
  "Запросити друга"
 ],
 "Paste code": [
  "Code einfügen",
  "Coller le code",
  "Klistra in kod",
  "Lim inn kode",
  "Indsæt kode",
  "Wklej kod",
  "Вставити код"
 ],
 "Waiting for a friend…": [
  "Warte auf einen Freund…",
  "En attente d’un ami…",
  "Väntar på en vän…",
  "Venter på en venn…",
  "Venter på en ven…",
  "Oczekiwanie na znajomego…",
  "Очікування друга…"
 ],
 "Friend connected": [
  "Freund verbunden",
  "Ami connecté",
  "Vän ansluten",
  "Venn tilkoblet",
  "Ven tilsluttet",
  "Znajomy połączony",
  "Друг підключився"
 ],
 "invites you to play": [
  "lädt dich zum Spielen ein",
  "vous invite à jouer",
  "bjuder in dig att spela",
  "inviterer deg til å spille",
  "inviterer dig til at spille",
  "zaprasza cię do gry",
  "запрошує тебе грати"
 ],
 "Current room": [
  "Aktueller Raum",
  "Salle actuelle",
  "Aktuellt rum",
  "Nåværende rom",
  "Aktuelt rum",
  "Bieżący pokój",
  "Поточна кімната"
 ],
 "Open room": [
  "Raum öffnen",
  "Ouvrir la salle",
  "Öppna rum",
  "Åpne rom",
  "Åbn rum",
  "Otwórz pokój",
  "Відкрити кімнату"
 ],
 "Could not connect. Try again.": [
  "Verbindung fehlgeschlagen. Versuche es erneut.",
  "Connexion impossible. Réessayez.",
  "Kunde inte ansluta. Försök igen.",
  "Kunne ikke koble til. Prøv igjen.",
  "Kunne ikke oprette forbindelse. Prøv igen.",
  "Nie udało się połączyć. Spróbuj ponownie.",
  "Не вдалося підключитися. Спробуй знову."
 ],
 "Enter a six-character code.": [
  "Gib einen sechsstelligen Code ein.",
  "Saisissez un code de six caractères.",
  "Ange en kod med sex tecken.",
  "Skriv inn en kode på seks tegn.",
  "Indtast en kode på seks tegn.",
  "Wpisz kod składający się z sześciu znaków.",
  "Введи код із шести символів."
 ],
 "Room not available or expired.": [
  "Raum nicht verfügbar oder abgelaufen.",
  "Salle indisponible ou expirée.",
  "Rummet är otillgängligt eller har gått ut.",
  "Rommet er utilgjengelig eller utløpt.",
  "Rummet er utilgængeligt eller udløbet.",
  "Pokój niedostępny lub wygasł.",
  "Кімната недоступна або термін дії минув."
 ],
 "Too many attempts. Try again in a minute.": [
  "Zu viele Versuche. Versuche es in einer Minute erneut.",
  "Trop de tentatives. Réessayez dans une minute.",
  "För många försök. Försök igen om en minut.",
  "For mange forsøk. Prøv igjen om ett minutt.",
  "For mange forsøg. Prøv igen om et minut.",
  "Za dużo prób. Spróbuj za minutę.",
  "Забагато спроб. Спробуй за хвилину."
 ],
 "You already have an active room.": [
  "Du hast bereits einen aktiven Raum.",
  "Vous avez déjà une salle active.",
  "Du har redan ett aktivt rum.",
  "Du har allerede et aktivt rom.",
  "Du har allerede et aktivt rum.",
  "Masz już aktywny pokój.",
  "У тебе вже є активна кімната."
 ],
 "Online sign-in unavailable. Try again later.": [
  "Online-Anmeldung nicht verfügbar. Versuche es später.",
  "Connexion en ligne indisponible. Réessayez plus tard.",
  "Onlineinloggning är inte tillgänglig. Försök senare.",
  "Nettpålogging er utilgjengelig. Prøv senere.",
  "Online-login er ikke tilgængeligt. Prøv senere.",
  "Logowanie online niedostępne. Spróbuj później.",
  "Онлайн-вхід недоступний. Спробуй пізніше."
 ],
 "The room has closed or expired.": [
  "Der Raum wurde geschlossen oder ist abgelaufen.",
  "La salle est fermée ou expirée.",
  "Rummet har stängts eller gått ut.",
  "Rommet er stengt eller utløpt.",
  "Rummet er lukket eller udløbet.",
  "Pokój zamknięto lub wygasł.",
  "Кімнату закрито або термін дії минув."
 ],
 "Code copied": [
  "Code kopiert",
  "Code copié",
  "Kod kopierad",
  "Kode kopiert",
  "Kode kopieret",
  "Skopiowano kod",
  "Код скопійовано"
 ],
 "Copy the code manually.": [
  "Kopiere den Code manuell.",
  "Copiez le code manuellement.",
  "Kopiera koden manuellt.",
  "Kopier koden manuelt.",
  "Kopiér koden manuelt.",
  "Skopiuj kod ręcznie.",
  "Скопіюй код вручну."
 ],
 "Close this room for both players?": [
  "Raum für beide Spieler schließen?",
  "Fermer la salle pour les deux joueurs ?",
  "Stäng rummet för båda spelarna?",
  "Lukk rommet for begge spillerne?",
  "Luk rummet for begge spillere?",
  "Zamknąć pokój dla obu graczy?",
  "Закрити кімнату для обох гравців?"
 ],
 "Waiting rooms expire after 30 minutes.": [
  "Warteräume laufen nach 30 Minuten ab.",
  "Les salles d’attente expirent après 30 minutes.",
  "Väntrum upphör efter 30 minuter.",
  "Venterom utløper etter 30 minutter.",
  "Venterum udløber efter 30 minutter.",
  "Pokoje oczekiwania wygasają po 30 minutach.",
  "Кімнати очікування закриваються через 30 хвилин."
 ],
 "Friend": [
  "Freund",
  "Ami",
  "Vän",
  "Venn",
  "Ven",
  "Znajomy",
  "Друг"
 ],
 "Create room": [
  "Raum erstellen",
  "Créer une salle",
  "Skapa rum",
  "Opprett rom",
  "Opret rum",
  "Utwórz pokój",
  "Створити кімнату"
 ],
 "Private · unrated": [
  "Privat · ungewertet",
  "Privé · non classé",
  "Privat · orankat",
  "Privat · urangert",
  "Privat · urangeret",
  "Prywatna · bez rankingu",
  "Приватна · без рейтингу"
 ],
 "Retry": [
  "Erneut versuchen",
  "Réessayer",
  "Försök igen",
  "Prøv igjen",
  "Prøv igen",
  "Spróbuj ponownie",
  "Спробувати знову"
 ],
 "Online game": [
  "Online-Partie",
  "Partie en ligne",
  "Onlineparti",
  "Nettparti",
  "Onlineparti",
  "Gra online",
  "Онлайн-гра"
 ],
 "Sending move…": [
  "Zug wird gesendet…",
  "Envoi du coup…",
  "Skickar drag…",
  "Sender trekk…",
  "Sender træk…",
  "Wysyłanie ruchu…",
  "Надсилання ходу…"
 ],
 "Resign this game?": [
  "Diese Partie aufgeben?",
  "Abandonner cette partie ?",
  "Ge upp partiet?",
  "Gi opp partiet?",
  "Giv op partiet?",
  "Poddać tę partię?",
  "Здатися в цій партії?"
 ],
 "Leave game": [
  "Spiel verlassen",
  "Quitter la partie",
  "Lämna spelet",
  "Forlat spillet",
  "Forlad spillet",
  "Opuść grę",
  "Вийти з гри"
 ],
 "Game updated. Try the move again.": [
  "Partie aktualisiert. Versuche den Zug erneut.",
  "Partie actualisée. Réessayez le coup.",
  "Partiet uppdaterades. Försök dra igen.",
  "Partiet er oppdatert. Prøv trekket igjen.",
  "Partiet er opdateret. Prøv trækket igen.",
  "Partia zaktualizowana. Powtórz ruch.",
  "Партію оновлено. Повтори хід."
 ],
 "Illegal move.": [
  "Ungültiger Zug.",
  "Coup interdit.",
  "Otillåtet drag.",
  "Ulovlig trekk.",
  "Ulovligt træk.",
  "Niedozwolony ruch.",
  "Недозволений хід."
 ],
 "Opponent resigned or you resigned.": [
  "Du oder dein Gegner hat aufgegeben.",
  "Vous ou votre adversaire avez abandonné.",
  "Du eller motståndaren gav upp.",
  "Du eller motstanderen ga opp.",
  "Du eller modstanderen gav op.",
  "Ty lub przeciwnik poddaliście partię.",
  "Ти або суперник здалися."
 ],
 "Back to online": [
  "Zurück zu Online",
  "Retour au jeu en ligne",
  "Tillbaka till online",
  "Tilbake til nettspill",
  "Tilbage til online",
  "Wróć do trybu online",
  "До онлайн-ігор"
 ],
 "Reconnecting…": [
  "Verbindung wird wiederhergestellt…",
  "Reconnexion…",
  "Återansluter…",
  "Kobler til på nytt…",
  "Genopretter forbindelse…",
  "Ponowne łączenie…",
  "Повторне підключення…"
 ],
 "Back to lobby": [
  "Zurück zur Lobby",
  "Retour au salon",
  "Tillbaka till lobbyn",
  "Tilbake til lobbyen",
  "Tilbage til lobbyen",
  "Wróć do lobby",
  "До лобі"
 ],
 "View result": [
  "Ergebnis ansehen",
  "Voir le résultat",
  "Visa resultat",
  "Vis resultat",
  "Vis resultat",
  "Zobacz wynik",
  "Переглянути результат"
 ],
 "Time ran out": [
  "Zeit abgelaufen",
  "Temps écoulé",
  "Tiden tog slut",
  "Tiden gikk ut",
  "Tiden løb ud",
  "Czas minął",
  "Час вичерпано"
 ],
 "No completed games yet.": [
  "Noch keine beendeten Partien.",
  "Aucune partie terminée.",
  "Inga avslutade partier än.",
  "Ingen fullførte partier ennå.",
  "Ingen afsluttede partier endnu.",
  "Brak ukończonych partii.",
  "Ще немає завершених ігор."
 ],
 "Load more": [
  "Mehr laden",
  "Charger plus",
  "Ladda fler",
  "Last inn flere",
  "Indlæs flere",
  "Wczytaj więcej",
  "Завантажити ще"
 ],
 "Play again": [
  "Erneut spielen",
  "Rejouer",
  "Spela igen",
  "Spill igjen",
  "Spil igen",
  "Zagraj ponownie",
  "Грати знову"
 ],
 "Invitation sent": [
  "Einladung gesendet",
  "Invitation envoyée",
  "Inbjudan skickad",
  "Invitasjon sendt",
  "Invitation sendt",
  "Zaproszenie wysłane",
  "Запрошення надіслано"
 ],
 "invites you to play again": [
  "lädt dich zu einer weiteren Partie ein",
  "vous invite à rejouer",
  "bjuder in dig att spela igen",
  "inviterer deg til å spille igjen",
  "inviterer dig til at spille igen",
  "zaprasza cię do ponownej gry",
  "запрошує тебе грати знову"
 ],
 "Cancel invitation": [
  "Einladung zurückziehen",
  "Annuler l’invitation",
  "Avbryt inbjudan",
  "Avbryt invitasjon",
  "Annuller invitation",
  "Anuluj zaproszenie",
  "Скасувати запрошення"
 ],
 "Invitation declined": [
  "Einladung abgelehnt",
  "Invitation refusée",
  "Inbjudan avböjd",
  "Invitasjon avslått",
  "Invitation afslået",
  "Zaproszenie odrzucone",
  "Запрошення відхилено"
 ],
 "Invitation cancelled": [
  "Einladung zurückgezogen",
  "Invitation annulée",
  "Inbjudan avbruten",
  "Invitasjon avbrutt",
  "Invitation annulleret",
  "Zaproszenie anulowane",
  "Запрошення скасовано"
 ],
 "Invitation expired": [
  "Einladung abgelaufen",
  "Invitation expirée",
  "Inbjudan har gått ut",
  "Invitasjon utløpt",
  "Invitation udløbet",
  "Zaproszenie wygasło",
  "Термін запрошення минув"
 ],
 "Invitation is no longer available.": [
  "Einladung nicht mehr verfügbar.",
  "L’invitation n’est plus disponible.",
  "Inbjudan är inte längre tillgänglig.",
  "Invitasjonen er ikke lenger tilgjengelig.",
  "Invitationen er ikke længere tilgængelig.",
  "Zaproszenie nie jest już dostępne.",
  "Запрошення більше недоступне."
 ],
 "You already have a pending invitation.": [
  "Du hast bereits eine offene Einladung.",
  "Vous avez déjà une invitation en attente.",
  "Du har redan en väntande inbjudan.",
  "Du har allerede en ventende invitasjon.",
  "Du har allerede en afventende invitation.",
  "Masz już oczekujące zaproszenie.",
  "У тебе вже є запрошення в очікуванні."
 ],
 "Replay": [
  "Wiedergabe",
  "Rejouer",
  "Spela upp",
  "Spill av",
  "Afspil",
  "Powtórka",
  "Повтор"
 ],
 "Final position": [
  "Endstellung",
  "Position finale",
  "Slutställning",
  "Sluttstilling",
  "Slutstilling",
  "Pozycja końcowa",
  "Кінцева позиція"
 ],
 "One of the players already has an active game.": [
  "Einer der Spieler hat bereits eine aktive Partie.",
  "L’un des joueurs a déjà une partie active.",
  "En av spelarna har redan ett aktivt parti.",
  "En av spillerne har allerede et aktivt parti.",
  "En af spillerne har allerede et aktivt parti.",
  "Jeden z graczy ma już aktywną partię.",
  "Один із гравців уже має активну партію."
 ],
 "Close room?": [
  "Raum schließen?",
  "Fermer la salle ?",
  "Stäng rum?",
  "Lukk rom?",
  "Luk rum?",
  "Zamknąć pokój?",
  "Закрити кімнату?"
 ],
 "Your friend will no longer be able to join this room.": [
  "Dein Freund kann diesem Raum nicht mehr beitreten.",
  "Votre ami ne pourra plus rejoindre cette salle.",
  "Din vän kan inte längre ansluta till rummet.",
  "Vennen din kan ikke lenger bli med i rommet.",
  "Din ven kan ikke længere deltage i rummet.",
  "Znajomy nie będzie mógł dołączyć do pokoju.",
  "Друг більше не зможе приєднатися до кімнати."
 ],
 "Show ID": [
  "ID anzeigen",
  "Afficher l’ID",
  "Visa ID",
  "Vis ID",
  "Vis ID",
  "Pokaż ID",
  "Показати ID"
 ],
 "Enter player ID": [
  "Spieler-ID eingeben",
  "Saisissez l’ID du joueur",
  "Ange spelar-ID",
  "Skriv inn spiller-ID",
  "Indtast spiller-ID",
  "Wpisz ID gracza",
  "Введи ID гравця"
 ],
 "Send request": [
  "Anfrage senden",
  "Envoyer la demande",
  "Skicka förfrågan",
  "Send forespørsel",
  "Send anmodning",
  "Wyślij zaproszenie",
  "Надіслати запит"
 ],
 "Friend request sent": [
  "Freundschaftsanfrage gesendet",
  "Demande d’amitié envoyée",
  "Vänförfrågan skickad",
  "Venneforespørsel sendt",
  "Venneanmodning sendt",
  "Zaproszenie do znajomych wysłane",
  "Запит у друзі надіслано"
 ],
 "wants to add you as a friend": [
  "möchte dich als Freund hinzufügen",
  "souhaite vous ajouter comme ami",
  "vill lägga till dig som vän",
  "vil legge deg til som venn",
  "vil tilføje dig som ven",
  "chce dodać cię do znajomych",
  "хоче додати тебе в друзі"
 ],
 "Friend request pending": [
  "Freundschaftsanfrage offen",
  "Demande d’amitié en attente",
  "Vänförfrågan väntar",
  "Venneforespørsel venter",
  "Venneanmodning afventer",
  "Oczekujące zaproszenie",
  "Запит у друзі в очікуванні"
 ],
 "No friends yet.": [
  "Noch keine Freunde.",
  "Aucun ami pour le moment.",
  "Inga vänner än.",
  "Ingen venner ennå.",
  "Ingen venner endnu.",
  "Brak znajomych.",
  "Ще немає друзів."
 ],
 "No invitations yet.": [
  "Noch keine Einladungen.",
  "Aucune invitation.",
  "Inga inbjudningar än.",
  "Ingen invitasjoner ennå.",
  "Ingen invitationer endnu.",
  "Brak zaproszeń.",
  "Ще немає запрошень."
 ],
 "Received": [
  "Erhalten",
  "Reçues",
  "Mottagna",
  "Mottatt",
  "Modtaget",
  "Otrzymane",
  "Отримані"
 ],
 "Sent": [
  "Gesendet",
  "Envoyées",
  "Skickade",
  "Sendt",
  "Sendt",
  "Wysłane",
  "Надіслані"
 ],
 "Recent": [
  "Zuletzt",
  "Récent",
  "Senaste",
  "Nylige",
  "Seneste",
  "Ostatnie",
  "Нещодавні"
 ],
 "Invite to play": [
  "Zum Spielen einladen",
  "Inviter à jouer",
  "Bjud in att spela",
  "Inviter til spill",
  "Invitér til spil",
  "Zaproś do gry",
  "Запросити до гри"
 ],
 "Remove friend": [
  "Freund entfernen",
  "Supprimer l’ami",
  "Ta bort vän",
  "Fjern venn",
  "Fjern ven",
  "Usuń znajomego",
  "Видалити друга"
 ],
 "Remove this friend?": [
  "Diesen Freund entfernen?",
  "Supprimer cet ami ?",
  "Ta bort den här vännen?",
  "Fjerne denne vennen?",
  "Fjern denne ven?",
  "Usunąć tego znajomego?",
  "Видалити цього друга?"
 ],
 "Enter a valid player ID.": [
  "Gib eine gültige Spieler-ID ein.",
  "Saisissez un ID de joueur valide.",
  "Ange ett giltigt spelar-ID.",
  "Skriv inn en gyldig spiller-ID.",
  "Indtast et gyldigt spiller-ID.",
  "Wpisz prawidłowe ID gracza.",
  "Введи дійсний ID гравця."
 ],
 "Player not found.": [
  "Spieler nicht gefunden.",
  "Joueur introuvable.",
  "Spelaren hittades inte.",
  "Fant ikke spilleren.",
  "Spilleren blev ikke fundet.",
  "Nie znaleziono gracza.",
  "Гравця не знайдено."
 ],
 "This is your own ID.": [
  "Das ist deine eigene ID.",
  "C’est votre propre ID.",
  "Det är ditt eget ID.",
  "Dette er din egen ID.",
  "Dette er dit eget ID.",
  "To twoje własne ID.",
  "Це твій власний ID."
 ],
 "Friend request is no longer available.": [
  "Freundschaftsanfrage nicht mehr verfügbar.",
  "La demande d’amitié n’est plus disponible.",
  "Vänförfrågan är inte längre tillgänglig.",
  "Venneforespørselen er ikke lenger tilgjengelig.",
  "Venneanmodningen er ikke længere tilgængelig.",
  "Zaproszenie nie jest już dostępne.",
  "Запит у друзі більше недоступний."
 ],
 "Friend list is full.": [
  "Freundesliste ist voll.",
  "La liste d’amis est pleine.",
  "Vänlistan är full.",
  "Vennelisten er full.",
  "Vennelisten er fuld.",
  "Lista znajomych jest pełna.",
  "Список друзів заповнений."
 ],
 "Accepted": [
  "Angenommen",
  "Acceptée",
  "Accepterad",
  "Godtatt",
  "Accepteret",
  "Zaakceptowano",
  "Прийнято"
 ],
 "Could not load ID.": [
  "ID konnte nicht geladen werden.",
  "Impossible de charger l’ID.",
  "Kunde inte läsa in ID.",
  "Kunne ikke laste ID.",
  "Kunne ikke indlæse ID.",
  "Nie udało się wczytać ID.",
  "Не вдалося завантажити ID."
 ],
 "Name or six-digit ID": [
  "Name oder sechsstellige ID",
  "Nom ou ID à six chiffres",
  "Namn eller sexsiffrigt ID",
  "Navn eller sekssifret ID",
  "Navn eller sekscifret ID",
  "Nazwa lub sześciocyfrowe ID",
  "Ім’я або шестизначний ID"
 ],
 "Link Google to add friends.": [
  "Verbinde Google, um Freunde hinzuzufügen.",
  "Associez Google pour ajouter des amis.",
  "Koppla Google för att lägga till vänner.",
  "Koble til Google for å legge til venner.",
  "Tilknyt Google for at tilføje venner.",
  "Połącz Google, aby dodawać znajomych.",
  "Під’єднай Google, щоб додавати друзів."
 ],
 "This player has not linked Google.": [
  "Dieser Spieler hat Google nicht verbunden.",
  "Ce joueur n’a pas associé Google.",
  "Spelaren har inte kopplat Google.",
  "Spilleren har ikke koblet til Google.",
  "Spilleren har ikke tilknyttet Google.",
  "Ten gracz nie połączył Google.",
  "Цей гравець не під’єднав Google."
 ],
 "No matching players.": [
  "Keine passenden Spieler.",
  "Aucun joueur correspondant.",
  "Inga matchande spelare.",
  "Ingen spillere funnet.",
  "Ingen matchende spillere.",
  "Brak pasujących graczy.",
  "Гравців не знайдено."
 ],
 "Link account": [
  "Konto verbinden",
  "Associer le compte",
  "Koppla konto",
  "Koble til konto",
  "Tilknyt konto",
  "Połącz konto",
  "Під’єднати обліковий запис"
 ],
 "Template": [
  "Vorlage",
  "Modèle",
  "Mall",
  "Mal",
  "Skabelon",
  "Szablon",
  "Шаблон"
 ],
 "None": [
  "Keine",
  "Aucun",
  "Ingen",
  "Ingen",
  "Ingen",
  "Brak",
  "Немає"
 ],
 "Initial position": [
  "Ausgangsstellung",
  "Position initiale",
  "Startposition",
  "Startposisjon",
  "Startposition",
  "Pozycja początkowa",
  "Початкова позиція"
 ],
 "Empty": [
  "Leer",
  "Vide",
  "Tom",
  "Tom",
  "Tom",
  "Puste",
  "Порожньо"
 ],
 "Attacker": [
  "Angreifer",
  "Attaquant",
  "Angripare",
  "Angriper",
  "Angriber",
  "Atakujący",
  "Нападник"
 ],
 "Defender": [
  "Verteidiger",
  "Défenseur",
  "Försvarare",
  "Forsvarer",
  "Forsvarer",
  "Obrońca",
  "Захисник"
 ],
 "First move": [
  "Erster Zug",
  "Premier coup",
  "Första draget",
  "Første trekk",
  "Første træk",
  "Pierwszy ruch",
  "Перший хід"
 ],
 "King escape": [
  "Königsflucht",
  "Fuite du roi",
  "Kungens flykt",
  "Kongens flukt",
  "Kongens flugt",
  "Ucieczka króla",
  "Побіг короля"
 ],
 "Any edge": [
  "Beliebiger Rand",
  "N’importe quel bord",
  "Valfri kant",
  "Valgfri kant",
  "Vilkårlig kant",
  "Dowolna krawędź",
  "Будь-який край"
 ],
 "King movement": [
  "Königsbewegung",
  "Déplacement du roi",
  "Kungens drag",
  "Kongens trekk",
  "Kongens træk",
  "Ruch króla",
  "Рух короля"
 ],
 "Any distance": [
  "Beliebige Entfernung",
  "Toute distance",
  "Valfritt avstånd",
  "Valgfri avstand",
  "Vilkårlig afstand",
  "Dowolny dystans",
  "Будь-яка відстань"
 ],
 "One square": [
  "Ein Feld",
  "Une case",
  "En ruta",
  "Ett felt",
  "Ét felt",
  "Jedno pole",
  "Одна клітина"
 ],
 "King capture": [
  "König fangen",
  "Capture du roi",
  "Fånga kungen",
  "Fang kongen",
  "Fang kongen",
  "Pojmanie króla",
  "Захоплення короля"
 ],
 "Two sides": [
  "Zwei Seiten",
  "Deux côtés",
  "Två sidor",
  "To sider",
  "To sider",
  "Dwie strony",
  "Два боки"
 ],
 "Four sides": [
  "Vier Seiten",
  "Quatre côtés",
  "Fyra sidor",
  "Fire sider",
  "Fire sider",
  "Cztery strony",
  "Чотири боки"
 ],
 "Four sides / edge counts": [
  "Vier Seiten / Rand zählt",
  "Quatre côtés / bord compris",
  "Fyra sidor / kanten räknas",
  "Fire sider / kanten teller",
  "Fire sider / kanten tæller",
  "Cztery strony / krawędź się liczy",
  "Чотири боки / край враховується"
 ],
 "Restricted corners": [
  "Beschränkte Ecken",
  "Coins réservés",
  "Begränsade hörn",
  "Begrensede hjørner",
  "Begrænsede hjørner",
  "Zastrzeżone rogi",
  "Особливі кути"
 ],
 "Encirclement victory": [
  "Sieg durch Umzingelung",
  "Victoire par encerclement",
  "Vinst genom omringning",
  "Seier ved omringing",
  "Sejr ved omringning",
  "Zwycięstwo przez okrążenie",
  "Перемога оточенням"
 ],
 "Trapped lone king loses": [
  "Eingeschlossener einzelner König verliert",
  "Le roi isolé et bloqué perd",
  "Instängd ensam kung förlorar",
  "Innestengt enslig konge taper",
  "Indespærret enlig konge taber",
  "Uwięziony samotny król przegrywa",
  "Заблокований самотній король програє"
 ],
 "Shieldwall": [
  "Schildwall",
  "Mur de boucliers",
  "Sköldmur",
  "Skjoldmur",
  "Skjoldmur",
  "Mur tarcz",
  "Стіна щитів"
 ],
 "Exit fort": [
  "Fluchtfestung",
  "Fort de sortie",
  "Flyktfästning",
  "Fluktfort",
  "Flugtfæstning",
  "Fort ucieczkowy",
  "Вихідна фортеця"
 ],
 "Commanders and knights": [
  "Kommandanten und Ritter",
  "Commandants et cavaliers",
  "Befälhavare och riddare",
  "Kommandanter og riddere",
  "Kommandanter og riddere",
  "Dowódcy i rycerze",
  "Командири й лицарі"
 ],
 "Capture chains": [
  "Schlagketten",
  "Captures successives",
  "Slagkedjor",
  "Slagkjeder",
  "Slagkæder",
  "Serie bić",
  "Ланцюжки захоплень"
 ],
 "Repetition outcome": [
  "Ergebnis bei Wiederholung",
  "Résultat de la répétition",
  "Resultat vid upprepning",
  "Resultat ved gjentakelse",
  "Resultat ved gentagelse",
  "Wynik powtórzenia",
  "Результат повторення"
 ],
 "White loses": [
  "Weiß verliert",
  "Les blancs perdent",
  "Vit förlorar",
  "Hvit taper",
  "Hvid taber",
  "Białe przegrywają",
  "Білі програють"
 ],
 "Repetition threshold": [
  "Wiederholungsgrenze",
  "Seuil de répétition",
  "Upprepningsgräns",
  "Gjentakelsesgrense",
  "Gentagelsesgrænse",
  "Próg powtórzeń",
  "Поріг повторень"
 ],
 "Saved": [
  "Gespeichert",
  "Enregistré",
  "Sparat",
  "Lagret",
  "Gemt",
  "Zapisano",
  "Збережено"
 ],
 "Duplicate": [
  "Duplizieren",
  "Dupliquer",
  "Duplicera",
  "Dupliser",
  "Duplikér",
  "Powiel",
  "Дублювати"
 ],
 "Delete game": [
  "Spiel löschen",
  "Supprimer le jeu",
  "Ta bort spel",
  "Slett spill",
  "Slet spil",
  "Usuń grę",
  "Видалити гру"
 ],
 "Discard unsaved changes?": [
  "Ungespeicherte Änderungen verwerfen?",
  "Ignorer les modifications non enregistrées ?",
  "Kasta osparade ändringar?",
  "Forkaste ulagrede endringer?",
  "Kassér ikke-gemte ændringer?",
  "Odrzucić niezapisane zmiany?",
  "Відхилити незбережені зміни?"
 ],
 "Replace the board and settings?": [
  "Brett und Einstellungen ersetzen?",
  "Remplacer le plateau et les paramètres ?",
  "Ersätta bräde och inställningar?",
  "Erstatte brett og innstillinger?",
  "Erstat bræt og indstillinger?",
  "Zastąpić planszę i ustawienia?",
  "Замінити дошку й налаштування?"
 ],
 "Changing the size clears the board. Continue?": [
  "Größenänderung leert das Brett. Fortfahren?",
  "Changer la taille vide le plateau. Continuer ?",
  "Ändrad storlek tömmer brädet. Fortsätt?",
  "Endret størrelse tømmer brettet. Fortsette?",
  "Ændring af størrelse rydder brættet. Fortsæt?",
  "Zmiana rozmiaru czyści planszę. Kontynuować?",
  "Зміна розміру очищає дошку. Продовжити?"
 ],
 "Clear the board?": [
  "Brett leeren?",
  "Vider le plateau ?",
  "Töm brädet?",
  "Tømme brettet?",
  "Ryd brættet?",
  "Wyczyścić planszę?",
  "Очистити дошку?"
 ],
 "Import / export rules": [
  "Regeln importieren / exportieren",
  "Importer / exporter les règles",
  "Importera / exportera regler",
  "Importer / eksporter regler",
  "Importér / eksportér regler",
  "Import / eksport zasad",
  "Імпорт / експорт правил"
 ],
 "Export JSON": [
  "JSON exportieren",
  "Exporter le JSON",
  "Exportera JSON",
  "Eksporter JSON",
  "Eksportér JSON",
  "Eksportuj JSON",
  "Експорт JSON"
 ],
 "Import JSON": [
  "JSON importieren",
  "Importer le JSON",
  "Importera JSON",
  "Importer JSON",
  "Importér JSON",
  "Importuj JSON",
  "Імпорт JSON"
 ],
 "Paste game JSON here": [
  "Spiel-JSON hier einfügen",
  "Collez le JSON du jeu ici",
  "Klistra in spelets JSON här",
  "Lim inn spillets JSON her",
  "Indsæt spillets JSON her",
  "Wklej JSON gry tutaj",
  "Встав JSON гри сюди"
 ],
 "Invalid game JSON.": [
  "Ungültiges Spiel-JSON.",
  "JSON de jeu invalide.",
  "Ogiltig spel-JSON.",
  "Ugyldig spill-JSON.",
  "Ugyldig spil-JSON.",
  "Nieprawidłowy JSON gry.",
  "Недійсний JSON гри."
 ],
 "Copy JSON": [
  "JSON kopieren",
  "Copier le JSON",
  "Kopiera JSON",
  "Kopier JSON",
  "Kopiér JSON",
  "Kopiuj JSON",
  "Копіювати JSON"
 ],
 "Exit": [
  "Ausgang",
  "Sortie",
  "Utgång",
  "Utgang",
  "Udgang",
  "Wyjście",
  "Вихід"
 ],
 "Remove special square": [
  "Sonderfeld entfernen",
  "Supprimer la case spéciale",
  "Ta bort specialruta",
  "Fjern spesialfelt",
  "Fjern specialfelt",
  "Usuń pole specjalne",
  "Видалити особливу клітину"
 ],
 "King-only exits and corners": [
  "Ausgänge und Ecken nur für den König",
  "Sorties et coins réservés au roi",
  "Utgångar och hörn endast för kungen",
  "Utganger og hjørner kun for kongen",
  "Udgange og hjørner kun for kongen",
  "Wyjścia i rogi tylko dla króla",
  "Виходи й кути лише для короля"
 ],
 "Not enabled": [
  "Nicht aktiviert",
  "Non activé",
  "Inte aktiverat",
  "Ikke aktivert",
  "Ikke aktiveret",
  "Nie włączono",
  "Не увімкнено"
 ],
 "Notifications enabled": [
  "Benachrichtigungen aktiviert",
  "Notifications activées",
  "Notiser aktiverade",
  "Varsler aktivert",
  "Notifikationer aktiveret",
  "Powiadomienia włączone",
  "Сповіщення увімкнено"
 ],
 "Registering…": [
  "Registrierung…",
  "Enregistrement…",
  "Registrerar…",
  "Registrerer…",
  "Registrerer…",
  "Rejestracja…",
  "Реєстрація…"
 ],
 "Allow notifications in Android settings.": [
  "Erlaube Benachrichtigungen in den Android-Einstellungen.",
  "Autorisez les notifications dans les paramètres Android.",
  "Tillåt notiser i Androids inställningar.",
  "Tillat varsler i Android-innstillingene.",
  "Tillad notifikationer i Android-indstillingerne.",
  "Zezwól na powiadomienia w ustawieniach Androida.",
  "Дозволь сповіщення в налаштуваннях Android."
 ],
 "Registration failed. Try again.": [
  "Registrierung fehlgeschlagen. Versuche es erneut.",
  "Échec de l’enregistrement. Réessayez.",
  "Registreringen misslyckades. Försök igen.",
  "Registreringen mislyktes. Prøv igjen.",
  "Registreringen mislykkedes. Prøv igen.",
  "Rejestracja nie powiodła się. Spróbuj ponownie.",
  "Реєстрація не вдалася. Спробуй знову."
 ],
 "Notification received": [
  "Benachrichtigung erhalten",
  "Notification reçue",
  "Notis mottagen",
  "Varsel mottatt",
  "Notifikation modtaget",
  "Otrzymano powiadomienie",
  "Сповіщення отримано"
 ],
 "Token copied": [
  "Token kopiert",
  "Jeton copié",
  "Token kopierad",
  "Token kopiert",
  "Token kopieret",
  "Skopiowano token",
  "Токен скопійовано"
 ],
 "Could not copy token": [
  "Token konnte nicht kopiert werden",
  "Impossible de copier le jeton",
  "Kunde inte kopiera token",
  "Kunne ikke kopiere token",
  "Kunne ikke kopiere token",
  "Nie udało się skopiować tokena",
  "Не вдалося скопіювати токен"
 ],
 "Connect to online play to receive game notifications.": [
  "Verbinde dich mit dem Online-Spiel, um Spielbenachrichtigungen zu erhalten.",
  "Connectez-vous au jeu en ligne pour recevoir les notifications.",
  "Anslut till onlinespel för att få spelnotiser.",
  "Koble til nettspill for å motta spillvarsler.",
  "Forbind til online-spil for at modtage spilnotifikationer.",
  "Połącz się z grą online, aby otrzymywać powiadomienia.",
  "Підключися до онлайн-гри, щоб отримувати сповіщення."
 ],
 "Device registration will be retried.": [
  "Geräteregistrierung wird erneut versucht.",
  "L’enregistrement de l’appareil sera retenté.",
  "Enhetsregistreringen försöks igen.",
  "Enhetsregistreringen prøves på nytt.",
  "Enhedsregistrering forsøges igen.",
  "Rejestracja urządzenia zostanie ponowiona.",
  "Реєстрацію пристрою буде повторено."
 ],
 "Objective": [
  "Spielziel",
  "Objectif",
  "Mål",
  "Mål",
  "Mål",
  "Cel gry",
  "Мета гри"
 ],
 "The board": [
  "Das Brett",
  "Le plateau",
  "Brädet",
  "Brettet",
  "Brættet",
  "Plansza",
  "Дошка"
 ],
 "Movement": [
  "Bewegung",
  "Déplacement",
  "Förflyttning",
  "Bevegelse",
  "Bevægelse",
  "Ruch",
  "Переміщення"
 ],
 "Capturing a soldier": [
  "Einen Soldaten schlagen",
  "Capturer un soldat",
  "Slå en soldat",
  "Slå en soldat",
  "Slå en soldat",
  "Bicie żołnierza",
  "Захоплення солдата"
 ],
 "Entering a gap": [
  "In eine Lücke ziehen",
  "Entrer dans un espace",
  "Gå in i en lucka",
  "Gå inn i en åpning",
  "Gå ind i et mellemrum",
  "Wejście w lukę",
  "Хід у проміжок"
 ],
 "The king can capture": [
  "Der König kann schlagen",
  "Le roi peut capturer",
  "Kungen kan slå",
  "Kongen kan slå",
  "Kongen kan slå",
  "Król może bić",
  "Король може захоплювати"
 ],
 "Capture against the throne": [
  "Schlagen am Thron",
  "Capture contre le trône",
  "Slag mot tronen",
  "Slag mot tronen",
  "Slag mod tronen",
  "Bicie przy tronie",
  "Захоплення біля трону"
 ],
 "Capture against a corner": [
  "Schlagen an einer Ecke",
  "Capture contre un coin",
  "Slag mot hörn",
  "Slag mot hjørnet",
  "Slag mod hjørnet",
  "Bicie przy rogu",
  "Захоплення біля кута"
 ],
 "Capturing the king": [
  "Den König fangen",
  "Capturer le roi",
  "Fånga kungen",
  "Fange kongen",
  "Fange kongen",
  "Pojmanie króla",
  "Захоплення короля"
 ],
 "King on the throne": [
  "König auf dem Thron",
  "Roi sur le trône",
  "Kungen på tronen",
  "Kongen på tronen",
  "Kongen på tronen",
  "Król na tronie",
  "Король на троні"
 ],
 "King beside the throne": [
  "König neben dem Thron",
  "Roi à côté du trône",
  "Kungen intill tronen",
  "Kongen ved tronen",
  "Kongen ved tronen",
  "Król obok tronu",
  "Король поруч із троном"
 ],
 "King at the edge": [
  "König am Rand",
  "Roi au bord",
  "Kungen vid kanten",
  "Kongen ved kanten",
  "Kongen ved kanten",
  "Król na krawędzi",
  "Король біля краю"
 ],
 "One-square king": [
  "König mit Einzelschritt",
  "Roi à un pas",
  "Kung med ett steg",
  "Konge med ett steg",
  "Konge med ét skridt",
  "Król o jednym kroku",
  "Король на одну клітину"
 ],
 "King captured at the edge": [
  "König am Rand fangen",
  "Capturer le roi au bord",
  "Fånga kungen vid kanten",
  "Fange kongen ved kanten",
  "Fange kongen ved kanten",
  "Pojmanie króla na krawędzi",
  "Захоплення короля біля краю"
 ],
 "Encirclement": [
  "Umzingelung",
  "Encerclement",
  "Omringning",
  "Omringing",
  "Omringning",
  "Okrążenie",
  "Оточення"
 ],
 "Lone king": [
  "Einsamer König",
  "Roi isolé",
  "Ensam kung",
  "Enslig konge",
  "Enlig konge",
  "Samotny król",
  "Самотній король"
 ],
 "Commander: axe": [
  "Kommandant: Axt",
  "Commandant : hache",
  "Befälhavare: yxa",
  "Kommandant: øks",
  "Kommandant: økse",
  "Dowódca: topór",
  "Командир: сокира"
 ],
 "Knight: sword": [
  "Ritter: Schwert",
  "Cavalier : épée",
  "Riddare: svärd",
  "Ridder: sverd",
  "Ridder: sværd",
  "Rycerz: miecz",
  "Лицар: меч"
 ],
 "King’s jump": [
  "Königssprung",
  "Saut du roi",
  "Kungens hopp",
  "Kongens hopp",
  "Kongens hop",
  "Skok króla",
  "Стрибок короля"
 ],
 "Capture chain": [
  "Schlagkette",
  "Chaîne de captures",
  "Slagkedja",
  "Slagkjede",
  "Slagkæde",
  "Seria bić",
  "Ланцюжок захоплень"
 ],
 "Escape at the end of a chain": [
  "Flucht am Ende einer Schlagkette",
  "Fuite en fin de chaîne",
  "Flykt i slutet av en kedja",
  "Flukt på slutten av en kjede",
  "Flugt ved slutningen af en kæde",
  "Ucieczka na końcu serii",
  "Побіг наприкінці ланцюжка"
 ],
 "Two commanders capture the king": [
  "Zwei Kommandanten fangen den König",
  "Deux commandants capturent le roi",
  "Två befälhavare fångar kungen",
  "To kommandanter fanger kongen",
  "To kommandanter fanger kongen",
  "Dwóch dowódców pojmuje króla",
  "Два командири захоплюють короля"
 ],
 "Commander and corner": [
  "Kommandant und Ecke",
  "Commandant et coin",
  "Befälhavare och hörn",
  "Kommandant og hjørne",
  "Kommandant og hjørne",
  "Dowódca i róg",
  "Командир і кут"
 ],
 "Other endings": [
  "Weitere Spielenden",
  "Autres fins",
  "Andra slut",
  "Andre avslutninger",
  "Andre afslutninger",
  "Inne zakończenia",
  "Інші завершення"
 ],
 "Black attackers surround the smaller white army. White protects the crowned king and tries to escape; black tries to capture him. Black moves first, then sides alternate.": [
  "Schwarz umzingelt die kleinere weiße Armee. Weiß schützt den gekrönten König und versucht zu entkommen; Schwarz will ihn fangen. Schwarz beginnt, dann wechseln sich die Seiten ab.",
  "Les noirs encerclent la plus petite armée blanche. Les blancs protègent le roi couronné et cherchent à fuir ; les noirs veulent le capturer. Les noirs commencent, puis les camps alternent.",
  "Svarta angripare omringar den mindre vita armén. Vit skyddar den krönte kungen och försöker fly; svart försöker fånga honom. Svart börjar, sedan turas sidorna om.",
  "Svarte angripere omringer den mindre hvite hæren. Hvit beskytter kongen med kronen og prøver å unnslippe; svart prøver å fange ham. Svart begynner, deretter veksler sidene.",
  "Sorte angribere omringer den mindre hvide hær. Hvid beskytter kongen med kronen og forsøger at undslippe; sort forsøger at fange ham. Sort begynder, derefter skiftes siderne.",
  "Czarni atakujący otaczają mniejszą białą armię. Biali chronią króla z koroną i próbują uciec; czarni chcą go pojmać. Czarni zaczynają, potem strony grają na zmianę.",
  "Чорні нападники оточують меншу білу армію. Білі захищають короля з короною й намагаються втекти; чорні прагнуть його захопити. Чорні починають, далі сторони ходять по черзі."
 ],
 "There is no throne or restricted square. Any piece may occupy any empty square, including the center, edge and corners. The marks along the edge indicate escape squares for the king, not forbidden squares.": [
  "Es gibt weder Thron noch Sonderfelder. Jede Figur darf auf jedem freien Feld stehen, auch in der Mitte, am Rand und in den Ecken. Randmarkierungen zeigen Fluchtfelder des Königs, keine Verbote.",
  "Il n’y a ni trône ni case réservée. Toute pièce peut occuper une case libre, y compris au centre, au bord ou dans un coin. Les marques du bord signalent des sorties du roi, non des cases interdites.",
  "Det finns ingen tron eller begränsad ruta. Alla pjäser får stå på alla tomma rutor, även mitten, kanten och hörnen. Kantmarkeringarna visar kungens utgångar, inte förbjudna rutor.",
  "Det finnes ingen trone eller begrensede felt. Alle brikker kan stå på alle ledige felt, også i midten, på kanten og i hjørnene. Kantmerkene viser kongens utganger, ikke forbudte felt.",
  "Der er ingen trone eller begrænsede felter. Alle brikker må stå på alle tomme felter, også i midten, ved kanten og i hjørnerne. Kantmærkerne viser kongens udgange, ikke forbudte felter.",
  "Nie ma tronu ani pól zastrzeżonych. Każdy pionek może stać na każdym wolnym polu, również w centrum, na krawędzi i w rogach. Oznaczenia krawędzi wskazują wyjścia króla, a nie pola zakazane.",
  "Трону й заборонених клітин немає. Будь-яка фігура може стояти на вільній клітині, зокрема в центрі, на краю й у кутах. Позначки краю вказують виходи короля, а не заборонені клітини."
 ],
 "The double diamond is the throne. The four marked corners are escape squares. Only the king may stop on those five squares; he may return to the throne. All pieces may pass through the empty throne.": [
  "Die Doppelraute ist der Thron. Die vier markierten Ecken sind Fluchtfelder. Nur der König darf auf diesen fünf Feldern anhalten und zum Thron zurückkehren. Alle Figuren dürfen den leeren Thron durchqueren.",
  "Le double losange est le trône. Les quatre coins marqués sont des sorties. Seul le roi peut s’arrêter sur ces cinq cases et revenir au trône. Toutes les pièces peuvent traverser le trône vide.",
  "Dubbelromben är tronen. De fyra markerade hörnen är flyktfält. Bara kungen får stanna på dessa fem rutor och återvända till tronen. Alla pjäser får passera den tomma tronen.",
  "Dobbeltruten er tronen. De fire markerte hjørnene er fluktfelt. Bare kongen kan stoppe på disse fem feltene og vende tilbake til tronen. Alle brikker kan passere den tomme tronen.",
  "Den dobbelte rombe er tronen. De fire markerede hjørner er flugtfelter. Kun kongen må standse på disse fem felter og vende tilbage til tronen. Alle brikker må passere den tomme trone.",
  "Podwójny romb to tron. Cztery oznaczone rogi są polami ucieczki. Tylko król może zatrzymać się na tych pięciu polach i wrócić na tron. Wszystkie pionki mogą przejść przez pusty tron.",
  "Подвійний ромб — трон. Чотири позначені кути — виходи. Лише король може зупинятися на цих п’яти клітинах і повертатися на трон. Усі фігури можуть проходити через порожній трон."
 ],
 "The double diamond is the throne. Only the king may stop there or return to it. All pieces may pass through the empty throne. Edge marks are exits for the king; the edge and corners are ordinary squares for other pieces.": [
  "Die Doppelraute ist der Thron. Nur der König darf dort anhalten oder zurückkehren. Alle Figuren dürfen den leeren Thron durchqueren. Randmarkierungen sind Königsausgänge; Rand und Ecken sind für andere Figuren gewöhnliche Felder.",
  "Le double losange est le trône. Seul le roi peut s’y arrêter ou y revenir. Toutes les pièces peuvent traverser le trône vide. Les marques du bord sont les sorties du roi ; le bord et les coins sont des cases ordinaires pour les autres pièces.",
  "Dubbelromben är tronen. Bara kungen får stanna där eller återvända dit. Alla pjäser får passera den tomma tronen. Kantmarkeringarna är kungens utgångar; kanten och hörnen är vanliga rutor för andra pjäser.",
  "Dobbeltruten er tronen. Bare kongen kan stoppe der eller vende tilbake dit. Alle brikker kan passere den tomme tronen. Kantmerkene er kongens utganger; kanten og hjørnene er vanlige felt for andre brikker.",
  "Den dobbelte rombe er tronen. Kun kongen må standse der eller vende tilbage dertil. Alle brikker må passere den tomme trone. Kantmærkerne er kongens udgange; kanten og hjørnerne er almindelige felter for andre brikker.",
  "Podwójny romb to tron. Tylko król może się tam zatrzymać lub wrócić. Wszystkie pionki mogą przejść przez pusty tron. Oznaczenia krawędzi są wyjściami króla; krawędź i rogi to zwykłe pola dla innych pionków.",
  "Подвійний ромб — трон. Лише король може там зупинятися або повертатися. Усі фігури можуть проходити через порожній трон. Позначки краю — виходи короля; край і кути звичайні для інших фігур."
 ],
 "Select one of your pieces, then a free square in the same row or column. Move any distance along a clear path. Ordinary soldiers cannot move diagonally or jump over pieces.": [
  "Wähle eine eigene Figur, dann ein freies Feld derselben Reihe oder Spalte. Ziehe beliebig weit auf freiem Weg. Gewöhnliche Soldaten dürfen weder diagonal ziehen noch Figuren überspringen.",
  "Choisissez une pièce alliée puis une case libre de la même ligne ou colonne. Avancez aussi loin que le chemin est libre. Les soldats ordinaires ne peuvent ni aller en diagonale ni sauter des pièces.",
  "Välj en egen pjäs och sedan en tom ruta i samma rad eller kolumn. Flytta valfritt långt på fri väg. Vanliga soldater får inte gå diagonalt eller hoppa över pjäser.",
  "Velg en egen brikke og et ledig felt i samme rad eller kolonne. Flytt så langt du vil langs fri vei. Vanlige soldater kan ikke gå diagonalt eller hoppe over brikker.",
  "Vælg en egen brik og et tomt felt i samme række eller kolonne. Flyt vilkårligt langt ad fri vej. Almindelige soldater må ikke gå diagonalt eller hoppe over brikker.",
  "Wybierz własny pionek, potem wolne pole w tym samym rzędzie lub kolumnie. Przesuń się dowolnie daleko po wolnej drodze. Zwykli żołnierze nie mogą chodzić po skosie ani przeskakiwać pionków.",
  "Вибери свою фігуру, потім вільну клітину в тому самому ряду або стовпці. Рухайся на будь-яку відстань вільним шляхом. Звичайні солдати не ходять по діагоналі й не перестрибують фігури."
 ],
 "The king moves only one square.": [
  "Der König zieht nur ein Feld.",
  "Le roi ne se déplace que d’une case.",
  "Kungen går bara en ruta.",
  "Kongen går bare ett felt.",
  "Kongen går kun ét felt.",
  "Król porusza się tylko o jedno pole.",
  "Король рухається лише на одну клітину."
 ],
 "Officers have additional jumps, shown below.": [
  "Offiziere haben zusätzliche Sprünge, siehe unten.",
  "Les officiers ont des sauts supplémentaires, décrits ci-dessous.",
  "Officerare har extra hopp, se nedan.",
  "Offiserer har ekstra hopp, se nedenfor.",
  "Officerer har ekstra hop, se nedenfor.",
  "Oficerowie mają dodatkowe skoki opisane poniżej.",
  "Офіцери мають додаткові стрибки, описані нижче."
 ],
 "Close a trap with two friendly pieces on opposite sides of an enemy soldier. The captured soldier is removed for the rest of the game. Both armies can capture, and the king can assist. No diagonal captures.": [
  "Schließe eine Falle mit zwei eigenen Figuren auf gegenüberliegenden Seiten eines feindlichen Soldaten. Er wird für den Rest der Partie entfernt. Beide Armeen können schlagen, der König kann helfen. Keine diagonalen Schläge.",
  "Fermez un piège avec deux pièces alliées de part et d’autre d’un soldat ennemi. Le soldat capturé est retiré jusqu’à la fin. Les deux armées peuvent capturer et le roi peut aider. Pas de capture diagonale.",
  "Stäng en fälla med två egna pjäser på motsatta sidor av en fiendesoldat. Den slagna soldaten tas bort resten av partiet. Båda arméerna kan slå och kungen kan hjälpa. Inga diagonala slag.",
  "Steng en felle med to egne brikker på motsatte sider av en fiendesoldat. Den slåtte soldaten fjernes resten av partiet. Begge hærer kan slå, og kongen kan hjelpe. Ingen diagonale slag.",
  "Luk en fælde med to egne brikker på modsatte sider af en fjendtlig soldat. Den slåede soldat fjernes resten af partiet. Begge hære kan slå, og kongen kan hjælpe. Ingen diagonale slag.",
  "Zamknij pułapkę dwoma własnymi pionkami po przeciwnych stronach wrogiego żołnierza. Zbity żołnierz znika do końca partii. Obie armie mogą bić, a król może pomagać. Nie ma bić po skosie.",
  "Замкни пастку двома своїми фігурами з протилежних боків ворожого солдата. Захопленого солдата знімають до кінця партії. Обидві армії можуть захоплювати, король може допомагати. Діагональних захоплень немає."
 ],
 "A piece is not captured just by moving between two enemies. Only a trap closed by the opposing side captures it.": [
  "Eine Figur wird nicht geschlagen, nur weil sie zwischen zwei Feinde zieht. Erst der Gegner muss die Falle schließen.",
  "Une pièce n’est pas capturée simplement en se plaçant entre deux ennemis. Seul le camp adverse peut fermer le piège.",
  "En pjäs slås inte bara för att den går mellan två fiender. Motståndaren måste stänga fällan.",
  "En brikke slås ikke bare fordi den går mellom to fiender. Motstanderen må stenge fellen.",
  "En brik slås ikke blot ved at gå mellem to fjender. Modstanderen skal lukke fælden.",
  "Pionek nie zostaje zbity tylko dlatego, że wszedł między dwóch wrogów. Pułapkę musi zamknąć przeciwnik.",
  "Фігура не захоплюється лише через те, що стала між двома ворогами. Пастку має замкнути суперник."
 ],
 "The king helps capture ordinary soldiers using the same sandwich rule.": [
  "Der König hilft nach derselben Zangenregel beim Schlagen gewöhnlicher Soldaten.",
  "Le roi aide à capturer les soldats ordinaires selon la même règle d’encadrement.",
  "Kungen hjälper till att slå vanliga soldater enligt samma inklämningsregel.",
  "Kongen hjelper med å slå vanlige soldater etter samme klemmeregel.",
  "Kongen hjælper med at slå almindelige soldater efter samme klemmeregel.",
  "Król pomaga bić zwykłych żołnierzy według tej samej zasady zaciskania.",
  "Король допомагає захоплювати звичайних солдатів за тим самим правилом затискання."
 ],
 "An empty throne can replace one friendly piece in a capture. The board edge alone does not capture ordinary soldiers.": [
  "Ein leerer Thron kann beim Schlagen eine eigene Figur ersetzen. Der Brettrand allein schlägt keine gewöhnlichen Soldaten.",
  "Un trône vide peut remplacer une pièce alliée lors d’une capture. Le bord seul ne capture pas les soldats ordinaires.",
  "En tom tron kan ersätta en egen pjäs vid slag. Brädkanten ensam slår inte vanliga soldater.",
  "En tom trone kan erstatte en egen brikke ved slag. Brettkanten alene slår ikke vanlige soldater.",
  "En tom trone kan erstatte en egen brik ved slag. Brætkanten alene slår ikke almindelige soldater.",
  "Pusty tron może zastąpić własny pionek przy biciu. Sama krawędź nie zbija zwykłych żołnierzy.",
  "Порожній трон може замінити свою фігуру під час захоплення. Сам край дошки не захоплює звичайних солдатів."
 ],
 "An empty escape corner can also complete a capture.": [
  "Auch eine leere Fluchtecke kann einen Schlag vollenden.",
  "Un coin de sortie vide peut aussi compléter une capture.",
  "Ett tomt flykthörn kan också fullborda ett slag.",
  "Et tomt flukthjørne kan også fullføre et slag.",
  "Et tomt flugthjørne kan også fuldføre et slag.",
  "Pusty róg ucieczki również może dopełnić bicie.",
  "Порожній кут-вихід також може завершити захоплення."
 ],
 "Reach any of the four marked corners with the king. Capturing all attackers is unnecessary.": [
  "Erreiche mit dem König eine der vier markierten Ecken. Du musst nicht alle Angreifer schlagen.",
  "Atteignez l’un des quatre coins marqués avec le roi. Il n’est pas nécessaire de capturer tous les attaquants.",
  "Nå ett av de fyra markerade hörnen med kungen. Du behöver inte slå alla angripare.",
  "Nå ett av de fire markerte hjørnene med kongen. Du trenger ikke slå alle angripere.",
  "Nå et af de fire markerede hjørner med kongen. Du behøver ikke slå alle angribere.",
  "Dotrzyj królem do jednego z czterech oznaczonych rogów. Nie trzeba zbijać wszystkich atakujących.",
  "Досягни королем одного з чотирьох позначених кутів. Захоплювати всіх нападників не потрібно."
 ],
 "Reach any square of the outer edge with the king. Corners count as edge squares too.": [
  "Erreiche mit dem König ein beliebiges Randfeld. Auch Ecken zählen als Randfelder.",
  "Atteignez n’importe quelle case du bord avec le roi. Les coins comptent aussi.",
  "Nå valfri kantruta med kungen. Hörnen räknas också som kantrutor.",
  "Nå et valgfritt kantfelt med kongen. Hjørnene teller også som kantfelt.",
  "Nå et vilkårligt kantfelt med kongen. Hjørnerne tæller også som kantfelter.",
  "Dotrzyj królem na dowolne pole krawędzi. Rogi również się liczą.",
  "Досягни королем будь-якої клітини краю. Кути також належать до краю."
 ],
 "Away from the throne, four surrounding ordinary attackers are required. Two are insufficient.": [
  "Fern vom Thron sind vier umzingelnde gewöhnliche Angreifer nötig. Zwei reichen nicht.",
  "Loin du trône, quatre attaquants ordinaires doivent encercler le roi. Deux ne suffisent pas.",
  "Bortom tronen krävs fyra omringande vanliga angripare. Två räcker inte.",
  "Borte fra tronen kreves fire omringende vanlige angripere. To er ikke nok.",
  "Væk fra tronen kræves fire omringende almindelige angribere. To er ikke nok.",
  "Z dala od tronu potrzeba czterech zwykłych atakujących. Dwóch nie wystarczy.",
  "Далеко від трону потрібні чотири звичайні нападники з усіх боків. Двох недостатньо."
 ],
 "Capture the king between two opposing attackers, like any soldier. There is no throne exception.": [
  "Fange den König zwischen zwei gegenüberliegenden Angreifern wie einen Soldaten. Es gibt keine Thron-Ausnahme.",
  "Capturez le roi entre deux attaquants opposés, comme un soldat. Il n’existe pas d’exception liée au trône.",
  "Fånga kungen mellan två motstående angripare, som en soldat. Det finns inget tronundantag.",
  "Fang kongen mellom to motstående angripere som en soldat. Det finnes ikke noe troneunntak.",
  "Fang kongen mellem to modstående angribere som en soldat. Der er ingen troneundtagelse.",
  "Pojmij króla między dwoma atakującymi po przeciwnych stronach, jak żołnierza. Nie ma wyjątku dotyczącego tronu.",
  "Захопи короля між двома нападниками з протилежних боків, як солдата. Винятку для трону немає."
 ],
 "Away from the throne and its neighboring squares, capture the king between two opposing attackers.": [
  "Fern vom Thron und seinen Nachbarfeldern fängst du den König zwischen zwei gegenüberliegenden Angreifern.",
  "Loin du trône et des cases adjacentes, capturez le roi entre deux attaquants opposés.",
  "Bortom tronen och grannrutorna fångas kungen mellan två motstående angripare.",
  "Borte fra tronen og nabofeltene fanges kongen mellom to motstående angripere.",
  "Væk fra tronen og nabofelterne fanges kongen mellem to modstående angribere.",
  "Z dala od tronu i sąsiednich pól pojmij króla między dwoma atakującymi z przeciwnych stron.",
  "Далеко від трону й сусідніх клітин захопи короля між двома нападниками з протилежних боків."
 ],
 "Four black pieces must close all four sides of the throne.": [
  "Vier schwarze Figuren müssen alle vier Seiten des Throns schließen.",
  "Quatre pièces noires doivent fermer les quatre côtés du trône.",
  "Fyra svarta pjäser måste stänga alla fyra sidor om tronen.",
  "Fire svarte brikker må stenge alle fire sider av tronen.",
  "Fire sorte brikker skal lukke alle fire sider af tronen.",
  "Cztery czarne pionki muszą zamknąć wszystkie cztery strony tronu.",
  "Чотири чорні фігури мають перекрити всі чотири боки трону."
 ],
 "When the king is directly next to the throne, three attackers occupy the remaining adjacent squares.": [
  "Steht der König direkt neben dem Thron, besetzen drei Angreifer die übrigen Nachbarfelder.",
  "Lorsque le roi est adjacent au trône, trois attaquants occupent les autres cases voisines.",
  "När kungen står direkt intill tronen upptar tre angripare de övriga grannrutorna.",
  "Når kongen står rett ved tronen, opptar tre angripere de øvrige nabofeltene.",
  "Når kongen står direkte ved tronen, besætter tre angribere de øvrige nabofelter.",
  "Gdy król stoi tuż przy tronie, trzech atakujących zajmuje pozostałe sąsiednie pola.",
  "Коли король безпосередньо поруч із троном, три нападники займають решту сусідніх клітин."
 ],
 "Ordinary attackers cannot capture the strong king merely by occupying the three available adjacent squares at the edge.": [
  "Gewöhnliche Angreifer können den starken König am Rand nicht allein durch Besetzen der drei freien Nachbarfelder fangen.",
  "Les attaquants ordinaires ne peuvent capturer le roi fort au bord simplement en occupant les trois cases adjacentes disponibles.",
  "Vanliga angripare kan inte fånga den starka kungen vid kanten bara genom att uppta de tre tillgängliga grannrutorna.",
  "Vanlige angripere kan ikke fange den sterke kongen ved kanten bare ved å oppta de tre tilgjengelige nabofeltene.",
  "Almindelige angribere kan ikke fange den stærke konge ved kanten blot ved at besætte de tre tilgængelige nabofelter.",
  "Zwykli atakujący nie mogą pojmać silnego króla przy krawędzi tylko przez zajęcie trzech dostępnych sąsiednich pól.",
  "Звичайні нападники не можуть захопити сильного короля біля краю, просто зайнявши три доступні сусідні клітини."
 ],
 "The commander exception still applies.": [
  "Die Kommandanten-Ausnahme gilt weiterhin.",
  "L’exception des commandants reste valable.",
  "Undantaget för befälhavare gäller fortfarande.",
  "Unntaket for kommandanter gjelder fortsatt.",
  "Undtagelsen for kommandanter gælder stadig.",
  "Wyjątek dla dowódców nadal obowiązuje.",
  "Виняток для командирів залишається чинним."
 ],
 "A complete encirclement can still win.": [
  "Eine vollständige Umzingelung kann dennoch gewinnen.",
  "Un encerclement complet peut toujours donner la victoire.",
  "En fullständig omringning kan fortfarande ge seger.",
  "Full omringing kan fortsatt gi seier.",
  "Fuld omringning kan stadig give sejr.",
  "Pełne okrążenie nadal może dać zwycięstwo.",
  "Повне оточення все одно може принести перемогу."
 ],
 "The king moves just one square horizontally or vertically, unlike the other pieces.": [
  "Anders als andere Figuren zieht der König nur ein Feld horizontal oder vertikal.",
  "Contrairement aux autres pièces, le roi avance d’une seule case horizontalement ou verticalement.",
  "Till skillnad från andra pjäser går kungen bara en ruta horisontellt eller vertikalt.",
  "I motsetning til andre brikker går kongen bare ett felt horisontalt eller vertikalt.",
  "I modsætning til andre brikker går kongen kun ét felt vandret eller lodret.",
  "W odróżnieniu od innych pionków król porusza się tylko o jedno pole poziomo lub pionowo.",
  "На відміну від інших фігур король рухається лише на одну клітину горизонтально або вертикально."
 ],
 "The board edge counts as a hostile side for the king; an empty restricted corner can also help. Close all remaining sides. Ordinary soldiers still need the normal capture rule.": [
  "Der Brettrand zählt für den König als feindliche Seite; eine leere Sonderecke kann ebenfalls helfen. Schließe alle übrigen Seiten. Für gewöhnliche Soldaten gilt weiterhin die normale Schlagregel.",
  "Le bord compte comme côté hostile pour le roi ; un coin réservé vide peut aussi aider. Fermez les côtés restants. Les soldats ordinaires suivent toujours la règle normale.",
  "Brädkanten räknas som fientlig sida för kungen; ett tomt specialhörn kan också hjälpa. Stäng alla återstående sidor. Vanliga soldater följer den vanliga slagregeln.",
  "Brettkanten teller som fiendtlig side for kongen; et tomt spesialhjørne kan også hjelpe. Steng alle resterende sider. Vanlige soldater følger vanlig slagregel.",
  "Brætkanten tæller som fjendtlig side for kongen; et tomt specialhjørne kan også hjælpe. Luk alle resterende sider. Almindelige soldater følger normal slagregel.",
  "Krawędź liczy się jako wroga strona dla króla; pusty zastrzeżony róg też może pomóc. Zamknij pozostałe strony. Zwykłych żołnierzy nadal bije się według normalnej zasady.",
  "Край дошки вважається ворожим боком для короля; порожній особливий кут також може допомогти. Перекрий решту боків. Для звичайних солдатів діє звичайне правило захоплення."
 ],
 "Black also wins by sealing every remaining white piece inside a ring of attackers, cutting all routes to the board edge.": [
  "Schwarz gewinnt auch, wenn alle übrigen weißen Figuren in einem Ring von Angreifern eingeschlossen sind und keinen Weg zum Rand haben.",
  "Les noirs gagnent aussi en enfermant toutes les pièces blanches restantes dans un cercle d’attaquants, coupant toutes les routes vers le bord.",
  "Svart vinner också genom att stänga in alla kvarvarande vita pjäser i en ring av angripare och skära av alla vägar till kanten.",
  "Svart vinner også ved å stenge alle gjenværende hvite brikker inne i en ring av angripere og kutte alle veier til kanten.",
  "Sort vinder også ved at lukke alle resterende hvide brikker inde i en ring af angribere og afskære alle veje til kanten.",
  "Czarni wygrywają również, zamykając wszystkie pozostałe białe pionki w pierścieniu atakujących i odcinając wszystkie drogi do krawędzi.",
  "Чорні також перемагають, замкнувши всі білі фігури, що залишилися, в кільці нападників і відрізавши всі шляхи до краю."
 ],
 "A lone king blocked at the edge also loses. The edge itself is not a capturing piece.": [
  "Ein am Rand blockierter einsamer König verliert ebenfalls. Der Rand selbst ist keine schlagende Figur.",
  "Un roi isolé bloqué au bord perd aussi. Le bord lui-même n’est pas une pièce capturante.",
  "En ensam kung blockerad vid kanten förlorar också. Kanten i sig är ingen slående pjäs.",
  "En enslig konge blokkert ved kanten taper også. Kanten i seg selv er ingen slående brikke.",
  "En enlig konge blokeret ved kanten taber også. Kanten selv er ikke en slående brik.",
  "Samotny król zablokowany przy krawędzi również przegrywa. Sama krawędź nie jest bijącym pionkiem.",
  "Самотній король, заблокований біля краю, також програє. Сам край не є фігурою, що захоплює."
 ],
 "Capture a row of at least two enemies along an edge by blocking both ends and every square directly inward. A vacant corner may serve as an end. The king is never removed by this capture.": [
  "Schlage eine Reihe von mindestens zwei Feinden am Rand, indem du beide Enden und alle direkt innen angrenzenden Felder blockierst. Eine freie Ecke kann ein Ende bilden. Der König wird durch diesen Schlag nie entfernt.",
  "Capturez une rangée d’au moins deux ennemis au bord en bloquant les deux extrémités et toutes les cases juste à l’intérieur. Un coin vide peut former une extrémité. Le roi n’est jamais retiré par cette capture.",
  "Slå en rad med minst två fiender vid kanten genom att blockera båda ändarna och varje ruta direkt innanför. Ett tomt hörn kan vara en ände. Kungen tas aldrig bort med detta slag.",
  "Slå en rekke med minst to fiender ved kanten ved å blokkere begge ender og hvert felt rett innenfor. Et tomt hjørne kan være en ende. Kongen fjernes aldri ved dette slaget.",
  "Slå en række med mindst to fjender ved kanten ved at blokere begge ender og alle felter direkte indenfor. Et tomt hjørne kan være en ende. Kongen fjernes aldrig med dette slag.",
  "Zbij rząd co najmniej dwóch wrogów przy krawędzi, blokując oba końce i wszystkie pola tuż od wewnątrz. Pusty róg może stanowić koniec. Król nigdy nie zostaje usunięty tym biciem.",
  "Захопи ряд із щонайменше двох ворогів біля краю, перекривши обидва кінці й усі клітини безпосередньо зсередини. Порожній кут може бути кінцем. Король ніколи не знімається цим захопленням."
 ],
 "White can also win if the king is at the edge, can still move, and is protected by an unbreakable wall. The app automatically recognizes proven secure forts; it may not recognize every possible fort.": [
  "Weiß kann auch gewinnen, wenn der König am Rand steht, sich noch bewegen kann und durch eine uneinnehmbare Mauer geschützt ist. Die App erkennt nachweislich sichere Festungen automatisch, möglicherweise aber nicht jede Festung.",
  "Les blancs peuvent aussi gagner si le roi est au bord, peut encore bouger et est protégé par un mur imprenable. L’application reconnaît automatiquement les forts dont la sûreté est prouvée, mais pas forcément tous les forts.",
  "Vit kan också vinna om kungen är vid kanten, fortfarande kan röra sig och skyddas av en ointaglig mur. Appen känner automatiskt igen bevisat säkra fästningar, men kanske inte alla möjliga.",
  "Hvit kan også vinne hvis kongen er ved kanten, fortsatt kan bevege seg og beskyttes av en uinntakelig mur. Appen gjenkjenner beviselig sikre fort automatisk, men kanskje ikke alle mulige fort.",
  "Hvid kan også vinde hvis kongen er ved kanten, stadig kan bevæge sig og beskyttes af en uindtagelig mur. Appen genkender beviseligt sikre fæstninger automatisk, men måske ikke alle mulige.",
  "Biali mogą też wygrać, gdy król stoi przy krawędzi, może się poruszać i chroni go niezdobyty mur. Aplikacja automatycznie rozpoznaje dowiedzione bezpieczne forty, ale może nie rozpoznać wszystkich.",
  "Білі також можуть перемогти, якщо король біля краю, може рухатися й захищений неприступною стіною. Застосунок автоматично розпізнає доведено безпечні фортеці, але може не розпізнати всі можливі."
 ],
 "Four black commanders are marked with an axe. In addition to normal movement, a commander can jump one ordinary white soldier horizontally or vertically, landing on the next empty non-restricted square. The jumped soldier stays unless the landing completes a normal capture.": [
  "Vier schwarze Kommandanten sind mit einer Axt markiert. Neben normalen Zügen kann ein Kommandant einen gewöhnlichen weißen Soldaten horizontal oder vertikal auf das nächste freie, nicht beschränkte Feld überspringen. Der Soldat bleibt, außer der Zug vollendet einen normalen Schlag.",
  "Quatre commandants noirs portent une hache. En plus des déplacements normaux, un commandant peut sauter un soldat blanc ordinaire horizontalement ou verticalement vers la case libre non réservée suivante. Le soldat reste sauf si l’arrivée complète une capture normale.",
  "Fyra svarta befälhavare markeras med en yxa. Utöver vanliga drag kan de hoppa över en vanlig vit soldat horisontellt eller vertikalt till nästa tomma icke-begränsade ruta. Soldaten blir kvar om inte landningen fullbordar ett vanligt slag.",
  "Fire svarte kommandanter er merket med øks. I tillegg til vanlige trekk kan en kommandant hoppe over en vanlig hvit soldat horisontalt eller vertikalt til neste ledige ubegrensede felt. Soldaten blir stående med mindre landingen fullfører et vanlig slag.",
  "Fire sorte kommandanter er markeret med en økse. Ud over normale træk kan en kommandant hoppe over en almindelig hvid soldat vandret eller lodret til næste tomme ubegrænsede felt. Soldaten bliver stående medmindre landingen fuldfører et normalt slag.",
  "Czterech czarnych dowódców oznaczono toporem. Oprócz normalnych ruchów dowódca może przeskoczyć zwykłego białego żołnierza poziomo lub pionowo na następne wolne niezastrzeżone pole. Żołnierz zostaje, chyba że lądowanie kończy normalne bicie.",
  "Чотирьох чорних командирів позначено сокирою. Крім звичайного ходу, командир може перестрибнути одного звичайного білого солдата горизонтально або вертикально на наступну вільну неособливу клітину. Солдат залишається, якщо приземлення не завершує звичайне захоплення."
 ],
 "The single white knight is marked with a sword. It can jump an ordinary black soldier to the next free non-restricted square and removes that soldier. It also captures by normal sandwiching. Officers cannot jump allies or other officers, including the king.": [
  "Der einzige weiße Ritter trägt ein Schwert. Er kann einen gewöhnlichen schwarzen Soldaten auf das nächste freie, nicht beschränkte Feld überspringen und entfernen. Er schlägt auch normal durch Einklemmen. Offiziere können weder Verbündete noch andere Offiziere einschließlich des Königs überspringen.",
  "L’unique cavalier blanc porte une épée. Il peut sauter un soldat noir ordinaire vers la case libre non réservée suivante et le retirer. Il capture aussi par encadrement normal. Les officiers ne peuvent sauter ni alliés ni autres officiers, roi compris.",
  "Den enda vita riddaren har ett svärd. Den kan hoppa över en vanlig svart soldat till nästa tomma icke-begränsade ruta och ta bort soldaten. Den slår också genom vanlig inklämning. Officerare får inte hoppa över allierade eller andra officerare, inklusive kungen.",
  "Den eneste hvite ridderen er merket med sverd. Den kan hoppe over en vanlig svart soldat til neste ledige ubegrensede felt og fjerne soldaten. Den slår også ved vanlig klemming. Offiserer kan ikke hoppe over allierte eller andre offiserer, inkludert kongen.",
  "Den eneste hvide ridder er markeret med sværd. Den kan hoppe over en almindelig sort soldat til næste tomme ubegrænsede felt og fjerne soldaten. Den slår også ved normal klemning. Officerer må ikke hoppe over allierede eller andre officerer, inklusive kongen.",
  "Jedynego białego rycerza oznaczono mieczem. Może przeskoczyć zwykłego czarnego żołnierza na następne wolne niezastrzeżone pole i usunąć go. Bije też przez zwykłe zaciskanie. Oficerowie nie mogą przeskakiwać sojuszników ani innych oficerów, w tym króla.",
  "Єдиного білого лицаря позначено мечем. Він може перестрибнути звичайного чорного солдата на наступну вільну неособливу клітину й зняти солдата. Також захоплює звичайним затисканням. Офіцери не перестрибують союзників чи інших офіцерів, зокрема короля."
 ],
 "The king may jump one ordinary attacker only if the starting or landing square is restricted. Jumping alone does not remove the soldier. In this example the vacant throne completes a normal capture.": [
  "Der König darf einen gewöhnlichen Angreifer nur überspringen, wenn Start- oder Zielfeld beschränkt ist. Der Sprung allein entfernt den Soldaten nicht. Hier vollendet der leere Thron einen normalen Schlag.",
  "Le roi peut sauter un attaquant ordinaire uniquement si la case de départ ou d’arrivée est réservée. Le saut seul ne retire pas le soldat. Ici, le trône vide complète une capture normale.",
  "Kungen får hoppa över en vanlig angripare endast om start- eller målrutan är begränsad. Hoppet i sig tar inte bort soldaten. Här fullbordar den tomma tronen ett vanligt slag.",
  "Kongen kan hoppe over en vanlig angriper bare hvis start- eller målfeltet er begrenset. Hoppet alene fjerner ikke soldaten. Her fullfører den tomme tronen et vanlig slag.",
  "Kongen må kun hoppe over en almindelig angriber hvis start- eller målfeltet er begrænset. Hoppet alene fjerner ikke soldaten. Her fuldfører den tomme trone et normalt slag.",
  "Król może przeskoczyć zwykłego atakującego tylko gdy pole początkowe lub docelowe jest zastrzeżone. Sam skok nie usuwa żołnierza. Tu pusty tron dopełnia zwykłe bicie.",
  "Король може перестрибнути звичайного нападника лише якщо початкова чи кінцева клітина особлива. Сам стрибок не знімає солдата. Тут порожній трон завершує звичайне захоплення."
 ],
 "After capturing, any piece may keep moving in the same turn if the next move by that same piece captures again. Stop whenever you wish using Finish turn. No quiet continuation or switching pieces.": [
  "Nach einem Schlag darf jede Figur im selben Zug weitermachen, wenn ihr nächster Zug erneut schlägt. Beende die Kette jederzeit mit Zug beenden. Keine Züge ohne Schlag und kein Figurenwechsel.",
  "Après une capture, toute pièce peut continuer le même tour si son prochain coup capture à nouveau. Arrêtez à tout moment avec Terminer le tour. Pas de continuation sans capture ni de changement de pièce.",
  "Efter ett slag får varje pjäs fortsätta samma tur om nästa drag med samma pjäs slår igen. Avsluta när du vill med Avsluta turen. Inga drag utan slag eller byte av pjäs.",
  "Etter et slag kan enhver brikke fortsette samme tur hvis neste trekk med samme brikke slår igjen. Stopp når du vil med Avslutt turen. Ingen trekk uten slag eller bytte av brikke.",
  "Efter et slag må enhver brik fortsætte samme tur hvis næste træk med samme brik slår igen. Stop når du vil med Afslut turen. Ingen træk uden slag eller skift af brik.",
  "Po biciu każdy pionek może kontynuować tę samą turę, jeśli kolejny ruch tym samym pionkiem znów bije. Zakończ w dowolnym momencie przyciskiem Zakończ turę. Bez ruchów bez bicia i zmiany pionka.",
  "Після захоплення будь-яка фігура може продовжити той самий хід, якщо наступний рух нею знову захоплює. Зупинись будь-коли кнопкою Завершити хід. Не можна продовжувати без захоплення або змінювати фігуру."
 ],
 "The king is the exception: after a capture he may finish a chain by escaping to a corner even without another capture.": [
  "Der König ist die Ausnahme: Nach einem Schlag darf er die Kette durch Flucht in eine Ecke beenden, auch ohne weiteren Schlag.",
  "Le roi fait exception : après une capture, il peut terminer une chaîne en s’échappant dans un coin même sans autre capture.",
  "Kungen är undantaget: efter ett slag får han avsluta kedjan genom att fly till ett hörn även utan ytterligare slag.",
  "Kongen er unntaket: etter et slag kan han avslutte kjeden ved å flykte til et hjørne selv uten et nytt slag.",
  "Kongen er undtagelsen: efter et slag må han afslutte kæden ved at flygte til et hjørne selv uden endnu et slag.",
  "Król jest wyjątkiem: po biciu może zakończyć serię ucieczką do rogu nawet bez kolejnego bicia.",
  "Король — виняток: після захоплення може завершити ланцюжок побігом у кут навіть без нового захоплення."
 ],
 "When the king is neither on nor adjacent to the throne, two commanders on opposite sides can capture him. Two ordinary attackers cannot. On or beside the throne the normal four/three-side rule applies.": [
  "Steht der König weder auf noch direkt neben dem Thron, können ihn zwei gegenüberliegende Kommandanten fangen. Zwei gewöhnliche Angreifer reichen nicht. Auf oder neben dem Thron gilt die normale Vier-/Dreiseitenregel.",
  "Lorsque le roi n’est ni sur le trône ni adjacent, deux commandants opposés peuvent le capturer. Deux attaquants ordinaires ne le peuvent pas. Sur le trône ou à côté, la règle normale des quatre/trois côtés s’applique.",
  "När kungen varken står på eller intill tronen kan två motstående befälhavare fånga honom. Två vanliga angripare kan inte. På eller vid tronen gäller den vanliga fyr-/tresidorsregeln.",
  "Når kongen verken står på eller ved tronen, kan to motstående kommandanter fange ham. To vanlige angripere kan ikke. På eller ved tronen gjelder vanlig fire-/tresidersregel.",
  "Når kongen hverken står på eller ved tronen, kan to modstående kommandanter fange ham. To almindelige angribere kan ikke. På eller ved tronen gælder den normale fire-/tresidersregel.",
  "Gdy król nie stoi na tronie ani obok niego, dwóch dowódców po przeciwnych stronach może go pojmać. Dwóch zwykłych atakujących nie może. Na tronie lub obok obowiązuje normalna zasada czterech/trzech stron.",
  "Коли король не на троні й не поруч із ним, два командири з протилежних боків можуть його захопити. Два звичайні нападники — ні. На троні або поруч діє звичайне правило чотирьох/трьох боків."
 ],
 "A single commander can capture the king by trapping him against an empty restricted corner. Encircling all defenders alone is not a win in Berserk.": [
  "Ein einzelner Kommandant kann den König fangen, indem er ihn an einer leeren Sonderecke einklemmt. Alle Verteidiger zu umzingeln genügt in Berserk nicht zum Sieg.",
  "Un seul commandant peut capturer le roi en le coinçant contre un coin réservé vide. Encercler tous les défenseurs ne suffit pas à gagner dans Berserk.",
  "En ensam befälhavare kan fånga kungen genom att klämma honom mot ett tomt specialhörn. Att bara omringa alla försvarare ger inte seger i Berserk.",
  "En enkelt kommandant kan fange kongen ved å klemme ham mot et tomt spesialhjørne. Bare å omringe alle forsvarere gir ikke seier i Berserk.",
  "En enkelt kommandant kan fange kongen ved at klemme ham mod et tomt specialhjørne. Blot at omringe alle forsvarere giver ikke sejr i Berserk.",
  "Jeden dowódca może pojmać króla, przyciskając go do pustego zastrzeżonego rogu. Samo okrążenie wszystkich obrońców nie daje zwycięstwa w Berserk.",
  "Один командир може захопити короля, затиснувши його біля порожнього особливого кута. Саме оточення всіх захисників не дає перемоги в Berserk."
 ],
 "A side that has no legal move loses. In this app, the third occurrence of an identical position with the same side to move is a loss for white. In timed games, running out of time loses.": [
  "Eine Seite ohne legalen Zug verliert. In dieser App verliert Weiß beim dritten Auftreten derselben Stellung mit derselben Seite am Zug. In Zeitpartien verliert, wer keine Zeit mehr hat.",
  "Un camp sans coup légal perd. Dans cette application, la troisième occurrence d’une position identique avec le même camp au trait est une défaite des blancs. En partie chronométrée, l’expiration du temps fait perdre.",
  "En sida utan lagligt drag förlorar. I appen innebär tredje förekomsten av samma ställning med samma sida vid draget förlust för vit. I tidspartier förlorar den vars tid tar slut.",
  "En side uten lovlig trekk taper. I appen gir tredje forekomst av samme stilling med samme side i trekket tap for hvit. I tidspartier taper den som går tom for tid.",
  "En side uden lovligt træk taber. I appen giver tredje forekomst af samme stilling med samme side i trækket nederlag for hvid. I tidspartier taber den der løber tør for tid.",
  "Strona bez legalnego ruchu przegrywa. W aplikacji trzecie wystąpienie identycznej pozycji z tą samą stroną na ruchu oznacza porażkę białych. W grach na czas przegrywa ten, komu skończył się czas.",
  "Сторона без дозволеного ходу програє. У застосунку третя поява однакової позиції з тією самою стороною на ході означає поразку білих. У партіях із часом програє той, у кого він закінчився."
 ],
 "A side that has no legal move loses. In this app, the third occurrence of an identical position with the same side to move is a draw. In timed games, running out of time loses.": [
  "Eine Seite ohne legalen Zug verliert. In dieser App ist das dritte Auftreten derselben Stellung mit derselben Seite am Zug remis. In Zeitpartien verliert, wer keine Zeit mehr hat.",
  "Un camp sans coup légal perd. Dans cette application, la troisième occurrence d’une position identique avec le même camp au trait est un match nul. En partie chronométrée, l’expiration du temps fait perdre.",
  "En sida utan lagligt drag förlorar. I appen blir tredje förekomsten av samma ställning med samma sida vid draget remi. I tidspartier förlorar den vars tid tar slut.",
  "En side uten lovlig trekk taper. I appen gir tredje forekomst av samme stilling med samme side i trekket remis. I tidspartier taper den som går tom for tid.",
  "En side uden lovligt træk taber. I appen giver tredje forekomst af samme stilling med samme side i trækket remis. I tidspartier taber den der løber tør for tid.",
  "Strona bez legalnego ruchu przegrywa. W aplikacji trzecie wystąpienie identycznej pozycji z tą samą stroną na ruchu oznacza remis. W grach na czas przegrywa ten, komu skończył się czas.",
  "Сторона без дозволеного ходу програє. У застосунку третя поява однакової позиції з тією самою стороною на ході означає нічию. У партіях із часом програє той, у кого він закінчився."
 ],
 "Link Google to recover your online profile, friends and games on another device.": [
  "Verbinde Google, um dein Online-Profil, Freunde und Partien auf einem anderen Gerät wiederherzustellen.",
  "Associez Google pour retrouver votre profil en ligne, vos amis et vos parties sur un autre appareil.",
  "Koppla Google för att återställa din onlineprofil, vänner och partier på en annan enhet.",
  "Koble til Google for å gjenopprette nettprofilen, venner og partier på en annen enhet.",
  "Tilknyt Google for at gendanne din onlineprofil, venner og partier på en anden enhed.",
  "Połącz Google, aby odzyskać profil online, znajomych i partie na innym urządzeniu.",
  "Під’єднай Google, щоб відновити онлайн-профіль, друзів і партії на іншому пристрої."
 ],
 "Offline progress stays on this device for now.": [
  "Offline-Fortschritt bleibt vorerst auf diesem Gerät.",
  "La progression hors ligne reste pour l’instant sur cet appareil.",
  "Offlineframsteg stannar tills vidare på denna enhet.",
  "Frakoblet fremgang blir foreløpig på denne enheten.",
  "Offlinefremskridt bliver indtil videre på denne enhed.",
  "Postęp offline na razie pozostaje na tym urządzeniu.",
  "Офлайн-прогрес поки залишається на цьому пристрої."
 ],
 "Link Google": [
  "Google verbinden",
  "Associer Google",
  "Koppla Google",
  "Koble til Google",
  "Tilknyt Google",
  "Połącz Google",
  "Під’єднати Google"
 ],
 "Sign in to another account?": [
  "Bei einem anderen Konto anmelden?",
  "Se connecter à un autre compte ?",
  "Logga in på ett annat konto?",
  "Logge inn på en annen konto?",
  "Log ind på en anden konto?",
  "Zalogować się na inne konto?",
  "Увійти до іншого облікового запису?"
 ],
 "Your current guest online profile will not be merged. Only continue if you want to switch to an existing account. Offline progress stays on this device.": [
  "Dein aktuelles Gast-Onlineprofil wird nicht zusammengeführt. Fahre nur fort, wenn du zu einem bestehenden Konto wechseln willst. Offline-Fortschritt bleibt auf diesem Gerät.",
  "Votre profil invité en ligne actuel ne sera pas fusionné. Continuez uniquement pour passer à un compte existant. La progression hors ligne reste sur cet appareil.",
  "Din nuvarande gästprofil online slås inte ihop. Fortsätt bara om du vill byta till ett befintligt konto. Offlineframsteg stannar på enheten.",
  "Din nåværende gjesteprofil på nett slås ikke sammen. Fortsett bare hvis du vil bytte til en eksisterende konto. Frakoblet fremgang blir på enheten.",
  "Din nuværende online-gæsteprofil sammenflettes ikke. Fortsæt kun hvis du vil skifte til en eksisterende konto. Offlinefremskridt bliver på enheden.",
  "Bieżący profil gościa online nie zostanie scalony. Kontynuuj tylko, jeśli chcesz przełączyć się na istniejące konto. Postęp offline pozostaje na urządzeniu.",
  "Поточний гостьовий онлайн-профіль не буде об’єднано. Продовжуй лише якщо хочеш перейти до наявного облікового запису. Офлайн-прогрес залишається на пристрої."
 ],
 "Finish signing in in your browser.": [
  "Schließe die Anmeldung im Browser ab.",
  "Terminez la connexion dans votre navigateur.",
  "Slutför inloggningen i webbläsaren.",
  "Fullfør innloggingen i nettleseren.",
  "Fuldfør login i browseren.",
  "Dokończ logowanie w przeglądarce.",
  "Заверши вхід у браузері."
 ],
 "Cancel sign-in": [
  "Anmeldung abbrechen",
  "Annuler la connexion",
  "Avbryt inloggning",
  "Avbryt innlogging",
  "Annuller login",
  "Anuluj logowanie",
  "Скасувати вхід"
 ],
 "Google account connected.": [
  "Google-Konto verbunden.",
  "Compte Google associé.",
  "Google-kontot är kopplat.",
  "Google-kontoen er tilkoblet.",
  "Google-kontoen er tilknyttet.",
  "Konto Google połączone.",
  "Обліковий запис Google під’єднано."
 ],
 "This Google account is already connected to another profile. Your current account has not changed.": [
  "Dieses Google-Konto ist bereits mit einem anderen Profil verbunden. Dein aktuelles Konto wurde nicht geändert.",
  "Ce compte Google est déjà associé à un autre profil. Votre compte actuel n’a pas changé.",
  "Detta Google-konto är redan kopplat till en annan profil. Ditt nuvarande konto har inte ändrats.",
  "Denne Google-kontoen er allerede koblet til en annen profil. Din nåværende konto er ikke endret.",
  "Denne Google-konto er allerede tilknyttet en anden profil. Din nuværende konto er ikke ændret.",
  "To konto Google jest już połączone z innym profilem. Twoje bieżące konto nie uległo zmianie.",
  "Цей обліковий запис Google уже під’єднано до іншого профілю. Твій поточний запис не змінено."
 ],
 "Could not connect Google. Your current account has not changed.": [
  "Google konnte nicht verbunden werden. Dein aktuelles Konto wurde nicht geändert.",
  "Impossible d’associer Google. Votre compte actuel n’a pas changé.",
  "Kunde inte koppla Google. Ditt nuvarande konto har inte ändrats.",
  "Kunne ikke koble til Google. Din nåværende konto er ikke endret.",
  "Kunne ikke tilknytte Google. Din nuværende konto er ikke ændret.",
  "Nie udało się połączyć Google. Twoje bieżące konto nie uległo zmianie.",
  "Не вдалося під’єднати Google. Твій поточний запис не змінено."
 ],
 "Google sign-in is not configured yet.": [
  "Google-Anmeldung ist noch nicht eingerichtet.",
  "La connexion Google n’est pas encore configurée.",
  "Google-inloggning är inte konfigurerad än.",
  "Google-innlogging er ikke konfigurert ennå.",
  "Google-login er ikke konfigureret endnu.",
  "Logowanie przez Google nie jest jeszcze skonfigurowane.",
  "Вхід через Google ще не налаштовано."
 ],
 "Google sign-in is available in the Android app.": [
  "Google-Anmeldung ist in der Android-App verfügbar.",
  "La connexion Google est disponible dans l’application Android.",
  "Google-inloggning finns i Android-appen.",
  "Google-innlogging er tilgjengelig i Android-appen.",
  "Google-login er tilgængeligt i Android-appen.",
  "Logowanie Google jest dostępne w aplikacji Android.",
  "Вхід через Google доступний у застосунку Android."
 ],
 "Sign-in expired. Please try again.": [
  "Anmeldung abgelaufen. Bitte versuche es erneut.",
  "Connexion expirée. Réessayez.",
  "Inloggningen har gått ut. Försök igen.",
  "Innloggingen er utløpt. Prøv igjen.",
  "Login er udløbet. Prøv igen.",
  "Logowanie wygasło. Spróbuj ponownie.",
  "Термін входу минув. Спробуй знову."
 ],
 "Sign out?": [
  "Abmelden?",
  "Se déconnecter ?",
  "Logga ut?",
  "Logge ut?",
  "Logge ud?",
  "Wylogować się?",
  "Вийти з облікового запису?"
 ],
 "You can restore this online account by signing in with Google. Offline progress stays on this device.": [
  "Du kannst dieses Online-Konto durch Anmeldung mit Google wiederherstellen. Offline-Fortschritt bleibt auf diesem Gerät.",
  "Vous pouvez retrouver ce compte en ligne en vous connectant avec Google. La progression hors ligne reste sur cet appareil.",
  "Du kan återställa detta onlinekonto genom att logga in med Google. Offlineframsteg stannar på enheten.",
  "Du kan gjenopprette denne nettkontoen ved å logge inn med Google. Frakoblet fremgang blir på enheten.",
  "Du kan gendanne denne onlinekonto ved at logge ind med Google. Offlinefremskridt bliver på enheden.",
  "Możesz odzyskać to konto online, logując się przez Google. Postęp offline pozostaje na urządzeniu.",
  "Можна відновити цей онлайн-обліковий запис, увійшовши через Google. Офлайн-прогрес залишається на пристрої."
 ],
 "Check account": [
  "Konto prüfen",
  "Vérifier le compte",
  "Kontrollera konto",
  "Kontroller konto",
  "Kontrollér konto",
  "Sprawdź konto",
  "Перевірити обліковий запис"
 ],
 "Could not open the website. Visit taflclub.com in your browser.": [
  "Website konnte nicht geöffnet werden. Besuche taflclub.com im Browser.",
  "Impossible d’ouvrir le site. Rendez-vous sur taflclub.com dans votre navigateur.",
  "Kunde inte öppna webbplatsen. Besök taflclub.com i webbläsaren.",
  "Kunne ikke åpne nettstedet. Besøk taflclub.com i nettleseren.",
  "Kunne ikke åbne hjemmesiden. Besøg taflclub.com i browseren.",
  "Nie udało się otworzyć strony. Odwiedź taflclub.com w przeglądarce.",
  "Не вдалося відкрити сайт. Відвідай taflclub.com у браузері."
 ],
 "Cloud sync": [
  "Cloud-Synchronisierung",
  "Synchronisation cloud",
  "Molnsynkronisering",
  "Skysynkronisering",
  "Skysynkronisering",
  "Synchronizacja w chmurze",
  "Хмарна синхронізація"
 ],
 "Synced": [
  "Synchronisiert",
  "Synchronisé",
  "Synkroniserat",
  "Synkronisert",
  "Synkroniseret",
  "Zsynchronizowano",
  "Синхронізовано"
 ],
 "Syncing…": [
  "Synchronisierung…",
  "Synchronisation…",
  "Synkroniserar…",
  "Synkroniserer…",
  "Synkroniserer…",
  "Synchronizacja…",
  "Синхронізація…"
 ],
 "Sync unavailable. Local data is safe.": [
  "Synchronisierung nicht verfügbar. Lokale Daten sind sicher.",
  "Synchronisation indisponible. Les données locales sont en sécurité.",
  "Synkronisering är inte tillgänglig. Lokala data är säkra.",
  "Synkronisering er utilgjengelig. Lokale data er trygge.",
  "Synkronisering er ikke tilgængelig. Lokale data er sikre.",
  "Synchronizacja niedostępna. Dane lokalne są bezpieczne.",
  "Синхронізація недоступна. Локальні дані в безпеці."
 ],
 "A concurrent edit was kept in a local recovery copy.": [
  "Eine gleichzeitige Änderung wurde in einer lokalen Wiederherstellungskopie gespeichert.",
  "Une modification simultanée a été conservée dans une copie locale de récupération.",
  "En samtidig ändring sparades i en lokal återställningskopia.",
  "En samtidig endring ble beholdt i en lokal gjenopprettingskopi.",
  "En samtidig ændring blev gemt i en lokal gendannelseskopi.",
  "Równoczesną zmianę zachowano w lokalnej kopii odzyskiwania.",
  "Одночасну зміну збережено в локальній копії відновлення."
 ],
 "Sync now": [
  "Jetzt synchronisieren",
  "Synchroniser maintenant",
  "Synkronisera nu",
  "Synkroniser nå",
  "Synkronisér nu",
  "Synchronizuj teraz",
  "Синхронізувати зараз"
 ],
 "Change avatar": [
  "Avatar ändern",
  "Modifier l’avatar",
  "Byt avatar",
  "Bytt avatar",
  "Skift avatar",
  "Zmień awatar",
  "Змінити аватар"
 ],
 "Could not load that image.": [
  "Bild konnte nicht geladen werden.",
  "Impossible de charger cette image.",
  "Kunde inte läsa in bilden.",
  "Kunne ikke laste bildet.",
  "Kunne ikke indlæse billedet.",
  "Nie udało się wczytać obrazu.",
  "Не вдалося завантажити зображення."
 ],
 "Sign in and merge progress": [
  "Anmelden und Fortschritt zusammenführen",
  "Se connecter et fusionner la progression",
  "Logga in och slå ihop framsteg",
  "Logg inn og slå sammen fremgang",
  "Log ind og sammenflet fremskridt",
  "Zaloguj się i scal postępy",
  "Увійти й об’єднати прогрес"
 ],
 "If Google already has an account, sign in to it and merge your guest games, friends and local progress.": [
  "Wenn bereits ein Google-Konto besteht, melde dich dort an und führe Gastpartien, Freunde und lokalen Fortschritt zusammen.",
  "Si un compte Google existe déjà, connectez-vous-y pour fusionner les parties invité, les amis et la progression locale.",
  "Om det redan finns ett Google-konto, logga in och slå ihop gästpartier, vänner och lokala framsteg.",
  "Hvis en Google-konto allerede finnes, logg inn og slå sammen gjestepartier, venner og lokal fremgang.",
  "Hvis der allerede findes en Google-konto, log ind og sammenflet gæstepartier, venner og lokale fremskridt.",
  "Jeśli konto Google już istnieje, zaloguj się i scal partie gościa, znajomych oraz postęp lokalny.",
  "Якщо обліковий запис Google уже існує, увійди й об’єднай гостьові партії, друзів і локальний прогрес."
 ],
 "Merge guest progress?": [
  "Gastfortschritt zusammenführen?",
  "Fusionner la progression invité ?",
  "Slå ihop gästframsteg?",
  "Slå sammen gjestefremgang?",
  "Sammenflet gæstefremskridt?",
  "Scalić postęp gościa?",
  "Об’єднати гостьовий прогрес?"
 ],
 "Your guest games and friends will be transferred to the selected Google account. Local progress will be combined with its cloud history.": [
  "Deine Gastpartien und Freunde werden auf das gewählte Google-Konto übertragen. Lokaler Fortschritt wird mit dessen Cloud-Verlauf zusammengeführt.",
  "Vos parties invité et amis seront transférés vers le compte Google choisi. La progression locale sera fusionnée avec son historique cloud.",
  "Dina gästpartier och vänner överförs till valt Google-konto. Lokala framsteg slås ihop med dess molnhistorik.",
  "Gjestepartiene og vennene dine overføres til valgt Google-konto. Lokal fremgang slås sammen med skyhistorikken.",
  "Dine gæstepartier og venner overføres til den valgte Google-konto. Lokale fremskridt sammenflettes med dens skyhistorik.",
  "Partie gościa i znajomi zostaną przeniesieni na wybrane konto Google. Postęp lokalny zostanie scalony z historią w chmurze.",
  "Гостьові партії й друзі буде перенесено до вибраного облікового запису Google. Локальний прогрес буде об’єднано з його хмарною історією."
 ],
 "Could not merge accounts. Your current session has not changed.": [
  "Konten konnten nicht zusammengeführt werden. Deine aktuelle Sitzung wurde nicht geändert.",
  "Impossible de fusionner les comptes. Votre session actuelle n’a pas changé.",
  "Kunde inte slå ihop konton. Din nuvarande session har inte ändrats.",
  "Kunne ikke slå sammen kontoer. Din nåværende økt er ikke endret.",
  "Kunne ikke sammenflette konti. Din nuværende session er ikke ændret.",
  "Nie udało się scalić kont. Bieżąca sesja nie uległa zmianie.",
  "Не вдалося об’єднати облікові записи. Поточний сеанс не змінено."
 ],
 "Link Google to enable cloud sync.": [
  "Verbinde Google, um die Cloud-Synchronisierung zu aktivieren.",
  "Associez Google pour activer la synchronisation cloud.",
  "Koppla Google för att aktivera molnsynkronisering.",
  "Koble til Google for å aktivere skysynkronisering.",
  "Tilknyt Google for at aktivere skysynkronisering.",
  "Połącz Google, aby włączyć synchronizację w chmurze.",
  "Під’єднай Google, щоб увімкнути хмарну синхронізацію."
 ],
 "Could not open the email app": [
  "E-Mail-App konnte nicht geöffnet werden",
  "Impossible d’ouvrir l’application de messagerie",
  "Kunde inte öppna e-postappen",
  "Kunne ikke åpne e-postappen",
  "Kunne ikke åbne e-mailappen",
  "Nie udało się otworzyć aplikacji pocztowej",
  "Не вдалося відкрити поштовий застосунок"
 ],
 "Copy test token": [
  "Testtoken kopieren",
  "Copier le jeton de test",
  "Kopiera testtoken",
  "Kopier testtoken",
  "Kopiér testtoken",
  "Kopiuj token testowy",
  "Копіювати тестовий токен"
 ],
 "King-only squares": [
  "Felder nur für den König",
  "Cases réservées au roi",
  "Rutor endast för kungen",
  "Felt bare for kongen",
  "Felter kun for kongen",
  "Pola tylko dla króla",
  "Клітини лише для короля"
 ],
 "Ordinary soldiers cannot stop on corners or marked exits, including interior exits. They may pass through an empty restricted square. A soldier placed there at the start may leave, but cannot return.": [
  "Gewöhnliche Soldaten dürfen nicht auf Ecken oder markierten Ausgängen anhalten, auch nicht auf inneren Ausgängen. Leere Sonderfelder dürfen sie durchqueren. Ein dort gestarteter Soldat darf wegziehen, aber nicht zurückkehren.",
  "Les soldats ordinaires ne peuvent s’arrêter dans les coins ou sur les sorties marquées, même intérieures. Ils peuvent traverser une case réservée vide. Un soldat placé là au départ peut en sortir, mais pas y revenir.",
  "Vanliga soldater får inte stanna i hörn eller på markerade utgångar, även inre utgångar. De får passera en tom specialruta. En soldat som börjar där får lämna rutan men inte återvända.",
  "Vanlige soldater kan ikke stoppe i hjørner eller på markerte utganger, også indre utganger. De kan passere et tomt spesialfelt. En soldat som starter der kan forlate feltet, men ikke vende tilbake.",
  "Almindelige soldater må ikke standse i hjørner eller på markerede udgange, også indre udgange. De må passere et tomt specialfelt. En soldat der starter der må forlade feltet, men ikke vende tilbage.",
  "Zwykli żołnierze nie mogą zatrzymywać się w rogach ani na oznaczonych wyjściach, również wewnętrznych. Mogą przechodzić przez puste pole zastrzeżone. Żołnierz ustawiony tam na początku może je opuścić, ale nie wrócić.",
  "Звичайні солдати не можуть зупинятися в кутах або на позначених виходах, навіть усередині дошки. Можуть проходити через порожню особливу клітину. Солдат, який почав там, може піти, але не повернутися."
 ],
 "First capture": [
  "Erster Schlag",
  "Première capture",
  "Första slaget",
  "Første slag",
  "Første slag",
  "Pierwsze bicie",
  "Перше захоплення"
 ],
 "After capturing, the same piece may continue with another capture or a king escape. No officers are needed.": [
  "Nach einem Schlag darf dieselbe Figur mit einem weiteren Schlag oder der Königsflucht fortfahren. Es sind keine Offiziere nötig.",
  "Après une capture, la même pièce peut continuer par une autre capture ou une fuite du roi. Aucun officier n’est nécessaire.",
  "Efter ett slag får samma pjäs fortsätta med ett nytt slag eller kungens flykt. Inga officerare behövs.",
  "Etter et slag kan samme brikke fortsette med et nytt slag eller kongens flukt. Ingen offiserer trengs.",
  "Efter et slag må samme brik fortsætte med et nyt slag eller kongens flugt. Ingen officerer kræves.",
  "Po biciu ten sam pionek może kontynuować kolejnym biciem lub ucieczką króla. Oficerowie nie są potrzebni.",
  "Після захоплення та сама фігура може продовжити новим захопленням або побігом короля. Офіцери не потрібні."
 ],
 "Two captures in one turn": [
  "Zwei Schläge in einem Zug",
  "Deux captures en un tour",
  "Två slag på en tur",
  "To slag i én tur",
  "To slag på én tur",
  "Dwa bicia w jednej turze",
  "Два захоплення за один хід"
 ],
 "Both enemies are removed. Continuing after the first capture is optional.": [
  "Beide Gegner werden entfernt. Nach dem ersten Schlag weiterzumachen ist freiwillig.",
  "Les deux ennemis sont retirés. Continuer après la première capture est facultatif.",
  "Båda fienderna tas bort. Att fortsätta efter första slaget är frivilligt.",
  "Begge fiender fjernes. Å fortsette etter første slag er valgfritt.",
  "Begge fjender fjernes. Det er frivilligt at fortsætte efter første slag.",
  "Obaj wrogowie zostają usunięci. Kontynuacja po pierwszym biciu jest dobrowolna.",
  "Обох ворогів знято. Продовжувати після першого захоплення необов’язково."
 ],
 "Hostile square": [
  "Feindliches Feld",
  "Case hostile",
  "Fientlig ruta",
  "Fiendtlig felt",
  "Fjendtligt felt",
  "Wrogie pole",
  "Ворожа клітина"
 ],
 "An empty restricted square can replace a friendly soldier in a capture.": [
  "Ein leeres Sonderfeld kann beim Schlagen einen eigenen Soldaten ersetzen.",
  "Une case réservée vide peut remplacer un soldat allié lors d’une capture.",
  "En tom specialruta kan ersätta en egen soldat vid slag.",
  "Et tomt spesialfelt kan erstatte en egen soldat ved slag.",
  "Et tomt specialfelt kan erstatte en egen soldat ved slag.",
  "Puste pole zastrzeżone może zastąpić własnego żołnierza przy biciu.",
  "Порожня особлива клітина може замінити свого солдата під час захоплення."
 ],
 "The white soldier between black and the empty corner is removed.": [
  "Der weiße Soldat zwischen Schwarz und der leeren Ecke wird entfernt.",
  "Le soldat blanc entre la pièce noire et le coin vide est retiré.",
  "Den vita soldaten mellan svart och det tomma hörnet tas bort.",
  "Den hvite soldaten mellom svart og det tomme hjørnet fjernes.",
  "Den hvide soldat mellem sort og det tomme hjørne fjernes.",
  "Biały żołnierz między czarnym pionkiem i pustym rogiem zostaje usunięty.",
  "Білий солдат між чорною фігурою та порожнім кутом знімається."
 ],
 "Close the ring": [
  "Ring schließen",
  "Fermer le cercle",
  "Slut ringen",
  "Lukk ringen",
  "Luk ringen",
  "Zamknij pierścień",
  "Замкни кільце"
 ],
 "All defenders including the king must be cut off from every edge. One opening remains.": [
  "Alle Verteidiger einschließlich des Königs müssen von jedem Rand abgeschnitten sein. Eine Öffnung bleibt.",
  "Tous les défenseurs, roi compris, doivent être coupés de tous les bords. Il reste une ouverture.",
  "Alla försvarare inklusive kungen måste skäras av från alla kanter. En öppning återstår.",
  "Alle forsvarere inkludert kongen må avskjæres fra alle kanter. Én åpning gjenstår.",
  "Alle forsvarere inklusive kongen skal afskæres fra alle kanter. Én åbning er tilbage.",
  "Wszyscy obrońcy, w tym król, muszą zostać odcięci od każdej krawędzi. Pozostała jedna luka.",
  "Усі захисники, зокрема король, мають бути відрізані від кожного краю. Залишився один отвір."
 ],
 "Attackers win": [
  "Angreifer gewinnen",
  "Victoire des attaquants",
  "Angriparna vinner",
  "Angriperne vinner",
  "Angriberne vinder",
  "Atakujący wygrywają",
  "Нападники перемагають"
 ],
 "The last opening is closed. No defender has a path to the edge free of attackers. Black wins without capturing the king.": [
  "Die letzte Öffnung ist geschlossen. Kein Verteidiger hat einen angreiferfreien Weg zum Rand. Schwarz gewinnt ohne Gefangennahme des Königs.",
  "La dernière ouverture est fermée. Aucun défenseur n’a de chemin vers le bord libre d’attaquants. Les noirs gagnent sans capturer le roi.",
  "Den sista öppningen är stängd. Ingen försvarare har en väg till kanten fri från angripare. Svart vinner utan att fånga kungen.",
  "Den siste åpningen er lukket. Ingen forsvarer har en vei til kanten fri for angripere. Svart vinner uten å fange kongen.",
  "Den sidste åbning er lukket. Ingen forsvarer har en vej til kanten fri for angribere. Sort vinder uden at fange kongen.",
  "Ostatnia luka została zamknięta. Żaden obrońca nie ma drogi do krawędzi wolnej od atakujących. Czarni wygrywają bez pojmania króla.",
  "Останній отвір закрито. Жоден захисник не має шляху до краю без нападників. Чорні перемагають без захоплення короля."
 ],
 "The lone king": [
  "Der einsame König",
  "Le roi isolé",
  "Den ensamma kungen",
  "Den enslige kongen",
  "Den enlige konge",
  "Samotny król",
  "Самотній король"
 ],
 "With corner exits and a strong king, black can win by blocking a lone king on the edge. Close his last legal move.": [
  "Bei Eckausgängen und starkem König kann Schwarz gewinnen, indem es einen einsamen König am Rand blockiert. Versperre seinen letzten legalen Zug.",
  "Avec des sorties aux coins et un roi fort, les noirs peuvent gagner en bloquant un roi isolé au bord. Bloquez son dernier coup légal.",
  "Med hörnutgångar och stark kung kan svart vinna genom att blockera en ensam kung vid kanten. Blockera hans sista lagliga drag.",
  "Med hjørneutganger og sterk konge kan svart vinne ved å blokkere en enslig konge ved kanten. Steng hans siste lovlige trekk.",
  "Med hjørneudgange og stærk konge kan sort vinde ved at blokere en enlig konge ved kanten. Luk hans sidste lovlige træk.",
  "Przy wyjściach w rogach i silnym królu czarni mogą wygrać, blokując samotnego króla na krawędzi. Zablokuj jego ostatni legalny ruch.",
  "За кутових виходів і сильного короля чорні можуть перемогти, заблокувавши самотнього короля біля краю. Перекрий його останній дозволений хід."
 ],
 "No way out": [
  "Kein Ausweg",
  "Pas d’issue",
  "Ingen utväg",
  "Ingen utvei",
  "Ingen udvej",
  "Bez wyjścia",
  "Немає виходу"
 ],
 "The king has no defenders and no legal moves. Black wins even though the king remains on the board.": [
  "Der König hat keine Verteidiger und keinen legalen Zug. Schwarz gewinnt, obwohl der König auf dem Brett bleibt.",
  "Le roi n’a plus de défenseurs ni de coup légal. Les noirs gagnent même si le roi reste sur le plateau.",
  "Kungen har inga försvarare och inga lagliga drag. Svart vinner trots att kungen är kvar på brädet.",
  "Kongen har ingen forsvarere og ingen lovlige trekk. Svart vinner selv om kongen blir på brettet.",
  "Kongen har ingen forsvarere og ingen lovlige træk. Sort vinder selv om kongen bliver på brættet.",
  "Król nie ma obrońców ani legalnych ruchów. Czarni wygrywają, choć król zostaje na planszy.",
  "Король не має захисників і дозволених ходів. Чорні перемагають, хоча король залишається на дошці."
 ],
 "Trap the row": [
  "Reihe einklemmen",
  "Encercler la rangée",
  "Stäng in raden",
  "Steng rekken",
  "Luk rækken",
  "Zamknij rząd",
  "Затисни ряд"
 ],
 "Block both ends of at least two adjacent enemies at the edge and every inward square. An empty restricted corner can close an end.": [
  "Blockiere beide Enden von mindestens zwei benachbarten Feinden am Rand sowie jedes innere Nachbarfeld. Eine leere Sonderecke kann ein Ende schließen.",
  "Bloquez les deux extrémités d’au moins deux ennemis adjacents au bord et chaque case intérieure. Un coin réservé vide peut fermer une extrémité.",
  "Blockera båda ändarna av minst två intilliggande fiender vid kanten och varje inre ruta. Ett tomt specialhörn kan stänga en ände.",
  "Blokker begge ender av minst to tilstøtende fiender ved kanten og hvert indre felt. Et tomt spesialhjørne kan stenge en ende.",
  "Blokér begge ender af mindst to tilstødende fjender ved kanten og hvert indre felt. Et tomt specialhjørne kan lukke en ende.",
  "Zablokuj oba końce co najmniej dwóch sąsiadujących wrogów przy krawędzi oraz każde pole od wewnątrz. Pusty zastrzeżony róg może zamknąć koniec.",
  "Перекрий обидва кінці щонайменше двох сусідніх ворогів біля краю й кожну внутрішню клітину. Порожній особливий кут може закрити кінець."
 ],
 "Shieldwall capture": [
  "Schildwall-Schlag",
  "Capture par mur de boucliers",
  "Sköldmursslag",
  "Skjoldmurslag",
  "Skjoldmursslag",
  "Bicie murem tarcz",
  "Захоплення стіною щитів"
 ],
 "Both soldiers are removed together. A king in the row is not removed by this rule. Requires restricted corners.": [
  "Beide Soldaten werden gleichzeitig entfernt. Ein König in der Reihe wird durch diese Regel nicht entfernt. Erfordert beschränkte Ecken.",
  "Les deux soldats sont retirés ensemble. Un roi dans la rangée n’est pas retiré par cette règle. Nécessite des coins réservés.",
  "Båda soldaterna tas bort tillsammans. En kung i raden tas inte bort enligt denna regel. Kräver begränsade hörn.",
  "Begge soldatene fjernes samtidig. En konge i rekken fjernes ikke av denne regelen. Krever begrensede hjørner.",
  "Begge soldater fjernes samtidig. En konge i rækken fjernes ikke af denne regel. Kræver begrænsede hjørner.",
  "Obaj żołnierze zostają usunięci razem. Króla w rzędzie nie usuwa się tą zasadą. Wymaga zastrzeżonych rogów.",
  "Обох солдатів знімають разом. Король у ряду не знімається за цим правилом. Потрібні особливі кути."
 ],
 "Build a safe fort": [
  "Sichere Festung bauen",
  "Construire un fort sûr",
  "Bygg en säker fästning",
  "Bygg et sikkert fort",
  "Byg en sikker fæstning",
  "Zbuduj bezpieczny fort",
  "Побудуй безпечну фортецю"
 ],
 "The king is on the edge and has room to move. Close the gap with defenders whose wall cannot be captured.": [
  "Der König steht am Rand und hat Platz zum Ziehen. Schließe die Lücke mit Verteidigern, deren Mauer nicht eingenommen werden kann.",
  "Le roi est au bord et dispose d’espace pour bouger. Fermez la brèche avec des défenseurs dont le mur ne peut être capturé.",
  "Kungen står vid kanten och har utrymme att röra sig. Stäng luckan med försvarare vars mur inte kan slås.",
  "Kongen står ved kanten og har plass til å bevege seg. Lukk åpningen med forsvarere hvis mur ikke kan erobres.",
  "Kongen står ved kanten og har plads til at bevæge sig. Luk hullet med forsvarere hvis mur ikke kan erobres.",
  "Król stoi przy krawędzi i ma miejsce na ruch. Zamknij lukę obrońcami, których muru nie można zbić.",
  "Король біля краю й має простір для руху. Закрий прогалину захисниками, стіну яких не можна захопити."
 ],
 "Defenders win": [
  "Verteidiger gewinnen",
  "Victoire des défenseurs",
  "Försvararna vinner",
  "Forsvarerne vinner",
  "Forsvarerne vinder",
  "Obrońcy wygrywają",
  "Захисники перемагають"
 ],
 "The king can move inside the secure fort. Requires shieldwall, corner exits, a strong king and no officers.": [
  "Der König kann sich in der sicheren Festung bewegen. Erfordert Schildwall, Eckausgänge, starken König und keine Offiziere.",
  "Le roi peut se déplacer dans le fort sûr. Nécessite le mur de boucliers, les sorties aux coins, un roi fort et l’absence d’officiers.",
  "Kungen kan röra sig i den säkra fästningen. Kräver sköldmur, hörnutgångar, stark kung och inga officerare.",
  "Kongen kan bevege seg i det sikre fortet. Krever skjoldmur, hjørneutganger, sterk konge og ingen offiserer.",
  "Kongen kan bevæge sig i den sikre fæstning. Kræver skjoldmur, hjørneudgange, stærk konge og ingen officerer.",
  "Król może poruszać się w bezpiecznym forcie. Wymaga muru tarcz, wyjść w rogach, silnego króla i braku oficerów.",
  "Король може рухатися всередині безпечної фортеці. Потрібні стіна щитів, кутові виходи, сильний король і відсутність офіцерів."
 ],
 "Black commander": [
  "Schwarzer Kommandant",
  "Commandant noir",
  "Svart befälhavare",
  "Svart kommandant",
  "Sort kommandant",
  "Czarny dowódca",
  "Чорний командир"
 ],
 "The axe-marked commander jumps over an ordinary white soldier to a free allowed square.": [
  "Der mit Axt markierte Kommandant überspringt einen gewöhnlichen weißen Soldaten auf ein freies erlaubtes Feld.",
  "Le commandant marqué d’une hache saute un soldat blanc ordinaire vers une case libre autorisée.",
  "Den yxmarkerade befälhavaren hoppar över en vanlig vit soldat till en tillåten tom ruta.",
  "Den øksemerkede kommandanten hopper over en vanlig hvit soldat til et ledig tillatt felt.",
  "Den øksemærkede kommandant hopper over en almindelig hvid soldat til et tomt tilladt felt.",
  "Dowódca oznaczony toporem przeskakuje zwykłego białego żołnierza na wolne dozwolone pole.",
  "Командир із сокирою перестрибує звичайного білого солдата на вільну дозволену клітину."
 ],
 "No capture": [
  "Kein Schlag",
  "Pas de capture",
  "Inget slag",
  "Ingen slag",
  "Intet slag",
  "Bez bicia",
  "Без захоплення"
 ],
 "The jumped-over soldier stays on the board.": [
  "Der übersprungene Soldat bleibt auf dem Brett.",
  "Le soldat sauté reste sur le plateau.",
  "Den överhoppade soldaten blir kvar på brädet.",
  "Soldaten som ble hoppet over, blir på brettet.",
  "Den oversprungne soldat bliver på brættet.",
  "Przeskoczony żołnierz zostaje na planszy.",
  "Перестрибнутий солдат залишається на дошці."
 ],
 "White knight": [
  "Weißer Ritter",
  "Cavalier blanc",
  "Vit riddare",
  "Hvit ridder",
  "Hvid ridder",
  "Biały rycerz",
  "Білий лицар"
 ],
 "The knight with a sword jumps over an ordinary black soldier.": [
  "Der Ritter mit Schwert überspringt einen gewöhnlichen schwarzen Soldaten.",
  "Le cavalier à l’épée saute un soldat noir ordinaire.",
  "Riddaren med svärd hoppar över en vanlig svart soldat.",
  "Ridderen med sverd hopper over en vanlig svart soldat.",
  "Ridderen med sværd hopper over en almindelig sort soldat.",
  "Rycerz z mieczem przeskakuje zwykłego czarnego żołnierza.",
  "Лицар із мечем перестрибує звичайного чорного солдата."
 ],
 "Capturing jump": [
  "Schlagsprung",
  "Saut avec capture",
  "Slaghopp",
  "Slaghopp",
  "Slaghop",
  "Skok z biciem",
  "Стрибок із захопленням"
 ],
 "Unlike a commander, the knight removes the jumped-over soldier.": [
  "Anders als der Kommandant entfernt der Ritter den übersprungenen Soldaten.",
  "Contrairement au commandant, le cavalier retire le soldat sauté.",
  "Till skillnad från befälhavaren tar riddaren bort den överhoppade soldaten.",
  "I motsetning til kommandanten fjerner ridderen soldaten den hopper over.",
  "I modsætning til kommandanten fjerner ridderen den oversprungne soldat.",
  "W przeciwieństwie do dowódcy rycerz usuwa przeskoczonego żołnierza.",
  "На відміну від командира, лицар знімає перестрибнутого солдата."
 ],
 "King jump": [
  "Königssprung",
  "Saut du roi",
  "Kungens hopp",
  "Kongens hopp",
  "Kongens hop",
  "Skok króla",
  "Стрибок короля"
 ],
 "The king can jump an ordinary attacker from or onto a restricted square.": [
  "Der König kann einen gewöhnlichen Angreifer von einem Sonderfeld oder auf eines überspringen.",
  "Le roi peut sauter un attaquant ordinaire depuis ou vers une case réservée.",
  "Kungen kan hoppa över en vanlig angripare från eller till en specialruta.",
  "Kongen kan hoppe over en vanlig angriper fra eller til et spesialfelt.",
  "Kongen kan hoppe over en almindelig angriber fra eller til et specialfelt.",
  "Król może przeskoczyć zwykłego atakującego z pola zastrzeżonego lub na nie.",
  "Король може перестрибнути звичайного нападника з особливої клітини або на неї."
 ],
 "Special jump": [
  "Sondersprung",
  "Saut spécial",
  "Specialhopp",
  "Spesialhopp",
  "Specialhop",
  "Skok specjalny",
  "Особливий стрибок"
 ],
 "Here the empty throne also helps capture the attacker.": [
  "Hier hilft der leere Thron zusätzlich, den Angreifer zu schlagen.",
  "Ici, le trône vide aide aussi à capturer l’attaquant.",
  "Här hjälper den tomma tronen också att slå angriparen.",
  "Her hjelper den tomme tronen også med å slå angriperen.",
  "Her hjælper den tomme trone også med at slå angriberen.",
  "Tutaj pusty tron również pomaga zbić atakującego.",
  "Тут порожній трон також допомагає захопити нападника."
 ],
 "Two commanders": [
  "Zwei Kommandanten",
  "Deux commandants",
  "Två befälhavare",
  "To kommandanter",
  "To kommandanter",
  "Dwóch dowódców",
  "Два командири"
 ],
 "Away from the throne and its neighbors, two commanders can trap the king from opposite sides.": [
  "Fern vom Thron und seinen Nachbarfeldern können zwei Kommandanten den König von gegenüberliegenden Seiten einklemmen.",
  "Loin du trône et des cases adjacentes, deux commandants peuvent coincer le roi de part et d’autre.",
  "Bortom tronen och dess grannrutor kan två befälhavare klämma in kungen från motsatta sidor.",
  "Borte fra tronen og nabofeltene kan to kommandanter klemme kongen fra motsatte sider.",
  "Væk fra tronen og nabofelterne kan to kommandanter klemme kongen fra modsatte sider.",
  "Z dala od tronu i sąsiednich pól dwóch dowódców może zacisnąć króla z przeciwnych stron.",
  "Далеко від трону й сусідніх клітин два командири можуть затиснути короля з протилежних боків."
 ],
 "King captured": [
  "König gefangen",
  "Roi capturé",
  "Kungen fångad",
  "Kongen fanget",
  "Kongen fanget",
  "Król pojmany",
  "Короля захоплено"
 ],
 "A commander and an empty corner can also capture the king. In custom games, placing a commander or knight activates these special rules.": [
  "Ein Kommandant und eine leere Ecke können den König ebenfalls fangen. In eigenen Spielen aktiviert das Platzieren eines Kommandanten oder Ritters diese Sonderregeln.",
  "Un commandant et un coin vide peuvent aussi capturer le roi. Dans les jeux personnalisés, placer un commandant ou un cavalier active ces règles spéciales.",
  "En befälhavare och ett tomt hörn kan också fånga kungen. I anpassade spel aktiveras dessa specialregler när en befälhavare eller riddare placeras.",
  "En kommandant og et tomt hjørne kan også fange kongen. I egendefinerte spill aktiveres disse spesialreglene ved å plassere en kommandant eller ridder.",
  "En kommandant og et tomt hjørne kan også fange kongen. I brugerdefinerede spil aktiveres disse specialregler ved at placere en kommandant eller ridder.",
  "Dowódca i pusty róg również mogą pojmać króla. W grach własnych umieszczenie dowódcy lub rycerza aktywuje te specjalne zasady.",
  "Командир і порожній кут також можуть захопити короля. У власних іграх розміщення командира або лицаря активує ці особливі правила."
 ],
 "Continue with the same piece": [
  "Mit derselben Figur fortfahren",
  "Continuer avec la même pièce",
  "Fortsätt med samma pjäs",
  "Fortsett med samme brikke",
  "Fortsæt med samme brik",
  "Kontynuuj tym samym pionkiem",
  "Продовжуй тією самою фігурою"
 ],
 "The first soldier is gone. The highlighted second move captures another soldier.": [
  "Der erste Soldat ist entfernt. Der markierte zweite Zug schlägt einen weiteren Soldaten.",
  "Le premier soldat a disparu. Le deuxième coup indiqué capture un autre soldat.",
  "Den första soldaten är borta. Det markerade andra draget slår en annan soldat.",
  "Den første soldaten er borte. Det markerte andre trekket slår en annen soldat.",
  "Den første soldat er væk. Det markerede andet træk slår endnu en soldat.",
  "Pierwszy żołnierz został usunięty. Zaznaczony drugi ruch zbija kolejnego żołnierza.",
  "Першого солдата знято. Позначений другий хід захоплює ще одного солдата."
 ],
 "Nine strategy games. One king.": [
  "Neun Strategiespiele. Ein König.",
  "Neuf jeux de stratégie. Un roi.",
  "Nio strategispel. En kung.",
  "Ni strategispill. Én konge.",
  "Ni strategispil. Én konge.",
  "Dziewięć gier strategicznych. Jeden król.",
  "Дев’ять стратегічних ігор. Один король."
 ],
 "Copy for ChatGPT": [
  "Für ChatGPT kopieren",
  "Copier pour ChatGPT",
  "Kopiera för ChatGPT",
  "Kopier for ChatGPT",
  "Kopiér til ChatGPT",
  "Kopiuj dla ChatGPT",
  "Копіювати для ChatGPT"
 ],
 "Opponent is thinking…": [
  "Gegner denkt nach…",
  "L’adversaire réfléchit…",
  "Motståndaren tänker…",
  "Motstanderen tenker…",
  "Modstanderen tænker…",
  "Przeciwnik myśli…",
  "Суперник думає…"
 ],
 "No moves yet.": [
  "Noch keine Züge.",
  "Aucun coup pour le moment.",
  "Inga drag än.",
  "Ingen trekk ennå.",
  "Ingen træk endnu.",
  "Brak ruchów.",
  "Ходів ще немає."
 ],
 "Save your progress or start over.": [
  "Speichere deinen Fortschritt oder beginne neu.",
  "Enregistrez votre progression ou recommencez.",
  "Spara framstegen eller börja om.",
  "Lagre fremgangen eller begynn på nytt.",
  "Gem dine fremskridt eller begynd forfra.",
  "Zapisz postępy lub zacznij od nowa.",
  "Збережи прогрес або почни заново."
 ],
 "Back to game": [
  "Zurück zum Spiel",
  "Revenir à la partie",
  "Tillbaka till spelet",
  "Tilbake til spillet",
  "Tilbage til spillet",
  "Wróć do gry",
  "Повернутися до гри"
 ],
 "Start over?": [
  "Neu beginnen?",
  "Recommencer ?",
  "Börja om?",
  "Begynne på nytt?",
  "Begynde forfra?",
  "Zacząć od nowa?",
  "Почати заново?"
 ],
 "The current position will be lost.": [
  "Die aktuelle Stellung geht verloren.",
  "La position actuelle sera perdue.",
  "Den nuvarande ställningen försvinner.",
  "Den nåværende stillingen går tapt.",
  "Den nuværende stilling går tabt.",
  "Bieżąca pozycja zostanie utracona.",
  "Поточну позицію буде втрачено."
 ],
 "Start over": [
  "Neu beginnen",
  "Recommencer",
  "Börja om",
  "Begynn på nytt",
  "Begynd forfra",
  "Zacznij od nowa",
  "Почати заново"
 ],
 "Start a new game?": [
  "Ein neues Spiel starten?",
  "Commencer une nouvelle partie ?",
  "Starta ett nytt spel?",
  "Starte et nytt spill?",
  "Start et nyt spil?",
  "Rozpocząć nową grę?",
  "Почати нову гру?"
 ],
 "The saved game will be deleted.": [
  "Die gespeicherte Partie wird gelöscht.",
  "La partie sauvegardée sera supprimée.",
  "Det sparade partiet tas bort.",
  "Det lagrede partiet slettes.",
  "Det gemte parti slettes.",
  "Zapisana partia zostanie usunięta.",
  "Збережену партію буде видалено."
 ],
 "Could not open the game": [
  "Partie konnte nicht geöffnet werden",
  "Impossible d’ouvrir la partie",
  "Kunde inte öppna spelet",
  "Kunne ikke åpne spillet",
  "Kunne ikke åbne spillet",
  "Nie udało się otworzyć gry",
  "Не вдалося відкрити гру"
 ],
 "The saved game is damaged. Delete it to start over.": [
  "Die gespeicherte Partie ist beschädigt. Lösche sie, um neu zu beginnen.",
  "La partie sauvegardée est endommagée. Supprimez-la pour recommencer.",
  "Det sparade partiet är skadat. Ta bort det för att börja om.",
  "Det lagrede partiet er skadet. Slett det for å begynne på nytt.",
  "Det gemte parti er beskadiget. Slet det for at begynde forfra.",
  "Zapisana partia jest uszkodzona. Usuń ją, aby zacząć od nowa.",
  "Збережену партію пошкоджено. Видали її, щоб почати заново."
 ],
 "Delete saved game": [
  "Gespeicherte Partie löschen",
  "Supprimer la partie sauvegardée",
  "Ta bort sparat parti",
  "Slett lagret parti",
  "Slet gemt parti",
  "Usuń zapisaną partię",
  "Видалити збережену партію"
 ],
 "Could not save. Return to the game or exit without saving.": [
  "Speichern fehlgeschlagen. Kehre zum Spiel zurück oder verlasse es ohne Speichern.",
  "Enregistrement impossible. Revenez à la partie ou quittez sans enregistrer.",
  "Kunde inte spara. Återgå till spelet eller avsluta utan att spara.",
  "Kunne ikke lagre. Gå tilbake til spillet eller avslutt uten å lagre.",
  "Kunne ikke gemme. Gå tilbage til spillet eller afslut uden at gemme.",
  "Nie udało się zapisać. Wróć do gry lub wyjdź bez zapisywania.",
  "Не вдалося зберегти. Повернися до гри або вийди без збереження."
 ],
 "Could not delete the saved game.": [
  "Gespeicherte Partie konnte nicht gelöscht werden.",
  "Impossible de supprimer la partie sauvegardée.",
  "Kunde inte ta bort det sparade partiet.",
  "Kunne ikke slette det lagrede partiet.",
  "Kunne ikke slette det gemte parti.",
  "Nie udało się usunąć zapisanej partii.",
  "Не вдалося видалити збережену партію."
 ],
 "History copied.": [
  "Verlauf kopiert.",
  "Historique copié.",
  "Historiken kopierades.",
  "Historikk kopiert.",
  "Historik kopieret.",
  "Skopiowano historię.",
  "Історію скопійовано."
 ],
 "Select and copy the text manually.": [
  "Wähle und kopiere den Text manuell.",
  "Sélectionnez et copiez le texte manuellement.",
  "Markera och kopiera texten manuellt.",
  "Merk og kopier teksten manuelt.",
  "Markér og kopiér teksten manuelt.",
  "Zaznacz i skopiuj tekst ręcznie.",
  "Виділи й скопіюй текст вручну."
 ],
 "Game transcript": [
  "Partieprotokoll",
  "Transcription de la partie",
  "Partiprotokoll",
  "Partiprotokoll",
  "Partiprotokol",
  "Zapis partii",
  "Текст партії"
 ],
 "Tournament rules": [
  "Turnierregeln",
  "Règles de tournoi",
  "Turneringsregler",
  "Turneringsregler",
  "Turneringsregler",
  "Zasady turniejowe",
  "Турнірні правила"
 ],
 "The defenders are surrounded": [
  "Die Verteidiger sind umzingelt",
  "Les défenseurs sont encerclés",
  "Försvararna är omringade",
  "Forsvarerne er omringet",
  "Forsvarerne er omringet",
  "Obrońcy są otoczeni",
  "Захисників оточено"
 ],
 "The king is trapped": [
  "Der König ist eingeschlossen",
  "Le roi est piégé",
  "Kungen är instängd",
  "Kongen er fanget",
  "Kongen er fanget",
  "Król jest uwięziony",
  "Короля заблоковано"
 ],
 "Threefold repetition": [
  "Dreifache Wiederholung",
  "Triple répétition",
  "Trefaldig upprepning",
  "Tredobbelt gjentakelse",
  "Trefoldig gentagelse",
  "Trzykrotne powtórzenie",
  "Триразове повторення"
 ],
 "The opponent has no legal moves": [
  "Der Gegner hat keine legalen Züge",
  "L’adversaire n’a aucun coup légal",
  "Motståndaren har inga lagliga drag",
  "Motstanderen har ingen lovlige trekk",
  "Modstanderen har ingen lovlige træk",
  "Przeciwnik nie ma legalnych ruchów",
  "У суперника немає дозволених ходів"
 ],
 "Game in progress": [
  "Partie läuft",
  "Partie en cours",
  "Parti pågår",
  "Parti pågår",
  "Parti i gang",
  "Partia w toku",
  "Партія триває"
 ],
 "Analyze my game in": [
  "Analysiere meine Partie in",
  "Analysez ma partie de",
  "Analysera mitt parti i",
  "Analyser partiet mitt i",
  "Analysér mit parti i",
  "Przeanalizuj moją partię w",
  "Проаналізуй мою партію в"
 ],
 "playing as": [
  "als",
  "en jouant",
  "som",
  "som",
  "som",
  "grając jako",
  "за"
 ],
 "Board (0 empty, 1 black, 2 white, 3 king)": [
  "Brett (0 leer, 1 schwarz, 2 weiß, 3 König)",
  "Plateau (0 vide, 1 noir, 2 blanc, 3 roi)",
  "Bräde (0 tom, 1 svart, 2 vit, 3 kung)",
  "Brett (0 tom, 1 svart, 2 hvit, 3 konge)",
  "Bræt (0 tom, 1 sort, 2 hvid, 3 konge)",
  "Plansza (0 puste, 1 czarne, 2 białe, 3 król)",
  "Дошка (0 порожньо, 1 чорні, 2 білі, 3 король)"
 ],
 "Next turn": [
  "Nächster Zug",
  "Prochain tour",
  "Nästa tur",
  "Neste tur",
  "Næste tur",
  "Następny ruch",
  "Наступний хід"
 ],
 "captured": [
  "geschlagen",
  "capturé",
  "slaget",
  "slått",
  "slået",
  "zbito",
  "захоплено"
 ],
 "Previous game": [
  "Vorheriges Spiel",
  "Partie précédente",
  "Föregående spel",
  "Forrige spill",
  "Forrige spil",
  "Poprzednia gra",
  "Попередня гра"
 ],
 "A compact Irish duel. Eight attackers against four defenders and their king.": [
  "Ein kompaktes irisches Duell. Acht Angreifer gegen vier Verteidiger und ihren König.",
  "Un duel irlandais compact. Huit attaquants contre quatre défenseurs et leur roi.",
  "En kompakt irländsk duell. Åtta angripare mot fyra försvarare och deras kung.",
  "En kompakt irsk duell. Åtte angripere mot fire forsvarere og kongen deres.",
  "En kompakt irsk duel. Otte angribere mod fire forsvarere og deres konge.",
  "Kompaktowy irlandzki pojedynek. Ośmiu atakujących przeciw czterem obrońcom i królowi.",
  "Компактна ірландська дуель. Вісім нападників проти чотирьох захисників і короля."
 ],
 "The Sámi game recorded in 1732. The king escapes through any edge.": [
  "Das 1732 dokumentierte samische Spiel. Der König entkommt über einen beliebigen Rand.",
  "Le jeu sámi documenté en 1732. Le roi s’échappe par n’importe quel bord.",
  "Det samiska spelet dokumenterat 1732. Kungen flyr till valfri kant.",
  "Det samiske spillet dokumentert i 1732. Kongen unnslipper via valgfri kant.",
  "Det samiske spil dokumenteret i 1732. Kongen undslipper via en vilkårlig kant.",
  "Gra Samów opisana w 1732 roku. Król ucieka przez dowolną krawędź.",
  "Саамська гра, описана 1732 року. Король тікає через будь-який край."
 ],
 "Modern tournament rules with shieldwall captures and a strong king.": [
  "Moderne Turnierregeln mit Schildwall und starkem König.",
  "Règles de tournoi modernes avec mur de boucliers et roi fort.",
  "Moderna turneringsregler med sköldmur och stark kung.",
  "Moderne turneringsregler med skjoldmur og sterk konge.",
  "Moderne turneringsregler med skjoldmur og stærk konge.",
  "Nowoczesne zasady turniejowe z murem tarcz i silnym królem.",
  "Сучасні турнірні правила зі стіною щитів і сильним королем."
 ],
 "Four commanders, a knight, special jumps and optional capture chains.": [
  "Vier Kommandanten, ein Ritter, besondere Sprünge und freiwillige Schlagketten.",
  "Quatre commandants, un cavalier, des sauts spéciaux et des chaînes de captures facultatives.",
  "Fyra befälhavare, en riddare, specialhopp och frivilliga slagkedjor.",
  "Fire kommandanter, en ridder, spesielle hopp og valgfrie slagkjeder.",
  "Fire kommandanter, en ridder, særlige hop og valgfrie slagkæder.",
  "Czterech dowódców, rycerz, specjalne skoki i dobrowolne serie bić.",
  "Чотири командири, лицар, особливі стрибки та необов’язкові ланцюжки захоплень."
 ],
 "Continue capturing or finish your turn": [
  "Weiterschlagen oder Zug beenden",
  "Continuer les captures ou terminer le tour",
  "Fortsätt slå eller avsluta turen",
  "Fortsett å slå eller avslutt turen",
  "Fortsæt med at slå eller afslut turen",
  "Kontynuuj bicie lub zakończ turę",
  "Продовжуй захоплення або заверши хід"
 ],
 "C: commander · N: knight": [
  "C: Kommandant · N: Ritter",
  "C : commandant · N : cavalier",
  "C: befälhavare · N: riddare",
  "C: kommandant · N: ridder",
  "C: kommandant · N: ridder",
  "C: dowódca · N: rycerz",
  "C: командир · N: лицар"
 ],
 "Repetition: White loses": [
  "Wiederholung: Weiß verliert",
  "Répétition : les blancs perdent",
  "Upprepning: vit förlorar",
  "Gjentakelse: hvit taper",
  "Gentagelse: hvid taber",
  "Powtórzenie: białe przegrywają",
  "Повторення: білі програють"
 ],
 "0 empty, 1 black, 2 white, 3 king, 4 commander, 5 knight": [
  "0 leer, 1 schwarz, 2 weiß, 3 König, 4 Kommandant, 5 Ritter",
  "0 vide, 1 noir, 2 blanc, 3 roi, 4 commandant, 5 cavalier",
  "0 tom, 1 svart, 2 vit, 3 kung, 4 befälhavare, 5 riddare",
  "0 tom, 1 svart, 2 hvit, 3 konge, 4 kommandant, 5 ridder",
  "0 tom, 1 sort, 2 hvid, 3 konge, 4 kommandant, 5 ridder",
  "0 puste, 1 czarne, 2 białe, 3 król, 4 dowódca, 5 rycerz",
  "0 порожньо, 1 чорні, 2 білі, 3 король, 4 командир, 5 лицар"
 ],
 "Piece movement, captures and screen transitions": [
  "Figurenbewegungen, Schläge und Bildschirmübergänge",
  "Déplacement des pièces, captures et transitions",
  "Pjäsrörelser, slag och skärmövergångar",
  "Brikkebevegelser, slag og skjermoverganger",
  "Brikbevægelser, slag og skærmovergange",
  "Ruch pionków, bicia i przejścia ekranów",
  "Рух фігур, захоплення та переходи екранів"
 ],
 "Total thinking time per player. No time added after a move.": [
  "Gesamtbedenkzeit pro Spieler. Kein Zeitbonus nach einem Zug.",
  "Temps total par joueur. Aucun ajout après un coup.",
  "Total betänketid per spelare. Ingen tid läggs till efter drag.",
  "Total tenketid per spiller. Ingen tilleggstid etter trekk.",
  "Samlet tænketid pr. spiller. Ingen ekstra tid efter et træk.",
  "Łączny czas na gracza. Bez doliczania czasu po ruchu.",
  "Загальний час на гравця. Після ходу час не додається."
 ],
 "Undo and redo are available after a timed game ends.": [
  "Rückgängig und Wiederholen sind nach Ende einer Zeitpartie verfügbar.",
  "Annuler et rétablir sont disponibles après la fin d’une partie chronométrée.",
  "Ångra och gör om är tillgängliga efter ett tidsparti.",
  "Angre og gjør om er tilgjengelig etter et tidsparti.",
  "Fortryd og gentag er tilgængelige efter et tidsparti.",
  "Cofanie i ponawianie są dostępne po zakończeniu partii na czas.",
  "Скасування й повторення доступні після завершення партії з часом."
 ],
 "The game and both clocks are paused.": [
  "Partie und beide Uhren sind pausiert.",
  "La partie et les deux horloges sont en pause.",
  "Partiet och båda klockorna är pausade.",
  "Partiet og begge klokkene er satt på pause.",
  "Partiet og begge ure er sat på pause.",
  "Partia i oba zegary są wstrzymane.",
  "Партію й обидва годинники призупинено."
 ],
 "Win rate vs AI": [
  "Siegquote gegen KI",
  "Taux de victoire contre l’IA",
  "Vinstprocent mot AI",
  "Seiersprosent mot KI",
  "Sejrsprocent mod AI",
  "Odsetek zwycięstw z AI",
  "Відсоток перемог проти ШІ"
 ],
 "Games by variant": [
  "Partien nach Variante",
  "Parties par variante",
  "Partier per variant",
  "Partier per variant",
  "Partier pr. variant",
  "Partie według wariantu",
  "Партії за варіантами"
 ],
 "Could not save the profile. Check available storage.": [
  "Profil konnte nicht gespeichert werden. Prüfe den Speicherplatz.",
  "Impossible d’enregistrer le profil. Vérifiez l’espace disponible.",
  "Kunde inte spara profilen. Kontrollera lagringsutrymmet.",
  "Kunne ikke lagre profilen. Sjekk lagringsplassen.",
  "Kunne ikke gemme profilen. Kontrollér lagerpladsen.",
  "Nie udało się zapisać profilu. Sprawdź wolne miejsce.",
  "Не вдалося зберегти профіль. Перевір вільне місце."
 ],
 "Ranked solved": [
  "Gewertet gelöst",
  "Résolus en classé",
  "Rankade lösta",
  "Rangerte løste",
  "Rangerede løste",
  "Rozwiązane rankingowe",
  "Розв’язано рейтингових"
 ],
 "Ranked attempts": [
  "Gewertete Versuche",
  "Tentatives classées",
  "Rankade försök",
  "Rangerte forsøk",
  "Rangerede forsøg",
  "Próby rankingowe",
  "Рейтингові спроби"
 ],
 "Total solved": [
  "Insgesamt gelöst",
  "Total résolu",
  "Totalt lösta",
  "Totalt løst",
  "I alt løst",
  "Łącznie rozwiązano",
  "Усього розв’язано"
 ],
 "Current solve streak": [
  "Aktuelle Lösungsserie",
  "Série actuelle de résolutions",
  "Aktuell lösningssvit",
  "Nåværende løsningsrekke",
  "Aktuel løsningsstime",
  "Bieżąca seria rozwiązań",
  "Поточна серія розв’язань"
 ],
 "Puzzle history": [
  "Aufgabenverlauf",
  "Historique des problèmes",
  "Pusselhistorik",
  "Oppgavehistorikk",
  "Opgavehistorik",
  "Historia łamigłówek",
  "Історія головоломок"
 ],
 "Puzzle": [
  "Aufgabe",
  "Problème",
  "Pussel",
  "Oppgave",
  "Opgave",
  "Łamigłówka",
  "Головоломка"
 ],
 "No ranked puzzle results yet": [
  "Noch keine gewerteten Aufgabenergebnisse",
  "Aucun résultat classé pour le moment",
  "Inga rankade pusselresultat än",
  "Ingen rangerte oppgaveresultater ennå",
  "Ingen rangerede opgaveresultater endnu",
  "Brak wyników rankingowych łamigłówek",
  "Ще немає рейтингових результатів головоломок"
 ],
 "Rating by game": [
  "Wertung nach Spiel",
  "Classement par jeu",
  "Rating per spel",
  "Rating per spill",
  "Rating pr. spil",
  "Ranking według gry",
  "Рейтинг за іграми"
 ],
 "Rating progress": [
  "Wertungsverlauf",
  "Évolution du classement",
  "Ratingutveckling",
  "Ratingutvikling",
  "Ratingudvikling",
  "Postęp rankingu",
  "Динаміка рейтингу"
 ],
 "Rating history": [
  "Wertungshistorie",
  "Historique du classement",
  "Ratinghistorik",
  "Ratinghistorikk",
  "Ratinghistorik",
  "Historia rankingu",
  "Історія рейтингу"
 ],
 "Show more": [
  "Mehr anzeigen",
  "Afficher plus",
  "Visa fler",
  "Vis flere",
  "Vis flere",
  "Pokaż więcej",
  "Показати ще"
 ],
 "No rated games": [
  "Keine gewerteten Partien",
  "Aucune partie classée",
  "Inga rankade partier",
  "Ingen rangerte partier",
  "Ingen rangerede partier",
  "Brak gier rankingowych",
  "Немає рейтингових ігор"
 ],
 "Overall": [
  "Gesamt",
  "Global",
  "Totalt",
  "Totalt",
  "Samlet",
  "Ogółem",
  "Загальний"
 ],
 "games": [
  "Partien",
  "parties",
  "partier",
  "partier",
  "partier",
  "partii",
  "партій"
 ],
 "Matched opponent": [
  "Zugewiesener Gegner",
  "Adversaire associé",
  "Matchad motståndare",
  "Matchet motstander",
  "Matchet modstander",
  "Dobrany przeciwnik",
  "Підібраний суперник"
 ],
 "Undo makes this game unrated.": [
  "Rückgängig macht diese Partie ungewertet.",
  "Annuler rend cette partie non classée.",
  "Ångra gör partiet orankat.",
  "Angre gjør partiet urangert.",
  "Fortryd gør partiet urangeret.",
  "Cofnięcie wyłącza ranking tej partii.",
  "Скасування ходу робить партію нерейтинговою."
 ],
 "Time used": [
  "Verbrauchte Zeit",
  "Temps utilisé",
  "Använd tid",
  "Brukt tid",
  "Brugt tid",
  "Wykorzystany czas",
  "Витрачений час"
 ],
 "Local game": [
  "Lokales Spiel",
  "Partie locale",
  "Lokalt spel",
  "Lokalt spill",
  "Lokalt spil",
  "Gra lokalna",
  "Локальна гра"
 ],
 " wins": [
  " gewinnt",
  " gagne",
  " vinner",
  " vinner",
  " vinder",
  " wygrywa",
  " перемагає"
 ],
 "View board": [
  "Brett ansehen",
  "Voir le plateau",
  "Visa brädet",
  "Vis brettet",
  "Vis brættet",
  "Zobacz planszę",
  "Переглянути дошку"
 ],
 "No custom games yet": [
  "Noch keine eigenen Spiele",
  "Aucun jeu personnalisé",
  "Inga anpassade spel än",
  "Ingen egendefinerte spill ennå",
  "Ingen brugerdefinerede spil endnu",
  "Brak własnych gier",
  "Ще немає власних ігор"
 ],
 "Sort by": [
  "Sortieren nach",
  "Trier par",
  "Sortera efter",
  "Sorter etter",
  "Sortér efter",
  "Sortuj według",
  "Сортувати за"
 ],
 "Default": [
  "Standard",
  "Par défaut",
  "Standard",
  "Standard",
  "Standard",
  "Domyślnie",
  "За замовчуванням"
 ],
 "Recently played": [
  "Zuletzt gespielt",
  "Joués récemment",
  "Nyligen spelade",
  "Nylig spilt",
  "Senest spillet",
  "Ostatnio grane",
  "Нещодавно зіграні"
 ],
 "Cards": [
  "Karten",
  "Cartes",
  "Kort",
  "Kort",
  "Kort",
  "Karty",
  "Картки"
 ],
 "Grid": [
  "Raster",
  "Grille",
  "Rutnät",
  "Rutenett",
  "Gitter",
  "Siatka",
  "Сітка"
 ],
 "Done": [
  "Fertig",
  "Terminé",
  "Klart",
  "Ferdig",
  "Færdig",
  "Gotowe",
  "Готово"
 ],
 "No favorites yet": [
  "Noch keine Favoriten",
  "Aucun favori",
  "Inga favoriter än",
  "Ingen favoritter ennå",
  "Ingen favoritter endnu",
  "Brak ulubionych",
  "Ще немає обраного"
 ],
 "No visible games": [
  "Keine sichtbaren Spiele",
  "Aucun jeu visible",
  "Inga synliga spel",
  "Ingen synlige spill",
  "Ingen synlige spil",
  "Brak widocznych gier",
  "Немає видимих ігор"
 ],
 "Show all games": [
  "Alle Spiele anzeigen",
  "Afficher tous les jeux",
  "Visa alla spel",
  "Vis alle spill",
  "Vis alle spil",
  "Pokaż wszystkie gry",
  "Показати всі ігри"
 ],
 "Add to favorites": [
  "Zu Favoriten hinzufügen",
  "Ajouter aux favoris",
  "Lägg till i favoriter",
  "Legg til i favoritter",
  "Føj til favoritter",
  "Dodaj do ulubionych",
  "Додати до обраного"
 ],
 "Remove from favorites": [
  "Aus Favoriten entfernen",
  "Retirer des favoris",
  "Ta bort från favoriter",
  "Fjern fra favoritter",
  "Fjern fra favoritter",
  "Usuń z ulubionych",
  "Видалити з обраного"
 ],
 "Filter games": [
  "Spiele filtern",
  "Filtrer les jeux",
  "Filtrera spel",
  "Filtrer spill",
  "Filtrér spil",
  "Filtruj gry",
  "Фільтрувати ігри"
 ],
 "Manage games": [
  "Spiele verwalten",
  "Gérer les jeux",
  "Hantera spel",
  "Administrer spill",
  "Administrer spil",
  "Zarządzaj grami",
  "Керувати іграми"
 ],
 "Hidden": [
  "Ausgeblendet",
  "Masqué",
  "Dold",
  "Skjult",
  "Skjult",
  "Ukryte",
  "Приховано"
 ],
 "Delete this custom game and its unfinished matches? Completed statistics will stay.": [
  "Dieses eigene Spiel und seine offenen Partien löschen? Abgeschlossene Statistiken bleiben erhalten.",
  "Supprimer ce jeu personnalisé et ses parties inachevées ? Les statistiques terminées seront conservées.",
  "Ta bort detta anpassade spel och dess oavslutade partier? Slutförd statistik bevaras.",
  "Slette dette egendefinerte spillet og uferdige partier? Fullført statistikk beholdes.",
  "Slet dette brugerdefinerede spil og dets uafsluttede partier? Afsluttet statistik bevares.",
  "Usunąć własną grę i jej niedokończone partie? Statystyki zakończonych partii pozostaną.",
  "Видалити цю власну гру та незавершені партії? Статистика завершених партій залишиться."
 ],
 "Replace the current draft with the imported game?": [
  "Aktuellen Entwurf durch importiertes Spiel ersetzen?",
  "Remplacer le brouillon actuel par le jeu importé ?",
  "Ersätta nuvarande utkast med importerat spel?",
  "Erstatte gjeldende utkast med importert spill?",
  "Erstat det nuværende udkast med importeret spil?",
  "Zastąpić bieżący szkic zaimportowaną grą?",
  "Замінити поточну чернетку імпортованою грою?"
 ],
 "Enter a name (1–40 characters).": [
  "Gib einen Namen ein (1–40 Zeichen).",
  "Saisissez un nom (1 à 40 caractères).",
  "Ange ett namn (1–40 tecken).",
  "Skriv inn et navn (1–40 tegn).",
  "Indtast et navn (1–40 tegn).",
  "Wpisz nazwę (1–40 znaków).",
  "Введи назву (1–40 символів)."
 ],
 "Place one king and at least one attacker. The king cannot start on an exit.": [
  "Platziere einen König und mindestens einen Angreifer. Der König darf nicht auf einem Ausgang starten.",
  "Placez un roi et au moins un attaquant. Le roi ne peut commencer sur une sortie.",
  "Placera en kung och minst en angripare. Kungen får inte börja på en utgång.",
  "Plasser én konge og minst én angriper. Kongen kan ikke starte på en utgang.",
  "Placér én konge og mindst én angriber. Kongen må ikke starte på en udgang.",
  "Umieść jednego króla i co najmniej jednego atakującego. Król nie może zaczynać na wyjściu.",
  "Розмісти одного короля й щонайменше одного нападника. Король не може починати на виході."
 ],
 "Incompatible rules or starting position. Check the settings and board.": [
  "Unvereinbare Regeln oder Ausgangsstellung. Prüfe Einstellungen und Brett.",
  "Règles ou position initiale incompatibles. Vérifiez les paramètres et le plateau.",
  "Oförenliga regler eller startposition. Kontrollera inställningar och bräde.",
  "Uforenlige regler eller startposisjon. Sjekk innstillinger og brett.",
  "Uforenelige regler eller startposition. Kontrollér indstillinger og bræt.",
  "Niezgodne zasady lub pozycja początkowa. Sprawdź ustawienia i planszę.",
  "Несумісні правила або початкова позиція. Перевір налаштування й дошку."
 ],
 "Could not save. Check available storage.": [
  "Speichern fehlgeschlagen. Prüfe den Speicherplatz.",
  "Enregistrement impossible. Vérifiez l’espace disponible.",
  "Kunde inte spara. Kontrollera lagringsutrymmet.",
  "Kunne ikke lagre. Sjekk lagringsplassen.",
  "Kunne ikke gemme. Kontrollér lagerpladsen.",
  "Nie udało się zapisać. Sprawdź wolne miejsce.",
  "Не вдалося зберегти. Перевір вільне місце."
 ],
 "Existing saved matches keep their original rules.": [
  "Vorhandene gespeicherte Partien behalten ihre ursprünglichen Regeln.",
  "Les parties déjà sauvegardées conservent leurs règles d’origine.",
  "Befintliga sparade partier behåller sina ursprungliga regler.",
  "Eksisterende lagrede partier beholder sine opprinnelige regler.",
  "Eksisterende gemte partier beholder deres oprindelige regler.",
  "Zapisane partie zachowują pierwotne zasady.",
  "Наявні збережені партії зберігають початкові правила."
 ],
 "A side with no legal move loses.": [
  "Eine Seite ohne legalen Zug verliert.",
  "Un camp sans coup légal perd.",
  "En sida utan lagligt drag förlorar.",
  "En side uten lovlig trekk taper.",
  "En side uden lovligt træk taber.",
  "Strona bez legalnego ruchu przegrywa.",
  "Сторона без дозволеного ходу програє."
 ],
 "The king helps capture soldiers. Empty restricted squares are hostile.": [
  "Der König hilft beim Schlagen von Soldaten. Leere Sonderfelder sind feindlich.",
  "Le roi aide à capturer les soldats. Les cases réservées vides sont hostiles.",
  "Kungen hjälper till att slå soldater. Tomma specialrutor är fientliga.",
  "Kongen hjelper med å slå soldater. Tomme spesialfelt er fiendtlige.",
  "Kongen hjælper med at slå soldater. Tomme specialfelter er fjendtlige.",
  "Król pomaga bić żołnierzy. Puste pola zastrzeżone są wrogie.",
  "Король допомагає захоплювати солдатів. Порожні особливі клітини ворожі."
 ],
 "On the throne, capture the king from four sides; beside it, three.": [
  "Auf dem Thron wird der König von vier Seiten gefangen, daneben von drei.",
  "Sur le trône, capturez le roi de quatre côtés ; à côté, de trois.",
  "På tronen fångas kungen från fyra sidor, intill den från tre.",
  "På tronen fanges kongen fra fire sider, ved siden av den fra tre.",
  "På tronen fanges kongen fra fire sider, ved siden af den fra tre.",
  "Na tronie króla chwyta się z czterech stron, obok z trzech.",
  "На троні короля захоплюють із чотирьох боків, поруч — із трьох."
 ],
 "After a capture, continuing with the same piece is optional; further steps must capture or let the king escape.": [
  "Nach einem Schlag ist das Weiterspielen mit derselben Figur freiwillig; weitere Schritte müssen schlagen oder den König entkommen lassen.",
  "Après une capture, continuer avec la même pièce est facultatif ; les coups suivants doivent capturer ou permettre la fuite du roi.",
  "Efter ett slag är fortsatt spel med samma pjäs frivilligt; fortsatta drag måste slå eller låta kungen fly.",
  "Etter et slag er det valgfritt å fortsette med samme brikke; videre trekk må slå eller la kongen flykte.",
  "Efter et slag er det frivilligt at fortsætte med samme brik; yderligere træk skal slå eller lade kongen flygte.",
  "Po biciu kontynuacja tym samym pionkiem jest dobrowolna; kolejne ruchy muszą bić lub pozwolić królowi uciec.",
  "Після захоплення продовження тією самою фігурою необов’язкове; подальші ходи мають захоплювати або дозволяти королю втекти."
 ],
 "Confirm": [
  "Bestätigen",
  "Confirmer",
  "Bekräfta",
  "Bekreft",
  "Bekræft",
  "Potwierdź",
  "Підтвердити"
 ],
 "After capturing, the same piece may continue with another capture or a king escape.": [
  "Nach einem Schlag darf dieselbe Figur mit einem weiteren Schlag oder der Königsflucht fortfahren.",
  "Après une capture, la même pièce peut continuer avec une autre capture ou une fuite du roi.",
  "Efter ett slag får samma pjäs fortsätta med ett nytt slag eller kungens flykt.",
  "Etter et slag kan samme brikke fortsette med et nytt slag eller kongens flukt.",
  "Efter et slag må samme brik fortsætte med et nyt slag eller kongens flugt.",
  "Po biciu ten sam pionek może kontynuować kolejnym biciem lub ucieczką króla.",
  "Після захоплення та сама фігура може продовжити новим захопленням або побігом короля."
 ],
 "Choose a piece": [
  "Wähle eine Figur",
  "Choisissez une pièce",
  "Välj en pjäs",
  "Velg en brikke",
  "Vælg en brik",
  "Wybierz pionek",
  "Вибери фігуру"
 ],
 "Find the move": [
  "Finde den Zug",
  "Trouver le coup",
  "Hitta draget",
  "Finn trekket",
  "Find trækket",
  "Znajdź ruch",
  "Знайди хід"
 ],
 "Not the solution. Try another move.": [
  "Nicht die Lösung. Probiere einen anderen Zug.",
  "Ce n’est pas la solution. Essayez un autre coup.",
  "Inte lösningen. Prova ett annat drag.",
  "Ikke løsningen. Prøv et annet trekk.",
  "Ikke løsningen. Prøv et andet træk.",
  "To nie rozwiązanie. Spróbuj innego ruchu.",
  "Це не розв’язок. Спробуй інший хід."
 ],
 "Solved without help": [
  "Ohne Hilfe gelöst",
  "Résolus sans aide",
  "Lösta utan hjälp",
  "Løst uten hjelp",
  "Løst uden hjælp",
  "Rozwiązane bez pomocy",
  "Розв’язано без допомоги"
 ],
 "Progress could not be saved.": [
  "Fortschritt konnte nicht gespeichert werden.",
  "Impossible d’enregistrer la progression.",
  "Kunde inte spara framstegen.",
  "Kunne ikke lagre fremgangen.",
  "Kunne ikke gemme fremskridtene.",
  "Nie udało się zapisać postępów.",
  "Не вдалося зберегти прогрес."
 ],
 "Ready": [
  "Bereit",
  "Prêt",
  "Redo",
  "Klar",
  "Klar",
  "Gotowe",
  "Готово"
 ],
 "Adaptive difficulty": [
  "Adaptive Schwierigkeit",
  "Difficulté adaptative",
  "Anpassad svårighetsgrad",
  "Adaptiv vanskelighetsgrad",
  "Adaptiv sværhedsgrad",
  "Adaptacyjna trudność",
  "Адаптивна складність"
 ],
 "Target depth": [
  "Zieltiefe",
  "Profondeur cible",
  "Måldjup",
  "Måldybde",
  "Måldybde",
  "Docelowa głębokość",
  "Цільова глибина"
 ],
 "Your first ranked result will appear here.": [
  "Dein erstes gewertetes Ergebnis erscheint hier.",
  "Votre premier résultat classé apparaîtra ici.",
  "Ditt första rankade resultat visas här.",
  "Ditt første rangerte resultat vises her.",
  "Dit første rangerede resultat vises her.",
  "Tu pojawi się pierwszy wynik rankingowy.",
  "Тут з’явиться твій перший рейтинговий результат."
 ],
 "Solve ranked puzzles to earn your first points.": [
  "Löse gewertete Aufgaben, um erste Punkte zu erhalten.",
  "Résolvez des problèmes classés pour gagner vos premiers points.",
  "Lös rankade pussel för att få dina första poäng.",
  "Løs rangerte oppgaver for å få dine første poeng.",
  "Løs rangerede opgaver for at få dine første point.",
  "Rozwiązuj rankingowe łamigłówki, aby zdobyć pierwsze punkty.",
  "Розв’язуй рейтингові головоломки, щоб отримати перші бали."
 ],
 "Difficulty adjusts as you play.": [
  "Die Schwierigkeit passt sich beim Spielen an.",
  "La difficulté s’adapte au fil du jeu.",
  "Svårighetsgraden anpassas när du spelar.",
  "Vanskelighetsgraden tilpasses mens du spiller.",
  "Sværhedsgraden tilpasses mens du spiller.",
  "Trudność dostosowuje się w trakcie gry.",
  "Складність змінюється під час гри."
 ],
 "Rating over recent ranked results": [
  "Wertung der letzten gewerteten Ergebnisse",
  "Classement des derniers résultats classés",
  "Rating för senaste rankade resultat",
  "Rating for siste rangerte resultater",
  "Rating for seneste rangerede resultater",
  "Ranking ostatnich wyników",
  "Рейтинг за останніми рейтинговими результатами"
 ],
 "Restarted": [
  "Neu gestartet",
  "Redémarré",
  "Omstartat",
  "Startet på nytt",
  "Genstartet",
  "Uruchomiono ponownie",
  "Перезапущено"
 ],
 "Your rating starts at 1000 and changes with each ranked result.": [
  "Deine Wertung startet bei 1000 und ändert sich mit jedem gewerteten Ergebnis.",
  "Votre classement commence à 1000 et évolue à chaque résultat classé.",
  "Din rating börjar på 1000 och ändras med varje rankat resultat.",
  "Ratingen starter på 1000 og endres med hvert rangerte resultat.",
  "Din rating starter på 1000 og ændres med hvert rangeret resultat.",
  "Ranking zaczyna się od 1000 i zmienia po każdym wyniku rankingowym.",
  "Рейтинг починається з 1000 і змінюється після кожного рейтингового результату."
 ],
 "A hint, solution or skip on a ranked attempt counts as a loss. Restarting makes the attempt unrated.": [
  "Ein Hinweis, die Lösung oder Überspringen zählt bei einem gewerteten Versuch als Niederlage. Neustart macht ihn ungewertet.",
  "Un indice, une solution ou un passage compte comme une défaite lors d’une tentative classée. Recommencer la rend non classée.",
  "En ledtråd, lösning eller överhoppning räknas som förlust i rankade försök. Omstart gör försöket orankat.",
  "Et hint, løsning eller hopp over teller som tap i rangerte forsøk. Omstart gjør forsøket urangert.",
  "Et tip, løsning eller spring over tæller som nederlag i rangerede forsøg. Genstart gør forsøget urangeret.",
  "Wskazówka, rozwiązanie lub pominięcie liczy się jako porażka w próbie rankingowej. Restart wyłącza ranking próby.",
  "Підказка, розв’язок або пропуск рейтингової спроби вважається поразкою. Перезапуск робить спробу нерейтинговою."
 ],
 "That move does not achieve the objective. The position has been restored.": [
  "Dieser Zug erfüllt das Ziel nicht. Die Stellung wurde wiederhergestellt.",
  "Ce coup n’atteint pas l’objectif. La position a été restaurée.",
  "Draget uppnår inte målet. Ställningen har återställts.",
  "Trekket oppnår ikke målet. Stillingen er gjenopprettet.",
  "Trækket opfylder ikke målet. Stillingen er gendannet.",
  "Ten ruch nie osiąga celu. Pozycja została przywrócona.",
  "Цей хід не досягає мети. Позицію відновлено."
 ],
 "Restart with hint": [
  "Mit Hinweis neu starten",
  "Recommencer avec un indice",
  "Starta om med ledtråd",
  "Start på nytt med hint",
  "Start forfra med tip",
  "Zacznij od nowa ze wskazówką",
  "Почати заново з підказкою"
 ],
 "Unrated attempt": [
  "Ungewerteter Versuch",
  "Tentative non classée",
  "Orankat försök",
  "Urangert forsøk",
  "Urangeret forsøg",
  "Próba bez rankingu",
  "Нерейтингова спроба"
 ],
 "Black moves first. All pieces move like rooks in chess: horizontally or vertically, without jumping. Capture an enemy soldier by sandwiching it between two friendly pieces; empty restricted squares can also act as capture partners. The king can help capture.": [
  "Schwarz beginnt. Alle Figuren ziehen wie Schachtürme horizontal oder vertikal, ohne zu springen. Schlage gegnerische Soldaten durch Einklemmen zwischen zwei eigenen Figuren; auch leere Sonderfelder können helfen. Der König kann mitschlagen.",
  "Les noirs commencent. Toutes les pièces se déplacent comme des tours aux échecs, horizontalement ou verticalement, sans sauter. Capturez un soldat ennemi en l’encadrant entre deux pièces alliées ; les cases réservées vides peuvent aider. Le roi peut participer.",
  "Svart börjar. Alla pjäser går som schacktorn, horisontellt eller vertikalt utan hopp. Slå en fiendesoldat mellan två egna pjäser; tomma specialrutor kan också hjälpa. Kungen kan delta i slag.",
  "Svart begynner. Alle brikker går som sjakktårn, horisontalt eller vertikalt uten hopp. Slå en fiendesoldat mellom to egne brikker; tomme spesialfelt kan også hjelpe. Kongen kan delta i slag.",
  "Sort begynder. Alle brikker går som skaktårne, vandret eller lodret uden hop. Slå en fjendtlig soldat mellem to egne brikker; tomme specialfelter kan også hjælpe. Kongen kan deltage i slag.",
  "Czarni zaczynają. Wszystkie pionki poruszają się jak wieże szachowe, poziomo lub pionowo, bez skoków. Zbij wrogiego żołnierza między dwoma własnymi pionkami; puste pola zastrzeżone mogą pomóc. Król może uczestniczyć w biciu.",
  "Чорні починають. Усі фігури ходять як шахові тури: горизонтально або вертикально, без стрибків. Захопи ворожого солдата між двома своїми фігурами; порожні особливі клітини також допомагають. Король може брати участь у захопленні."
 ],
 "Capture the king from two opposite sides, from three sides next to the throne, or from four sides on the throne.": [
  "Fange den König von zwei gegenüberliegenden Seiten, neben dem Thron von drei, auf dem Thron von vier.",
  "Capturez le roi de deux côtés opposés, de trois côtés près du trône ou de quatre sur le trône.",
  "Fånga kungen från två motsatta sidor, från tre intill tronen eller fyra på tronen.",
  "Fang kongen fra to motsatte sider, fra tre ved tronen eller fire på tronen.",
  "Fang kongen fra to modsatte sider, fra tre ved tronen eller fire på tronen.",
  "Pojmij króla z dwóch przeciwnych stron, z trzech obok tronu lub czterech na tronie.",
  "Захопи короля з двох протилежних боків, із трьох поруч із троном або з чотирьох на троні."
 ],
 "Capture the king from four sides, or three next to the throne. On the edge he cannot be captured normally.": [
  "Fange den König von vier Seiten, neben dem Thron von drei. Am Rand ist er normal nicht zu fangen.",
  "Capturez le roi de quatre côtés, ou de trois près du trône. Au bord, il ne peut être capturé normalement.",
  "Fånga kungen från fyra sidor eller tre intill tronen. Vid kanten kan han inte fångas normalt.",
  "Fang kongen fra fire sider eller tre ved tronen. Ved kanten kan han ikke fanges normalt.",
  "Fang kongen fra fire sider eller tre ved tronen. Ved kanten kan han ikke fanges normalt.",
  "Pojmij króla z czterech stron lub trzech obok tronu. Na krawędzi normalne pojmanie jest niemożliwe.",
  "Захопи короля з чотирьох боків або трьох поруч із троном. Біля краю звичайне захоплення неможливе."
 ],
 "The king wins by reaching any corner. Only the king can stop on the throne or corners.": [
  "Der König gewinnt in jeder Ecke. Nur er darf auf dem Thron oder in den Ecken anhalten.",
  "Le roi gagne en atteignant n’importe quel coin. Lui seul peut s’arrêter sur le trône ou dans les coins.",
  "Kungen vinner när han når valfritt hörn. Bara kungen får stanna på tronen eller i hörnen.",
  "Kongen vinner ved å nå et valgfritt hjørne. Bare kongen kan stoppe på tronen eller i hjørnene.",
  "Kongen vinder ved at nå et vilkårligt hjørne. Kun kongen må standse på tronen eller i hjørnerne.",
  "Król wygrywa po dotarciu do dowolnego rogu. Tylko król może zatrzymać się na tronie lub w rogach.",
  "Король перемагає, досягнувши будь-якого кута. Лише король може зупинятися на троні або в кутах."
 ],
 "The king wins by reaching any edge. Only the king can stop on the throne.": [
  "Der König gewinnt an jedem Rand. Nur er darf auf dem Thron anhalten.",
  "Le roi gagne en atteignant n’importe quel bord. Lui seul peut s’arrêter sur le trône.",
  "Kungen vinner vid valfri kant. Bara kungen får stanna på tronen.",
  "Kongen vinner ved valgfri kant. Bare kongen kan stoppe på tronen.",
  "Kongen vinder ved en vilkårlig kant. Kun kongen må standse på tronen.",
  "Król wygrywa na dowolnej krawędzi. Tylko król może zatrzymać się na tronie.",
  "Король перемагає, досягнувши будь-якого краю. Лише король може зупинятися на троні."
 ],
 "Black also wins by surrounding all defenders. A side with no legal moves loses. Threefold repetition is a draw.": [
  "Schwarz gewinnt auch durch vollständige Umzingelung aller Verteidiger. Wer keinen legalen Zug hat, verliert. Dreifache Wiederholung ist remis.",
  "Les noirs gagnent aussi en encerclant tous les défenseurs. Un camp sans coup légal perd. La triple répétition donne un nul.",
  "Svart vinner också genom att omringa alla försvarare. En sida utan lagliga drag förlorar. Trefaldig upprepning ger remi.",
  "Svart vinner også ved å omringe alle forsvarere. En side uten lovlige trekk taper. Tredobbelt gjentakelse gir remis.",
  "Sort vinder også ved at omringe alle forsvarere. En side uden lovlige træk taber. Trefoldig gentagelse giver remis.",
  "Czarni wygrywają też przez okrążenie wszystkich obrońców. Strona bez legalnych ruchów przegrywa. Trzykrotne powtórzenie to remis.",
  "Чорні також перемагають, оточивши всіх захисників. Сторона без дозволених ходів програє. Триразове повторення — нічия."
 ],
 "Shieldwall: a row of at least two enemy soldiers on the edge can be captured by surrounding its ends and its inner side. The king is not removed by this rule.": [
  "Schildwall: Eine Reihe von mindestens zwei feindlichen Soldaten am Rand kann durch Einschließen der Enden und Innenseite geschlagen werden. Der König wird dabei nicht entfernt.",
  "Mur de boucliers : une rangée d’au moins deux soldats ennemis au bord peut être capturée en entourant ses extrémités et son côté intérieur. Le roi n’est pas retiré par cette règle.",
  "Sköldmur: en rad av minst två fiendesoldater vid kanten kan slås genom att omringa ändarna och insidan. Kungen tas inte bort enligt denna regel.",
  "Skjoldmur: en rekke med minst to fiendesoldater ved kanten kan slås ved å omringe endene og innsiden. Kongen fjernes ikke av denne regelen.",
  "Skjoldmur: en række med mindst to fjendtlige soldater ved kanten kan slås ved at omringe enderne og indersiden. Kongen fjernes ikke af denne regel.",
  "Mur tarcz: rząd co najmniej dwóch wrogich żołnierzy przy krawędzi można zbić, otaczając jego końce i wewnętrzną stronę. Króla nie usuwa się tą zasadą.",
  "Стіна щитів: ряд із щонайменше двох ворожих солдатів біля краю можна захопити, оточивши кінці й внутрішній бік. Король за цим правилом не знімається."
 ],
 "A lone king blocked on the edge also loses.": [
  "Ein einsamer König, der am Rand blockiert ist, verliert ebenfalls.",
  "Un roi isolé bloqué au bord perd également.",
  "En ensam kung blockerad vid kanten förlorar också.",
  "En enslig konge blokkert ved kanten taper også.",
  "En enlig konge blokeret ved kanten taber også.",
  "Samotny król zablokowany na krawędzi też przegrywa.",
  "Самотній король, заблокований біля краю, також програє."
 ],
 "An ancient contest of escape and siege. One king, two unequal armies.": [
  "Ein uralter Wettstreit um Flucht und Belagerung. Ein König, zwei ungleiche Heere.",
  "Un ancien duel de fuite et de siège. Un roi, deux armées inégales.",
  "En uråldrig kamp mellan flykt och belägring. En kung, två ojämnstora arméer.",
  "En eldgammel kamp mellom flukt og beleiring. En konge, to ulike hærer.",
  "En ældgammel kamp mellem flugt og belejring. En konge, to ulige hære.",
  "Pradawny pojedynek ucieczki i oblężenia. Jeden król, dwie nierówne armie.",
  "Стародавнє протистояння втечі й облоги. Один король, дві нерівні армії."
 ],
 "Flexible board sizes, offline AI and local multiplayer.": [
  "Flexible Brettgrößen, Offline-KI und lokaler Mehrspielermodus.",
  "Tailles de plateau flexibles, IA hors ligne et multijoueur local.",
  "Flexibla brädstorlekar, offline-AI och lokalt flerspelarläge.",
  "Fleksible brettstørrelser, frakoblet KI og lokalt flerspillerspill.",
  "Fleksible brætstørrelser, offline-AI og lokal flerspiller.",
  "Różne rozmiary planszy, AI offline i lokalna gra wieloosobowa.",
  "Гнучкі розміри дошки, офлайн-ШІ та локальна гра вдвох."
 ],
 "The Fetlar variant: a strong king, a larger army and escape through the corners.": [
  "Die Fetlar-Variante: starker König, größere Armee und Flucht über die Ecken.",
  "La variante Fetlar : un roi fort, une armée plus nombreuse et une fuite par les coins.",
  "Fetlar-varianten: en stark kung, större armé och flykt genom hörnen.",
  "Fetlar-varianten: en sterk konge, større hær og flukt gjennom hjørnene.",
  "Fetlar-varianten: en stærk konge, større hær og flugt gennem hjørnerne.",
  "Wariant Fetlar: silny król, większa armia i ucieczka przez rogi.",
  "Варіант Fetlar: сильний король, більша армія й побіг через кути."
 ],
 "Historical reconstruction": [
  "Historische Rekonstruktion",
  "Reconstitution historique",
  "Historisk rekonstruktion",
  "Historisk rekonstruksjon",
  "Historisk rekonstruktion",
  "Rekonstrukcja historyczna",
  "Історична реконструкція"
 ],
 "Scotland": [
  "Schottland",
  "Écosse",
  "Skottland",
  "Skottland",
  "Skotland",
  "Szkocja",
  "Шотландія"
 ],
 "Wales": [
  "Wales",
  "Pays de Galles",
  "Wales",
  "Wales",
  "Wales",
  "Walia",
  "Уельс"
 ],
 "Modern variant": [
  "Moderne Variante",
  "Variante moderne",
  "Modern variant",
  "Moderne variant",
  "Moderne variant",
  "Nowoczesny wariant",
  "Сучасний варіант"
 ],
 "Historical 11×11: weak king, central throne and escape to any edge.": [
  "Historisch 11×11: schwacher König, zentraler Thron und Flucht zum Rand.",
  "Historique 11×11 : roi faible, trône central et fuite vers tout bord.",
  "Historiskt 11×11: svag kung, central tron och flykt till valfri kant.",
  "Historisk 11×11: svak konge, sentral trone og flukt til valgfri kant.",
  "Historisk 11×11: svag konge, central trone og flugt til vilkårlig kant.",
  "Historyczne 11×11: słaby król, centralny tron i ucieczka na dowolną krawędź.",
  "Історичний 11×11: слабкий король, центральний трон і побіг до будь-якого краю."
 ],
 "Scottish 7×7: no restricted squares, weak king, escape to any edge.": [
  "Schottisch 7×7: keine Sonderfelder, schwacher König, Flucht zum Rand.",
  "Écossais 7×7 : aucune case réservée, roi faible, fuite vers tout bord.",
  "Skotskt 7×7: inga specialrutor, svag kung, flykt till valfri kant.",
  "Skotsk 7×7: ingen spesialfelt, svak konge, flukt til valgfri kant.",
  "Skotsk 7×7: ingen specialfelter, svag konge, flugt til vilkårlig kant.",
  "Szkockie 7×7: brak pól zastrzeżonych, słaby król, ucieczka na dowolną krawędź.",
  "Шотландський 7×7: без особливих клітин, слабкий король, побіг до будь-якого краю."
 ],
 "Welsh 11×11: Lewis Cross formation, no restricted squares, edge escape.": [
  "Walisisch 11×11: Lewis-Kreuz-Aufstellung, keine Sonderfelder, Randflucht.",
  "Gallois 11×11 : formation en croix de Lewis, aucune case réservée, fuite par le bord.",
  "Walesiskt 11×11: Lewis-korsformation, inga specialrutor, flykt till kanten.",
  "Walisisk 11×11: Lewis-korsformasjon, ingen spesialfelt, flukt til kanten.",
  "Walisisk 11×11: Lewis-korsformation, ingen specialfelter, flugt til kanten.",
  "Walijskie 11×11: formacja krzyża Lewisa, brak pól zastrzeżonych, ucieczka na krawędź.",
  "Валлійський 11×11: розстановка «хрест Льюїса», без особливих клітин, побіг через край."
 ],
 "A strong king moving one square at a time, escaping to the corners.": [
  "Ein starker König, der jeweils ein Feld zieht und in die Ecken flieht.",
  "Un roi fort avançant d’une case à la fois, avec fuite par les coins.",
  "En stark kung som går en ruta åt gången och flyr till hörnen.",
  "En sterk konge som går ett felt om gangen og flykter til hjørnene.",
  "En stærk konge der går ét felt ad gangen og flygter til hjørnerne.",
  "Silny król poruszający się po jednym polu, uciekający do rogów.",
  "Сильний король ходить на одну клітину й тікає до кутів."
 ],
 "There are no restricted squares. The king can be captured from two opposite sides anywhere.": [
  "Es gibt keine Sonderfelder. Der König kann überall von zwei gegenüberliegenden Seiten gefangen werden.",
  "Il n’y a pas de cases réservées. Le roi peut être capturé partout de deux côtés opposés.",
  "Det finns inga specialrutor. Kungen kan fångas från två motsatta sidor överallt.",
  "Det finnes ingen spesialfelt. Kongen kan fanges fra to motsatte sider overalt.",
  "Der er ingen specialfelter. Kongen kan fanges fra to modsatte sider overalt.",
  "Nie ma pól zastrzeżonych. Króla można pojmać wszędzie z dwóch przeciwnych stron.",
  "Особливих клітин немає. Короля можна захопити будь-де з двох протилежних боків."
 ],
 "The king moves only one square orthogonally. Four hostile sides capture him; the board edge counts as hostile to the king, so three attackers can capture him on an edge. Restricted squares can help capture him.": [
  "Der König zieht nur ein Feld waagerecht oder senkrecht. Vier feindliche Seiten fangen ihn; der Rand zählt als feindlich, daher genügen am Rand drei Angreifer. Sonderfelder können beim Fang helfen.",
  "Le roi avance d’une seule case orthogonalement. Quatre côtés hostiles le capturent ; le bord est hostile au roi, donc trois attaquants peuvent le capturer au bord. Les cases réservées peuvent aider.",
  "Kungen går bara en ruta ortogonalt. Fyra fientliga sidor fångar honom; kanten räknas som fientlig, så tre angripare kan fånga honom där. Specialrutor kan hjälpa.",
  "Kongen går bare ett felt ortogonalt. Fire fiendtlige sider fanger ham; kanten teller som fiendtlig, så tre angripere kan fange ham der. Spesialfelt kan hjelpe.",
  "Kongen går kun ét felt ortogonalt. Fire fjendtlige sider fanger ham; kanten tæller som fjendtlig, så tre angribere kan fange ham der. Specialfelter kan hjælpe.",
  "Król porusza się tylko o jedno pole ortogonalnie. Cztery wrogie strony go pojmują; krawędź jest dla niego wroga, więc trzech atakujących może pojmać go przy krawędzi. Pola zastrzeżone mogą pomóc.",
  "Король рухається лише на одну клітину ортогонально. Чотири ворожі боки захоплюють його; край для короля ворожий, тож біля краю достатньо трьох нападників. Особливі клітини можуть допомагати."
 ],
 "Commanders (C), knight (N) and king can jump over one ordinary enemy to an empty square. The king jumps only to or from a restricted square. The knight captures the jumped soldier; other officers do not, unless a normal sandwich is formed. Two commanders, or a commander and hostile corner, can capture the king away from the throne. After capturing, optionally continue with the same piece, capturing each time; the king may finish with a corner escape. Tap Finish turn to stop a chain. Encirclement alone does not win.": [
  "Kommandanten (C), Ritter (N) und König können einen gewöhnlichen Feind auf ein freies Feld überspringen. Der König springt nur von oder zu einem Sonderfeld. Der Ritter schlägt den übersprungenen Soldaten; andere Offiziere nicht, außer bei normalem Einklemmen. Zwei Kommandanten oder ein Kommandant und eine feindliche Ecke können den König fern vom Thron fangen. Nach einem Schlag darf dieselbe Figur freiwillig weiterschlagen; der König darf mit Eckflucht abschließen. Tippe auf Zug beenden, um die Kette zu stoppen. Umzingelung allein genügt nicht.",
  "Les commandants (C), le cavalier (N) et le roi peuvent sauter un ennemi ordinaire vers une case libre. Le roi ne saute que depuis ou vers une case réservée. Le cavalier capture le soldat sauté ; les autres officiers non, sauf capture normale par encadrement. Deux commandants, ou un commandant et un coin hostile, peuvent capturer le roi loin du trône. Après une capture, on peut continuer avec la même pièce en capturant à chaque coup ; le roi peut finir par une fuite dans un coin. Touchez Terminer le tour pour arrêter la chaîne. L’encerclement seul ne donne pas la victoire.",
  "Befälhavare (C), riddare (N) och kung kan hoppa över en vanlig fiende till en tom ruta. Kungen hoppar bara från eller till en specialruta. Riddaren slår den överhoppade soldaten; övriga officerare gör det inte utan vanlig inklämning. Två befälhavare eller en befälhavare och ett fientligt hörn kan fånga kungen bortom tronen. Efter slag får samma pjäs frivilligt fortsätta slå; kungen får avsluta med flykt till hörn. Tryck Avsluta turen för att stoppa kedjan. Omringning ensam ger inte vinst.",
  "Kommandanter (C), ridder (N) og konge kan hoppe over en vanlig fiende til et ledig felt. Kongen hopper bare fra eller til et spesialfelt. Ridderen slår den overhoppede soldaten; andre offiserer gjør ikke det uten vanlig klemming. To kommandanter eller en kommandant og et fiendtlig hjørne kan fange kongen borte fra tronen. Etter slag kan samme brikke valgfritt fortsette å slå; kongen kan avslutte med flukt til hjørne. Trykk Avslutt turen for å stoppe kjeden. Omringing alene gir ikke seier.",
  "Kommandanter (C), ridder (N) og konge kan hoppe over en almindelig fjende til et tomt felt. Kongen hopper kun fra eller til et specialfelt. Ridderen slår den oversprungne soldat; andre officerer gør det ikke uden normal klemning. To kommandanter eller en kommandant og et fjendtligt hjørne kan fange kongen væk fra tronen. Efter slag kan samme brik frivilligt fortsætte med at slå; kongen kan afslutte med flugt til et hjørne. Tryk Afslut turen for at stoppe kæden. Omringning alene giver ikke sejr.",
  "Dowódcy (C), rycerz (N) i król mogą przeskoczyć jednego zwykłego wroga na wolne pole. Król skacze tylko z pola zastrzeżonego lub na nie. Rycerz zbija przeskoczonego żołnierza; inni oficerowie nie, chyba że tworzą normalne zaciskanie. Dwóch dowódców lub dowódca i wrogi róg mogą pojmać króla z dala od tronu. Po biciu można dobrowolnie kontynuować tym samym pionkiem, bijąc za każdym razem; król może zakończyć ucieczką do rogu. Naciśnij Zakończ turę, by przerwać serię. Samo okrążenie nie daje zwycięstwa.",
  "Командири (C), лицар (N) і король можуть перестрибнути одного звичайного ворога на вільну клітину. Король стрибає лише з особливої клітини або на неї. Лицар захоплює перестрибнутого солдата; інші офіцери — ні, якщо не утворюють звичайне затискання. Два командири або командир і ворожий кут можуть захопити короля далеко від трону. Після захоплення можна добровільно продовжити тією самою фігурою, щоразу захоплюючи; король може завершити побігом у кут. Натисни Завершити хід, щоб зупинити ланцюжок. Саме оточення не дає перемоги."
 ],
 "A third repetition of the same position and side to move counts as a loss for White (digital enforcement of the perpetual-repetition rule). A player without a legal move loses.": [
  "Die dritte Wiederholung derselben Stellung mit derselben Seite am Zug zählt als Niederlage für Weiß (digitale Umsetzung der Wiederholungsregel). Wer keinen legalen Zug hat, verliert.",
  "La troisième répétition de la même position avec le même camp au trait compte comme une défaite des blancs (application numérique de la règle de répétition). Un joueur sans coup légal perd.",
  "Tredje upprepningen av samma ställning med samma sida vid draget räknas som förlust för vit (digital tillämpning av upprepningsregeln). En spelare utan lagligt drag förlorar.",
  "Tredje gjentakelse av samme stilling med samme side i trekket teller som tap for hvit (digital håndheving av gjentakelsesregelen). En spiller uten lovlig trekk taper.",
  "Tredje gentagelse af samme stilling med samme side i trækket tæller som nederlag for hvid (digital håndhævelse af gentagelsesreglen). En spiller uden lovligt træk taber.",
  "Trzecie powtórzenie tej samej pozycji z tą samą stroną na ruchu liczy się jako porażka białych (cyfrowe egzekwowanie zasady powtórzeń). Gracz bez legalnego ruchu przegrywa.",
  "Третє повторення тієї самої позиції з тією самою стороною на ході вважається поразкою білих (цифрове застосування правила повторення). Гравець без дозволеного ходу програє."
 ],
 "Nine tafl variants with offline AI and local multiplayer.": [
  "Neun Tafl-Varianten mit Offline-KI und lokalem Mehrspielermodus.",
  "Neuf variantes de tafl avec IA hors ligne et multijoueur local.",
  "Nio taflvarianter med offline-AI och lokalt flerspelarläge.",
  "Ni taflvarianter med frakoblet KI og lokalt flerspillerspill.",
  "Ni taflvarianter med offline-AI og lokal flerspiller.",
  "Dziewięć wariantów tafl z AI offline i lokalną grą wieloosobową.",
  "Дев’ять варіантів тафлу з офлайн-ШІ й локальною грою вдвох."
 ],
 "The king wins by reaching any edge.": [
  "Der König gewinnt an jedem Rand.",
  "Le roi gagne en atteignant n’importe quel bord.",
  "Kungen vinner vid valfri kant.",
  "Kongen vinner ved valgfri kant.",
  "Kongen vinder ved en vilkårlig kant.",
  "Król wygrywa na dowolnej krawędzi.",
  "Король перемагає, досягнувши будь-якого краю."
 ],
 "Black moves first. Ordinary soldiers move horizontally or vertically across empty squares. Capture by sandwiching an enemy between two friendly pieces; where present, empty hostile special squares can help. The king participates in captures.": [
  "Schwarz beginnt. Gewöhnliche Soldaten ziehen horizontal oder vertikal über freie Felder. Schlage durch Einklemmen zwischen zwei eigenen Figuren; vorhandene leere feindliche Sonderfelder können helfen. Der König beteiligt sich an Schlägen.",
  "Les noirs commencent. Les soldats ordinaires avancent horizontalement ou verticalement sur les cases libres. Capturez un ennemi entre deux pièces alliées ; les cases spéciales hostiles vides, si présentes, peuvent aider. Le roi participe aux captures.",
  "Svart börjar. Vanliga soldater går horisontellt eller vertikalt över tomma rutor. Slå en fiende mellan två egna pjäser; eventuella tomma fientliga specialrutor kan hjälpa. Kungen deltar i slag.",
  "Svart begynner. Vanlige soldater går horisontalt eller vertikalt over ledige felt. Slå en fiende mellom to egne brikker; eventuelle tomme fiendtlige spesialfelt kan hjelpe. Kongen deltar i slag.",
  "Sort begynder. Almindelige soldater går vandret eller lodret over tomme felter. Slå en fjende mellem to egne brikker; eventuelle tomme fjendtlige specialfelter kan hjælpe. Kongen deltager i slag.",
  "Czarni zaczynają. Zwykli żołnierze poruszają się poziomo lub pionowo przez wolne pola. Zbij wroga między dwoma własnymi pionkami; istniejące puste wrogie pola specjalne mogą pomóc. Król uczestniczy w biciu.",
  "Чорні починають. Звичайні солдати рухаються горизонтально або вертикально через вільні клітини. Захоплюй ворога між двома своїми фігурами; за наявності порожні ворожі особливі клітини можуть допомагати. Король бере участь у захопленнях."
 ],
 "Attackers also win by completely encircling all defenders.": [
  "Angreifer gewinnen auch durch vollständige Umzingelung aller Verteidiger.",
  "Les attaquants gagnent aussi en encerclant entièrement tous les défenseurs.",
  "Angriparna vinner också genom att helt omringa alla försvarare.",
  "Angriperne vinner også ved å omringe alle forsvarere fullstendig.",
  "Angriberne vinder også ved at omringe alle forsvarere fuldstændigt.",
  "Atakujący wygrywają również przez pełne okrążenie wszystkich obrońców.",
  "Нападники також перемагають повним оточенням усіх захисників."
 ],
 "Ordinary soldiers move in straight lines; officers can also jump as described below.": [
  "Gewöhnliche Soldaten ziehen geradeaus; Offiziere können zusätzlich wie unten beschrieben springen.",
  "Les soldats ordinaires avancent en ligne droite ; les officiers peuvent aussi sauter comme décrit ci-dessous.",
  "Vanliga soldater går rakt; officerare kan också hoppa enligt nedan.",
  "Vanlige soldater går rett; offiserer kan også hoppe som beskrevet nedenfor.",
  "Almindelige soldater går ligeud; officerer kan også hoppe som beskrevet nedenfor.",
  "Zwykli żołnierze chodzą po linii prostej; oficerowie mogą też skakać zgodnie z opisem poniżej.",
  "Звичайні солдати ходять по прямій; офіцери також можуть стрибати за правилами нижче."
 ],
 "Ordinary soldiers move in straight lines; the king moves just one square.": [
  "Gewöhnliche Soldaten ziehen geradeaus; der König zieht nur ein Feld.",
  "Les soldats ordinaires avancent en ligne droite ; le roi avance d’une seule case.",
  "Vanliga soldater går rakt; kungen går bara en ruta.",
  "Vanlige soldater går rett; kongen går bare ett felt.",
  "Almindelige soldater går ligeud; kongen går kun ét felt.",
  "Zwykli żołnierze chodzą po linii prostej; król porusza się tylko o jedno pole.",
  "Звичайні солдати ходять по прямій; король рухається лише на одну клітину."
 ],
 "Continue · Computer": [
  "Fortsetzen · Computer",
  "Continuer · Ordinateur",
  "Fortsätt · Dator",
  "Fortsett · Datamaskin",
  "Fortsæt · Computer",
  "Kontynuuj · Komputer",
  "Продовжити · Комп’ютер"
 ],
 "Continue · Two players": [
  "Fortsetzen · Zwei Spieler",
  "Continuer · Deux joueurs",
  "Fortsätt · Två spelare",
  "Fortsett · To spillere",
  "Fortsæt · To spillere",
  "Kontynuuj · Dwóch graczy",
  "Продовжити · Два гравці"
 ],
 "Only completed games on this device are counted. Undoing a result removes it until the game ends again. Local games are separate from your AI record.": [
  "Nur beendete Partien auf diesem Gerät werden gezählt. Rückgängig entfernt das Ergebnis bis zum erneuten Spielende. Lokale Partien werden getrennt von KI-Partien erfasst.",
  "Seules les parties terminées sur cet appareil sont comptées. Annuler un résultat le retire jusqu’à la prochaine fin de partie. Les parties locales sont séparées du bilan contre l’IA.",
  "Bara avslutade partier på enheten räknas. Att ångra ett resultat tar bort det tills partiet avslutas igen. Lokala partier hålls åtskilda från AI-resultat.",
  "Bare fullførte partier på enheten telles. Å angre et resultat fjerner det til partiet avsluttes igjen. Lokale partier holdes atskilt fra KI-resultater.",
  "Kun afsluttede partier på enheden tælles. At fortryde et resultat fjerner det, indtil partiet afsluttes igen. Lokale partier holdes adskilt fra AI-resultater.",
  "Liczą się tylko zakończone partie na tym urządzeniu. Cofnięcie wyniku usuwa go do ponownego zakończenia gry. Partie lokalne są oddzielone od wyników przeciw AI.",
  "Враховуються лише завершені партії на цьому пристрої. Скасування результату видаляє його до повторного завершення гри. Локальні партії відокремлено від статистики проти ШІ."
 ],
 "Exit fort: the defenders win when the king stands on the edge, has a legal move, and is protected by an unbreakable fortress. This app detects provably secure formations; some complex forts may not be recognized.": [
  "Fluchtfestung: Verteidiger gewinnen, wenn der König am Rand steht, einen legalen Zug hat und uneinnehmbar geschützt ist. Die App erkennt nachweislich sichere Formationen; manche komplexen Festungen werden eventuell nicht erkannt.",
  "Fort de sortie : les défenseurs gagnent si le roi est au bord, dispose d’un coup légal et est protégé par un fort imprenable. L’application détecte les formations dont la sûreté est prouvée ; certains forts complexes peuvent ne pas être reconnus.",
  "Flyktfästning: försvararna vinner när kungen står vid kanten, har ett lagligt drag och skyddas av en ointaglig fästning. Appen känner igen bevisat säkra formationer; vissa komplexa fästningar kanske inte känns igen.",
  "Fluktfort: forsvarerne vinner når kongen står ved kanten, har et lovlig trekk og er beskyttet av et uinntakelig fort. Appen gjenkjenner beviselig sikre formasjoner; enkelte komplekse fort kan ikke bli gjenkjent.",
  "Flugtfæstning: forsvarerne vinder når kongen står ved kanten, har et lovligt træk og beskyttes af en uindtagelig fæstning. Appen genkender beviseligt sikre formationer; nogle komplekse fæstninger genkendes måske ikke.",
  "Fort ucieczkowy: obrońcy wygrywają, gdy król stoi przy krawędzi, ma legalny ruch i chroni go niezdobyty fort. Aplikacja wykrywa dowiedzione bezpieczne formacje; niektóre złożone forty mogą nie zostać rozpoznane.",
  "Вихідна фортеця: захисники перемагають, коли король біля краю, має дозволений хід і захищений неприступною фортецею. Застосунок виявляє доведено безпечні формації; деякі складні фортеці можуть не розпізнаватися."
 ],
 "min": [
  "min",
  "min",
  "min",
  "min",
  "min",
  "min",
  "хв"
 ],
 "Standard board · rated play available against AI": [
  "Standardbrett · Wertungsspiel gegen KI verfügbar",
  "Plateau standard · jeu classé contre l’IA disponible",
  "Standardbräde · rankat spel mot AI tillgängligt",
  "Standardbrett · rangert spill mot KI tilgjengelig",
  "Standardbræt · rangeret spil mod AI tilgængeligt",
  "Standardowa plansza · ranking przeciw AI dostępny",
  "Стандартна дошка · доступна рейтингова гра проти ШІ"
 ],
 "Alternative layout · experimental, unrated": [
  "Alternative Aufstellung · experimentell, ungewertet",
  "Disposition alternative · expérimentale, non classée",
  "Alternativ uppställning · experimentell, orankad",
  "Alternativ oppstilling · eksperimentell, urangert",
  "Alternativ opstilling · eksperimentel, urangeret",
  "Alternatywne ustawienie · eksperymentalne, bez rankingu",
  "Альтернативна розстановка · експериментальна, без рейтингу"
 ],
 "Commanders jump over ordinary defenders without capturing; knights jump over ordinary attackers and capture them. The king jumps to/from restricted squares. Two commanders, or a commander and a restricted corner, can capture the king away from the throne.": [
  "Kommandanten überspringen gewöhnliche Verteidiger ohne Schlag; Ritter überspringen gewöhnliche Angreifer und schlagen sie. Der König springt von oder zu Sonderfeldern. Zwei Kommandanten oder ein Kommandant und eine Sonderecke können den König fern vom Thron fangen.",
  "Les commandants sautent les défenseurs ordinaires sans capture ; les cavaliers sautent et capturent les attaquants ordinaires. Le roi saute depuis ou vers les cases réservées. Deux commandants, ou un commandant et un coin réservé, peuvent capturer le roi loin du trône.",
  "Befälhavare hoppar över vanliga försvarare utan slag; riddare hoppar över vanliga angripare och slår dem. Kungen hoppar från eller till specialrutor. Två befälhavare eller en befälhavare och ett specialhörn kan fånga kungen bortom tronen.",
  "Kommandanter hopper over vanlige forsvarere uten slag; riddere hopper over vanlige angripere og slår dem. Kongen hopper fra eller til spesialfelt. To kommandanter eller en kommandant og et spesialhjørne kan fange kongen borte fra tronen.",
  "Kommandanter hopper over almindelige forsvarere uden slag; riddere hopper over almindelige angribere og slår dem. Kongen hopper fra eller til specialfelter. To kommandanter eller en kommandant og et specialhjørne kan fange kongen væk fra tronen.",
  "Dowódcy przeskakują zwykłych obrońców bez bicia; rycerze przeskakują zwykłych atakujących i biją ich. Król skacze z pól zastrzeżonych lub na nie. Dwóch dowódców lub dowódca i zastrzeżony róg mogą pojmać króla z dala od tronu.",
  "Командири перестрибують звичайних захисників без захоплення; лицарі перестрибують звичайних нападників і захоплюють їх. Король стрибає з особливих клітин або на них. Два командири або командир і особливий кут можуть захопити короля далеко від трону."
 ],
 "Attackers win if all defenders, including the king, are cut off from the edge.": [
  "Angreifer gewinnen, wenn alle Verteidiger einschließlich König vom Rand abgeschnitten sind.",
  "Les attaquants gagnent si tous les défenseurs, roi compris, sont coupés du bord.",
  "Angriparna vinner om alla försvarare, inklusive kungen, skärs av från kanten.",
  "Angriperne vinner hvis alle forsvarere, inkludert kongen, avskjæres fra kanten.",
  "Angriberne vinder hvis alle forsvarere, inklusive kongen, afskæres fra kanten.",
  "Atakujący wygrywają, jeśli wszyscy obrońcy, w tym król, są odcięci od krawędzi.",
  "Нападники перемагають, якщо всі захисники, зокрема король, відрізані від краю."
 ],
 "Attackers win if the king is the last defender, on the edge, and has no legal moves. Requires corner exits and a strong king.": [
  "Angreifer gewinnen, wenn der letzte Verteidiger, der König, am Rand keinen legalen Zug hat. Erfordert Eckausgänge und starken König.",
  "Les attaquants gagnent si le roi, dernier défenseur, est au bord sans coup légal. Nécessite des sorties aux coins et un roi fort.",
  "Angriparna vinner om kungen är sista försvararen, står vid kanten och saknar lagliga drag. Kräver hörnutgångar och stark kung.",
  "Angriperne vinner hvis kongen er siste forsvarer, står ved kanten og mangler lovlige trekk. Krever hjørneutganger og sterk konge.",
  "Angriberne vinder hvis kongen er sidste forsvarer, står ved kanten og mangler lovlige træk. Kræver hjørneudgange og stærk konge.",
  "Atakujący wygrywają, jeśli król jest ostatnim obrońcą, stoi na krawędzi i nie ma legalnych ruchów. Wymaga wyjść w rogach i silnego króla.",
  "Нападники перемагають, якщо король — останній захисник, стоїть біля краю й не має дозволених ходів. Потрібні кутові виходи й сильний король."
 ],
 "Capture a line of at least two enemy soldiers on the edge by enclosing both ends and blocking their inward squares. Requires restricted corners.": [
  "Schlage eine Reihe von mindestens zwei Feinden am Rand durch Einschließen beider Enden und Blockieren der inneren Nachbarfelder. Erfordert beschränkte Ecken.",
  "Capturez une rangée d’au moins deux ennemis au bord en fermant les deux extrémités et en bloquant les cases intérieures. Nécessite des coins réservés.",
  "Slå en rad med minst två fiendesoldater vid kanten genom att stänga båda ändarna och blockera inre rutor. Kräver begränsade hörn.",
  "Slå en rekke med minst to fiendesoldater ved kanten ved å stenge begge ender og blokkere indre felt. Krever begrensede hjørner.",
  "Slå en række med mindst to fjendtlige soldater ved kanten ved at lukke begge ender og blokere indre felter. Kræver begrænsede hjørner.",
  "Zbij rząd co najmniej dwóch wrogich żołnierzy przy krawędzi, zamykając oba końce i blokując pola od wewnątrz. Wymaga zastrzeżonych rogów.",
  "Захопи ряд із щонайменше двох ворогів біля краю, перекривши обидва кінці й внутрішні клітини. Потрібні особливі кути."
 ],
 "Defenders win if the king reaches a secure fort on an edge. Requires shieldwall, corner exits and a strong king.": [
  "Verteidiger gewinnen, wenn der König eine sichere Festung am Rand erreicht. Erfordert Schildwall, Eckausgänge und starken König.",
  "Les défenseurs gagnent si le roi atteint un fort sûr au bord. Nécessite le mur de boucliers, les sorties aux coins et un roi fort.",
  "Försvararna vinner om kungen når en säker fästning vid kanten. Kräver sköldmur, hörnutgångar och stark kung.",
  "Forsvarerne vinner hvis kongen når et sikkert fort ved kanten. Krever skjoldmur, hjørneutganger og sterk konge.",
  "Forsvarerne vinder hvis kongen når en sikker fæstning ved kanten. Kræver skjoldmur, hjørneudgange og stærk konge.",
  "Obrońcy wygrywają, jeśli król dotrze do bezpiecznego fortu przy krawędzi. Wymaga muru tarcz, wyjść w rogach i silnego króla.",
  "Захисники перемагають, якщо король досягає безпечної фортеці біля краю. Потрібні стіна щитів, кутові виходи й сильний король."
 ],
 "Only the king may stop on exit squares or corners; empty restricted squares help capture soldiers.": [
  "Nur der König darf auf Ausgängen oder Ecken anhalten; leere Sonderfelder helfen beim Schlagen von Soldaten.",
  "Seul le roi peut s’arrêter sur les sorties ou les coins ; les cases réservées vides aident à capturer les soldats.",
  "Bara kungen får stanna på utgångar eller hörn; tomma specialrutor hjälper till att slå soldater.",
  "Bare kongen kan stoppe på utganger eller hjørner; tomme spesialfelt hjelper med å slå soldater.",
  "Kun kongen må standse på udgange eller hjørner; tomme specialfelter hjælper med at slå soldater.",
  "Tylko król może zatrzymać się na wyjściach lub rogach; puste pola zastrzeżone pomagają bić żołnierzy.",
  "Лише король може зупинятися на виходах або в кутах; порожні особливі клітини допомагають захоплювати солдатів."
 ],
 "Adds commanders and knights with special jumps. Requires restricted corner exits and a strong rook-moving king.": [
  "Fügt Kommandanten und Ritter mit Sondersprüngen hinzu. Erfordert beschränkte Eckausgänge und einen starken König mit Turmbewegung.",
  "Ajoute des commandants et cavaliers avec sauts spéciaux. Nécessite des sorties réservées aux coins et un roi fort se déplaçant comme une tour.",
  "Lägger till befälhavare och riddare med specialhopp. Kräver begränsade hörnutgångar och en stark kung som rör sig som ett torn.",
  "Legger til kommandanter og riddere med spesialhopp. Krever begrensede hjørneutganger og en sterk konge som beveger seg som et tårn.",
  "Tilføjer kommandanter og riddere med specialhop. Kræver begrænsede hjørneudgange og en stærk konge der bevæger sig som et tårn.",
  "Dodaje dowódców i rycerzy ze specjalnymi skokami. Wymaga zastrzeżonych wyjść w rogach i silnego króla poruszającego się jak wieża.",
  "Додає командирів і лицарів з особливими стрибками. Потрібні особливі кутові виходи й сильний король, що рухається як тура."
 ],
 "6 · Copenhagen": [
  "6 · Copenhagen",
  "6 · Copenhagen",
  "6 · Copenhagen",
  "6 · Copenhagen",
  "6 · Copenhagen",
  "6 · Copenhagen",
  "6 · Copenhagen"
 ],
 "7 · Berserk": [
  "7 · Berserk",
  "7 · Berserk",
  "7 · Berserk",
  "7 · Berserk",
  "7 · Berserk",
  "7 · Berserk",
  "7 · Berserk"
 ],
 "Solve multi-move challenges. New positions are generated while you play.": [
  "Löse Aufgaben mit mehreren Zügen. Neue Stellungen werden beim Spielen erzeugt.",
  "Résolvez des défis en plusieurs coups. De nouvelles positions sont générées pendant le jeu.",
  "Lös utmaningar på flera drag. Nya ställningar genereras medan du spelar.",
  "Løs utfordringer med flere trekk. Nye stillinger genereres mens du spiller.",
  "Løs udfordringer med flere træk. Nye stillinger genereres mens du spiller.",
  "Rozwiązuj zadania wieloruchowe. Nowe pozycje są generowane podczas gry.",
  "Розв’язуй багатоходові завдання. Нові позиції створюються під час гри."
 ],
 "Preferred depth": [
  "Bevorzugte Tiefe",
  "Profondeur souhaitée",
  "Önskat djup",
  "Foretrukket dybde",
  "Foretrukken dybde",
  "Preferowana głębokość",
  "Бажана глибина"
 ],
 "Preparing more puzzles…": [
  "Weitere Aufgaben werden vorbereitet…",
  "Préparation de nouveaux problèmes…",
  "Förbereder fler pussel…",
  "Forbereder flere oppgaver…",
  "Forbereder flere opgaver…",
  "Przygotowywanie kolejnych łamigłówek…",
  "Підготовка нових головоломок…"
 ],
 "Playing from the verified reserve when needed.": [
  "Bei Bedarf wird aus dem geprüften Vorrat gespielt.",
  "Utilisation de la réserve vérifiée si nécessaire.",
  "Använder verifierad reserv vid behov.",
  "Bruker verifisert reserve ved behov.",
  "Bruger verificeret reserve ved behov.",
  "W razie potrzeby gra z weryfikowanej rezerwy.",
  "За потреби використовується перевірений резерв."
 ],
 "Review · previously seen position": [
  "Wiederholung · bekannte Stellung",
  "Révision · position déjà vue",
  "Repetition · tidigare sedd ställning",
  "Repetisjon · tidligere sett stilling",
  "Repetition · tidligere set stilling",
  "Powtórka · znana pozycja",
  "Повторення · знайома позиція"
 ],
 "Solve endless ranked challenges. Difficulty adapts to your results.": [
  "Löse endlose gewertete Aufgaben. Die Schwierigkeit passt sich deinen Ergebnissen an.",
  "Résolvez des défis classés sans fin. La difficulté s’adapte à vos résultats.",
  "Lös oändliga rankade utmaningar. Svårighetsgraden anpassas till dina resultat.",
  "Løs uendelige rangerte utfordringer. Vanskelighetsgraden tilpasses resultatene dine.",
  "Løs uendelige rangerede udfordringer. Sværhedsgraden tilpasses dine resultater.",
  "Rozwiązuj nieskończone zadania rankingowe. Trudność dostosowuje się do wyników.",
  "Розв’язуй нескінченні рейтингові завдання. Складність підлаштовується під твої результати."
 ],
 "Review · no rating points": [
  "Wiederholung · keine Wertungspunkte",
  "Révision · sans points de classement",
  "Repetition · inga ratingpoäng",
  "Repetisjon · ingen ratingpoeng",
  "Repetition · ingen ratingpoint",
  "Powtórka · bez punktów rankingu",
  "Повторення · без рейтингових балів"
 ],
 "Practice · no rating points": [
  "Training · keine Wertungspunkte",
  "Entraînement · sans points de classement",
  "Träning · inga ratingpoäng",
  "Trening · ingen ratingpoeng",
  "Træning · ingen ratingpoint",
  "Trening · bez punktów rankingu",
  "Тренування · без рейтингових балів"
 ],
 "0 rating points": [
  "0 Wertungspunkte",
  "0 point de classement",
  "0 ratingpoäng",
  "0 ratingpoeng",
  "0 ratingpoint",
  "0 punktów rankingu",
  "0 рейтингових балів"
 ],
 "Practice tactics": [
  "Taktik üben",
  "Entraîner la tactique",
  "Öva taktik",
  "Øv på taktikk",
  "Øv taktik",
  "Ćwicz taktykę",
  "Тренуй тактику"
 ],
 "Win in two turns": [
  "In zwei Zügen gewinnen",
  "Gagner en deux tours",
  "Vinn på två drag",
  "Vinn på to trekk",
  "Vind på to træk",
  "Wygraj w dwóch ruchach",
  "Переможи за два ходи"
 ],
 "Find a forced win in two of your turns": [
  "Finde einen erzwungenen Sieg in zwei eigenen Zügen",
  "Trouvez une victoire forcée en deux de vos tours",
  "Hitta en tvingad vinst på två egna drag",
  "Finn en tvungen seier på to egne trekk",
  "Find en tvungen sejr på to egne træk",
  "Znajdź wymuszoną wygraną w dwóch własnych ruchach",
  "Знайди вимушену перемогу за два свої ходи"
 ],
 "Finish move": [
  "Zug beenden",
  "Terminer le coup",
  "Avsluta draget",
  "Avslutt trekket",
  "Afslut trækket",
  "Zakończ ruch",
  "Завершити хід"
 ],
 "No puzzles here yet": [
  "Hier noch keine Aufgaben",
  "Aucun problème ici",
  "Inga pussel här än",
  "Ingen oppgaver her ennå",
  "Ingen opgaver her endnu",
  "Brak łamigłówek",
  "Тут ще немає головоломок"
 ],
 "Collection completed": [
  "Sammlung abgeschlossen",
  "Collection terminée",
  "Samling slutförd",
  "Samling fullført",
  "Samling gennemført",
  "Kolekcja ukończona",
  "Колекцію завершено"
 ],
 "All puzzles": [
  "Alle Aufgaben",
  "Tous les problèmes",
  "Alla pussel",
  "Alle oppgaver",
  "Alle opgaver",
  "Wszystkie łamigłówki",
  "Усі головоломки"
 ],
 "The path to mastery": [
  "Der Weg zur Meisterschaft",
  "Le chemin vers la maîtrise",
  "Vägen till mästerskap",
  "Veien til mestring",
  "Vejen til mestring",
  "Droga do mistrzostwa",
  "Шлях до майстерності"
 ],
 "TACTICAL TRAINING": [
  "TAKTIKTRAINING",
  "ENTRAÎNEMENT TACTIQUE",
  "TAKTISK TRÄNING",
  "TAKTISK TRENING",
  "TAKTISK TRÆNING",
  "TRENING TAKTYCZNY",
  "ТАКТИЧНЕ ТРЕНУВАННЯ"
 ],
 "Level": [
  "Stufe",
  "Niveau",
  "Nivå",
  "Nivå",
  "Niveau",
  "Poziom",
  "Рівень"
 ],
 "Levels": [
  "Stufen",
  "Niveaux",
  "Nivåer",
  "Nivåer",
  "Niveauer",
  "Poziomy",
  "Рівні"
 ],
 "Continue training": [
  "Training fortsetzen",
  "Continuer l’entraînement",
  "Fortsätt träna",
  "Fortsett treningen",
  "Fortsæt træningen",
  "Kontynuuj trening",
  "Продовжити тренування"
 ],
 "Start training": [
  "Training starten",
  "Commencer l’entraînement",
  "Starta träning",
  "Start trening",
  "Start træning",
  "Rozpocznij trening",
  "Почати тренування"
 ],
 "Review levels": [
  "Stufen wiederholen",
  "Revoir les niveaux",
  "Repetera nivåer",
  "Repeter nivåer",
  "Gentag niveauer",
  "Powtórz poziomy",
  "Повторити рівні"
 ],
 "Open level": [
  "Stufe öffnen",
  "Ouvrir le niveau",
  "Öppna nivå",
  "Åpne nivå",
  "Åbn niveau",
  "Otwórz poziom",
  "Відкрити рівень"
 ],
 "Complete the previous level": [
  "Schließe die vorige Stufe ab",
  "Terminez le niveau précédent",
  "Slutför föregående nivå",
  "Fullfør forrige nivå",
  "Gennemfør forrige niveau",
  "Ukończ poprzedni poziom",
  "Заверши попередній рівень"
 ],
 "In progress": [
  "In Bearbeitung",
  "En cours",
  "Pågår",
  "Pågår",
  "I gang",
  "W toku",
  "У процесі"
 ],
 "Level completed!": [
  "Stufe abgeschlossen!",
  "Niveau terminé !",
  "Nivå slutförd!",
  "Nivå fullført!",
  "Niveau gennemført!",
  "Poziom ukończony!",
  "Рівень завершено!"
 ],
 "New level unlocked": [
  "Neue Stufe freigeschaltet",
  "Nouveau niveau débloqué",
  "Ny nivå upplåst",
  "Nytt nivå låst opp",
  "Nyt niveau låst op",
  "Odblokowano nowy poziom",
  "Відкрито новий рівень"
 ],
 "Journey completed!": [
  "Reise abgeschlossen!",
  "Parcours terminé !",
  "Resan slutförd!",
  "Reisen fullført!",
  "Rejsen gennemført!",
  "Podróż ukończona!",
  "Шлях завершено!"
 ],
 "All five levels mastered": [
  "Alle fünf Stufen gemeistert",
  "Les cinq niveaux maîtrisés",
  "Alla fem nivåer bemästrade",
  "Alle fem nivåer mestret",
  "Alle fem niveauer mestret",
  "Wszystkie pięć poziomów opanowane",
  "Усі п’ять рівнів опановано"
 ],
 "Continue to next level": [
  "Weiter zur nächsten Stufe",
  "Passer au niveau suivant",
  "Fortsätt till nästa nivå",
  "Fortsett til neste nivå",
  "Fortsæt til næste niveau",
  "Przejdź do następnego poziomu",
  "До наступного рівня"
 ],
 "Back to path": [
  "Zurück zum Pfad",
  "Retour au parcours",
  "Tillbaka till vägen",
  "Tilbake til veien",
  "Tilbage til vejen",
  "Wróć do ścieżki",
  "Повернутися до шляху"
 ],
 "Mastered": [
  "Gemeistert",
  "Maîtrisé",
  "Bemästrad",
  "Mestret",
  "Mestret",
  "Opanowano",
  "Опановано"
 ],
 "puzzles": [
  "Aufgaben",
  "problèmes",
  "pussel",
  "oppgaver",
  "opgaver",
  "łamigłówki",
  "головоломок"
 ],
 "TACTICAL CHALLENGES": [
  "TAKTISCHE AUFGABEN",
  "DÉFIS TACTIQUES",
  "TAKTISKA UTMANINGAR",
  "TAKTISKE UTFORDRINGER",
  "TAKTISKE UDFORDRINGER",
  "WYZWANIA TAKTYCZNE",
  "ТАКТИЧНІ ЗАВДАННЯ"
 ],
 "Puzzle practice": [
  "Aufgabentraining",
  "Entraînement aux problèmes",
  "Pusselträning",
  "Oppgavetrening",
  "Opgavetræning",
  "Trening łamigłówek",
  "Тренування головоломок"
 ],
 "Solve independent positions from all nine variants, with a specific goal and increasing tactical complexity.": [
  "Löse unabhängige Stellungen aus allen neun Varianten mit konkretem Ziel und zunehmender taktischer Schwierigkeit.",
  "Résolvez des positions indépendantes des neuf variantes, avec un objectif précis et une complexité tactique croissante.",
  "Lös oberoende ställningar från alla nio varianter med ett särskilt mål och ökande taktisk svårighet.",
  "Løs uavhengige stillinger fra alle ni varianter med et bestemt mål og økende taktisk vanskelighet.",
  "Løs uafhængige stillinger fra alle ni varianter med et bestemt mål og stigende taktisk sværhedsgrad.",
  "Rozwiązuj niezależne pozycje ze wszystkich dziewięciu wariantów z konkretnym celem i rosnącą złożonością taktyczną.",
  "Розв’язуй незалежні позиції з усіх дев’яти варіантів із конкретною метою та зростаючою тактичною складністю."
 ],
 "Start solving": [
  "Lösen beginnen",
  "Commencer à résoudre",
  "Börja lösa",
  "Begynn å løse",
  "Begynd at løse",
  "Zacznij rozwiązywać",
  "Почати розв’язувати"
 ],
 "Keep solving": [
  "Weiter lösen",
  "Continuer à résoudre",
  "Fortsätt lösa",
  "Fortsett å løse",
  "Fortsæt med at løse",
  "Kontynuuj rozwiązywanie",
  "Продовжити розв’язувати"
 ],
 "Review puzzles": [
  "Aufgaben wiederholen",
  "Revoir les problèmes",
  "Repetera pussel",
  "Repeter oppgaver",
  "Gentag opgaver",
  "Powtórz łamigłówki",
  "Повторити головоломки"
 ],
 "Learn tactics": [
  "Taktik lernen",
  "Apprendre la tactique",
  "Lär dig taktik",
  "Lær taktikk",
  "Lær taktik",
  "Ucz się taktyki",
  "Вивчати тактику"
 ],
 "Learn basic patterns step by step in five guided levels. Unlock each level by solving the previous one.": [
  "Lerne Grundmuster Schritt für Schritt in fünf geführten Stufen. Schalte jede Stufe frei, indem du die vorherige löst.",
  "Apprenez les motifs de base pas à pas en cinq niveaux guidés. Débloquez chaque niveau en résolvant le précédent.",
  "Lär dig grundmönster steg för steg på fem guidade nivåer. Lås upp varje nivå genom att lösa föregående.",
  "Lær grunnmønstre trinn for trinn i fem veiledede nivåer. Lås opp hvert nivå ved å løse forrige.",
  "Lær grundmønstre trin for trin i fem guidede niveauer. Lås hvert niveau op ved at løse forrige.",
  "Ucz się podstawowych schematów krok po kroku na pięciu poziomach z przewodnikiem. Odblokuj każdy poziom, rozwiązując poprzedni.",
  "Вивчай основні схеми крок за кроком на п’яти навчальних рівнях. Відкривай кожен рівень, розв’язавши попередній."
 ],
 "Find the best move. Your opponent will respond automatically.": [
  "Finde den besten Zug. Dein Gegner antwortet automatisch.",
  "Trouvez le meilleur coup. Votre adversaire répond automatiquement.",
  "Hitta bästa draget. Motståndaren svarar automatiskt.",
  "Finn beste trekk. Motstanderen svarer automatisk.",
  "Find bedste træk. Modstanderen svarer automatisk.",
  "Znajdź najlepszy ruch. Przeciwnik odpowie automatycznie.",
  "Знайди найкращий хід. Суперник відповість автоматично."
 ],
 "Tactical puzzles": [
  "Taktikaufgaben",
  "Problèmes tactiques",
  "Taktiska pussel",
  "Taktiske oppgaver",
  "Taktiske opgaver",
  "Łamigłówki taktyczne",
  "Тактичні головоломки"
 ],
 "Winning move": [
  "Gewinnzug",
  "Coup gagnant",
  "Vinstdrag",
  "Vinnertrekk",
  "Vindertræk",
  "Zwycięski ruch",
  "Переможний хід"
 ],
 "Forced victory": [
  "Erzwungener Sieg",
  "Victoire forcée",
  "Tvingad vinst",
  "Tvungen seier",
  "Tvungen sejr",
  "Wymuszona wygrana",
  "Вимушена перемога"
 ],
 "Only move avoiding immediate defeat": [
  "Einziger Zug gegen sofortige Niederlage",
  "Seul coup évitant une défaite immédiate",
  "Enda drag som undviker omedelbar förlust",
  "Eneste trekk som unngår umiddelbart tap",
  "Eneste træk der undgår øjeblikkeligt nederlag",
  "Jedyny ruch unikający natychmiastowej porażki",
  "Єдиний хід, що уникає негайної поразки"
 ],
 "Collection completed!": [
  "Sammlung abgeschlossen!",
  "Collection terminée !",
  "Samling slutförd!",
  "Samling fullført!",
  "Samling gennemført!",
  "Kolekcja ukończona!",
  "Колекцію завершено!"
 ],
 "player turns": [
  "Spielerzüge",
  "tours du joueur",
  "spelardrag",
  "spillertrekk",
  "spillertræk",
  "ruchy gracza",
  "ходи гравця"
 ],
 "Both players are connected. Online moves will arrive in the next update.": [
  "Beide Spieler sind verbunden. Online-Züge kommen mit dem nächsten Update.",
  "Les deux joueurs sont connectés. Les coups en ligne arriveront à la prochaine mise à jour.",
  "Båda spelarna är anslutna. Onlinedrag kommer i nästa uppdatering.",
  "Begge spillere er tilkoblet. Nett-trekk kommer i neste oppdatering.",
  "Begge spillere er tilsluttet. Online-træk kommer i næste opdatering.",
  "Obaj gracze są połączeni. Ruchy online pojawią się w następnej aktualizacji.",
  "Обидва гравці підключені. Онлайн-ходи з’являться в наступному оновленні."
 ],
 "Online clocks are coming in the next update.": [
  "Online-Uhren kommen mit dem nächsten Update.",
  "Les horloges en ligne arriveront à la prochaine mise à jour.",
  "Onlineklockor kommer i nästa uppdatering.",
  "Nettklokker kommer i neste oppdatering.",
  "Online-ure kommer i næste opdatering.",
  "Zegary online pojawią się w następnej aktualizacji.",
  "Онлайн-годинники з’являться в наступному оновленні."
 ],
 "Progress will be synced before signing out.": [
  "Der Fortschritt wird vor der Abmeldung synchronisiert.",
  "La progression sera synchronisée avant la déconnexion.",
  "Framstegen synkroniseras innan du loggar ut.",
  "Fremgangen synkroniseres før du logger ut.",
  "Fremskridt synkroniseres før du logger ud.",
  "Postęp zostanie zsynchronizowany przed wylogowaniem.",
  "Перед виходом прогрес буде синхронізовано."
 ],
 "Available challenge: {n}": [
  "Verfügbare Aufgabe: {n}",
  "Défi disponible : {n}",
  "Tillgänglig utmaning: {n}",
  "Tilgjengelig utfordring: {n}",
  "Tilgængelig udfordring: {n}",
  "Dostępne zadanie: {n}",
  "Доступне завдання: {n}"
 ],
 "+{n} rating": [
  "+{n} Wertung",
  "+{n} au classement",
  "+{n} rating",
  "+{n} rating",
  "+{n} rating",
  "+{n} rankingu",
  "+{n} рейтингу"
 ],
 "First captures": [
  "Erste Schläge",
  "Premières captures",
  "Första slagen",
  "Første slag",
  "Første slag",
  "Pierwsze bicia",
  "Перші захоплення"
 ],
 "Royal escape": [
  "Königsflucht",
  "Fuite du roi",
  "Kungens flykt",
  "Kongens flukt",
  "Kongens flugt",
  "Ucieczka króla",
  "Побіг короля"
 ],
 "Hunt the king": [
  "Jagd auf den König",
  "Chasse au roi",
  "Jaga kungen",
  "Jakt på kongen",
  "Jagt på kongen",
  "Polowanie na króla",
  "Полювання на короля"
 ],
 "Double strike": [
  "Doppelschlag",
  "Double frappe",
  "Dubbelslag",
  "Dobbelslag",
  "Dobbeltslag",
  "Podwójne uderzenie",
  "Подвійний удар"
 ],
 "Winning combinations": [
  "Gewinnkombinationen",
  "Combinaisons gagnantes",
  "Vinstkombinationer",
  "Vinnerkombinasjoner",
  "Vinderkombinationer",
  "Zwycięskie kombinacje",
  "Переможні комбінації"
 ],
 "Learn to surround enemy pieces.": [
  "Lerne, feindliche Figuren einzuklemmen.",
  "Apprenez à encercler les pièces ennemies.",
  "Lär dig att omringa fiendepjäser.",
  "Lær å omringe fiendebrikker.",
  "Lær at omringe fjendtlige brikker.",
  "Naucz się otaczać wrogie pionki.",
  "Навчися оточувати ворожі фігури."
 ],
 "Find the king’s route to safety.": [
  "Finde den Fluchtweg des Königs.",
  "Trouvez la route du roi vers la sécurité.",
  "Hitta kungens väg till säkerhet.",
  "Finn kongens vei til sikkerhet.",
  "Find kongens vej i sikkerhed.",
  "Znajdź drogę króla do bezpieczeństwa.",
  "Знайди шлях короля до порятунку."
 ],
 "Close the trap around the king.": [
  "Schließe die Falle um den König.",
  "Fermez le piège autour du roi.",
  "Stäng fällan runt kungen.",
  "Lukk fellen rundt kongen.",
  "Luk fælden om kongen.",
  "Zamknij pułapkę wokół króla.",
  "Замкни пастку навколо короля."
 ],
 "Capture multiple pieces in one turn.": [
  "Schlage mehrere Figuren in einem Zug.",
  "Capturez plusieurs pièces en un tour.",
  "Slå flera pjäser på en tur.",
  "Slå flere brikker i én tur.",
  "Slå flere brikker på én tur.",
  "Zbij kilka pionków w jednej turze.",
  "Захопи кілька фігур за один хід."
 ],
 "Calculate a forced win through every reply.": [
  "Berechne einen erzwungenen Sieg gegen jede Antwort.",
  "Calculez une victoire forcée contre toute réponse.",
  "Beräkna en tvingad vinst mot alla svar.",
  "Beregn en tvungen seier mot alle svar.",
  "Beregn en tvungen sejr mod alle svar.",
  "Oblicz wymuszoną wygraną na każdą odpowiedź.",
  "Розрахуй вимушену перемогу за будь-якої відповіді."
 ]
};
Object.assign(TAFL_PREVIEW_WORDS,{"Main navigation":["Hauptnavigation","Navigation principale","Huvudnavigering","Hovednavigasjon","Hovednavigation","Nawigacja główna","Головна навігація"],"Game variants":["Spielvarianten","Variantes de jeu","Spelvarianter","Spillvarianter","Spilvarianter","Warianty gry","Варіанти гри"]});
Object.assign(TAFL_PREVIEW_WORDS,{"About":["Über","À propos","Om","Om","Om","Informacje","Про застосунок"],"Rename friend":["Freund umbenennen","Renommer un ami","Byt namn på vän","Gi venn nytt navn","Omdøb ven","Zmień nazwę znajomego","Перейменувати друга"],"Friend name":["Name des Freundes","Nom de l’ami","Vännens namn","Vennens navn","Vennens navn","Nazwa znajomego","Ім’я друга"],"Friend options":["Freundesoptionen","Options de l’ami","Vänalternativ","Vennealternativer","Venneindstillinger","Opcje znajomego","Дії з другом"],"Could not paste a room code.":["Raumcode konnte nicht eingefügt werden.","Impossible de coller le code de la salle.","Kunde inte klistra in rumskoden.","Kunne ikke lime inn romkoden.","Kunne ikke indsætte rumkoden.","Nie udało się wkleić kodu pokoju.","Не вдалося вставити код кімнати."],"Request rematch":["Revanche anfragen","Demander une revanche","Begär revansch","Be om omspill","Anmod om revanche","Poproś o rewanż","Запросити реванш"],"Start puzzle":["Aufgabe starten","Commencer le problème","Starta pussel","Start oppgave","Start opgave","Rozpocznij łamigłówkę","Почати задачу"]});
Object.assign(TAFL_PREVIEW_WORDS,{"Delete account":["Konto löschen","Supprimer le compte","Radera konto","Slett konto","Slet konto","Usuń konto","Видалити обліковий запис"],"Delete account?":["Konto löschen?","Supprimer le compte ?","Radera kontot?","Slette kontoen?","Slette kontoen?","Usunąć konto?","Видалити обліковий запис?"],"Sign in again to verify your identity before deleting your account.":["Melde dich erneut an, um deine Identität vor der Kontolöschung zu bestätigen.","Reconnecte-toi pour confirmer ton identité avant de supprimer ton compte.","Logga in igen för att bekräfta din identitet innan du raderar kontot.","Logg inn på nytt for å bekrefte identiteten din før du sletter kontoen.","Log ind igen for at bekræfte din identitet før sletning af kontoen.","Zaloguj się ponownie, aby potwierdzić tożsamość przed usunięciem konta.","Увійди знову, щоб підтвердити особу перед видаленням облікового запису."],"Your account, profile, progress, saved games, friends and notifications will be permanently deleted. Online opponents keep anonymous game history. This cannot be undone.":["Konto, Profil, Fortschritt, Spielstände, Freunde und Benachrichtigungen werden dauerhaft gelöscht. Gegner behalten einen anonymisierten Spielverlauf. Dies kann nicht rückgängig gemacht werden.","Ton compte, ton profil, ta progression, tes parties enregistrées, tes amis et tes notifications seront supprimés définitivement. Tes adversaires garderont un historique anonymisé. Cette action est irréversible.","Kontot, profilen, framstegen, sparade spel, vänner och notiser raderas permanent. Motståndare behåller anonymiserad spelhistorik. Detta kan inte ångras.","Kontoen, profilen, fremdriften, lagrede spill, venner og varsler slettes permanent. Motspillere beholder anonymisert spillhistorikk. Dette kan ikke angres.","Konto, profil, fremskridt, gemte spil, venner og notifikationer slettes permanent. Modstandere beholder anonymiseret spilhistorik. Dette kan ikke fortrydes.","Konto, profil, postępy, zapisane gry, znajomi i powiadomienia zostaną trwale usunięte. Przeciwnicy zachowają anonimową historię gier. Tej operacji nie można cofnąć.","Обліковий запис, профіль, прогрес, збережені ігри, друзі та сповіщення будуть видалені назавжди. Суперники збережуть знеособлену історію партій. Цю дію неможливо скасувати."],"Delete permanently":["Dauerhaft löschen","Supprimer définitivement","Radera permanent","Slett permanent","Slet permanent","Usuń trwale","Видалити назавжди"],"Could not confirm deletion. Try again or contact support.":["Die Löschung konnte nicht bestätigt werden. Versuche es erneut oder kontaktiere den Support.","Impossible de confirmer la suppression. Réessaie ou contacte l’assistance.","Det gick inte att bekräfta raderingen. Försök igen eller kontakta supporten.","Kunne ikke bekrefte slettingen. Prøv igjen eller kontakt brukerstøtte.","Sletningen kunne ikke bekræftes. Prøv igen eller kontakt support.","Nie udało się potwierdzić usunięcia. Spróbuj ponownie lub skontaktuj się z pomocą.","Не вдалося підтвердити видалення. Спробуй знову або звернися до підтримки."],"Account deleted":["Konto gelöscht","Compte supprimé","Konto raderat","Konto slettet","Konto slettet","Konto usunięte","Обліковий запис видалено"],"Deleted player":["Gelöschter Spieler","Joueur supprimé","Raderad spelare","Slettet spiller","Slettet spiller","Usunięty gracz","Видалений гравець"]});
Object.assign(TAFL_PREVIEW_WORDS,{"Undo move?":["Zug rückgängig machen?","Annuler le coup ?","Ångra drag?","Angre trekk?","Fortryd træk?","Cofnąć ruch?","Скасувати хід?"],"Watch an ad to undo your last move.":["Sieh dir eine Werbung an, um deinen letzten Zug rückgängig zu machen.","Regarde une publicité pour annuler ton dernier coup.","Titta på en annons för att ångra ditt senaste drag.","Se en annonse for å angre det siste trekket.","Se en annonce for at fortryde dit seneste træk.","Obejrzyj reklamę, aby cofnąć ostatni ruch.","Переглянь рекламу, щоб скасувати останній хід."],"Watch ad":["Werbung ansehen","Regarder une publicité","Visa annons","Se annonse","Se annonce","Obejrzyj reklamę","Переглянути рекламу"]});
Object.assign(TAFL_PREVIEW_WORDS,{"Watch ad to undo":["Werbung ansehen, um rückgängig zu machen","Regarder une publicité pour annuler","Se annons för att ångra","Se annonse for å angre","Se annonce for at fortryde","Obejrzyj reklamę, aby cofnąć","Переглянути рекламу для скасування"]});
Object.assign(TAFL_PREVIEW_WORDS,{"Get a hint":["Hinweis erhalten","Obtenir un indice","Få en ledtråd","Få et hint","Få et tip","Uzyskaj podpowiedź","Отримати підказку"],"Watch ad to get a hint":["Werbung für einen Hinweis ansehen","Regarder une publicité pour un indice","Se annons för en ledtråd","Se annonse for et hint","Se annonce for et tip","Obejrzyj reklamę po podpowiedź","Переглянути рекламу для підказки"],"Keep rating points":["Wertungspunkte behalten","Conserver les points","Behåll ratingpoängen","Behold ratingpoeng","Behold ratingpoint","Zachowaj punkty rankingu","Зберегти рейтингові очки"],"Free hint":["Kostenloser Hinweis","Indice gratuit","Gratis ledtråd","Gratis hint","Gratis tip","Darmowa podpowiedź","Безкоштовна підказка"],"No rating points for this puzzle":["0 Wertungspunkte für diese Aufgabe","0 point pour ce problème","0 ratingpoäng för pusslet","0 ratingpoeng for oppgaven","0 ratingpoint for opgaven","0 punktów za tę łamigłówkę","0 рейтингових очок за задачу"],"Ad unavailable. Try again or use a free hint.":["Anzeige nicht verfügbar. Erneut versuchen oder kostenlosen Hinweis nutzen.","Publicité indisponible. Réessaie ou utilise un indice gratuit.","Annons inte tillgänglig. Försök igen eller använd en gratis ledtråd.","Annonse utilgjengelig. Prøv igjen eller bruk et gratis hint.","Annonce utilgængelig. Prøv igen eller brug et gratis tip.","Reklama niedostępna. Spróbuj ponownie lub użyj darmowej podpowiedzi.","Реклама недоступна. Спробуй знову або використай безкоштовну підказку."],"One rewarded hint keeps rating points. A free hint makes the result worth zero points. Failure or skipping without a free hint counts as a loss. Restarting makes the attempt unrated.":["Ein Werbehinweis erhält die Wertung. Ein kostenloser Hinweis ergibt null Punkte. Scheitern oder Überspringen ohne kostenlosen Hinweis gilt als Niederlage. Neustart ist ungewertet.","Un indice avec publicité conserve les points. Un indice gratuit donne zéro point. Échouer ou passer sans indice gratuit compte comme une défaite. Recommencer annule la notation.","En annonsledtråd behåller poängen. En gratis ledtråd ger noll poäng. Misslyckande eller hopp utan gratis ledtråd räknas som förlust. Omstart är orankad.","Ett annonsehint beholder poengene. Et gratis hint gir null poeng. Feil eller hopp uten gratis hint teller som tap. Omstart er urangert.","Et annoncehint bevarer pointene. Et gratis tip giver nul point. Fejl eller spring uden gratis tip tæller som tab. Genstart er uden rating.","Jedna podpowiedź za reklamę zachowuje punkty. Darmowa daje zero punktów. Porażka lub pominięcie bez darmowej podpowiedzi oznacza stratę. Restart jest bez rankingu.","Одна підказка за рекламу зберігає рейтинг. Безкоштовна дає нуль очок. Поразка або пропуск без безкоштовної підказки знижують рейтинг. Перезапуск без рейтингу."]});
Object.assign(TAFL_PREVIEW_WORDS,{"Play again":["Erneut spielen","Rejouer","Spela igen","Spill igjen","Spil igen","Zagraj ponownie","Грати знову"],"Ad privacy choices":["Datenschutzoptionen für Werbung","Confidentialité des annonces","Annonssekretess","Personvernvalg for annonser","Annonceprivatliv","Prywatność reklam","Конфіденційність реклами"],"Privacy options unavailable. Try again later.":["Datenschutzoptionen nicht verfügbar. Versuche es später erneut.","Options de confidentialité indisponibles. Réessaie plus tard.","Integritetsalternativ är inte tillgängliga. Försök senare.","Personvernvalg er ikke tilgjengelige. Prøv igjen senere.","Privatlivsvalg er ikke tilgængelige. Prøv igen senere.","Opcje prywatności niedostępne. Spróbuj później.","Налаштування конфіденційності недоступні. Спробуй пізніше."]});
Object.assign(TAFL_PREVIEW_WORDS,{"Remove ads":["Werbung entfernen","Supprimer les publicités","Ta bort annonser","Fjern annonser","Fjern annoncer","Usuń reklamy","Прибрати рекламу"],"Ads removed":["Werbung entfernt","Publicités supprimées","Annonser borttagna","Annonser fjernet","Annoncer fjernet","Reklamy usunięte","Рекламу вимкнено"],"Restore purchases":["Käufe wiederherstellen","Restaurer les achats","Återställ köp","Gjenopprett kjøp","Gendan køb","Przywróć zakupy","Відновити покупки"],"One-time purchase. No banners or video ads, free undo and one rated hint per puzzle.":["Einmalkauf. Keine Banner oder Videoanzeigen, kostenloses Rückgängigmachen und ein gewerteter Hinweis pro Rätsel.","Achat unique. Sans bannières ni vidéos, annulation gratuite et un indice noté par énigme.","Engångsköp. Inga banners eller videoannonser, gratis ångra och en rankad ledtråd per pussel.","Engangskjøp. Ingen bannere eller videoannonser, gratis angre og ett rangert hint per oppgave.","Engangskøb. Ingen bannere eller videoannoncer, gratis fortryd og ét vurderet tip pr. opgave.","Jednorazowy zakup. Bez banerów i reklam wideo, darmowe cofanie i jedna rankingowa podpowiedź na zadanie.","Разова покупка. Без банерів і відеореклами, безкоштовне скасування ходу та одна рейтингова підказка на задачу."],"Purchase unavailable":["Kauf nicht verfügbar","Achat indisponible","Köp inte tillgängligt","Kjøp utilgjengelig","Køb utilgængeligt","Zakup niedostępny","Покупка недоступна"],"Payment pending":["Zahlung ausstehend","Paiement en attente","Betalning väntar","Betaling venter","Betaling afventer","Oczekiwanie na płatność","Очікується оплата"],"No purchase found":["Kein Kauf gefunden","Aucun achat trouvé","Inget köp hittades","Ingen kjøp funnet","Intet køb fundet","Nie znaleziono zakupu","Покупку не знайдено"],"Purchase restored":["Kauf wiederhergestellt","Achat restauré","Köp återställt","Kjøp gjenopprettet","Køb gendannet","Zakup przywrócony","Покупку відновлено"]});
function previewText(value,locale=lang){const i=TAFL_PREVIEW_LOCALES.indexOf(locale);return i<0||typeof value!=='string'?value:TAFL_PREVIEW_WORDS[value]?.[i]??value}
function addPreviewLocales(...dictionaries){for(const dict of dictionaries)for(const locale of TAFL_PREVIEW_LOCALES){dict[locale]=Object.fromEntries(Object.entries(dict.en).map(([k,v])=>[k,Array.isArray(v)?v.map(x=>previewText(x,locale)):previewText(v,locale)]))}}

const TAFL_COUNT_FORMS={de:{move:['Zug','Züge'],game:['Partie','Partien']},fr:{move:['coup','coups'],game:['partie','parties']},sv:{move:['drag','drag'],game:['parti','partier']},nb:{move:['trekk','trekk'],game:['parti','partier']},da:{move:['træk','træk'],game:['parti','partier']},pl:{move:['ruch','ruchy','ruchów'],game:['partia','partie','partii']},uk:{move:['хід','ходи','ходів'],game:['партія','партії','партій']}};
function previewCount(n,kind,locale){const forms=TAFL_COUNT_FORMS[locale]?.[kind];if(!forms)return String(n);const category=new Intl.PluralRules(locale).select(n),i=category==='one'?0:category==='few'?1:forms.length-1;return new Intl.NumberFormat(locale).format(n)+' '+forms[i]}
function previewTemplate(text,values,locale=lang){return previewText(text,locale).replace(/\{(\w+)\}/g,(all,k)=>values[k]??all)}
