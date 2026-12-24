# Bot CI results (run 51579618354, commit 5f305d1)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (1.6) | 14.1 | 300 (confirmed) | PASS |
| 2 | ok | **MISSING** | s2: 300 ms (need 300) | - | 2-4 | **MISSING** | - | - | - | - | **FAIL** |
| 3 | ok | **MISSING** | s1: 300 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | - | 2-4 | **MISSING** | - | - | - | - | **FAIL** |
| 4 | ok | **MISSING** | s2: 300 ms (need 150)<br>s3: 300 ms (need 150) | - | 2-4 | **MISSING** | - | - | - | - | **FAIL** |
| 5 | ok | **MISSING** | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | - | 2-4 | **MISSING** | - | - | - | - | **FAIL** |
| 6 | ok | **MISSING** | no timed hazard | - | 3-5 | **MISSING** | - | - | - | - | **FAIL** |
| 7 | ok | **MISSING** | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | - | 3-5 | **MISSING** | - | - | - | - | **FAIL** |
| 8 | ok | **MISSING** | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 300 ms (need 150) | - | 3-5 | **MISSING** | - | - | - | - | **FAIL** |
| 9 | ok | **MISSING** | no timed hazard | - | 3-5 | **MISSING** | - | - | - | - | **FAIL** |
| 10 | ok | **MISSING** | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | - | 3-5 | **MISSING** | - | - | - | - | **FAIL** |
| 11 Company | ok | ok | s2: 600 ms (need 300) | 4 / 4 / 3 | 4-6 | ok | 100% / 100% / 100% | 2 (4) | 29.8 | 300 (confirmed) | PASS |
| 12 Blink | ok | ok | s1: 1900 ms (need 300)<br>s2: 400 ms (need 150)<br>s3: 550 ms (need 150) | 4 / 4 / 4 | 4-6 | ok | 100% / 100% / 100% | 3 (3.6) | 34.8 | 300 (confirmed) | PASS |
| 13 Umbrella | ok | ok | s1: 650 ms (need 300)<br>s2: unbounded (need 150)<br>s3: unbounded (need 150) | 4 / 4 / 3 | 4-6 | ok | 100% / 99% / 100% | 4 (4.2) | 46.2 | 300 (confirmed) | PASS |
| 14 Friendly Fire | ok | ok | s1: 300 ms (need 150)<br>s2: 900 ms (need 300) | 5 / 5 / 4 | 4-6 | ok | 100% / 100% / 100% | 2 (2.2) | 33.3 | 60 | PASS |
| 15 Noon | ok | ok | s1: 1225 ms (need 150)<br>s2: 1725 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 600 ms (need 300) | 4.5 / 5 / 5 | 4-6 | ok | 100% / 100% / 100% | 3 (4.3) | 40.7 | 60 | PASS |
| 99 | ok | **MISSING** | no timed hazard | - | n/a | **MISSING** | - | - | - | - | **FAIL** |

## Failures

- level 2: softlock: no bot data
- level 2: deaths: no bot data
- level 3: softlock: no bot data
- level 3: deaths: no bot data
- level 4: softlock: no bot data
- level 4: deaths: no bot data
- level 5: softlock: no bot data
- level 5: deaths: no bot data
- level 6: softlock: no bot data
- level 6: deaths: no bot data
- level 7: softlock: no bot data
- level 7: deaths: no bot data
- level 8: softlock: no bot data
- level 8: deaths: no bot data
- level 9: softlock: no bot data
- level 9: deaths: no bot data
- level 10: softlock: no bot data
- level 10: deaths: no bot data
- level 99: softlock: no bot data
- level 99: deaths: no bot data

## Notes (not failures)

- level 11: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 13: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 13: medium bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 13: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 14: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 2: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 3: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 4: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 5: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 6: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 7: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 8: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 9: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 10: layout changed, no cached result and not in the `levels` input: NOT RUN
- level 99: layout changed, no cached result and not in the `levels` input: NOT RUN

Status: **FAIL** (6 of 16 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 1, 11, 12, 13, 14, 15

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 9dfd67f8199f34d3 | 3aa04ec2414e3440 | CHANGED (allowed) |
| 2 | fe8f6d31e54bbac1 | fe8f6d31e54bbac1 | identical |
| 3 | fe5f03907ae33749 | fe5f03907ae33749 | identical |
| 4 | 2bae6c2445db5dc1 | 2bae6c2445db5dc1 | identical |
| 5 | a5d5bc6f5170f9b6 | a5d5bc6f5170f9b6 | identical |
| 6 | 54f28fd4479e0fbc | 54f28fd4479e0fbc | identical |
| 7 | 882549a56047d692 | 882549a56047d692 | identical |
| 8 | a48ae4631de8d04a | a48ae4631de8d04a | identical |
| 9 | 112947655a7f3b3c | 112947655a7f3b3c | identical |
| 10 | 5670d3d1e5a0146c | 5670d3d1e5a0146c | identical |
| 11 | a85ca290ff3c31d8 | 8e2ac119662bb3c4 | CHANGED (allowed) |
| 12 | ff01946452c43603 | 6b2621b6c6506355 | CHANGED (allowed) |
| 13 | d91e4c49bed79be5 | f8f8df4ac9921371 | CHANGED (allowed) |
| 14 | b15d589962b9d51f | f5cba80e8cb9701e | CHANGED (allowed) |
| 15 | 345670dd766cfe63 | 06c3ed379877eb4a | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
