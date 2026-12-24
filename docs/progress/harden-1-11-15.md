# Harden levels 1 and 11-15

BASE_SHA: f588576
Changed levels: 1, 11-15

Reference: verify 51525296357. 11 of 16 pass; levels 1, 11-14 are below the death target; dips 9-10, 11-12, 13-14.
Goal: clear the death rule on 1, 11-14 and the three dips. No rule, threshold or forgiveness change.

## Steps
| # | Step | Status |
|---|---|---|
| 1 | Notes read, baseline means | done (e86a28a) |
| 2 | tools/harden.js, one level at a time, hashes checked | in progress |
| 3 | FINAL: verify, at most 2 fix rounds | not done |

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
