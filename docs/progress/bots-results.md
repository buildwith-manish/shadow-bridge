# Bot CI results (run 51799218385, commit 753ba5b)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 2 / 2 / 2 | 5-7 | **FAIL** | 100% / 100% / 100% | 1 (1.6) | 14.1 | 300 (confirmed) | **FAIL** |
| 2 Loose Stone | ok | ok | s2: 300 ms (need 300) | 2 / 2 / 2 | 5-7 | **FAIL** | 100% / 100% / 100% | 2 (1.4) | 14.8 | 300 (confirmed) | **FAIL** |
| 3 Domino | ok | ok | s1: 300 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 2 / 2 / 2 | 5-7 | **FAIL** | 100% / 100% / 99% | 4 (1) | 31.3 | 300 (confirmed) | **FAIL** |
| 4 Trust Issues | ok | ok | s2: 150 ms (need 150)<br>s3: 300 ms (need 150) | 2 / 2 / 2 | 5-7 | **FAIL** | 100% / 100% / 100% | 3 (1) | 22.2 | 300 (confirmed) | **FAIL** |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 3 / 3 / 2 | 5-7 | **FAIL** | 100% / 100% / 100% | 1 (1.5) | 26.7 | 300 (confirmed) | **FAIL** |
| 6 See-Through | ok | ok | no timed hazard | 3 / 3 / 4 | 6-8 | **FAIL** | 100% / 100% / 100% | 2 (1.7) | 26.5 | 300 (confirmed) | **FAIL** |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 4 / 3 / 3 | 6-8 | **FAIL** | 100% / 100% / 100% | 1 (1.6) | 27.8 | 300 (confirmed) | **FAIL** |
| 8 Crack and Fade | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 2 / 3 / 4 | 6-8 | **FAIL** | 100% / 100% / 100% | 3 (1.3) | 30.4 | 300 (confirmed) | **FAIL** |
| 9 Honest Ghost | ok | ok | s3: 300 ms (need 150) | 3.5 / 4 / 4 | 6-8 | **FAIL** | 100% / 100% / 100% | 3 (1.8) | 27 | 300 (confirmed) | **FAIL** |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 300 ms (need 150)<br>s3: 300 ms (need 300) | 30 / 30 / 30 | 6-8 | **FAIL** | 5% / 1% / 0% | 2 (29.8) | 30.4 | 300 (confirmed) | **FAIL** |
| 11 Company | ok | ok | s2: 600 ms (need 300) | 5 / 6 / 5 | 7-9 | **FAIL** | 100% / 99% / 100% | 3 (4.3) | 36.1 | 300 (confirmed) | **FAIL** |
| 12 Blink | ok | ok | s1: 1900 ms (need 300)<br>s2: 325 ms (need 150)<br>s3: 550 ms (need 150) | 1 / 1 / 1 | 7-9 | **FAIL** | 100% / 100% / 99% | 2 (2.1) | 19.8 | 300 (confirmed) | **FAIL** |
| 13 Umbrella | ok | ok | s1: 650 ms (need 300)<br>s2: unbounded (need 150)<br>s3: unbounded (need 150) | 1 / 1 / 1 | 7-9 | **FAIL** | 100% / 100% / 100% | 1 (0.8) | 34.5 | 300 (confirmed) | **FAIL** |
| 14 Friendly Fire | ok | ok | s1: 300 ms (need 150)<br>s2: 900 ms (need 300) | 4 / 5 / 4 | 7-9 | **FAIL** | 100% / 100% / 100% | 2 (2.6) | 32.6 | 300 (confirmed) | **FAIL** |
| 15 Noon | ok | ok | s1: 200 ms (need 150)<br>s2: 0 ms (need 150) **TIGHT**<br>s3: 450 ms (need 150)<br>s4: 600 ms (need 300) | 2 / 2 / 2 | 7-9 | **FAIL** | 100% / 100% / 100% | 4 (1.4) | 33.1 | 300 (confirmed) | **FAIL** |
| 16 Don't Look | ok | ok | no timed hazard | 7 / 9 / 3 | 8-11 | ok | 100% / 100% / 100% | 3 (7.4) | 46.4 | 60 | PASS |
| 17 Herding | ok | ok | s3: 300 ms (need 150) | 31 / 31 / 31 | 8-11 | **FAIL** | 2% / 0% / 0% | 2 (28.5) | 109.9 | 300 (confirmed) | **FAIL** |
| 18 Nervous Bridge | ok | ok | s1: unbounded (need 300)<br>s2: unbounded (need 150)<br>s3: 150 ms (need 150) | 4 / 5 / 6 | 8-11 | **FAIL** | 100% / 100% / 100% | 5 (2) | 51 | 300 (confirmed) | **FAIL** |
| 19 Bold One | ok | ok | no timed hazard | 33 / 33 / 33 | 8-11 | **FAIL** | 1% / 9% / 3% | 3 (28.3) | 79.3 | 300 (confirmed) | **FAIL** |
| 20 The Shepherd | ok | ok | s1: 0 ms (need 150) **TIGHT**<br>s2: 600 ms (need 150) | 31 / 31 / 30 | 8-11 | **FAIL** | 0% / 0% / 0% | 2 (18.4) | 54.6 | 300 (confirmed) | **FAIL** |
| 21 Visitor | ok | ok | s1: 600 ms (need 300)<br>s2: 600 ms (need 150)<br>s3: 0 ms (need 150) **TIGHT**<br>s4: 150 ms (need 150) | 33 / 35 / 30 | 9-12 | **FAIL** | 5% / 3% / 0% | 3 (24.9) | 106.5 | 300 (confirmed) | **FAIL** |
| 22 Use the Moth | ok | ok | s1: 600 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 0 ms (need 150) **TIGHT**<br>s4: 150 ms (need 150) | 31 / 31 / 31 | 9-12 | **FAIL** | 1% / 1% / 0% | 3 (20.8) | 82 | 300 (confirmed) | **FAIL** |
| 23 Flutter | ok | ok | s2: 300 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 875 ms (need 150)<br>s5: 600 ms (need 150) | 12 / 15 / 32 | 9-12 | **FAIL** | 93% / 89% / 27% | 4 (7.2) | 88.3 | 300 (confirmed) | **FAIL** |
| 24 Harmless | ok | ok | s1: 600 ms (need 150)<br>s2: 0 ms (need 150) **TIGHT**<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 6 / 10.5 / 35 | 9-12 | ok | 97% / 85% / 3% | 3 (10.6) | 51.6 | 300 (confirmed) | **FAIL** |
| 25 Swarm | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: unbounded (need 300) | 35 / 34 / 30 | 9-12 | **FAIL** | 32% / 27% / 0% | 2 (16.2) | 111.7 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 1: deaths: medium bot median 2 deaths is below the target 5-7 (too easy)
- level 2: deaths: medium bot median 2 deaths is below the target 5-7 (too easy)
- level 3: deaths: medium bot median 2 deaths is below the target 5-7 (too easy)
- level 4: deaths: medium bot median 2 deaths is below the target 5-7 (too easy)
- level 5: deaths: medium bot median 3 deaths is below the target 5-7 (too easy)
- level 6: deaths: medium bot median 3 deaths is below the target 6-8 (too easy)
- level 7: deaths: medium bot median 3 deaths is below the target 6-8 (too easy)
- level 8: deaths: medium bot median 3 deaths is below the target 6-8 (too easy)
- level 9: deaths: medium bot median 4 deaths is below the target 6-8 (too easy)
- level 10: deaths: medium bot median 30 deaths is above the target 6-8 (too hard)
- level 11: deaths: medium bot median 6 deaths is below the target 7-9 (too easy)
- level 12: deaths: medium bot median 1 deaths is below the target 7-9 (too easy)
- level 13: deaths: medium bot median 1 deaths is below the target 7-9 (too easy)
- level 14: deaths: medium bot median 5 deaths is below the target 7-9 (too easy)
- level 15: window: screen 2: window 0 ms, needs 150 ms
- level 15: deaths: medium bot median 2 deaths is below the target 7-9 (too easy)
- level 17: deaths: medium bot median 31 deaths is above the target 8-11 (too hard)
- level 18: deaths: medium bot median 5 deaths is below the target 8-11 (too easy)
- level 19: deaths: medium bot median 33 deaths is above the target 8-11 (too hard)
- level 20: window: screen 1: window 0 ms, needs 150 ms
- level 20: deaths: medium bot median 31 deaths is above the target 8-11 (too hard)
- level 21: window: screen 3: window 0 ms, needs 150 ms
- level 21: deaths: medium bot median 35 deaths is above the target 9-12 (too hard)
- level 22: window: screen 3: window 0 ms, needs 150 ms
- level 22: deaths: medium bot median 31 deaths is above the target 9-12 (too hard)
- level 23: deaths: medium bot median 15 deaths is above the target 9-12 (too hard)
- level 24: window: screen 2: window 0 ms, needs 150 ms
- level 25: deaths: medium bot median 34 deaths is above the target 9-12 (too hard)
- level 4: monotonic: medium bot mean 2.19 deaths is easier than level 3 (2.98): drop 0.79, allowed 0.50
- level 11: monotonic: medium bot mean 8.23 deaths is easier than level 10 (29.94): drop 21.72, allowed 0.81
- level 12: monotonic: medium bot mean 2.29 deaths is easier than level 11 (8.23): drop 5.93, allowed 0.89
- level 13: monotonic: medium bot mean 1.74 deaths is easier than level 12 (2.29): drop 0.55, allowed 0.50
- level 15: monotonic: medium bot mean 2.94 deaths is easier than level 14 (5.06): drop 2.13, allowed 0.50
- level 18: monotonic: medium bot mean 5.38 deaths is easier than level 17 (33.78): drop 28.40, allowed 0.88
- level 22: monotonic: medium bot mean 33.83 deaths is easier than level 21 (36.12): drop 2.29, allowed 1.12
- level 23: monotonic: medium bot mean 17.21 deaths is easier than level 22 (33.83): drop 16.62, allowed 1.50
- level 24: monotonic: medium bot mean 13.79 deaths is easier than level 23 (17.21): drop 3.42, allowed 1.69

## Notes (not failures)

- level 2: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 3: weak bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 5: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 7: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 10: strong bot gave up (30 deaths on one screen) in 284 of 300 runs
- level 10: medium bot gave up (30 deaths on one screen) in 298 of 300 runs
- level 10: weak bot gave up (30 deaths on one screen) in 299 of 300 runs
- level 11: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: medium bot gave up (30 deaths on one screen) in 3 of 300 runs
- level 11: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 12: weak bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 16: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 17: strong bot gave up (30 deaths on one screen) in 295 of 300 runs
- level 17: medium bot gave up (30 deaths on one screen) in 299 of 300 runs
- level 17: weak bot gave up (30 deaths on one screen) in 300 of 300 runs
- level 19: strong bot gave up (30 deaths on one screen) in 298 of 300 runs
- level 19: medium bot gave up (30 deaths on one screen) in 274 of 300 runs
- level 19: weak bot gave up (30 deaths on one screen) in 292 of 300 runs
- level 20: strong bot gave up (30 deaths on one screen) in 299 of 300 runs
- level 20: medium bot gave up (30 deaths on one screen) in 299 of 300 runs
- level 20: weak bot gave up (30 deaths on one screen) in 299 of 300 runs
- level 20: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 21: strong bot gave up (30 deaths on one screen) in 286 of 300 runs
- level 21: medium bot gave up (30 deaths on one screen) in 292 of 300 runs
- level 21: weak bot gave up (30 deaths on one screen) in 300 of 300 runs
- level 21: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 22: strong bot gave up (30 deaths on one screen) in 296 of 300 runs
- level 22: medium bot gave up (30 deaths on one screen) in 296 of 300 runs
- level 22: weak bot gave up (30 deaths on one screen) in 300 of 300 runs
- level 23: strong bot gave up (30 deaths on one screen) in 22 of 300 runs
- level 23: medium bot gave up (30 deaths on one screen) in 32 of 300 runs
- level 23: weak bot gave up (30 deaths on one screen) in 219 of 300 runs
- level 24: strong bot gave up (30 deaths on one screen) in 10 of 300 runs
- level 24: medium bot gave up (30 deaths on one screen) in 44 of 300 runs
- level 24: weak bot gave up (30 deaths on one screen) in 291 of 300 runs
- level 25: strong bot gave up (30 deaths on one screen) in 203 of 300 runs
- level 25: medium bot gave up (30 deaths on one screen) in 218 of 300 runs
- level 25: weak bot gave up (30 deaths on one screen) in 300 of 300 runs
- level 25: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot

Status: **FAIL** (2 of 26 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 3aa04ec2414e3440 | 3aa04ec2414e3440 | identical |
| 2 | fe8f6d31e54bbac1 | fe8f6d31e54bbac1 | identical |
| 3 | fe5f03907ae33749 | fe5f03907ae33749 | identical |
| 4 | 2bae6c2445db5dc1 | 5f2e0a9ea3aa45f2 | CHANGED (allowed) |
| 5 | a5d5bc6f5170f9b6 | a5d5bc6f5170f9b6 | identical |
| 6 | 54f28fd4479e0fbc | 54f28fd4479e0fbc | identical |
| 7 | 882549a56047d692 | e505c1d2d813332e | CHANGED (allowed) |
| 8 | a48ae4631de8d04a | 9be67614f25871c9 | CHANGED (allowed) |
| 9 | 112947655a7f3b3c | 3c1166f48e39f199 | CHANGED (allowed) |
| 10 | 5670d3d1e5a0146c | d5c1c38143513a54 | CHANGED (allowed) |
| 11 | 8e2ac119662bb3c4 | 14e4799b006f8218 | CHANGED (allowed) |
| 12 | 6b2621b6c6506355 | df6a649ad03e4b3f | CHANGED (allowed) |
| 13 | f8f8df4ac9921371 | 23d8b231342a96c0 | CHANGED (allowed) |
| 14 | f5cba80e8cb9701e | f5cba80e8cb9701e | identical |
| 15 | 06c3ed379877eb4a | d8be88cfbf7dadb4 | CHANGED (allowed) |
| 16 | b8ebaecbf0088ebf | b60fcd1bbd9a4340 | CHANGED (allowed) |
| 17 | 8545361a0af1934a | b781b0326835d381 | CHANGED (allowed) |
| 18 | 1896c1074b946ae0 | eb991268913e0466 | CHANGED (allowed) |
| 19 | 037abb00c65fd19b | 8b59c461b88302eb | CHANGED (allowed) |
| 20 | 0bf6c1d503797659 | 4645a1a3ed347ed8 | CHANGED (allowed) |
| 21 | 7a49fc47beb52a4d | c722548fd7b81e7f | CHANGED (allowed) |
| 22 | a582c4fa272fcdbb | 130bd730964b7de9 | CHANGED (allowed) |
| 23 | c369806d6311fdfa | 0ef0f5ed9e760bd8 | CHANGED (allowed) |
| 24 | 3ba4756fa1fae76b | 415d8650a5ff28d7 | CHANGED (allowed) |
| 25 | 214cec80b1313b0d | cbd995b99ce428c0 | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
