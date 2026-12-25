# Bot CI results (run 51787917340, commit bd75bfb)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (1.6) | 14.1 | 300 (confirmed) | PASS |
| 2 Loose Stone | ok | ok | s2: 300 ms (need 300) | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 2 (1.4) | 14.8 | 300 (confirmed) | PASS |
| 3 Domino | ok | ok | s1: 300 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 3 / 3 / 3 | 2-4 | ok | 100% / 100% / 100% | 3 (1.1) | 33.7 | 60 | PASS |
| 4 Trust Issues | ok | ok | s2: 300 ms (need 150)<br>s3: 300 ms (need 150) | 3 / 3 / 3 | 2-4 | ok | 100% / 100% / 100% | 1 (1.3) | 23.4 | 60 | PASS |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 3 / 3 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (1.1) | 27.3 | 60 | PASS |
| 6 See-Through | ok | ok | no timed hazard | 3 / 4 / 4 | 3-5 | ok | 100% / 100% / 100% | 3 (1.7) | 27.2 | 60 | PASS |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 3 (1.5) | 27.6 | 300 (confirmed) | PASS |
| 8 Crack and Fade | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 300 ms (need 150) | 2 / 3 / 4 | 3-5 | ok | 100% / 100% / 100% | 3 (1.3) | 31.4 | 300 (confirmed) | PASS |
| 9 Honest Ghost | ok | ok | no timed hazard | 4 / 4 / 3 | 3-5 | ok | 100% / 100% / 100% | 1 (1.5) | 26.6 | 300 (confirmed) | PASS |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 2 (1.9) | 29 | 300 (confirmed) | PASS |
| 11 Company | ok | ok | s2: 600 ms (need 300) | 4 / 4 / 3 | 4-6 | ok | 100% / 100% / 100% | 2 (4) | 29.8 | 300 (confirmed) | PASS |
| 12 Blink | ok | ok | s1: 1900 ms (need 300)<br>s2: 400 ms (need 150)<br>s3: 550 ms (need 150) | 4 / 4 / 4 | 4-6 | ok | 100% / 100% / 100% | 3 (3.6) | 34.8 | 300 (confirmed) | PASS |
| 13 Umbrella | ok | ok | s1: 650 ms (need 300)<br>s2: unbounded (need 150)<br>s3: unbounded (need 150) | 4 / 4 / 3 | 4-6 | ok | 100% / 99% / 100% | 4 (4.2) | 46.2 | 300 (confirmed) | PASS |
| 14 Friendly Fire | ok | ok | s1: 300 ms (need 150)<br>s2: 900 ms (need 300) | 5 / 5 / 4 | 4-6 | ok | 100% / 100% / 100% | 2 (2.2) | 33.3 | 60 | PASS |
| 15 Noon | ok | ok | s1: 1225 ms (need 150)<br>s2: 1725 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 600 ms (need 300) | 4.5 / 5 / 5 | 4-6 | ok | 100% / 100% / 100% | 3 (4.3) | 40.7 | 60 | PASS |
| 16 Don't Look | ok | ok | no timed hazard | 4 / 6 / 3 | 5-8 | ok | 100% / 100% / 100% | 3 (4.5) | 35.8 | 300 (confirmed) | PASS |
| 17 Herding | ok | ok | no timed hazard | 5 / 5 / 6 | 5-8 | ok | 100% / 100% / 100% | 2 (3.2) | 37.8 | 300 (confirmed) | PASS |
| 18 Nervous Bridge | ok | ok | s1: unbounded (need 300)<br>s2: unbounded (need 150)<br>s3: 150 ms (need 150) | 6 / 6 / 7 | 5-8 | ok | 100% / 100% / 100% | 3 (1.8) | 57.7 | 300 (confirmed) | PASS |
| 19 Bold One | ok | ok | no timed hazard | 5 / 7 / 6 | 5-8 | ok | 100% / 98% / 98% | 2 (6.8) | 45.8 | 60 | PASS |
| 20 The Shepherd | ok | ok | s1: 150 ms (need 150)<br>s2: 600 ms (need 150) | 4 / 6 / 8 | 5-8 | ok | 100% / 100% / 98% | 2 (2.8) | 36.9 | 300 (confirmed) | PASS |
| 21 Visitor | ok | ok | s1: 600 ms (need 300)<br>s2: 600 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 150 ms (need 150) | 6 / 7 / 9.5 | 6-9 | ok | 100% / 100% / 98% | 3 (3.3) | 49.8 | 60 | PASS |
| 22 Use the Moth | ok | ok | s1: 600 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 300 ms (need 150)<br>s4: 150 ms (need 150) | 5.5 / 7 / 9 | 6-9 | ok | 97% / 100% / 77% | 4 (3.1) | 45.6 | 60 | PASS |
| 23 Flutter | ok | ok | s2: 300 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 1900 ms (need 150)<br>s5: 600 ms (need 150) | 5 / 5.5 / 16 | 6-9 | **FAIL** | 98% / 95% / 81% | 4 (6.1) | 48.9 | 300 (confirmed) | **FAIL** |
| 24 Harmless | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 4 / 4 / 6 | 6-9 | **FAIL** | 100% / 100% / 100% | 3 (2.2) | 34.9 | 300 (confirmed) | **FAIL** |
| 25 Swarm | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: unbounded (need 300) | 5 / 6 / 12 | 6-9 | ok | 100% / 99% / 89% | 4 (3.6) | 44.9 | 300 (confirmed) | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 23: deaths: medium bot median 5.5 deaths is below the target 6-9 (too easy)
- level 24: deaths: medium bot median 4 deaths is below the target 6-9 (too easy)
- level 10: monotonic: medium bot mean 3.76 deaths is easier than level 9 (4.43): drop 0.67, allowed 0.56
- level 24: monotonic: medium bot mean 4.13 deaths is easier than level 23 (9.02): drop 4.89, allowed 1.00

## Notes (not failures)

- level 2: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 5: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 9: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 11: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 13: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 13: medium bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 13: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 14: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 16: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 19: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 19: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 20: weak bot gave up (30 deaths on one screen) in 5 of 300 runs
- level 21: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 22: strong bot gave up (30 deaths on one screen) in 2 of 60 runs
- level 22: weak bot gave up (30 deaths on one screen) in 14 of 60 runs
- level 23: strong bot gave up (30 deaths on one screen) in 6 of 300 runs
- level 23: medium bot gave up (30 deaths on one screen) in 15 of 300 runs
- level 23: weak bot gave up (30 deaths on one screen) in 58 of 300 runs
- level 24: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 25: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 25: medium bot gave up (30 deaths on one screen) in 3 of 300 runs
- level 25: weak bot gave up (30 deaths on one screen) in 34 of 300 runs

Status: **FAIL** (24 of 26 levels pass).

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
| 21 | - | 7a49fc47beb52a4d | added (allowed) |
| 22 | - | a582c4fa272fcdbb | added (allowed) |
| 23 | - | c369806d6311fdfa | added (allowed) |
| 24 | - | 3ba4756fa1fae76b | added (allowed) |
| 25 | - | 214cec80b1313b0d | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
