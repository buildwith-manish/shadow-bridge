# Chapter 8: Blackout (levels 36-40)

BASE_SHA: 016d216
Changed levels: 36, 37, 38, 39, 40

Owner: build levels 36-40 (mechanics first, then one level at a time). Levels 1-35 unchanged. Two tuning rounds per level; a miss is recorded and the best version that passes every hard rule is kept. Hints are added by the owner later. All tests, bots and searches run in GitHub Actions.

| Step | Status |
|---|---|
| 1 Mechanics in the core + unit tests (tests/blackout.test.js), renderer, sounds, card | pushed, Check pending |
| 2 Drafts of 36-40 (src/data/drafts/chapter8.js), variants A/B/C in tools/variant-defs.js | in progress |
| 3 Probe round 1 (all 15 variants) | todo |
| 4 Routes for the chosen drafts (Routes workflow, CH8_DRAFTS=1), register 36-40, Check + Deploy green | todo |
| 5 Verify scope=36-40, tuning round 2 if needed | todo |
| 6 Verify scope=all, final table, play-test list | todo |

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

## Known issues to check in the final step
(none yet)
