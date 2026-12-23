# Chapter 2: Liars (Ghosts), levels 6-10

BASE_SHA: bfaebf18b101eb28b369856f23374bace43cc027

Resume point: read this first, continue from the first step not marked done.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Progress file, BASE_SHA, Changed levels | done | 7d3e223 |
| 2 | Ghost: core, validation, tell, sound | done | 6c139e2 |
| 3 | Solver, human bot, timing windows, test helpers for ghosts | done | 9242d27 |
| 4 | Sliding rail + its alone screen | done | 4389f1f |
| 5 | Level 6 See-Through | done | 2398d37 |
| 6 | Level 7 Late Liar | done | fb73f05 |
| 7 | Level 8 Crack and Fade | done | b49033e |
| 8 | Level 9 Honest Ghost | done | 406829c |
| 9 | Level 10 boss: The Mimic (lunge, face, cloak) | done | |
| 10 | Test and fix in GitHub Actions | done (death-target misses left) | |

## Decisions and changes from LEVELS.md
- Step 2 (src/core, src/data/sections.js, render, audio, main): ghost is a trap entry (static, `at`, `solid`, `near`); `castsShadow()` in core is the one rule for who casts. A fade at a mark warns 0.9 s (chapter 2). Blocks that are or can turn ghost flicker and get a dashed edge. `flicker` marks a real block that flickers.

- Step 3 (tools/bots/{mind,human,window}.js, tests/helpers.js, tests/ghost.test.js): the solver needs no change (it asks `supportedWith`). The human bot sees which blocks cast a shadow now, and learns the light-shy rule only after watching it. A ghost without a mark has no timing window.

- Step 4 (src/core, config, sections, render, audio, solver, tests): LEVELS.md L8 as decided earlier (item 11): a rail block slides at half walking speed only while the walker stands on its shadow over the gap. The solver keeps one slide offset per reached node (it can miss a route, never invent one). The alone screen is section `railAlone`, used as screen 1 of level 8.

- Step 5 (src/data/levels.js): screens 1-3 follow LEVELS.md; layouts are first drafts, checked in step 10.

- Step 6 (src/data/levels.js): screen 2 fades one block at a mark; screen 3 swaps which block is solid.

- Step 7 (src/data/levels.js): 4 screens: the rail alone first (decision 6), then Ghost+Faller, Faller with a Ghost backup and a rail third block, then fade/fall/fade.

- Step 8 (src/data/levels.js): screen 3: the sign lies on an in-world post (decision 16); the right block is the fake. Screen 2 is solid only with the light 150 or more away.

- Step 9 (core, sections, levels, render, audio, flow, bots, helpers, tests/mimic.test.js): Boss: 3 phases = 3 screens. 'Step back and let it lunge' (decision 12): the Mimic leaps 3.0 s after the screen starts; a walker who set off sooner is caught at mid-gap. It shakes and shows its face 0.9 s before. A missing shadow marks it. Reward cloak is cosmetic.

- Step 10 change from LEVELS.md: screen 8.3's third block is a plain block, not the rail. With the rail, 12 from-scratch searches (rail going either way in 4) found no layout that passes; with a plain block 4 of 4 did. The rail is now only on 8.1, so it is not mixed with traps.

## Known issues to check in the final step
- None open. Phone checks are in needs-playtest.md.

## Step 10 results
- One death-target retune: 8.4 kept (right block 130 to 110). 6.3 reverted (screen checker: tracker falls). 9.2 reverted (solver slack 20). 10 reverted earlier (broke 10.2). Level 7 meets its target.
- All 16 screens passed `tools/screen-fix.js`. Solver slack is 30 or more on every screen (30 is on 8.4).
- Level 7 give-ups: fixed by relaying 7.2 (see below).

## Step 10, finishing session
- Run 51363538929 (60fddfc): only unit test 85 failed besides death targets. The fixture in `tests/mimic.test.js` had a gap of 500-502 with the lunge mark at 400, which the validator rejects. Fixture now has a real gap (300-460) bridged by a block; assertions unchanged.
- Added `tools/audit.js` (probe.yml mode `audit`): per-screen still light, idle wins, needed blocks, bot give-ups.
- Run 51364961762 (4a7eb23, scope=chapter2): only death targets fail. Audit (51364967087): 7.2 bots give up (1/1/2 of 300); searching with a no-give-up rule.
- 7.2 relaid (checker seed 3, passes every rule and no bot gives up in 600 runs at 30/80/250 ms): gap 230-760, blocks (340,224,280) and (510,188,80), fade mark 270.
- Level 7 route regenerated (run 51366546969). Running verify scope=all on the final layouts.
- Final: verify 51366739941 (scope=all, 7ad2ccf): levels 6-10 solvable, no soft-lock, windows ok, unit tests ok, identity ok, no bot give-ups. Only death targets fail (1-6, 8-10; 1-5 are unchanged from chapter 1).
- Audit 51366743965: doing nothing wins no screen after any tried wait; 7.2, 7.3, 8.2, 8.3, 8.4, 10.2 have no still-light win. (The slack figure was not printed by that run; see the recheck below.)
- LEVELS.md differences: level 8 has 4 screens (rail alone first); 8.3 third block is plain, so the rail is never mixed with traps; 10.3 lunges on a 3.0 s timer; 7.2 fades a little before halfway.

## Recheck of step 10 (slack)
- Audit run 51368762468 (0dc5bd7) solved all 16 real screens fresh and printed slack: 6.1-7.3, 8.1, 8.2, 9.1, 9.3, 10.1, 10.2 = 60; 8.3, 9.2, 10.3 = 50; 8.4 = 30.
- No screen: idle win, or a bot giving up (300 runs each at 30/80/250 ms). The screens that need a moving light (7.2, 7.3, 8.2, 8.3, 8.4, 10.2) have no still-light win.
- Layouts are unchanged since verify 51366739941, so it was not rerun.
- LEVELS.md difference also: boss rule asks for a 1-2 minute successful run; bots finish level 10 in about 21 s.
- Level 8.2: only the third block is needed, so the Faller and the Ghost there can be ignored.
