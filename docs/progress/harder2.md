# Harder 2: levels 4-25 clearly harder

BASE_SHA: 730ef19115aeb65145e73300f165429670b50059
Changed levels: 4-25 (the person asked for this; it overrides the earlier layout freeze and death targets)

Change (src/data/harder2.js): narrower blocks, clocks about 30% faster, a second hazard on one-hazard screens.
Levels 1-3 and each mechanic's first teaching screen are unchanged. Warning times and SHADOW_TOLERANCE unchanged.

## Steps
- 1/6 chapter 1: done
- 2/6 chapter 2: done
- 3/6 chapter 3: done
- 4/6 chapter 4: done
- 5/6 chapter 5: done
- 6/6 chapter table, difficulty formula, LEVELS.md, test expectations (+3): done

## Final step: routes, verify, fixes
Routes run 1 (levels 4-25 in batches, before any fix) found these screens with no solution: 5.2, 6.2, 12.2, 13.3. Levels 21-25 solved as built.
Fixes (only impossible screens and failing tests, via `EASE` and `harder()` in `src/data/harder2.js`):
- 5.2, 6.2, 12.2: the added Faller left no bridge, so those screens keep their old single hazard (narrower blocks and faster clocks stay).
- 13.3: blocks keep their old widths (faster wind stays).
- Boss screens (level 20) get no added hazard: a test says the Shepherd only sends stones, and phases are his.
- Chapter 4: the added Ghost decoy states the chapter warning (0.8), as the chapter 4 test requires of every trap.
