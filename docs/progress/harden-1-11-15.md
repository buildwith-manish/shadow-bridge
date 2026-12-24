# Harden levels 1 and 11-15

BASE_SHA: f588576
Changed levels: 1, 11-15

Reference: verify 51525296357. 11 of 16 pass; levels 1, 11-14 are below the death target; dips 9-10, 11-12, 13-14.
Goal: clear the death rule on 1, 11-14 and the three dips. No rule, threshold or forgiveness change.

## Steps
| # | Step | Status |
|---|---|---|
| 1 | Notes read, baseline means | done (e86a28a) |
| 2 | tools/harden.js, one level at a time, hashes checked | done |
| 3 | FINAL: verify, at most 2 fix rounds | in progress |

## Notes
- Lint: levels 1-15 passed lint-level in Actions (run 51518333552); no layout has changed since.
- Watch for regressions: give-ups on 2, 11, 13, 15 and strong-above-weak medians on 5, 9, 13, 15.
- 9 to 10 is a dip between two levels this task may not change.
- Round 1 (run 51528939202, seed 0): level 1 applied. Other layout hashes unchanged.
- Round 1 (run 51528939202, seed 0): level 11 applied. Other layout hashes unchanged.
- Round 1 (run 51528939202, seed 0): level 12 applied. Other layout hashes unchanged.
- Round 1 (run 51528939202, seed 0): level 13 applied. Other layout hashes unchanged.
- Round 1 (run 51528939202, seed 0): level 14 applied. Other layout hashes unchanged.
- Round 1 (run 51528939202, seed 0): level 15 applied. Other layout hashes unchanged.
- Means after round 1 (run 51536708103, medium bot mean/median): L1 2.39/2, L11 6.29/5, L12 2.97/0, L13 4.40/3, L14 4.52/4, L15 4.96/4. L11 eased to 11.3 search step 5 (avoids an 11 to 12 dip). Round 2 (seed 1) searches levels 12-15.
- Round 2 (run 51538421279, seed 1): level 12 applied. Other layout hashes unchanged.
- Round 2 (run 51538421279, seed 1): level 13 applied. Other layout hashes unchanged.
- Round 2 (run 51538421279, seed 1): level 14 applied. Other layout hashes unchanged.
- Round 2 (run 51538421279, seed 1): level 15 applied. Other layout hashes unchanged.
- Means per screen (run 51547459714): only L12 misses the median (0). 12.3 override removed (0.04 deaths in level). tools/harden.js gained @level mode (in-level, capped at 4 deaths per run) for 12.1-12.3.
- Level 12 in-level searches (runs 51549099855 seed 2, 51549102665 seed 3): best 12.1-12.3 applied.
- Level 12 after in-level search (run 51554405957): mean 7.41, median 3; 12.1/12.2 have long death streaks. @level mode now penalizes an uncapped screen mean above 1.8.
- Level 12 tail-penalty search (runs 51556262981/66685/69939, seeds 4-6): 12.1 and 12.3 from 51556266685 applied; 12.2 found nothing better.
- Level 12 after tail-penalty search (run 51562087278): mean 7.70, median 4; 12.3 is healthy (2.14, 96%). Next: raise 12.3 (tail limit 4), then ease 12.2.
- 12.3 from tail-4 search (run 51563847308, 3.42 capped) applied; 12.2 back to its round-1 layout (run 51528939202) to shorten the death streaks.
- Level 12 (run 51569498268): mean 8.72, median 4, 12.3 carries the median. 12.1 override removed to lower the mean.
- 12.2 searched again with 12.1 original in front (runs 51570927371/30873/34711, seeds 10-12): 51570927371 applied (1.12 capped).
- Step 2 done (run 51575708198): means 11-15 = 5.38, 5.48, 5.27, 5.06, 5.74; medians 4, 4, 4, 5, 4; L1 2.39 (median 2).
