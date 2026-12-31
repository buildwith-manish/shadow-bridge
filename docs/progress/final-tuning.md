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
| 4 Routes, Verify scope=all, Check, Deploy | routes pushed; Verify next |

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
