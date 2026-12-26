# Chapter 6: Mirror World (levels 26-30)

BASE_SHA: 22022e0
Changed levels: 26, 27

Owner notes: the level 24/25 order exceptions are accepted; level 26 may be easier than 25; difficulty rises 26 to 30; under 2% give-ups for every bot; at most two tuning rounds per level, record misses. Do not change levels 1-25, existing tests or thresholds, or the order check.

## Steps
| # | Step | Status |
|---|---|---|
| 1 | Progress file | done |
| 2 | Reversed controls in the core + unit test | done (src/core/controls.js, game.js, compile.js, sections.js, tests/controls.test.js) |
| 3 | Real input, human bot, silver frame | done (main.js, input.js, tools/bots/human.js, render.js) |
| 4 | Level 26 data | done (src/data/levels.js) |
| 5 | Level 26: routes, verify, Check, Deploy | done (verify 51948992773) |
| 27.1 | Mirror in the core, bot and tools + unit test | done (src/core/lamp.js, game.js, compile.js, sections.js, tools/bots/mind.js, human.js, window.js, tests/mirror.test.js) |
| 27.2 | Mirror drawing and sounds | done (src/render-mirror.js, render.js, audio.js, main.js; 27.1 is 88f17ae) |
| 27.3 | Level 27 data (4 screens) | done (src/data/levels.js; tracker, test-38 20/20 and no give-ups in probe 51971766001; Routes 51972372792) |
| 27.4 | Routes, verify scope=all, Check, Deploy | not started |
| 28+ | Level 28 (gravity flip, turning mirror), 29 (double cross), 30 (boss, cloak) | not started |

## Design decisions
- A player or human bot sends `input.finger`; the core maps it to the light (src/core/controls.js). Solver routes, the test tracker and lazy bots still send `input.target` (light position), so they are unaffected.
- When a reversal ends mid-screen the light does not jump: the offset is re-based.

## Level 27 design (mirror)
- `mirror: { x, y0, y1, helps, break: { at, warn } }`: a right-hand wall mirror. The reflection is the player's light mirrored across it, and uses the second-lamp rules (erases, or `helps`). Only what passes through the glass is lit.
- The game, solver and bot all use `reflections()` in src/core/lamp.js. The zone must stay in front of the glass.
- A break is learned like a switch lamp: until the crack shows, the bot believes the glass is whole.

## Level 26 result
- Medians strong / medium / weak 1.5 / 2 / 2, medium mean 2.19, no give-ups.
- MISS (recorded, not chased): death target 7-10, medium median 2. A teaching level with no traps, as LEVELS.md describes it.
- Accepted: monotonic 26 easier than 25 (owner). Level 24 monotonic unchanged (accepted). No other failure.
- No tuning rounds used.

## Level 27 result (before verify)
- Layouts for screens 2-4 came from probe mode `mirrorsearch` (tools/probe.js); screen 1 zone narrowed to 680 to stop at the glass.
- Probe 51971766001, 300 runs per bot: mean 30/80/250 ms 5.87 / 6.21 / 4.52, medians 5 / 5 / 4, no give-ups.
- MISS (recorded, not chased): death target 7-10, medium median 5. One tuning round used.
- Every screen also has a still-light solution (needsMove false).

## Next session
Level 27 is in progress: resume at 27.3 (layouts and saved routes), then 27.4.

## Play-test
- 26.1-26.3: does dragging a reversed light feel like a puzzle, not a broken control? Is the silver frame clear enough?
- 26.4: the frame ends at the point where control returns. Is that noticeable, and does the change feel fair?
- Arrow keys are reversed too.
