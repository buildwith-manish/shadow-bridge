# Bot CI results (run 51316255511, commit 04a1fd4)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.1) | 10.7 | 300 (confirmed) | **FAIL** |
| 2 Loose Stone | ok | ok | s2: 600 ms (need 300) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.2) | 10.9 | 300 (confirmed) | **FAIL** |
| 3 Domino | ok | ok | s1: 600 ms (need 300)<br>s2: 600 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 0 / 0 / 0 | 2-4 | **FAIL** | 95% / 97% / 95% | 3 (2.4) | 24.6 | 300 (confirmed) | **FAIL** |
| 4 Trust Issues | ok | ok | s2: 300 ms (need 150)<br>s3: 300 ms (need 150) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.1) | 17.4 | 300 (confirmed) | **FAIL** |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 1 / 1 / 2 | 2-4 | **FAIL** | 100% / 100% / 100% | 1 (2) | 22.7 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 1: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 2: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 3: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 4: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 5: deaths: medium bot median 1 deaths is below the target 2-4 (too easy)

## Notes (not failures)

- level 3: strong bot gave up (30 deaths on one screen) in 16 of 300 runs
- level 3: medium bot gave up (30 deaths on one screen) in 10 of 300 runs
- level 3: weak bot gave up (30 deaths on one screen) in 16 of 300 runs

Status: **FAIL** (1 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 1, 2, 3, 4, 5

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 7c900c56ae00bbc5 | 64e0b5ed263b4352 | CHANGED (allowed) |
| 2 | bd9b1a310d5dc535 | 08cace13bd6d2ef4 | CHANGED (allowed) |
| 3 | 0b9d14cf241c8bc5 | f2bf33828d295aed | CHANGED (allowed) |
| 4 | 677af0f2fa4a31ab | c713574c5ac543ce | CHANGED (allowed) |
| 5 | 0b118d69cad93bab | bf8ec058373b4b43 | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
