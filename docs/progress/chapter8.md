# Chapter 8: Blackout (levels 36-40)

BASE_SHA: 016d216
Changed levels: 36, 37, 38, 39, 40

Owner: build levels 36-40 (mechanics first, then one level at a time). Levels 1-35 unchanged. Two tuning rounds per level; a miss is recorded and the best version that passes every hard rule is kept. Hints are added by the owner later. All tests, bots and searches run in GitHub Actions.

| Step | Status |
|---|---|
| 1 Mechanics in the core + unit tests (tests/blackout.test.js), renderer, sounds, card | done (825cbdf); eater test made independent of the eater period (cdba5e3) |
| 2 Drafts of 36-40 (src/data/drafts/chapter8.js), variants in tools/variant-defs.js | done |
| 3 Tuning: round 1 (probe 52355735821) and round 2 (probes 52357043443, 52357677301) | done, see "Tuning record" |
| 4 Routes for the chosen drafts, register 36-40, Check + Deploy green | done: routes saved, 36-40 registered (4655627); Check red on one stale companion test, fixed in 9636dee |
| 5 Verify scope=36-40 | done: run 52365509031 (commit 9636dee) |
| 6 Verify scope=all, final table, play-test list | done: run 52368068522 (commit 420ceae), 32 of 41 levels pass; see "Final results" |

## Resume notes
- Everything in the plan is done. Nothing is left to resume except the owner's play-test and, if wanted, a new tuning pass for the misses below (each level has already used its two rounds).
- Test change (not an assertion weakening): `companion: shadow is needed back behind the walker too` used fixed x=360/400 and light 330 from an older layout of level 38 screen 2. It now scans lights and walker x on the real screen and asserts: the companion never makes support easier, it does refuse somewhere the walker alone is on shadow, and both-on-shadow still passes.
- Deploy: the push run for 9636dee had tests and build green but deploy-pages said "Found 0 artifact(s)" on the first run and on two re-runs of it (an artifact-lookup problem on GitHub's side; the artifact was uploaded). A fresh workflow_dispatch of Deploy (52368065159, commit 420ceae) succeeded.

## Mechanics (src/core/dark.js, wired in game.js / compile.js)
- Blackout: screen `dark: [{from, to, lock, blind, fake, silent, warn}]` in walker x. World drawn dark inside; the bridge stays; `lock` freezes the light; sputter (flicker + sound) `warn` = 0.6 s of walking before. Validation refuses a window with a shorter warning, a silent lock, or a silent window next to a dark Ghost.
- Lightning / dim before GO: `dim: {after, flash: {period, len, delay}}`. Picture only.
- Blind drag: `blind` window, hum of the block under the light (`humAt`, `blindHum` in audio.js). Sound only.
- Moving block between flashes: a plate trap with warn 0.6.
- Dark-only Ghost: trap `ghost` with `dark: true` (casts no shadow while the lights are out), `at` = start of its warning.
- Eye light, glowing moth, fake ledge, loose lamps: pictures only (render-dark.js).
- Companion (38): `companion: {back}`; shadow is also needed `back` behind the walker (supportedWith, isSupported, tracker covers(), bot mouthScore).
- Fake card (39): `card: {at}`; DOM card with a close button, game keeps running (dark-ui.js).
- Sputter-only and silent windows (39): `fake`, `silent`.
- Lamp Eater (40): `eater: [{x, y, r, mode: avoid|lure, period, delay, warn, hold}]`, like the drips: pure function of the clock; at the lunge an `avoid` light inside r, or a `lure` light outside r, is eaten (casts no shadow).
- Solver: a layer overlapping a locked window keeps the light still. Tracker (tests/helpers.js): holds still in a lock and plans for the whole window. No assertion, threshold, warning time or SHADOW_TOLERANCE changed.
- Tools: `tools/variants.js` accepts a whole-level draft (`def`), `tools/levels.js` lists drafts when CH8_DRAFTS=1 (Routes workflow), so routes can be saved before registering.

## Simplest-version decisions
- The Eater's "hunt" is a fixed lunge spot with a visible circle; phase 3 "perch drops" is left out of variant A (no Faller on a perch).
- Silent blackout (39.4) changes nothing, so it is not a hazard that fires without a warning.
- (Superseded by the fixall task, see docs/progress/fixall.md: the eye light is now a real `follow`-lamp with no `helps` flag, so it
  erases shadow under the walker like any other lamp (`lampsAllow` in src/core/lamp.js); `KNOBS[38].eyeall` puts it on every screen
  of level 38 from its introduction onward, not only the added ones.)

## Tuning record (medium bot = 80 ms, whole level, 300 runs; target median 9-14 for every level of chapter 8)
Two rounds used on every level. Variants live in tools/variant-defs.js.
| Level | Round 1 | Round 2 | Kept |
|---|---|---|---|
| 36 | D median 6 / mean 7.0, give-up 0.3%. E and F break screen 2 (give-up 22-40%) | H, I, J (lock width, second Faller): no change, median 6 | D (knobs unchanged). MISS: median 6 under 9 |
| 37 | G median 7 / mean 8.1, give-up 0-0.3%. E and F: a Biter on screen 4 with the dark Ghost gives up 14-19% | H, K (soft Biter on screen 4): give-up 16-18%; I (harder Biters): tracker FAILS screen 3 | G (knobs unchanged). MISS: median 7 under 9 |
| 38 | A median 3 / mean 3.25, give-up 0% for all bots. B, C, D: give-up 9-45% | E, F, G, H: give-up 2-24%; H also fails the tracker on screen 3 | A (knobs unchanged). MISS: median 3 under 9 |
| 39 | D median 9 / mean 10.2, give-up 0%. E, F lower | H (second Biter on screen 2) median 11 / mean 12.6, give-up 0% for all bots; G, I give up 4-9% | H. Meets the target |
| 40 | A (first knobs) median 3, too easy | A, C: screen 3 gives up 32-54%. B (reach 70, near 100): median 6 / mean 8.8, give-up 1.7 / 2.3 / 1.7% | B. MISS: median 6 under 9 and the medium bot gives up 2.3% (limit 2%) |

## Known issues to check in the final step
- Monotonic (verify report): means 36 about 7, 37 about 8, 38 about 3.3, 39 about 12.6, 40 about 8.8. Levels 38 and 40 are easier than the level before; 38 because every harder version made the bots give up.
- Level 35 medium-bot mean is 8.25, so level 36 (7.03) is a monotonic miss too (drop 1.23, allowed 0.73). Confirmed in the scope=all run; see "Final results".

## Final results (Verify scope=all 52368068522, 300 runs per bot, level 39 60 runs; strong 30 ms / medium 80 ms / weak 250 ms)
Target deaths for chapter 8: 9-14 (LEVELS.md). Levels 1-35 layout hashes unchanged (identity job green).
| Level | Median (strong / medium / weak) | Mean (strong / medium / weak) | Give-up % (strong / medium / weak) | Death target 9-14 | Not easier than the level before | Under 2% give-up | Hard rules (solvable, no soft-lock, windows) |
|---|---|---|---|---|---|---|---|
| 36 Lights Out | 6 / 6 / 7 | 6.52 / 7.03 / 8.03 | 0.3 / 0.3 / 0.7 | MISS (6) | MISS (7.03 vs 35: 8.25, allowed drop 0.73) | ok | ok |
| 37 Memory | 7 / 7 / 7 | 8.02 / 8.06 / 8.13 | 0.0 / 0.0 / 0.3 | MISS (7) | ok | ok | ok |
| 38 Glow | 2 / 2 / 2 | 2.66 / 2.64 / 2.76 | 0.0 / 0.0 / 0.0 | MISS (2) | MISS (2.64 vs 37: 8.06) | ok | ok |
| 39 False Night | 12 / 12 / 11 | 13.02 / 12.97 / 11.82 | 0 / 0 / 0 | pass | ok | ok | ok |
| 40 BOSS: The Lamp Eater | 5 / 6 / 6 | 7.98 / 8.77 / 7.66 | 1.7 / 2.3 / 1.7 | MISS (6) | MISS (8.77 vs 39: 12.97) | MISS (medium 2.3%) | ok |

Other levels in the same run: the failures outside this chapter (25, 26, 28, 34, 35) are the misses already on record from earlier chapters; no level changed outside 36-40. (Level 24 itself passes -- it only drew a monotonic note against level 23 -- so it does not belong in this list; corrected 2026-12-29.)

### Misses, recorded (no more tuning: two rounds were used on every level)
- 36, 37: too easy by 3 and 2 deaths. Making screens harder made the bots give up (see the tuning record).
- 38: far too easy (median 2). Every harder version either made the bots give up (9-45%) or failed the tracker. The companion rule alone does not cost the medium bot many deaths. Biggest miss of the chapter.
- 40: median 6 and medium-bot give-up 2.3% (7 of 300). Screen 3 (three Eater lunges) is the cause: the medium bot gives up there.
- 39: meets everything.

## Bots cannot judge these: PLAY-TEST ON A PHONE
The bots and the solver see no darkness and hear no sound; they only measure the shadows, timings and traps. Their numbers above say nothing about how hard the blackouts feel. Please play these screens:
- 36.1, 36.2, 36.4: the flicker and sputter warning (0.6 s of walking) is visible and loud enough, and the world is readable after it goes dark. 36.2: you can tell the light is locked. 36.4: the Faller is announced before the dark.
- 36.3 (blind drag): the hum of the block above the light can be followed by ear; check it with the phone speaker, on silent with vibration, and with headphones.
- 37.1: the dim before GO (how much of the layout can you still remember, is it fair).
- 37.2 and 37.3: lightning flashes (0.3 s on, 3 s period). Can you read the layout, and can you see the moving block's warning when it slides between flashes. Flicker or flash comfort (photosensitive players).
- 37.4: the Ghost that casts no shadow in the dark: is its warning clear, and is it fair.
- 38.1 and 38.2: the companion (small creature 50 behind you): is it visible, and is it clear it needs shadow too. 38.1: the eye light. 38.2: the glowing moth guide in the dark.
- 38.3: the second lamp that switches on in the blackout: is it announced. 38.4: Biter eyes in the dark.
- 39.1: dark with nothing changed; does it feel like a bluff. 39.2: the fake level-complete card over a live gap; the close button is easy to hit and the game keeps running. 39.3: sputter without darkness. 39.4: the silent blackout (nothing warns, nothing changes, so it is a bluff, not a hazard). 39.5: the fake ledge; is the lit/dark difference between ledge and shadow readable.
- 40 (boss): eyes brighten for 0.6 s before a lunge (phase 1), loose lamps and the lure (phase 2), the three-support lure (phase 3). Is it understandable without text that dragging the light away or beside the lamp is the move? Is the boss's end clear (phase 3 is simplified: the lunges are fixed spots, no perch drop). Tune screen 3 if it feels unfair; the medium bot gives up there 2.3% of the time.
- Overall: hints on all five levels are missing by design (owner adds them).
