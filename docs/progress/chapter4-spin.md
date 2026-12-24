# Chapter 4, mechanic 2 of 2: Spinning block (engine, solver, bots; no level data)

BASE_SHA: dfafd055086c76d64d87ee0e8a867e42d7128cd5
Changed levels: none

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Read the shadow code, decide how big this is, progress file | done | fc8d9a5 |
| 2 | Core: rotation, shadow corners, light clamp, compile, validate, draw | done | d6d5b07 |
| 3 | Bots and tools: human bot sees the angle, spin counts as timed | done | b03af59 |
| 4 | FINAL: unit tests, synthetic screen, CI | done (verify 51594676634) | 9a881ba, fix 5509755 |

## Step notes

### Geometry (step 1): a small addition, not a new shadow engine
- `buildBlockShadowPolygon` assumes an axis-aligned block only where it lists the four corners. The rest takes the two corners at the extreme angles seen from the light, which is the silhouette of any convex shape. So rotated corners are all it needs.
- The walk check, lamp shading, the solver's probes and the drawn shadow all call that function.
- Two other places assume upright blocks and need the same corners: the human bot's by-eye estimate (`tools/bots/mind.js`) and the block drawing.

### Defaults (DECIDE)
- Constant speed, no easing: a player can learn the rhythm, and it matches the lamps' sweep.
- One full turn in 6 s (`SPIN_PERIOD`), clockwise. A rectangle's silhouette repeats every half turn (3 s). Crossing a 400 px gap takes about 2.3 s, so one crossing sees most of one grow and shrink.
- Turns on the respawn clock, also while the walker waits, so the player can watch before pressing GO.
- The light is kept out of the whole circle the block sweeps (as a square), so it never depends on the angle and a corner never pushes the light.
- A spinning block has no other motion and no trap on it.

### Solver and bots (step 3)
- The solver needed no change: it places blocks with the game's `probeBlocks`, and `clockPeriod` (which now includes the half turn) picks the GO clocks it tries.
- The human bot sees each block's angle, extrapolates it like it does movement, and judges the shadow from the turned corners. It does not plan when to start around the spin.
- `spin` is a timed hazard for the window rule, so verify will measure it.

## Known issues to check in the final step
- A spin period that shares no common period of 24 s or less with a blink or gust on the same screen is rejected (for example 3 s with 4.4 s). Part C has to pick periods that fit.
- The eye-less spinning block has no tell of its own beyond visibly turning.

## Step 4 result
- Verify 51594676634 (commit bad0c34): 16 of 16 levels pass. The unit job (npm test, includes tests/spin.test.js, and npm run build) and the identity job passed. The run is marked failed only for the accepted 9 to 10 dip.
- One fix round: verify 51587910393 (9a881ba) failed the test "spin data is checked" on its ground-check data; fixed in 5509755.
- levels.js, chapters.js and level data were not touched. No level uses a spinning block yet, so how the bots play one on a real level is unmeasured (Part C).
- The two known issues above are not fixed here. They are constraints for Part C.
