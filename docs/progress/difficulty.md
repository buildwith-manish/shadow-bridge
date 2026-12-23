# Difficulty formula, part 1a: fit and unit tests only

BASE_SHA: eb6d001dcc8ff47d94a915f417f85481a5df036b
Changed levels: none

New files only: `src/data/difficulty.js`, `tests/difficulty.test.js`, this file. Nothing reads the formula yet (wiring is part 1b). verify.yml is not run in this part.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Read the tables, record findings | done | 6ee954c |
| 2 | src/data/difficulty.js | done | see step 3 |
| 3 | FINAL: unit tests, CI green, error table | not done | |

## Findings
- `CHAPTERS`: centre levels 3, 8, ..., 48 with bands 2-4, 3-5, 4-6, 5-8, 6-9, 7-10, 8-12, 9-14, 10-16, 12-20.
- `LADDER` (tools/harden.js) is per level, not per chapter: `LADDER[lid - 1]`, so it covers levels 1-10 only. There is no mean-target data for levels 11 and up.
- LEVELS.md lists bosses at levels 10, 20, 30, 40, 50.

## Decisions
- Band: piecewise linear through the ten centre points. Levels 1-2 continue the first segment (slope 0.2). Past level 48 both edges rise at the table's average slope (low 10/45, high 16/45 per level).
- Mean: levels 1-10 are the ladder values. Level 11 and up adds 0.25 per level (the ladder's last step). This is an extrapolation, not data.
- Invalid ids (not a whole number from 1 up) give null / false.
- No imports, so chapters.js can import this file in 1b without a cycle.
