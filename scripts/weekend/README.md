# Weekend pilot · 19 December 2026

Run from the project root with Node 22 and g++.

```sh
g++ -O3 scripts/weekend/mine.cpp -o /tmp/tafl-mine
g++ -O3 scripts/weekend/rank.cpp -o /tmp/tafl-rank
/tmp/tafl-mine 7 35000 1 | /tmp/tafl-rank > /tmp/black
/tmp/tafl-mine 1 5000 | /tmp/tafl-rank > /tmp/mixed
cat /tmp/black /tmp/mixed | node scripts/weekend/evaluate.mjs > /tmp/verified.jsonl
node scripts/weekend/evaluate.mjs --replay
```

The C++ miner simulates short games with randomized tactical policies. Its simplified rules only nominate candidates. The JS verifier replays prefixes with the shipping Brandubh engine and proves the unique winning move at every displayed player node against every legal defence. Off-line defences may lose earlier or admit several wins. No search runs on the playing device.

The first two decisions must each have another defence that forces a different continuation. The heuristic ranks up to eight plausible errors by captures, threats and proximity. A near miss is refuted by at most three replies or 35% of replies, whichever is greater. Reject if a single reply stops every shortlisted move. Different replies can still have a similar tactical idea.

report.json records 30 tested positions and the ten curated indices. Each bot matrix contains per-move hit rates at 400/800/1200/1325/1450, five seeded trials for the first two and one probe for each higher level. These are diagnostics, not population solve rates. Numbers in the calendar are provisional. Pilot slots 1 and 2 override the old schedule. Keep the rest until human review. Do not select pilot rows as automatic mutation seeds.

The unlisted /daily-lab.html is public by URL. Results stay in localStorage. No account, ads, rating or streak updates. The first attempt per board is used in the copyable summary. Rebuild the embedded data when changing picks. Run node scripts/weekend/render.mjs to regenerate.
