# TAFL Club — UI system v1

The visual layer lives in `www/design-system.css`, loaded after the existing feature styles. Extend the shared primitives instead of introducing another per-screen set of values.

| Token | Value / role |
| --- | --- |
| Spacing | 4, 8, 12, 16, 20, 24 CSS px |
| Screen gutter | 16 px; 12 px on narrow phones |
| Control height | 44 px (compact navigation 38 px) |
| Main action | 49 px |
| Radius | 12 control / 16 card / 20 sheet |
| Type | 13 label / 14 body / 18 section heading / 20 screen title |
| Surface | existing panel and panel2 theme colors |
| Selection | gold with dark ink; animated sliding indicator |
| Outcomes | existing win, lose and draw semantic colors |
| Motion | 200 ms shared easing; obey app and OS reduced motion |

## Patterns

- Setup: opponent mode, rated switch within the mode group, board size, side, optional difficulty or local players, time control. Use whitespace, no decorative rules. The AI rating is a match identity, not a mode label.
- Forms: label + control, identical dropdowns and boolean switches, no separators between settings. A checkbox is still appropriate for list membership.
- Navigation: shared selected state for gallery and profile tabs; bottom navigation retains its existing pinned geometry.
- Metrics: consistent bordered cards across profile and puzzle hub. Keep positive/negative deltas semantic.
- Sheets: consistent header, close control, surface, padding and action hierarchy. Destructive actions retain danger styling.
- Guide and editor: use shared cards and controls; board tools and illustrations remain feature-specific.
- In-game boards, timer positions, local rotated seats, move highlights and tutorial exercise layout are specialized and intentionally not globally restyled.

## Verification

Browser tests cover actual rendered selection, switch geometry, form borders, metric cards, both themes, and existing layout/engine regressions. Native device and visual review remain required before claiming full design parity.

## v2 segmented controls
A single track with transparent segments and a moving pale gold selection (#ead4a5 light, #e3c68f dark). Selected ink #382c20. No individual segment borders. Boolean switches use a lighter gold fill. Legacy saved games are exposed only when present.

## Calm look (December 2026)

`www/calm.css` is the last stylesheet on Android and web (the web build puts `web.css` before it). It holds paint and shape only: palette, bundled Commissioner font, corner radii, board and stones. Layout stays in the feature styles. It supersedes the radius, selection and outline values above.

- Wood appears on the board only. Panels are separated by tone, not by outlines or shadows.
- No sharp corners: cards 22 px (18 on desktop), controls 15 px (12 on desktop), rounded cells and special-square marks.
- Ink for the main action, cinnabar for switches, marks and focus. Both themes define the same tokens.

## Motion and helpers

`www/motion.js` and `www/motion.css` load after `calm.css`. The screens keep their places; motion only connects them.

- **Board flights:** a real click records the visible board. If another board is visible afterwards, a copy flies to it and stones take the shortest way to their new squares. The finished screen is already underneath and stays usable, and the computer answers after the landing. New screens need no code for this, only a `.board` or `.preview`. Boards that show a session (match, puzzle, lesson) have a key in `motionKey`, so moves inside it are not flights.
- **Moves:** `animateBoardMove` lifts, carries and sets down a stone. The review window uses it in both directions.
- **Waves and sound:** `www/waves.js` presses a landed stone into its cell with one soft breath around it, does the same where a stone was taken, and nudges the nearest stones a little. A move draws no rings; one wide ring runs only at the end of a game. The board itself never moves or changes colour, and a turn never changes the size of a player's seat. The drawing is a canvas inside the first square, so the board keeps exactly its own children. Sounds are wooden knocks made in Web Audio, and `toneLanding` times them to the landing.
- **Dragging:** drives the ordinary taps on `button.sq`, so rules stay in the tap handlers.
- **Motion off:** the app setting and the system preference switch all of this off.

- **Landscape:** `www/scene.js` keeps one `#scene` behind every section: a northern fjord with snowy mountains, a longship and a spruce shore, and northern lights in the dark theme. Tafl comes from the North, so nothing in it may look East Asian (no red disc, no ink-wash hills). `SCENE_PLACES` sets where the view and the sun stand for a section, and a change of section glides between two places. The sun goes down when a game begins.
- **Boards face the player.** No tilt or perspective anywhere, the lobby included.
- **Lobby board:** it shows the saved game, or quietly plays the weakest computer against itself in a worker. It makes no waves. It rests when the page is hidden, a window is open or motion is off.

Colours are linen, honey wood, dark buttons and a barn-red accent, set in `calm.css`; every stone stands inside its own rounded cell (`--cell`), and goals and the throne are darker cells (`--cell-goal`) with a mark.

`www/assist.js` holds help for casual games against the computer: a hint, threatened stones, the balance curve with turning points in the review, and playing on from a reviewed position. Rated games never show it. Continuing from a position is always a new unrated game.

## Lobby, result and mark (0.24.1)

- Phone lobby: only the board is swiped. The dots, name, tools and buttons stand still in `#lobbyPanel` (`www/gallery.js`) and speak for the open card; the name turns into the next one letter by letter, and the main button keeps its place and look. The board takes the room that is left (`100cqh`). The grid view, the computer and a landscape tablet keep cards with their own buttons.
- End of a game or puzzle: no popup. `dockSync` in `www/result.js` moves the finished board up and makes it smaller; the result sheet stands below it (beside it on a phone held sideways, in the column of the board on a computer). The board only gets a transform. Closing the result lets it grow back.
- Mark: `www/icon.svg` is a light crown over a longship hull on barn red. The Android launcher, splash and monochrome icons are generated from it, so it keeps exactly one background path and two mark paths.
