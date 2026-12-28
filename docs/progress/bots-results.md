# Bot CI results (run 52264098992, commit 8562614)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 34 Good Dog | ok | ok | s1: 0 ms (need 150) **TIGHT**<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 600 ms (need 150) | 10 / 10 / 8 | 8-12 | ok | 93% / 100% / 98% | 4 (6.2) | 58.4 | 60 | **FAIL** |
| 99 | ok | **MISSING** | no timed hazard | - | n/a | **MISSING** | - | - | - | - | **FAIL** |

## Failures

- level 34: window: screen 1: window 0 ms, needs 150 ms
- level 99: softlock: no bot data
- level 99: deaths: no bot data

## Notes (not failures)

- level 34: strong bot gave up (30 deaths on one screen) in 4 of 60 runs
- level 34: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 34: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 99: layout changed, no cached result and not in the `levels` input: NOT RUN

Status: **FAIL** (0 of 2 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 34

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
| 21 | 7a49fc47beb52a4d | 7a49fc47beb52a4d | identical |
| 22 | a582c4fa272fcdbb | a582c4fa272fcdbb | identical |
| 23 | fa19dbdeefcfe64b | fa19dbdeefcfe64b | identical |
| 24 | 70931907ca42fff6 | 70931907ca42fff6 | identical |
| 25 | 214cec80b1313b0d | 214cec80b1313b0d | identical |
| 26 | bfecf46398e978d7 | bfecf46398e978d7 | identical |
| 27 | dfffa7b9e1acee9d | dfffa7b9e1acee9d | identical |
| 28 | a952e703b69e35b4 | a952e703b69e35b4 | identical |
| 29 | d6ccfe2110560451 | d6ccfe2110560451 | identical |
| 30 | f0125d4b3a92fe28 | f0125d4b3a92fe28 | identical |
| 31 | 5ad0c545353f1639 | 5ad0c545353f1639 | identical |
| 32 | a3ec2bb9815d48ce | a3ec2bb9815d48ce | identical |
| 33 | ca7e031ffa97e78d | ca7e031ffa97e78d | identical |
| 34 | 6feb3c42e394d2fc | 5e325d3b9f8d7b28 | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
