# Chapter 4: Shy Stones (levels 16-20)

BASE_SHA: b4e13f46791ed42031510e2c072f430151a1cabe
Changed levels: 16-20

Resume point: read this first, continue from the first step not marked done.
`docs/progress/bots.md` carries the same two lines (the verify identity job reads that file), so levels 1-15 are enforced as identical to BASE_SHA.

Rules for this task (from the request): work on main only; build steps (2-6) contain no tests, bot runs or hash checks; all verification runs in GitHub Actions in step 7; never weaken a test, rule or threshold, never widen SHADOW_TOLERANCE; levels 1-15 keep their layout hashes; the 9 to 10 monotonic dip is known and left alone; the push token is passed on the command line one call at a time and never written anywhere.

Mechanics come from `chapter4-shy.md` (shy / bold stone, `looksShy`, `park`) and `chapter4-spin.md` (spinning block). Chapter targets: 5-8 median deaths (medium bot), 2 traps per screen, 0.8 s warning. Teaching screens may have less.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Progress file, BASE_SHA, Changed levels | done | 297069a |
| 2 | Levels 16 and 17 (Shy stones, rail-end park for 17.1) | done | 3f9690c (the row said todo by mistake; the commit and its decisions above were always there) |
| 3 | Level 18 (spinning block alone first, then the LEVELS.md screens, sneezing stone) | done | c598bd3 |
| 4 | Level 19 (bold stone, looksShy, shy door in src/core) | done | 5d6a67a |
| 5 | Level 20: The Shepherd (3 phases, drawing, crook glow) | done | f41e598 |
| 6 | Unit tests for anything new | done | 5638ce4 |
| 7 | FINAL: verify scope=chapter4 levels=16,17,18,19,20, fix, routes.yml, then scope=all once | in progress | see log below |

## Decisions

### Step 2 (files: src/data/sections.js `stone` helper, src/data/levels.js levels 16 and 17)
- 16.1 teaching: one stone whose home is a little left of where it must be; the light at its start drives it into place when the walk begins. 16.2: wide gap, a fixed low block for the left end plus one stone. 16.3: two stones at different heights, a zone of 740 wide so the light can go to either. Level 16 has no `park`.
- 17.1 (the park): the light starts on the right, the stone's home is the right end of its rail and `park: 'min'` makes the left end (x 250) the place where it stays. Its limits are `min: 250, max: 470` so the dashed rail end is drawn exactly at the park end. 17.2: nothing parked; the stone has `max: 500`. 17.3: fixed slab with the stone right under it so the two shadows merge.
- All geometry here is first-draft arithmetic by hand and is NOT checked by any run (build step). Expect the final step to retune positions and widths.

### Step 3 (files: src/data/sections.js `spinner`, `sneezer`, `spinAlone`; src/data/levels.js level 18; src/core/compile.js `sneeze`; src/render.js `drawSneeze`)
- Level 18 has FIVE screens: the new first screen (`spinAlone`, one bar, period 8 s, nothing else), then the four of LEVELS.md: 2 shy stone + Faller (+ a small spinning block with a 12 s period, the "mix"), 3 shy stone in front of an erasing lamp, 4 three stones with their own fear ranges (90, 190, 260) so they spread instead of stacking, 5 harmless sneezing stone next to the exit.
- Sneezing stone: a block with `sneeze: { at }`. It casts a shadow like any block and has no other behaviour. Drawing only: it squints half a second before the walker's x reaches its mark... (a nose twitch before, a puff and ACHOO after). Nothing reaches the simulation. The validator rejects a trap or another motion on it. No sound (the word is the visual; there is nothing to miss on a muted phone).
- Spin periods: 8 s alone, 12 s on screen 2. Screen 2 has only a Faller (position driven) beside the spin, so the common period is the spin's own. No blink or gust is on any level 18 screen.
- Why the spinner is on screen 2 only: LEVELS.md says "show it alone first, then mix it with this level's traps". One mix on the screen with a Faller keeps the solver and window search affordable (spin + Faller is measured with a 150 ms finger shift over the whole period). Say so in the report.
- Geometry is first-draft arithmetic, unchecked (build step).

### Step 4 (files: src/core/door.js new; src/core/game.js, compile.js; src/config.js; src/render.js; src/data/sections.js `boldStone`, `looksShy`, `shyDoor`; src/data/levels.js level 19)
- **Shy door design** (answers the open question in chapter4-shy.md). A screen field `shyDoor: { range, speed, back, min, max }` on the LAST screen (needs `exitX`; not together with a runner). It is a stone for the door: the door backs away from the light's x while the walker walks (range 150, speed 150, home-drift 60, limits `min` past the gap and `max` 866), stays put while the walker waits, and goes back to `exitX` when the light leaves. `shyDoorStep(sd, lightX, off)` is a pure function in `src/core/door.js`; `g.doorOff` is the state (reset at every respawn); `liveDoorX(g)` is what `step()` and the renderer ask for the door. The runner door and the plain door run the old arithmetic unchanged (`doorX`). The door's speed is 150, under the walk speed (175), and the validator requires that, so the walker always catches up even before the door is cornered.
- **What it can and cannot do**: the ledge after the gap is solid, so a shy door never costs a life. It costs time (the walker has to walk to where it fled) and it makes the light matter at the last moment. That is the same kind of obstacle as the existing runner door. 19.4's bridge needs the light on the right (x 662 to 700), within the door's fear, so the door always flees there; the lesson is to lead the light away afterwards. The deaths on level 19 come from screens 1 to 3.
- Tells: every shy thing draws the closed eye, including the door (an eye on the door). A BOLD stone now has its own tell, an open eye whose pupil looks at the light (answers the open question). The stone that only `looksShy` keeps the closed eye on purpose (19.1 lies, 19.2 and 19.3 do not).
- 19.1: the 1.1 slab with a closed eye (it never moves; the light has to come within 150 of it, which would scare a real shy stone). 19.2: one bold stone wide enough that its shadow, centred under the light, covers the gap. 19.3: a bold and a shy stone side by side at different heights; light between them drags the bold one and herds the shy one the same way. 19.4: slab shifted right so the light must stand near the door.
- Geometry is first-draft arithmetic, unchecked (build step).

### Step 5 (files: src/render.js `drawShepherd`, green lantern; src/core/compile.js boss `kind`; src/flow.js reward text; src/data/levels.js level 20)
- A screen's `boss` is `{ x, y, kind }`; `kind` is `'mimic'` (default, level 10 unchanged) or `'shepherd'`. Compile carries the kind and the validator rejects any other.
- No new engine rule: the Shepherd uses what exists. "He sends a stone" = a shy stone that hangs high and drops by a Faller trap on a position mark (warn 0.8 s, the chapter value). "He lights a lamp" = a switch lamp (`at`, 0.8 s flicker, the ON SOON tell from chapter 3). Phase 3's last stone is a Faller too.
- **Crook glow (the warning for every attack)**: for the 0.8 s (plus 0.25 s after) of each Faller's warning, the crook shows a pulsing halo, five rays (a shape, not only a colour), the Shepherd's eyes turn mint, and a dashed line runs from the crook to the stone about to drop. The same glow shows when his lamp is about to come on. No sound: the glow is itself visual, so there is no twin to make. The drawing is a hooded robe, beard, staff with a curled crook.
- Phase 1: two shy stones hang high and drop at x marks 260 and 380. Phase 2: a slab and a shy stone near the Shepherd's lamp. Phase 3: three stones with fear ranges 100, 180, 260 (so they spread instead of stacking) and a Faller on the third.
- Reward: a green lantern. The level 20 victory text says so and the light orb draws green once level 20 has a star (same pattern as the level 10 cloak).
- Attack list, all shown first: phase 1: stone 1 and stone 2 drop (crook glow + line); phase 2: the lamp lights (ON SOON flicker + crook glow); phase 3: stone 3 drops (crook glow + line). The shy stones themselves never "attack": they only back away.
- Geometry is first-draft arithmetic, unchecked (build step).
- Slip in this step: the first commit of step 5 went out without the level data and the notes (my script stopped on a wrong search string). Amended and re-pushed straight away, before anything ran.

### Step 6 (file: tests/chapter4.test.js, new; NOT run, build step)
- Shy door: the step function (flee, edge, no jitter, limits, home drift, waits at the edge), the game (still while waiting, moves while walking, retry resets, the walker still wins), the human-like bot beats a door screen, bad door data is rejected, other levels have no door state.
- Sneezing stone: plain data, never moves, cannot carry a trap or other motion. Boss kind: default Mimic, Shepherd accepted, others rejected, level 10 data untouched.
- Data of levels 16-20: ids and order, screen counts (3, 3, 5, 4, 3), every level valid, the park on 17.1, 18's shape (spin alone first, the mix, three different fears, the relief screen), 19's four screens, 20's three phases with a full 0.8 s warning on every Faller and lamp, and at most two traps per screen.
- The mechanic test files (shy, spin) were not changed. Nothing was weakened.

## Known issues to check in the final step
(Known issues carried in from the mechanic files, to keep in mind while authoring:)
- Two stones can pass through each other (no stone-to-stone collision): keep stones on one screen from needing to cross.
- The solver keeps one stored state per light cell, so it can MISS a herding route that exists (never invent one). If a screen comes out "unsolvable", check this first.
- A spin period must share a common period of 24 s or less with any blink or gust on the same screen.
- A spinning block has no tell beyond visibly turning.

## Final step log
- Pre-check (the owner's authoring lint, `node tools/lint-level.js --level N`, documented in levels.js as the check to run before any workflow; it validates and runs the quick solver, it is not a test or a bot run): levels 16, 17, 19, 20 passed as written. Level 18 failed on screen 3 ("the solver found no route"): the lamp screen had no light position at which the stone could shield the lamp. A throwaway scan with the game's own `supportedWith` (not committed) showed the stone had to end at left edge 600 or more, and that was only reachable with the stone pulled home 40 further left and the slab 60 wider. 18.3 is now `block(300, 246, 320, 26)` + `stone(520, 176, 200, 22, { min: 420, max: 690 })`; level 18 lints clean. This is the "solver can miss herding routes" issue in reverse: here the screen really was unsolvable.
- Verify 51610634907 (scope=chapter4, commit 5ba49c9) and Check runs on 5638ce4 / 5ba49c9 found, before anything else was changed:
  - `unit`: missing saved routes for 16-20 (expected, routes.yml was started alongside); `tests/core.test.js` "a tracker that drags while walking wins" failed on 16, 18 and 19 because the test helper's greedy tracker (tests/helpers.js) did not model shy stones (it only modelled sliders). Fix: the helper now predicts a shy/bold stone the way it predicts a slider (`shyAfter`, closed form of `shyStep` for a still light). The test itself and its pass condition are unchanged: the tracker must still win every level.
  - `unit`: "every screen starts with the light in a legal spot" failed on 18.1: its light started at y 112, but the zone (y 26 to 116) keeps the light at y 102 or above. Fixed in the level (light y 100), not in the test.
  - `unit`: "human-like bot beats every level the solver proved" failed at level 18 (0/20). Looked at again after the next run (see below).
  - `windows L20`: screen 3 had a 0 ms window (the sent third stone plus herding three stones could not survive a finger 75 ms early or late). That stone was my own addition, not in LEVELS.md; removed. Phase 3 is now the three stones only; attacks are phase 1 (two stones) and phase 2 (the lamp).
  - `windows L18` ran for more than 20 minutes (screen 2: spin period 12 s with a Faller and a shy stone means 240 GO clocks, each searched with a 150 ms finger shift). Cancelled the run. Spin period on 18.2 is now 4 s (half turn 2 s, 80 clocks); it is a small block in the corner, so the period changes the look, not the solution.

### Final step, session 2 (read verify 51613196370, Check 51613199365, Deploy 51613199414, bot results of 51610634907)
- Check and Deploy failed only on the unit job: no saved routes for 18 and 20 (16, 17, 19 were saved by Routes run on 6cf81a2, commit cad1eac), the "needs movement" test reading a missing route file, and "human-like bot beats every level the solver proved" at 18 (0/20). All three trace to level 18 and the two missing route files.
- Bots (probe `means` on cad1eac, medium bot mean deaths per screen): 16: s1 0.06, **s2 24.5**, s3 0.01 (median 30, too hard; the screen has no static route, the solver's route starts with the light on the right of the stone to herd it left, which no bot finds); 17: 0.00 / 0.01 / 0.04 (median 0, too easy, the stone and block overlap so much that nothing needs the light); 18: bots die only on the lamp screen (1700 deaths at x=500, the stone could only be herded by a route the bots cannot find); 20: s1 1.4, s2 0.05, s3 0.03 (weak bot 20 on s1).
- Level 18 restructured (needed anyway, because `windows L18` ran for more than 17 minutes on the spin + shy stone + Faller screen, 80 GO clocks, each a herding search with a 150 ms finger shift): 18 now has SIX screens: spin alone, spin + Faller (no stone), shy stone + Faller, shy stone + lamp (the 13.4 layout with a stone in place of the purple block, bots beat that shape), three stones, sneezing stone. This is one more screen than "spin alone + the four of LEVELS.md": the spinner mix got its own screen. tests/chapter4.test.js was changed for the new shape (screen counts 3,3,6,4,3 and the 18 shape test). Nothing weakened, the assertions are the same kind.
- Tuning of death counts: with `probe.yml` mode `harden` (the repo's own tool: hill-climbs one screen toward a target mean of the medium bot, accepts a candidate only if it keeps every screen rule: solvable with slack 30, window, tracker wins, bots do not give up). Results go in `src/data/hardened.js`, as for levels 1 and 11-15. No threshold, rule or SHADOW_TOLERANCE change.

### Final step, session 3
- Read probe `harden` run 51618458230 (commit 75a756f, one job per screen, medium bot, 200 runs each; every accepted candidate passed the tool's own rules: solvable with slack 30, window, tracker wins, no still-light or do-nothing win, bots do not give up). Applied all 12 results to `src/data/hardened.js` (16.2, 16.3, 17.1, 17.2, 17.3, 18.2, 18.3, 18.4, 18.5, 20.1, 20.2, 20.3). Screen means (standalone, medium bot) after: 16: 0.06 / 2.09 / 4.01; 17: 2.2 / 2.3 / 0.41; 18: 0 / 1.33 / 1.45 / 0.13 / 1.11 / 0; 20: 1.47 / 0.23 / 1.98. Level 19 was not touched.
- Level 16 is near its goal; 17, 18 and 20 are still short of the chapter band (the chapter needs a medium median of 5 or more; level 15 sits at mean 5.74 and median 4, so the means have to be well above the `meanOf` goals). Next: `probe means` on 16-20 for real medians, then a second harden round with explicit increments on the short screens.
- Probe `means` 51629589701 (f411028, medium bot, 300 runs, whole level): 16 mean 6.89 median 6 (in band); 17 5.19 / 4 (short); 18 4.75 / 4 (short); 19 7.49 / 6 (in band, untouched); 20 3.17 / 2 (short). The gate also needs the means to climb (tolerance max(0.5, 2 se)), so the aim was 17 about 7.2, 18 about 7.4, 20 at 7.5 or more.
- Level 16 route saved by Routes 51630214025 (3aec667); 16 is final.
- Harden round 2 (runs 51630033554 seed 3 and 51630045430 seed 8, increments on the short screens): applied 17.1 2.2 to 2.38, 17.2 2.3 to 3.02, 17.3 0.41 to 1.39 (seed 8), 18.3 1.45 to 2.20, 18.4 0.13 to 1.19, 18.5 1.11 to 1.81, 20.1 1.47 to 2.06 (seed 8), 20.2 0.23 to 0.995. 20.3 found nothing. Level 20 still needs about 3 more deaths of mean, so a third round (seeds 11, 12) goes on 20.1-3.
- Verify 51636120212 (scope=16-19, levels=16,17,18,19, commit 2422429, routes saved by Routes 51630214025 / 51635053847 / 51635487948 for 16, 17, 18): 16 PASS (4 / 6 / 3, target 5-8), 17 PASS (5 / 5 / 6), 18 PASS (6 / 6 / 7), 19 PASS (5 / 7 / 6, untouched). Only red: dev level 99 reported NOT RUN (its layout hash is not in the cache after the engine changes of this chapter, and it was outside the `levels` list). Fix: pass 99 in the list next time.
- Level 18.2 harden (job in run 51630033554) was still running at the time of the apply; its result was not used (18 already passes, so its layout is the one verified above).
- Harden round 3 (runs 51635048459 seed 11, 51635051032 seed 12, increments 20.1 +1.2, 20.2 +1.5, 20.3 +1.5): applied 20.1 2.06 to 2.27, 20.2 0.995 to 1.99, 20.3 1.98 to 2.15 (standalone, medium bot). Level 20 is at about 6.4 standalone; this is as far as the time allowed. It may still miss the median 5 (see the final result below).

### Final step, session 4 (level 20 only; 16-19 were left untouched)
- Read verify 51640459056 (commit b46804c, scope=chapter4): 16, 17, 18, 19 PASS; 20 FAIL (medium median 4 below 5-8, and monotonic: medium mean 5.32 against 19's 8.28, drop 2.97, allowed 2.11). Check 51639561064 failed only on the saved route for 20 (it belonged to the layout before harden round 3); Routes saved a new one in b46804c. Level 10 "monotonic" is the known 9 to 10 dip and is left alone. Dev level 99 passed.
- Probe `means` 51643552069 / 51643919754 (0c17b6f, medium bot, 300 runs): 16 mean 6.89 median 6; 17 6.80 / 5; 18 7.33 / 6; 19 7.49 / 6; 20 5.72 / 5 (screens 2.23 / 1.95 / 1.55). 16-19 are in the 5-8 band and climb, so they are not touched. Level 20 needs a mean of about 7 or more to clear the monotonic gate.
- Harden round 4 (runs 51643875672 seed 21, 51643878584 seed 22, 51643881328 seed 23, all three screens +1.2): applied 20.1 2.27 to 2.44 (seed 22: second stone 204 wide, marks 240 and 370, rest 276), 20.2 1.99 to 3.17 (seed 21: zone 122 tall, stone moved to x 530, 214 wide), 20.3 2.15 to 2.33 (seed 21: first stone 138 wide, second at x 540, light lower at y 118, zone 600 wide). Every candidate passed the tool's own rules (solvable with slack 30, window, tracker wins, no still-light or do-nothing win, bots do not give up). No threshold changed.
