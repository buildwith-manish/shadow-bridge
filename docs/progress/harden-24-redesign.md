# Level 24 redesign: new step on screens 1 and 4

BASE_SHA: c35ad4f1bb812484ccf92c3155da77d364ad9c24
Changed levels: 24

Request: level 24 passes its own death target (median 6, target 6-9) but fails the monotonic-order gate
against level 23 (medium mean 10.10): level 24's medium mean is only 6.48, and two rounds of value-only
tuning on screens 2 and 3 (docs/progress/order-23-24.md) could not close the gap without give-ups going
past 2%. That task's conclusion: "Needs a redesign in a separate task." This is that task.

Target: medium-bot median 6-9 (already true, must stay true), mean 10.10-11.60, give-ups under 2% for
every bot (strong, medium, weak), on level 24 only. Keep level 25 at least as hard as level 24 if possible;
if not, report the numbers rather than touch level 25. Don't change levels other than 24, tests or
thresholds. Two tuning rounds.

## Baseline (bots-results.md at BASE_SHA, run 51917979806)
- L23: median 9, mean 10.10 (locked, not to be touched).
- L24: median 6 (target 6-9, pass), mean 6.48. Monotonic FAIL: drop 3.62, allowed 0.88.
  Give-ups (300 runs): strong 0, medium 1 (0.33%), weak 3 (1.0%).
  Worst screen (medium, mean deaths): screen 3, 2.5.
- L25: median 6 (target 6-9, pass). Give-ups (300 runs): strong 1, medium 3, weak 34 (11.3%, old, not caused by this task).

## Plan
- Add a new hazard (a second, visible step) to 24.1 and 24.4 only, using trap kinds already used earlier
  in the game (Faller, Ghost), combined with mechanics level 24 already has (Ghost on 24.1, a shy stone +
  Faller on 24.4, matching the "shy stone and a Faller" pattern from level 20.1). No new mechanic, no moth
  that is not harmless added, keeps the "harmless wings, something else is the real danger" theme.
- 24.1: add a Faller on the second block (already has a Ghost on the first block at mark 270). Two hazards,
  at the per-screen cap (chapter 5 rule: at most 2 hazards/screen; a circling moth is harmless, not counted).
- 24.4: add a Faller on the first block (the shy stone; it already has a Faller on the second block, the one
  the perched moth hides). Two sequential drops, same pattern as 20.1 (two shy stones, each with its own
  Faller) and as 23.2 (two Fallers, one after another).
- Measure with `tools/means.js` (probe mode=means) after each change; tune the new traps' marks/rest with
  `tools/harden.js` (probe mode=harden) toward the extra mean each screen needs; re-measure; regenerate
  routes; verify scope=all (levels=24 forced, others from cache); fix if needed; deploy.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | This progress file | done | (recorded next commit) |
| 2 | 24.1 and 24.4: new Faller added to each | in progress | |
| 3 | FINAL: probe/harden rounds, routes, verify scope=all, Check, Deploy | pending | |

## Stopped: not deployed (2026-12-26)
Level 24 is back to its c35ad4f version. The redesign is kept in history: `git show 927b724:src/data/levels.js`.

At 927b724 (medium mean 9.62, median 9) Check failed: stale route, and test "a tracker that drags while walking wins".
The whole-level tracker falls on **screen 3** (unchanged): screens 1 and 4 each pass on their own, so the cause is the
timing/light state carried in from the changed screens (probes 51943123074..51943151252).

Closest candidate, not applied: 24.1 second block x 480 -> 500, 24.4 first Faller mark 305 -> 290.
Medium mean 10.37, median 9; won 99 / 99 / 98% (strong / medium / weak, rounded); test-38 19/20; tracker still FALLING.

Level 25 (medium mean 7.87, weak give-ups 11.3%) cannot be at least as hard as a level 24 in 10.10-11.60
without its own task.

Next: a third round on screen 1 only, judged with mothlevel (whole-level tracker), then routes and verify.

## Final round (owner approved, 2026-12-26): no option passed, level 24 unchanged
Base: 927b724 screens 1 and 4, with 24.1 second block x 500 and 24.4 first Faller mark 290. Whole level, 300 runs per bot.
Medium mean / median; give-ups strong / medium / weak; tracker:
1. 24.1 Faller mark 600: 10.45 / 9; 0.67 / 0.67 / 1.67%; FALLING at screen 3
2. 24.1 Faller warn 1.0: 10.57 / 9; 0.67 / 0.67 / 2.00%; FALLING at screen 3
3. 24.3 moth speed 125: 10.37 / 9; 0.67 / 0.67 / 2.33%; FALLING at screen 3
4. 24.3 moth speed 85: 10.50 / 9; 0.67 / 0.67 / 2.00%; FALLING at screen 3
5. 24.3 moth at 470: 11.48 / 9; 1.33 / 1.33 / 1.67%; WALKING at screen 3 (does not finish)
Option 5 meets every number; only the test player fails. Level 25 (medium 7.87) would be 3.6 below it.
