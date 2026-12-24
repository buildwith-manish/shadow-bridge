# Difficulty formula, part 1a: fit and unit tests only

BASE_SHA: eb6d001dcc8ff47d94a915f417f85481a5df036b
Changed levels: none

New files only: `src/data/difficulty.js`, `tests/difficulty.test.js`, this file. Nothing reads the formula yet (wiring is part 1b). verify.yml is not run in this part.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Read the tables, record findings | done | 6ee954c |
| 2 | src/data/difficulty.js | done | 6422932 |
| 3 | FINAL: unit tests, CI green, error table | done | 9965f02 |

## Findings
- `CHAPTERS`: centre levels 3, 8, ..., 48 with bands 2-4, 3-5, 4-6, 5-8, 6-9, 7-10, 8-12, 9-14, 10-16, 12-20.
- `LADDER` (tools/harden.js) is per level, not per chapter: `LADDER[lid - 1]`, so it covers levels 1-10 only. There is no mean-target data for levels 11 and up.
- LEVELS.md lists bosses at levels 10, 20, 30, 40, 50.

## Decisions
- Band: piecewise linear through the ten centre points. Levels 1-2 continue the first segment (slope 0.2). Past level 48 both edges rise at the table's average slope (low 10/45, high 16/45 per level).
- Mean: levels 1-10 are the ladder values. Level 11 and up adds 0.25 per level (the ladder's last step). This is an extrapolation, not data.
- Invalid ids (not a whole number from 1 up) give null / false.
- No imports, so chapters.js can import this file in 1b without a cycle.

## Fit error
Tolerance in the tests: 1e-9. CI ("Check" run on 9965f02) passed, so every error below is within it.

| Level | Table band | Band error (low / high) |
|---|---|---|
| 3 | 2-4 | 0 / 0 |
| 8 | 3-5 | 0 / 0 |
| 13 | 4-6 | 0 / 0 |
| 18 | 5-8 | 0 / 0 |
| 23 | 6-9 | 0 / 0 |
| 28 | 7-10 | 0 / 0 |
| 33 | 8-12 | 0 / 0 |
| 38 | 9-14 | 0 / 0 |
| 43 | 10-16 | 0 / 0 |
| 48 | 12-20 | 0 / 0 |

| Level | LADDER value | Mean error |
|---|---|---|
| 1 | 2.00 | 0 |
| 2 | 2.35 | 0 |
| 3 | 2.70 | 0 |
| 4 | 3.10 | 0 |
| 5 | 3.50 | 0 |
| 6 | 3.85 | 0 |
| 7 | 4.15 | 0 |
| 8 | 4.45 | 0 |
| 9 | 4.70 | 0 |
| 10 | 4.95 | 0 |

## To decide in 1b
- Off-centre levels do not get their chapter's band. The difference is up to 1.6 deaths (high edge: 17.6 at level 45 against 16, 18.4 at level 46 against 20). Level 5 gets 2.4-4.4 instead of 2-4. Switching tools/level-rules.js to targetBand would tighten one edge and loosen the other for these levels, which CLAUDE.md's rule on thresholds covers.
- targetBand answers for any id, including dev levels. level-rules.js exempts dev levels because chapterOf returns null, so 1b must keep that exemption.
- No upper limit: level 100 gives 23.6-38.5 (mean 27.45), level 200 gives 45.8-74.0 (mean 52.45).

---

# Part 1b: wiring and full verify

BASE_SHA: 3534ab4951a64845a9c592eb5587ff55d8334e24
Changed levels: none

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Band fallback past level 50 (chapters.js, level-rules.js) | done | ee2d8bd |
| 2 | harden.js uses meanTarget (LADDER kept) | done | c374d9d |
| 3 | FINAL: tests, verify scope=all, delete LADDER | done | a3f65ed (tests), 1423ce1 (LADDER deleted) |

Reference result to match: verify 51424276408 (11 of 16 pass; levels 1, 11, 12, 13, 14 fail the deaths rule).

## Decisions
- Levels 1-50 keep their table bands, so no existing threshold moves. The formula is used only from level 51. This settles the first "To decide in 1b" point.
- `chapterOf` is unchanged (existing tests require null past 50). The new `bandOf` adds the fallback.
- Only ids in dev-levels.js are exempt.

## Step 3 results (no fixing rounds needed)
- Verify 51511167792 (scope=all, levels=all, base = BASE_SHA, commit a3f65ed): the table, failures and notes are identical to reference run 51424276408 (11 of 16 pass; 1, 11-14 fail the deaths rule). All layout hashes identical. The only red job is `report`, as before.
- Check passed (npm test and build) on a3f65ed and again on 1423ce1.
- Probe 51511170996 (harden 15.1): harden.js runs past level 10; goal 1.55 = meanTarget(15) / 4. Its candidate screen was not applied.

## Still open
- meanTarget(15) is 6.2, above level 15's table band of 4-6. harden.js aims a mean and the rule judges a median, but the two disagree there. Levels 11-14 and 16-50 are inside their bands.
- Dev level 99 is exempt by id. A campaign level numbered 99 would collide with it (level-hash.js also treats ids 90 and up as dev). Renumber the dev level before the campaign gets there.
- tools/report.js still uses chapterOf, so docs/bot-report.md has no target flags past level 50.

---

# Part 1c: three-region rule

BASE_SHA: 932089466797328daca1f4af61a38258fb122beb
Changed levels: none

**This is a three-region rule, not one formula everywhere. It is a deliberate decision by the project owner, not an oversight to "simplify" later.**

| Levels | Death band (level-rules.js) | Mean target (harden.js) |
|---|---|---|
| Dev levels (checked first) | exempt | not used |
| 1-50 | CHAPTERS table, unchanged | meanTarget, as before |
| 51-150 | targetBand(level) | meanTarget(level) |
| 151 and up | targetBand(150), frozen | meanTarget(150), frozen |

Frozen values: band **34.67-56.27** (exactly 104/3 to 844/15), mean **39.95**.

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | bandOf and meanOf with the freeze | done | ac7f894 |
| 2 | FINAL: tests | done | 1c070d6 |

## Decisions
- The freeze lives in chapters.js (bandOf, meanOf). difficulty.js stays the unfrozen fit, so its rising test over levels 1-200 is unchanged.
- chapterOf still returns null past level 50 (existing tests require it). targetOf goes through bandOf.

## Result
- Check passed (npm test and build) on 1c070d6.
- verify.yml was not rerun: the band path for levels 1-50 and the dev exemption did not change (a test compares all 50 bands to the table), and no level data changed.
- One assertion from part 1b changed on purpose: level 200 now expects the frozen band.
- Dev level 99 is inside 51-150: a campaign level 99 would be treated as dev. Renumber the dev level first.

---

# Part 1d: mean target derived from the band (levels 1-50)

BASE_SHA: edccf8930e3d5b02a4a7b9f34c200eebab6ef526
Changed levels: none

## Steps
| # | Step | Status | Commit |
|---|---|---|---|
| 1 | Measure where levels 1-10 sit in their bands | done | dc9179e |
| 2 | meanOf derived from bandOf for levels 1-50 | done | 2b8cc9f |
| 3 | FINAL: tests, Check, verify scope=all | done | f3eeebe |

## Step 1: what levels 1-10 show
Position = (mean - low) / (high - low).

| Level | Band | Mean | Position | Below ceiling |
|---|---|---|---|---|
| 1 | 2-4 | 2.00 | 0.000 | 2.00 |
| 2 | 2-4 | 2.35 | 0.175 | 1.65 |
| 3 | 2-4 | 2.70 | 0.350 | 1.30 |
| 4 | 2-4 | 3.10 | 0.550 | 0.90 |
| 5 | 2-4 | 3.50 | 0.750 | 0.50 |
| 6 | 3-5 | 3.85 | 0.425 | 1.15 |
| 7 | 3-5 | 4.15 | 0.575 | 0.85 |
| 8 | 3-5 | 4.45 | 0.725 | 0.55 |
| 9 | 3-5 | 4.70 | 0.850 | 0.30 |
| 10 | 3-5 | 4.95 | 0.975 | 0.05 |

The two chapters do not share one shape. Common to both: the position climbs through the chapter, falls back
when the next band starts, and the mean still rises. Chapter ends are at 0.75 and 0.975. Steps are 0.25 to 0.4.

## Step 2: formula and margin
- Levels 1-10: the ladder. Levels 11-50: the chapter's last level is at position 0.8625 (average of 0.75 and 0.975);
  the four before it are equal steps from the previous chapter's last mean.
- Margin below the ceiling at a chapter end = 0.1375 x band width: 0.28 (chapter 3) to 1.10 (chapter 10).
  The death rule judges the median, which in verify 51516047426 was mostly at or under the mean.
- Only meanOf changed. meanTarget (difficulty.js) is untouched, because levels 51+ and its tests use it.

## Known issues to check in the final step
- The mean target falls from level 50 (18.90) to level 51 (15.20), because 51+ keeps the old formula.

## Step 3 results (no fixing rounds needed)
- Check passed (npm test and build) on f3eeebe.
- Verify 51525296357 (scope=all, base = BASE_SHA): the table, failures, notes and layout hashes are identical to
  reference run 51516047426. Only the `report` job is red: deaths rule on 1 and 11-14, dips 9-10, 11-12, 13-14.

## Still open
- meanOf falls from 18.90 at level 50 to 15.20 at level 51. Fix before authoring past level 50.
- meanTarget(11-50) still holds the old linear values; nothing that picks a level uses them (harden.js calls meanOf).
