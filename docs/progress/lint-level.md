# Authoring-time level lint

BASE_SHA: 62bf5b9edaed46efa0e83a8cea3f74132ffddca5
Changed levels: none

## Steps
| # | Step | Status |
|---|---|---|
| 1 | tools/lint-level.js | done |
| 2 | Usage note at the top of src/data/levels.js | done |
| 3 | Project skill .claude/skills/shadow-bridge-level-lint | done |
| 4 | FINAL: tests, npm test and build in Actions | done |

## Decisions
- Uses validateLevel and solveScreen(..., { quick: true }) as they are. The solver is skipped for a screen that fails validation.
- A duplicate level id is a failure, so a new level cannot be passed by linting an older one with the same id.
- A pass means "valid, and the solver found a route". It does not check finger slack, timing windows, deaths or soft-locks: verify.yml still does.

## Results
- Check passed (npm test and build) on 35227ef: level 1 passes from the command line; an invalid screen and an uncrossable screen both fail.
- Lint of levels 1-15 and 99 in Actions (run 51518333552, temporary workflow, since removed): all pass, 0.3 to 2.0 s each. That run did not time a failing screen.

## Known issue
- CLAUDE.md says not to rely on a local sandbox to run the bots. This lint is meant to be run locally before a push. CLAUDE.md was not edited.
