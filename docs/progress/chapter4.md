# Chapter 4: Shy Stones (levels 16-20)

BASE_SHA: b4e13f46791ed42031510e2c072f430151a1cabe
Changed levels: 16-20

Resume point: read this first, continue from the first step not marked done.
`docs/progress/bots.md` carries the same two lines (the verify identity job reads that file), so levels 1-15 are enforced as identical to BASE_SHA.

Rules for this task (from the request): work on main only; build steps (2-6) contain no tests, bot runs or hash checks; all verification runs in GitHub Actions in step 7; never weaken a test, rule or threshold, never widen SHADOW_TOLERANCE; levels 1-15 keep their layout hashes; the 9 to 10 monotonic dip is known and left alone; the push token is passed on the command line one call at a time and never written anywhere.

Mechanics come from `chapter4-shy.md` (shy / bold stone, `looksShy`, `park`) and `chapter4-spin.md` (spinning block). Chapter targets: 5-8 median deaths (medium bot), 2 traps per screen, 0.8 s warning. Teaching screens may have less.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Progress file, BASE_SHA, Changed levels | done | 297069a |
| 2 | Levels 16 and 17 (Shy stones, rail-end park for 17.1) | todo | |
| 3 | Level 18 (spinning block alone first, then the LEVELS.md screens, sneezing stone) | todo | |
| 4 | Level 19 (bold stone, looksShy, shy door in src/core) | todo | |
| 5 | Level 20: The Shepherd (3 phases, drawing, crook glow) | todo | |
| 6 | Unit tests for anything new | todo | |
| 7 | FINAL: verify scope=chapter4 levels=16,17,18,19,20, fix, routes.yml, then scope=all once | todo | |

## Decisions

### Step 2 (files: src/data/sections.js `stone` helper, src/data/levels.js levels 16 and 17)
- 16.1 teaching: one stone whose home is a little left of where it must be; the light at its start drives it into place when the walk begins. 16.2: wide gap, a fixed low block for the left end plus one stone. 16.3: two stones at different heights, a zone of 740 wide so the light can go to either. Level 16 has no `park`.
- 17.1 (the park): the light starts on the right, the stone's home is the right end of its rail and `park: 'min'` makes the left end (x 250) the place where it stays. Its limits are `min: 250, max: 470` so the dashed rail end is drawn exactly at the park end. 17.2: nothing parked; the stone has `max: 500`. 17.3: fixed slab with the stone right under it so the two shadows merge.
- All geometry here is first-draft arithmetic by hand and is NOT checked by any run (build step). Expect the final step to retune positions and widths.

## Known issues to check in the final step
(Known issues carried in from the mechanic files, to keep in mind while authoring:)
- Two stones can pass through each other (no stone-to-stone collision): keep stones on one screen from needing to cross.
- The solver keeps one stored state per light cell, so it can MISS a herding route that exists (never invent one). If a screen comes out "unsolvable", check this first.
- A spin period must share a common period of 24 s or less with any blink or gust on the same screen.
- A spinning block has no tell beyond visibly turning.
