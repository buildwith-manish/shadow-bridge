# Chapter 10: Devil's Bridge (levels 46-50)

BASE_SHA: 9de75cf
Changed levels: 46, 47 (48-50 not built yet)

Rules: levels 1-40, existing tests, thresholds, warning times and SHADOW_TOLERANCE stay. No hints (the owner writes them).
All tests and bots run in GitHub Actions. At most two tuning rounds per level.

| Step | Status |
|---|---|
| 1 Progress file, drafts of 46 and 47 (existing mechanics only), solver access | done |
| 2 Routes for 46, 47; register what is solved | open |
| 3 Verify 46, 47; tune (round 1, round 2) | open |
| 4 Twin lights (core, tests, solver, bots, renderer), then level 48 | open |
| 5 Level 49 | open |
| 6 Boss mechanics, then level 50 | open |
| 7 Verify scope=all, saved routes, Check and Deploy green | open |

## Decisions
- 46 and 47 were drafted before the twin-light and boss mechanics, because they need neither.

## What is missing for 48-50
- 48: twin lights do not exist in the core. They need an input to switch lamps, two shadow sources in step() and in
  supportedWith, and a solver and bot that can plan a switch (the solver searches one light position today).
- 48 also needs a door behind the start (the walker only walks right) and a cracked block that holds.
- 49: should be buildable from existing parts (biter, blink lamp, mirror, dark, moth, faller).
- 50: thrown blocks, a figure that is the lamp, and its own shadow as the last bridge are new. Reversed controls (flip),
  blackout and the Dawn wall exist.
