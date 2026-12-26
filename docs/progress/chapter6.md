# Chapter 6: Mirror World (levels 26-30)

BASE_SHA: 22022e0
Changed levels: 26

Owner notes: the level 24/25 order exceptions are accepted; level 26 may be easier than 25; difficulty rises 26 to 30; under 2% give-ups for every bot; at most two tuning rounds per level, record misses. Do not change levels 1-25, existing tests or thresholds, or the order check.

## Steps
| # | Step | Status |
|---|---|---|
| 1 | Progress file | done |
| 2 | Reversed controls in the core + unit test | done (src/core/controls.js, game.js, compile.js, sections.js, tests/controls.test.js) |
| 3 | Real input, human bot, silver frame | done (main.js, input.js, tools/bots/human.js, render.js) |
| 4 | Level 26 data | done (src/data/levels.js) |
| 5 | Level 26: routes, verify, Check, Deploy | done (verify 51948992773) |
| 6+ | Level 27 (mirror, reflected light), 28 (gravity flip, turning mirror), 29 (double cross), 30 (boss, cloak) | not started |

## Design decisions
- A player or human bot sends `input.finger`; the core maps it to the light (src/core/controls.js). Solver routes, the test tracker and lazy bots still send `input.target` (light position), so they are unaffected.
- When a reversal ends mid-screen the light does not jump: the offset is re-based.

## Level 26 result
- Medians strong / medium / weak 1.5 / 2 / 2, medium mean 2.19, no give-ups.
- MISS (recorded, not chased): death target 7-10, medium median 2. A teaching level with no traps, as LEVELS.md describes it.
- Accepted: monotonic 26 easier than 25 (owner). Level 24 monotonic unchanged (accepted). No other failure.
- No tuning rounds used.

## Next session
Start at level 27 (mirror: a second, reflected light; block it, aim it, break it). Level 26's data and core/controls.js are done.

## Play-test
- 26.1-26.3: does dragging a reversed light feel like a puzzle, not a broken control? Is the silver frame clear enough?
- 26.4: the frame ends at the point where control returns. Is that noticeable, and does the change feel fair?
- Arrow keys are reversed too.
