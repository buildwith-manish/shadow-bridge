# Bot CI results (run 51405910164, commit f39ef03)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 11 Company | ok | ok | s2: 0 ms (need 300) **TIGHT** | 2 / 2 / 2 | 4-6 | **FAIL** | 100% / 100% / 100% | 2 (3.9) | 26.4 | 300 (confirmed) | **FAIL** |
| 12 Blink | ok | ok | s1: 1900 ms (need 300)<br>s2: 825 ms (need 150)<br>s3: 825 ms (need 150) | 30 / 30 / 30 | 4-6 | **FAIL** | 4% / 4% / 5% | 2 (28.5) | 135.4 | 300 (confirmed) | **FAIL** |
| 13 Umbrella | ok | ok | s1: unbounded (need 300)<br>s2: unbounded (need 150)<br>s3: unbounded (need 150) | 3 / 3 / 2 | 4-6 | **FAIL** | 100% / 99% / 100% | 4 (4) | 40.6 | 300 (confirmed) | **FAIL** |
| 14 Friendly Fire | ok | ok | s1: 150 ms (need 150)<br>s2: 2150 ms (need 300) | 0 / 0 / 0 | 4-6 | **FAIL** | 100% / 100% / 100% | 1 (0.1) | 17.9 | 300 (confirmed) | **FAIL** |
| 15 Noon | ok | ok | s1: 1700 ms (need 150)<br>s2: 2875 ms (need 150)<br>s3: 0 ms (need 150) **TIGHT**<br>s4: 0 ms (need 300) **TIGHT** | 9 / 8 / 6 | 4-6 | **FAIL** | 86% / 92% / 99% | 4 (4.2) | 43.8 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 11: window: screen 2: window 0 ms, needs 300 ms
- level 11: deaths: medium bot median 2 deaths is below the target 4-6 (too easy)
- level 12: deaths: medium bot median 30 deaths is above the target 4-6 (too hard)
- level 13: deaths: medium bot median 3 deaths is below the target 4-6 (too easy)
- level 14: deaths: medium bot median 0 deaths is below the target 4-6 (too easy)
- level 15: window: screen 3: window 0 ms, needs 150 ms; screen 4: window 0 ms, needs 300 ms
- level 15: deaths: medium bot median 8 deaths is above the target 4-6 (too hard)

## Notes (not failures)

- level 11: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 11: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 12: strong bot gave up (30 deaths on one screen) in 289 of 300 runs
- level 12: medium bot gave up (30 deaths on one screen) in 289 of 300 runs
- level 12: weak bot gave up (30 deaths on one screen) in 284 of 300 runs
- level 13: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 13: medium bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 13: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 15: strong bot gave up (30 deaths on one screen) in 43 of 300 runs
- level 15: medium bot gave up (30 deaths on one screen) in 25 of 300 runs
- level 15: weak bot gave up (30 deaths on one screen) in 4 of 300 runs
- level 15: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot

Status: **FAIL** (1 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 11, 12, 13, 14, 15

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
| 11 | - | 514ecbe4a85cdc7a | added (allowed) |
| 12 | - | c049a254fd1f6fca | added (allowed) |
| 13 | - | 3c0e463b01020de5 | added (allowed) |
| 14 | - | aa0a0e8db51111a0 | added (allowed) |
| 15 | - | 137ac0346ef2be7f | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
