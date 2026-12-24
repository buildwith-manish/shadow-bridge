# Chapter 5: The Moth (levels 21-25)

BASE_SHA: 147710e0c925e807508545ef7275cb4b85505d24
Changed levels: 21-25

Resume point: read this first, continue from the first step not marked done.
`docs/progress/bots.md` carries the same two lines (the verify identity job reads that file), so levels 1-20 are enforced as identical to BASE_SHA.

Rules for this task (from the request): work on main only; build steps (2-8) contain no tests, bot runs or hash checks; all verification runs in GitHub Actions in step 9; never weaken a test, rule or threshold, never widen SHADOW_TOLERANCE; levels 1-20 keep their layout hashes; the 9 to 10 monotonic dip is known and left alone; every new hazard is shown before it can hurt; the push token is passed on the command line one call at a time and never written anywhere (no file, no git config, no remote URL; git push uses a one-shot `http.extraheader`).

Mechanics: the Moth (steps 2-3), the Portal (step 4). Chapter 5 targets (LEVELS.md): 6-9 median deaths (medium bot), 2 traps per screen, 0.7 s warning, 1 screen per checkpoint. Teaching screens may have less.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Check and Deploy green on main, progress file, BASE_SHA, Changed levels (also in bots.md) | done | cf63a77 |
| 2 | Moth mechanic in src/core (lands, pulls the light, shake off), art, sound, visible warning | done | a0e7572 |
| 3 | Teach the solver and the bots the Moth, unit tests | done | 152ce48 |
| 4 | Portal mechanic in src/core, art, solver and bot support, unit tests | done | 07e5d32 |
| 5 | Levels 21 and 22 | done | 34f47c9 |
| 6 | Level 23 (Portal alone first, then the LEVELS.md screens) | done | e6f8258 |
| 7 | Level 24 (harmless moths, falling perch) | done | this commit |
| 8 | Level 25 (Swarm, giant moth's own shadow) | todo | |
| 9 | FINAL: verify scope=chapter5 levels=21,22,23,24,25,99, fix, routes.yml, then scope=all max_reruns=25 | todo | |

## Step 1 log
- Check 51656288943 and Deploy game 51656288995 are green on main at 147710e (the commit before this task). That commit is BASE_SHA.
- `docs/progress/bots.md`: BASE_SHA and "Changed levels: 21-25" set.
- Reading done: CLAUDE.md, LEVELS.md (chapter 5, chapter table), chapter4.md and its mechanic files, bots.md, src/core, src/data, tools/bots, tools/windows.js, tools/level-rules.js.

## Decisions

### Step 2 (files: src/config.js MOTH_* / SHAKE_*; src/core/moth.js new; src/core/compile.js `moths`; src/core/game.js `updateMoths`, carry in `updateLight`; src/render-moth.js new; src/render.js; src/audio.js; src/main.js; src/input.js `reanchorDrag`)
- **Moth data** (raw screen field `moths: [...]`, at most 4 per screen): `land` (respawn-clock seconds, at least MOTH_WARN + 0.3 so the warning is on screen first), `dir`, `speed` (default 90 units/s), `wobble {amp, period}`, `flip` (the pull turns around every `flip` s), `leaveAt` (a walker mark that lures it away, with a lamp), `stay`, `fast` (lands MOTH_WARN after the light moved faster than this, walking only), `size` small / moth / giant (drawing), `silent`, `lure`, `harmless: 'circle' | 'leaf' | 'perch'` (+ `perch: blockIndex`). `land` is rounded to 0.025 s (3 ticks) at compile time so the solver can align a GO clock to a layer boundary.
- **Warning**: MOTH_WARN = 0.7 s (the chapter 5 value). The moth flies in from the side, a "!" bubble sits over the light, and a dashed arrow shows which way it will pull. Wing flutter sound (twin, skipped for `silent` moths: the visible warning always stays). A 'trap' event with kind 'moth' fires at the start of the warning (the bots remember it like any trap).
- **Landed**: from the tick after `land` (strictly after) the light is carried: `g.carry` = sum of the moths' pulls, applied instead of the finger chase, then `clampLight` as always (zone, view, blocks). Works in READY too, so a moth that lands before GO carries the light before GO. The finger cannot steer a carried light. Letting go is a real choice (22.1).
- **Shake**: wiggle the finger back and forth. The detector (`updateMoths`) counts a finger step only if it is at least 3 units, within 15 ticks of a turn-around, capped at 20 per tick; 480 units shake every landed moth off. A straight drag never shakes (no turn-around), hand jitter (< 3 per tick) counts for nothing. Arrow keys: every change of direction counts 48. The light is free on the very tick the shake completes. `g.mothEp` counts visits that ended (shake or lure), for the route controller.
- **Leave by itself**: `leaveAt` (walking only, uses the walker's x from the previous tick like every trap) or `stay`.
- **Phone drag**: when a moth leaves, `reanchorDrag()` re-does the grab offset from the finger's place, so the light stays where the moth took it and does not fly back to a finger that is still down. Lifting the finger is "let go".
- **Art**: `drawMothShape` (small / normal / giant), leaf (green, stem and vein, never flaps), perched moth (sits on the block's top-right and hides its crack; `mothHidesCrack` turns the crack tell off until the Faller starts, then the moth flies off for 0.9 s while the 0.8 s warning shows the crack), the circling harmless moth, a folded moth resting in the zone corner for `fast` moths (so the hazard is on screen before it can act). A ring around the light fills while you shake, with the word SHAKE!.
- Geometry of levels: none yet (this step is the mechanic only). Not run (build step).

### Step 3 (files: tools/bots/solver.js `searchRail`, `goClocks`; tools/bots/route.js; tools/bots/routes-io.js; tools/probe.js; tools/bots/window.js; tools/bots/human.js; src/core/game.js light trail; tests/moth.test.js new)
- **Solver**: every screen with a moth that lands goes through `searchRail` (it already carries per-node state for moving blocks; with no moving block it carries none). A moth landing after GO turns every free light cell of its landing layer into a *carried item* (exact light position, per-tick `present` moths, the game's own pull and `clampLight`, support checked at every tick, slack ring included). An item becomes a free node again by a **shake** (route wiggles for SHAKE_LAYERS = 20 layers = SHAKE_NEEDED / WIGGLE_STEP ticks, released at the nearest cell) or by itself (every moth on it left: `leaveAt` / `stay`). Never releasing is "let go". The search can miss a route, never invent one: every route is replayed through `step()`.
- **GO clocks of a moth screen**: a clock on the 0.25 s grid (a multiple of 0.025 s, so the landing falls on a layer boundary) where each moth lands at least 0.1 s after GO, or landed at least 2 s before GO (the route's controller shakes it off in READY). A clock in between has no route (`found: false`), never a silent pass. At most 8 clocks are tried, evenly spread.
- **`fast` moths**: the solver caps the light's speed at 0.7 x the threshold (so the route never calls the moth) instead of modelling it.
- **Routes** carry `shakes: [tickOrNull, ...]`, one entry per moth visit after GO, the tick (after GO) at which the wiggle starts (null = it leaves by itself). `routeController` wiggles (pointer +-8 per tick, around the last pointer) when a moth sits on the light and the tick has come; in READY it wiggles whenever a moth sits on the light. Visits that ended before GO are not counted (`readyEp`). routes-io saves and loads `shakes`; probe.js and window.js carry it.
- **Light speed**: `g.lightSpeed` is the net distance over the last 18 ticks (0.15 s), so a shaky hand does not call a fast moth.
- **Windows** (`tools/bots/window.js`): `hazardsOf` lists 'moth' (a harmless one is no hazard, so no window is asked for it). A screen with a moth is measured like a Faller screen (finger early and late, 600 / 450 / 300 / 150 ms, from the soonest GO clock the solver models); a moth with a clock-driven part is sampled over GO clocks. A moving block together with a moth is sampled over the block's period (a moth alone does not make "moving + trap" fail loudly).
- **Human-like bot**: sees a moth flying in (it holds GO until it has landed and been dealt with, up to patience + 2 s), sees which way it pulls and whether it sits on the light (delayed like everything it sees). READY: it shakes it off. Walking: it predicts the carried light 0.1 to 0.6 s ahead and lets go only if the shadow still looks safe there (score >= 4), otherwise it shakes (finger wiggles +-20 units every 8 ticks at its own hand speed). The finger rides along with a carried light. It stops wiggling as soon as the moth is gone. After a `fast` moth has come, it keeps its hand under 220 units/s for good.
- **Tests** (tests/moth.test.js, NOT run, build step): data and validation, pull (wobble, flip), warning and carrying, silent warning, the shake detector (wiggle yes, straight drag / jitter / nothing no, keys), lure and stay, harmless moths, fast moth, respawn, hazardsOf, go clocks, solver route + replay (landing mid-walk and before GO), human-like bot wins most tries.

### Step 4 (files: src/config.js PORTAL_R; src/core/compile.js `portals`; src/core/game.js `portalFold`, `isSupported`, `supportedWith`, `analyzeBridge`, 'portal' event; src/render-portal.js new; src/render.js; src/audio.js; src/main.js; tools/bots/mind.js; tools/bots/human.js; tests/portal.test.js new)
- **Portal rule**: a screen may have one `portal: { a, b, r }` (local x of the two rings, r defaults to 40). Standing at ground x inside one ring (|x - ring| <= r), you are supported if x is under a shadow OR the same offset inside the OTHER ring is under a shadow. It works both ways. Only shadows are carried: lamps and blocks stay where they are, an erasing lamp still erases at the real x. One rule `portalFold(screen, x)` is used by the walk (`isSupported`), the solver and the probes (`supportedWith`) and the UI guide (`analyzeBridge`), so the game, solver and bots cannot disagree.
- **Solver**: nothing to add, it already calls `supportedWith`. **Bots**: the human-like bot's eye (`windowScore`, `marginPortal`) counts a point in a ring as covered when the other ring's matching point is, but only as deeply as it is inside the ring (r - distance to the ring centre), so it keeps off the edge of a ring like a person would.
- **Art**: two violet rings standing on the ground with a bracket on the ground (how far each ring reaches), a dotted arc between them, the letters A and B, and a copy of the shadow that falls in one ring drawn inside the other (clipped to the ring's column of ground). Sound: a soft swirl when the walker steps into a ring ('portal' event, once per life).
- Validation: both rings, r 20-90, no overlap (distance >= 2r + 20), both inside the portrait view, at least one over the gap.
- Not run (build step).

### Step 5 (files: src/data/levels.js levels 21 and 22; src/data/sections.js `moth`, `portal`, `bridge` takes `moths` / `portal`; plus a mechanic extension in src/core/moth.js, game.js, tools/bots/solver.js, human.js, src/render-moth.js, tests/moth.test.js)
- **Mechanic extension decided while authoring (not a bug fix of step 2/3): position-triggered landing `at`.** A moth with a clock landing (`land`) lands at a time that depends on when the player pressed GO, so a bot (and a player) who is slow to press GO meets it somewhere else on the screen, and the solver has to guess GO clocks. A moth with `at` lands when the walker reaches that x (like a Faller: by position), is seen MOTH_WARN (0.7 s) of walking before, and the solver models it at a fixed layer whatever the GO clock. The mark is moved a hair under a whole number of 3-tick slices at compile time. It must be at least 0.7 s of walking after the spawn point (validated) so the warning is on screen first. `land` stays for 21.1 (lands before GO) and for 'lands during READY' cases. Levels use `at` for every moth that lands mid-walk.
- **Bots learn which choice killed them**: the human-like bot remembers, per screen, what it did with the moth when it last died ('shake' or 'letgo') and does the other thing next time (otherwise a screen that needs letting go, 22.1 and 22.2's first half, could never be learned by it).
- **Level 21 "Visitor"** (4 screens): 21.1 slab, a moth lands before GO (clock 1.0 s, seen from 0.3 s), pulls up: shake it off in READY. 21.2 a high narrow block, light close above it (the shadow shrinks as the light rises; window about 50 wide at the start), the moth lands at x 430 and pulls up (70/s). 21.3 the `pair` screen of level 6-ish geometry, it pulls down (70/s), the light sinks past the high block. 21.4 slab, it pulls up-right (70/s), toward the corner. 0.7 s warning everywhere (MOTH_WARN).
- **Level 22 "Use the Moth"** (4 screens): 22.1 a thin block (40 wide) high up with the light close above it: the shadow moves about 3.9 x the light's speed the opposite way, so a moth that carries the light left at 45/s moves the shadow right at walking speed: let go (shaking it off, or holding the light still, loses the shadow). 22.2 the same with a pull of 80/s: the shadow runs ahead of the walker, shake it off after a while and steer by hand. 22.3 the screen of 17.2 (a shy stone) with a moth that carries the light right, toward the stone, so the stone is pushed on. 22.4 the slab with two moths: up (at x 420), then left (at x 540).
- All of this geometry is first-draft arithmetic and NOT checked by any run (build step). Expect the final step to retune positions, `at` marks and pull speeds.

### Step 6 (file: src/data/levels.js level 23)
- **Level 23 "Flutter"** has FIVE screens: the new first screen (the Portal alone: two blocks with a hole between their shadows, one ring in the first block's shadow, the other over the hole, nothing else happens), then the four of LEVELS.md. The Portal comes back in screen 5 (mixed with the moth and the lamp), as LEVELS.md asks for ("show it alone first, then mix it with this level's traps"). It is NOT on 23.2 to 23.4, so each of those has one new thing at a time (moth + Faller, moth + Ghost, moth + blinking lamp).
- 23.2: the 15.2 blocks with the sweeping lamp taken off; the Faller warns 0.7 s (chapter 5), the moth (`at` 440, up, 60/s) lands after the Faller's mark. 23.3: the 7.2 blocks, the first block turns Ghost at x 270 (0.7 s warning), the moth (`at` 400, right, 60/s) lands later. 23.4: the 12.1 slab with its blinking lamp (1.2 s on, 3.2 s off); the moth (`at` 420, up, 60/s) lands mid-walk.
- 23.5: a switch lamp at the far wall (aim 60 degrees: away from the bridge, harmless) flickers 0.7 s from x 398 and is on from x 520.5; the moth lands at x 398 (down, 70/s) and `leaveAt` 521 (the lamp's on-mark) lures it away, drawn as a moth leaving for the lamp. Letting go is a valid answer here: it carries the light down for about 50 units and leaves.
- Not run (build step). A moth plus a moving block is not used (the window tool would sample over the block's period; kept simple).

### Step 7 (files: src/data/levels.js level 24; src/core/game.js `goneAt`; src/render-moth.js lured moth flies to its lamp)
- Slip from step 6 (written here, not fixed there): the step 6 notes say a lured moth is "drawn leaving for the lamp"; the drawing was only added in this step (`st.goneAt`, 0.8 s flight to `lure`).
- **Level 24 "Harmless"**, 4 screens, no teaching screen: the difficulty comes from the screens' own traps, not the moths. 24.1 `harmless: 'circle'` (5.1's three Fallers, warning 0.7 s). 24.2 `harmless: 'leaf'` (the 7.2 Ghost screen, warning 0.7 s): a leaf drops onto the light like a moth would and lies there; it is green with a stem and vein and its halves never flap. 24.3 a real moth with `silent: true` (no wing sound; the flying-in picture, the "!" and the arrow are the warning), up at 70/s, lands at x 420. 24.4 the moth `perch`es on the 15.2 block that falls (the Faller's crack is hidden until the walker passes the mark, then the moth flies off for 0.9 s while the crack shows for the 0.8 s warning, now 0.7 s); the moth does nothing to the light.
- A harmless moth sends no events, takes no part in the solver (`acts` is false), and gives no hazard for the window tool.
- Not run (build step).

(next steps fill in below)

## Known issues to check in the final step
- Everything in steps 2-3 is unrun. First checks: tests/moth.test.js (the shake count tolerance, the two solver tests, the bot test), the carried-item search (speed, and whether it finds routes at all with SHAKE_LAYERS = 20), `measureTrapWindow` on a moth screen (needs routes with `shakes` to replay through `replayScreen` with a shift).
- A shake takes 0.5 s of wiggling at the very least with the routes (WIGGLE_STEP 8 per tick); a real player's wiggle is at least as fast, the bot's takes 0.7-1.1 s.
- `reanchorDrag` and the SHAKE ring are not play-tested (no browser run in build steps).
