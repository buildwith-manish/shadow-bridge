# Bot CI results (run 53102337560, commit a2041fc)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 46 Old Friends | ok | ok | s1: 600 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 2325 ms (need 150)<br>s4: 150 ms (need 150)<br>s5: 600 ms (need 150)<br>s6: 2325 ms (need 150) | 13 / 13 / 13 | 12-20 | ok | 100% / 97% / 100% | 3 (6.1) | 84 | 60 | PASS |
| 47 Bad Company | ok | ok | s1: 450 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 450 ms (need 150)<br>s5: 600 ms (need 150)<br>s6: 600 ms (need 150) | 13 / 14 / 14 | 12-20 | ok | 97% / 100% / 98% | 5 (5) | 81.5 | 60 | PASS |
| 48 Everything You Learned Is Wrong | ok | ok | s1: 600 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 600 ms (need 150)<br>s5: 600 ms (need 150)<br>s6: 600 ms (need 150) | 15.5 / 15 / 14.5 | 12-20 | ok | 100% / 100% / 100% | 6 (6.7) | 92.8 | 60 | PASS |
| 49 Last Breath | ok | ok | s1: 150 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150)<br>s5: 150 ms (need 150)<br>s6: 600 ms (need 150) | 15 / 14 / 15.5 | 12-20 | ok | 100% / 100% / 100% | 5 (3.5) | 76.2 | 60 | PASS |
| 50 The Devil's Shadow | ok | ok | s1: 600 ms (need 300)<br>s2: unbounded (need 150)<br>s3: 600 ms (need 150)<br>s4: 450 ms (need 150)<br>s5: unbounded (need 150)<br>s6: unbounded (need 150) | 15 / 16 / 17 | 12-20 | ok | 100% / 100% / 98% | 6 (3.9) | 89.2 | 60 | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

None.

## Notes (not failures)

- level 46: medium bot gave up (30 deaths on one screen) in 2 of 60 runs
- level 47: strong bot gave up (30 deaths on one screen) in 2 of 60 runs
- level 47: weak bot gave up (30 deaths on one screen) in 1 of 60 runs
- level 48: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 50: weak bot gave up (30 deaths on one screen) in 1 of 60 runs

Status: **PASS** (6 of 6 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 46, 47, 48, 49, 50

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
| 41 | 055af558ad850cc0 | 055af558ad850cc0 | identical |
| 42 | a8a1a91985283d82 | a8a1a91985283d82 | identical |
| 43 | e032ce1dff88cf5c | e032ce1dff88cf5c | identical |
| 44 | fd1e501dc44c26bc | fd1e501dc44c26bc | identical |
| 45 | b4ffae998875faf6 | b4ffae998875faf6 | identical |
| 46 | ed963b31276c75ae | acb70bc0bdf06b9a | CHANGED (allowed) |
| 47 | 092590796119e1cb | f2012e7ee9637aef | CHANGED (allowed) |
| 48 | 439dc4011e9d091a | 13bc69556bc03532 | CHANGED (allowed) |
| 49 | 295bff8cf33ce2e5 | a0c2837ed8da56d9 | CHANGED (allowed) |
| 50 | 95af165bb8735270 | 1021b367dd36a068 | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
