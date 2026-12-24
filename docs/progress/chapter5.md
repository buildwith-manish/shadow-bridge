# Chapter 5: The Moth (levels 21-25)

BASE_SHA: 147710e0c925e807508545ef7275cb4b85505d24
Changed levels: 21-25

Resume point: read this first, continue from the first step not marked done.
`docs/progress/bots.md` carries the same two lines (the verify identity job reads that file), so levels 1-20 are enforced as identical to BASE_SHA.

Rules for this task (from the request): work on main only; build steps (2-8) contain no tests, bot runs or hash checks; all verification runs in GitHub Actions in step 9; never weaken a test, rule or threshold, never widen SHADOW_TOLERANCE; levels 1-20 keep their layout hashes; the 9 to 10 monotonic dip is known and left alone; every new hazard is shown before it can hurt; the push token is passed on the command line one call at a time and never written anywhere (no file, no git config, no remote URL; git push uses a one-shot `http.extraheader`).

Mechanics: the Moth (steps 2-3), the Portal (step 4). Chapter 5 targets (LEVELS.md): 6-9 median deaths (medium bot), 2 traps per screen, 0.7 s warning, 1 screen per checkpoint. Teaching screens may have less.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Check and Deploy green on main, progress file, BASE_SHA, Changed levels (also in bots.md) | done | this commit |
| 2 | Moth mechanic in src/core (lands, pulls the light, shake off), art, sound, visible warning | todo | |
| 3 | Teach the solver and the bots the Moth, unit tests | todo | |
| 4 | Portal mechanic in src/core, art, solver and bot support, unit tests | todo | |
| 5 | Levels 21 and 22 | todo | |
| 6 | Level 23 (Portal alone first, then the LEVELS.md screens) | todo | |
| 7 | Level 24 (harmless moths, falling perch) | todo | |
| 8 | Level 25 (Swarm, giant moth's own shadow) | todo | |
| 9 | FINAL: verify scope=chapter5 levels=21,22,23,24,25,99, fix, routes.yml, then scope=all max_reruns=25 | todo | |

## Step 1 log
- Check 51656288943 and Deploy game 51656288995 are green on main at 147710e (the commit before this task). That commit is BASE_SHA.
- `docs/progress/bots.md`: BASE_SHA and "Changed levels: 21-25" set.
- Reading done: CLAUDE.md, LEVELS.md (chapter 5, chapter table), chapter4.md and its mechanic files, bots.md, src/core, src/data, tools/bots, tools/windows.js, tools/level-rules.js.

## Decisions
(filled in per step)

## Known issues to check in the final step
(filled in per step)
