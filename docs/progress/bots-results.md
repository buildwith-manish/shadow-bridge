# Bot CI results (run 51740183941, commit b53e76f)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 21 Visitor | ok | ok | s1: 150 ms (need 300) **TIGHT**<br>s2: 600 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 4 / 4 / 10.5 | 6-9 | **FAIL** | 100% / 99% / 84% | 4 (2.8) | 39.7 | 300 (confirmed) | **FAIL** |
| 22 Use the Moth | ok | ok | s1: 450 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 0 ms (need 150) **TIGHT**<br>s4: 150 ms (need 150) | 17.5 / 26 / 31 | 6-9 | **FAIL** | 78% / 66% / 11% | 3 (12.9) | 64.9 | 300 (confirmed) | **FAIL** |
| 23 Flutter | ok | ok | s2: 300 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 1900 ms (need 150)<br>s5: 600 ms (need 150) | 30 / 32 / 32 | 6-9 | **FAIL** | 46% / 9% / 1% | 3 (28.3) | 93.7 | 300 (confirmed) | **FAIL** |
| 24 Harmless | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 2 / 3 / 30 | 6-9 | **FAIL** | 100% / 100% / 53% | 3 (2.2) | 32.9 | 300 (confirmed) | **FAIL** |
| 25 Swarm | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: unbounded (need 300) | 4 / 5 / 11 | 6-9 | **FAIL** | 99% / 98% / 82% | 1 (6.2) | 38.9 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 21: window: screen 1: window 150 ms, needs 300 ms
- level 21: deaths: medium bot median 4 deaths is below the target 6-9 (too easy)
- level 22: window: screen 3: window 0 ms, needs 150 ms
- level 22: deaths: medium bot median 26 deaths is above the target 6-9 (too hard)
- level 23: deaths: medium bot median 32 deaths is above the target 6-9 (too hard)
- level 24: deaths: medium bot median 3 deaths is below the target 6-9 (too easy)
- level 25: deaths: medium bot median 5 deaths is below the target 6-9 (too easy)
- level 24: monotonic: medium bot mean 3.57 deaths is easier than level 23 (31.82): drop 28.24, allowed 0.73

## Notes (not failures)

- level 21: medium bot gave up (30 deaths on one screen) in 3 of 300 runs
- level 21: weak bot gave up (30 deaths on one screen) in 48 of 300 runs
- level 22: strong bot gave up (30 deaths on one screen) in 65 of 300 runs
- level 22: medium bot gave up (30 deaths on one screen) in 101 of 300 runs
- level 22: weak bot gave up (30 deaths on one screen) in 266 of 300 runs
- level 23: strong bot gave up (30 deaths on one screen) in 163 of 300 runs
- level 23: medium bot gave up (30 deaths on one screen) in 274 of 300 runs
- level 23: weak bot gave up (30 deaths on one screen) in 298 of 300 runs
- level 24: weak bot gave up (30 deaths on one screen) in 141 of 300 runs
- level 25: strong bot gave up (30 deaths on one screen) in 3 of 300 runs
- level 25: medium bot gave up (30 deaths on one screen) in 7 of 300 runs
- level 25: weak bot gave up (30 deaths on one screen) in 54 of 300 runs
- level 21: saved route is stale, the full solver ran (run `npm run solve 21` and commit tests/routes)
- level 22: saved route is stale, the full solver ran (run `npm run solve 22` and commit tests/routes)
- level 23: saved route is stale, the full solver ran (run `npm run solve 23` and commit tests/routes)
- level 24: saved route is stale, the full solver ran (run `npm run solve 24` and commit tests/routes)
- level 25: saved route is stale, the full solver ran (run `npm run solve 25` and commit tests/routes)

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
| 21 | - | e20d14bd12510335 | added (allowed) |
| 22 | - | ce70a74b971a5c09 | added (allowed) |
| 23 | - | 2d683fda0e436fab | added (allowed) |
| 24 | - | 7c849417af53c3ad | added (allowed) |
| 25 | - | 2077d4fa462cf5ac | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
