# AI audit — 0.14.1

## Verified original failure
Production Medium reproduced the player's 23rd and 31st plies (B4–B6 and A4–A6). Each allowed a free capture by the lone king at G5. Both now avoid the loss in the actual recorded position. Full 71-ply original game replays to the expected board.

```json
[
  {
    "ply": 23,
    "old": "B4-B6",
    "now": "G6-F6",
    "replyCapture": 0,
    "depth": 4,
    "ms": 1332
  },
  {
    "ply": 31,
    "old": "A4-A6",
    "now": "G6-F6",
    "replyCapture": 0,
    "depth": 4,
    "ms": 1150
  }
]
```

## Changes
- Magpie: shortest empty-square path to corners, reachable space within three steps, total mobility and coverage of capture sides.
- Bounded exact AND/OR proof of forced black wins in two or three black moves, with repetition and no-move outcomes. Unknown is not considered proof. Existing immediate tactical defense retained.
- Medium avoids giving the lone king a free capture if safe alternatives exist; Hard/Impossible retain sacrificial candidates. Root bias for net immediate loss and repeated positions. Alpha-beta windows shifted with the candidate-specific bias.
- Original Easy stochastic policy and depth/time/work profiles retained. No changes to game rules or save format.

## Benchmark
Run `npm run benchmark:ai` (long), or `TAFL_MODES=magpie TAFL_PAIRS=0:1 TAFL_PLIES=40 TAFL_WORK=6000 npm run benchmark:ai` for a short constrained run. Paired colors, seeded Easy choices. Work limit only reduces optional minimax; mandatory safety and bounded proofs still run. Wall-clock budgets make exact results machine-dependent. No claim of solved play or statistically established win rates. Full strength/performance validation on Android remains necessary.

## Additional executed checks
- Independent exhaustive two-black-move fixture: king C1, attackers B1/E1/D2/C3. No immediate victory. Exactly two winning first moves (C3–C2 and B1–B2); production Medium chose C3–C2 with the proof flag, independently confirmed against every legal reply. Fixture now runs at Medium, Hard and Impossible in CI.
- From the reported final board, with fresh repetition history, a 12-ply production Medium-vs-Medium continuation remained unfinished, with no captures. Thus the original endgame is not proven solved, and the AI may still shuffle. This is not a claim of a guaranteed win or a complete strength benchmark.
