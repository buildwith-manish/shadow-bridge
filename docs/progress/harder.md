# Harder ladder: each level harder than the one before

BASE_SHA: b807a028451cc8e49b10db3c27eadb0378024271
Changed levels: 1-10 (the person asked for this; it replaces the earlier freeze on levels 1-5)

Measure: mean medium-bot deaths per level must rise from level 1 to level 10, medians inside the chapter targets.
Targets: 2.0, 2.35, 2.7, 3.1, 3.5, 3.85, 4.15, 4.45, 4.7, 4.95. No rule or threshold changes.

## Steps
1. Search tool `tools/harden.js` and probe mode `harden`: done.
2. Run the search, apply layouts: done for 29 screens (`src/data/hardened.js`, probe run 51370293904).
3. Routes, verify scope=all, fix: done. Misses left are in needs-playtest.md.

## Step 2 notes
- No result: 4.2 (job still running when applied; old layout kept).
- No change needed (search tried 0): 9.2, 10.3.
- `result` line lost to the annotation cap, last accepted step applied: 6.1, 8.2, 8.3, 9.1, 10.1.

## Known issues to check in the final step
- (closed) audit now takes the `levels` input; levels 1-10 were audited.
- Lesson checks by eye: 3.1 (plate moves block only 24), 4.3 (late drop mark 560 -> 520), 6.1 (ghost far left of the gap).

## Step 3, second search round (the one extra round; run 51382836280, seed 1)
- First results at c8f45ef (verify 51376497271, means 51377077676): medians L1=1 and L8=2 below target; 2.2 window 0 ms; means not rising at L3, L4, L8, L10. Audit 51376501807: no idle win, no give-ups, slack >= 30.
- Searched and applied: 1.1 1.2 2.2 3.2 3.3 3.4 4.2 6.2 8.2 8.3 10.1 10.2 10.3. All reached their per-screen goals.
- Checked, see below. No third round was run.

## Step 3 results (layouts of 1c6ce10)
- Verify 51388286827 (scope=all, 2df13a6): solvable, no soft-lock, windows, unit tests, build and identity pass. Only failure: level 1 median 1 (target 2-4). The run is red because of it.
- Audit 51388295283 (levels 1-10): no idle win, finger slack >= 30 everywhere, 0 per-screen give-ups. Every screen with a still-light win is one whose lesson does not ask for movement.
- Means 51388290910 (300 runs per bot), medium, levels 1-10: 2.09 2.71 2.98 3.07 3.33 4.04 3.92 4.19 4.43 3.76. Not rising at 7 and 10.
- 2.2 give-up (strong bot, seed 202006, 1 of 900 runs on level 2): NOT fixed. Probe `giveup` 51388993712 found it. Widening block 2, moving the far ledge and moving the drop mark changed nothing. Block 2 x 450->440 cleared it (51389948839) but gave slack 10, screen mean 0.17 and level median 1 (audit 51390202862, means 51390228736), so it was reverted. hardened.js, routes and bots-results.md are back to the verified state. Verify 51390177819 ran on the reverted layout: ignore it.
- probe.yml: audit and means now run the levels in the `levels` input (default 1-5, so pass 1-10 for a full run). New probe mode `giveup`.

## Final check (results re-read; 2.2 give-up retried)
- Check and Deploy green on 39b9888. Verify 51388286827, means 51388290910, audit 51388295283 still describe src/.
- 2.2 give-up: seven hand edits tried with `giveup` + PATCH (runs 51391670920 to 51391692494, not a search round). Three gave 0 give-ups in 900: block 2 y 256, block 2 x 446, block 1 w 100.
- All three rejected on audit and means (51392268221 to 51392381047): level 2 medium median fell to 1 (target 2-4), mean 1.52-1.70, below level 1's 2.09. Slack was 50-60. Layout restored.
- The give-up stays open (1 strong-bot run in 900). It is not a verify rule failure.
- probe.yml: in `giveup` mode the `seed` input takes a trial patch (JSON, screen index first).

## Re-read of the three runs and the latest commit (no src change, no rerun)
- Nothing was running. `git diff 2df13a6 HEAD -- src tests/routes` is empty, so verify 51388286827, means 51388290910 and audit 51388295283 still describe the code on main. Check 51395368127 and Deploy 51395368158 are green on a75aa94.
- Verify 51388286827: 55 of 56 jobs green (identity, hashes, unit tests and build, solve, windows, bots). The only red job is `report`, and its only failure is level 1 (medium median 1, target 2-4). All timing windows meet their minimum (150 ms, 300 ms where a hazard first appears).
- Audit 51388295283 (all 30 screens): no idle win, 0 give-ups in 300 runs per bot on every screen, slack 30 or more everywhere (7 screens sit exactly at 30: 1.2, 5.2, 7.1, 8.2, 8.3, 9.1, 9.3).
- Still-light wins (1.1, 2.1, 3.4, 4.1, 6.1, 6.2, 6.3, 7.1, 8.1, 9.1, 9.2, 9.3, 10.3) were checked against the LEVELS.md lesson text: each is an intro, a plain bridge, a visible-ghost or a flicker screen where no light movement is asked for. The screens whose lesson asks for movement (1.2, 2.2, 3.1 to 3.3, 4.2, 4.3, 5.1 to 5.3, 7.2, 7.3, 8.2 to 8.4, 10.1, 10.2) all report still=false.
- Medium bot (300 runs), mean / median: L1 2.09/1, L2 2.71/2, L3 2.98/2, L4 3.07/3, L5 3.33/3, L6 4.04/3, L7 3.92/3, L8 4.19/3, L9 4.43/4, L10 3.76/3. Means are not strictly rising (L7 below L6, L10 below L9).
- Against the mean ladder targets above (2.0 2.35 2.7 3.1 3.5 3.85 4.15 4.45 4.7 4.95): met at L1, L2, L3, L6; below at L4 (3.07), L5, L7, L8, L9, L10.
- The medians in verify (60 runs) and means (300 runs) differ for L3 (3 vs 2) and L6 (4 vs 3); both samples are inside the target band.
- Open: level 1 median, means not rising at 7 and 10, 2.2 give-up (1 strong-bot run in 900). No third search round. No rule or threshold touched.
