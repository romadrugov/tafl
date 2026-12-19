# Daily game studies

Friday through Sunday use legal game prefixes from simulated Brandubh games. Each displayed decision has one forced win in the remaining budget. Some unplayed defences can allow an earlier or non-unique finish. At each of the first two moves, another defence must require a different continuation. One reply cannot refute every shortlisted alternative. On Saturday and Sunday at least two plausible errors on move two must be refutable by only a small fraction of replies.

Run node scripts/daily.mjs --verify from the project root. Use --force only in a disposable copy. verified.json stores raw game witnesses and the two shallow bot probe vectors (400, 800, 1200). These are estimates, not calibrated Elo. The weakest of the first two decisions limits the score and the second decision gets more weight. The final forced move earns no length bonus. New positions are proved with the production engine before use. If the reserve is insufficient the append job needs g++ and runs mine.cpp and rank.cpp. Commit verified.json with the calendar.

The 19 December 2026 web pilot remains credited via daily-v4-20806. report.json preserves its proof and the original evaluation sample. All pilot candidates are excluded from the new annual pool. The first 52 weeks use ten reviewed positions only for calibration. The unlisted lab stores responses locally.
