# Chapter 10: Devil's Bridge (levels 46-50)

BASE_SHA: 9de75cf
Changed levels: 46, 47, 48, 49, 50

Rules: levels 1-40, existing tests, thresholds, warning times and SHADOW_TOLERANCE stay. No hints (the owner writes them).
All tests and bots run in GitHub Actions. At most two tuning rounds per level.
No subagents. Death-target or monotonic misses: record and continue. Missing, unmeasured or timed-out = UNVERIFIED.
One sub-step per chat. After starting a run, do not wait: record its ID here, push, stop.

| Step | Status |
|---|---|
| 1 Drafts of 46 and 47 | done (0138cd0; routes d118e0c) |
| 2 Check saved routes, register 46 and 47 | done: registered; Check 52778180678 and Deploy 52778180554 green |
| 3a Verify 46, 47 | done: run 52783194599 (see 3a results) |
| 3b Tune 46, 47 (max two rounds) | closed: only death-target and order misses, recorded; no rounds used |
| 4a-i Twin lamps in core + unit tests (incl. cracked block that holds) | done (5d7a3ed); Check 52806643198 green |
| 4a-ii Door behind the start (core + unit tests) | done (b903810); Check 52806988992 and Deploy 52806988896 green |
| 4b Twin lights: controls, renderer, sounds | built (c7aeaaf); Check 52810035300 green; Deploy rerun 52812184982 cancelled (replaced by the 4c-i Deploy) |
| 4c-i Twin lamps: solver search + route replay | built (2d50527); Check 52813047076 green; Deploy cancelled (replaced by 4c-ii push) |
| 4c-ii Door behind the start: solver + tests/helpers | done; Check 52813808156 green; Deploy rerun 52815602908 cancelled (replaced) |
| 4c-iii Window check for twin lamps and door behind (window.js, probe.js routes) | done (6b6bf82); Check 52816949986 green; Deploy 52816949902 cancelled (replaced) |
| 4c-iv Human bot: twin lamps and door behind | built (3be7e9e); Check 52819956912 and Deploy 52819957112 green |
| 4d-i Draft level 48 | done (4ac8774); Check 52821924184, Deploy 52821924273 green; Routes 52821921306 solved all 5 (9bda6f6) |
| 4d-ii Register level 48 once all 5 routes are saved | built (f6df8b4); Check 52828366626 and Deploy 52828366575 failed (L48 used before defined); done; fixed (35d4f3f); Check 52829028942 and Deploy 52829029165 green |
| 4e Tune level 48 | closed: Verify 52830500977 done; only the death target missed, recorded; no rounds used |
| 5a Draft level 49 | done (done early, at the owner's request, while 3a ran) |
| 5b-i Save routes for 49 | done: Routes 52832688602 solved all 6 (b4f2a22) |
| 5b-ii Register level 49 once all 6 routes are saved | done (a433926); Check 52833832172 and Deploy 52833832057 green |
| 5b-iii Verify and tune level 49 | closed: Verify 52919106105 done; only the death target missed, recorded; no rounds used |
| 6a Boss core: thrown blocks, control reversal, warnings | done (f35512f); Check 52835570283 and Deploy 52835570065 green |
| 6b Boss: figure as lamp, own shadow as the last bridge | done (21aa8ee); Check 52837674649 and Deploy 52837674563 green |
| 6c-i Boss: bot, solver and window check | done (018b072); Check 52919879318 and Deploy 52919879331 green |
| 6c-ii Boss: renderer (gone blocks, figure, hand, glint, eyes) | done (b2118bb); Check 52922286943 and Deploy 52922286974 green; drawing not seen on a device |
| 6c-iii Boss: sounds (hand, glint) | done (42e4fe9); Check 52925597119 and Deploy 52925597160 green |
| 6d-i Draft level 50 (three phases) and save its routes | done (2e3ddf2); Check 52928523550, Deploy 52928523560 green; Routes 52928521564 solved all 3 (25011b9) |
| 6d-ii Register level 50 once all 3 routes are saved | done (e3feb71); Check 52932066922 and Deploy 52932066840 green |
| 6d-iii Ending: golden light and the true ending | done (c1dd0d8); Check 52934232348 and Deploy 52934232325 green |
| 6e Tune level 50 | done: Verify 52965174703 s1 600 ms (need 300), s2 2000 ms, soft-lock ok; MISS median deaths 0 (target 12-20); both rounds used |
| 7a Save solver routes | done: 46-50 all saved and solved; Check 52942515150 (tests/bots.test.js, hashes and replay) green. Round 2 of 6e must re-save 50 |
| 7b Verify scope=all, max_reruns=40 | done: Verify 52977178045, 41 of 51 pass; only death-target and monotonic misses |
| 7c Check and Deploy green; list what the owner must play-test | done: see handover below |

## Decisions
- 46 and 47 were drafted before the twin-light and boss mechanics, because they need neither.

## What is missing for 48-50
- 48: twin lights do not exist in the core. They need an input to switch lamps, two shadow sources in step() and in
  supportedWith, and a solver and bot that can plan a switch (the solver searches one light position today).
- 48 also needs a door behind the start (the walker only walks right) and a cracked block that holds.
- 49: should be buildable from existing parts (biter, blink lamp, mirror, dark, moth, faller).
- 50: thrown blocks, a figure that is the lamp, and its own shadow as the last bridge are new. Reversed controls (flip),
  blackout and the Dawn wall exist.

## Step 2 notes
- Saved routes: all 5 screens of 46 and of 47 are marked solved. Route level hashes are checked by CI, not locally.
- levels.js registers CHAPTER10. docs/progress/bots.md now has BASE_SHA 9de75cf, Changed levels 46-47
  (add 48-50 there when they are registered).

## Next (finish 3a)
- Read Verify run 52783194599 (report in docs/progress/bots-results.md once committed). If still running, say so and stop.
  Do not start another Verify while it runs (cancel-in-progress). Then mark 3a done; 3b is next.
- Chapter 9 Verify 52771051181 is recorded in chapter9.md. Level 45 is not in this scope, so the report may not
  compare 46 with 45 for order; 7b (scope=all) does.

## 5a notes
- L49 is in drafts/chapter10.js as LATER_LEVELS: not registered, no routes yet. Register it after 48, save its routes
  (CH10_DRAFTS includes it), and add 49 to Changed levels in this file and bots.md then.
- Known issues for 5b: all six screens are untuned and unchecked for solvability. 49.3 (mirror + wall) is a new mix.
- Verify 52783194599 was still running when 5a was done; 3a is still to be read.
- 5a: Check 52798322474, Deploy 52798322374 on bac6512. Both green.

## 4a-i notes (done while 3a ran, at the owner's request)
- Core: screen field `twinLight: {x, y}`, `g.second` (parked lamp), `input.swap` (one tick). Both lamps cast shadows.
  No swap between screens, while falling, with a moth on the light, or in a light lock. Tests: tests/twin-light.test.js.
- `supportedWith` takes the parked lamp as an optional 7th argument {x, y} (world). Solver and bot must pass it (4c).
- The cracked block that holds needs no new code: a block with `cracked: true` and no faller trap.
- Known issues for 4b: after a swap the drag must re-anchor (reanchorDrag), or the old finger target drags the newly
  held lamp. The renderer must draw `g.second`.
- Known limits: mirrors, shy/rail blocks and the shy door follow the held lamp only (48 as specified uses none of them
  with twin lamps). A moving block does not push the parked lamp.
- Door behind the start (4a-ii): the walker only walks right today. Needs a design for walking back.
- Verify 52783194599 (3a) was still running: only the L46 screen 5 window job was left. 3a is still to be read.

## 4a-ii notes
- DESIGN CHOICE (owner can veto): the walker crosses, turns round on the far ledge and walks back to a door left of the
  spawn, so the bridge has to hold both ways. Screen field `doorBehind: true`, last screen only. Tests: tests/door-behind.test.js.
- `progressX(g)` counts up on the way back, so fallen blocks stay down. The validator allows only fallers, plates and
  ghosts there, and no other position-driven parts.
- Known issues: 4b must draw the walker facing left when `g.turned` and may add a sound for the `turn` event.
  4c: bot, solver, window check and tests/helpers.js assume the walker only goes right (pass progressX to probeBlocks).

## 4a status
- Done: both Check runs and the Deploy are green.
- At 18:05 UTC on 30 Dec, Verify 52783194599 (3a) was still running. Next: read it if finished, else 4b.

## 4b notes
- Files: input.js, main.js, flow.js, state.js, dom.js, audio.js, render.js, style.css, index.html.
- Controls: tap or click the parked lamp (a second finger works while dragging), the Swap button (shown only with two lamps), or key X.
- Renderer: parked lamp has a dashed square ring and the label SWAP; both lamps draw light and shadows; the walker faces left when turned.
- Sounds: sfxSwap, sfxTurn. No hint text added (the owner writes hints).
- Owner play-test later: swap on touch, mouse and keyboard; footer with four buttons on a narrow phone.
- Deploy 52810035194 failed at deploy-pages ("No artifacts named github-pages", although the artifact was uploaded). Started again by hand.

## 4c-i notes
- 4c was split in four (too big for one chat).
- Files: tools/bots/solver.js (`searchTwin`, `parkSpots`, `MAX_SWAPS` 2), route.js, routes-io.js, tests/twin-solver.test.js.
- A route may carry `park: [x, y]` (second lamp left there before GO) and `swaps: [slice]`. One-lamp screens use the same search as before.
- Known limits: one parked position per (swap count, cell), parking spots on a coarse grid (80 x 60), at most 2 swaps. It can miss a route, not invent one (every route is replayed through step()). Twin lamps with moving stones or moths throw.
- Cost on a real twin screen is UNMEASURED (up to about 20 parking spots per search).
- For 4c-iii: probe.js and window.js build route objects without `extras()` from route.js, and pass no `park`.
- At the start of 4c-i, Verify 52783194599 (3a) and Deploy rerun 52812184982 (4b) still showed in_progress.

## 4c-ii notes
- Files: src/core/game.js (`behindPath`, new export only), tools/bots/solver.js, route.js, tests/helpers.js, tests/door-behind.test.js.
- Solver and helpers walk there and back; traps go by progressX, support by the real x. The tracker plans in progressX.
- 4c-i SHA: 2d50527. 4c-ii: 4c0c886 and the commit after it.
- At the start: Verify 52783194599 still running (only job `windows L46 s5`, since 15:41 UTC 30 Dec; 6 h limit). Check 52813047076
  and Deploy 52813047003 were still running; this push replaces that Deploy.
- For 4c-iii: probe.js and window.js also need behindPath, not only `park`/`swaps`.
- Deploy 52813808234 failed at deploy-pages ("No artifacts named github-pages", artifact was uploaded; same as 4b). Tests and build passed. Started again by hand: 52815602908.

## Runs read this session (30 Dec, ~18:40-18:48 UTC)
- Verify 52783194599 (3a): still `in_progress` after ~3h (started 15:41 UTC). Not over 12h, so not stuck; left running. 3a/3b still open.
- Deploy 52815602908 (4c-ii rerun): still `in_progress` when checked (started 18:42 UTC, only 5 min in). Not read as pass/fail yet.
- No Check or Deploy had failed, so this chat did the next open sub-step that does not depend on 3a: 4c-iii.

## 4c-iii notes
- `searchScreen` (solver.js) already handles twin-lamp screens (via `searchTwin`, returning optional `park`/`swaps`) and
  door-behind screens (via `behindPath`, used internally) with no extra caller changes needed. `routeController` and
  `replayScreen` (route.js) already read `park`/`swaps`/the behind flag.
- The only gap: `tools/bots/window.js` (`measureTrapWindow`, 2 spots) and `tools/probe.js` (`windows`/`mothwin`/`diag`
  diagnostic modes, 3 spots) built route objects by hand with `...(res.shakes ? { shakes: res.shakes } : {})`, dropping
  any `park`/`swaps` a twin-lamp search result carried. Replaced all 5 with `...extras(res)` (same helper `solveScreen`
  and `routes-io.js` already use) and imported `extras` from `./route.js` in both files. `node --check` on both files.
- Not changed: `hazardsOf` (no new hazard kind needed — twin-lamp swapping and walking back through a door are not
  clock-driven; any trap on those screens is already covered by the existing TIMED_TRAPS/clockPeriod paths, which
  already call searchScreen correctly).
- Not run here (no subagents, no local test runs; Actions-only per CLAUDE.md): there is still no level with `twinLight`
  or `doorBehind` registered (48 is not drafted yet), so this fix is unexercised by CI until 4d drafts level 48. 46/47
  (done) and 49 (drafted, unregistered) use neither mechanic, so Verify 52783194599 does not cover this change.

## 4c-iv notes
- Read at 19:05 UTC 30 Dec: Check 52817077307 and Deploy 52817077360 (3814842) green. Verify 52783194599 (3a) still
  running, only job `windows L46 s5`, since 15:41 UTC. Its 360 min limit ends about 21:41 UTC. 3a stays UNVERIFIED for that screen.
- Files: tools/bots/human.js, mind.js (`windowScore` takes the parked lamp), tests/twin-human.test.js.
- Twin lamps: before GO it parks one lamp if the held one cannot make the way safe, and swaps. While walking it swaps when
  the other lamp can do what the held one cannot. It waits to see its own swap.
- Door behind: looks the other way after the turn; traps go by progress.
- Screens with one lamp and no door behind take the same code path and random draws as before.
- Known limits for 4e: no test forces the bot to park and swap (the test twin screen may not need it), so that is
  UNVERIFIED until level 48 exists.


## 4d-i notes
- L48 is in drafts/chapter10.js (LATER_LEVELS, before 49). Test: tests/chapter10-drafts.test.js.
- Screen 3 has one lamp (the solver throws on twin lamps with moths). Owner can veto. Screen 1 keeps the level 1 slab but
  adds a second block, or nothing would be left after the fall.
- All numbers are untuned guesses; solvability is UNVERIFIED until the Routes run is read. Twin search cost is unmeasured
  (Routes limit 90 min).
- Read at 19:18 UTC 30 Dec: Check 52819956912 and Deploy 52819957112 green; Verify 52783194599 still running (L46 s5).

## 3a results (Verify 52783194599, on dd6e5c2; full table in bots-results.md)
- All jobs finished, including `windows L46 s5`. Levels 46 and 47: solvable, no soft-lock, timed safe windows meet the minimum.
- Recorded misses: medium-bot median deaths 4 on L46 and 2 on L47 (target 12-20); L47 mean 2.72 is easier than L46 5.77.
  By the owner's rule these are recorded and the work goes on. The owner can still ask for tuning rounds (two unused each).
- L46 screen 2 and L47 screen 4 sit at the 150 ms window floor, so tuning must not tighten those timings.

## 6a notes
- Trap kind `throw` (sections.js `hurl`): the block is absent until thrown, then flies from `from` to its own place and
  casts shadow on the way. Position-driven, so step(), probes and solver share it. Event `hand` starts the warning.
- Reversal: `flip.from` plus `flip.glint` (seconds). `glintOn(screen, x)` for the renderer, event `glint`.
- Tests: tests/boss-core.test.js.
- Known issues for 6c: renderer must hide `gone` blocks and draw hand and glint; human bot `recall` applies `throw.from`
  in world x to screen-local blocks (wrong off screen 1); window.js does not list `throw` in TIMED_TRAPS.

## 6b notes
- A block with `figure: true` is the giant figure. A lamp with `figure: true` is its light: it erases other shadows but
  not the figure's own (held light only, no twin lamps). Light behind the figure stretches that shadow over the gap.
- DESIGN CHOICE (owner can veto): the figure is an ordinary caster plus an ordinary lamp with that one exception.
- Known issues for 6c: draw the figure; human bot (mind.js) treats its light as erasing everything; phase 2 (glowing eyes
  in a blackout) still needs drawing.

## 4e results (Verify 52830500977, scope=48)
- Level 48: solvable, no soft-lock, safe windows meet the minimum (s3 is at the 150 ms floor).
- Recorded miss: median deaths 0 / 0 / 0, 100% clear (target 12-20). The owner can ask for tuning (two rounds unused).
- The report also fails level 99 (Dev Corridor, not a game level): "NOT RUN, no bot data". Not a chapter 10 result.

## 6c-i notes
- window.js measures `throw` like other position traps. The bot scorer knows the figure's light; bot recall places a
  learned throw in screen x. Solver needs no change: it probes through `applyTraps` and `supportedWith`.
- Not covered: the window check does not time the control reversal (chapter 6 flips are not timed either).

## 5b-iii results (Verify 52919106105)
- Level 49: solvable, no soft-lock, timed safe windows meet the minimum (s1 and s5 at the 150 ms floor).
- Recorded miss: median deaths 3 / 3 / 3, 100% clear (target 12-20).

## 6c-ii notes
- src/render-boss.js (figure, hands, glint); render.js hides a block until it is thrown; a glint screen shows the silver
  frame only once reversed. NOT SEEN on a device: nothing draws it until level 50 exists, and no test draws the canvas.

## 6d-i notes
- L50 in drafts/chapter10.js (LATER_LEVELS). Screen 1: two thrown blocks, reversal at 520. Screen 2: blackout plus wall
  (same parts as 49.4 and 47.4), the figure's eyes drawn over the dark. Screen 3: figure, its light, one tempting block.
- All numbers untuned; solvability UNVERIFIED until the Routes run is read. Nothing seen on a device.

## 6d-iii notes
- Level 50 clear: still golden light on the canvas, golden result card, "The True Ending". The wording is a placeholder
  for the owner to rewrite (src/flow.js). Not seen on a device.

## 6e results and round 1
- Verify 52936327730: level 50 solvable, no soft-lock. FAILED: screen 1 window 150 ms (needs 300, first `throw`).
  Screen 2 2000 ms; screen 3 has no timed hazard. Median deaths 0 (target 12-20): recorded.
- Round 1: both throws now start at x 230 (were 260 and 330), so the blocks land before they are needed. Warning 0.8 s and
  flight 0.6 s unchanged. Level 50's saved routes are stale until Routes finishes.

## Next
- Chapter 10 is finished. Nothing is waiting on a run. Owner play-test below.

## 7c handover (final)
Check 52954469219 and Deploy 52954469167 (21434ab, last change to the game) are green.
Verify 52977178045: all 51 rows solvable and soft-lock ok, no window short or unmeasured (L38 s8 unbounded, L46 s5 2325 ms),
levels 1-45 layout hashes identical to BASE_SHA.

Play-test (none seen on a device):
- Lamp swap on touch, mouse, keyboard (key X); footer with four buttons on a narrow phone.
- Level 50: thrown blocks, hidden-until-thrown drawing, figure, hands, glint, eyes in the blackout, control reversal.
- Level 50 screen 1 after round 2 (gap ends at 640): is it too easy?
- Level 50 clear: golden light, golden card, "The True Ending" (placeholder wording for you to rewrite).
- Levels 46-49 feel and difficulty. Hints are yours to write.

UNVERIFIED: control reversal timing (the window check does not time it); levels 46-50 on a real device.

Recorded misses, medium-bot median deaths (target): L26 4 (7-10), L41 9, L42 7, L43 7 (10-16), L44 17 (10-16, too hard),
L46 4, L47 2, L48 0, L49 3, L50 0 (12-20).
Recorded monotonic misses (easier than the level before): L24, L26, L38, L41, L42, L45, L46, L47, L48, L50.
