# Bot CI results (run 53019098978, commit 64a5f7a)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (1.6) | 14.1 | 300 (confirmed) | PASS |
| 2 Loose Stone | ok | ok | s2: 300 ms (need 300) | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 2 (1.4) | 14.8 | 300 (confirmed) | PASS |
| 3 Domino | ok | ok | s1: 300 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 3 / 3 / 3 | 2-4 | ok | 100% / 100% / 100% | 3 (1.1) | 33.7 | 60 | PASS |
| 4 Trust Issues | ok | ok | s1: 150 ms (need 150)<br>s2: 300 ms (need 150)<br>s3: 150 ms (need 150) | 3 / 4 / 3 | 4-6 | ok | 100% / 100% / 100% | 3 (1.9) | 26.7 | 300 (confirmed) | PASS |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 1 (2.6) | 29.3 | 300 (confirmed) | PASS |
| 6 See-Through | ok | ok | no timed hazard | 4 / 5 / 5 | 5-7 | ok | 100% / 100% / 100% | 2 (2.9) | 29.3 | 300 (confirmed) | PASS |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 4 / 4 / 4 | 3-5 | ok | 100% / 100% / 100% | 1 (2.7) | 26.8 | 60 | PASS |
| 8 Crack and Fade | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 300 ms (need 150) | 3 / 4 / 5 | 3-5 | ok | 99% / 99% / 100% | 3 (2.8) | 32.4 | 300 (confirmed) | PASS |
| 9 Honest Ghost | ok | ok | no timed hazard | 5 / 4 / 5 | 3-5 | ok | 100% / 100% / 100% | 3 (3) | 27.6 | 60 | PASS |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | 5 / 5 / 3 | 3-5 | ok | 100% / 100% / 100% | 2 (4.2) | 34.1 | 300 (confirmed) | PASS |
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
| 21 Visitor | ok | ok | s1: 600 ms (need 300)<br>s2: 600 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 150 ms (need 150) | 5 / 7 / 10 | 6-9 | ok | 100% / 100% / 100% | 3 (3.3) | 50.3 | 60 | PASS |
| 22 Use the Moth | ok | ok | s1: 600 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 300 ms (need 150)<br>s4: 600 ms (need 150) | 5.5 / 7 / 6.5 | 6-9 | ok | 98% / 100% / 98% | 4 (2.8) | 45.9 | 60 | PASS |
| 23 Flutter | ok | ok | s2: 300 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 1900 ms (need 150)<br>s5: 600 ms (need 150) | 8 / 9 / 16 | 6-9 | ok | 100% / 99% / 100% | 5 (4.7) | 58.9 | 300 (confirmed) | PASS |
| 24 Harmless | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 5 / 6 / 6 | 6-9 | ok | 100% / 100% / 99% | 3 (2.5) | 41.7 | 300 (confirmed) | PASS |
| 25 Swarm | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: unbounded (need 300)<br>s4: unbounded (need 150) | 5 / 6 / 7 | 6-9 | ok | 100% / 99% / 100% | 4 (3.6) | 45.5 | 300 (confirmed) | PASS |
| 26 Backwards | ok | ok | s2: 150 ms (need 150)<br>s3: 300 ms (need 150)<br>s4: 450 ms (need 150)<br>s6: 600 ms (need 150) | 3 / 4 / 4 | 7-10 | **FAIL** | 100% / 100% / 100% | 8 (1.8) | 60.8 | 300 (confirmed) | **FAIL** |
| 27 Bounce | ok | ok | s4: 300 ms (need 150)<br>s5: 600 ms (need 300) | 7 / 7 / 5 | 7-10 | ok | 100% / 100% / 100% | 2 (2.6) | 47.6 | 300 (confirmed) | PASS |
| 28 Looking Glass | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s7: 2950 ms (need 300) | 6 / 7 / 7 | 7-10 | ok | 100% / 100% / 99% | 1 (1.9) | 66.4 | 300 (confirmed) | PASS |
| 29 Double Cross | ok | ok | s1: 300 ms (need 150)<br>s4: 600 ms (need 150) | 6 / 7 / 7 | 7-10 | ok | 100% / 100% / 100% | 3 (2.3) | 43.3 | 300 (confirmed) | PASS |
| 30 The Reflection | ok | ok | s1: 600 ms (need 300)<br>s3: 600 ms (need 150)<br>s4: 600 ms (need 150) | 7 / 8 / 6 | 7-10 | ok | 98% / 100% / 100% | 1 (4.3) | 47.2 | 60 | PASS |
| 31 Teeth | ok | ok | s1: 600 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 600 ms (need 150) | 10 / 9 / 9 | 8-12 | ok | 100% / 100% / 100% | 1 (3.7) | 46.7 | 60 | PASS |
| 32 Feed It | ok | ok | s1: 600 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 9 / 8.5 / 11 | 8-12 | ok | 100% / 100% / 100% | 3 (3.4) | 47.9 | 300 (confirmed) | PASS |
| 33 Night Garden | ok | ok | s2: unbounded (need 150)<br>s3: 1825 ms (need 150)<br>s4: 300 ms (need 150) | 13 / 11 / 13.5 | 8-12 | ok | 100% / 98% / 98% | 1 (4.5) | 59.2 | 60 | PASS |
| 34 Good Dog | ok | ok | s1: 150 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 600 ms (need 150)<br>s5: 300 ms (need 150)<br>s6: 150 ms (need 150)<br>s7: 150 ms (need 150) | 9 / 9 / 12 | 8-12 | ok | 98% / 98% / 98% | 4 (4.3) | 76 | 60 | PASS |
| 35 The Belly | ok | ok | s1: unbounded (need 150)<br>s2: unbounded (need 300)<br>s3: 150 ms (need 150)<br>s4: 300 ms (need 150)<br>s5: 300 ms (need 150)<br>s6: 1575 ms (need 150) | 9 / 10 / 9 | 8-12 | ok | 97% / 100% / 98% | 3 (3.5) | 64.9 | 60 | PASS |
| 36 Lights Out | ok | ok | s2: 600 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 600 ms (need 150)<br>s5: 600 ms (need 150)<br>s6: 450 ms (need 150) | 9 / 9 / 11 | 9-14 | ok | 100% / 100% / 98% | 3 (3.6) | 65.1 | 300 (confirmed) | PASS |
| 37 Memory | ok | ok | s1: 150 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 150 ms (need 150)<br>s5: 300 ms (need 150)<br>s6: 600 ms (need 150) | 12 / 10.5 / 11 | 9-14 | ok | 100% / 100% / 100% | 3 (3.9) | 66.9 | 60 | PASS |
| 38 Glow | ok | ok | s1: 2950 ms (need 150)<br>s2: unbounded (need 150)<br>s3: 3025 ms (need 150)<br>s4: unbounded (need 150)<br>s5: 1025 ms (need 150)<br>s6: 475 ms (need 150)<br>s7: 1075 ms (need 150)<br>s8: unbounded (need 150) | 11 / 10 / 12 | 9-14 | ok | 100% / 100% / 100% | 4 (2.7) | 92.6 | 60 | PASS |
| 39 False Night | ok | ok | s1: 150 ms (need 150)<br>s2: 300 ms (need 150)<br>s3: 300 ms (need 150)<br>s4: 300 ms (need 150)<br>s5: 600 ms (need 150) | 14 / 12 / 12 | 9-14 | ok | 99% / 99% / 100% | 4 (5.8) | 64.3 | 300 (confirmed) | PASS |
| 40 BOSS: The Lamp Eater | ok | ok | s1: unbounded (need 300)<br>s2: 1600 ms (need 150)<br>s3: unbounded (need 150)<br>s4: 1325 ms (need 150)<br>s5: 1625 ms (need 150) | 11 / 10 / 13 | 9-14 | ok | 100% / 100% / 98% | 4 (4.4) | 70.9 | 60 | PASS |
| 41 Sunrise | ok | ok | s1: 450 ms (need 300)<br>s2: 450 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 150 ms (need 150) | 12 / 11.5 / 13 | 10-16 | ok | 100% / 100% / 100% | 3 (3.8) | 53.9 | 60 | PASS |
| 42 No Rest | ok | ok | s1: 450 ms (need 150)<br>s2: 2000 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150)<br>s5: 150 ms (need 150)<br>s6: 450 ms (need 150) | 12 / 12.5 / 14.5 | 10-16 | ok | 100% / 100% / 97% | 6 (4.2) | 69.3 | 60 | PASS |
| 43 Overtaken | ok | ok | s1: 500 ms (need 300)<br>s2: 450 ms (need 150)<br>s3: 1225 ms (need 150)<br>s4: 450 ms (need 150)<br>s5: 450 ms (need 150)<br>s6: 600 ms (need 150) | 13.5 / 12 / 14 | 10-16 | ok | 100% / 100% / 100% | 2 (4.1) | 73.6 | 60 | PASS |
| 44 Snooze | ok | ok | s1: 450 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 450 ms (need 150)<br>s5: 150 ms (need 150) | 13 / 14 / 13 | 10-16 | ok | 100% / 98% / 98% | 4 (3.7) | 63.9 | 60 | PASS |
| 45 High Noon | ok | ok | s1: 450 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 600 ms (need 150)<br>s5: 600 ms (need 150) | 13.5 / 13 / 13 | 10-16 | ok | 100% / 100% / 100% | 1 (4.1) | 67.6 | 60 | PASS |
| 46 Old Friends | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s5: 450 ms (need 150)<br>s6: 150 ms (need 150)<br>s7: 150 ms (need 150)<br>s8: UNVERIFIED (need 150) | 15.5 / 14.5 / 13 | 12-20 | ok | 100% / 98% / 100% | 3 (5) | 94.5 | 60 | **FAIL** |
| 47 Bad Company | ok | ok | s1: 450 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 2325 ms (need 150)<br>s4: 450 ms (need 150)<br>s5: 450 ms (need 150)<br>s6: 450 ms (need 150)<br>s7: 450 ms (need 150)<br>s8: 600 ms (need 150) | 13 / 13.5 / 15 | 12-20 | ok | 100% / 100% / 100% | 5 (4) | 87.8 | 60 | PASS |
| 48 Everything You Learned Is Wrong | ok | ok | s1: 600 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 600 ms (need 150)<br>s5: 450 ms (need 150)<br>s6: 450 ms (need 150)<br>s7: 450 ms (need 150)<br>s8: 450 ms (need 150)<br>s9: 150 ms (need 150)<br>s10: 600 ms (need 150) | 16 / 15.5 / 16 | 12-20 | ok | 100% / 98% / 97% | 6 (3.8) | 104.6 | 60 | PASS |
| 49 Last Breath | ok | ok | s1: 150 ms (need 150)<br>s2: 1050 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 450 ms (need 150)<br>s5: 150 ms (need 150)<br>s6: 450 ms (need 150)<br>s7: 450 ms (need 150) | 19.5 / 16 / 17 | 12-20 | ok | 100% / 100% / 98% | 6 (3.7) | 96.1 | 60 | PASS |
| 50 The Devil's Shadow | ok | ok | s1: 600 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 450 ms (need 150)<br>s5: 450 ms (need 150)<br>s6: 450 ms (need 150)<br>s7: 450 ms (need 150) | 20 / 18 / 20 | 12-20 | ok | 100% / 100% / 100% | 5 (3.9) | 99.3 | 300 (confirmed) | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 26: deaths: medium bot median 4 deaths is below the target 7-10 (too easy)
- level 46: window: UNVERIFIED: no window result for screen 8
- level 24: monotonic: medium bot mean 6.48 deaths is easier than level 23 (10.10): drop 3.62, allowed 0.88
- level 26: monotonic: medium bot mean 4.17 deaths is easier than level 25 (6.93): drop 2.75, allowed 0.67
- level 38: monotonic: medium bot mean 10.48 deaths is easier than level 37 (12.43): drop 1.95, allowed 1.86

## Notes (not failures)

- level 2: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 5: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 8: strong bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 8: medium bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 10: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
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
- level 22: strong bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 22: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 23: medium bot gave up (30 deaths on one screen) in 3 of 300 runs
- level 23: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 24: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 24: weak bot gave up (30 deaths on one screen) in 3 of 300 runs
- level 25: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 25: medium bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 26: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 27: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 28: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 28: weak bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 29: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 30: strong bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 30: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 31: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 32: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 33: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 33: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 34: strong bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 34: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 34: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 35: strong bot gave up (30 deaths on one screen) in 2 of 60 runs
- level 35: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 36: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 36: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 36: weak bot gave up (30 deaths on one screen) in 5 of 300 runs
- level 37: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 39: strong bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 39: medium bot gave up (30 deaths on one screen) in 4 of 300 runs
- level 39: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 40: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 42: weak bot gave up (30 deaths on one screen) in 2 of 60 runs
- level 44: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 44: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 45: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 46: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 46: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 48: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 48: weak bot gave up (30 deaths on one screen) in 2 of 60 runs
- level 49: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 49: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 50: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 50: weak bot gave up (30 deaths on one screen) in 1 of 300 runs

Status: **FAIL** (49 of 51 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 41, 42, 43, 44, 45, 46, 47, 48, 49, 50

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 3aa04ec2414e3440 | 3aa04ec2414e3440 | identical |
| 2 | fe8f6d31e54bbac1 | fe8f6d31e54bbac1 | identical |
| 3 | fe5f03907ae33749 | fe5f03907ae33749 | identical |
| 4 | 5526568328c86afd | 5526568328c86afd | identical |
| 5 | bdcc9c45c6153135 | bdcc9c45c6153135 | identical |
| 6 | c3575fa5317c9a78 | c3575fa5317c9a78 | identical |
| 7 | 79497da90c4722a2 | 79497da90c4722a2 | identical |
| 8 | 3216422000967b6b | 3216422000967b6b | identical |
| 9 | 36141305b00a9710 | 36141305b00a9710 | identical |
| 10 | 6efb44d352f14edd | 6efb44d352f14edd | identical |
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
| 21 | 80457d5ce2fc16c6 | 80457d5ce2fc16c6 | identical |
| 22 | 3a32ca184f80378f | 3a32ca184f80378f | identical |
| 23 | fa19dbdeefcfe64b | fa19dbdeefcfe64b | identical |
| 24 | 70931907ca42fff6 | 70931907ca42fff6 | identical |
| 25 | c53e679c69ccd26f | c53e679c69ccd26f | identical |
| 26 | 3ede7719cee65f89 | 3ede7719cee65f89 | identical |
| 27 | dfffa7b9e1acee9d | dfffa7b9e1acee9d | identical |
| 28 | f361e67f39694c13 | f361e67f39694c13 | identical |
| 29 | d6ccfe2110560451 | d6ccfe2110560451 | identical |
| 30 | f0125d4b3a92fe28 | f0125d4b3a92fe28 | identical |
| 31 | 5ad0c545353f1639 | 5ad0c545353f1639 | identical |
| 32 | a3ec2bb9815d48ce | a3ec2bb9815d48ce | identical |
| 33 | ca7e031ffa97e78d | ca7e031ffa97e78d | identical |
| 34 | 753559c64aa6f6b6 | 753559c64aa6f6b6 | identical |
| 35 | ec7cafd3de15c5a9 | ec7cafd3de15c5a9 | identical |
| 36 | bf29dbf7ab381688 | bf29dbf7ab381688 | identical |
| 37 | a731c19d6b47c300 | a731c19d6b47c300 | identical |
| 38 | 14a32c00f132a272 | 14a32c00f132a272 | identical |
| 39 | 3fa68acf0994f31c | 3fa68acf0994f31c | identical |
| 40 | 5927acd2c15e7c0a | 5927acd2c15e7c0a | identical |
| 41 | 68f24ec85fe1c2ee | 055af558ad850cc0 | CHANGED (allowed) |
| 42 | 9a83fec21e020144 | a8a1a91985283d82 | CHANGED (allowed) |
| 43 | bd189968a97c7171 | e032ce1dff88cf5c | CHANGED (allowed) |
| 44 | 88a1ab40a8ddfaac | fd1e501dc44c26bc | CHANGED (allowed) |
| 45 | ade77fa5553a39ad | b4ffae998875faf6 | CHANGED (allowed) |
| 46 | ad99648cfaaa37f5 | ed963b31276c75ae | CHANGED (allowed) |
| 47 | c5a41a7da2de68ef | 092590796119e1cb | CHANGED (allowed) |
| 48 | 00899dc70cd7432e | 439dc4011e9d091a | CHANGED (allowed) |
| 49 | 62380c6a0928577c | 295bff8cf33ce2e5 | CHANGED (allowed) |
| 50 | 738ee892251a0c03 | 95af165bb8735270 | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
