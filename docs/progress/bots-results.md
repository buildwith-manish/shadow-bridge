# Bot CI results (run 51311248045, commit 3110432)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.1) | 10.7 | 300 (confirmed) | **FAIL** |
| 2 Loose Stone | ok | ok | s2: 0 ms (need 300) **TIGHT** | 0 / 0 / 0 | 2-4 | **FAIL** | 99% / 99% / 100% | 2 (2.2) | 11 | 300 (confirmed) | **FAIL** |
| 3 Domino | ok | ok | s1: 600 ms (need 300)<br>s2: 0 ms (need 150) **TIGHT**<br>s3: 0 ms (need 150) **TIGHT**<br>s4: 150 ms (need 150) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.4) | 24.7 | 300 (confirmed) | **FAIL** |
| 4 Trust Issues | ok | ok | s2: 0 ms (need 150) **TIGHT**<br>s3: 300 ms (need 150) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.4) | 17.7 | 300 (confirmed) | **FAIL** |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 0 ms (need 150) **TIGHT**<br>s3: 0 ms (need 150) **TIGHT** | 2 / 3 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (2.2) | 25.1 | 60 | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 1: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 2: window: screen 2: window 0 ms, needs 300 ms
- level 2: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 3: window: screen 2: window 0 ms, needs 150 ms; screen 3: window 0 ms, needs 150 ms
- level 3: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 4: window: screen 2: window 0 ms, needs 150 ms
- level 4: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 5: window: screen 2: window 0 ms, needs 150 ms; screen 3: window 0 ms, needs 150 ms

## Notes (not failures)

- level 2: strong bot gave up (30 deaths on one screen) in 3 of 300 runs
- level 2: medium bot gave up (30 deaths on one screen) in 4 of 300 runs
- level 2: weak bot gave up (30 deaths on one screen) in 1 of 300 runs

Status: **FAIL** (1 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 1, 2, 3, 4, 5

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 7c900c56ae00bbc5 | 9f8bccdbe711ba02 | CHANGED (allowed) |
| 2 | bd9b1a310d5dc535 | 00de9acd65ecaf9b | CHANGED (allowed) |
| 3 | 0b9d14cf241c8bc5 | ff59e3dd430030cd | CHANGED (allowed) |
| 4 | 677af0f2fa4a31ab | cc40de4cfe0493c8 | CHANGED (allowed) |
| 5 | 0b118d69cad93bab | 338e1df956113d52 | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
