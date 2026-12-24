# Bot CI results (run 51652868295, commit dbb0cea)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16 Don't Look | ok | ok | no timed hazard | 4 / 6 / 3 | 5-8 | ok | 100% / 100% / 100% | 3 (4.5) | 35.8 | 300 (confirmed) | PASS |
| 17 Herding | ok | ok | no timed hazard | 5 / 5 / 6 | 5-8 | ok | 100% / 100% / 100% | 2 (3.2) | 37.8 | 300 (confirmed) | PASS |
| 18 Nervous Bridge | ok | ok | s1: unbounded (need 300)<br>s2: unbounded (need 150)<br>s3: 150 ms (need 150) | 6 / 6 / 7 | 5-8 | ok | 100% / 100% / 100% | 3 (1.8) | 57.7 | 300 (confirmed) | PASS |
| 19 Bold One | ok | ok | no timed hazard | 5 / 7 / 6 | 5-8 | ok | 100% / 98% / 98% | 2 (6.8) | 45.8 | 60 | PASS |
| 20 The Shepherd | ok | ok | s1: 150 ms (need 150)<br>s2: 600 ms (need 150) | 4 / 6 / 8 | 5-8 | ok | 100% / 100% / 98% | 2 (2.8) | 36.9 | 300 (confirmed) | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

None.

## Notes (not failures)

- level 16: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 19: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 19: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 20: weak bot gave up (30 deaths on one screen) in 5 of 300 runs

Status: **PASS** (6 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 16, 17, 18, 19, 20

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
| 16 | - | b8ebaecbf0088ebf | added (allowed) |
| 17 | - | 8545361a0af1934a | added (allowed) |
| 18 | - | 1896c1074b946ae0 | added (allowed) |
| 19 | - | 037abb00c65fd19b | added (allowed) |
| 20 | - | 0bf6c1d503797659 | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
