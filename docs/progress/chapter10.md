# Chapter 10: Devil's Bridge (levels 46-50)

BASE_SHA: 9de75cf
Changed levels: 46, 47 (48-50 not built yet)

Rules: levels 1-40, existing tests, thresholds, warning times and SHADOW_TOLERANCE stay. No hints (the owner writes them).
All tests and bots run in GitHub Actions. At most two tuning rounds per level.
No subagents. Death-target or monotonic misses: record and continue. Missing, unmeasured or timed-out = UNVERIFIED.
One sub-step per chat. After starting a run, do not wait: record its ID here, push, stop.

| Step | Status |
|---|---|
| 1 Drafts of 46 and 47 | done (0138cd0; routes d118e0c) |
| 2 Check saved routes, register 46 and 47 | done: registered; Check 52778180678 and Deploy 52778180554 green |
| 3a Verify 46, 47 | started: run 52783194599 (scope=46-47, on dd6e5c2). NOT READ YET |
| 3b Tune 46, 47 (max two rounds) | open |
| 4a Twin lights in core + unit tests (incl. door behind the start, cracked block that holds) | open |
| 4b Twin lights: controls, renderer, sounds | open |
| 4c Twin lights: bot, solver, window-check support | open |
| 4d Draft level 48 | open |
| 4e Tune level 48 | open |
| 5a Draft level 49 | done (done early, at the owner's request, while 3a ran) |
| 5b Tune level 49 | open |
| 6a Boss core: thrown blocks, control reversal, warnings | open |
| 6b Boss: figure as lamp, own shadow as the last bridge | open |
| 6c Boss: renderer, sounds, bot, solver, window-check support | open |
| 6d Draft level 50 (all three phases) and ending | open |
| 6e Tune level 50 | open |
| 7a Save solver routes | open |
| 7b Verify scope=all, max_reruns=40 | open |
| 7c Check and Deploy green; list what the owner must play-test | open |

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
- 5a: Check 52798322474, Deploy 52798322374 on bac6512. NOT READ YET: read Check before the next sub-step.
