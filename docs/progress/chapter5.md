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
| 2 | Moth mechanic in src/core (lands, pulls the light, shake off), art, sound, visible warning | done | this commit |
| 3 | Teach the solver and the bots the Moth, unit tests | todo | |
| 4 | Portal mechanic in src/core, art, solver and bot support, unit tests | todo | |
| 5 | Levels 21 and 22 | todo | |
| 6 | Level 23 (Portal alone first, then the LEVELS.md screens) | todo | |
| 7 | Level 24 (harmless moths, falling perch) | todo | |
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

(next steps fill in below)

## Known issues to check in the final step
(filled in per step)
