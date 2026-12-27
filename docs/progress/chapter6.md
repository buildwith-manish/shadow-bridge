# Chapter 6: Mirror World (levels 26-30)

BASE_SHA: 22022e0
Changed levels: 26, 27, 28, 29, 30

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
| 27.4 | Routes, verify, Check, Deploy | done (verify 51973445229: no breakage; death-target miss only) |
| 28.1 | Gravity flip + tests/gravity.test.js | done (9a97b06) |
| 28.2 | Turning mirror + tests/turn.test.js | done (b3a2bb7) |
| 28.3 | Level 28 data (5 screens, first c6 hits: 28.1:1, 28.2:1, 28.3:11, 28.4:1, 28.5:1) | done; routes saved; verified (52008381902) |
| 29.1 | Fake frame, unframed reversal + cue, hollow shadow, moth mirror zone + tests/cross.test.js | done (71d14ff) |
| 30.1 | Twin light, upper walker, pointing boss, mirrored cloak + tests/reflection.test.js | done (53b874f) |
| 29.2 | Level 29 data (c6 hits 29.1:5, 29.2:1, 29.3:1, 29.4:1; 29.1 search floor lowered to 0.7) | done; routes saved; verified (52008381902) |
| 30.2 | Level 30 data (30.1:5, 30.2:8, 30.3:3 plus a helping mirror; no mirrored layout found in 8 extra searches) | done; routes saved; verified (52008381902) |
| 28-30 | Level data, routes, verify, Check, Deploy | done (verify 52008381902, scope=all) |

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

## Level 27 result (verify 51973445229)
- Medians strong / medium / weak 5 / 5 / 4, no give-ups, s4 window 600 ms. MISS (recorded): target 7-10.

## Level 28 tuning round 1
- Verify 51995122120: median 5 (target 7-10), mean 5.55, easier than 27 (6.24). Screens 1 and 2 swapped for c6 hits 28.1:1 #2 and 28.2:1 #2.

## Level 30 tuning round 1
- Verify 51995122120: screen 3 caused most give-ups (3% strong and medium, 6.7% weak). The mirror has no measurable effect (probe 51998200458).
- Ghost mark 315 -> 323: means 7.66 / 7.69 / 6.74, give-ups 0.7% / 0.7% / 0.3% (probe 52005377587). 321 left the weak bot at 2.0%.
- MISS (recorded): medium median 5, target 7-10; medium mean slightly under level 29 (7.90).

## Levels 28-30 design notes
- Gravity flip is view and hand only (the sim is unchanged), so bots cannot measure how disorienting it is.
- Level 28 has 5 screens, not 4: the gravity flip and the turning mirror each appear alone first.
- tests/helpers.js: one line passes the light x to mothVelocity (mirror zone). No assertion or threshold changed.

## Final result (verify 52008381902, scope=all, commit c6184fc)
| Level | Medians strong/medium/weak | Means | Give-ups | Death target 7-10 |
|---|---|---|---|---|
| 26 | 1.5 / 2 / 2 | 2.13 / 2.19 / 2.26 | 0% | miss |
| 27 | 5 / 5 / 4 | 5.84 / 6.24 / 4.61 | 0% | miss |
| 28 | 6 / 6 / 7 | 7.23 / 7.29 / 8.44 | at most 0.7% | miss |
| 29 | 6 / 7 / 7 | 7.37 / 7.90 / 8.39 | at most 0.3% | pass |
| 30 | 6 / 5 / 5 | 7.66 / 7.69 / 6.74 | at most 0.7% | miss |

Order check: only the accepted 24 < 23 and 26 < 25. No soft-lock, window or identity failure.

## Next session
Chapter 6 is complete. Wait for the phone play-test.

## Play-test
- 26.1-26.3: does dragging a reversed light feel like a puzzle, not a broken control? Is the silver frame clear enough?
- 26.4: the frame ends at the point where control returns. Is that noticeable, and does the change feel fair?
- Arrow keys are reversed too.
- 28: is the ceiling crossing readable, and does dragging feel right with the view flipped? Bots cannot measure this.
- 29.2: can you hear the cue before the controls reverse (with sound on, and notice it with sound low)?
- 29.3: is it clear that your own shadow is hollow?
- 30.3: the mirror changes nothing for the bots. Does the boss need it at all, or should the phase require it?

## Polish round (27, 28, 30)
BASE_SHA: 28dd5a9
| # | Step | Status |
|---|---|---|
| P1 | Variant probe (tools/variants.js, tools/variant-defs.js, probe.yml mode "variants") | done |
| P2 | Level 27: new screen 4 (helping mirror + Ghost, variant 27C) | done; variant 27C medium median 7, mean 7.57, give-ups 0% (probe 52065887124) |
| P3 | Level 28: second Faller on screen 2, Faller on screen 5 (variant 28F, round 2) | done; medium median 7, mean 8.13, give-ups at most 0.7% (probe 52067517098). Above 29 (7.90), so 29 is retuned |
| P4 | Level 29: Faller on screen 4 (variant 29B, round 1) | done; medium median 7, mean 8.33, give-ups at most 0.3% (probe 52068353604) |
| P5 | Level 30: new screen 3, mirror + Ghost before the final strike (variant 30G, round 2; replaces 30J, which fit only above the restored 29) | done; medium median 7, mean 9.33, give-ups at most 0.7% (probe 52074349575). Round 1 (Fallers on screens 1-2) failed |

- Goal per level: medium median 7-10; mean not below the previous level's and at most 1.5 above; give-ups under 2% per bot; windows kept.
- The gap rule is not applied to 26 -> 27: 26 (mean 2.19) stays a teaching level, and 27 cannot have median 7 under a mean of 3.69.
- Level 29 stays (mean 7.90), so 27 <= 28 <= 7.90 <= 30 <= 9.40.

### Level 28: round 2 failed, old version restored
- Verify 52071394212 passed 27-30 on the bot rules, but Check failed: the tracker of tests/core.test.js falls on 28's screen 5 (the added Faller). The variant probe had not run that test; it does now.
- Every round 2 version had that Faller (28F, 28G fail; probe 52073490306). Round 1 had no version that met the targets. So 28 is the old layout: medians 6/6/7, means 7.23/7.29/8.44.
- Known misses: 28 median 6 (target 7-10), and its mean is 0.28 below 27's (7.57), inside the monotonic check's noise allowance.
- Level 29 is restored too: it was only changed because the new 28 was above it.

## Polish result (verify 52075728777, scope=all; 300-run figures from probe 52077769461)
| Level | Medians strong/medium/weak | Means | Give-ups | Target 7-10 |
|---|---|---|---|---|
| 26 | 1.5 / 2 / 2 | 2.13 / 2.19 / 2.26 | 0% | miss (teaching level) |
| 27 | 7 / 7 / 5 | 7.41 / 7.57 / 6.10 | 0% | pass |
| 28 | 6 / 6 / 7 | 7.23 / 7.29 / 8.44 | at most 0.7% | miss (old version kept) |
| 29 | 6 / 7 / 7 | 7.37 / 7.90 / 8.39 | at most 0.3% | pass |
| 30 | 7 / 7 / 6 | 9.21 / 9.33 / 8.20 | at most 0.7% | pass |

- Level 30 has 4 screens now; LEVELS.md describes 3 phases.
- Possible next step for 28 (needs the owner's ok, both rounds used): 28F or 28G without the screen 5 Faller, not yet measured.

### Play-test
- 27.4 (new): is it clear which block is the Ghost, with the mirror helping?
- 30.3 (new): does the boss's mirror plus the Ghost read as a finale step?
- 30 as a whole: four screens, and screen 1 costs the bots the most (mean 3.4). Is it fair?
