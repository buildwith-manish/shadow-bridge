# Chapter 10 without repeated screens (levels 46-50)

BASE_SHA: f39c84d
Changed levels: 46-50

| Step | Status |
|---|---|
| 1 Bot and tool faults, dupes audit for 46-50 | done |
| 2 New screens: at most 6 a level, no `unit()` copies | done |
| 3 Routes, Verify scope=all, Check, Deploy | first try (6b3a7c9) failed on two unit tests; fixed, two tuning rounds, see below |

## Faults fixed (each with a unit test)
- mind.js: under twin lamps the held lamp's mouth was applied to the parked lamp's shadow too (tests/twin-mouth.test.js).
- human.js: on a swaying figure it pressed GO at the same moment after every death (tests/sway-start.test.js).
- window.js: the trap window search left the second lamp at its start, so screens that need it parked read 0 ms
  (tests/twin-window.test.js).

## Known issues
- The tracker of tests/core.test.js cannot swap lamps. Level 48 passes that test through its moth screen (saved route).
- The sway fault also applies to drifting blocks elsewhere in 1-45; left alone so their numbers do not move.
- human.js still sees through blackouts, and mind.js treats a yawning Biter as biting (both as before).
