# Bot CI results (run 51345842639, commit 66ffc59)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6 See-Through | ok | ok | no timed hazard | 30 / 30 / 30 | 3-5 | **FAIL** | 15% / 14% / 13% | 2 (26.2) | 18 | 300 (confirmed) | **FAIL** |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 4 / 4 / 5 | 3-5 | ok | 100% / 97% / 95% | 3 (4.9) | 28.5 | 60 | PASS |
| 8 Crack and Fade | ok | ok | s2: 600 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 30 / 30 / 30 | 3-5 | **FAIL** | 0% / 0% / 0% | 3 (30) | - | 300 (confirmed) | **FAIL** |
| 9 Honest Ghost | ok | ok | no timed hazard | 4 / 4 / 4 | 3-5 | ok | 99% / 99% / 97% | 2 (6) | 25.9 | 300 (confirmed) | PASS |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | 0 / 0 / 1 | 3-5 | **FAIL** | 100% / 100% / 100% | 3 (0.3) | 20.8 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 6: deaths: medium bot median 30 deaths is above the target 3-5 (too hard)
- level 8: deaths: medium bot median 30 deaths is above the target 3-5 (too hard)
- level 10: deaths: medium bot median 0 deaths is below the target 3-5 (too easy)

## Notes (not failures)

- level 6: strong bot gave up (30 deaths on one screen) in 256 of 300 runs
- level 6: medium bot gave up (30 deaths on one screen) in 259 of 300 runs
- level 6: weak bot gave up (30 deaths on one screen) in 261 of 300 runs
- level 7: medium bot gave up (30 deaths on one screen) in 2 of 60 runs
- level 7: weak bot gave up (30 deaths on one screen) in 3 of 60 runs
- level 8: strong bot gave up (30 deaths on one screen) in 300 of 300 runs
- level 8: medium bot gave up (30 deaths on one screen) in 300 of 300 runs
- level 8: weak bot gave up (30 deaths on one screen) in 300 of 300 runs
- level 9: strong bot gave up (30 deaths on one screen) in 4 of 300 runs
- level 9: medium bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 9: weak bot gave up (30 deaths on one screen) in 8 of 300 runs

Status: **FAIL** (3 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 6, 7, 8, 9, 10

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 64e0b5ed263b4352 | 64e0b5ed263b4352 | identical |
| 2 | 08cace13bd6d2ef4 | 08cace13bd6d2ef4 | identical |
| 3 | 629fa4d31a955df4 | 629fa4d31a955df4 | identical |
| 4 | c713574c5ac543ce | c713574c5ac543ce | identical |
| 5 | bf8ec058373b4b43 | bf8ec058373b4b43 | identical |
| 6 | - | 5c8b195bde7acc75 | added (allowed) |
| 7 | - | 2590b5717d8e7ef2 | added (allowed) |
| 8 | - | 70e88f9095cf9c26 | added (allowed) |
| 9 | - | 1a671a97f176a601 | added (allowed) |
| 10 | - | 2335120a372f2c49 | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
