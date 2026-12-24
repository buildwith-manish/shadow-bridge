# Bot CI results (run 51516047426, commit e8de85f)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 1 / 1 / 1 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (1.1) | 13.6 | 300 (confirmed) | **FAIL** |
| 2 Loose Stone | ok | ok | s2: 300 ms (need 300) | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 2 (1.4) | 14.8 | 300 (confirmed) | PASS |
| 3 Domino | ok | ok | s1: 300 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 3 / 3 / 3 | 2-4 | ok | 100% / 100% / 100% | 3 (1.1) | 33.7 | 60 | PASS |
| 4 Trust Issues | ok | ok | s2: 300 ms (need 150)<br>s3: 300 ms (need 150) | 3 / 3 / 3 | 2-4 | ok | 100% / 100% / 100% | 1 (1.3) | 23.4 | 60 | PASS |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 3 / 3 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (1.1) | 27.3 | 60 | PASS |
| 6 See-Through | ok | ok | no timed hazard | 3 / 4 / 4 | 3-5 | ok | 100% / 100% / 100% | 3 (1.7) | 27.2 | 60 | PASS |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 3 (1.5) | 27.6 | 300 (confirmed) | PASS |
| 8 Crack and Fade | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 300 ms (need 150) | 2 / 3 / 4 | 3-5 | ok | 100% / 100% / 100% | 3 (1.3) | 31.4 | 300 (confirmed) | PASS |
| 9 Honest Ghost | ok | ok | no timed hazard | 4 / 4 / 3 | 3-5 | ok | 100% / 100% / 100% | 1 (1.5) | 26.6 | 300 (confirmed) | PASS |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 2 (1.9) | 29 | 300 (confirmed) | PASS |
| 11 Company | ok | ok | s2: 600 ms (need 300) | 2 / 2 / 2 | 4-6 | **FAIL** | 100% / 100% / 100% | 2 (3.9) | 26.4 | 300 (confirmed) | **FAIL** |
| 12 Blink | ok | ok | s1: 1900 ms (need 300)<br>s2: 525 ms (need 150)<br>s3: 525 ms (need 150) | 2 / 2 / 2 | 4-6 | **FAIL** | 100% / 100% / 100% | 3 (1.3) | 32.6 | 300 (confirmed) | **FAIL** |
| 13 Umbrella | ok | ok | s1: unbounded (need 300)<br>s2: unbounded (need 150)<br>s3: unbounded (need 150) | 2.5 / 3 / 2 | 4-6 | **FAIL** | 100% / 99% / 100% | 4 (4) | 40.9 | 300 (confirmed) | **FAIL** |
| 14 Friendly Fire | ok | ok | s1: 600 ms (need 150)<br>s2: 1800 ms (need 300) | 0 / 0 / 0 | 4-6 | **FAIL** | 100% / 100% / 100% | 2 (0.2) | 18.1 | 300 (confirmed) | **FAIL** |
| 15 Noon | ok | ok | s1: 1700 ms (need 150)<br>s2: 2875 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 600 ms (need 300) | 3 / 4 / 2.5 | 4-6 | ok | 98% / 100% / 100% | 3 (4) | 36.8 | 60 | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 1: deaths: medium bot median 1 deaths is below the target 2-4 (too easy)
- level 11: deaths: medium bot median 2 deaths is below the target 4-6 (too easy)
- level 12: deaths: medium bot median 2 deaths is below the target 4-6 (too easy)
- level 13: deaths: medium bot median 3 deaths is below the target 4-6 (too easy)
- level 14: deaths: medium bot median 0 deaths is below the target 4-6 (too easy)
- level 10: monotonic: medium bot mean 3.76 deaths is easier than level 9 (4.43): drop 0.67, allowed 0.56
- level 12: monotonic: medium bot mean 2.08 deaths is easier than level 11 (3.95): drop 1.87, allowed 0.59
- level 14: monotonic: medium bot mean 0.31 deaths is easier than level 13 (4.09): drop 3.78, allowed 0.59

## Notes (not failures)

- level 2: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 5: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 9: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 11: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 13: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 13: medium bot gave up (30 deaths on one screen) in 3 of 300 runs
- level 13: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 15: strong bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 15: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot

Status: **FAIL** (11 of 16 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: none

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 9dfd67f8199f34d3 | 9dfd67f8199f34d3 | identical |
| 2 | fe8f6d31e54bbac1 | fe8f6d31e54bbac1 | identical |
| 3 | fe5f03907ae33749 | fe5f03907ae33749 | identical |
| 4 | 2bae6c2445db5dc1 | 2bae6c2445db5dc1 | identical |
| 5 | a5d5bc6f5170f9b6 | a5d5bc6f5170f9b6 | identical |
| 6 | 54f28fd4479e0fbc | 54f28fd4479e0fbc | identical |
| 7 | 882549a56047d692 | 882549a56047d692 | identical |
| 8 | a48ae4631de8d04a | a48ae4631de8d04a | identical |
| 9 | 112947655a7f3b3c | 112947655a7f3b3c | identical |
| 10 | 5670d3d1e5a0146c | 5670d3d1e5a0146c | identical |
| 11 | a85ca290ff3c31d8 | a85ca290ff3c31d8 | identical |
| 12 | ff01946452c43603 | ff01946452c43603 | identical |
| 13 | d91e4c49bed79be5 | d91e4c49bed79be5 | identical |
| 14 | b15d589962b9d51f | b15d589962b9d51f | identical |
| 15 | 345670dd766cfe63 | 345670dd766cfe63 | identical |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
