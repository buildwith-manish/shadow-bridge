# Final tuning (levels 41-50)

BASE_SHA: 3d55ebe
Changed levels: 41-50 (24, 26, 38 and everything else stay)

Start state: latest Check 52954469219 and Deploy 52954469167 green (21434ab); latest Verify 52977178045 red on death targets
and order only. Token is given by the owner per session: never write or print it.

| Step | Status |
|---|---|
| 1 Ease give-up screens of 42, 43 | applied: 42.1 wall 160->130 (weak give-ups 38->0 of 300, alone), 43.2 fr25b2h->fr25b2 (~16->0); whole level checked in step 3 |
| 2 Fault check 48/50, harden 46-50 | not started |
| 3 Even out 41-45 | not started |
| 4 Routes, Verify scope=all, Check, Deploy | not started |

Method: `probe.yml` mode `rates` (tools/screen-rates.js) measures single screens over 300 runs with all three bots.
