# Chapter 8: Blackout (levels 36-40)

BASE_SHA: 016d216
Changed levels: 36, 37, 38, 39, 40

Owner: build levels 36-40 (mechanics first, then one level at a time). Levels 1-35 unchanged. Two tuning rounds per level; a miss is recorded and the best version that passes every hard rule is kept. Hints are added by the owner later. All tests, bots and searches run in GitHub Actions.

| Step | Status |
|---|---|
| 1 Mechanics in the core + unit tests (tests/blackout.test.js), renderer, sounds, card | done (825cbdf); eater test made independent of the eater period (cdba5e3) |
| 2 Drafts of 36-40 (src/data/drafts/chapter8.js), variants in tools/variant-defs.js | done |
| 3 Tuning: round 1 (probe 52355735821) and round 2 (probes 52357043443, 52357677301) | done, see "Tuning record" |
| 4 Routes for the chosen drafts (Routes workflow, CH8_DRAFTS=1), register 36-40, Check + Deploy green | routes saved and 36-40 registered (4655627). Check and Deploy were red on one unit test (companion test hard-coded old level 38 screen 2 positions); test now scans the real screen (resume session) |
| 5 Verify scope=36-40 | todo |
| 6 Verify scope=all, final table, play-test list | todo |

## Resume notes
- Resume from step 5. Order: Check + Deploy green on main, then Verify scope=36-40 (one Verify at a time), then scope=all at the end.
- Test change (not an assertion weakening): `companion: shadow is needed back behind the walker too` used fixed x=360/400 and light 330 from an older layout of level 38 screen 2. It now scans lights and walker x on the real screen and asserts: companion never makes support easier, it does refuse somewhere the walker alone is on shadow, and both-on-shadow still passes.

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
- Eye light only draws a small lit circle round the walker; it does not erase shadow.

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
- Level 35 mean is not known here; level 36 may also read as a drop.
