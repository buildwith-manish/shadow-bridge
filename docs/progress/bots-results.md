# Bot CI results (run 51660634820, commit ba74483)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 21 Visitor | ok | ok | s1: 0 ms (need 300) **TIGHT**<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 150)<br>s4: 0 ms (need 150) **TIGHT** | 3 / 3 / 5 | 6-9 | **FAIL** | 100% / 100% / 100% | 2 (2.3) | 36.3 | 300 (confirmed) | **FAIL** |
| 22 Use the Moth | ok | ok | s1: 450 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 0 ms (need 150) **TIGHT**<br>s4: 150 ms (need 150) | 24.5 / 26 / 31 | 6-9 | **FAIL** | 62% / 62% / 14% | 3 (14.7) | 57.7 | 300 (confirmed) | **FAIL** |
| 23 Flutter | ok | ok | s2: 300 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 1900 ms (need 150)<br>s5: 600 ms (need 150) | 32 / 32 / 32 | 6-9 | **FAIL** | 11% / 1% / 0% | 3 (29.3) | 79.7 | 300 (confirmed) | **FAIL** |
| 24 Harmless | ok | ok | s1: 600 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 0 ms (need 150) **TIGHT**<br>s4: 300 ms (need 150) | 1 / 1 / 1 | 6-9 | **FAIL** | 100% / 100% / 100% | 2 (1.6) | 28 | 300 (confirmed) | **FAIL** |
| 25 Swarm | ok | ok | s1: 0 ms (need 150) **TIGHT**<br>s2: 0 ms (need 150) **TIGHT**<br>s3: 600 ms (need 150)<br>s4: unbounded (need 300) | 0 / 0 / 0 | 6-9 | **FAIL** | 100% / 100% / 100% | 1 (0.3) | 25.4 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 21: window: screen 1: window 0 ms, needs 300 ms; screen 4: window 0 ms, needs 150 ms
- level 21: deaths: medium bot median 3 deaths is below the target 6-9 (too easy)
- level 22: window: screen 3: window 0 ms, needs 150 ms
- level 22: deaths: medium bot median 26 deaths is above the target 6-9 (too hard)
- level 23: deaths: medium bot median 32 deaths is above the target 6-9 (too hard)
- level 24: window: screen 3: window 0 ms, needs 150 ms
- level 24: deaths: medium bot median 1 deaths is below the target 6-9 (too easy)
- level 25: window: screen 1: window 0 ms, needs 150 ms; screen 2: window 0 ms, needs 150 ms
- level 25: deaths: medium bot median 0 deaths is below the target 6-9 (too easy)
- level 24: monotonic: medium bot mean 1.84 deaths is easier than level 23 (32.82): drop 30.99, allowed 0.50
- level 25: monotonic: medium bot mean 0.71 deaths is easier than level 24 (1.84): drop 1.13, allowed 0.50

## Notes (not failures)

- level 22: strong bot gave up (30 deaths on one screen) in 114 of 300 runs
- level 22: medium bot gave up (30 deaths on one screen) in 115 of 300 runs
- level 22: weak bot gave up (30 deaths on one screen) in 257 of 300 runs
- level 23: strong bot gave up (30 deaths on one screen) in 267 of 300 runs
- level 23: medium bot gave up (30 deaths on one screen) in 297 of 300 runs
- level 23: weak bot gave up (30 deaths on one screen) in 300 of 300 runs

Status: **FAIL** (1 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 21, 22, 23, 24, 25

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 3aa04ec2414e3440 | 3aa04ec2414e3440 | identical |
| 2 | fe8f6d31e54bbac1 | fe8f6d31e54bbac1 | identical |
| 3 | fe5f03907ae33749 | fe5f03907ae33749 | identical |
| 4 | 2bae6c2445db5dc1 | 2bae6c2445db5dc1 | identical |
| 5 | a5d5bc6f5170f9b6 | a5d5bc6f5170f9b6 | identical |
| 6 | 54f28fd4479e0fbc | 54f28fd4479e0fbc | identical |
| 7 | 882549a56047d692 | 882549a56047d692 | identical |
| 8 | a48ae4631de8d04a | a48ae4631de8d04a | identical |
| 9 | 112947655a7f3b3c | 112947655a7f3b3c | identical |
| 10 | 5670d3d1e5a0146c | 5670d3d1e5a0146c | identical |
| 11 | 8e2ac119662bb3c4 | 8e2ac119662bb3c4 | identical |
| 12 | 6b2621b6c6506355 | 6b2621b6c6506355 | identical |
| 13 | f8f8df4ac9921371 | f8f8df4ac9921371 | identical |
| 14 | f5cba80e8cb9701e | f5cba80e8cb9701e | identical |
| 15 | 06c3ed379877eb4a | 06c3ed379877eb4a | identical |
| 16 | b8ebaecbf0088ebf | b8ebaecbf0088ebf | identical |
| 17 | 8545361a0af1934a | 8545361a0af1934a | identical |
| 18 | 1896c1074b946ae0 | 1896c1074b946ae0 | identical |
| 19 | 037abb00c65fd19b | 037abb00c65fd19b | identical |
| 20 | 0bf6c1d503797659 | 0bf6c1d503797659 | identical |
| 21 | - | 7846fe8c440544f3 | added (allowed) |
| 22 | - | 7e28472d3b12f5cb | added (allowed) |
| 23 | - | 152f0df6d7700e69 | added (allowed) |
| 24 | - | ca8f4e02fc709fca | added (allowed) |
| 25 | - | 1c7fde631c287a6b | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
