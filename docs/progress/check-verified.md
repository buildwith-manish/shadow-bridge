# Unverified-level CI warning

BASE_SHA: b517a24982b95826bff62d1a5ab06f9e6ccb09fa
Changed levels: none

## Steps
| # | Step | Status |
|---|---|---|
| 1 | tools/ci/check-verified.js | done |
| 2 | Step in ci.yml | done |
| 3 | FINAL: tests, npm test and build in Actions | done |

## Decisions
- Only the first table of bots-results.md (header "| Level | Solvable |") counts. The level identity table below it lists every level, run or not.

## Known limit
- verify.yml overwrites bots-results.md on each run. After a scoped run, levels outside the scope are reported as unverified although an earlier run covered them. A full run (scope=all) clears this.

## Result
- Check run 51517694587 on 735d7db passed: npm test, the warning step and the build. No unverified-level warning.
