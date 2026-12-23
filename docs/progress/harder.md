# Harder ladder: each level harder than the one before

BASE_SHA: b807a028451cc8e49b10db3c27eadb0378024271
Changed levels: 1-10 (the person asked for this; it replaces the earlier freeze on levels 1-5)

Measure: mean medium-bot deaths per level must rise from level 1 to level 10, medians inside the chapter targets.
Targets: 2.0, 2.35, 2.7, 3.1, 3.5, 3.85, 4.15, 4.45, 4.7, 4.95. No rule or threshold changes.

## Steps
1. Search tool `tools/harden.js` and probe mode `harden`: done.
2. Run the search, apply layouts: done for 29 screens (`src/data/hardened.js`, probe run 51370293904).
3. Routes, verify scope=all, fix: not done.

## Step 2 notes
- No result: 4.2 (job still running when applied; old layout kept).
- No change needed (search tried 0): 9.2, 10.3.
- `result` line lost to the annotation cap, last accepted step applied: 6.1, 8.2, 8.3, 9.1, 10.1.

## Known issues to check in the final step
- audit mode only covers levels 6-10; levels 1-5 changed too.
- Lesson checks by eye: 3.1 (plate moves block only 24), 4.3 (late drop mark 560 -> 520), 6.1 (ghost far left of the gap).
