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

`www/calm.css` follows the feature styles on Android and web, only `home.css` comes after it (the web build puts `web.css` before it). It holds paint and shape only: palette, bundled Commissioner font, corner radii, board and stones. Layout stays in the feature styles. It supersedes the radius, selection and outline values above.

- Wood appears on the board only. Panels are separated by tone, not by outlines or shadows.
- No sharp corners: cards 22 px (18 on desktop), controls 15 px (12 on desktop), rounded cells and special-square marks.
- One green accent for the main action and switches. Both themes define the same tokens.

## Screens and the player's path (December 2026)

`www/home.js` and `www/home.css` hold the shell; the shared engine, saves and rating are untouched.

- **Home** (`#homeStage`): one board, three remembered options (opponent, side, clock), Play. Swipe or the arrows change the game. Above the board there is at most one suggestion: an unfinished match, then the course for newcomers, then the daily puzzle.
- **Options** open as a sheet over home on phones and tablets (`main.setupSheet`) and stand beside the board on wide desktop pages (`main.setupInline`). The last choice is stored in `tafl.play.v1`. Until the first finished AI match the default is a casual, easy game with undo; the player's own choice always wins.
- **All games** (`#galleryStage`) is a catalogue only: a tile puts its game on the home board.
- **Learn** (`#learnStage`) is a tab: the course and the rules of every game.
- **Match**: the arrow saves and leaves without a question; pause keeps restart and leaving without saving. Labelled tools under the board: undo, redo, moves, rules. Moves and rules pause the clock and return straight to the match. Captured stones lie next to the player's name.
- **Result** docks under the board (`.resultDock`) instead of covering it. The slider replays the match on the board and never changes it.
- **Online** starts with "Create game" and a code field; the field takes a whole pasted invitation.
- Dialogs sit above the options sheet (sheet `z-index` 15, dialogs 20 and up).
