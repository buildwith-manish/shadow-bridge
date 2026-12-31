# Final tuning (levels 41-50)

BASE_SHA: 3d55ebe
Changed levels: 41-50 (24, 26, 38 and everything else stay)

Start state: latest Check 52954469219 and Deploy 52954469167 green (21434ab); latest Verify 52977178045 red on death targets
and order only. Token is given by the owner per session: never write or print it.

| Step | Status |
|---|---|
| 1 Ease give-up screens of 42, 43 | done: 42.1 wall 160->130 (weak give-ups 38->0 of 300, alone), 43.2 fr25b2h->fr25b2 (~16->0); whole levels 42, 43: every bot <= 0.7% (probe 53013711263) |
| 2 Fault check 48/50, harden 46-50 | done: screens added/mouths added; whole levels measured next |
| 3 Even out 41-45 | done: 41.1 two mouths, 44.1 one mouth, 45.3 two mouths, two extra screens each on 42 and 43; whole levels measured next |
| 4 Routes, Verify scope=all, Check, Deploy | routes pushed; Check 53017876608 green; Deploy 53018982359 (rerun after a Pages flake); Verify 53019098978: all finished jobs passed; 46 s8 and 48 s4 windows still running when the session ended |

Method: `probe.yml` mode `rates` (tools/screen-rates.js) measures single screens over 300 runs with all three bots.

## Step 2: fault check of 48 and 50
- No bot or solver fault found that makes the new hazards harmless, so no code or test was changed. Per-screen rates:
  every twin-lamp screen was ~0 as shipped, but one small mouth on 48.1 gave 15 mean deaths, so twin lamps and mouths do bite.
  The harmlessness is layout: the second lamp covers what a Faller takes; the yawning Biter and helping moth are harmless by
  design; the 50.1 throws land before they are needed; the reversal starts when the light need not move.
- Two bot limits, NOT changed (shared code, would move other levels): the human bot sees through blackouts (ch. 8, 49.4, 50.2),
  and mind.js windowScore treats a yawning Biter as biting (more careful, not less; level 34 uses yawns too).
- Twin screens cannot be tuned in small steps (0 or 15+ mean deaths, or unsolvable), so 46-50 got their difficulty from
  extra screens (copies of measured screens, no hints) and mouths on 47.2, 47.4, 49.3, 49.4, 50.1, 50.2.

## Routes and level 50
- Level 50 screen 1 with a mouth beat the test tracker, so that mouth was removed and an extra ghost sprint added
  (variant Y50a: tracker wins, medium median 18, mean 20.36, give-ups <= 0.3%).
- Routes 41-45, 47, 49: Routes workflow. 46, 48, 50: the Routes runs were too slow (36 min last time), so the files were
  assembled from proven routes of identical screens; tests/bots.test.js replays every one.

## Results (300 runs per bot, whole level; probe 53013711263, level 50 from 53016099580)

| Level | Old median / mean | New median / mean (medium) | Old give-ups strong/medium/weak | New give-ups | Screens |
|---|---|---|---|---|---|
| 41 | 9 / 10.16 | 11 / 12.68 | 0 / 0.7 / 0 % | 0 / 0 / 0 % | 4 |
| 42 | 7 / 7.50 | 13 / 13.72 | 0 / 0 / 12.7 % | 0 / 0 / 0.7 % | 4 -> 6 |
| 43 | 7 / 8.44 | 12 / 13.83 | 5.3 / 3.7 / 4.3 % | 0 / 0.3 / 0.7 % | 4 -> 6 |
| 44 | 17 / 17.15 | 12 / 13.41 | 0 / 0.7 / 1.3 % | 0.7 / 0.3 / 0.3 % | 5 |
| 45 | 11 / 11.41 | 13 / 14.05 | 0.3 / 0 / 0 % | 0.3 / 0.3 / 0 % | 5 |
| 46 | 4 / 5.77 | 13 / 14.36 | 0 / 0.7 / 0 % | 0.3 / 0.7 / 0.7 % | 5 -> 8 |
| 47 | 2 / 2.72 | 14 / 15.52 | 0 / 0 / 0 % | 0.7 / 0 / 0.3 % | 5 -> 8 |
| 48 | 0 / 0.15 | 15 / 15.78 | 0 / 0 / 0 % | 0.3 / 0.7 / 1.3 % | 5 -> 10 |
| 49 | 3 / 3.53 | 17 / 17.95 | 0 / 0 / 0 % | 0 / 1.0 / 0 % | 6 -> 8 |
| 50 | 0 / 0.44 | 18 / 20.36 | 0 / 0 / 0 % | 0 / 0.3 / 0.3 % | 3 -> 8 |

## Not fixed
- The new hazards of 48 (twin lamps and what goes with them) and the 50.3 figure still cause almost no bot deaths; the
  difficulty of 46-50 comes mostly from the added chase and Biter screens, which repeat screens from 41-45 and 49.
- 50.1 has no added mouth (it beat the test tracker), so phase 1 is still easy (mean 0.3).
- Levels 24, 26, 38 unchanged as asked; their old death-target / order misses remain.

## Verify 53019098978 (scope=all, on 64a5f7a), read with 422 of 424 jobs done
- No failed job. Identity: only 41-50 changed. 71 window files read (levels 40-50), none failing.
- OPEN: `windows L46 s8` (about 140 min) and `windows L48 s4` (about 47 min). Both screens are unchanged and passed in
  52977178045 (as 46.5 and 48.4), but count as UNVERIFIED until this run finishes. Next session: read the run and report.
- Its 41-50 medium medians: 11.5, 12.5, 12, 14, 13, 14.5, 13.5, 15.5, 16, 18. Order dips left: 23->24, 25->26, 37->38 (unchanged).
  Death target: level 26 only (unchanged).
- Non-flagged levels get only 60 runs there: weak bot gave up 2 of 60 on 42 and 48 (300 runs: 0.7 %, 1.3 %), and level 35
  (unchanged) strong 2 of 60.
