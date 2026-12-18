# Tafl Club — сборка и публикация

Эта памятка не даёт разрешения на публикацию. Учитывай явно запрошенный канал. Не расширяй права и не обходи отказ в доступе.

## Веб

Ветка web-0.21.12. Проверь WEB-RELEASE.md, npm ci, node scripts/build-web.mjs, node scripts/test-web.mjs. Выход dist/web. Сборка Web preview в Actions и выкладка Cloudflare Pages — разные процессы. Сверяй https://play.taflclub.com/build.json с итоговым файлом, затем проверь изменённый экран. При расхождении проверь ветку, URL скрипта, кэш, старую сохранённую сессию и дату.

## APK без Google Play

1. Проверь актуальные package.json, package-lock.json, www/index.html, scripts/prepare-android.mjs и .github/workflows/android-build.yml в main. Увеличь версию и androidVersionCode относительно уже использованных, включая загруженные в Play. Проверь meta tafl-version и тесты. Не меняй application ID и ключ подписи.
2. Push в main запускает Android Build. Следи по SHA с event=push, затем по run ID, jobs и logs. Не отключай проверки. При изменении текста UI проверь ожидания тестов. Если упала только публикация, сначала проверь наличие подписанного артефакта.
3. Проверь обе стадии build и publish, подпись и SHA256SUMS. Возьми фактический тег из логов, при совпадении версий возможен другой тег. APK — для установки, подписанный AAB — для Play.

## Google Play

1. Уточни канал по поручению и истории. До 18.12.2026 включительно обновления для тестеров шли в closed-alpha (трек alpha). Не продвигай в Production без отдельного запроса. Не меняй описание, цены, рекламу или списки тестеров вместе с обновлением сборки.
2. Сначала проверь, не принят ли уже этот build. Найди успешный Android Build из main и неистёкший TAFL-<version>-signed. Для Google Play Publishing в .github/workflows/android.yml нужны operation=closed-alpha, run_id исходной сборки, version без v и confirm_write=true при разрешённой записи. Не путай run ID и versionCode.
3. Если нет workflow_dispatch среди инструментов, это не доказывает отсутствие доступа к репозиторию. Проверь действующие правила и историю. Владелец ранее поручал разовую отправку через коммит. Примеры 302b2a75 (149), b088e92a (161), восстановление 3e0a3810. Не копируй старые ID и не считай старые маркеры действующими.
4. При использовании разрешённого разового запуска ограничь его одним точным родительским SHA, main, репозиторием, сообщением и конкретным проверенным артефактом. Сохрани все проверки, существующие разрешения и короткоживущую авторизацию. Проверь package, versionName, versionCode, подпись и хеши до загрузки. Не добавляй кавычки внутрь имени артефакта. Исключи повторный Android Build. После запуска верни исходные workflow, проверь diff и не затри параллельные правки. Не оставляй автопубликацию.
5. Убедись по логу scripts/publish-play-closed.py, что Play принял нужный build после validate и commit. Отличай skipped от accepted, принятие от появления у тестеров. При неизвестном результате сначала проверь статус, затем решай, нужен ли повтор.

## Последний проверенный релиз на 18.12.2026

- 0.23.1 (161), исходники abe1c3e7, [Android Build](https://github.com/romadrugov/tafl/actions/runs/50351148503), [релиз](https://github.com/romadrugov/tafl/releases/tag/v0.23.1).
- [Google Play Publishing](https://github.com/romadrugov/tafl/actions/runs/50358089812) — closed Alpha accepted. После удаления разового запуска diff к исходникам пуст.
