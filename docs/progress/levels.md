# Shadow Bridge: build progress

This file is the resume point. Update it after every step. If a session stops, read it first.

Repo: `buildwith-manish/shadow-bridge`, branch `main`, plain JavaScript + Vite.
Rule for the push token: it is used only on the command line for one push at a time. It is never written to any file, git config or remote URL.

## Phase status

| Phase | Scope | Status |
|---|---|---|
| 0 | Read LEVELS.md and src/, write this file, list unclear items | DONE |
| 1 | Drag while walking, scrolling camera, checkpoints, instant retry, headless simulation | DONE (OK given) |
| 2 | Bots (solver, human-like, lazy), proven on the current 5 levels | DONE, waiting for Manish's OK |
| 3 | Chapter 1 (levels 1-5), phone playtest by Manish | DONE on bot testing only, not human play-tested; death targets still missed (too easy for bots), waiting for Manish's real play-test |
| 4 | Chapters 2-10, one at a time, new features and bosses | not started |
| 5 | Polish: deaths, sounds, shake, skip option, secrets, death count | not started |

## Decisions taken (Manish's OK applies to all open items)

All six **DECIDE** items above are taken at their proposed default, per Manish's instruction to use the default for every open item:
1. `checkpoint` flag per screen, default true (decided now, used from ch. 7).
2. Lazy bots may fail level 1 too (screen 2 needs movement). Not weakened.
3. Chapters 1-4 keep the literal 0-2/3-6 star rule; chapters 5-10 use <= half the low target for 3 stars, <= the high target for 2 stars.
4. Skip-ad is a stub hook only, no ad SDK, no new dependency (phase 5).
5. L11.2: a slider block moves toward the walker's light x and does the shielding; the player's own light cannot shield from a lamp it isn't tied to.
6. Feature levels (3, 8, 13, 18, 23, 28, 33, 38, 43, 48) each get one extra screen at the start that shows only the new feature alone, before mixing it with the level's traps. These levels are one screen longer than LEVELS.md's screen count.

## CI speedup (before phase 3 build)

- `tools/level-hash.js`: new `--scope` flag (`all` / `chapter4` / `2,3` / `16-18`). Narrows the `ids` the `hashes` job emits, so the `solve` / `windows` / `bots` matrices only cover the levels being worked on. Dev levels are always included. `identity` and `unit` are never scoped: they always check everything.
- `.github/workflows/verify.yml`: new `scope` input (default `all`), passed to `level-hash.js`. `max-parallel` on `solve`, `windows`, `bots` and `flagged` dropped from 40 to 20.
- Plan for using it: each phase-4 chapter is run with `scope=chapterN` while that chapter is being built (fast: only ~5-6 levels get a job), and the task's **last** step for that chapter reruns with `scope=all` so every earlier level is reconfirmed unchanged (cheap: unchanged levels are a cache hit) before it is called done.
- Not done (deferred, not needed yet): per-screen job splitting for `solve`/`windows`. Today's slowest job (level 4's window scan) is ~14 minutes against a 90-minute timeout, so there is no job actually timing out or dominating the critical path. If a chapter-4+ level (more screens, a moving-block boss phase) pushes a `solve` or `windows` job close to its timeout, split that one level's job into one job per screen (`--screen N` on the tool) plus a cheap assemble step, rather than restructuring every job now for a slowness that has not happened.
- Bot runs were already seed-sharded for flagged reruns (3 shards of 100); that satisfies "bot runs into seed shards" as written.
- npm is already cached in the `unit` job (`actions/setup-node` with `cache: npm`); the per-level jobs have no npm dependencies to cache (`.github/actions/node-ci` only sets up Node).

Each phase ends with: `npm run build`, all tests passing, one commit pushed to main, and a short "could not verify" list. Then stop and wait for OK.

## Step log

- [x] Read LEVELS.md (489 lines) and all of src/ (17 files).
- [x] Baseline `npm ci && npm run build` passes on the untouched repo.
- [x] Probed shadow geometry numerically (see "Geometry facts").
- [x] Wrote this file and the unclear-items list.
- [x] Phase 1 code: headless core (`src/core/`), data (`src/data/`), UI rewired onto the core. Old `sim.js`, `world.js`, `levels.json` removed.
- [x] Phase 1 tests: `npm test`, 23 tests, all pass (`tests/core.test.js`).
- [x] Phase 1 phone-size check: headless Chromium, 390x844 touch, real CDP touch events. Dev corridor (3 screens) beaten, 1 death, no console errors, no page overflow.
- [x] Phase 1 build passes.
- [x] Phase 1 commit + push: `5863816` is on origin/main.
- [x] Re-verified in a fresh session: `npm ci`, `npm run build` and `npm test` (23/23) pass. A scan found no tokens in the tree, and `.git/config` has a plain remote URL.
- [x] Manish gave the OK for phase 2. Decisions 1-6 not answered, so the defaults in the table below apply.
- [x] Phase 2 step A: probe API in core (`probeBlocks`, `supportedWith`, `gameAtScreen`; `clampLight` takes explicit blocks). 23 old tests still pass.
- [x] Phase 2 step B: solver written (`tools/bots/solver.js`, `route.js`, `routes-io.js`, CLI `tools/solve.js`). Slack is proven by replay with the finger off-route. Routes for levels 1-5 and 99 saved in `tests/routes/level-N.json`, all solved.
- [x] Phase 2 step C: human-like bot and lazy bots written (`tools/bots/human.js`, `lazy.js`, `mind.js`, `play.js`, `rng.js`). Smoke test on levels 1,2,3,99: human wins 20/20, lazy fails all. Full 200-seed run is in the report.
- [x] Phase 2 step D: `tools/report.js` -> `docs/bot-report.md` (repeatable, same bytes on rerun). Rules for the two flags are tested on made-up numbers (`tools/ladder.js`).
- [x] Phase 2 step E: `tests/bots.test.js`, 49 tests pass, `npm run build` passes.
- [x] Phase 2 commit + push: the commit that adds this line (see `git log`).
- [ ] WAITING for Manish's OK before phase 3

## Phase 3 log (branch phase3-chapter1)

- [x] Faller in core (`applyTraps`), level validation, `faller()` section helper, solver support, `tests/faller.test.js`.
- [ ] Next: cracked-corner tell and crunch in the UI; make the human bot and `tools/bots/window.js` handle fallers (window.js still fails a screen with traps as unmeasured); Runner door; pressure plate; levels 1-5.

Merged to main (0ecaf4c): unit tests, build, identity and the deploy passed. From now on work goes on main; push only what keeps unit tests and build green. Fixed: the verify report job pushed to main even from a branch run. CI log downloads are blocked in the chat sandbox, so read failures from check-run annotations.

## How to run the bots (phase 2)

- `npm run solve [ids] [-- --quick]`: the solver proves every screen and saves `tests/routes/level-N.json`. Needed after any level data change. About 5 minutes for all 6 current levels on 2 cores (level 4, with a moving block, takes about 4 minutes).
- `npm run report`: replays the saved routes, runs 200 seeded human-like attempts and both lazy bots per level, writes `docs/bot-report.md`. About 15 s.
- `npm test`: 49 tests. A saved route is tied to the level data by a hash. If a level changes and its routes are not re-proven, the test fails and the report says STALE.
- Bots live in `tools/bots/` (not in the shipped bundle: the build output is the same size).

## Phase 2 results

- Solver: all 5 current levels and the dev corridor are solved. Every route was replayed through the real `step()` with 0 deaths, per screen and as a whole level. Slack (finger error the route survives, proven by 16 replays per level) is 60 or more everywhere except dev corridor screen 2 (40, the only screen that needs a moving light).
- Human-like bot, 200 seeded attempts per level: wins 100%, median 0 deaths on all 6 levels, no stuck, no soft-lock.
- Lazy bots (still, follow): both fail every level on screen 1, including level 1.
- Flags raised: none. The five levels are all below their chapter 1 target (2-4 deaths). That is noted in the report, and not changed, because phase 3 replaces them.
- Mistakes found and fixed on the way (each by a test or a replay, none by widening a tolerance): the slack search first claimed 60 on screens where a replay with a shaky finger died; the cause was zig-zag routes and unchecked ticks between layers. Fixed by choosing the nearest parent and checking a ring around the light on every tick. Dev corridor screen 2 went from a claimed 0 to a verified 40 once routes were smoother.

## What the repo was at the start

- A one-screen prototype: place the light, press GO, walk. Five levels in `src/data/levels.json`, stars by move count.
- Game logic (`world.js`, `sim.js`, `flow.js`) imports the DOM and audio, so it cannot run headless.
- Only `config.js` and `geometry.js` are pure.
- The light is frozen when the walker moves. No camera, no checkpoints, no traps, no deaths counter.
- The 5 existing levels are NOT the LEVELS.md chapter 1. They are kept as the "current 5 levels" for the bots in phase 2, and are replaced by the real chapter 1 in phase 3.

## Architecture decisions (phase 1)

- `src/core/` is pure JS with no DOM, no `Math.random`, no `Date`, no `performance`. A test scans for this.
- Fixed time step `DT = 1/120 s`. `step(game, input)` is the only way the world advances. The browser loop and the bots both call it.
- Input per tick: `{ target:{x,y}|null, move:{x,y}|null, go:bool, retry:bool }`. Pointer/touch gives `target`, arrow keys give `move`.
- The light follows `target` at a capped speed (`LIGHT_SPEED = 900` units/s). This is a game rule, so humans and bots drag under the same limit.
- The light position is stored relative to the camera (screen-local), so it stays on screen when the camera moves.
- A level is a list of screens. Each screen is 960 units wide. World x = screen index * 960 + local x.
- Flow of a screen: READY at its checkpoint (light at the screen's start spot) -> GO -> walker walks at a constant speed while you drag -> reaches the next screen's checkpoint -> READY again.
- Death: the walker falls, about 0.55 s later it is back at the last checkpoint in READY, light reset, traps reset. No popup. Death counter +1.
- Block motion and (later) traps run on a clock that restarts at each respawn. Pre-GO waiting is allowed, so GO timing is a player decision.
- Stars come from deaths: 3 for 0-2, 2 for 3-6, 1 for finishing (LEVELS.md core rules).
- Levels live in `src/data/` as JS, built from reusable screen sections (`src/data/sections.js`).

## Geometry facts (measured with the real `geometry.js`)

1. Shadows move OPPOSITE to the light. Light moves right, shadows on the ground move left. Rate is `(385 - blockY) / (blockY - lightY)`, so higher blocks shift faster.
2. A light close to a block gives a huge shadow. Block at y=250, light at y=200 shadows x 0..960. So a gap is never "too wide for one shadow" unless the screen limits how close the light can get. Screens that need movement MUST use `zone` (the light zone) to cap how high or low the light can be.
3. A light level with or below a block gives no ground shadow at all (`null`).
4. A lower block (nearer the ground) gives a narrower shadow that moves less. It does not give a longer one.
5. Shadow forgiveness is `SHADOW_TOLERANCE = 7` units. It stays at 7 for the whole game.

## Unclear, contradictory or impossible items in LEVELS.md

"Default" is what I implement unless you say otherwise. Items marked **DECIDE** need your call before the phase that uses them.

### Needs a decision

| # | Where | Problem | Proposed fix (default) |
|---|---|---|---|
| 1 | Core rules vs "Screens per checkpoint" table (ch 7-10 say 1-2, ch 9 says 2) | The core rule says every screen ends in a checkpoint. The table says a checkpoint can cover 2 screens. | Each screen has a `checkpoint` flag, default true. With false, the walker keeps walking into the next screen with no GO. Decided in phase 4 (ch 7). **DECIDE** |
| 2 | Bot spec: "Lazy should fail every level after level 1" vs L1.2 "gap too wide for one shadow, move the light as you walk" | If screen 2 of level 1 needs movement, a lazy bot that holds still fails level 1 as well. Also "drag straight to the goal" moves shadows the wrong way (fact 1). | Lazy fails level 1 too (screen 2). The report shows this and I do not weaken it. If you want level 1 lazy-beatable, screen 2 needs a static solution and is no longer a movement lesson. **DECIDE** |
| 3 | Core rules: stars 3 for 0-2 deaths, 2 for 3-6 | Targets reach 6-9 deaths from chapter 5 on and 12-20 in chapter 10, so a normal first try is always 1 star there. | Keep the rule for chapters 1-4. For chapters 5-10, 3 stars at <= half the low target, 2 stars at <= the high target. Needs your OK. **DECIDE** |
| 4 | "Skip option: rewarded ad" | An ad needs a third-party SDK. That is a new dependency. | Phase 5 ships a skip after N deaths with a stub hook for the ad. No SDK without your OK. **DECIDE** |
| 5 | L11.2 "Move your light so a block shields the bridge" | The second lamp is fixed, so moving YOUR light cannot change what shields from it. Only block positions can. | A block moved by another mechanism does the shielding (a Faller, a slider, or L18's Shy stone). For L11.2 use a slider block that moves toward the walker's light x. Needs design call in phase 4. **DECIDE** |
| 6 | "Show it alone first" for the new features at L3, 8, 13, 18, 23, 28, 33, 38, 43, 48 | The screen lists for those levels never include a feature-only screen. | Add one extra first screen per such level that shows only the feature. That makes each of those levels one screen longer. **DECIDE** |

### Geometry problems (impossible as written) and fixes

| # | Where | Problem | Fix |
|---|---|---|---|
| 7 | L1.2 and every "move as you walk" screen | Fact 2: one close light covers any gap. | Every screen sets a `zone` that stops the light getting close to the blocks, so a wide gap needs movement. The bots check that a static light does not solve it. |
| 8 | L4.3 "drops onto a lower spot that casts a longer shadow" | Fact 4: lower block, narrower shadow. | Reword to "a steadier, narrower shadow that moves less". Level design uses that. |
| 9 | L28 Gravity flip, "crosses on the ceiling" | There is one ground plane (y=385) and the light is clamped above it. | Make the shadow plane a parameter. Ceiling screens use a mirrored plane. Phase 4, ch 6. |
| 10 | L23 Portals "a shadow entering one ring comes out of the other" | Shadows are polygons, not rays, so they cannot enter a ring. | Portals act on the 1-D ground support: support at ring B x+d = support at ring A x+d for |d| < ring width. |
| 11 | L8 Sliding rail "move a block by touching its shadow with your feet" | Block moves, shadow moves, walker is on the shadow: a feedback loop, and "touching" is undefined. | Rule: while the walker stands on the block's shadow, the block advances along its rail at half walking speed. Fixed, position-driven. |
| 12 | L10 phase 3 "step back" | The walker only walks forward. | "Step back" = do not press GO yet. Timers run in READY, so waiting is the step back. |
| 13 | L12.1 "cross during the off part" vs L12.2 "No pausing" | Implies the walker could pause in 12.1. | The walker never pauses mid-walk. GO timing during READY is the pause. |
| 14 | L33 Shrinking lamp, L48 Twin lights | Reach per walker position is fine. Twin lights need a way to pick a lamp on a phone. | Tap a lamp to select it, drag moves the selected lamp. |

### Fairness and consistency

| # | Where | Problem | Fix |
|---|---|---|---|
| 15 | "Every trap has a tell" vs L24.3 (silent Moth), L39.4 (blackout with no sputter) | These break the tell rule on purpose. | Keep them, but they must still be survivable on a second try and need a visual tell (audio-only tells fail on a muted phone). Every audio tell gets a visual twin. |
| 16 | L9.3 "The hint text says the left block is fake" | The hint bar is trusted everywhere else. | Put the lie on an in-world sign, not the status bar. |
| 17 | "Loose, comfortable dragging on a phone" | Not measurable as written. Tolerance cannot be widened. | The solver measures slack: the largest radius r so a route exists when the safe light region is shrunk by r. Rule: r >= 30 units (about 15 CSS px on a phone). Screens below that get redesigned. |
| 18 | "More than 50% above its death target" | The target is a range. | Compare to the top of the range x 1.5. |
| 19 | "Easier than the one two before it" | Medians are noisy and chapter targets are flat. | Flag only if median deaths are lower than level n-2 by more than 1 death. |
| 20 | "First surprise within 30 seconds" vs level 1 having no trap | The first trap (L2.2) comes after about 40-60 s. | Accept up to about 60 s, or move a Faller into L1.2. Left as is. |
| 21 | L39.2 fake "level complete" card | Needs a clear close button, and my own rule: it must not block touch input to the light. | Card is non-blocking except its close button. |
| 22 | The existing repo vs LEVELS.md rules | Repo uses `levels.json`, stars by moves, and no deaths. | Levels move to JS modules in `src/data/`. Stars by deaths. Save key bumped so old star data is not reused. |

## How to try phase 1

- `npm run dev -- --host`, open `/?dev=1` on your phone (same Wi-Fi). The last level, "Dev Corridor", has 3 screens: camera scroll, checkpoints, and a wide gap that cannot be crossed with a still light.
- Controls: drag anywhere (touch or mouse) to move the light, also while walking. Arrow keys move the light (Shift = fine). Space/Enter or GO = walk. Z/Backspace or Retry = back to checkpoint (no death). R or Restart = whole level.
- `npm test` runs the headless tests. `?dev=1` also exposes `window.__sb` for QA only.

## Phase 1: what I could not verify

- Real touch on a real phone. Only a headless Chromium with simulated touch was used.
- Feel: light speed cap (900), walk speed, camera easing and the 0.55 s retry delay are guesses.
- The phone run used a polling tracker, so its 1 death comes from reaction lag. It is not a human-like result.
- Sound was not heard (no audio device). Only that the code runs without errors.
- The 5 current levels are only shown beatable by a greedy tracker. Proof by the solver is phase 2.
- Level 4 and 5 blocks now keep moving while you walk (before, they froze). Phase 2 will show if they are still fair.
- The browser for the phone check needed system libraries unpacked into /tmp. Nothing from that is in the repo.

## Phase 2: what I could not verify

- The human-like bot is an optimistic player. It has a 200-300 ms late view, a slow shaky finger, a short look-ahead and a memory, but it never misunderstands a screen. With no traps yet, a real person will die more than its 0. Its medians are a floor, not a forecast, until the traps of phase 4 exist. A test shows its settings do matter (a clumsy variant dies 10x more).
- Traps, boss phases and the other new features do not exist yet. The solver, the route replay and the bot's trap memory (`memory.traps`, filled from a 'trap' event) are written for screens that are a gap plus blocks. Each trap type in phase 4 needs its own solver support, and I will add it with the trap. A boss phase is a screen to the solver, so it fits.
- The solver samples GO times every 0.25 s over the slowest block period. "Solved" is a proof (a replayed route). "Not solved" only means none was found.
- Slack is a lower bound: the search stops at 60, and uses stricter-than-needed grid checks. Whether 30 units really feels loose on a phone is not tested.
- A whole-session note: the sandbox lost the `.git` folder between my sessions. I re-attached with `git init` + `fetch` + `reset` (no file touched). The history on GitHub is unchanged.
- The phone-size browser check of phase 1 was not repeated: phase 2 changed no UI code (only added exports and a default argument in `src/core/game.js`, covered by the 23 old tests).

## Change log

- Phase 0: docs only.
- Phase 2: added `tools/` (bots, solve, report, ladder rules), `tests/bots.test.js`, `tests/routes/`, `src/data/chapters.js`, `docs/bot-report.md`, `docs/level-changes.md`. `src/core/game.js`: `clampLight` takes an optional blocks list, new exports `probeBlocks`, `supportedWith`, `gameAtScreen`. No level data changed.
- Phase 1: added `src/core/*`, `src/data/*.js`, tests, camera/checkpoint/retry UI. Dev corridor screen 2 was redesigned once: the first version had a static solution (light at 742,70), so it did not prove drag-while-walking.

## Phase 3, session 2 (branch phase3-levels)

Steps: 1 Faller support, 2 Runner door, 3 pressure plate, 4 levels 1-5, 5 verify.

- [x] Step 1: crack tell and crunch in the UI, `trap` event, human bot memory of fired traps, timing windows for trap screens.
  Decision (open to correction): traps fire by position, so their "safe timing window" is how early or late the whole finger motion may run (searched, then replayed), tested at 150/300/450/600 ms.
  `.github/workflows/ci.yml` added: unit tests and build on work branches.
- [x] Step 2: Runner door (`runner: { at, to, warn }` on the last screen), tiny feet as the tell, position-driven, `tests/runner.test.js`. It cannot kill (the right ledge is solid), so it has no timing window.
- [x] Step 3: Pressure plate (`plate(block, at, rest)`): a mark on the walking line that slides a block up or down. Position-driven, so solver, bot memory and timing windows use the same code as fallers. `tests/plate.test.js`.
- [x] Step 4.1: level 1 replaced (First Cast).
- [x] Step 4.2: level 2 replaced (Loose Stone).
- [x] Step 4.3: level 3 replaced (Domino).
- [x] Step 4.4: level 4 replaced (Trust Issues).
- [x] Step 4.5: level 5 replaced (Rockfall Hall).

## Merged to main with failing tests (Manish's instruction)

From now on there is one branch, `main`. Chapter 1 was merged before it was green. Still failing:
- `tests/core.test.js`: the tracker does not finish levels 2, 3 and 5.
- `tests/bots.test.js`: the brute-force "needs movement" check ignores traps and plates (level 3 screen 1).
- Verify (`scope=chapter1`, then `all`) not run. Missed death targets not yet recorded in `needs-playtest.md`.

## Phase 3, finishing session (main only)

Steps: 1 deploy gate, 2 fix the 4 failing tests, 3 verify chapter 1, 4 death-target retunes, 5 verify all.

- [x] Step 1: `deploy.yml` runs `npm test` and `npm run build` before it publishes. A red test now blocks the deploy.
- [x] Step 2 (step 1 is c262092; green at 3110432, Check run 51310922751, and deployed): the greedy tracker and the brute-force static check in `tests/helpers.js` now use block positions at the time the walker gets there (`probeBlocks`). Same tolerance, same assertions. The brute force no longer skips screens with moving blocks. All test loops have a tick limit.
- Layout changes (levels 2, 3, 5): L2 screen 2, L3 screen 3, L5 screens 1 and 3 could be crossed with a still light. Replaced with layouts found by `tools/probe.js design` (still-light brute force fails, solver route with 30 units of slack, tracker wins). This also fixes the tracker on level 2. Not counted as the death-target retune.
- `.github/workflows/routes.yml` regenerates solver routes and commits `tests/routes/`.
- Second layouts for L2 screen 2 and L5 screens 1 and 3 (the first were invalid data on L5 and unwinnable for the human-like bot on L2). The probe search now checks both.
- Routes for levels 2 and 5 regenerated (run 51303764061): all screens solved.
- Level 3 screen 3: applied the searched layout (gap 220-690, three blocks, two fallers). Routes to be regenerated. Not counted as the death-target retune.
- Step 2 done: all tests and the build pass with regenerated level 3 routes (run 51310715936, all four screens solved).
- Step 3, verify run 51311248045 (scope=chapter1): solvable and no soft-lock on every level, timing window 0 ms (too tight) on L2 s2, L3 s2, L3 s3, L4 s2, L5 s2, L5 s3; death targets missed on L1-L4. L4 s3 could also be crossed with a still light although LEVELS.md means it to need movement.
- Replaced those seven screens with layouts from `tools/probe.js design`, which now also requires the verify timing window (it never looks at deaths). This includes the L3 s3 layout applied in step 2 (its window was 0 ms). Not counted as the death-target retune.
- [x] Step 3 done: verify run 51315084489 (scope=chapter1): solvable, no soft-lock and every timing window pass; only the death targets fail (medium median L1-L4 0, L5 1; target 2-4).
- Step 4 retune (the one per level, by hand, no search): narrower blocks on L1 s2, L2 s2, L3 s2, L4 s3, L5 s1.
- The L2 and L5 retunes dropped finger slack to 0 and 10 (rule: at least 30), so both were reverted. Those levels keep their pre-retune layout.
- [x] Step 4 done: misses recorded in `needs-playtest.md`.
- [x] Step 5 done: verify run 51316255511 (scope=all, commit 04a1fd4). Solvable, no soft-lock and timing windows pass on every level. Only the death targets of levels 1-5 fail. Tests, build and deploy passed on the same commit.

## Phase 3, bot-only acceptance session (main only)

Manish is substituting bots for the phone play-test this round: no phone data, verify scope=all stands in for it. BASE_SHA: b7ba15d (results-only commit, same code/levels as 7487aac).

Steps: 1 confirm tests/build/deploy green, 2 verify scope=all (fresh), 3 report per level, 4 fix unsolvable/soft-lock/failed-window screens and redesign screens where bots get stuck or die far more than elsewhere (using only remaining valid retunes, no rule loosened), 5 re-verify until as green as the rules allow, 6 mark phase 3 done on bot testing only.

- [x] Step 1: `Check` and `Deploy game` both green on `7487aac` (unchanged from last session).
- [x] Step 2: fresh verify run 51322491123 (scope=all) confirms the same picture as the last session: all 6 levels solvable, no soft-lock by rule, every timing window >= the floor, only the death-target rule fails on levels 1-5 (median 0-1 vs target 2-4). Results committed as `b7ba15d`.
- Known stuck/outlier screen (not a rule failure, but flagged in `needs-playtest.md`): level 3 screen 3 (3 blocks, 2 fallers) is the one screen with a real difficulty spike - mean 2.4 deaths vs ~0.1-0.2 elsewhere, and the strong/medium/weak bots gave up (30 deaths on one screen) in 16/10/16 of 300 runs. This is the only screen anywhere in chapter 1 showing that pattern; level 5's elevated mean (screen 1, mean 2, part of the level closest to its death target) is not a stuck pattern and was left alone.
- Retune attempted (search, not hand-narrowing - the per-level hand retune for L3 was already spent on screen 2): ran `tools/probe.js design L3s3:1` in Actions (run 51323678372, ~7m20s; tried 269 candidates, 3 passed: solvable at 30 units slack, timing window >= 150 ms, tracker wins, human-like bot wins >= 18/20 quick seeded attempts - the tool never looks at death counts or give-up rate). Applied candidate 1 (gap 290-700, blocks 180/130/140 wide, fallers at x=290/420) to level 3 screen 3, replacing the gap-270-730 layout.
- Routes regenerated for level 3 (run 51325804319): screen 3 solved at only **10 units of finger slack**, below the 30-unit floor (rule #17, cannot be widened). The quick design-search check (`solveScreen(..., { slackSteps: [30], quick: true })`) only proves solvable *at* 30, it does not find the true maximum slack, so it passed a candidate the full solver then showed was too tight. Candidate rejected.
- [x] Reverted level 3 screen 3 to its original layout (gap 270-730, as before) and reran Routes for level 3 to restore valid routes (60/50/60 slack on screens 1/2/4; original screen 3 slack to be reconfirmed). No rule was loosened in either direction - the attempt was caught and undone before being accepted.
- Candidate 2 (gap 260-700) also failed the slack rule (10 units, Routes run 51326393848). Reverted the same way.
- Candidate 3 (gap 230-680, blocks 120/120/100 wide, fallers at x=260/385) solved at 60 units of slack (Routes run 51326732161) - well clear of the floor. Applied.
- [x] Verify scope=3-3 (run 51327289469, commit 5ca7cd8, the single-level scope needs the `N-N` range form - a bare `3` is read as "chapter 3", i.e. levels 11-15, which don't exist yet): solvable, no soft-lock, every timing window still passes (s3/s4 still exactly at the 150 ms floor, same as before). **The give-up pattern is gone**: 0 of 300 runs hit the 30-death cap on any bot (was 10-16/300 each), clear rate back to 100%/100%/100% (was 95/97/95), worst-screen mean deaths down from 2.4 to 0.4. No rule loosened - this was a straight layout swap to a different proven-fair candidate, not a tolerance change. Death-target rule still fails (expected, unchanged, pending Manish's call per below).
- [x] Step 5 done: verify scope=all (run 51327829192, commit df6c3c2). Solvable, no soft-lock, every timing window passes, and the level 3 give-up pattern is gone for good (`Notes (not failures): None`). Only the death-target rule fails on levels 1-5 (medium-bot median 0/0/0/0/1 vs target 2-4) - same miss as every session before this one. No further bot-tuning attempted on that: both earlier retunes on L2 and L5 already failed the 30-unit slack rule and were reverted, and phase 2 already flagged the medium bot's median as "a floor, not a forecast" until a real player plays it - pushing levels harder with no human benchmark risks guessing wrong in the dark.
- [x] Step 6 done: phase 3 marked DONE on bot testing only, not human play-tested (see Phase status table above). Tests, build and deploy are green on the same commit. Chapter 1 is playable end to end with no known bugs, soft-locks or unfair screens left that bot testing can catch; the death-target miss and the two exactly-at-floor timing windows (L3 s3/s4, L5 s2) are explicitly left for Manish's real play-test, per his instruction not to call this play-tested or close phase 3 on that basis.
