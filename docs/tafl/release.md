# Tafl Club — сборка и публикация

Эта памятка не даёт разрешения на публикацию. Учитывай явно запрошенный канал. Не расширяй права и не обходи отказ в доступе.

## Веб

Источник — main. Локально: npm ci, npm run web:build, npm run web:test (части: -- start phone desktop help review). Календарь Daily проверяет отдельная команда npm run test:daily, она идёт несколько минут и нужна локально только при изменении движка или календаря. Выход dist/web, подробности в WEB-RELEASE.md.

Workflow Web (.github/workflows/web-preview.yml) запускается на pull request и на push в main, тесты идут параллельно. Успешный запуск на pull request оставляет отметку web-tested-<git tree>. Push в main с точно теми же файлами тесты не повторяет (scripts/ci-tested.sh) и сразу публикует. Если main успел измениться или отметки нет, тесты идут полностью. Android Build устроен так же, отметка android-tested. После зелёных проверок job publish переносит проверенные исходники в web-0.21.12, Cloudflare Pages (проект tafl-play) публикует эту ветку, затем job сверяет https://play.taflclub.com/build.json со своей сборкой. Если сайт уже отдаёт ту же сборку, публикации нет. При красных тестах сайт не меняется. Прямой push в web-0.21.12 обходит проверки, не делай его. Папку .github в этой ветке публикация не обновляет.

Ссылки разделов (/puzzles, /online и другие) обслуживает запасная выдача приложения Cloudflare Pages. Не добавляй 404.html и правила на /index.html: Cloudflare отвечает на них переходом на главную.

## APK без Google Play

1. Проверь актуальные package.json, package-lock.json, www/index.html, scripts/prepare-android.mjs и .github/workflows/android-build.yml в main. Увеличь версию и androidVersionCode относительно уже использованных, включая загруженные в Play. Проверь meta tafl-version и тесты. Не меняй application ID и ключ подписи.
2. Android Build запускается на pull request (без подписи) и на push в main (с подписью), кроме изменений только веба и документации. Следи по SHA с event=push, затем по run ID, jobs и logs. Не отключай проверки. При изменении текста UI проверь ожидания тестов. Если упала только публикация, сначала проверь наличие подписанного артефакта.
3. Проверь стадии verify, build и publish, подпись и SHA256SUMS. Если тег версии уже есть, publish завершится без нового релиза: подними версию и androidVersionCode. APK — для установки, подписанный AAB — для Play.

## Google Play

1. Уточни канал по поручению и истории. До 18.12.2026 включительно обновления для тестеров шли в closed-alpha (трек alpha). Не продвигай в Production без отдельного запроса. Не меняй описание, цены, рекламу или списки тестеров вместе с обновлением сборки.
2. Сначала проверь, не принят ли уже этот build. Найди успешный Android Build из main и неистёкший TAFL-<version>-signed. Для Google Play Publishing в .github/workflows/android.yml нужны operation=closed-alpha, run_id исходной сборки, version без v и confirm_write=true при разрешённой записи. Не путай run ID и versionCode.
3. Если нет workflow_dispatch среди инструментов, это не доказывает отсутствие доступа к репозиторию. Проверь действующие правила и историю. Владелец ранее поручал разовую отправку через коммит. Примеры 302b2a75 (149), b088e92a (161), восстановление 3e0a3810. Не копируй старые ID и не считай старые маркеры действующими.
4. При использовании разрешённого разового запуска ограничь его одним точным родительским SHA, main, репозиторием, сообщением и конкретным проверенным артефактом. Сохрани все проверки, существующие разрешения и короткоживущую авторизацию. Проверь package, versionName, versionCode, подпись и хеши до загрузки. Не добавляй кавычки внутрь имени артефакта. Исключи повторный Android Build. После запуска верни исходные workflow, проверь diff и не затри параллельные правки. Не оставляй автопубликацию.
5. Убедись по логу scripts/publish-play-closed.py, что Play принял нужный build после validate и commit. Отличай skipped от accepted, принятие от появления у тестеров. При неизвестном результате сначала проверь статус, затем решай, нужен ли повтор.

## Установки из Google Play

Workflow Play Installs (.github/workflows/play-installs.yml) читает отчёты об установках за месяц. Логи репозитория публичны, поэтому ответ печатается зашифрованным. Создай временную пару `openssl req -x509 -newkey rsa:2048 -nodes -subj /CN=stats -keyout k.pem -out c.pem`, запусти workflow на main с bucket, month (YYYYMM) и certificate=`base64 -w0 c.pem`, вырежи из лога блок CMS и открой его `openssl cms -decrypt -inform PEM -inkey k.pem`. Ключ не коммить. Google выкладывает данные с задержкой 3–7 дней. Сервисному аккаунту публикации нужно право на просмотр информации о приложениях для всего аккаунта Play Console.

## Публичный релиз

Один и тот же проверенный build идёт из closed Alpha в Production, заново он не собирается. Все операции в Google Play Publishing (.github/workflows/android.yml), скрипт scripts/publish-play-release.py.

1. operation=release-check только читает: треки, страны Production, контакты и совпадение текстов со store/listings.json.
2. operation=store-texts с confirm_write=true обновляет тексты на 10 языках, без картинок и треков.
3. operation=production с version и confirm_write=true переводит build из Alpha в Production. «Что нового» берётся из store/release-notes.json. Нужна отдельная просьба владельца на этот шаг.
4. operation=release-notes с version и confirm_write=true меняет только «Что нового» у версии, которая уже в Production. Новая сборка для этого не нужна.

«Что нового» пиши коротко, просьба владельца от 31.12.2026. Рассказывай о новых функциях, которые игрок заметит. Исправления и внутренние изменения не перечисляй: достаточно «Исправления ошибок и небольшие улучшения». Отдельно называй только критичную ошибку, которая задела многих. Обновляй store/release-notes.json на всех 10 языках до слияния каждой новой версии, иначе в магазин уйдёт прежний текст.

Страны, возрастной рейтинг, Data safety и отметка о рекламе задаются только в Play Console. Первый релиз Google выпускает сразу на всех в выбранных странах, без процентов. После публикации привязать приложение к магазину в AdMob: до проверки AdMob показ рекламы ограничен.

## Картинки в Google Play

Скриншоты и баннер лежат в store/graphics, подписи и показанные партии в store/graphics.json. После заметной смены вида: node scripts/store-graphics.mjs (можно указать языки), просмотреть глазами, слить. Затем Google Play Publishing: operation=graphics-check только проверяет и показывает, что сейчас в магазине, operation=graphics с confirm_write=true заменяет картинки. Отправляется только то, что отличается от магазина. Иконка store/graphics/icon-512.png рисуется из www/icon.svg, того же знака, что на телефоне. Тексты и треки не меняются. Первая картинка: древняя игра викингов, корабль на море из клеток. На остальных один момент партии, крупно и в движении, а не экран приложения и не спокойная доска (просьба владельца от 30.12.2026). Подпись до пятой части картинки, без призывов и рамок телефона, планшет 16:9: так просит Google. Старая operation=listing загружает прежние картинки вместе с текстами, не запускай её.

## Последний проверенный релиз на 30.12.2026

- 0.24.2 (166), исходники 1e45991, [Android Build](https://github.com/romadrugov/tafl/actions/runs/52655483487), [релиз](https://github.com/romadrugov/tafl/releases/tag/v0.24.2), [closed Alpha](https://github.com/romadrugov/tafl/actions/runs/52657445729).
- 0.24.1 (165), исходники f1b36db, [Android Build](https://github.com/romadrugov/tafl/actions/runs/52644217995), [релиз](https://github.com/romadrugov/tafl/releases/tag/v0.24.1), без загрузки в Google Play.
- 0.24.0 (164), исходники 64f9ca3, [Android Build](https://github.com/romadrugov/tafl/actions/runs/52622482701), [релиз](https://github.com/romadrugov/tafl/releases/tag/v0.24.0), [closed Alpha](https://github.com/romadrugov/tafl/actions/runs/52625016907).
- 0.23.3 (163), исходники 33ffa29a, [Android Build](https://github.com/romadrugov/tafl/actions/runs/51381814600), [релиз](https://github.com/romadrugov/tafl/releases/tag/v0.23.3).
- [Google Play Publishing](https://github.com/romadrugov/tafl/actions/runs/51384576549) — closed Alpha accepted, обычный workflow_dispatch с operation=closed-alpha, без разового коммита.
- Веб 0.23.3 из main b5d63f62, [публикация](https://github.com/romadrugov/tafl/actions/runs/51384648839) сверена с build.json.
