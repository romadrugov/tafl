# Puzzle rating calibration — integration draft

This isolated change does not modify the older main app. The deployed Daily Puzzle source is not visible in this checkout. Integrate after locating the latest web commit.

- Use estimatePuzzleRating(p, engine, initialState) in the existing rating calculation for the reserve and new generated puzzles. Do not recalculate past attempt ledgers. The estimate samples the verified stored solution tree (max 32 nodes), not a new expensive search.
- Calibrate after at least 10 unique authenticated first unassisted solved/failed attempts; ignore skips, repeat attempts, hints and guest claims. Use a server-owned initial rating and player rating snapshot. Do not trust a client-supplied rating, result or puzzle ID as verified; until server verification exists treat calibration as provisional, not authoritative. Rating change limited to ±300 from initial estimate.
- Run planDailyWeek server-side or in a build job on the shared reserve and latest calibrated ratings. Freeze each published day ID and its rating; pass locked slots, exclude prior weeks' IDs, and use UTC Monday-based day indices. If there are not enough matching candidates, retain the existing calendar and report an error, never change published days. Depth is intentionally not referenced. Seed can be derived from UTC week number. Guest and offline clients read the same published calendar snapshot.
- Wire both Daily and Training to the same calibration service. Don't build an APK or publish this draft independently of the current web implementation.

Tests: node scripts/puzzle-calibration-test.mjs
