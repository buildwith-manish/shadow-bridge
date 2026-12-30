# Chapter 9: The Chase (levels 41-45)

BASE_SHA: 18f7b7e
Changed levels: 41, 42, 43, 44, 45

Owner: from 3a on, run all remaining sub-steps in one chat, waiting for runs (earlier rule: one sub-step per chat). Levels 1-40 keep the same layout hashes. Never weaken a test, rule, threshold, warning time or
SHADOW_TOLERANCE. Tests only in GitHub Actions; record every run ID here.
Death-target or monotonic misses: record and continue. Missing or timed-out screen = UNVERIFIED.

| Sub-step | Status |
|---|---|
| 1a Dawn wall in core + unit tests | done (864ef02): Check 52688750277 and Deploy 52688750319 green |
| 1b Ice ledge in core + unit tests | done (d9ec2e9): Check 52690138845 and Deploy 52690139004 green |
| 1c Renderer and sounds | done (191be21): Check 52692291111 (tests + build) and Deploy 52692291091 green |
| 1d Bot, solver and window-check support | done (e7e76ec): Check 52693774706 green |
| 2a Draft level 41 | done (fd112ec): Check 52695518995 green |
| 2b Draft level 42 | done: Check 52696809696 and Deploy 52696809702 green |
| 2c Draft level 43 | done: Check 52698477434 and Deploy 52698477435 green |
| 2d Draft level 44 | done: Check 52700936775 and Deploy 52700936807 green |
| 2e Draft level 45 | done: Check 52705077806 green |
| 3a Tune level 41 (max two probe rounds) | done: 41B (GO deadline 3.5 s) |
| 3b Tune level 42 | done with a known issue (42.4) |
| 3c Tune level 43 | done with known issues (43.2, 43.3) |
| 3d Tune level 44 | done: 44B |
| 3e Tune level 45 | done: see below, 45.1 to be judged by Verify |
| 4 Save solver routes, register levels | done: routes run 52713291599 (all screens solved), levels registered |
| 5 Verify scope=41-45; fix hard-rule failures | done: run 52716211844, no hard-rule failures |
| 6 Verify scope=all, max_reruns=40; Check and Deploy green; play-test list | done: Verify 52718071971 red only on death targets and order (recorded); Check/Deploy green |

## Dawn wall (src/core/dawn.js; wired in game.js / compile.js; tests/dawn.test.js)
- Screen data: `dawn: [{dir, from, delay, speed, moves: [{at, speed}], stop, halt, kill, eats}]`; block data: `shade` (tall block shelter).
- Edge = pure function of the respawn clock (plus walker x for `halt`). The clock runs before GO, so dawdling is punished; respawn restarts the wall.
- Caught = FALLING death (also on the ledge and in READY), event `trap` kind `dawn`. isSupported / supportedWith include it.
- A block wholly behind the edge casts no shadow (`eats`). probeBlocks sets `blocks.dawn`, so bots that use it see the wall.
- Rules in validation: sky brightens 0.6 s (DAWN_WARN) before start or speed-up (`dawnTell`), a waiting walker gets 3 s (DAWN_GRACE), no wind.
- Spec mapping: 43.1 "second lamp" = passing wall (`kill: false`) plus an ordinary lamp with `at`; 44.4 painted wall = `kill: false, eats: false`.

## Ice ledge (src/core/ice.js; wired in game.js / wind.js walkerPath / compile.js; tests/ice.test.js)
- Screen data: `ice: {slip, speed, to}`. After `slip` s (>= 1.5) on the respawn clock the walker slides off without GO
  (`go` event has `slipped: true`); left of `to` he moves at `speed` (above 1, at most 2).
- Validation: no wind, no `halt` wall, and every walker-position trigger starts past `to`, so no warning time gets shorter.

## Pictures and sounds (src/render-chase.js, render.js, audio.js, main.js)
- Wall of light with a bright edge (a glow at the screen side while off screen), sky tint before a start or speed-up, shade
  under tall blocks, icy ground and a countdown ring 0.8 s before the slide. Overtaken blocks draw dashed (castsShadow).
- Sounds: sfxDawn (warning), sfxBurn (taken), sfxIceCreak (with the ring), sfxSlide (slides off).

## Bots and checks (1d; tests/chase-bots.test.js)
- Solver and route replay follow the ice path; GO clocks never pass `ice.slip`; on wall screens several GO clocks are tried.
- Human bot: feels the ice speed, sees overtaken blocks, sets off when the wall is 1.2 s away.
- Window check: `dawn` and `ice` are hazards; their window is the run of good GO clocks (stops at 2 s), and on screens with
  position traps the tighter of that and the trap window counts. tools/dupes.js lists `dawn`, `ice` as mechanics.

## Draft decisions
- 42.1: the eating wall has `kill: false` (a killing wall cannot overtake a block mid-crossing and still give 3 s on the ledge).
- 42.4: `halt` 2.5 s, lunge at 3.0 s: leave early and be chased, or wait and the wall stops.
- 43.1: reuses 42.1's passing wall (`kill: false`) rather than a literal second `lamps` entry — the wall already erases
  shadow behind its edge (same effect a lamp has), so no extra lamp fixture is needed; ice shown alone (no other trap).
- 43.2: a new `frontWall` helper (`dir: -1`, starts `ahead` units past the gap end, closes in on negative x) for the
  "wall from the front" screens (43.2 and the front half of 43.4).
- 43.3: "moving shelter" taken as a static tall block (`shade`) with a killing wall chasing from behind; the walker must
  reach and hold its shade while the edge passes. Not yet confirmed the shade window lines up with the ice's forced slide.
- 43.4: two killing walls, one from behind (`wall`) and one from the front (`frontWall`), both default `kill: true`; the
  "centre" is the shrinking space between their two edges. Hardest knob set to date — expect this to need several
  probe rounds in 3e.
- 44.1/44.2: "pauses, then lunges" and "retreats" are both the same wall with a `moves` entry (speed 0, then a fast
  speed; and a negative speed) — no new mechanic, matches the dawn.js doc comment's own description of `moves`.
- 44.3: "a door halfway is a fake and bites" has no dedicated mechanic in core, so it's built from a `biter` trap (chapter
  7) on its own block, with a `sign` reading DOOR for the fiction. Not a literal door model — flag in final step whether
  this reads as intended, or whether it should look more exit-door-like once rendered.
- 44.4: painted wall reuses the dawn.js doc mapping (`kill: false, eats: false`) with a Faller as the real hazard, same
  shape as 42.1's passing wall plus 41.2's Faller.
- 44.5: plain killing wall (same shape as 41's `sprint`) plus a Runner door using the same numbers as level 5's existing
  runner door (`at: 720, to: 860`) - reused rather than invented, since that pair is already proven solvable in that gap.
- 45: every screen is a proven non-chase screen (level 27.3 mirror, level 31.3 Biters, 42.3's MOTHY base, a plain `dark`
  window) with the level's own wall added behind, rather than new layouts - the chase is meant to be the only new
  pressure on each. 45.5's "every block falls behind you" is the wall's default `eats: true` (kill: true keeps that
  default) over three blocks in a row, so each is erased once passed, same reading as 41's sprint but with more blocks.
  `dark` (like `ice`) is not a `bridge()` param; spread it onto the screen object after `chased()`, same pattern as 43's
  `ice` screens, or it is silently dropped.

## Known issues to check in the final step
- tests/helpers.js `tracker` predicts the walker at WALK_SPEED (also so with wind): may be weak on ice screens.
- Wall GO windows run a search per 25 ms clock: watch job times in Verify.
- Play-test on a phone: is the wall readable, and is the 0.8 s ice ring clear.
- 43.3: confirm the tall block's shade actually overlaps a usable part of the ice-slowed walk (solvability + window check);
  the shade value (80) and wall knobs (`shelter`) are untuned guesses.
- 43.4: confirm the two walls' edges leave a real crossable gap for long enough, with the ice forcing a minimum pace;
  `pincerBack`/`pincerFront` are untuned guesses and may need very different back/ahead/speed values.
- Not yet added: chapter 9 support in tools/variant-defs.js, tools/levels.js, and the probe/routes workflows (still chapter
  8 only) — needed before 43 can be probed or verified; add it when first needed (per task notes, one chapter at a time).
- 44.1/44.2: confirm the pause/lunge and retreat timings actually create a real choice (leave during the pause vs. get
  caught by the lunge; wait out the retreat vs. it resuming) rather than one dominant strategy; untuned guesses.
- 44.3: confirm the biter's `at` (600) and period/shut line up with the wall's approach so the fake door is a real
  distraction, not a trap nobody reaches or one nobody can avoid.
- 44.4/44.5: fallAt (420) and the runner numbers are reused from 41/level-5 verbatim; recheck they still fit once this
  level's own wall speeds are tuned in 3d.
- 45.1-45.4 reuse layouts proven without a wall; adding one behind them is untested and may make some unsolvable at
  these wall speeds (all four currently share the same untuned `back: 300, speed: 40, delay: 1.5`).
- 45.3: confirm a blackout plus a dawn wall has no unseen interaction (dawn has no explicit dark-awareness in its own
  validation; only `ice.js`'s warnMarks reads `s.dark`, and this screen has no ice) and that the wall's glow is actually
  visible/fair during the blackout once played, not just rendered.
- 45.5: SPRINT3's three blocks (plus the wall eating each behind the walker) are an untuned guess at both spacing and
  wall speed; this is probably the level's hardest screen to get solvable at all difficulty-appropriate pace.

## Runs
- 1a: Check run 52688750277 and Deploy run 52688750319 on 864ef02 (push). NOT READ YET: the next chat reads Check before starting 1b; fix any dawn test failure first.
- 1b: Check 52690138845, Deploy game 52690139004 on d9ec2e9 (push). NOT READ YET: the next chat reads Check before 1c; fix any ice or dawn test failure first.
- 1c: Check 52692291111, Deploy game 52692291091 on 191be21 (push). NOT READ YET: the next chat reads Check (includes the build) before 1d.
- 1d: Check 52693774706, Deploy game 52693774646 on e7e76ec (push). NOT READ YET: the next chat reads Check before 2a.
- 2a: Check 52695518995, Deploy game 52695518962 on fd112ec (push). NOT READ YET: the next chat reads Check before 2b.
- 2b: Check 52696809696, Deploy game 52696809702 on a1dc674 (push). Read: both green.
- 2c: Check 52698477434, Deploy game 52698477435 on 064a390 (push). Read: both green.
- 2d: Check 52700936775, Deploy game 52700936807 on 030c9d5 (push). Read: both green.
- 2e: Check 52705077806, Deploy game 52705077778 on fb41f2d (push). NOT READ YET: the next chat reads Check before 3a.
- 2e read: Check 52705077806 green.
- 3 tooling (cfa0f6d): tools/levels.js (CH9_DRAFTS), routes.yml, variant-defs.js (`ch9`, round 1 = 41A..45A), variants.js
  "bite" line (wall deaths, slides, eaten blocks, mean with/without wall+ice); variant job timeout 30 -> 90 min.
  Check 52705493912, Deploy 52705493956.
- Probe round 1 (all five levels, base knobs): 52706098569.


## 3a-3e probe round 1 (52706098569, cfa0f6d): findings
- Walls on 41, 42, 44, 45 never affected play (wall deaths 0, same mean with and without): slow walls gave ~9 s before GO mattered.
- 43.2 / 43.4 impossible (front wall too close). 43.3 shade never mattered (a 40-70 wall never overtakes a 175 walker).
- 45.1 window 0 (mirror + wall); 45.5 STILL-WINS. Deaths far below the bands on every level.
- Round 2 knobs committed in c6c3116 (the last probe round): run 52708930794 (41B 42B 43B/C/D 44B 45B/C/D).
  Check 52708933607, Deploy 52708933470.

## 3 results (round 2, run 52708930794; Check 52708933607 and Deploy 52708933470 green)
- Kept: 41B, 44B, 45B's sprint (light [790,70]). Knobs locked in 96747e2 without further probing.
- Fallbacks (two-round cap reached):
  - 42.4: lunge back to 220. At 500 the medium bot gave up 30/60. KNOWN ISSUE: the wall never takes anyone on 42.4.
  - 43.3: surge dropped (43C solved, window 925, but the tracker test fails). KNOWN ISSUE: the shade never matters.
  - 43.2: front wall ahead 850 (580 was impossible: a screen ends at the next checkpoint, local x 1188).
    KNOWN ISSUE: with this margin and the ice slide at 1.6 s, the wall should never pressure GO.
  - 45.1: LONG blocks + helping mirror, zone ending before the glass. Not probed; Check/Verify judge it.
- 44.4 and 43.1 walls are non-killing by design. Death bands (about 10-17) are missed on every level: recorded, not chased.

- Step 5: Verify scope=41-45 run 52716211844 on 4887211 (Check 52715272608 green).

## 5 results (run 52716211844 on 4887211)
- 41-45: solvable, no soft-lock, all windows pass, clear >= 99%.
- Recorded, not chased: medium median deaths 0 / 2 / 0 / 0 / 5 (band 10-16); monotonic 42 -> 43 drops 2.11.
- identity failed only because docs/progress/bots.md still listed the earlier task's levels; now BASE_SHA 18f7b7e,
  Changed levels 41-45. Step 6 (scope=all) proves 1-40 unchanged.

- Step 6: Verify scope=all max_reruns=40 run 52718071971 on 854e7ec; Check 52718074190, Deploy 52718074161.
- 10:02 UTC: run 52718071971 has 377 jobs green, 2 skipped, 0 failed; windows L38 s8 still running (since 09:10, limit 360 min). Report not produced yet: read it next, then close step 6.

## 6 results (run 52718071971 on 854e7ec)
- 40 of 46 levels pass. Failures listed are only death targets (26, 41-45) and monotonic order (24, 26, 38, 41, 43).
- Layout hashes of 1-40 and 99 identical to base 18f7b7e. No UNVERIFIED or NOT RUN entries.
- Check 52718074190 and Deploy 52718074161 green. Play-test on a phone is still open.


## Harder pass (new task, 2026-12-30)
BASE_SHA 16d5128. Changed levels: 41-45. Owner allowed: add traps beyond LEVELS.md, teach tracker and
human bots halting/surging walls (tools/bots/chase.js), up to 4 probe rounds per level.
Tooling: tools/ch9-screens.js (recipes), tools/screen-probe.js, probe.yml mode "screens" (levels="41.1,..." or "41.1:b2+b3").

### Harder pass runs
- Round 1: probe 52736456234 on 89d8663 (Check 52736459354 green). Most screens INVALID from probe-tool bugs; valid: 41.4, 42.3,
  43.3, 43.4, 44.4, 44.5, 45.4.
- Round 2: probe 52738952912 on 05a0b2a (tool fixed, targeted variants for 42.4, 43.2, 43.3).
- Round 2 results: 42.4 (l260b2), 43.2 (front wall with a GO deadline, no ice) and 43.3 (wall flash, only the tall block's shade is
  safe) are solvable and hard. Six slow screens cancelled (window check too slow; probe now skips it for easy variants).
- Round 3: probe 52748093255 on ad21658. Picks are in PICKS (drafts/chapter9.js), recipes in drafts/chapter9-hard.js.
- Sum of picked per-screen medium means (20 runs): 41 ~12, 42 ~12, 43 ~9 (round 4 running), 44 ~15, 45 ~16.
- Round 4 (43 only, probe 52751518025): no better pick for 43; it stays at ~9 (below the 10-16 band, recorded).
- Routes re-proven for 41-45, all screens solved (runs 52759702726 .. 52759736866).

### Closing the chapter (2026-12-30, new session)
- Start: main at d1ab609. Check and Deploy were red on cd89e50 and 9671d96. On 9671d96 the failures were the stale
  level 42 route (tests 66, 71); d1ab609 saved new routes but was `[skip ci]`, so it was never checked. This push checks it.

## Verify 52771051181 (on 9de75cf), final result
- Finished: 378 jobs success, 2 skipped, 1 failed (the report job's PASS RULE step). `windows L38 s8` finished.
- No UNVERIFIED or NOT RUN entries in bots-results.md (committed as 41e4a0d). Layout hashes of 1-40 identical to BASE_SHA.
- Death target misses (recorded): 26 (4, band 7-10), 41 (9), 42 (7), 43 (7) below 10-16; 44 (17) above 10-16.
- Monotonic misses (recorded): 24, 26, 38, 41, 42, 45.
