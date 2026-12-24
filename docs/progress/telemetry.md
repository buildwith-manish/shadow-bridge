# Real-player telemetry, part 1 (capture only)

BASE_SHA: 0af084271caa555942824a16125e83421317735a
Changed levels: none

## Sink decision (by the project owner)
(a) Local storage plus manual export. No network code, no server, no new dependency.

## Steps
| # | Step | Status |
|---|---|---|
| 1 | Progress file, decision | done |
| 2 | src/telemetry.js and wiring in src/main.js | done |
| 3 | FINAL: tests, npm test and build | done |

## Choices made while building
- Storage keys: shadowBridgeTelemetryId (random UUID) and shadowBridgeTelemetry (events, open attempt). At most 5000 events; the oldest go first.
- The queue is written every 10 s and when the page is hidden.
- level_abandoned: 5 minutes without a game event, or leaving an unfinished level (another level or Restart), or an attempt left open when the page was closed (written at the next start). An attempt starts at the first GO.
- A level abandoned by the 5 minute rule and then continued can also log level_complete later.
- screen is 1-based. Seconds are game time on the screen (stops while the tab is hidden), deaths included.
- The export button is added to the header by script: share sheet, else clipboard, else a file download.

## Step notes
- npm test: 142 of 142 pass. npm run build passes (rerun on fc8ccc0).
- Temporary browser smoke workflow passed on fc8ccc0 (run 51520070650) and was then removed.
- tools/compare-real.js is left for part 2.

## Part 2: bot-divergence report
BASE_SHA: bb883b06cb03cc46d88f13ca9c4f41ec83f58a18
- Run: node tools/compare-real.js exports.jsonl (one export per line). Writes docs/progress/real-vs-bot.md.
- means.js has no per-screen or time numbers, so the tool runs the medium bot itself (playtest.js profile, seeds, 900 runs).
- The flag compares the real mean with the bot's mean +/- 2 CI per screen; medians are shown beside it.
- No report is committed yet: there are no real logs. npm test 147 of 147 and npm run build pass.

## Part 3: abandonment-weighted divergence
BASE_SHA: aa5b29d
- Quit rate per screen = sessions that gave up on it / sessions that reached it. Shown from 20 sessions.
- level_abandoned has no screen: it is put on the screen the player was on (after a clear, the next one, not the cleared one).
  It does not count if the same session does more on that level afterwards.
- Outlier: quit rate 20% or more and the low end of its 95% Wilson interval above the other screens' rate. Listed first.
- Quit rates are likely too low: players who never come back never log or export the quit.
- No report committed: there are no real logs yet.
