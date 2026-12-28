# Bot CI results (run 52365509031, commit 9636dee)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 36 Lights Out | ok | ok | s2: 600 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 450 ms (need 150) | 6 / 6 / 7 | 9-14 | **FAIL** | 100% / 100% / 99% | 3 (3.6) | 39.3 | 300 (confirmed) | **FAIL** |
| 37 Memory | ok | ok | s1: 150 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 450 ms (need 150)<br>s4: 150 ms (need 150) | 7 / 7 / 7 | 9-14 | **FAIL** | 100% / 100% / 100% | 2 (3.5) | 43.4 | 300 (confirmed) | **FAIL** |
| 38 Glow | ok | ok | s2: 600 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 600 ms (need 150) | 2 / 2 / 2 | 9-14 | **FAIL** | 100% / 100% / 100% | 2 (1.3) | 29.3 | 300 (confirmed) | **FAIL** |
| 39 False Night | ok | ok | s1: 150 ms (need 150)<br>s2: 300 ms (need 150)<br>s3: 300 ms (need 150)<br>s4: 300 ms (need 150)<br>s5: 600 ms (need 150) | 12 / 12 / 11 | 9-14 | ok | 100% / 100% / 100% | 4 (4.5) | 64.7 | 60 | PASS |
| 40 BOSS: The Lamp Eater | ok | ok | s1: unbounded (need 300)<br>s2: 1600 ms (need 150)<br>s3: unbounded (need 150) | 5 / 6 / 6 | 9-14 | **FAIL** | 98% / 98% / 98% | 3 (5.4) | 37.5 | 300 (confirmed) | **FAIL** |
| 99 | ok | **MISSING** | no timed hazard | - | n/a | **MISSING** | - | - | - | - | **FAIL** |

## Failures

- level 36: deaths: medium bot median 6 deaths is below the target 9-14 (too easy)
- level 37: deaths: medium bot median 7 deaths is below the target 9-14 (too easy)
- level 38: deaths: medium bot median 2 deaths is below the target 9-14 (too easy)
- level 40: deaths: medium bot median 6 deaths is below the target 9-14 (too easy)
- level 99: softlock: no bot data
- level 99: deaths: no bot data
- level 38: monotonic: medium bot mean 2.64 deaths is easier than level 37 (8.06): drop 5.43, allowed 0.50
- level 40: monotonic: medium bot mean 8.77 deaths is easier than level 39 (12.97): drop 4.20, allowed 1.69

## Notes (not failures)

- level 36: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 36: medium bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 36: weak bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 37: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 39: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 40: strong bot gave up (30 deaths on one screen) in 5 of 300 runs
- level 40: medium bot gave up (30 deaths on one screen) in 7 of 300 runs
- level 40: weak bot gave up (30 deaths on one screen) in 5 of 300 runs
- level 99: layout changed, no cached result and not in the `levels` input: NOT RUN

Status: **FAIL** (1 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 36, 37, 38, 39, 40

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
| 25 | dd8df6d251c88ae3 | dd8df6d251c88ae3 | identical |
| 26 | bfecf46398e978d7 | bfecf46398e978d7 | identical |
| 27 | dfffa7b9e1acee9d | dfffa7b9e1acee9d | identical |
| 28 | a952e703b69e35b4 | a952e703b69e35b4 | identical |
| 29 | d6ccfe2110560451 | d6ccfe2110560451 | identical |
| 30 | f0125d4b3a92fe28 | f0125d4b3a92fe28 | identical |
| 31 | 5ad0c545353f1639 | 5ad0c545353f1639 | identical |
| 32 | a3ec2bb9815d48ce | a3ec2bb9815d48ce | identical |
| 33 | ca7e031ffa97e78d | ca7e031ffa97e78d | identical |
| 34 | 6feb3c42e394d2fc | 6feb3c42e394d2fc | identical |
| 35 | eb2a503f9118a5e4 | eb2a503f9118a5e4 | identical |
| 36 | - | 69cea29316e18a97 | added (allowed) |
| 37 | - | 8d08a00b7490ae51 | added (allowed) |
| 38 | - | 81cd0e5497c1a83b | added (allowed) |
| 39 | - | 863b51b697e41dd4 | added (allowed) |
| 40 | - | 7148c5acb550d0c6 | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
