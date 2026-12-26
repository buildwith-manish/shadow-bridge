# Difficulty order: levels 7, 8, 9

BASE_SHA: e90371b
Changed levels: 7, 8, 9

Levels 4-6 are locked. Level 5 median target changed to 3-5 (owner). Two tuning rounds per level.

## Results (probe means, 300 runs per bot; medium mean / median)
| Level | Before | After | Change |
|---|---|---|---|
| 7 | 3.92 / 3 | 5.28 / 4 | 7.1 block x 310 -> 322, w 82 -> 70 |
| 8 | 4.19 / 3 | 5.72 / 4 | 8.3 top block w 40 -> 36 |
| 9 | 4.43 / 4 | 5.74 / 5 | 9.3 real block x 300 -> 312, w 102 -> 90 |

L6 is 5.27, so 7 and 9 sit only just above the level before them.
Verify 51908909156: levels 3-10 pass their own rules. The only failure is monotonic: level 10 (3.76) is easier than level 9.
Next: owner playtest; level 10 needs a later task.
