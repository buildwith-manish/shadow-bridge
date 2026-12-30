# Bot CI results (run 52716211844, commit 4887211)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 41 Sunrise | ok | ok | s1: 2000 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 2000 ms (need 150) | 0 / 0 / 0 | 10-16 | **FAIL** | 100% / 100% / 100% | 3 (0.2) | 24.3 | 300 (confirmed) | **FAIL** |
| 42 No Rest | ok | ok | s1: 425 ms (need 150)<br>s2: 2000 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 2000 ms (need 150) | 2 / 2 / 3 | 10-16 | **FAIL** | 100% / 100% / 99% | 3 (2.4) | 30.6 | 300 (confirmed) | **FAIL** |
| 43 Overtaken | ok | ok | s1: 500 ms (need 300)<br>s2: 600 ms (need 150)<br>s3: 1000 ms (need 150)<br>s4: 600 ms (need 150) | 0 / 0 / 0 | 10-16 | **FAIL** | 100% / 100% / 100% | 3 (0.3) | 22.6 | 300 (confirmed) | **FAIL** |
| 44 Snooze | ok | ok | s1: 2000 ms (need 150)<br>s2: 2000 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150)<br>s5: 2000 ms (need 150) | 0 / 0 / 0 | 10-16 | **FAIL** | 100% / 100% / 100% | 5 (0.1) | 31 | 300 (confirmed) | **FAIL** |
| 45 High Noon | ok | ok | s1: 2000 ms (need 150)<br>s2: 450 ms (need 150)<br>s3: 2000 ms (need 150)<br>s4: 600 ms (need 150)<br>s5: 2000 ms (need 150) | 5 / 5 / 5 | 10-16 | **FAIL** | 100% / 100% / 100% | 2 (3.8) | 44 | 300 (confirmed) | **FAIL** |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 41: deaths: medium bot median 0 deaths is below the target 10-16 (too easy)
- level 42: deaths: medium bot median 2 deaths is below the target 10-16 (too easy)
- level 43: deaths: medium bot median 0 deaths is below the target 10-16 (too easy)
- level 44: deaths: medium bot median 0 deaths is below the target 10-16 (too easy)
- level 45: deaths: medium bot median 5 deaths is below the target 10-16 (too easy)
- level 43: monotonic: medium bot mean 0.26 deaths is easier than level 42 (2.37): drop 2.11, allowed 0.50

## Notes (not failures)

- level 42: weak bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 45: medium bot gave up (30 deaths on one screen) in 1 of 300 runs

Status: **FAIL** (1 of 6 levels pass).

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
| 41 | - | 067973eda7d18ce8 | added (NOT ALLOWED) |
| 42 | - | f9dc198017d3d2ab | added (NOT ALLOWED) |
| 43 | - | d5065e66ae5ac89b | added (NOT ALLOWED) |
| 44 | - | dc6e6e57ecef02c6 | added (NOT ALLOWED) |
| 45 | - | 10966fe47348ee8d | added (NOT ALLOWED) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

**5 level(s) changed that are not in the "Changed levels" list.**
