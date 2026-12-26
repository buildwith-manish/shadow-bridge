# Bot CI results (run 51908617307, commit c577a80)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`. Also: the medium bot's mean deaths must not drop from one level to the next by more than noise (`tools/monotonic-check.js`).

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 Domino | ok | ok | s1: 300 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 3 / 3 / 3 | 2-4 | ok | 100% / 100% / 100% | 3 (1.1) | 33.7 | 60 | PASS |
| 4 Trust Issues | ok | ok | s1: 150 ms (need 150)<br>s2: 300 ms (need 150)<br>s3: 150 ms (need 150) | 3 / 4 / 3 | 4-6 | ok | 100% / 100% / 100% | 3 (1.9) | 26.7 | 300 (confirmed) | PASS |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 1 (2.6) | 29.3 | 300 (confirmed) | PASS |
| 6 See-Through | ok | ok | no timed hazard | 4 / 5 / 5 | 5-7 | ok | 100% / 100% / 100% | 2 (2.9) | 29.3 | 300 (confirmed) | PASS |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 4 / 4 / 4 | 3-5 | ok | 100% / 100% / 100% | 1 (2.7) | 26.8 | 60 | PASS |
| 8 Crack and Fade | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 300 ms (need 150) | 3 / 4 / 5 | 3-5 | ok | 99% / 99% / 100% | 3 (2.8) | 32.4 | 300 (confirmed) | PASS |
| 9 Honest Ghost | ok | ok | no timed hazard | 5 / 4 / 5 | 3-5 | ok | 100% / 100% / 100% | 3 (3) | 27.6 | 60 | PASS |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 2 (1.9) | 29 | 300 (confirmed) | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 10: monotonic: medium bot mean 3.76 deaths is easier than level 9 (6.20): drop 2.44, allowed 1.44

## Notes (not failures)

- level 5: weak bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 8: strong bot gave up (30 deaths on one screen) in 2 of 300 runs
- level 8: medium bot gave up (30 deaths on one screen) in 2 of 300 runs

Status: **FAIL** (9 of 9 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 7, 8, 9

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 3aa04ec2414e3440 | 3aa04ec2414e3440 | identical |
| 2 | fe8f6d31e54bbac1 | fe8f6d31e54bbac1 | identical |
| 3 | fe5f03907ae33749 | fe5f03907ae33749 | identical |
| 4 | 5526568328c86afd | 5526568328c86afd | identical |
| 5 | bdcc9c45c6153135 | bdcc9c45c6153135 | identical |
| 6 | c3575fa5317c9a78 | c3575fa5317c9a78 | identical |
| 7 | 882549a56047d692 | 79497da90c4722a2 | CHANGED (allowed) |
| 8 | a48ae4631de8d04a | 3216422000967b6b | CHANGED (allowed) |
| 9 | 112947655a7f3b3c | 36141305b00a9710 | CHANGED (allowed) |
| 10 | 5670d3d1e5a0146c | 5670d3d1e5a0146c | identical |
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
| 23 | c369806d6311fdfa | c369806d6311fdfa | identical |
| 24 | 70931907ca42fff6 | 70931907ca42fff6 | identical |
| 25 | 214cec80b1313b0d | 214cec80b1313b0d | identical |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
