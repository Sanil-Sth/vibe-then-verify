# Baje benchmark

- Baseline: frozen copies of the AI in `baseline/` (checksums in `SHA256SUMS`). They use the live rules engine, so a rules change invalidates old results.
- Opponents: the frozen search at depths 2, 3 and 4. The candidate always searches at depth 4.
- Openings: 4 random moves. `tune` uses 100, `held` uses 200 others. Each is played as both sides.
- Score: win 1, draw 0.5, unfinished after 300 moves 0.5. Changes are paired by opening, with a 95% interval.
- Puzzles: `puzzles.json`, built once by `puzzles.mjs`. Do not rebuild it when comparing versions.
- Match mistakes are counted in games against depth 4 only. "Winning lines" are depth-2 and depth-5 Tigers from the real start.

Run: `bash bench/all.sh` until it prints DONE (jobs are in `jobs.txt`), then `node bench/report.mjs tune` or `held`.
Cached results are reused. Delete `results/` after changing features or the search.

Kept: protected 1 + formation 1. Rejected: mobility, trapping and board control (no gain or worse);
turn-aware threats (missed captures at the higher weight).
The held-out openings have now been used once. Use new ones for the next confirmation.
