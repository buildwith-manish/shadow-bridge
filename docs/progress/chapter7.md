# Chapter 7: Living Dark (levels 31-35)

BASE_SHA: a1b1f9d
Changed levels: 31

Owner: build level 31 only, then stop for play-test. Levels 1-30 and existing tests unchanged; two tuning rounds per level, record misses. Hints are added by the owner later. Level 28 miss is treated as accepted unless the owner says otherwise.

| Step | Status |
|---|---|
| 1 Biter in the core, tools, bot + unit test | done |
| 2 Biter drawing | done (src/render-biter.js) |
| 3 Level 31 (4 screens) | done (two tuning rounds) |
| 4 Routes, verify, Check, Deploy | done (verify 52084744024) |

Design: trap { kind: biter, block, bx, bw, at, warn, shut, period }. The patch is the ground shadow of the block section [bx, bx+bw]; while shut it holds nobody. Shut state is a pure function of the walker x.

## Resolved: the test player now sees a mouth (owner approved the change)
`covers()` in tests/helpers.js has its own support rule (block shadow and lamps only), so the tracker walks into shut mouths.
Change made in tests/helpers.js: in covers(), also require `!inMouth(blocks, wx, ly, x)`
(import from src/core/biter.js). No assertion or threshold changes.
No assertion or threshold changed.

## Tuning round 1 (probe 52081112457, screens alone, medium bot mean deaths)
31.1 v4 3.62, no give-ups. 31.2 v0 1.98. 31.3 v1 3.33. 31.4 v3 1.00.  (variant numbers are in the order of the probe's list, v0 = first layout)

## Level 31 result
- Medians strong / medium / weak 9 / 8.5 / 10 (target 8-12), means 10.45 / 10.24 / 11.70, give-ups at most 1.0% (300-run probe 52084142321).
- Verify 52084744024: level 31 PASS. Only the known failures (26 and 28 targets, 24 and 26 order).
- Screen 4 stays easy (about 1 death); its stronger options were unbeatable.

## Next
Level 33 (Night Garden): new world feature, Shrinking lamp (reach fades until passing a lantern), plus Biter + Shy stone, Biter + second lamp, Biters under a turning mirror, three staggered Biters.

## Play-test (31)
- Are the dim eyes noticeable before the first bite? Is 0.6 s of warning enough?
- Screen 2: is it clear that moving the light moves the teeth?

## Level 32 (in progress)
BASE_SHA: 4984850. Biter gained `jam` (a Faller trap; a Ghost does not count) and `lull` (scripted moth, screen 2 only: no real moth entity, a pure function of the walker x like `jam`). The owner reads "a moth distracts it" as this scripted lull.

| Step | Status |
|---|---|
| 1 jam and lull in the core + unit tests, first 4 screens | done |
| 2 Tuning round 1 (screens alone), fix; round 2 (whole-level variants), fix | done |
| 3 Routes, verify, Check, Deploy | done (verify 52093070124: level 32 PASS, median 9/8.5/11, target 8-12, clear 100%. Level 99 reported FAIL/MISSING only because scope=32 excluded it, not a real miss) |

## Known issues to check in the final step (resolved)
- `tests/biter.test.js` "a Ghost that falls in does not feed it" checked `.jamX` on an uncompiled level (compiled fields like `jamX` only exist after `compileLevel`). The step-1 commit had `[skip ci]`, so Check never ran it. Fixed by compiling the level in the test (commit 904ede6); Check is green (52094221181).

## Level 32 result
- Medians strong / medium / weak 9 / 8.5 / 11 (target 8-12), means 10.69 / 10.07 / 12.54, give-ups at most 0.3% (300-run probe/verify).
- Verify 52093070124: level 32 PASS.

## Play-test (32)
- Does the Faller landing in the mouth read clearly as "fed" (safe to cross), without a death to teach it?
- Screen 2: is the moth's distraction readable as the reason the Biter is asleep, not just luck?
- Screen 4: is the choice of which block to sacrifice a real choice, or does one option look obviously better?

## Tuning round 1 (probe 52087712836, screens alone, medium bot = 80ms)
- 32.1 (jam): v0 (current) mean 3.41, window 600, clear 100%. No change.
- 32.2 (lull): v0 (current, lull 360-430) mean **18.36**, clear only 53% — broken. v1 (440-500) mean 7.79 clear 87-93%, still risky. v2 (280-340) mean 3.50 clear 100%. v3 (360-400) mean 3.15 clear 100%, best. v4 (500-580) mean 10.65-14.76 clear 67-90%, broken.
- 32.3 (ghost): v0 (current) mean 3.4-3.7, window 600, clear 100%. No change.
- 32.4 (choose which block to sacrifice): v0 (current) mean 3.1-3.2, window 150 (meets the 150 ms floor), clear 100%. No change.

The `{360,400}` fix (round 1's pick) still FAILED the whole-level Verify (52089962392): medium bot median 16 deaths (target 8-12), screen 2 alone averaging 8.74 deaths in context versus 3.15 isolated. `tools/probe.js mothtune` restarts fresh at the screen's own light start (`gameAtScreen` does a checkpoint + retry), so it does not see the light position and drag momentum the walker actually carries in from screen 1 — screen 2 played much harder for real than alone.

## Tuning round 2 (whole-level variants, probe 52091441288, 300 runs each via `tools/variants.js`)
Round 1 only swept the screen in isolation; round 2 widened the lull window and judged it on the WHOLE level (`tools/variant-defs.js`: `32B0`-`32B3`), matching verify's own methodology.
- 32B0 (control, `{360,400}`): median 16/16/23.5 (30/80/250ms), giveup 9.7/9.7/25.7%. Confirms the break.
- 32B1 (`{300,450}`): median 9/8.5/11, mean 10.69/10.07/12.54, giveup 0/0/0.3%, screen 2 mean deaths down to 0.40-0.44.
- 32B2 (`{250,500}`): median 9/9/11, mean 10.77/10.35/12.88, giveup 0/0.3/0.3%.
- 32B3 (`{320,480}`): median 9/8.5/11, mean 10.69/9.95/12.54, giveup 0/0/0%.
**Fix:** widened the lull to `{300,450}` (32B1): best medium-bot numbers, 0% giveup at 30/80ms. Two tuning rounds used, as allowed.

## Level 33 (started)
| Step | Status |
|---|---|
| 1 Shrinking lamp rule `src/core/shrink.js` + `tests/shrink.test.js` | done (not wired into the game yet) |
| 2 Wire reach into geometry, game, compile (bots share these) | done; drawing done (src/render-shrink.js, not yet seen on a phone) |
| 3 Level 33 screens (mechanic alone first), tuning, routes, verify | screen 1 drafted in src/data/drafts/level33.js (not in the game); screen 4 drafted too; screens 2-3 not started. Owner agreed: screen 1 = lamp then Shy stone, 2 = second lamp, 3 = turning mirror, 4 = three Biters |
- Merged into main without registering level 33 (owner asked to merge). Register it again before the next verify.

### Level 33 on branch `level33` (NOT passing)
- Verify 52105323452: bot test 2/20 wins and the tracker test fails. Saved route is stale after the lamp change.
- Next: find the failing screen, tuning round 1, rerun Routes, then Verify.
- Branches `ci-shy-stone` (213ea44) and `level33` (39c8459) deleted at owner request; work continues on main only.
- Tuning round 1 (diag run 52116725147): only screen 1 failed (2/20). shrink min 260 -> 340 gives 19/20; screens 2-4 were 20, 20, 19 of 20.
- Next: register level 33 in levels.js, set identity base, run Routes then Verify.
- Verify 52121402848 (level 33 registered): bot test 15/20 (needs 16), tracker test fails. Level unregistered again.
- One tuning round left for level 33 (round 2): find why the tracker fails, per screen.
- Verify 52121402848: median deaths 25/24/29 (target 8-12), clear 78/79/75%, screen 1 mean 13.2 deaths. FAIL.
- Diag 52125940904, screens alone: tracker wins screen 2 only; fails 1, 3, 4. Whole level bot 15/20.
- STOPPED: waiting for the owner (redesign screens 1, 3, 4, or approve a test change).
- Owner approved redesign past the two-round limit: screen 1 lamp only (Shy stone dropped), screen 3 Biter wakes at 420, screen 4 smaller, slower mouths.
- Verify 52129547057: unit tests fail (needs-movement brute force; whole-level tracker falls; screen 1 fade never matters at min 340). Unregistered again. Screen drafts still fail tests/level33-draft.test.js.

## Level 33 result (verified)
- Verify 52140330649: level 33 PASS. Median 13 / 11 / 13.5 (rule uses medium), clear 100 / 98 / 98% (60 runs). The run is red only because dev level 99 was not in the levels list.
- Misses against LEVELS.md: Shy stone screen dropped (tracker could not finish it). Strong and weak medians above 12.
- Next: level 34.

## Level 34 (started, BASE_SHA 22a5642)
- 1 yawn (trap `yawn: true`, tests/yawn.test.js): done, drawn like a normal Biter.
- 2 friendly carry (trap `carry: {from, to}`, tests/carry.test.js): done, no carry drawing yet. Interpretation: the walker is held anywhere in the stretch.
- 3 spit back (trap `spit: true`, tests/spit.test.js): done, returns to the current screen ledge, no animation or sound.
- 4 plain shadow with teeth (trap `plain: true`, tests/plain.test.js): done, drawing only.
- Next: screens, routes, verify.
- Round 1 (diag 52153044602): two-Biter screen 4 gives mean 4.0-4.7 deaths; two spitting Biters stall the bot (13/20, about 0 deaths). Counting a spit as a fall in human.js made it worse (7/20), reverted.
- Next (round 2, the last): use screen 4 version B; make screen 3 one spit Biter plus one biting Biter; then routes, verify.
- Round 2 (diag 52160242223): spit screen 13/20 (mean 0.5), plain 20/20 (4.7), whole 13/20 (4.2). STOPPED: waiting for the owner (over the 2% give-up limit).
- Owner approved investigating the spit stall. All lost runs are timeouts on the spit screen. Fixed: a spit now emits `respawn` (13 -> 12/20, no real change). Counting a spit as a fall made it worse (6/20), reverted.
- Cause found (diag 52239560346, seed trace): 550 spits, all at x356 with the light untouched at its start (330,90), clock 0. The bot presses go without moving the light, is spat, and repeats. Waiting for owner OK to move the spit screen light start.

## Level 34 result
- Verify 52242683819: all rules pass except median deaths 3 / 3.5 / 5 (target 8-12). Clear 100/100/100%. NEW miss, recorded after the tuning limit.
- Carry drawing and spit droplets added (render-biter.js), not yet seen on screen. Next: level 35.
- Owner asked (28 Dec) to retune level 34 past the limit: it must be harder than level 33.
- Retune measurements (diag, default bot; level 33 = median 17): fade on screens 1-2 min 360 w130 -> 11.5, 20/20; min 345 w130 -> 14.5, 19/20; both finish with the tracker. Waiting for owner choice.
- Owner approved: ease level 33 (screen 4 mouths 55, shut 0.65), raise level 34 (fade 345 on screens 1-2, mouths 120/130). Verifying both.
- Owner chose the faster path: level 33 restored to live; level 34 fade 360, mouths 120/130; solve and verify 34 only.

## Level 34 second retune: no passing version, live version restored
- Handed-over version (99dce3a, verify 52267199534) failed two ways: screen 1 window 0 ms, and `level 34 "Good Dog": a tracker that drags while walking wins`.
- Round 1 (diag 52274133773): screen 1 needs its fade removed to get a 150 ms window.
- Round 2, the last (diag 52276580354): no version passed median 8-12, under 2% give-ups, windows and tracker together.
- Nearest: screen 2 fade 345, screen 3 mouths 100, screen 4 mouths 120: median 9, windows ok, tracker wins, give-ups 10/13/11 of 300 (3.3-4.3%).
- Restored level 34 and its route to db27ada (the live version, median 3 / 3.5 / 5, recorded miss).

## Level 35 (started, BASE_SHA 8db9859)
- 1 mechanics in the core + tests/belly.test.js: breathing bridge (existing block drift), teeth left to right (existing Biter marks), sneeze ride (new, `sneeze: {near, from, to}` on a Biter). Not in the game, not drawn.
- Interpretation: the sneeze carries the walker only while the light stays near the Biter.
- Waiting for the owner: screen 2's rule ("the light is the only dry thing"), and a change to covers() in tests/helpers.js so the tracker sees the new rules.
- 2 drafts of screens 1, 3, 4 in src/data/drafts/level35.js (not imported) and the sneeze drawing. Not seen on screen.
- Screens alone (diag 52282438688): breathing solvable, tracker wins, about 0 deaths. Sneeze solvable, window 300, tracker wins WITHOUT the ride (the gap can be bridged by shadow). Three-mouth teeth: window 0.
- Tuning round 1 (diag 52284374038): breathing variants stay at 0.1-0.3 deaths. Teeth variants all window 0, including a two-mouth one.
- Known issues: teeth window 0 (suspect the three-block layout, not confirmed). One tuning round left.
- Teeth window 0 diagnosed (diag 52286973995, 52287379013): it stays 0 with a mouth that never bites, so the three-block layout is the cause, not the Biters. Fix the blocks in round 2 (level 34's two long blocks measured 150).
- 3 owner approved (28 Dec): drips on screen 2, the sneeze ride is required on screen 4, covers() may learn the new rules.
  Drips: src/core/drip.js + drawing. The wet rule sits in castsShadow(), so covers() needed no drip change; it got one line for the sneeze ride. No assertion or threshold changed.

## Level 35: tuning round 2 (the last) and registration (28 Dec)
- Diag 52293882316 (300 runs per bot, 16 variants). The teeth screen window is now 150 ms in every variant (two long blocks, mouth width 115 or 130). Give-ups 0-2 of 300 (at most 0.7%). Medians 5-8 (target 8-12), so a death-target miss.
- Mouth width 130 made the tracker stop on screen 3 (the whole-level tracker test would fail); 115 lets it win.
- Picked v14: drips [360, 480, 580] at 2.4 s on screen 2, mouths 115, drip [340, 400] at 3 s and tickle distance 115 on screen 4. Medians 7 / 7 / 7, means 8.0 / 8.0 / 7.8, give-ups 1 / 0 / 0 of 300, windows ok / ok / 150 / 1575 ms, solver solves all four, the ride is required (crossable without it: false), tracker VICTORY.
- Registered in src/data/levels.js (no hint; the owner adds hints). BASE_SHA in bots.md is 8db9859, Changed levels: 35. Next: Routes, Verify scope=35 (dev level 99 is always included), Verify scope=all, Check and Deploy.

## Level 35 result
- Verify 52309059720 (scope=35, level 99 included): level 35 solved (routes saved, Routes 52308406269), windows ok (s3 150 ms), clear 100 / 100 / 100%, give-ups 1 / 0 / 1 of 300, median 7 / 7 / 6. Only the death target (8-12) fails: a recorded miss in docs/progress/needs-playtest.md. Level 99 PASS. Levels 1-34 identical to BASE_SHA.
- Next: Verify scope=all, then Check and Deploy.
- Verify 52310186244 (scope=all, max_reruns 40, commit 7af017d): 32 of 36 levels pass. Failing: 24 (monotonic only), 26, 28, 34 (the known misses) and 35 (death target 7 vs 8-12, the recorded miss). No other level failed. Level 99 PASS. Levels 1-34 layout hashes identical to BASE_SHA.
- Level 35 is registered. Final step: push without [skip ci] so Check and Deploy run on it.
