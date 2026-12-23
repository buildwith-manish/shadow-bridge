# Bot CI results (run 51363538929, commit 60fddfc)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.1) | 10.7 | 300 (confirmed) | **FAIL** |
| 2 Loose Stone | ok | ok | s2: 600 ms (need 300) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.2) | 10.9 | 300 (confirmed) | **FAIL** |
| 3 Domino | ok | ok | s1: 600 ms (need 300)<br>s2: 600 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 3 (0.4) | 24.6 | 300 (confirmed) | **FAIL** |
| 4 Trust Issues | ok | ok | s2: 300 ms (need 150)<br>s3: 300 ms (need 150) | 0 / 0 / 0 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (0.1) | 17.4 | 300 (confirmed) | **FAIL** |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 1 / 1 / 2 | 2-4 | **FAIL** | 100% / 100% / 100% | 1 (2) | 22.7 | 300 (confirmed) | **FAIL** |
| 6 See-Through | ok | ok | no timed hazard | 0 / 0 / 0 | 3-5 | **FAIL** | 100% / 100% / 100% | 3 (0.4) | 17.8 | 300 (confirmed) | **FAIL** |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 99% | 2 (3.1) | 26.4 | 300 (confirmed) | PASS |
| 8 Crack and Fade | ok | ok | s2: 600 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 0 / 0 / 0 | 3-5 | **FAIL** | 100% / 100% / 100% | 4 (0.2) | 24.3 | 300 (confirmed) | **FAIL** |
| 9 Honest Ghost | ok | ok | no timed hazard | 1 / 1 / 1 | 3-5 | **FAIL** | 100% / 100% / 100% | 2 (1.6) | 19.7 | 300 (confirmed) | **FAIL** |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | 0 / 0 / 1 | 3-5 | **FAIL** | 100% / 100% / 100% | 3 (0.3) | 20.8 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 1: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 2: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 3: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 4: deaths: medium bot median 0 deaths is below the target 2-4 (too easy)
- level 5: deaths: medium bot median 1 deaths is below the target 2-4 (too easy)
- level 6: deaths: medium bot median 0 deaths is below the target 3-5 (too easy)
- level 8: deaths: medium bot median 0 deaths is below the target 3-5 (too easy)
- level 9: deaths: medium bot median 1 deaths is below the target 3-5 (too easy)
- level 10: deaths: medium bot median 0 deaths is below the target 3-5 (too easy)

## Notes (not failures)

- level 7: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 7: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 7: weak bot gave up (30 deaths on one screen) in 4 of 300 runs

Status: **FAIL** (2 of 11 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 6, 7, 8, 9, 10

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 64e0b5ed263b4352 | 64e0b5ed263b4352 | identical |
| 2 | 08cace13bd6d2ef4 | 08cace13bd6d2ef4 | identical |
| 3 | 629fa4d31a955df4 | 629fa4d31a955df4 | identical |
| 4 | c713574c5ac543ce | c713574c5ac543ce | identical |
| 5 | bf8ec058373b4b43 | bf8ec058373b4b43 | identical |
| 6 | - | 7889e9d193582411 | added (allowed) |
| 7 | - | c6dc281848b9a877 | added (allowed) |
| 8 | - | 08370f6af740e577 | added (allowed) |
| 9 | - | bead69a166b233d8 | added (allowed) |
| 10 | - | 2335120a372f2c49 | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
