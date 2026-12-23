# Bot CI results (run 51376497271, commit c8f45ef)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 1 / 1 / 1 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (1) | 13.2 | 300 (confirmed) | **FAIL** |
| 2 Loose Stone | ok | ok | s2: 0 ms (need 300) **TIGHT** | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 2 (1.4) | 14.8 | 300 (confirmed) | **FAIL** |
| 3 Domino | ok | ok | s1: 300 ms (need 300)<br>s2: 600 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 4 (0.9) | 29.6 | 300 (confirmed) | PASS |
| 4 Trust Issues | ok | ok | s2: 300 ms (need 150)<br>s3: 300 ms (need 150) | 2 / 2 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (1.1) | 21.7 | 300 (confirmed) | PASS |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 3 / 3 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (1.1) | 27.3 | 60 | PASS |
| 6 See-Through | ok | ok | no timed hazard | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 3 (1.2) | 24.1 | 300 (confirmed) | PASS |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 3 (1.5) | 27.6 | 300 (confirmed) | PASS |
| 8 Crack and Fade | ok | ok | s2: 300 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 300 ms (need 150) | 2 / 2 / 4 | 3-5 | **FAIL** | 100% / 100% / 100% | 1 (1.2) | 29.7 | 300 (confirmed) | **FAIL** |
| 9 Honest Ghost | ok | ok | no timed hazard | 4 / 4 / 3 | 3-5 | ok | 100% / 100% / 100% | 1 (1.5) | 26.6 | 300 (confirmed) | PASS |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | 3 / 3 / 2 | 3-5 | ok | 100% / 100% / 100% | 1 (1.5) | 27.7 | 300 (confirmed) | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 1: deaths: medium bot median 1 deaths is below the target 2-4 (too easy)
- level 2: window: screen 2: window 0 ms, needs 300 ms
- level 8: deaths: medium bot median 2 deaths is below the target 3-5 (too easy)

## Notes (not failures)

- level 2: strong bot gave up (30 deaths on one screen) in 1 of 300 runs
- level 5: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 9: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 10: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 1: saved route is stale, the full solver ran (run `npm run solve 1` and commit tests/routes)
- level 2: saved route is stale, the full solver ran (run `npm run solve 2` and commit tests/routes)
- level 3: saved route is stale, the full solver ran (run `npm run solve 3` and commit tests/routes)
- level 4: saved route is stale, the full solver ran (run `npm run solve 4` and commit tests/routes)
- level 5: saved route is stale, the full solver ran (run `npm run solve 5` and commit tests/routes)
- level 6: saved route is stale, the full solver ran (run `npm run solve 6` and commit tests/routes)
- level 7: saved route is stale, the full solver ran (run `npm run solve 7` and commit tests/routes)
- level 8: saved route is stale, the full solver ran (run `npm run solve 8` and commit tests/routes)
- level 9: saved route is stale, the full solver ran (run `npm run solve 9` and commit tests/routes)
- level 10: saved route is stale, the full solver ran (run `npm run solve 10` and commit tests/routes)

Status: **FAIL** (8 of 11 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 64e0b5ed263b4352 | 72552103727ef312 | CHANGED (allowed) |
| 2 | 08cace13bd6d2ef4 | e15eb7ae7dce0def | CHANGED (allowed) |
| 3 | 629fa4d31a955df4 | 48629f01e7c01ba2 | CHANGED (allowed) |
| 4 | c713574c5ac543ce | 9d72a5eea1491969 | CHANGED (allowed) |
| 5 | bf8ec058373b4b43 | a5d5bc6f5170f9b6 | CHANGED (allowed) |
| 6 | 7889e9d193582411 | eed736893e8749ad | CHANGED (allowed) |
| 7 | d30e00d0e7393269 | 882549a56047d692 | CHANGED (allowed) |
| 8 | 08370f6af740e577 | 00bd82fbd0d6ef3c | CHANGED (allowed) |
| 9 | bead69a166b233d8 | 112947655a7f3b3c | CHANGED (allowed) |
| 10 | 2335120a372f2c49 | 675eeeadc4bc3010 | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
