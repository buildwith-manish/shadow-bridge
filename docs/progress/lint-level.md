# Authoring-time level lint

BASE_SHA: 62bf5b9edaed46efa0e83a8cea3f74132ffddca5
Changed levels: none

## Steps
| # | Step | Status |
|---|---|---|
| 1 | tools/lint-level.js | done |
| 2 | Usage note at the top of src/data/levels.js | not done |
| 3 | Project skill .claude/skills/shadow-bridge-level-lint | not done |
| 4 | FINAL: tests, npm test and build in Actions | not done |

## Decisions
- Uses validateLevel and solveScreen(..., { quick: true }) as they are. The solver is skipped for a screen that fails validation.
- A duplicate level id is a failure, so a new level cannot be passed by linting an older one with the same id.
- A pass means "valid, and the solver found a route". It does not check finger slack, timing windows, deaths or soft-locks: verify.yml still does.
