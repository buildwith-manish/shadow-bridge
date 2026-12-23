# Bot CI results (run 51262459865, commit a53be10)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 1 (0) | 4.2 | 300 (confirmed) | **FAIL** |
| 2 Parallax Twin | ok | ok | no timed hazard | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 1 (0.1) | 4.4 | 300 (confirmed) | **FAIL** |
| 3 Gilded Cage | ok | ok | no timed hazard | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 1 (0.2) | 4.9 | 300 (confirmed) | **FAIL** |
| 4 Drifting Monolith | ok | ok | s1: unbounded (need 300) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 1 (0.3) | 4.9 | 300 (confirmed) | **FAIL** |
| 5 Eclipse Sanctum | ok | ok | s1: unbounded (need 150) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 1 (0) | 4.8 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 1: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 2: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 3: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 4: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 5: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)

## Notes (not failures)

None.

Status: **FAIL** (1 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: none

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 7c900c56ae00bbc5 | 7c900c56ae00bbc5 | identical |
| 2 | bd9b1a310d5dc535 | bd9b1a310d5dc535 | identical |
| 3 | 0b9d14cf241c8bc5 | 0b9d14cf241c8bc5 | identical |
| 4 | 677af0f2fa4a31ab | 677af0f2fa4a31ab | identical |
| 5 | 0b118d69cad93bab | 0b118d69cad93bab | identical |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
