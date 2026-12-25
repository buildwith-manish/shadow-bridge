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
- 12.2: the lamp lights 2.1-2.2 s of walking, so the faster blink (off 1.75 s) left no window at all: it keeps the old blink (off 2.5 s, a 0.33 s window with the narrower block) and adds no hazard. Routes run 2 (per level) found 12.2 the only unsolved screen.

Check run on the first fix commit (routes then fresh for most levels) still failed 7 tests; all are about levels the bots cannot beat or a solver/brute-force mismatch, so these screens were eased a second time (no other tuning):
- 5.2 and 6.2 go back to their old block widths (solver slack fell to 10 and 0, the human-like bot won 0/20 on level 5, the tracker could not cross either level).
- 11.3: blocks only 6% narrower (slack had fallen to 0 and the solver's 'needs movement' answer disagreed with the brute force).
- 16.2: no added Faller and the old shy speed (the tracker could not cross level 16).
- 18.3, 18.4, 18.5: the old shy-stone speed (the tracker could not cross level 18).

Routes were regenerated per level after each fix commit (all of levels 4-25 solved).

Check on the new routes still failed 6 tests (the greedy tracker on levels 5, 6, 16, 18; the human-like bot won 0/20 on level 5; one needs-movement mismatch at 18.4). The tracker looks for a light spot on a 10 px grid, so narrower blocks defeat it. Third and last easing: 5.1, 5.2, 5.3, 6.3 keep their old widths and add nothing (levels 5 and 6 end up as they were: they have no clock to speed up); 16.2, 16.3, 18.2-18.5 keep their old widths (16.2 also its old shy speed and no added Faller, 18.3-18.5 the old shy speed); 21.2, 23.4, 24.3, 24.4 (solver slack had fallen to 0) are only 6% narrower.
All routes regenerated on the final level data (levels 4-25 solved). Verify (scope=all) is run next.

## Verify run 1 (scope=all, run 51799218385, commit 753ba5b) and the fixes it caused
Found: windows below 150 ms on 15.2, 20.1, 21.3, 22.3, 24.2; levels the bots could almost never finish (clear % strong/medium/weak: 10: 5/1/0, 17: 2/0/0, 19: 1/9/3, 20: 0/0/0, 21: 5/3/0, 22: 1/1/0, 25: 32/27/0, 24: weak 3%); a needs-movement mismatch at 25.2 and a human-bot 0/20 on level 10 in the unit tests.
Fix (one pass, no tuning): the worst screen of each of those levels (10.1, 10.2, 15.2, 17.2, 19.3, 20.1, 20.2, 21.3, 22.3, 23.4, 24.2-24.4, 25.2) is back to its pre-pass layout; the other screens of levels 17, 20-25 keep their old block widths (clocks and added hazards stay).
Death-target misses are not tuned; they are listed in the final report.
