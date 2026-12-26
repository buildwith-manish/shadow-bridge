# Difficulty order: levels 23, 24, then full verify

BASE_SHA: baa0872
Changed levels: 23, 24

Levels 5, 7, 10 must not change. No test, threshold, target or SHADOW_TOLERANCE change. Two tuning rounds per level.

## Level 23: changed (probe means, 300 runs per bot, strong / medium / weak)
- 23.2 blocks 175 -> 140; 23.4 moth speed 75 -> 45; 23.5 portal ring radius 40 -> 30.
- Mean 7.51 / 9.02 / 18.46 -> 9.32 / 10.10 / 17.57; median 5 / 5.5 / 16 -> 8 / 9 / 16; give-ups 2.0 / 5.0 / 19.3% -> 0 / 1.0 / 0.3%.

## Level 24: not fixed, unchanged
- Needs medium mean >= 10.10 (now 6.48). Two rounds (probes 51916617653, 51917153576): screens 1 and 4 barely move;
  the options on screens 2 and 3 that add deaths push give-ups past 2% and are still far too small together.
- It meets its own death target (median 6). Needs a redesign in a separate task.

## Full verify 51917979806 (scope=all)
- Every level passes its own rules. Only failure: monotonic, level 24 (6.48) easier than level 23 (10.10).
- Old, not touched: weak-bot give-ups on 22 (14 of 60 in this run) and 25 (34 of 300).
