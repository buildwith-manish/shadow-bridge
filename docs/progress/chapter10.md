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
| 2 Check saved routes, register 46 and 47 | done: registered; CI Check of this commit not read yet (UNVERIFIED) |
| 3a Verify 46, 47 | open |
| 3b Tune 46, 47 (max two rounds) | open |
| 4a Twin lights in core + unit tests (incl. door behind the start, cracked block that holds) | open |
| 4b Twin lights: controls, renderer, sounds | open |
| 4c Twin lights: bot, solver, window-check support | open |
| 4d Draft level 48 | open |
| 4e Tune level 48 | open |
| 5a Draft level 49 | open |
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

## Next (3a)
- First read the Check run of the step 2 commit 52778180678 (c9d684a; Deploy 52778180554) and fix any failure.
- Verify has concurrency group `verify` with cancel-in-progress: do NOT start a Verify while run 52771051181
  (chapter 9) is still running, or it is cancelled.
