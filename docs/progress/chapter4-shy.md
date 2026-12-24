# Chapter 4, mechanic 1 of 2: Shy stone (engine, solver, bots; no level data)

BASE_SHA: 4e6de366e7da8bfb7bebaca84643d636b520c534
Changed levels: none

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Read solver and block motion, confirm the framing, progress file | done | f7d44bc |
| 2 | Core: shy / bold stone, compile, validate, eye tell | done | 4cb3014 |
| 3 | Solver and test helpers | done | this commit |
| 4 | FINAL: tests, CI | done (verify 51581977045) | 1096ce6 (tested) |

## Step notes

### Framing check (step 1): confirmed, with two corrections
- A stone's next x is a function of (stone x, light x) and fixed level data. `searchRail` can carry it as per-node state.
- **Moves only while WALKING** (DECIDE), like rails and sliders. If stones moved in READY, their position at GO would depend on the path the finger took to the start spot, and the search (which starts at GO from a known state) could not know it. A walker waiting at a checkpoint therefore sees still stones.
- `searchRail` handles ONE moving block. Chapter 4 puts two or three stones on a screen (16.3, 18.3, 19.3, 20), so step 3 widens it to a list.

### Defaults (DECIDE, expect retuning when Part C authors levels)
- Fear range `SHY_RANGE = 150`: horizontal, light x to stone centre. Wider than half the widest usual block (130), so the light has to stand clear of a stone to leave it alone, and well under the 780-wide light area, so there is room to do that.
- Flee / chase speed `SHY_SPEED = 120`: same as the slider; under WALK_SPEED (175), so a stone cannot outrun the walk, and far under LIGHT_SPEED (900) and keyboard light (320), so the light can get round to its other side.
- Return speed `SHY_BACK_SPEED = 60`: half, so a stone that was driven somewhere stays usable for a moment after the light leaves.
- No jitter at the edges: a fleeing stone stops at exactly the fear range; a returning shy stone does not step back inside it; a bold stone stops under the light.
- A light exactly over a shy stone's centre sends it right (any fixed choice would do).

### Additions beyond the proposed rule (DECIDE)
- `min` / `max` (left edge limits, default: the portrait view) so a stone never leaves the screen.
- `park: 'min' | 'max'` (off by default), for 17.1: a stone that reaches that end stays. Reads only the current x.
- `looksShy: true` (19.1): the same closed eye on an ordinary block. Rendering only, no physics.

### Solver and bots (step 3)
- `searchRail` now carries a list of moving blocks. With one rail or slider the arithmetic is unchanged.
- Still one stored state per light cell (the existing approach). With stones that must be herded, the search can miss a route that exists (never invent one). Check this first if a Part C screen comes out "unsolvable".
- The human-like bot is unchanged: it already extrapolates any moving block from what it sees. It does not understand the mechanic.

## Open questions for Part C
- 19.4 "shy door" (the exit reacts to the light): not designed here.
- Should a Bold stone have its own tell? It draws the same closed eye as a Shy one for now.

## Known issues to check in the final step
- Two stones can pass through each other (no stone-to-stone collision).

## Step 4 result
- Confirmed by verify 51581977045 (commit 1096ce6, scope=all, levels=all). This was the harden task's final verify, shared with it, not a Shy-stone-only run.
- 16 of 16 levels pass and the unit job (npm test, includes tests/shy.test.js, and npm run build) passed. The run is marked failed only for the accepted 9 to 10 dip.
- No level uses a Shy stone yet, so how the bots play one is still unmeasured (Part C).
