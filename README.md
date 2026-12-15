# TAFL Club — Games of the North

Offline collection of Brandubh, Tablut, Hnefatafl (Fetlar-inspired) and Copenhagen. Three AI levels, both sides, EN/ES/RU, independent saves, sound, history and undo.

## Architecture

- `www/index.html`: current game (UI, rules, AI and translations).
- `www/icon.svg`: launcher/web icon artwork.
- `capacitor.config.json`: Capacitor 8; application ID `com.taflclub`.
- `scripts/prepare-android.mjs`: generates the native Android project, copies web assets, adds system-bar safe areas and sets version 0.9.4 / code 24.
- `.github/workflows/android-build.yml`: builds, tests, signs and publishes GitHub APK pre-releases on main or manual dispatch. No Google Play writes.
- `.github/workflows/android.yml`: manual Google Play operations only; select a successful build run and exact version and confirm any write. Existing Cloud OIDC workflow path is retained.
- Billing Tests runs server and PostgreSQL tests when billing paths change; AI Benchmark runs on demand.
- Android version and version code are defined in `package.json`; keep the web meta version in sync.

The generated `android/` and `dist/` directories are not committed; regenerate them from source. For future native plugins, install dependencies and extend the preparation script or commit the generated native project deliberately.

## Development

Requires Node 22, JDK 21, Android SDK API 36 and build tools.

```sh
npm install
npm test
npm run android:prepare
cd android
./gradlew assembleDebug
```

For unsigned release outputs, run `./gradlew assembleRelease bundleRelease`. For the original web version, run `python3 -m http.server 8000 --directory www`.

## Test builds

See [GitHub Actions](https://github.com/romadrugov/tafl/actions) and download the artifact ZIP from a successful run. The debug APK is signed by a debug key, not the legacy APK key. It cannot replace an existing differently signed TAFL installation. A release APK must be signed securely before installation. Do not commit private keys, keystores or passwords. The package ID changed to com.taflclub in 0.9.3, so older installations have independent data. Legacy `file://` WebView localStorage uses a different origin than Capacitor's `https://localhost`, so old saves are not automatically migrated.

## Limitations

This is a packaging migration, not a Play Store release. Native UI and installation still require device testing. Copenhagen exit forts are recognized using a conservative sufficient-condition proof, not exhaustive search. The threefold repetition policy is not the official Copenhagen perpetual-repetition rule. Ads, billing and Firebase are not integrated.

## License

No redistribution or modification license has been selected. Public visibility does not itself grant such a license.

## Illustrated guide

The app has a localized About page, in-game illustrated rules and a pre-game How to play button. `npm run test:ui` runs browser regression tests without routine screenshots; `npm run screenshots` runs the same checks with preview capture (install Playwright Chromium first). UI failures save diagnostic screenshots.

## AI 0.8.0

All levels check immediate wins and every legal opponent reply at the root. Easy uses bounded stochastic choice; Medium and Hard complete a two-ply baseline and then deepen with variant-specific extra work/time budgets. AI tests cover both sides, immediate escape, defensive traps and all three levels across four rule sets. No calibrated Elo rating yet.

## 0.8.1

Easy now uses simple local scoring and probabilistic threat awareness (55% of non-winning turns), without deep search. Medium and Hard unchanged. Undo/Redo restores entire human/AI exchanges, persists the future branch in backward-compatible saves, and discards it when making a new move.

Debug builds now use `com.taflclub.test` and label TAFL Test for side-by-side testing without deleting the production installation. From 0.9.3 release builds use com.taflclub and the permanent owner-controlled signing key.

## 0.8.2

System/light/dark themes, saved preferences, live OS theme switching, and optional board movement/capture animations. System reduced-motion preferences are respected. Undo/Redo restore positions instantly. Android system bars follow the selected theme via Capacitor SystemBars; device verification still required.

## 0.9.0

Shared-device local two-player mode. Select opponent before game setup. Fixed board, opposite-facing turn indicators, compact local menus, single-ply undo/redo, and independent local/AI saves for each variant. Local moves never call the AI. All four variants and both themes supported.

## 0.9.1

Compact opponent selector and common top toolbar with undo, conditional redo, and one menu. Built with Gradle; debug APK signature checked using Android apksigner.

## 0.9.2

First permanent signing setup (then using `com.playtufl`), with signed APK and AAB generated through GitHub Actions. Debug builds then used `com.playtufl.test`. Production signing is required, and missing secrets fail the workflow. Keep the same signing key and increment versionCode for future updates.

## 0.9.3

Final domain-based application ID `com.taflclub` (debug: `com.taflclub.test`), matching taflclub.com. Same permanent owner-controlled signing key; game unchanged. Android treats this as a separate app from earlier IDs.

## 0.9.4

Local completed-game statistics, filters, separate AI/local results, idempotent undo/redo accounting, ordered settings, single Back button in guide, and conservative Copenhagen exit-fort detection (official rule: https://aagenielsen.dk/copenhagen_rules.php). Final package `com.taflclub`, existing permanent key.

## 0.9.5

Unified setup card, independently scrolling content and fixed bottom How to play/Start game controls. Local player names and complementary colors, saved per match with backward-compatible defaults; names in game and history. Same com.taflclub package and signing key.

## 0.9.6

Optional per-side chess clocks: off, 5, 10 or 20 minutes, no increment. Active-side thinking only; animations and app background are paused. Save/resume retains remaining time. Timeout is a normal loss recorded in statistics. Undo/redo unavailable in timed games; unchanged without clocks. Both AI and local modes, all four variants.

## 0.9.7

Android Back handled by Capacitor App plugin; in-game pause icon, shared pause state for timed/untimed and AI/local games. Both clocks freeze, pending AI work is cancelled and restarted on resume. History and rules preserve pause; timed positions blurred on pause. Back navigates overlays and setup without exiting the app. Production ID/signing unchanged.

## 0.9.8

One shared pause menu in AI and local matches, ordered Resume, Restart, Game log, Rules, Save and exit, Exit without saving. Restart confirmation preserves pause, and Back from the confirmation returns to the menu. Production ID/signing unchanged.

## 0.9.9

Custom theme and language pickers with equal-sized fields, hidden time control until opponent choice, compact setup header and top-right Rules, simplified pause menu, and removed redundant board-bottom Game log. Existing saves and release signing preserved.

## 0.9.10

Move undo/redo into a bottom toolbar. Game log appears there only when a game ends, alongside Undo (untimed games), New game and Main menu. Timed games still disallow undo/redo; all results expose the log. AI and local modes share controls, with responsive local board sizing.

## 0.9.11

Always-visible Undo and Redo (disabled when unavailable, including timed matches); left-aligned variant title without board dimensions, larger bottom turn/result status in AI matches, aligned player cards with active-side highlight. Local seat turn indicators retained. Production package and signing unchanged.

## 0.9.12

Stronger Medium/Hard and new Impossible level. Exact king-exit fork proof supplements minimax, deeper optional search with variant-scaled budgets, no deliberate errors outside Easy. Impossible is not a solved-game guarantee. Existing level IDs, saves, stats, package and signing preserved. Regression includes actual player-reported game.

## 0.10.0

Adds Historical Hnefatafl (11×11, throne), Ard Rí (7×7, throneless), Tawlbwrdd (11×11 Lewis Cross, throneless), Magpie (7×7 slow king), Berserk (11×11 commanders, knight, optional capture chains). Rules based on https://aagenielsen.dk/tafl_rules.php and https://abstractplay.com/wiki/doku.php?id=games:tafl. For historical and Berserk profiles third repetition is a white loss as digital approximation of perpetual repetition. Old variant IDs and signing unchanged. Berserk full turns are paths, stored as one history entry; draft sequences survive save/resume. Sea Battle deferred.

## 0.10.1

Royal visual system: monochrome pieces with custom SVG crown, sword and axe, double-diamond throne, rotated geometric corner ornaments, parallel perimeter markings, lighter graphite goal/restricted cells (#85867c). Shared symbols across previews, gameplay, animations and guides. No game rule or save schema changes.

## 0.10.2

Remove graphite backgrounds from all special squares. Preserve normal alternating wood colors and dark engraved double-diamond, corner and perimeter marks in gameplay, previews and rules. Temporary selection, last-move and capture highlights remain unchanged in purpose. No changes to rules, AI, storage or signing.

## 0.10.3

Board-first match layout: compact AI row above and human row below the board, independent of side; monochrome color indicator, name/difficulty, small count and optional inline clock. Local face-to-face retains orientation and turn feedback, with compact clocks beside names and piece counts. No changes to rules, AI, save schema or signing.

## 0.10.4

Center the board vertically in AI matches using equal flexible regions above and below it, with player rows adjacent to the board, a fixed compact header and grouped controls. Compact portrait and two-column landscape layouts, stable selection and inline Berserk end-turn action. Local face-to-face orientation preserved. No game engine or save changes.

### Android test releases

Successful Android builds from `main` automatically publish their signed APK and its SHA-256 checksum as a [GitHub pre-release](https://github.com/romadrugov/tafl/releases). Install the APK directly from Assets, without downloading an Actions ZIP. Each version's first release uses `v<version>`; subsequent successful builds of the same version receive a unique CI tag. Existing releases and tags are not overwritten. Unsigned/debug builds and AABs remain in Actions artifacts. Publishing requires all tests, signing and artifact uploads to succeed; the release job has scoped repository contents-write permission.

## 0.10.5

Improve dark-theme black player token contrast, show current turn with a subtle highlighted player row, accent line and dot, and place compact undo/redo buttons beside the human's information in AI matches. Keep the board centered, full result controls, Berserk continuation action, accessible turn announcements and local face-to-face toolbar. No changes to game rules, AI, clocks, save schema or release signing.

## 0.10.6

Padded active player highlight; result title and reason above the board in AI games. Timed games still disallow history navigation during an ordinary live match, but allow undo/redo after the result, restore per-position clocks and permit a new branch. Timeout is reversible; old saves lacking historical clock checkpoints use the saved remaining time as fallback. Result statistics follow undo/redo. No engine changes.

## 0.11.0

Unified interactive tutorial: first optional gallery card, 25 engine-validated exercises, three languages, saved progress and completion, replay, manual hide and settings restore. Training uses separate state and never touches match saves or statistics. Removed redundant gallery descriptions and setup/settings explanatory captions. Existing per-variant rules remain available.

## 0.11.1

Structured tutorial: game premise and annotated board first, then movement, captures, winning, variant differences and separate Magpie, Copenhagen and Berserk chapters. Three reading pages and 25 interactive exercises, with automatic transitions after real game movement/capture animations. Reading pages advance manually; completed courses retain their status and can be replayed. Existing tutorial visibility and progress IDs preserved. No engine-rule changes.

## 0.11.2

Refined tutorial typography and spacing, persistent previous/restart navigation, resume from the first page or any later step, and a completion screen with a direct first-match action (Brandubh, white, easy, untimed). Uses the existing save replacement confirmation. Completed status is preserved when replaying.

## 0.11.3

Top-aligned tutorial content, larger readable lesson titles and body text, aligned header/progress/footer gutters, compact navigation and an adaptive square board using the available content height. Preserves safe-area insets, landscape layout, course logic, progress and saves.

## 0.11.4

Rebuilt all nine per-variant rule references using engine-validated before/after illustrations with real square markings and piece symbols. Expanded Berserk into seven separate special-rule examples, corrected Copenhagen fort explanation, Magpie edge behavior, throneless variants and distinct king-capture situations. Reference documents the implemented game, including third-repetition outcomes. No game-engine changes. External published rules may differ (notably Copenhagen/Brandubh/Tablut repetition, Tawlbwrdd throne, and exhaustive draw/fort adjudication); these are follow-up ruleset decisions, not silently changed in a reference update. Sources: https://aagenielsen.dk/berserk_rules.php , https://aagenielsen.dk/copenhagen_rules.php , https://aagenielsen.dk/fetlar_rules_en.php , https://aagenielsen.dk/historical_hnefatafl_rules.php .

## 0.12.0

Gallery organization: original swipeable cards plus compact grid, favorites, sorting by default/name/size/recent play, reversible visibility settings, persisted preferences. Hidden variants retain all saves and statistics. Tutorial remains first in All games when enabled. Local two-player rows align with the board in each player's orientation. No rules or AI changes.

## 0.12.1

Remove sorting and restore canonical order. Compact gallery tiles open a game-action sheet rather than displaying match buttons. Clear selected filter, unified favorite/rules controls, localized human-readable descriptions. Existing favorites, view, hidden games and saves remain intact.

## 0.12.2

TAFL Club branding in the launcher and in-app header/About; unchanged application ID and save origin. Remove gallery descriptions. Grid tiles use independent utility, board and title rows to prevent overlap on narrow devices. Filter changes reuse the existing motion-aware entrance animation.

## 0.12.3

New TAFL Club mark based on the actual board, black round soldiers and white crowned king with an open escape direction. The same SVG is used in the web favicon, in-app header/About and converted into the Android launcher vector at build time. No chess glyphs, package ID or signing changes.

## 0.12.4

Simplified crown-only identity, based on the approved cream/gold/brown concept. Shared vector artwork in the app and native launcher resources: full-bleed background, separate adaptive foreground, round and legacy vector fallbacks, monochrome themed icon on Android 13+. No package ID or signing changes. Device-specific launcher rendering still requires on-device verification.

## 0.12.5

Match result modal after the final move animation, with victory/defeat/draw or local winner, reason, move/capture counts by side, and time used for timed matches. Undo in the upper right uses existing reversible history and clock checkpoints. Close to inspect the board; pause button reopens the result. New game, log and main menu actions. No archive or engine changes.

## 0.12.6

Equal full-width result buttons in portrait and equal columns in landscape. On the completed board, the pause icon becomes a labeled Result button for AI and local games; undo restores pause. No engine or save changes.

## 0.13.0

Daily streak replaces the planned archive milestone (archive deferred). One completed AI or local match per local calendar date; wins, losses and draws count. Zero-move and one-move timeout games are excluded. Uses existing result ledger with local day frozen at completion (legacy results inferred once from stored timestamps). Current/best streak, month calendar, toolbar flame, offline persistence and rollback-aware updates. No accounts, notifications or match archive.

## 0.13.1

Streak shortcut is the third header action, alongside statistics and settings. Compact seven-day rolling window including today, actual in-game king pieces for completed days, empty markers for missed days and a separate today outline. No change to the result ledger or streak qualification.

## 0.13.2

Move streak to the left of statistics and settings. Grid gallery scrolls independently while the header and filters remain in place, including under Android safe-area insets. Remove redundant completion footer from streak dialog. Streak calculations and stored results are unchanged.

## 0.14.0

Rules audit: revisioned repetition policy for Brandubh, Tablut and Copenhagen, matching AI and guide, backward-compatible saves and worker. Deterministic movement/capture/replay tests for all nine variants and rotated shieldwalls. See RULES-AUDIT.md for sources, results and limitations. No general AI strength changes.

## 0.14.1

AI: Magpie king path/mobility/capture-side evaluation, bounded exact lone-king capture proof, Medium safeguards against avoidable lone-king captures, root net capture and repetition bias with shifted alpha-beta windows. Preserve immediate wins and legal-move safety across all modes; no rule changes. Reported 71-ply Magpie replay and two tactical blunders added to AI regression tests. Optional `npm run benchmark:ai` runs paired self-play across all nine variants and reports wins, unfinished games, depth and latency. See AI-AUDIT.md.

## 0.14.2

Configuration-driven rules engine with explicit nine built-in presets, validated JSON schema and standalone AI worker transport. Existing saves and rules remain unchanged. Alternate board sizes (5–13), initial placement, first side, escape, king behavior, encirclement, special squares, shieldwall, forts, officers, chains and repetition supported subject to compatibility validation. See ENGINE-CONFIG.md. Constructor UI deferred to 0.15.

## 0.15.0

Custom game constructor: editable 5–13 boards, preset templates, pieces and eraser, configurable rule options, validation, persistent local gallery entries, edit/duplicate/delete, JSON import/export, custom rules reference, AI/local matches and immutable configuration snapshots in saved matches. Existing results survive deletion. Local only; no online sharing or cloud sync.

## UI conventions (mandatory for every new or modified screen)

- Never expose native HTML `<select>` controls or system WebView selection dialogs. Keep a select only as hidden state (`hidden aria-hidden="true" tabindex="-1"`) when needed. Use the existing `.settingsLine` + `.settingPicker` button with a selected-value span and standard chevron, and `openChoicePicker()` / `openSettingPicker()` for the shared themed modal. Do not implement another picker or use browser prompt/confirm for app UI. Every dropdown must share Settings sizing, alignment, colors, focus restoration and selected checkmark. Test in light/dark themes, at narrow phone widths, in EN/RU/ES, including Android Back.
- Rated AI matches use automatic difficulty matching and lock undo/redo, including the result dialog. Unrated AI and local matches retain existing controls. Existing rated saves keep their original opponent; new rated matches select the closest bot from the current calibrated rating table.

## AI calibration (0.16.4–0.16.5)

[216-game production tournament](https://github.com/romadrugov/tafl/actions/runs/46574618384): 197 completed, 19 reached the 120-ply cap. Higher-level results (wins/losses/draws/unfinished): Medium vs Easy 35/1/0/0; Hard vs Easy 36/0/0/0; Impossible vs Easy 36/0/0/0; Hard vs Medium 19/12/0/5; Impossible vs Medium 24/5/1/6; Impossible vs Hard 18/9/1/8. Provisional Elo anchors 600/1200/1300/1500 apply only to new games. Existing saved/finished games retain their recorded opponent Elo. These are relative internal anchors, not human-calibrated ratings. Search optimization uses bounded per-search caches for generated children and static evaluation; never cache repetition-dependent minimax values. All tactical safety and proof checks remain in place. A follow-up tournament is necessary to validate strength after optimization.

### 0.16.6 — containment and move ordering

Position evaluation measures the actual escape squares reachable through the king's region, not only reachable board edges; the new terms reward attacker coverage of king routes, multiple flanks and tighter enclosure when the rules permit encirclement. Magpie retains its separate short-step king evaluation. Medium uses conservative positional weights; Hard and Impossible use the full weights and prioritize quiet moves that caused prior alpha-beta cutoffs (history and killer ordering, scoped to one search). No legal move is eliminated by these ordering hints; existing immediate safety and exact tactical proof logic remain. Prior Elo anchors remain provisional. Fixed-budget opening checks establish legality and regressions, not increased match strength. Next: paired tournament against the previous engine and expanded cross-level tournament.

## 0.16.7–0.16.8 — tournament results and rating calibration

[Completed 648-game tournament](https://github.com/romadrugov/tafl/actions/runs/46642048818), all 82 jobs successful, 556 completed games, 92 unfinished at 120 plies. Full archived report: [AI-TOURNAMENT-0.16.7.md](AI-TOURNAMENT-0.16.7.md). The tested engine is 0.16.6; its code is unchanged in 0.16.8. Hard scored 70.9% against Medium (63.6% on complete color-swapped pairs); Impossible scored 80.4% against Medium and 67.2% against Hard (78.3% and 62.0% paired). The new engine scored 88.5/171 = 51.8% against 0.16.5 in completed games, essentially equal on complete pairs. No claim of a statistically established strength improvement.

Working Elo anchors for new rated matches: Easy 600, Medium 1200, Hard 1325, Impossible 1450. These are rounded internal design anchors, not an absolute human Elo fit. Medium remains the reference; the 600-point gap to Easy is deliberate pending intermediate profiles. Existing rating metadata and save format stay unchanged; historical opponents are never retroactively revalued. We do not yet introduce variant/side-specific opponent Elo: eight games per matchup and variant, unfinished games and side imbalance make those estimates too noisy. Player ratings by variant still work as before. Next: intermediate strengths (including below Easy), then beginner-friendly adaptive placement; no UI calibration labels required.

## 0.16.9–0.16.10 — adaptive rated AI and beginner placement

Rated-only strengths: 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1250, 1325, 1400, 1450. The four ordinary presets are unchanged. The 400/500 profiles reduce novice tactical awareness and widen stochastic choice. The 700–1100 profiles progressively blend novice and bounded Medium search with a fixed probability per move; 1250 and 1400 interpolate search budgets between adjacent anchors. The four named anchor policies remain identical. These are nominal design ratings: the new intermediate profiles still require empirical tournament/human calibration.

The initial rated opponent is 600; the player's existing 1000 starting Elo is unchanged. After the first ten completed rated games, wins/losses move the selected profile by one strength step instead of two; draws retain strength. Use the last rated game of the selected variant, otherwise transfer the last overall result. Legacy results seed selection from their original difficulty category and the player's weighted overall/variant Elo. No on-screen calibration label. Rated opponent strength is fixed at match start and persisted in optional rating metadata (strength), carried to both worker and synchronous fallback; old saves without strength retain their old policy and recorded Elo. Ratings replay actual historical bot numbers, never revalue results retroactively. New rated game history shows the exact bot Elo; statistics difficulty filters keep the four broad categories. No changes to online/offline behavior, casual levels or rules. Tests cover 234 profile/side/variant opening choices, deterministic placement, metadata validation, old-ledger replay, anchor equivalence and worker serialization. Full match calibration is still pending.

## 0.16.11 — beginner rating baseline

New local profiles start at 800 Elo, with the first rated opponent still at 600. K remains 64 for the first 20 rated games and 32 thereafter. Existing profiles migrate to an immutable 1000 ratingBase; new profiles persist 800. A missing profile with valid historical rated results also retains the legacy baseline. The overall rating, variant ratings, peak and rating history all replay from that profile's original base; no historical results or saved match opponent metadata are rewritten. Unit tests cover migration, reload, independent variant ratings, first win/loss/draw and recovered ledgers. Intermediate strength ratings remain provisional until further empirical calibration.

## 0.17.0 — offline puzzle collection

New Puzzles entry above the gallery filters, dedicated puzzle list with the shared variant picker and an isolated interactive board. Starter set: 39 reachable positions across all nine built-in variants (nine each of escape, capture the king, capture a piece, and capture at least two pieces; three exact forced wins in two player turns). Each position stores a legal opening replay and the complete set of accepted first moves. Puzzles use rules revision 2. Tests re-prove the complete solution sets (46 first moves), all 175 opponent replies in forced wins, and Berserk chains. The opponent automatically selects a legal reply leaving the fewest verified winning continuations. Invalid/incorrect moves do not advance the position. Hints mark a solution square; reveal plays the verified line. Practice progress distinguishes assisted from unassisted completions, persists independently in tafl.puzzles.v1, and can be improved by replay. Normal games, saved matches, game Elo, and streak are unchanged. All three languages and existing theme variables supported. No network dependency. Puzzle rating, calibrated difficulty, Daily Puzzle, streak integration, Puzzle Rush and Survival are not part of this foundation release.

## 0.17.1 — tactical journey and bottom tabs

Replace the flat puzzle list with a five-level campaign: First captures (9), Royal escape (9), Hunt the king (9), Double strike (9), Winning combinations (3). Each stage requires all its puzzles to be solved independently to unlock the next; assisted/revealed attempts remain replayable. Existing puzzle IDs and progress persist, including prior completion of future locked levels. Unlocks and medals derive from the ledger, not a mutable flag. Progress meters, completed stage reward and a resume button encourage sequential advancement. Two shared bottom tabs (Games, Puzzles) are available at root screens only; the navigation is hidden inside setup, game, level list and puzzle board. Android Back returns from puzzle to level to journey to games. Board input matches ordinary games: same-piece deselection, switch friendly piece, ignore illegal destinations, legal-target dots, Berserk continuation and finish, shared move/capture animation and sound. Incorrect legal moves retain the position. No game Elo, saves or streak changes. All existing 39 positions remain verified; levels are thematic progression, not empirically calibrated difficulty. Puzzle Elo is deferred until the next version. Browser tests cover tabs, locks, assistance, rewards, progress reload, chain and alternative forced solutions, locales and narrow/landscape layout.

## 0.17.2 — tactical challenges and offline generator

Puzzles now opens a hub with independent Tactical Challenges as the primary mode and the original 39-task Training Path as a secondary mode. The new collection has 172 additional reachable positions: 133 immediate wins, 30 forced wins in two player turns, two forced wins in three player turns, and seven unique defenses against immediate defeat. All nine built-in variants appear. The player sees only “Find the best move”, variant and side until completion; the motif is revealed afterwards. The queue mixes horizons and defenses without requiring training levels to be unlocked. All 172 positions have exactly one verified initial solution, with every winning continuation accepted. For defensive puzzles the only solution avoids immediate defeat against all replies; this is not a proof of eventual victory. For forced wins, the complete move search uses record() with repetition and all variant rules, and rejects shorter winning horizons. Multi-turn puzzles include precomputed reply trees so the phone need not search the entire tree. Search-budget exhaustion skips candidates, never proves them. Positions were generated by seeded, capture-biased legal play (not human games or measured AI strength); the collection is finite and difficulty is not yet empirically calibrated. Generator: npm run generate:puzzles, followed by npm test. The tactical proof suite verified 121481 move applications and 66 stored reply-tree nodes, plus the existing guided collection and level gates. Separate local progress key tafl.tactics.v1; assisted attempts remain repeatable. Game ratings, saves, guided progress and streak remain unchanged. Puzzle Elo, adaptive matching and daily modes are future work.

## 0.17.2.1 — puzzle UX polish

Games and Puzzles share matching bottom-nav dimensions, with an explicit high-contrast active style in light and dark themes. Puzzle header carries the progress count; variant and player side are larger. Removed redundant tactical-mode, turn and generic instruction copy. All tasks now display their exact goal and remaining player turns; all 32 multi-turn challenge goals were proved to end in king escape for every accepted winning line and legal opponent response. Defensive tasks explicitly require preventing immediate defeat. The 172 puzzle IDs and progress are unchanged. Queue uses a deterministic heuristic ordering (13 adjacent exits as introductory warm-ups, then mixed single-turn tactics by density/board size/move complexity, defensive positions, two-turn and three-turn combinations); this is not empirically calibrated difficulty. Guided Learn tactics remains a separate five-level course, independent Puzzle practice is the larger collection. Incorrect legal moves animate forward and back to the last valid position, then show a retry/hint/reveal/skip dialog (skip in independent practice only). Existing game rating, rules, saves and puzzle ledgers are unchanged. Exact proof suite passed again, including all concrete goal labels and monotone heuristic order. Browser regressions cover active tabs and equal bounds, uncluttered headings and error dialog rollback. Full browser and Android CI pending.

## 0.17.2.2 — curated practice sequence

Keep one adjacent-square king escape as the initial warm-up; exclude the other 12 from the active practice queue. The 160 active puzzles retain their original IDs. The archived 12 remain in the verified source collection and historical completion records are retained but excluded from the active progress counter. Introduce varied motifs in the first seven tasks (one adjacent escape, king capture, longer escape, terminal win, two-turn combination, king capture, defense), then interleave motif queues with gradually introduced complex tactics and board variation. All seven defenses and 32 multi-turn puzzles remain active. Difficulty is a provisional heuristic, not measured Elo. Added regression tests for the curated sequence, archived progress, and exact solution verification.

## 0.17.5 — procedural puzzle laboratory (combined 0.17.3–0.17.5 prototype)

New exact bounded AND/OR proof search, immediate-win ordering, repetition-aware memoization, shortest-horizon rejection, unique first move, minimum legal alternatives and defensive replies. Two-turn king setups must create a double exit threat. Whole-board symmetry keys and local king-pattern fingerprints filter repeated candidates. Generated positions replay legal prefixes and branches of prior tactical positions, and periodically sample fresh capture-biased legal games. This is a prototype, not a finished quality classifier or calibrated skill estimator. Precomputed response trees prefer longest remaining win horizon and fewest accepted continuations. No claim of true human difficulty.

Endless lab lets testers request 2–5 own turns. Default 3. Five independently re-proved new reserve positions (2 three-turn Brandubh; 3 two-turn Brandubh/Ard Ri/Tablut). A dedicated Web Worker attempts generation in 1.6s/120k-work slices, with up to four unsuccessful rounds per request; no unproved or easier fallback is substituted. Queue target 3, bounded storage 24, recent position memory 2000 and motif memory 500; persistent cache and separate completion records. Stops on exit, cancellation, depth change or document hidden. Existing games, guided course, 160-task practice and ratings untouched. Current lab does not yet resume an interrupted puzzle, award points or adapt depth to rating; these belong to 0.17.6–0.17.7.

Observed exploratory tool-runtime results (not phone timings): initial 24 requests across Brandubh/Magpie/Copenhagen, 2–5 turns, ~0.9s/request yielded 2 two-turn positions and no deeper positions. After ordering optimization, five small-board requests per depth (~1.2s/request) yielded 2 three-turn positions, no four/five-turn positions; strict setup filtering also rejected all two-turn candidates in that run. Further ten requests yielded three new two-turn positions. Targeted earlier prefixes of known three-turn puzzles yielded no four/five-turn tasks with 300k-work/3s per candidate. Deep generation yield, attacker-side coverage, variety beyond king tactics and actual Android battery/latency remain blockers for a reliable endless release. npm run benchmark:puzzles runs a repeatable depth/variant experiment. npm test independently verifies the five reserve puzzles and a fresh seeded generation, shortest horizons, all accepted stored continuations, and budget rejection. Browser regression checks actual Worker, cancellation, persistent progress and existing mode isolation; CI pending.

## 0.17.5.1 — play out multi-turn attempts

For all force-win puzzles with a horizon above one own turn, accept legal moves even outside the precomputed solution tree. Keep the verified response on known lines; after divergence, use a separate bounded Hard AI worker, checking immediate opponent wins first. If the worker fails or times out, use a legal fallback. Count only player's completed turns (including a full Berserk chain as one turn). Evaluate the actual advertised terminal objective after moves and replies, allowing earlier success and ending only on terminal defeat/draw or exhaustion of the move allowance. Failed attempts keep the final board and expose retry, next and solution from the start; hints outside the proof line explicitly restart as assisted. Single-turn tasks keep instant feedback. No rating changes. Tested a real divergent three-turn position with the engine, added browser regression for retained moves, reply, failed result, retry and no completion credit. Full CI pending.

## 0.17.6 — Endless as primary mode, no search dead ends

Endless puzzles is the first card in Puzzles. Play immediately opens a verified multi-turn puzzle: prefer an unseen exact-depth cached/generated position, then the closest unseen reserve position (37 unique positions: 33 two-turn, four three-turn, including the previous five generated reserve puzzles and 32 existing verified combinations). When all available positions have been seen, rotate least-recently played reviews, avoiding immediate repeats. Actual depth and review are explicitly labelled, not passed off as fresh exact-depth generation. The preference remains selected. Old practice and training are separate and existing progress is retained. The queue retains up to 24 generated positions; unique solved counter has no finite denominator. New search runs during play even while a reserve is available, varies target depth after misses, backs off after four unsuccessful rounds, and stops on exit/hidden state. Worker watchdog prevents indefinite blocked prefetch; no manual Search again or empty-result screen. This guarantees playable challenges, not infinite unique positions or generation of arbitrary depth. 4–5-turn generation remains unproven. Added always-visible Restart during a live puzzle; restores original position, turn allowance, proof tree and session flags, cancels pending opponent moves and animations. No scoring/rating yet. Procedural independent proof tests and 400 simulated consecutive requests across four depth preferences passed. Browser regression tests for restart, depth fallback, exhausted reserve and returning to hub added; full Android CI pending.


## 0.17.7 — Ranked endless puzzles (build 82)

Endless is the only accessible puzzle mode. The verified old positions remain as generation anchors/reserve; legacy saved progress is retained. The visible puzzle rating begins at zero and is separate from game Elo. A first independent solution earns 5/15/30/50 points for 2/3/4/5 actual moves. Failed, skipped, assisted, retried and review positions cannot farm points. The internal skill starts at 1000, adjusts using actual delivered depth, and automatically selects the preferred depth; reserve fallback remains available. The score ledger and skill persist locally. Previous progress is preserved without retroactive rating credit. Daily Puzzle, Puzzle Rush and Puzzle Survival are no longer planned. Unique deep generation remains limited; reviews remain playable without rating points.


## 0.18.0 — Full Puzzles tab (build 83)

The single ranked puzzle mode now has a dedicated dashboard rather than a mode-selection card. Games and Puzzles share the actual branded header, streak/profile/settings actions and bottom navigation. The hub has no duplicate Puzzles or Endless title. Cumulative rating, a recent-results chart, total solved, ranked success rate, adaptive target depth and the four latest ranked outcomes derive from saved data; old progress stays intact. The solve action stays above the navigation while dashboard content scrolls independently. The in-puzzle header uses the variant name, with turn budget segments and rating. The engine, scoring rules, reserve and persistence remain unchanged. Added UI regression coverage for toolbar actions, system Back, compact/landscape layouts and history.


## 0.18.1 — Puzzle Elo (build 84)

New local puzzle Elo starts at 1000 (K=40, floor 100), with positive and negative deltas against the frozen estimated difficulty of each position. Depth, legal move count, replies, board size, pieces, side, setup and solution scarcity inform the heuristic, not human calibration. Fresh verified positions are matched to a 25/55/15/5 target mix around the current rating, selecting the nearest available challenge. Repeated positions are unrated. A wrong first move is not automatic failure: the full move budget remains. Failure, hint, reveal, explicit skip, and restart after making a move settle once; retries are free practice. Leaving suspends rather than skips; checkpointing includes a pending submitted move, replayed on resume. Existing solved progress and old rated IDs remain, but cumulative XP is not converted into Elo; the new ledger starts at 1000. Dashboard shows peak, best streak, success rate, signed changes and a genuine up/down chart. No normal game rating changes. Verified reserve remains; deep unique puzzle generation is still limited and the difficulty model requires calibration with human results.


## 0.18.2 — Puzzle interface polish (build 85)

Remove the dashboard penalty footnote and in-puzzle difficulty rating text. Show a small board-colored side piece next to the objective, with an accessible side label. Retain an unrated notice only during an active unrated attempt. Use Next puzzle in all three languages. Successful independent solutions, including successful practice retries, now leave a single full-width next action. Retry remains available after failed or assisted attempts. Elo, puzzle selection, and saved data are unchanged. Browser regression tests cover these presentation changes.


## 0.18.3 — Active puzzle resistance (build 86)

The proof solver orders mathematically equivalent opponent replies by tactical resistance: immediate wins, escape denial, king mobility, proximity and capture pressure, or king safety and escape progress for defenders. Exact full-horizon resistance and continuation scarcity remain primary. Existing reserve and cached puzzles use a bounded live reply worker, which updates solutions for the actual reply. If proof exceeds its budget, the stored verified reply is retained when available; deviations use bounded normal AI or an active legal fallback. The Magpie edge approach and bundled two-turn defenses have dedicated regression coverage. Elo, saved puzzle IDs, and regular game AI are unchanged. Deep branches may still use their original verified response if time runs out.


## 0.18.4 — Interface, profile and progress (build 87)

Shared header without tagline. Animated sliding selection in root navigation, gallery, profile, chart range and side picker; respects reduced-motion and existing animation settings. Gallery gets saved-game markers, refreshed empty states and soft transitions. Native root Back exits rather than opening settings. Puzzle rating deltas are colored, recent history is expandable, chart uses a minimum vertical span, and ranked solved statistics are consistent with ranked accuracy. Profile shows both ratings side by side, with independent Games/Puzzles chart/history and statistics selectors. Game and puzzle ledgers remain separate. Daily streak now combines completed games and independently solved ranked puzzles using stored local calendar days; historical puzzles without dates are not retroactively counted. Puzzle engine and Elo formula unchanged. Generator calibration/prefetch remain a later stage.


## 0.18.5 — Puzzle result sheets and stable header (build 88)

Both home tabs share identical header geometry including safe areas. Terminal puzzle results open a game-style modal with rating transition, move count, budget, Next puzzle, Back to puzzles and Retry only on failure. Close to inspect the board and reopen without resettling Elo. Remove Review from start and hide solution when no verified continuation exists. Existing rating data and engine are unchanged. Browser checks cover header bounds, success/failure sheets, reopening, retry and unchanged rating.


## 0.18.6 — Profile and puzzle dashboard polish (build 89)

Fix light-theme global button backgrounds masking sliding indicators in profile tabs, mode selectors and chart ranges. Active selection remains visibly gold in both themes and retains motion settings. Remove dividers in statistics filters and use even row spacing. Remove duplicate Recent results from Puzzles home; full puzzle history remains in Profile Overview and Statistics. Ratings, saved games, and generation are unchanged. Browser checks validate rendered indicator visibility, filter borders and history relocation.


## 0.19.4 — Four rule families and scalable boards (build 90)

Core catalog: Brandubh, Tablut, Copenhagen, Berserk. Original preset IDs and rules are retained for editor templates, guide, historical results, old favorites, and archived saves accessible through Visible games. Choose 7/9/11/13 for the first three and 9/11/13 for Berserk. Native standard configurations are unchanged; experimental board sizes are casual only. 13×13 uses a symmetric experimental 32/16 opening. Alternate games preserve the exact configuration in existing per-family/per-opponent save slots; starting another game still requires the existing overwrite confirmation. Board size is recorded in results and available as a statistics filter; legacy result ratings are retained. New puzzles use only four standard configurations, with previous active tasks and records preserved. A 15-layout config audit and 30 seeded capped AI games screen legality and flag outcomes; this small test cannot establish balance. Full historical rule federation verification and substantive balance calibration remain required before ranked online release.


## 0.19.5 — Setup polish and rated board sizes (build 91)

Remove board dimensions from country subtitles and redundant setup notes. Standardize all setup choice controls, place Rated game after opponent and Board size before side/difficulty/time control. Continue is a single visible action per family; if both local and AI saves exist, a picker selects the match. Enable offline rated AI games for all 15 supported family/size combinations; persist board size in new rating metadata and preserve legacy Elo results. Adaptive opponent selection prefers same family and board size when prior rated results exist. Alternative layouts remain provisionally calibrated; this is not a guarantee of balance or readiness for ranked online play.


## 0.19.6 — Rated game switch (build 92)

Replace the setup checkbox appearance with an accessible animated on/off switch. Native input, label, keyboard interaction and existing rated/casual behavior remain intact. No changes to game rules, rating calculations or saves.


## 0.19.7 — Random, rematch, independent saves and haptics (build 93)

Random side resolves once at game start; saved and rematched games retain the actual side. Rematch uses exact previous rules and a small tie-breaking preference against the previous bot opening in the same position, without overriding forced wins or proven safety. Saves use unique game IDs, migrate old slots write-first, and can be individually resumed or deleted with confirmation. New games no longer overwrite previous saves. Haptics use Capacitor Haptics on native Android and a vibration fallback where available; preference is persisted. Completed game review and progress export/import (potential Google account synchronization) are deferred. Next milestone: AI strength, board balance and rules audit.


## 0.19.8 — Gallery and puzzle polish (build 94)

AI names display their fixed match Elo (casual levels use existing nominal strength anchors). Prevent root horizontal scrolling while keeping the gallery carousel scrollable. Continue opens saved games, including a single save, for selection and deletion; remove duplicate saved-game controls. Puzzle result sheets omit move counts, the response status reserves space, and practice labels and Hint controls are removed. Show solution remains a distinct assisted action. Rating settlement and previously saved data are unchanged. AI calibration remains the next milestone.


## 0.19.9 — Puzzle diversity (build 95)

Keep 2–5 own moves and existing Elo ledger. Expanded puzzles use legal game prefixes and exact adversarial search. Capture and defense (survive a specified number of turns including the final enemy reply) complement forced wins. Support fifteen family layouts. Selection considers recent black/king/guard mix. Hint highlights origin and destination(s), never plays moves or draws arrows; first use settles the existing assisted penalty. Offline builder targets 360 new verified tasks under a bounded time budget; actual count and coverage are printed, not guaranteed. Existing progress and canonical IDs remain unchanged.

The committed expanded reserve includes verified black defense and white non-king material tasks; the packaging worker adds additional verified positions and prints real coverage. The 360 target is a goal, not an asserted result.


## 0.19.10 — Shared design system (build 96)

Introduce a semantic token layer and documented UI primitives for setup, gallery navigation, profile/statistics, puzzle dashboard, settings, modal sheets, guide and editor. Game mode / vs AI replaces opponent wording in setup; actual AI match names retain their Elo. Rated is visually part of Game mode, section dividers are removed, Random has a shuffle icon, and boolean settings use the same switch. Metric cards share typography and spacing. Rules, rating, saves, puzzle proof and game-board geometry are unchanged. Added cross-screen computed-style checks and screenshots in both themes; native visual review remains necessary.

## 0.19.11 — Navigation, About and learning (build 97)
Shared pale segmented controls; live About with four families and fifteen layouts, no stale screenshots; retired visibility preference; conditional archived saves access; refreshed active tutorial with 27 pages while preserving legacy rule examples, progress and existing games.

## 0.19.12 — Final offline polish (build 98)
Default new games to AI. Rated AI results use Next game with fresh matchmaking; casual games retain Rematch. Hide puzzle generation status when a saved puzzle can be resumed, without interrupting the worker. Remove the historical reconstruction footer from About in every locale. No advertising SDK added.

## 0.19.13 — Unrated puzzle restarts (build 99)
Restarting a puzzle before or after a move resets the position and move budget without an Elo loss. All subsequent attempts at that position are unrated, including after reload. No retroactive changes to old rating entries. Fresh ranked failures, hints and skips retain their existing penalties. Added scoring and browser regression coverage.

## 0.20.0 — Online friend rooms (build 100)
Third Online tab, guest sign-in, create/join via six-character invitation code, preview, waiting room and persistent active room. Separate Supabase project, private room tables and authenticated RPC. Rooms refresh via polling; no online gameplay, clocks or rating yet. Waiting rooms expire in 30 minutes and paired rooms after 24 hours. Anonymous sign-ins must be enabled in Supabase. CI uses a mocked API; test two real devices before the next milestone.

## 0.20.1 — Online games (build 101)
Games and Online setup are separate. Private paired rooms enter a server-validated board; the Edge Function runs the same engine and commits each move with compare-and-swap. Polling, resignation, move log and resume supported. Online time control is disabled for this milestone (server clocks follow in 0.20.2); existing rooms with clock settings play untimed. Finished results remain available independently until dismissed. No online Elo or rematch yet.

## 0.20.1.1 — Online interaction polish (build 102)
Optimistic legal moves and shared move/capture animation, server reconciliation and rollback on refusal, silent background polling without board lock or unchanged-state rerenders, shared pause-style menu, shared board cell styling, opponent and side in the lobby title, actual turn status, no redundant room labels. Server clocks remain a separate milestone. Added browser regressions with delayed and refused moves.

## 0.20.1.2 — Online game log and result (build 103)
Shared offline history modal, paired move rows and captures, complete position and rules export for ChatGPT. Server-confirmed results use the existing result sheet, player names and statistics, with board inspection and Back to lobby. No online Elo or undo. Rematch, history archive and clocks remain separate milestones.

## 0.20.2 — Server clocks and reconnect (build 104)
Online games support no clock or 5/10/20 minutes per player. PostgreSQL starts the clock on pairing and deducts elapsed server time atomically on each legal move; timeout is materialized on the next read or move. Client displays synchronized countdowns and optimistic handoff, never decides the winner locally. Reconnect on resume, focus and restored connectivity. Existing rooms remain untimed. Results show time used and finished lobby cards use View result rather than Continue game. Rematch/history are next.

## 0.20.3 — Complete friend-online feature set (build 105)
Server-side archive of completed matches with participant-only access, paginated history, replay from initial position, existing game log/ChatGPT export, and repeat invitations. Finished games no longer block or occupy the active lobby slot. Explicit accept/decline/cancel; invitations expire after 24 hours; accept creates a new independent game with reversed sides and fresh clocks. SQL checks cover participant access, duplicate acceptance, active-game conflicts and immutable old results. Anonymous account identity is device/session-based; no account recovery or notifications outside the app yet. Physical-device QA remains required.

## 0.20.4 — Friends and unified invitations (build 106)
Private player IDs generated from anonymous accounts, profile ID copy, mutual friendship requests by ID or past opponent, friend list and removal, approximate online presence (90 seconds since online activity), direct games using existing setup, unified incoming/outgoing/recent game/rematch/friend invitations and pending badge. No external push or account recovery yet. Private tables deny direct client access; authenticated RPC checks membership. SQL regression tests are rollback-only. Existing friend-room codes remain available.

## 0.20.4.1 — Concurrent games and shared online design (build 107)
Multiple independent active rooms, specific room ID for reads, moves and closing, compact lobby cards with play actions, unified line icons, classic board frame and coordinate labels, shared player cards and centered match layout. Invitations no longer blocked by another active match. Existing one-room clients remain supported; physical device layout QA still required.

## 0.20.4.2 — Final online UI polish (build 108)
Separated turn indicator from piece count, titled scrollable active-games list and bottom-anchored lobby actions, responsive replay board with compact summary and controls, shared confirmation sheet for closing waiting rooms. No server changes. UI regression checks for the lobby, replay at 390×790 and 360×640, and cancellation/confirmation of room closure.

## 0.20.5 — Optional Google account linking (build 109)
Preserves existing anonymous user ID using OAuth identity linking with PKCE, separate explicit login and local sign-out, profile status and account conflict protection. Android opens the system browser and handles app callbacks. Requires Google web OAuth client, Supabase Google provider and manual linking enabled, exact redirect URLs com.taflclub://auth-callback and com.taflclub.test://auth-callback. Offline progress remains local. End-to-end Google authorization requires real provider configuration; CI uses simulated OAuth.

## 0.20.5.1 — Profile settings and Google avatar (build 110)
Dedicated Settings tab for name, player ID and account. Google name fills the default nickname without replacing a chosen nickname. Google avatar appears on the overview, with default icon fallback. No custom avatar upload or storage migration. Linking and signing in are separate operations; no automatic merger of separate accounts.

## 0.20.6 — Cloud profiles, avatar and linked friends (build 111)
Private versioned cloud records sync offline results, saves, custom games, puzzle ledgers/progress, nickname and avatar. Guest transfer requires a short-lived ticket from the authenticated guest, consumed in a transaction. New friendships require Google on both sides; search by nickname. Existing friendships retained. Custom avatar compressed locally. Conflicts retain a local recovery copy. No merge by matching nickname or email.

## 0.20.6.1 — Avatar menu and six-digit public IDs (build 112)
Avatar menu contains only Choose photo and Remove photo; removing displays the default icon. Friend search accepts names or exact six-digit public IDs, and linked profiles show their permanent randomly assigned ID below the name. IDs are unique aliases, not auth credentials; the previous internal code remains unchanged. Friend search focus outline stays inside the input.

## 0.20.7 — Firebase push transport (build 113)
Native Android FCM registration and notification channel, permission request, temporary test token copy in Settings. Firebase client config covers production and debug packages. Send a test message via Firebase Console while the app is in the background. Automatic game notifications, device registry, notification routing and scheduled reminders are not yet enabled; no service-account key is in the repository.

## 0.20.8 — Online notifications (build 114)
FCM device registration and per-device game/invitation/friend settings; server-side transaction outbox with leased delivery, deduplication, stale-event checks, retries and invalid-token pruning. A private scheduled worker obtains short-lived Google OAuth credentials from FIREBASE_SERVICE_ACCOUNT in Supabase Secrets. Tapping a notification opens the associated game/result or social section; active offline games are not discarded. Test-token copy only in debug builds. Local streak and offline reminders are planned separately. Android end-to-end delivery still requires a real two-device test.

## 0.20.8.1 — Full-screen settings and online streak (build 115)
Settings contain profile and notification subpages. Google sign-in uses the guest transfer flow. Online completed-game days derive from server history, separate from offline ratings. Empty lobby centers creation and join actions. Notification master preference and automatic first-launch permission request.

## 0.20.8.2 — Settings and profile polish (build 116)
Settings show the app version and localized privacy/terms pages instead of the old About introduction. The notification master switch sets all category preferences together. Profile identity remains above both tabs, public ID copies on tap, and the pencil opens profile settings. Completed streak days use the header flame icon. Legal text is an initial draft for maintainer review.

## 0.20.8.3 — Settings redesign and lobby polish (build 117)
Grouped settings with shared icons and theme-aware surfaces, branded About with localized version, legal links and email feedback via Android mail intent. Direct profile edit returns to the originating tab and scroll position. Empty online lobby uses a centered translucent board mark, with actions anchored at the bottom for both empty and populated states.

## 0.20.8.4 — Website and account request links (build 118)
About links to the official localized website, and profile settings provide a discoverable account-deletion request link to the localized public page. Android opens only the fixed allowed HTTPS destinations in the system browser. This is an email-based request pathway, not automatic account deletion; server-side deletion operations remain to be implemented and tested.

## 0.20.9 — Seven preview interface languages (build 119)
German, French, Swedish, Norwegian Bokmål, Danish, Polish and Ukrainian are opt-in beta languages. Shared core labels with English fallback. Detailed rules, tutorial prose, legal documents, server push messages, website and store localization are still pending. Existing EN/ES/RU are unchanged. Added UI language selection coverage.

## 0.20.9.1 — Locale startup fix (build 120)
Initialize preview locales with a complete base dictionary before legacy rule normalization, then rebuild translated copies after all extensions. Remove double translation and report page errors immediately in screenshot CI. Reproduced the original undefined shield error and verified all ten locale lookups in a JS harness with mocked DOM/data; full browser and Android CI still required.

## 0.20.9.2 — Website bridge test fix (build 121)
CI run 151 reached the OAuth/account test but attempted to access a nonexistent Capacitor global in the browser fixture. Use the same accountNative/accountExternal bridge for the website and OAuth; mock openWebsite in the existing external bridge fixture. Verify English link routing and English website fallback from German. No auth or database changes.

## 0.20.9.3 — Language selector and translation pass (build 122)
Remove beta markers at the owner's request. Extend shared translations and localize dynamic puzzle objective text, puzzle action labels and legal page titles; detailed tutorial/rule/legal content, push messages, website and Play listing translations still incomplete. Existing locale identifiers and saved preferences unchanged.

## 0.20.9.4 — Tutorial and online localization (build 123)
All 27 active tutorial lessons translated into seven additional languages via stable lesson IDs, preserving game fixtures. Online room, friends, invitation, editor and notification settings labels expanded. UI tests verify tutorial coverage across languages. Illustrated rule reference, constructor help diagrams and in-app legal notices are now translated. Expanded common gameplay, save, account, gallery, statistics and puzzle labels. Some legacy and dynamic UI strings and server-generated push content still require localization; no claim of 100% coverage. No production backend changes.

Localization audit: all nonempty static strings in the 31 shared dictionaries have explicit seven-language entries. Tutorial IDs, rule-reference source strings, constructor help and legal sections are covered. Additional plural formatting, puzzle goals and dates are localized. English fallback remains for uncatalogued literals and server notifications; real-device language QA and native Android strings still need separate verification.

## 0.20.9.5 — Tutorial test dependency fix (build 124)
Fix missing localization scripts in the isolated smoke-test context. Run the existing interactive tutorial fixtures for all ten locales (220 exercises and 50 reading screens), checking rendered localized copy. No gameplay or translation changes.

## 0.20.10 — Landscape tablet layouts (build 125)
Dedicated CSS for landscape viewports >=900px wide and >=560px high: gallery cards/grid, setup, solo/online matches, replay, puzzles, tutorial, constructor, profile, settings and rules. Preserve compact phone and existing local two-player layouts. Add browser regression screenshots and geometry checks for representative tablets, including rotation without restarting the game. No gameplay, save format, auth or backend changes.

## 0.20.10.1 — Tablet regression fixture fix (build 126)
The normal solo game intentionally hides gameActions except during a capture chain. Verify actual player panels and undo/redo controls instead, and wait for the AI to settle before asserting rotation preserves the position. Keep all viewport and overlap checks; no changes to tablet CSS or gameplay.

## 0.20.11 — Device language and localized notifications (build 127)
Use the device's primary language for new installations when supported, otherwise English. Preserve explicit language settings. All ten supported locales can register for push notifications; all seven push event types are translated. Localize navigation accessibility labels and Android notification channel description. Add locale resolution and browser startup regression checks.

## 0.20.11.1 — Locale regression fixture fix (build 128)
Define locale cases in the smoke test and pass them into its isolated VM context. Preserve all 0.20.11 behavior.

## 0.20.11.2 — UI version regression fix (build 129)
Read the expected version from package.json in both settings and About UI assertions instead of using a stale literal. Preserve all 0.20.11.1 changes.

## 0.20.12 — Profile, About, online and puzzle polish (build 130)
Remove rating header divider, fix About transitions and website icon, fill streak flames, add native room-code paste and larger family cards. Friends have private synchronized aliases, avatars and a fixed bottom add action. Replay begins at the initial board, requests rematches explicitly, and uses a full-width game log. Puzzle entry says Start puzzle. Update UI regression assertions and translations.

## 0.20.12.1 — Friend rename action label (build 131)
Use the shared localized Save label instead of a missing general dictionary key.

## 0.20.13 — Self-service account deletion (build 132)
Delete an account from Profile settings. Linked accounts require recent Google sign-in and explicit destructive confirmation. The server verifies the session and hard-deletes the Auth user; the cleanup trigger removes private data, anonymizes retained opponent history and blocks stale tokens. Clear account data locally after success, retaining non-personal appearance/language preferences. Website deletion is implemented separately in tafl-website. Operational logs/backups and offline devices have separate retention/cleanup limitations.

## 0.21.0 — AdMob test banner (build 133)
All five production ad unit IDs and the actual app ID are recorded in config/admob.json. Android uses exclusively Google's demo app and adaptive banner ID, with no live request path. The shared home slot moves with the bottom navigation; banners hide on gameplay and modal screens, and unavailable ads collapse their slot. Rewarded and interstitial implementations, UMP and Remove ads follow in separate releases. Real ads stay disabled until consent, store linkage and QA are complete.

## 0.21.0.1 — Ad module startup (build 134)
Load ads.js before inline initialization; add smoke-test checks for script order, syntax and ordinary browser startup without Capacitor. No change to test-only ad IDs or placements.

## 0.21.1 — Rewarded undo (build 135)
One free undo per nonrated AI game, saved with the game. Further undo requests offer an optional test rewarded ad, including the result sheet. Grant after SDK reward and dismissal; cancelling does not change the board. Offline/unavailable ads fall back to normal undo. Local multiplayer, rated and existing timed-game rules stay unchanged. Test IDs only.

## 0.21.1.1 — Rewarded undo polish (build 136)
Close the result sheet before the undo prompt and restore it if cancelled. Remove the redundant close icon; localize Watch ad to undo. Wait until ad dismissal and game repaint, then visibly animate reversed moves and restored captures. Keep native ad dismissal under SDK control and explicitly disable immersive mode.

## 0.21.2 — Rewarded puzzle hint (build 137)
One opt-in rewarded hint per ranked puzzle preserves normal Elo; a free hint makes the result zero points, including failure or skip. Historical assisted losses are unchanged. Reward consumption is checkpointed, restarts remain unrated, and a cancelled or unavailable ad never grants a rated hint. Independent native rewarded caches use official test IDs. No live ads.

## 0.21.2.1 — Neutral free hints (build 138)
Exclude zero-point free-hint attempts from ranked success and ranked streak statistics. Add mocked reward/cancel/unavailable/second-hint regression tests.

## 0.21.3 — Interstitial transitions and hint polish (build 139)
Free hint is a bordered secondary action; hints highlight origin and destination without auto-selecting a piece (a mandatory ongoing capture chain remains selected). Test interstitials preload separately for games and puzzles. Show on the explicit next AI game transition and after five distinct completed endless puzzles, shared 180s cooldown, persistent local pacing; no ads on skips, retries, active play, online/local multiplayer, or unavailable inventory. Continue only after dismissal, or immediately if unavailable. No live ads.

## 0.21.4 — UMP and ad pacing (build 140)
Remove the three-minute interstitial cooldown; every completed AI rematch and five distinct puzzles remain the placement triggers. Rename casual Rematch to Play again (rated Next game unchanged). Add Google UMP 4.0.0, real AdMob application ID for configured consent messages, and a conditional privacy options entry point. All ad units remain Google demo IDs. No ad SDK initialization/load/show before UMP allows requests; invalidate cached ads when reopening privacy choices. Publish European regulations and applicable US state messages in AdMob before end-to-end testing. Privacy disclosures updated.

## 0.21.4.1 — UMP geography QA (build 141)
Release APK still uses real geography and test ad unit IDs. Only the debuggable com.taflclub.test package accepts ADB launch extras tafl_ump_test_region (eea/us/other), tafl_ump_test_device (UMP logcat hashed ID; omit on emulator), and tafl_ump_reset (explicit consent reset). No production data, no account reset. Example: adb shell am force-stop com.taflclub.test; adb shell am start -n com.taflclub.test/com.taflclub.MainActivity --es tafl_ump_test_region eea --es tafl_ump_test_device HASH --ez tafl_ump_reset true. The reset is test-only, not part of regular startup. Validate both published messages and reopening the privacy options before live ads.

## 0.21.5 — Remove ads foundation (build 142)
Hide puzzle background preparation text. Add native Google Play Billing 8.3.0 non-consumable remove_ads product with store-localized price, purchase/restore, pending state and client-side signed receipt verification, offline cache and recheck on launch/resume. Disable all ad placements for owners, including native request gate; one rating-preserving hint and free nonrated AI undo remain available. Public key deliberately unset in config/billing.json until supplied from Play Console; no purchase can be initiated until configured. Before live release verify using license testers and preferably secure server-side purchase verification and acknowledgement. Test ads remain active for nonowners.

## Google Play publishing infrastructure
Manual **Google Play Publishing** operation `check` uses GitHub OIDC, the tafl-publishing WIF provider and scoped TAFL publisher service account. Only main/workflow_dispatch; no JSON service account keys. The check issues a short-lived Android Publisher OAuth token and makes a GET request to the com.taflclub reviews endpoint. It never prints tokens or reviews, uploads bundles, edits store data or accesses Povee. Before first AAB upload, package registration may be absent; an HTTP error after successful authentication is distinct from WIF failure. First upload and Play App Signing must be configured manually; retain the existing signing identity if seamless updates from existing APKs are required. No automatic Play release workflow enabled yet.

### Play App Signing — 2026-12-11
The Play Console Digital Asset Links panel now shows com.taflclub with the same SHA-256 as the existing signed APK: 29:64:BC:41:B5:FE:E2:BB:13:84:0C:49:37:1F:83:33:7F:F5:78:F7:93:34:65:5F:71:65:0A:2B:CF:4F:CE:04. Remove the one-time PEPK export workflow after import; delete the temporary transport-password secret and encrypted artifact via GitHub UI. Preserve normal signing secrets. Upload key certificate and actual Play-installed update still require verification. First internal release is owner-controlled; no production release initiated.

## 0.21.5.1 — First Play internal bundle (build 143)
Version-only rebuild for the first Google Play internal release after importing the existing app signing key. Version code 142 was already used in Play Console. No gameplay, billing, ads or privacy changes; existing signing identity and test ad configuration retained.


## 0.21.6 — Automated internal Google Play releases (build 144)
After successful main-branch tests, signing and GitHub prerelease, a separate serialized job downloads the same signed AAB, verifies checksums, and uses short-lived WIF authentication to upload and commit only the internal track for com.taflclub. No production, open or closed track writes; no live ads. Already served builds are skipped, unfinished releases and conflicting codes fail closed. Includes mocked publisher regression tests. The Billing public key supplied by the owner is included; remove_ads product and purchase QA remain pending. First actual API write and Play availability require verification. Do not edit Play Console concurrently with a publishing run.

## 0.21.7 — Remove ads catalog (build 145)
One-time Google Play catalog setup after internal publishing, using official regional price conversion and modern one-time product endpoints. Base USD 4.99, selected eastern European markets 3.99, AR/BR/MX/UA/TR/IN 2.99; no lower base tier. Ten translated listings describe only removal of ads, not future premium features or subscriptions. One non-multi-quantity buy option. Existing active products are never repriced automatically. Mismatching drafts fail closed before activation; mock tests cover conversion tiers, permissions and retry. Live ads remain disabled; purchase and restore must be tested on a license tester device. Actual catalog write permission and activation await CI.

## 0.21.8 — staged server Billing (build 146)
Server verification, encrypted purchase ledger, leased reconciliation draft, native account-bound client, reconnect and signed offline assertion support. This release deliberately retains the existing Google Play local receipt path: config/billing.json serverEnabled=false, no offline signing public key, test ads only. Hosted billing flag remains false. No automatic refund worker or product setup is enabled in this release; the existing 0.21.7 catalog setup remains gated to that version. Production release is not authorized by this change. Full unsigned preflight in billing-server-0.21.8 precedes integration into main and automatic internal-track publication. Real purchases, refund, account switch, reinstall, offline and permission checks are required before enabling server Billing.

## 0.21.9 development — staged telemetry
Firebase Android BoM 35.3.0 and Crashlytics Gradle plugin 3.0.8, using the existing Firebase configuration. Native Analytics/Crashlytics bridge with an allowlist of low-cardinality game, puzzle and tutorial events. No names, user IDs, board positions, room IDs, access tokens, arbitrary exception text or purchase information passed to Analytics. Online end dedupe is session-local; offline game result corrections and puzzle retries may count as new attempts. Debug package and production build both have collection disabled in this draft, advertising ID and personalization disabled. No remote Firebase settings changed. Native crash capture and a coarse rate-limited WebView error signal are prepared; no JS stack traces collected. Before enabling: link/verify Analytics in Firebase console, review privacy notice/consent and Play Data Safety, run test event and crash QA, decide collection preferences. Streak reminders and in-app review remain next steps. No publication from telemetry branch.

### 0.21.9 development — local streak reminder
One native inexact alarm around 20:00 device local time, no exact-alarm permission and no remote scheduling. Only when current streak is nonzero; today if not completed, tomorrow if completed. Never show after 22:00 or send a second reminder for the same local date. Recalculate from existing local/online-cache streak on activity, locale, preferences and app focus. One-shot notification opens app normally. Master/category switches and OS permission cancel reminders. Boot/time change revalidate persisted alarm, timezone change cancels until next app launch. Ten localized strings. Default on with enabled notifications, independent from FCM token. No background network or cloud coordination: a game on another device while this device is offline/closed may still cause one reminder. Android battery policy may delay delivery or prevent it after force-stop. Device delivery and permission QA remain required.

### 0.21.9 development — Google Play In-App Review
Native Play Review 2.0.2, only the real package installed by Google Play. Eligible after at least five qualifying completed activities across three local dates, regardless of wins/losses. Request only on returning to the gallery (or later launch), no active game/dialog, no pre-question, reward or review filtering. One attempt per 90 days per installation, stored natively before calling Play; errors silent, no review outcome inferred. Play can suppress the dialog. Online cache contributes at most one activity per date. Internal-testing device QA remains required. Updated notification regression tests for the new fourth switch.

### Telemetry activation QA
Production still hard-disabled. Only the separate com.taflclub.test APK can explicitly opt into usage analytics and/or crash reports through independent switches in Settings. Both default false; advertising consent remains denied, ad ID disabled. A QA-only button emits qa_check and a fixed nonfatal signal only for opted-in categories. Crashlytics auto-upload stays disabled and opted-in cached reports are submitted at plugin initialization or preference application; disable deletes unsent reports. Native crash data may be cached locally by SDK. The test signal is not a fatal crash. Debug APK artifact for manual QA; no signing/upload to Play. Existing project tafl-club-2e9fb needs console verification of Analytics link, debug stream and Crashlytics. Production privacy notice and Data Safety updates still required. No console state changed.

## 0.21.9 — telemetry, reminders and review (build 147)
Device QA on December 12 confirmed qa_check, game_start, game_end, tutorial_start and the synthetic nonfatal Crashlytics report. No fatal crash or ANR delivery test yet. Production permits independent opt-in analytics and crash reports; both default off. Settings describe the recipient and purpose; in-app privacy notice updated in ten locales. Advertising storage and personalization denied for analytics. No account identifiers or free-form game data attached. QA button is only visible and actionable in com.taflclub.test. Server Billing disabled and AdMob demo IDs unchanged. Internal testing only after full preflight. Play Data Safety must reflect SDK collection even if optional; website policy synchronized separately. Review reminders, native crashes, opt-in/opt-out and production data stream on real device. Firebase documentation: https://firebase.google.com/docs/android/play-data-disclosure ; https://firebase.google.com/support/privacy/ .

## 0.21.10 draft — release preparation (build 148)
Move existing optional telemetry switches into Settings > Privacy, without startup prompts. Preserve explicit user choices and existing default-off collection until a documented lawful default collection strategy is approved; no ad personalization. Newly granted crash consent discards the pre-consent crash queue. Review requests no longer run behind Settings or guide pages or during push registration. No billing/ad activation. See RELEASE-CHECKLIST.md for remaining checks.

0.21.10 follow-up: fixed online analytics family attribution (backend sends family, not variant), added bounded session-local observed online start events and regression checks for both event types. Privacy navigation tested across all ten locales; no introductory telemetry prompt. Draft Play descriptions in store/listings.json for ten locales; review translations and actual device/store assets before upload. No store metadata write performed.

Store preview preparation: owner confirmed cross-country two-device gameplay and post-November-2023 personal developer account. Start real closed testing before monetization is ready. Separate store preview workflow renders the current frontend in ten locales with no network writes, six phone and two tablet assets each plus feature graphic and app icon. No store listing upload or production promotion. Review generated files and device parity first.

## 0.22.0 — Profile redesign (build 154)
Overview has identity, a compact game/AI/solved summary, 52-week calendar from actual recorded completions and three explicitly locked achievement previews. Games holds rating graph, variant ratings, filtered offline results and entry to existing online history. Puzzle rating, ledger and adaptive selection remain unchanged but are no longer shown. Guest display name uses assigned public ID when known and a stable local fallback before server identity exists; guest editing is disabled, with Google login promoted in Settings and privacy/data retained. Mobile Settings opens from Profile. Public profiles and achievement unlocking are deferred. No Google Play upload.

## 0.22.1 — Profile polish (build 155)
Avatar in navigation, compact profile hero, unified vertical scrolling with sticky tabs, interactive rating chart, activity contrast and refreshed online activity, single filter sheet. Public profiles remain deferred.

## 0.22.2 — Profile history (build 156)
Restored outlined controls and summary cards, removed member-since, moved current streak to Activity, pointer-only chart focus polish, supported board-size filters, five recent offline/online games, dedicated paginated offline history and existing online archive/replay with return navigation.
