# Monotonic difficulty CI gate

BASE_SHA: cd0bf6ecb9fdf94f7976c74d9ea4e001674f9d4e
Changed levels: none

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | tools/monotonic-check.js | done | d010150 |
| 2 | Wire into verify.js report | done | 6e76bfa |
| 3 | FINAL: tests, verify scope=all | done | e8de85f |

## Decisions (made before looking at any result of the new check)
- Compares **mean** medium-bot deaths, not medians. Medians are whole or half deaths and move by 1 between a 60-run and a 300-run sample of the same layout (levels 3, 6, 15), so a tolerance that absorbs that would miss the level 9 to 10 drop.
- A dip is level N+1 below level N by more than max(0.5, 2 x standard error of the difference).
  - 0.5: recorded 95% intervals at 900 runs are 0.14 to 0.23 (needs-playtest.md), which is about 0.17 to 0.29 standard error of a difference at 300 runs. 0.5 is about two of those or more.
  - 2 x standard error: unflagged levels have only 60 runs, where 0.5 alone would fail on noise. The error comes from each level's own deathsList.
- Recorded reference: 6 to 7 (3.92 after 4.04) is noise and should pass; 9 to 10 (3.76 after 4.43) is the drop this gate is for.
- Only neighbouring ids, both in scope with bot data. Dev levels are skipped. A slow slide of small steps is not caught.

## Results
- Check passed (npm test and build) on e8de85f.
- Verify 51516047426 (scope=all): the gate ran and reported three dips. All are differences the data supports, so the tolerance was not changed.

| Pair | Mean deaths | Drop | Allowed |
|---|---|---|---|
| 9 to 10 | 4.43 to 3.76 | 0.67 | 0.56 |
| 11 to 12 | 3.95 to 2.08 | 1.87 | 0.59 |
| 13 to 14 | 4.09 to 0.31 | 3.78 | 0.59 |

- 6 to 7 passes (noise, as expected).
- The five older deaths-rule failures (levels 1, 11-14) are unchanged. The run stays red.

## Known issues
- 9 to 10 is over the allowance by only 0.11; a different seed set or a small layout change could move it either side.
- The levels need retuning to clear the dips. That is outside this task (no level changes).
