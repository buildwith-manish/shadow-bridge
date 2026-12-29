# Fix all remaining problem levels (task "fixall")

BASE_SHA: 95bff483d7850f5e11a64b3d34b4d9ade1176964
Changed levels: 25, 28, 34, 35, 36, 37, 38, 40 (planned; 26 left as the easy teaching level per owner)

Resume point: read this file first, continue from the first level not marked done, in the fixed order below.

## Rules for this task (from the request, overriding CLAUDE.md's generic step discipline where the request is
more specific)
- Work on main only, GitHub Actions for every test/bot/solver run (sandbox is read/edit/git only).
- Fix order: 25, 28, 34, 35, 36, 37, 38, 40. Do not touch any other level unless a fix puts it out of
  monotonic order (report if so). Level 26 stays the easy teaching level (owner-accepted, LEVELS.md says no
  trap on 26.1).
- A level is done when: medium-bot median is inside its chapter target (LEVELS.md); its mean is not below the
  previous level's by more than the monotonic tolerance (ignore level 26 in this check, i.e. 25's mean is
  compared against 24, not held back by 26); under 2% give-up for every bot; solvable, no soft-lock, safe
  windows (>=150ms, >=300ms on a hazard's first appearance).
- Redesign allowed (screens or an added screen), using mechanics already taught by the game so far (not a
  brand-new, never-seen mechanic). Keep each level's theme. New mechanic shown alone first (n/a here, all
  mechanics already introduced).
- Test 3-5 variants per probe run (tools/variants.js + tools/variant-defs.js, Probe workflow mode=variants),
  judged on the WHOLE level (300 runs per bot), including the tracker test.
- At most two tuning/redesign rounds per level. If both fail every rule, keep the live version, record why,
  move on. Never publish (register in src/data/levels.js or drafts/chapter8.js) a version worse than the live
  one.
- Register a change only after it passes probe (whole-level, 300 runs, all rules incl. tracker), so Check and
  Deploy never go red from a level change. Then Routes (save solver routes) -> Verify scope=<level> -> once
  all 8 are done, Verify scope=all.
- Never touch assertions, thresholds, targets, warning times or SHADOW_TOLERANCE. Never weaken a test to make
  a level pass.
- Never start a Verify while another Verify is running (concurrency group `verify` already enforces this
  queue, but do not dispatch two in parallel on purpose).

## Also required
- 38: eye light must erase shadow near the character (LEVELS.md: "The character's eyes give a little light,
  erasing shadow near them"). Currently (chapter8.md "Simplest-version decisions") it only draws a lit circle
  and does not erase shadow. Needs a real core mechanic change (src/core/dark.js area) + solver/bot/tracker
  support, then redesign 38's screens around the new rule (the old "far too easy" miss was partly because the
  eye light did nothing).
- 40: build the real phase 3 (screen 3): lure the boss to three supports in turn: it drops, and its body casts
  the last bridge. Today's phase 3 (`l40` screen 3 in drafts/chapter8.js) is "lure it to the three supports
  in turn" via `eater` lure zones only - no drop, no body-casts-bridge. Needs a new mechanic (eaterBody /
  drop state) in src/core + render + solver + bots.
- chapter8.md line 65 wrongly lists level 24 among "the failures outside this chapter"; level 24 passes (only
  a monotonic note against level 23, not a Result:FAIL). The real failing level already in that same list is
  25. Fix: drop "24," from that line. (Doc-only fix, no game logic touched; done early, independent of the
  level work below.)

## Baseline numbers (bots-results.md, run 52368068522, commit 420ceae, carried to BASE_SHA 95bff48 unchanged)
| Level | Median s/m/w | Mean s/m/w | Give-up s/m/w | Target | Monotonic vs prev |
|---|---|---|---|---|---|
| 24 | 5/6/6 | ?/6.48/? | ok | 6-9 | pass (24 vs 23: drop 3.62 > allowed 0.88, but 24 Result=PASS: only noted) |
| 25 | 4/4/6 | ?/4.79/? | ok | 6-9 | FAIL (25 vs 24: drop 1.69, allowed 0.60) |
| 26 | 1.5/2/2 | ?/2.19/? | ok | 7-10 | left alone (owner-accepted miss, teaching level) |
| 27 | 7/7/5 | | ok | 7-10 | pass |
| 28 | 6/6/7 | | ok | 7-10 | n/a (28 not flagged monotonic; just deaths-too-easy) |
| 29 | 6/7/7 | | ok | 7-10 | pass |
| 30 | 7/8/6 | | ok | 7-10 | pass |
| 33 | 13/11/13.5 | ?/12.72/? | ok | 8-12 | pass |
| 34 | 3/3.5/5 | ?/4.10/? | ok | 8-12 | FAIL (34 vs 33: drop 8.62, allowed 1.72) |
| 35 | 7/7/6 | ?/8.25/? | ok | 8-12 | pass (vs 34, an increase) |
| 36 | 6/6/7 | ?/7.03/? | ok | 9-14 | FAIL (36 vs 35: drop 1.23, allowed 0.73) -- target shifts once 35 is retuned harder |
| 37 | 7/7/7 | ?/8.06/? | ok | 9-14 | pass (vs new 36, tbd) |
| 38 | 2/2/2 | ?/2.64/? | ok | 9-14 | FAIL (38 vs 37: drop 5.43, allowed 0.50) |
| 39 | 12/12/11 | ?/12.97/? | ok | 9-14 | pass. Meets target already; DO NOT CHANGE (not in the fix list) |
| 40 | 5/6/6 | ?/8.77/? | give-up medium 2.3% (FAIL) | 9-14 | FAIL (40 vs 39: drop 4.20, allowed 1.69) |

Because 34's mean must rise a lot (33 is 12.72) and 35/36/37/38 chain off each other, raising 34 and 35 will
raise the floor 36 must clear, which may raise what 37 and 38 must clear in turn. This is why the order
25, 28, 34, 35, 36, 37, 38, 40 matters: each level's monotonic floor is only final once the level before it
in this list is final.

## Steps
| # | Level | Status | Commit(s) |
|---|---|---|---|
| 0 | chapter8.md doc fix (24->25) | pending | |
| 1 | Level 25 (Swarm) | pending | |
| 2 | Level 28 (Looking Glass) | pending | |
| 3 | Level 34 (Good Dog) | pending | |
| 4 | Level 35 (The Belly) | pending | |
| 5 | Level 36 (Lights Out) | pending | |
| 6 | Level 37 (Memory) | pending | |
| 7 | Level 38 (Glow) + eye-light-erases mechanic | pending | |
| 8 | Level 40 (BOSS: The Lamp Eater) + real phase 3 | pending | |
| 9 | FINAL: Verify scope=all, Routes for every changed level, Check+Deploy green, report table | pending | |

(Decisions and round-by-round logs are appended below as each level is worked.)
