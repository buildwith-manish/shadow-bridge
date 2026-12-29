# Bot CI results (run 52588800205, commit ef55cdf)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 38 Glow | ok | ok | s1: 2950 ms (need 150)<br>s2: unbounded (need 150)<br>s3: 3025 ms (need 150)<br>s4: unbounded (need 150)<br>s5: 1025 ms (need 150)<br>s6: 475 ms (need 150)<br>s7: 1075 ms (need 150)<br>s8: unbounded (need 150) | 11 / 10 / 12 | 9-14 | ok | 100% / 100% / 100% | 4 (2.7) | 92.6 | 60 | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

None.

## Notes (not failures)

None.

Status: **PASS** (2 of 2 levels pass).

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
| 25 | dd8df6d251c88ae3 | c53e679c69ccd26f | CHANGED (allowed) |
| 26 | bfecf46398e978d7 | 3ede7719cee65f89 | CHANGED (allowed) |
| 27 | dfffa7b9e1acee9d | dfffa7b9e1acee9d | identical |
| 28 | a952e703b69e35b4 | f361e67f39694c13 | CHANGED (allowed) |
| 29 | d6ccfe2110560451 | d6ccfe2110560451 | identical |
| 30 | f0125d4b3a92fe28 | f0125d4b3a92fe28 | identical |
| 31 | 5ad0c545353f1639 | 5ad0c545353f1639 | identical |
| 32 | a3ec2bb9815d48ce | a3ec2bb9815d48ce | identical |
| 33 | ca7e031ffa97e78d | ca7e031ffa97e78d | identical |
| 34 | 6feb3c42e394d2fc | 753559c64aa6f6b6 | CHANGED (allowed) |
| 35 | eb2a503f9118a5e4 | ec7cafd3de15c5a9 | CHANGED (allowed) |
| 36 | - | bf29dbf7ab381688 | added (allowed) |
| 37 | - | a731c19d6b47c300 | added (allowed) |
| 38 | - | 14a32c00f132a272 | added (allowed) |
| 39 | - | 3fa68acf0994f31c | added (allowed) |
| 40 | - | 5927acd2c15e7c0a | added (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
