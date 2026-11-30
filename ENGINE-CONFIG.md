# Engine configuration (0.14.2)

Engine accepts a built-in variant ID and legacy rule revision, or a schemaVersion 1 JSON object. Built-ins are nine explicit preset objects. No rule changes for any existing variant. The legacy rule revision still controls the three repetition exceptions; saved built-in games keep their existing format and rule version. Workers receive an immutable serialized rules configuration instead of reconstructing rules only from the mode name.

## Schema
Required: schemaVersion=1, boardSize (odd 5–13), initialBoard (row-major string of 0–5 or numeric array). Optional settings and defaults: firstTurn=1, escape=corners, throne=true, restrictedCorners=true, kingMovement=rook, kingCapture=weak, encirclement=true, blockedKing=false, shieldwall=false, exitFort=false, officers=false, captureChains=false, repetition=draw, repetitionCount=3. King capture types: weak (two sides away from throne), strong (four sides away from throne, not at edge), edge (strong, off-board sides count at edge). Throne protection preserved when enabled. Ordinary capture and hostile empty special squares remain as in 0.14.1. Officers are the existing Berserk jump and commander rules; capture chains are independently selectable. No-move loss fixed for now. Exit fort requires shieldwall, corner escape, strong king, and no officers; shieldwall requires restricted corners; officers require rook-moving strong king and restricted corner escape. Invalid configs are rejected, no silent coercion.

## Example
```js
const e = Engine({schemaVersion:1,boardSize:5,initialBoard:['00000','02110','00300','00001','00000'].join(''),escape:'edge',throne:false,restrictedCorners:false,firstTurn:2});
const g=e.start();
const moves=e.moves(g.b,g.turn);
```

## Verification
Compared 0.14.1 directly against 0.14.2 in all 18 preset/revision combinations: 3441 plies, 3441 positions and 288250 generated legal candidate paths, exact fingerprints of legal move lists, sampled apply results, recorded boards, captures and terminal outcomes. Roundtripped each preset through JSON and replayed in lockstep. Existing rules audit: 652266 checks across 144 games and 18266 plies. 130 guide cards generated. Config tests cover alternate board sizes, first side, king range and strength, independent ordinary chains, repetition threshold, invalid input and standalone worker serialization. Golden fingerprints run in CI.

## Boundaries
Custom engine API only; no constructor screen, custom-game save/gallery entries, custom tutorials or custom board rendering yet. Those belong to 0.15. Performance on arbitrary dense 13x13 boards not established. Supported choices deliberately limited to implemented mechanics; no arbitrary scripts or untested special-square geometries. Existing built-in UI is unchanged.
