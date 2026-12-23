# Bot CI results (run 51390177819, commit 76fbc8a)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First Cast | ok | ok | no timed hazard | 1 / 1 / 1 | 2-4 | **FAIL** | 100% / 100% / 100% | 2 (1.1) | 13.6 | 300 (confirmed) | **FAIL** |
| 2 Loose Stone | ok | ok | s2: 0 ms (need 300) **TIGHT** | 1 / 1 / 1 | 2-4 | **FAIL** | 100% / 100% / 100% | 1 (1.3) | 12.9 | 300 (confirmed) | **FAIL** |
| 3 Domino | ok | ok | s1: 300 ms (need 300)<br>s2: 150 ms (need 150)<br>s3: 150 ms (need 150)<br>s4: 150 ms (need 150) | 3 / 3 / 3 | 2-4 | ok | 100% / 100% / 100% | 3 (1.1) | 33.7 | 60 | PASS |
| 4 Trust Issues | ok | ok | s2: 300 ms (need 150)<br>s3: 300 ms (need 150) | 3 / 3 / 3 | 2-4 | ok | 100% / 100% / 100% | 1 (1.3) | 23.4 | 60 | PASS |
| 5 Rockfall Hall | ok | ok | s1: 600 ms (need 150)<br>s2: 150 ms (need 150)<br>s3: 600 ms (need 150) | 3 / 3 / 2 | 2-4 | ok | 100% / 100% / 100% | 1 (1.1) | 27.3 | 60 | PASS |
| 6 See-Through | ok | ok | no timed hazard | 3 / 4 / 4 | 3-5 | ok | 100% / 100% / 100% | 3 (1.7) | 27.2 | 60 | PASS |
| 7 Late Liar | ok | ok | s2: 600 ms (need 300)<br>s3: 600 ms (need 150) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 3 (1.5) | 27.6 | 300 (confirmed) | PASS |
| 8 Crack and Fade | ok | ok | s2: 150 ms (need 150)<br>s3: 600 ms (need 150)<br>s4: 300 ms (need 150) | 2 / 3 / 4 | 3-5 | ok | 100% / 100% / 100% | 3 (1.3) | 31.4 | 300 (confirmed) | PASS |
| 9 Honest Ghost | ok | ok | no timed hazard | 4 / 4 / 3 | 3-5 | ok | 100% / 100% / 100% | 1 (1.5) | 26.6 | 300 (confirmed) | PASS |
| 10 The Mimic | ok | ok | s1: 300 ms (need 150)<br>s2: 600 ms (need 150)<br>s3: 300 ms (need 300) | 3 / 3 / 3 | 3-5 | ok | 100% / 100% / 100% | 2 (1.9) | 29 | 300 (confirmed) | PASS |
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

- level 1: deaths: medium bot median 1 deaths is below the target 2-4 (too easy)
- level 2: window: screen 2: window 0 ms, needs 300 ms
- level 2: deaths: medium bot median 1 deaths is below the target 2-4 (too easy)

## Notes (not failures)

- level 5: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot
- level 9: strong bot (30 ms) has MORE median deaths than the weak bot (250 ms): check the bot

Status: **FAIL** (9 of 11 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 64e0b5ed263b4352 | 9dfd67f8199f34d3 | CHANGED (allowed) |
| 2 | 08cace13bd6d2ef4 | 9c5bf28583519ce0 | CHANGED (allowed) |
| 3 | 629fa4d31a955df4 | fe5f03907ae33749 | CHANGED (allowed) |
| 4 | c713574c5ac543ce | 2bae6c2445db5dc1 | CHANGED (allowed) |
| 5 | bf8ec058373b4b43 | a5d5bc6f5170f9b6 | CHANGED (allowed) |
| 6 | 7889e9d193582411 | 54f28fd4479e0fbc | CHANGED (allowed) |
| 7 | d30e00d0e7393269 | 882549a56047d692 | CHANGED (allowed) |
| 8 | 08370f6af740e577 | a48ae4631de8d04a | CHANGED (allowed) |
| 9 | bead69a166b233d8 | 112947655a7f3b3c | CHANGED (allowed) |
| 10 | 2335120a372f2c49 | 5670d3d1e5a0146c | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
