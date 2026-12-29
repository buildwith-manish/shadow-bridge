# WORKING RULES (every task, every session)

WHERE WORK HAPPENS
- Work on the repo directly (main branch). Use GitHub Actions for ALL running of tests and bots. Do not rely on a local sandbox to run the game, the bots or the tests.
- Do the heavy work in GitHub Actions, not in your own sandbox: tests, builds, bots, the solver, layout searches, level lint and measurements. The sandbox is for reading and editing files, git, and calling the GitHub API. If no workflow covers a job, add or extend one in `.github/workflows/` instead of running it locally.
- This overrides any instruction to run a tool locally, including `node tools/lint-level.js` in the level-lint skill and in `src/data/levels.js`. Validity and solvability are checked in Actions by `routes.yml` and `verify.yml`.
- Use the GitHub REST API (or `gh` if present) to start a workflow and read its logs. The push token is used on the command line for one call at a time. It is never written to a file, a git config or a remote URL.

STEP DISCIPLINE
- Each task has numbered steps. Build steps contain NO testing and NO bug-fixing passes: write the code for that step only, then commit and push to main right away with the message "<Task> N/M: <what>".
- Do not run tests, bots or hash checks in build steps. Do not go back and fix earlier steps while building. If you notice a problem, write it in the task's progress file under "Known issues to check in the final step" and keep going.
- ALL testing, bot runs, fixes and retuning happen only in the LAST step of a task, using the verify workflow. Fix, push, re-run until green, then stop.

PROGRESS FILE
- Each task has its own file in docs/progress/ (named in the task). Create it in step 1. After EVERY step, update it in the same commit as that step: step status, files touched, decisions made, known issues. A commit cannot contain its own SHA, so the SHA of step N is recorded in the commit of step N+1. Start each session by reading it and resume from the first step not marked done.
- Step 1 also records BASE_SHA: the commit just before the task started.

HARD GAME RULES (never break)
- The player drags the light while the character walks. Keep touch, mouse and keyboard working.
- Traps fire by position or fixed timers, never randomly.
- Game logic runs headless with a fixed time step (`src/core/`, `step()`), separate from rendering. The game and every bot use the same code.
- Levels are data in `src/data/`, built from reusable screen sections.
- Shadow forgiveness (`SHADOW_TOLERANCE`) stays the same for the whole game.
- Levels that a task does not intentionally change must keep the SAME layout hash. A task lists the levels it may change on a "Changed levels:" line in its progress file.
- Never weaken a test, a rule or a threshold, and never widen forgiveness, just to make a level or CI pass. Fix the level instead, rerun, and record the change.
- No new dependencies in the shipped game without asking.
- Never write tokens or secrets to any file.

VERIFY TIMING-WINDOW CHECK (.github/workflows/verify.yml)
- Every screen's window check is its own job, running in parallel, even when that makes many jobs.
- Each job gets timeout-minutes: 360.
- A matrix allows at most 256 jobs, so screens are split into batches.
- fail-fast: false, so one failure does not cancel the others.
- Each screen's result is saved as soon as it finishes and reused if nothing that affects it has changed.
- The report combines all screens into one result per level.
- A missing or timed-out screen is UNVERIFIED, never a pass.
