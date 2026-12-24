# Monotonic difficulty CI gate

BASE_SHA: cd0bf6ecb9fdf94f7976c74d9ea4e001674f9d4e
Changed levels: none

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | tools/monotonic-check.js | done | d010150 |
| 2 | Wire into verify.js report | done | see step 3 |
| 3 | FINAL: tests, verify scope=all | not done | |

## Decisions (made before looking at any result of the new check)
- Compares **mean** medium-bot deaths, not medians. Medians are whole or half deaths and move by 1 between a 60-run and a 300-run sample of the same layout (levels 3, 6, 15), so a tolerance that absorbs that would miss the level 9 to 10 drop.
- A dip is level N+1 below level N by more than max(0.5, 2 x standard error of the difference).
  - 0.5: recorded 95% intervals at 900 runs are 0.14 to 0.23 (needs-playtest.md), which is about 0.17 to 0.29 standard error of a difference at 300 runs. 0.5 is about two of those or more.
  - 2 x standard error: unflagged levels have only 60 runs, where 0.5 alone would fail on noise. The error comes from each level's own deathsList.
- Recorded reference: 6 to 7 (3.92 after 4.04) is noise and should pass; 9 to 10 (3.76 after 4.43) is the drop this gate is for.
- Only neighbouring ids, both in scope with bot data. Dev levels are skipped. A slow slide of small steps is not caught.
