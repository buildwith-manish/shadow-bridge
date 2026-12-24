# Bot CI results (run 51610634907, commit 5ba49c9)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16 Don't Look | ok | ok | no timed hazard | 30 / 30 / 0 | 5-8 | **FAIL** | 28% / 32% / 99% | 2 (24.5) | 54.2 | 300 (confirmed) | **FAIL** |
| 17 Herding | ok | ok | no timed hazard | 0 / 0 / 0 | 5-8 | **FAIL** | 100% / 100% / 100% | 3 (0) | 17.3 | 300 (confirmed) | **FAIL** |
| 18 Nervous Bridge | ok | ok | MISSING | 30 / 30 / 30 | 5-8 | **FAIL** | 2% / 3% / 1% | 3 (29.7) | 104.6 | 300 (confirmed) | **FAIL** |
| 19 Bold One | ok | ok | no timed hazard | 5 / 7 / 6 | 5-8 | ok | 100% / 98% / 98% | 2 (6.8) | 45.8 | 60 | PASS |
| 20 The Shepherd | ok | ok | s1: 150 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 0 ms (need 150) **TIGHT** | 0 / 1 / 28 | 5-8 | **FAIL** | 100% / 100% / 52% | 1 (1.4) | 19.5 | 300 (confirmed) | **FAIL** |
| 99 | ok | **MISSING** | no timed hazard | - | n/a | **MISSING** | - | - | - | - | **FAIL** |

## Failures

- level 16: deaths: medium bot median 30 deaths is above the target 5-8 (too hard)
- level 17: deaths: medium bot median 0 deaths is below the target 5-8 (too easy)
- level 18: window: no window result
- level 18: deaths: medium bot median 30 deaths is above the target 5-8 (too hard)
- level 20: window: screen 3: window 0 ms, needs 150 ms
- level 20: deaths: medium bot median 1 deaths is below the target 5-8 (too easy)
- level 99: softlock: no bot data
- level 99: deaths: no bot data
- level 17: monotonic: medium bot mean 0.05 deaths is easier than level 16 (24.61): drop 24.55, allowed 1.09
- level 19: monotonic: medium bot mean 8.28 deaths is easier than level 18 (30.29): drop 22.01, allowed 1.88
- level 20: monotonic: medium bot mean 1.47 deaths is easier than level 19 (8.28): drop 6.81, allowed 1.87

## Notes (not failures)

- level 16: strong bot gave up (30 deaths on one screen) in 216 of 300 runs
- level 16: medium bot gave up (30 deaths on one screen) in 205 of 300 runs
- level 16: weak bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 16: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 18: strong bot gave up (30 deaths on one screen) in 293 of 300 runs
- level 18: medium bot gave up (30 deaths on one screen) in 291 of 300 runs
- level 18: weak bot gave up (30 deaths on one screen) in 298 of 300 runs
- level 19: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 19: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 20: weak bot gave up (30 deaths on one screen) in 144 of 300 runs
- level 99: layout changed, no cached result and not in the `levels` input: NOT RUN

Status: **FAIL** (1 of 6 levels pass).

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
| 16 | - | 8f432bdc326da7bf | added (allowed) |
| 17 | - | 011c759a7861dc26 | added (allowed) |
| 18 | - | a873afe24a22f91d | added (allowed) |
| 19 | - | 037abb00c65fd19b | added (allowed) |
| 20 | - | e861b478658e13ac | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
