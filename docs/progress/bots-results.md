# Bot CI results (run 51326919724, commit 0f048b1)

Bots: strong / medium / weak = the human-like bot with a 30 / 80 / 250 ms reaction delay, through the same `step()` as the game. 60 runs each; levels that fail a bot rule or sit within 1 death of a limit are rerun with 300 runs (3 shards, own seed ranges) and the 300-run numbers replace the 60-run ones. Rules: solvable (solver), no soft-lock (any bot), safe timing window >= 150 ms (>= 300 ms where a hazard first appears), medium-bot median deaths inside the LEVELS.md chapter target. See `tools/level-rules.js`.

| Level | Solvable | Soft-lock | Safe window | Median deaths (strong / medium / weak) | Target | Deaths rule | Clear % (strong / medium / weak) | Worst screen (medium, mean deaths) | Median time (s) | Runs | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 99 Dev Corridor | ok | ok | no timed hazard | 0 / 0 / 0 | n/a | n/a | 100% / 100% / 100% | 2 (0.1) | 17.7 | 60 | PASS |

## Failures

None.

## Notes (not failures)

None.

Status: **PASS** (1 of 1 levels pass).

### Level identity (layout hash at BASE_SHA vs HEAD)

Allowed to change: 1, 2, 3, 4, 5

| Level | Base | HEAD | Result |
|---|---|---|---|
| 1 | 7c900c56ae00bbc5 | 64e0b5ed263b4352 | CHANGED (allowed) |
| 2 | bd9b1a310d5dc535 | 08cace13bd6d2ef4 | CHANGED (allowed) |
| 3 | 0b9d14cf241c8bc5 | 629fa4d31a955df4 | CHANGED (allowed) |
| 4 | 677af0f2fa4a31ab | c713574c5ac543ce | CHANGED (allowed) |
| 5 | 0b118d69cad93bab | bf8ec058373b4b43 | CHANGED (allowed) |
| 99 | 37bbc364960df4fc | 37bbc364960df4fc | identical |

Every level that was not meant to change has the same layout hash.
