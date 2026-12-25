# Bot CI results (run 51842125681, commit 755edd0)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 Trust Issues | ok | ok | s1: 150 ms (need 150)<br>s2: 300 ms (need 150)<br>s3: 150 ms (need 150) | 6 / 6 / 5 | 4-6 | ok | 82% / 83% / 84% | 3 (9.3) | 31.3 | 300 (confirmed) | PASS |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 2 / 2 / 2 | 4-6 | **FAIL** | 100% / 100% / 100% | 1 (1.4) | 25.2 | 300 (confirmed) | **FAIL** |
| 6 See-Through | ok | ok | s2: 600 ms (need 150)<br>s3: 600 ms (need 150) | 5 / 5 / 5 | 5-7 | ok | 70% / 74% / 75% | 3 (10.2) | 25.1 | 300 (confirmed) | PASS |
| 23 Flutter | ok | ok | s2: 300 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 1900 ms (need 150)<br>s5: 600 ms (need 150) | 5 / 5.5 / 16 | 6-9 | **FAIL** | 98% / 95% / 81% | 4 (6.1) | 48.9 | 300 (confirmed) | **FAIL** |
| 24 Harmless | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 5 / 6 / 6 | 6-9 | ok | 100% / 100% / 99% | 3 (2.5) | 41.7 | 300 (confirmed) | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 5: deaths: medium bot median 2 deaths is below the target 4-6 (too easy)
- level 23: deaths: medium bot median 5.5 deaths is below the target 6-9 (too easy)
- level 5: monotonic: medium bot mean 2.72 deaths is easier than level 4 (11.27): drop 8.55, allowed 1.29
- level 24: monotonic: medium bot mean 6.48 deaths is easier than level 23 (9.02): drop 2.54, allowed 1.05

## Notes (not failures)

- level 4: strong bot gave up (30 deaths on one screen) in 53 of 300 runs
- level 4: medium bot gave up (30 deaths on one screen) in 50 of 300 runs
- level 4: weak bot gave up (30 deaths on one screen) in 49 of 300 runs
- level 4: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 6: strong bot gave up (30 deaths on one screen) in 89 of 300 runs
- level 6: medium bot gave up (30 deaths on one screen) in 77 of 300 runs
- level 6: weak bot gave up (30 deaths on one screen) in 75 of 300 runs
- level 23: strong bot gave up (30 deaths on one screen) in 6 of 300 runs
- level 23: medium bot gave up (30 deaths on one screen) in 15 of 300 runs
- level 23: weak bot gave up (30 deaths on one screen) in 58 of 300 runs
- level 24: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 24: weak bot gave up (30 deaths on one screen) in 3 of 300 runs

Status: **FAIL** (4 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 4, 5

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 3aa04ec2414e3440 | 3aa04ec2414e3440 | identical |
| 2 | fe8f6d31e54bbac1 | fe8f6d31e54bbac1 | identical |
| 3 | fe5f03907ae33749 | fe5f03907ae33749 | identical |
| 4 | 7252282f25422a7c | 48035b91008bba01 | CHANGED (allowed) |
| 5 | 0688ae7e07ed20af | 22f715f6e43a0401 | CHANGED (allowed) |
| 6 | 54f28fd4479e0fbc | b0bb3f2fb6bc65c3 | CHANGED (NOT ALLOWED) |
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
| 21 | 7a49fc47beb52a4d | 7a49fc47beb52a4d | identical |
| 22 | a582c4fa272fcdbb | a582c4fa272fcdbb | identical |
| 23 | c369806d6311fdfa | c369806d6311fdfa | identical |
| 24 | 3ba4756fa1fae76b | 70931907ca42fff6 | CHANGED (NOT ALLOWED) |
| 25 | 214cec80b1313b0d | 214cec80b1313b0d | identical |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

**2 level(s) changed that are not in the "Changed levels" list.**
