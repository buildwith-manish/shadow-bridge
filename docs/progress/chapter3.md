# Chapter 3: Two Suns (second lamp, wind), levels 11-15

BASE_SHA: e62ec8f3ae4266b0e281b1e437abf3c5d9317a63
Changed levels: 11-15

Resume point: read this first, continue from the first step not marked done.
Status of chapter 3 when finished: **bot-tested only, not human play-tested.**

Rules for this task (from the request): work on main only; build steps contain no testing; all running of tests and bots happens in the last step through GitHub Actions; never weaken a test, rule or threshold; no new dependencies; levels 1-10 keep their layout hashes; leave the old open items (level 1 median, levels 7 and 10, screen 2.2) alone. The push token is passed on the command line for one call at a time and is never written anywhere.

`docs/progress/bots.md` carries the `BASE_SHA` and `Changed levels:` lines that the verify identity job reads. Step 1 set them to this task's values (11-15), so levels 1-10 are enforced as identical to BASE_SHA.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Progress file, BASE_SHA, Changed levels, plan | done | 86445e7 |
| 2 | Core lamp (src/core/lamp.js, game, compile, validate, slider block) | done | 408f6e7 |
| 3 | Core wind (src/core/wind.js, walker speed, walker table for the solver) | done | 2c5063f |
| 4 | Rendering and sound (lamp tell, beam, wind streaks, slider chevrons, muted-phone twins) | done | fd6591c |
| 5 | Tools: solver, bots, windows, verify rules, tests helpers, unit tests | done | 5c6e950 |
| 6 | Levels 11-15 (sections, data, wind-alone screen) | done | cdb4620 |
| 7 | FINAL: verify scope=chapter3, fix, retune once, verify scope=all once, record | done | see the commit that holds this line (`git log`) |

## Decisions (design, taken now, so later steps do not re-argue them)

### The lamp model
- A lamp is a point light with a beam: position (x, y), `aim` (degrees, 90 = straight down, 0 = right, 180 = left), `spread` (half angle, degrees, default 60).
- A ground point is **lit** by a lamp when the lamp is on, the point is inside the beam, within `LIGHT_RANGE`, and no block that casts a shadow (not a Ghost, not gone) shades it. A block's lamp shadow is the same polygon the player's light would make, with the same `SHADOW_TOLERANCE` (7). Nothing is widened.
- **Support rule** (core, one function, shared by the game, the solver and the bots): a walker over the gap is supported when (a) it stands in a shadow of the player's light, and (b) no lamp that erases is lighting that point. A lamp with `helps: true` is the opposite: the shadow its beam makes is a bridge by itself (level 14.3, "the lamp helps"). An erasing lamp still wins over a helper.
- Ledges are always supported (as before), so a lit ledge is harmless.
- Lamp states, all pure functions of `(clock, walker x)`:
  - fixed (always on);
  - `at` + `warn` (0.8 s): switches on after the walker passes the mark, flickers for `warn` seconds before (like a Faller, position-driven);
  - `blink: { on, off, phase }`: on for `on` seconds, off for `off` seconds, on the clock that restarts at each respawn (GO timing is the player's choice, as for moving blocks). It flickers `BLINK_WARN` (0.4 s) before each on-beat;
  - `sweep: { amp, period, phase }`: the beam swings `amp` degrees either side of `aim`;
  - `follow: { dx }`: the lamp hangs `dx` ahead of the walker, at its own height.
- No randomness anywhere. Lamps are listed in the screen data field `lamps`; wind in `wind`.

### Design finding to remember (why some screens look "easy")
A fixed lamp with fixed shield blocks cannot constrain the player at all: the walker must cross the whole gap, so the lit set must not touch the gap, and then the lamp does nothing to the light's job. The lamp only matters through something that moves: the clock (blink, sweep), the walker (switch, follow), a trap (Faller, Ghost shield), or a block the player's light moves (the slider below). That is exactly levels.md item 5. Screen 11.1 is therefore a teaching screen: the lamp is shown, its shield is shown, nothing is hidden. The difficulty is in 11.2, 11.3, 12.x, 13.x, 14.x, 15.x.

### The slider (levels.md decision 5, used in 11.2, 11.3 and 13.3)
- A block with `slide: { min, max }`. While the walker walks, it moves toward the light's x (its centre under the light's x) at `SLIDE_SPEED` (120 units/s, slower than the walker and the light), kept between `min` and `max`. It does not move in READY, so every try starts from the same place.
- It is the second kind of "one slid block per screen" (the rail is the first), so the solver's rail search handles both: a screen may have one rail OR one slider.
- Tell: chevrons on the block pointing the way it will slide, and a short rope to the light while it moves.

### Wind (level 13)
- Screen field `wind: { period, gusts: [{ from, to, speed }] }`. On the clock that restarts at each respawn, gust cycle time `t mod period` inside `[from, to)` multiplies the walker's walking speed by `speed` (e.g. 1.3 tailwind, 0.7 headwind). Never random.
- The tell: streaks and a pennant start `WIND_WARN` (0.8 s) before a gust, plus a whoosh (audio twin of a visual tell).
- The walker's x is no longer a straight line of time. Core offers `walkerPath(screen, goClock, n)` (one table of x per tick after GO) and the solver, windows and route replay use it. Screens without wind keep the old arithmetic exactly, so levels 1-10 behave the same.
- Traps stay position-driven (Faller marks are x marks), so a gust moves the moment they fire but never their place.

### Timing windows (tools/windows.js, verify)
- New hazard kinds: `lamp-switch` (position driven, measured like a trap, finger shift), `lamp-blink`, `lamp-sweep`, `lamp-follow`, `wind` (clock driven, measured over one common period on the 25 ms grid with 30 units of slack, as for moving blocks).
- A screen with both clock hazards and position traps uses 30 units of slack and a finger shift of 150 ms (9 ticks each way) per GO clock. A screen mixing moving blocks and lamps is not measured (fails loudly); none is built.
- First appearance of a kind needs 300 ms, later ones 150 ms (unchanged rule).
- All periods on one screen must have a common period of at most 24 s (checked by the level validator).

### Levels (LEVELS.md plus levels.md decision 6)
- 11 Company (3 screens): 1 fixed lamp, shielded by the bridge block; 2 switch lamp at mid-gap, a slider shields; 3 lamp on the other side, slider already shielding, the light has to move.
- 12 Blink (3): 1 blink lamp, cross in the off beat; 2 blink lamp with a shield over half the gap (no pausing: both beats covered); 3 two lamps blinking in turn.
- 13 Umbrella (**4 screens**, one extra first screen: wind alone): wind alone; Faller lands in front of the lamp; a Ghost looks like a shield; slider shields while another block bridges. Wind is mixed in from screen 2 on.
- 14 Friendly Fire (3): switch lamp pointing away; sweep lamp turning toward the bridge; helper lamp.
- 15 Noon (4): blink lamp + Ghost; sweep lamp + Faller; two lamps (one blinking, one switching); follow lamp with shield blocks overhead.

## Step notes
- Step 2 (files: src/core/lamp.js new; src/core/game.js, compile.js, src/config.js): `lampStates`, `lampsAllow` (the one support rule) used by `isSupported`, `supportedWith`, `analyzeBridge`. `probeBlocks` and live `g.blocks` carry a `.lamps` list, so the solver's `supportedWith(g, i, blocks, ...)` call needs no new argument. `slideStep` serves the rail and the slider. A switch lamp coming on emits a `trap` event of kind `lamp` (id `level:screen:lampN`). `clockPeriod(screen)` gives the common period of blink, sweep and wind. Validator: at most 2 lamps, ranges, one rail or slider per screen, common period at most 24 s. Not run (build step).
- Step 3 (files: src/core/wind.js new; src/core/game.js, compile.js, src/config.js): `windSpeed`, `windTell` (speed now, the gust due within `WIND_WARN`), `walkerPath(screen, goClock, ticks)` (x after each tick since GO, same additions as step()), `slowestSpeed`. step() multiplies the walker's speed only on a screen with `wind` (other screens run the exact old code). `g.goTick` records the tick of GO so the route controller can count ticks walked when the speed is not constant. Validator: gusts inside the period, speed 0.5 to 1.5, no overlap. Not run (build step).
- Step 4 (files: src/render-lamps.js new; src/render.js, src/audio.js, src/main.js): the lamp always shows its cone (dashed lines), so a lamp that points away or turns is visible before it matters. States are shape-coded: ON = filled bulb, rays and the word ON; OFF = hollow ring and OFF; about to go on = dashed ring, "!" and ON SOON!; helper = teal and HELPS. Lit ground = orange strip with ticks under the beam (teal for a helper), also red dashes from the existing bridge check, which now counts lamps. A blinking lamp has a ring that shows what is left of the current beat. Slider: dashed track and chevrons pointing where it will slide, a rope to the light while it slides. Wind: pennant and label (TAILWIND >>, << HEADWIND, GUST SOON!), streaks that fade in over `WIND_WARN`. Audio twins (lamp comes on, lamp about to, gust coming) are extra: nothing depends on sound. Not run (build step).
- Step 5 (files: tools/bots/solver.js, route.js, window.js, mind.js, human.js; tests/helpers.js; tests/lamp.test.js, tests/wind.test.js new): the solver gets the walker's x from `walkerPath` on a wind screen, sizes its time range by the slowest gust, samples GO clocks over `clockPeriod` for blink/sweep/wind, and runs the rail search for a slider too (`slideStep`). The route replay counts ticks since GO when there is wind. Windows: new kinds `lamp-blink`, `lamp-sweep`, `lamp-follow`, `lamp-switch`, `wind`; switch and follow lamps are measured like traps (finger shift); clock-driven ones over one common period at 30 units of slack, with a 150 ms finger shift when position traps share the screen; moving blocks mixed with lamps fail loudly (none built). The human bot: sees a lit patch as no shadow, reads a beat, swing or follower off the lamp, treats a switch lamp as a surprise until it has gone on once, knows the wind speed it feels, waits up to one full cycle (patience + period + 1 s) for a clear crossing on a clocked screen, and expects a slider to drift toward where its light would be. Code paths for screens without lamps, wind or sliders are unchanged (the same expressions, so levels 1-10 give the same bot runs). The still-light check in tests/helpers.js uses the game's own support rule now. `tools/verify.js` and `level-rules.js` needed no change: they read what the windows and solve tools write. Not run (build step).
- Not taught on purpose: the lazy bots (they hold still or follow the walker and are meant to fail).
- Step 6 (files: src/data/sections.js, src/data/levels.js): helpers `lamp`, `slider`, `gust`, `wind`, section `windAlone`; levels 11-15, 17 screens (level 13 has 4 with the wind-alone screen first, level 15 has 4). Intended solutions, worked by hand, all unchecked by any run:
  - 11.1 teaching: the slab shades the lamp over the whole gap (lamp shadow 265 to 695), a still light at (480,112) wins.
  - 11.2 the lamp wakes at x 560 (mark 420 + 0.8 s). Slab shades the lamp up to 596; the slider must shade 596 to 698, which needs its left edge at 628 or more. It starts at 700 and drifts left at 120/s while the light is left of its centre, so park the light on the right (x 700 to 840) before GO.
  - 11.3 lamp on the left, already on. The slider must stay at left edge 105 to 197 for the first 0.6 s: start the light at x 165 to 257 (it starts at 420, the wrong side).
  - 12.1 lit ground 441 to 680, lit for walker time 1.0 to 2.35 s after GO, off beat is 3.2 s. 12.2 as old 1.2 plus a beat (lit 404 to 760, off 2.8 s). 12.3 two lamps, cycle 4.0, GO window about 0.9 s.
  - 13.1 wind alone, wide gap, gusts 1.3 and 0.75. 13.2 a Faller (at 300, lands about x 490) shades the lamp for ground 629 to 680 before the walker gets there (about 1.5 s of margin). 13.3 a Ghost decoy, the low block shades. 13.4 as 11.2 with a lamp that is always on (no wind there: wind with a slider would make the window scan very slow).
  - 14.1 the lamp points away (nothing is lit inside the gap). 14.2 sweeping beam, in the gap about 43% of the cycle, so the crossing fits in the rest. 14.3 helper lamp: its shadow covers 457 to 783, the light zone alone reaches about 622 to 692.
  - 15.1 12.1 plus a Ghost. 15.2 sweep plus a Faller that carries the end. 15.3 11.2 plus a second, already shaded, lamp. 15.4 a lamp hangs 40 ahead of the walker; the slider must stay over the path (its left edge 17 to 202 behind the lamp); the light must lead it, so keep it at x 700 or more.
- No `tests/routes/level-11..15.json` yet. They are produced in the final step by the Routes workflow (unit tests fail until then).

## Known issues to check in the final step
- tests/lamp.test.js, 'a slider moves toward the light...': the slider is built with min 500, but `want` = 215 - 50 clamps to 500, so it only travels 100 units, not the 120 the test asserts. Use `min: 300`, and compare the final position with a small tolerance instead of `===`.
- tests/wind.test.js: (a) gust edges at 1.0, 2.0, 3.0, 3.5 can land exactly on a tick, so the accumulated clock can flip a gust one tick away from `walkerPath`; shift the edges off the 1/120 s grid (for example 1.003, 2.004, 3.001, 3.502). (b) the step test lets the walker fall into the gap (the light is still moving); give the screen `spawnX: 100` and compare only the first 100 ticks. (c) 'a tailwind gets the walker further' uses the live game and the walker can fall: compare `walkerPath` tables instead. (d) 'screens without wind walk exactly as before' needs `spawnX: 100` for the same reason.
- 13.4 and 15.3 and 15.4 each have the slider search plus a timing scan; if a windows job is slow, check there first.
- tools/screen-fix.js has a RULES table keyed by screen; chapter 3 screens have no entry (defaults apply). Add entries only if the fix search is used.
- The human bot's slider guess is rough (half a second of drift toward the candidate light). If bots cannot beat a slider screen, look there first.
- Faller marks are x marks, so under wind (step 3) a Faller's drop is tied to the walker's x, not to real time: a block falls in slow motion during a headwind. Deterministic and fair, looks odd. Look at it on the phone list.
- `src/core/compile.js` now imports `lamp.js` (no cycle: lamp.js imports only config and geometry).
- The human bot ignores lamps until step 5.

## Final step log (verify runs: chapter3 51414015037 and 51419839029, scope=all 51424276408)

Status of chapter 3: **bot-tested only, not human play-tested.** All hard rules pass for levels 11-15 (solvable, no soft-lock, timing windows, finger slack 40 or more, levels 1-10 hashes identical). The death-target rule (medium bot median 4-6) misses on levels 11, 12, 13 and 14 after the one allowed retune each; level 15 is on the lower edge. See needs-playtest.md.

What the final step found and fixed (no rule, threshold or tolerance touched, nothing widened):
- Unit-test bugs of my own from step 5 (lamp and wind tests), fixed first (commit f39ef03).
- The human bot could not beat level 12 (289 of 300 runs gave up). It now reads lamps from the moment it sets off and starts later after each fall (commit 4312888). 12 is cleared by every bot since.
- Probe modes `windows` (per-screen window) and `diag` (route, then replay at -shift, 0, +shift, and what is under the walker when it falls) added to `tools/probe.js`.
- Slider screens 11.2, 13.4, 15.3 had finger slack 0 and a 0 ms window. Cause (diag runs 51414110390): the solver search checked the light's slack ring at the slider's position along the centre path only, but a finger r off drags the slider somewhere else. The solver parked the light at x 710, which left the slider 7 units from failing. Fix in `searchRail` (sliders only, and only when r > 0): the search tracks the slider under a light r left, centre and r right. The slider moves monotonically with the light's x, so this bounds every finger error up to r. Rails (levels 5, 8, 10) keep the old single-offset arithmetic. Result: slack 40 or more on every chapter 3 screen.
- `measureTrapWindow` (tools/bots/window.js): on a screen with a lamp or a slider it first looks for a route that also keeps WINDOW_SLACK (30) units of finger slack, then falls back to the old search. A window still only counts when the early and the late replay through `step()` both win, so nothing is looser. Screens of levels 1-10 have neither, so their numbers are unchanged (confirmed by verify scope=all).
- 15.4 was trivial and fragile: the slab already shaded the following lamp for most of the walk, so the slider only mattered in the first 65 units, and the route was on the edge. Redesigned: two slabs (270-460, 540-720) leave a shield hole for the lamp at walker x 443-523; the 240-wide purple block has to be there (light between about x 456 and 558). This is level 15's one retune.
- The test tracker (`tests/helpers.js`, "a tracker that drags while walking wins" for levels 11-15) knew nothing of lamps: it learned the game's support rule, the slider's drift toward a still light, and to set off only when a blinking or turning lamp leaves the gap dark 0.12 s either side. Behaviour on screens without lamps or sliders is the same code path. Check run 51421153046: all tests and the build pass.
- Routes for 11-15 generated by the Routes workflow (run 51417351197): slack 60/40/60, 60/40/60, 60/60/60/40, 40/40/60, 60/60/40/60.

One retune per level (done once, not repeated):
- 11: 11.3 slider 120 -> 104 wide. No change in the bot numbers (11.3 stays at 0 deaths; all deaths are on 11.2).
- 12: 12.2 blink on 1.4/off 2.8 -> on 1.7/off 2.5; 12.3 on 1.2/off 2.8 -> on 1.5/off 2.5. Windows 825 -> 525 ms.
- 13: gust speeds 1.25 -> 1.4 (13.2) and 0.75 -> 0.65 (13.3). Wind windows stay unbounded. Almost no effect.
- 14: 14.2 beam spread 12 -> 24; 14.3 blocks 180 -> 164 and 120 -> 104 wide. Window 2150 -> 1800 ms; median still 0.
- 15: the 15.4 redesign above.

Death-target result (medium bot median, 300 runs where rerun): 11: 2, 12: 2, 13: 3, 14: 0, 15: 3 (run 51419839029) or 4 (60 runs, run 51424276408), target 4-6.

Not touched on purpose: old open items (level 1 median, levels 7 and 10, screen 2.2); the lazy bots (not taught lamps, they are meant to fail).
