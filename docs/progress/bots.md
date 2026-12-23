# Bot CI: progress

Task: pulse-anchor style bot CI for shadow-bridge. Resume point: read this file first and continue from the first step not marked done.

BASE_SHA: e0ee248ad927f3553998a86b76d16c5b5c9e78f0

Changed levels: 1,2,3,4,5

Working rules are in `CLAUDE.md`. Short version: work on main, one commit per numbered step ("Bot CI N/8: ..."), no running of tests or bots in build steps 1-7, everything is run in GitHub Actions in step 8.

Reference (read first, pattern reused): `buildwith-manish/pulse-anchor` -> `CLAUDE.md`, `.github/workflows/verify.yml`, `tools/bot-level.js`, `tools/verify.js`.

## Steps

| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Progress file, working rules, shared Node action | done | bd3b810 |
| 2 | Layout hash and code hash tools (`tools/ci/`, `tools/level-hash.js`) | done | 4c3b068 |
| 3 | Strong / medium / weak bots, one level per run (`tools/bot-level.js`) | done | e892fd8 |
| 4 | Safe timing windows (`tools/windows.js`) | done | e02fd3e |
| 5 | Solvable check (`tools/solve-check.js`); soft-locks come from the bot runs | done | fbe60c1 |
| 6 | Pass rules and `tools/verify.js` (resolve, identity, plan, report) | done | f5fe3a6 |
| 7 | `.github/workflows/verify.yml` | done | 15bcb4d |
| 8 | Run in Actions, fix, rerun (the only testing step) | done: pipeline works, run is RED only for the expected death-target rule on levels 1-5 | a53be10, 258f073 |

## What is reused from pulse-anchor, and what changed

| pulse-anchor | shadow-bridge |
|---|---|
| `verify.yml`: manual run, one job per level, cache keyed by layout hash + bot-code hash, flagged levels rerun in 3 shards of 100 (own seed ranges), report job commits the table to `docs/progress/` | same shape. The level list comes from the game data (5 levels + dev level 99 today), not a fixed 1-50 matrix, because levels 6-50 do not exist yet |
| `bot-level.js`: three reaction delays 30 / 80 / 250 ms in three child processes, JSON per level | same. The bot is the existing human-like bot (`tools/bots/human.js`) with its reaction delay fixed to 30 / 80 / 250 ms. It runs through the same `step()` as the game |
| `verify.js`: `resolve`, `layouts`, `identity`, `plan`, `report` | same subcommands, ESM, plus `matrix` |
| safe laser windows, `tools/windows.js` | safe timing windows of timed hazards, measured by the solver search (see decisions) |

## Decisions (interpretations, each one open for correction)

1. **Bots.** Strong / medium / weak = the human-like bot with a fixed reaction delay of 30 / 80 / 250 ms. 60 runs each, seeds `seedBase + level * 1000 + i`. Flagged levels are rerun with 300 runs (3 shards of 100, seed bases 200000 / 300000 / 400000), and the 300-run numbers replace the 60-run ones.
2. **Unsolvable.** The saved solver route is replayed through `step()` (every screen and the whole level, 0 deaths). If the level changed since the route was saved (hash differs) or there is no route, the CI job runs the full solver for that level. Unsolved = fail.
3. **Soft-lock.** Any run of any of the three bots that makes no progress for 60 s of game time, or hits the time cap. A bot that dies 30 times on one screen is reported as "stuck" and is NOT a failure by itself (it is the bot being too weak, not the level having no way through). Say so if you want stuck to fail.
4. **Safe timing window.** A screen has a timed hazard when a block moves on a clock (traps do not exist in the core yet, they arrive in phase 3). For such a screen the window is the longest run of consecutive GO clocks, on a 25 ms grid over a full period, for which the solver search still finds a way across with 30 units of finger slack. Rule: at least 150 ms, and at least 300 ms on the first screen (in level order) where that kind of hazard appears. A screen with no timed hazard has no window to measure. If a screen contains a `traps` field the tool does not know how to measure, the job FAILS (it never passes silently).
5. **Death target.** The target is the "Target deaths, first try" range of the level's chapter in LEVELS.md (levels 1-5 = chapter 1 = 2-4). The level misses its target when the MEDIUM bot's median deaths per run is below the low end or above the high end. Dev level 99 has no chapter and is exempt. This is the literal reading. Earlier (phase 2) the repo flagged only "above 1.5 x the top"; the literal range is stricter, nothing is loosened.
6. **Layout hash.** Hash of the level data without `title` and `hint`. The identity job compares every level at BASE_SHA and at HEAD and fails on a difference for any level not in the "Changed levels" line.
7. **Cache.** Bot, solve and window results are cached per (level, layout hash, engine+bot code hash, runs, cache_version). An unchanged level is not rerun.

## Expected result of the final run (known before running)

Levels 1-5 are the old placeholder levels (no traps). The medium bot dies 0 times on them, the chapter 1 target is 2-4, so rule 5 will FAIL for them until phase 3 replaces them with the real chapter 1. That is a true result and the rule is not loosened. Other rules are unknown until step 8.

## Step 8 log (the only testing step; all runs are in GitHub Actions)

### Run 1 (id 51259764486, commit 15bcb4d): first run of the whole pipeline
- Worked: hashes, identity (all 6 layout hashes identical to BASE_SHA), 6 x solve (all solved by replaying the saved routes), 6 x bots, plan (flagged levels 1-5 for the 300-run rerun, 15 shard jobs), report (table committed by the workflow as `1e9047b`).
- Bug found in the workflow (not in a level): the `windows` job piped the tool into `tee out/windows-N.txt` before `out/` existed, and the default `bash -e` has no `pipefail`, so the step failed for every level even though the tool printed "windows OK". The same missing `pipefail` would also have hidden a real "too tight" failure. Fixed: `mkdir -p out` and `set -o pipefail`.
- Gap found: nothing ran `npm test` or the build in Actions. Added the `unit` job (npm ci, npm test, npm run build) and made the report depend on it.
- Gap found: nothing proved that the rules and tools can fail. Added `tests/ci.test.js` (rules fail on made-up numbers, missing data fails, the window tool returns 0 when no GO clock works, the three bots use fixed 30 / 80 / 250 ms delays, seed ranges never overlap, layout hash ignores title / hint only).
- Windows result: level 4 (the only level with a timed hazard that is first-appearance, needs 300 ms) is **unbounded**: every GO clock on the 25 ms grid has a route with 30 units of finger slack. Level 5 is unbounded too. This took 14 min for level 4 and 2 min for level 5 (350 and 340 searches), so the cache matters.
- Bot result (300 runs, all three bots): clear 100% on all 6 levels, 0 median deaths everywhere, no soft-lock, no stuck.
- **Rule 5 (death target) fails for levels 1-5**: medium-bot median deaths 0, chapter 1 target 2-4. This is the expected result written above. Not fixed on purpose: the levels must not change in this task ("Changed levels: none") and the rule must not be loosened. It is resolved by phase 3 (the real chapter 1 with traps).

### Run 2 (id 51262459865, commit a53be10)
- Windows jobs now pass for all 6 levels (workflow fix confirmed). Bot, solve and identity jobs passed again, solve and bots came from the cache.
- New failure, found by the new `unit` job: `npm test` is `node --test tests/`. That works on Node 20 (used in earlier sessions) but on Node 22 (CI) Node tries to load `tests` as a module and exits with MODULE_NOT_FOUND, so zero tests ran. This is an old problem, only visible now because tests had never run in Actions. Fix: `"test": "node --test"` (auto-discovers the same `tests/*.test.js` files on Node 20 and 22). No test is skipped or changed.
- Report still FAIL for the same expected reason (rule 5 on levels 1-5).

### Run 3 (id 51264708160, commit 258f073): final state of this task
- Every job is green except `report`. `report` is red only because of rule 5 (death target) on levels 1-5, nothing else.
- `unit`: 62 tests, 62 pass, 0 fail on Node 22 (49 existing + 13 new in `tests/ci.test.js`), and `npm run build` passes.
- `identity`: all 6 layout hashes identical to BASE_SHA (`Changed levels: none`).
- `solve`: all 6 levels solved by replaying the saved routes (0 deaths, every screen and the whole level).
- `windows`: no failure. Level 4 (needs 300 ms, first appearance of a moving block) and level 5 (needs 150 ms): unbounded. The other levels have no timed hazard.
- `bots`: 60 runs x 3 bots, then 300-run reruns for levels 1-5: 100% clear at 30 / 80 / 250 ms, median deaths 0, no soft-lock, no stuck.
- Cache: windows, solve and bots for L4 were "Cache restored successfully" in run 3, so unchanged levels are not rerun (the 300-run reruns are not cached, they run each time for flagged levels).
- Results table committed by the workflow: `docs/progress/bots-results.md`.

### Why the run stays red, and what is NOT being done about it
Levels 1-5 are the old placeholder levels without traps. The medium bot dies 0 times, the chapter 1 target is 2-4. Making them harder here would change layouts the task says must not change, and loosening the rule is forbidden. It turns green when phase 3 replaces levels 1-5 with the real chapter 1 (Fallers). When that happens, add the changed levels to the `Changed levels:` line at the top of this file, set a new BASE_SHA, and run the workflow again.

### Could not verify
- The window rule has only been measured on moving blocks. Traps (phase 3) are not in the core yet; a screen with a `traps` field fails as "unmeasured" until the tool learns that trap kind.
- "Median deaths of the medium bot" has only been seen at 0. How well the human-like bot matches real first-try deaths once traps exist is unknown. Calibrate with your phone playtest of chapter 1.
- At 30 ms the bot still decides every 0.1 s, so strong and medium may behave almost the same (all medians are 0 here, so the data cannot tell).
- The two-block case (moving blocks with different speeds) uses the slowest period, not the common period.
- The stale-cache path (`levels` input with a changed layout and no cached result) was not exercised.
- The report commit to main used the built-in `GITHUB_TOKEN`; it worked (branch protection is off).

### Questions for you
1. Death target: I used the literal LEVELS.md range `[low, high]` on the MEDIUM bot's median (below the range = too easy = fail). Earlier you wanted a flag only at "more than 50% above". Keep the literal range?
2. Stuck (a bot dies 30 times on one screen) is a note, not a failure. Make it a failure?
3. Is the window rule (solver search with 30 units of slack, per GO clock) the meaning you want for "safe timing window", or should it be measured on the human-like bots instead?

## Known issues to check in the final step

- `human.js` was written for a 200-300 ms delay. At 30 ms the bot may behave differently (its decision interval stays 0.1 s, so it is not much faster than 80 ms). Check the strong bot is not worse than the weak one in the results.
- Windows: the scan is 350 searches for level 4 (period 8.7 s) and 8.6 s / 0.025 for level 5. Time per search is unknown. If a job is too slow, split by screen. Do NOT coarsen the grid (a coarse grid can miss a short gap inside a run and overstate the window).
- Windows: the period is the slowest block's period (as in the solver's `goClocks`). Two moving blocks with different speeds would need the common period. Today no screen has two moving blocks.
- Windows: the first-appearance order is "shipped levels in list order, then dev levels". Level 4 is the first with a moving block, so its screen needs 300 ms, and level 5 needs 150 ms.
- Workflow: the report job's `needs` contains `flagged`, which is skipped when nothing is flagged. The final step reads `needs.<job>.result` only for hashes / solve / windows / bots, so a skipped `flagged` is fine. Check this on the first run.
- Workflow: `hashFiles(format('tests/routes/level-{0}.json', matrix.level))` inside a step expression. If Actions rejects it, move the hash into the shell step.
- Workflow: pushing the results file uses the built-in `GITHUB_TOKEN` with `contents: write` on the report job only. If branch protection blocks it, the table is still in the job summary and the artifacts.
- Report: the "Level" column title lookup in `verify.js report` is clumsy (reads `title` from bot data). Check the table renders.
- `plan` uses only bot data. Failing solve / window rules do not trigger reruns (they are not noisy).
- Solve check: if a route is stale, level 4 takes about 4 minutes to solve on 2 cores (phase 2 note). The job timeout must cover that.
- `bot-level.js` child reads the level through `loadLevels()` of the current checkout, so bot results always match the checked-out level data.

## Log

- Step 7: added `.github/workflows/verify.yml` (manual). Jobs: `hashes` (level ids, layout hashes, code hash) -> `identity` (base vs HEAD), `solve` / `windows` / `bots` (one job per level from the data, each cached by layout hash + code hash + tool hash), `plan` -> `flagged` (3 shards per flagged level, 300 runs), `report` (merges, writes `docs/progress/bots-results.md`, commits only that file with `[skip ci]`, then fails the run if a rule is broken, identity failed or a job did not finish). The `levels` input only limits which BOT runs are forced; solve and windows always use their cache or run.
- Step 6: added `tools/level-rules.js` (pure: `botChecks`, `needsRerun`, `evaluate`; rules unsolvable / softlock / window / deaths; missing data = failure) and `tools/verify.js` (`resolve`, `identity`, `plan`, `report`; ESM). The level matrix comes from `level-hash.js` output (`ids`) through `jq`, so there is no `matrix` subcommand. Soft-lock evidence is summed over the 60-run and the 300-run set (a soft-lock must not vanish because the rerun used other seeds); the death-target rule uses the merged 300-run numbers.
- Step 5: added `tools/solve-check.js`: saved route with matching `levelHash` is replayed (each screen, then whole level, 0 deaths); no route or a stale one runs `solveLevel` in the job; unsolved exits 1; writes `solve-N.json`. Routes are never written by CI. Soft-locks are counted by the bot runs (`playBot` idle limit 60 s and time cap) in step 3, and judged in step 6.
- Step 4: added `tools/bots/window.js` (`hazardsOf`, `measureWindow`: 25 ms grid of GO clocks over one period, `searchScreen` with slack 30, cyclic runs, width = (n-1) x 25 ms) and `tools/windows.js` (per screen: window vs 150 ms, 300 ms on the first screen where a hazard kind appears; writes `windows-N.json`; prints `<-- tight` on failures; a screen with a `traps` field fails as "unmeasured"). `searchScreen` and `solver.js` are NOT edited.
- Step 3: added `tools/bots/ci-bots.js` (`REACTS` 30/80/250, `ciSeed`, `makeCiBot` = `createHuman(seed, {delayLo, delayHi})` with both ends the fixed delay) and `tools/bot-level.js` (parent spawns one child per delay; child plays `playBot` for each seed and records deaths per run, per screen, death spots, stuck / soft-lock / timeout counts). `human.js` and `play.js` are NOT edited, so the existing 49 bot tests keep their meaning. Files in `tools/bots/` are part of the code hash, so editing the bots invalidates the cache on purpose.
- Step 2: added `tools/ci/layout.js` (canonical JSON with sorted keys, `layoutHash`, `loadLevels(root)` by dynamic import so it also works on the BASE_SHA worktree, `codeHash(root)` over `src/config.js`, `src/geometry.js`, `src/core/*`, `tools/bots/*`) and `tools/level-hash.js`. Not run (build step).
- Step 1: read `CLAUDE.md`, `verify.yml`, `tools/bot-level.js`, `tools/verify.js` of pulse-anchor and all of shadow-bridge `src/core`, `src/data`, `tools/`, `tests/`. Created `CLAUDE.md`, `.github/actions/node-ci/action.yml`, this file. The sandbox working copy is a clone in `shadow-bridge/` (the project root is an unrelated template).
