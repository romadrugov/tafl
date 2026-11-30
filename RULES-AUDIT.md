# Rules audit — 0.14.0

## Reference editions
- Historical rules: https://aagenielsen.dk/historical_hnefatafl_rules.php (Brandubh corner, Tablut and historical edge, Ard Rí without throne).
- Tawlbwrdd: retain our explicitly simplified no-throne reconstruction; historical Welsh reconstruction differs. https://aagenielsen.dk/simple_hnefatafl_rules.php
- Fetlar: https://aagenielsen.dk/fetlar_rules_en.php
- Copenhagen: https://aagenielsen.dk/copenhagen_rules.php
- Berserk: https://aagenielsen.dk/berserk_rules.php
- Magpie Cross: https://aagenielsen.dk/hnefataflforum/phpBB3/viewtopic.php?t=36 (published overview supports cross layout, one-step king, corner exit and capture at edge; full original book not inspected).

## Findings and decisions
- Revision 2: third identical board with same side to move is a black win in Brandubh, Tablut and Copenhagen, as an operational approximation of the published perpetual-repetition rule. Fetlar and Magpie retain draw policy. Historical, Ard Rí, Tawlbwrdd and Berserk already use black win.
- Use one repetition policy for record and AI terminal search, including worker. Saved games without a rule version continue with revision 1; revision persisted, in-game reference follows active edition.
- Ordinary capture, king capture, escape, special squares, movement, encirclement, no-move end, shieldwall, knight/commander jumps and chains audited. Existing specific tutorial and guide examples remain valid.
- No exhaustive proof of draw forts or impossibility of eventual victory. Copenhagen exit-fort detector remains sufficient-only, not complete. Historical reconstructions differ; do not silently change starting positions. Magpie full original rules unavailable; current corner-hostility and encirclement/repetition policy remain documented app decisions.
- AI evaluation/strength and search cost are separate 0.14.1 work; this release only synchronizes terminal repetition scoring. Random simulation is not an AI strength benchmark.

## Executed seeded audit
```json
{
  "checks": 652266,
  "plies": 18266,
  "games": 144,
  "finished": 73,
  "limits": 71,
  "perMode": {
    "brandubh": {
      "checks": 22511,
      "plies": 1195,
      "games": 16,
      "finished": 15,
      "limits": 1
    },
    "tablut": {
      "checks": 46713,
      "plies": 1500,
      "games": 16,
      "finished": 15,
      "limits": 1
    },
    "hnefatafl": {
      "checks": 122859,
      "plies": 2880,
      "games": 16,
      "finished": 0,
      "limits": 16
    },
    "copenhagen": {
      "checks": 121555,
      "plies": 2880,
      "games": 16,
      "finished": 0,
      "limits": 16
    },
    "historical": {
      "checks": 81844,
      "plies": 1892,
      "games": 16,
      "finished": 12,
      "limits": 4
    },
    "ardri": {
      "checks": 10379,
      "plies": 496,
      "games": 16,
      "finished": 16,
      "limits": 0
    },
    "tawlbwrdd": {
      "checks": 90155,
      "plies": 2073,
      "games": 16,
      "finished": 9,
      "limits": 7
    },
    "magpie": {
      "checks": 44953,
      "plies": 2510,
      "games": 16,
      "finished": 5,
      "limits": 11
    },
    "berserk": {
      "checks": 111259,
      "plies": 2840,
      "games": 16,
      "finished": 1,
      "limits": 15
    }
  }
}
```
Each simulation is capped at 180 plies for testing only, not a game rule. Limits are not declared draws. The audit runs with npm test, alongside existing smoke, AI and browser checks.
