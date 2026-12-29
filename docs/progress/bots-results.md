# Bot CI results (run 52503680111, commit d772dc6)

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
| 25 Swarm | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: unbounded (need 300) | 3 / 4 / 6 | 6-9 | **FAIL** | 100% / 100% / 98% | 4 (2.2) | 38.7 | 60 | **FAIL** |
| 26 Backwards | ok | ok | s4: 0 ms (need 150) **TIGHT**<br>s5: 0 ms (need 150) **TIGHT**<br>s6: 600 ms (need 150) | 3.5 / 4 / 4 | 7-10 | **FAIL** | 100% / 100% / 100% | 7 (2.5) | 55.8 | 60 | **FAIL** |
| 27 Bounce | ok | ok | s4: 300 ms (need 150)<br>s5: 600 ms (need 300) | 6 / 6 / 5 | 7-10 | **FAIL** | 100% / 100% / 100% | 2 (2.3) | 45.7 | 60 | **FAIL** |
| 28 Looking Glass | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s7: 2950 ms (need 300) | 7 / 7 / 8.5 | 7-10 | ok | 100% / 100% / 100% | 1 (2.3) | 70.3 | 60 | PASS |
| 29 Double Cross | ok | ok | s1: 300 ms (need 150)<br>s4: 600 ms (need 150) | 6 / 6 / 6 | 7-10 | **FAIL** | 100% / 100% / 100% | 3 (2.2) | 41.4 | 60 | **FAIL** |
| 30 The Reflection | ok | ok | s1: 600 ms (need 300)<br>s3: 600 ms (need 150)<br>s4: 600 ms (need 150) | 7 / 8 / 6 | 7-10 | ok | 98% / 100% / 100% | 1 (4.3) | 47.2 | 60 | PASS |
| 31 Teeth | ok | ok | s1: 600 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 600 ms (need 150) | 10 / 9 / 9 | 8-12 | ok | 100% / 100% / 100% | 1 (3.7) | 46.7 | 60 | PASS |
| 32 Feed It | ok | ok | s1: 600 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 150 ms (need 150) | 8.5 / 8 / 10 | 8-12 | ok | 98% / 100% / 98% | 3 (3.6) | 46.4 | 60 | PASS |
| 33 Night Garden | ok | ok | s2: unbounded (need 150)<br>s3: 1825 ms (need 150)<br>s4: 300 ms (need 150) | 13 / 11 / 13.5 | 8-12 | ok | 100% / 98% / 98% | 1 (4.5) | 59.2 | 60 | PASS |
| 34 Good Dog | ok | ok | s1: 150 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 600 ms (need 150)<br>s5: 300 ms (need 150)<br>s6: 150 ms (need 150)<br>s7: 150 ms (need 150) | 6 / 7 / 8 | 8-12 | **FAIL** | 100% / 98% / 100% | 7 (3.6) | 69.5 | 60 | **FAIL** |
| 35 The Belly | ok | ok | s1: unbounded (need 150)<br>s2: unbounded (need 300)<br>s3: 150 ms (need 150)<br>s4: 300 ms (need 150)<br>s5: 1575 ms (need 150) | 7 / 8 / 9 | 8-12 | ok | 98% / 100% / 100% | 3 (3.5) | 54.6 | 60 | PASS |
| 36 Lights Out | ok | ok | s2: 600 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 600 ms (need 150)<br>s5: 600 ms (need 150)<br>s6: 450 ms (need 150) | 8.5 / 9 / 11 | 9-14 | ok | 100% / 100% / 100% | 3 (3.1) | 62.1 | 60 | PASS |
| 37 Memory | ok | ok | s1: 150 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 150 ms (need 150)<br>s5: 0 ms (need 150) **TIGHT**<br>s6: 600 ms (need 150) | 13 / 15.5 / 13 | 9-14 | **FAIL** | 88% / 87% / 83% | 5 (8.7) | 73.6 | 60 | **FAIL** |
| 38 Glow | ok | ok | MISSING | 39 / 37 / 39 | 9-14 | **FAIL** | 0% / 0% / 0% | 6 (30) | - | 60 | **FAIL** |
| 39 False Night | ok | ok | s1: 150 ms (need 150)<br>s2: 300 ms (need 150)<br>s3: 300 ms (need 150)<br>s4: 300 ms (need 150)<br>s5: 600 ms (need 150) | 14.5 / 14 / 12 | 9-14 | ok | 97% / 100% / 100% | 4 (6.6) | 71.2 | 60 | PASS |
| 40 BOSS: The Lamp Eater | ok | ok | s1: unbounded (need 300)<br>s2: 1600 ms (need 150)<br>s3: unbounded (need 150)<br>s4: 800 ms (need 150) | 7 / 7 / 8 | 9-14 | **FAIL** | 100% / 100% / 98% | 3 (3.5) | 48.3 | 60 | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 25: deaths: medium bot median 4 deaths is below the target 6-9 (too easy)
- level 26: window: screen 4: window 0 ms, needs 150 ms; screen 5: window 0 ms, needs 150 ms
- level 26: deaths: medium bot median 4 deaths is below the target 7-10 (too easy)
- level 27: deaths: medium bot median 6 deaths is below the target 7-10 (too easy)
- level 29: deaths: medium bot median 6 deaths is below the target 7-10 (too easy)
- level 34: deaths: medium bot median 7 deaths is below the target 8-12 (too easy)
- level 37: window: screen 5: window 0 ms, needs 150 ms
- level 37: deaths: medium bot median 15.5 deaths is above the target 9-14 (too hard)
- level 38: window: no window result
- level 38: deaths: medium bot median 37 deaths is above the target 9-14 (too hard)
- level 40: deaths: medium bot median 7 deaths is below the target 9-14 (too easy)
- level 24: monotonic: medium bot mean 6.48 deaths is easier than level 23 (10.10): drop 3.62, allowed 0.88
- level 25: monotonic: medium bot mean 4.70 deaths is easier than level 24 (6.48): drop 1.78, allowed 1.08
- level 34: monotonic: medium bot mean 8.48 deaths is easier than level 33 (12.72): drop 4.23, allowed 2.28
- level 39: monotonic: medium bot mean 15.05 deaths is easier than level 38 (37.12): drop 22.07, allowed 1.86
- level 40: monotonic: medium bot mean 9.03 deaths is easier than level 39 (15.05): drop 6.02, allowed 2.47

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
- level 25: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 27: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 30: strong bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 30: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 31: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 32: strong bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 32: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 33: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 33: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 34: medium bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 35: strong bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 37: strong bot gave up (30 deaths on one screen) in 7 of 60 runs
- level 37: medium bot gave up (30 deaths on one screen) in 8 of 60 runs
- level 37: weak bot gave up (30 deaths on one screen) in 10 of 60 runs
- level 38: strong bot gave up (30 deaths on one screen) in 60 of 60 runs
- level 38: medium bot gave up (30 deaths on one screen) in 60 of 60 runs
- level 38: weak bot gave up (30 deaths on one screen) in 60 of 60 runs
- level 39: strong bot gave up (30 deaths on one screen) in 2 of 60 runs
- level 39: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 40: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 25: saved route is stale, the full solver ran (run `npm run solve 25` and commit tests/routes)
- level 26: saved route is stale, the full solver ran (run `npm run solve 26` and commit tests/routes)
- level 28: saved route is stale, the full solver ran (run `npm run solve 28` and commit tests/routes)
- level 34: saved route is stale, the full solver ran (run `npm run solve 34` and commit tests/routes)
- level 35: saved route is stale, the full solver ran (run `npm run solve 35` and commit tests/routes)
- level 36: saved route is stale, the full solver ran (run `npm run solve 36` and commit tests/routes)
- level 37: saved route is stale, the full solver ran (run `npm run solve 37` and commit tests/routes)
- level 38: saved route is stale, the full solver ran (run `npm run solve 38` and commit tests/routes)
- level 39: saved route is stale, the full solver ran (run `npm run solve 39` and commit tests/routes)
- level 40: saved route is stale, the full solver ran (run `npm run solve 40` and commit tests/routes)

Status: **FAIL** (33 of 41 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 25, 26, 28, 34, 35, 36, 37, 38, 39, 40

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
| 25 | dd8df6d251c88ae3 | 893230af895e12cd | CHANGED (allowed) |
| 26 | bfecf46398e978d7 | 54ee0d7f4c77b9ae | CHANGED (allowed) |
| 27 | dfffa7b9e1acee9d | dfffa7b9e1acee9d | identical |
| 28 | a952e703b69e35b4 | f361e67f39694c13 | CHANGED (allowed) |
| 29 | d6ccfe2110560451 | d6ccfe2110560451 | identical |
| 30 | f0125d4b3a92fe28 | f0125d4b3a92fe28 | identical |
| 31 | 5ad0c545353f1639 | 5ad0c545353f1639 | identical |
| 32 | a3ec2bb9815d48ce | a3ec2bb9815d48ce | identical |
| 33 | ca7e031ffa97e78d | ca7e031ffa97e78d | identical |
| 34 | 6feb3c42e394d2fc | af5b078409f9dcb6 | CHANGED (allowed) |
| 35 | eb2a503f9118a5e4 | 18698f889064060c | CHANGED (allowed) |
| 36 | 69cea29316e18a97 | bf29dbf7ab381688 | CHANGED (allowed) |
| 37 | 8d08a00b7490ae51 | e74f92e81c026982 | CHANGED (allowed) |
| 38 | 81cd0e5497c1a83b | be05c0f452d53377 | CHANGED (allowed) |
| 39 | 863b51b697e41dd4 | 3fa68acf0994f31c | CHANGED (allowed) |
| 40 | 7148c5acb550d0c6 | a2222fa4a525780a | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
