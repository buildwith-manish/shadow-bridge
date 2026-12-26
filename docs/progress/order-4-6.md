# Difficulty order: levels 4, 5, 6

BASE_SHA: 8be771f
Changed levels: 4, 5, 6

Lock rules (owner): under 2% give-ups for every bot; mean deaths not below the previous level and at most 1.5 above it; beatable with all windows and warnings.
At most two tuning rounds per level. SHADOW_TOLERANCE, tests, thresholds and death targets unchanged.

| Step | Status |
|---|---|
| 1 Restore levels 5 and 6 to 730ef19 (data and routes) | done |
| 2 Level 4 | done, locked |
| 3 Level 5 | NOT locked (two rounds used) |
| 4 Level 6 | NOT locked (two rounds used) |
| 5 Routes, verify, Check and Deploy | done (verify 51850341855: 3, 4, 7 pass; 5 and 6 fail) |

## Results (probe means, 300 runs per bot; medium mean / median)
- L3 2.98 / 2. L4 3.91 / 4, no give-ups (was 11.27 / 6, about 17% give-ups). L5 3.33 / 3. L6 4.04 / 3.

## Changes
- 4.3: second Faller mark 494 -> 530.

## Why 5 and 6 are not locked
- 5.1 middle block 130 -> 120 gave medium mean 5.10, median 4, give-ups 0 / 0 / 1.7%, but test 115 (tracker wins level 5) failed. Undone.
- L6 candidate, not applied: 6.2 left block 164 -> 160 and 6.3 top block 68 -> 60: medium mean 4.74, median 4 (probe 51849769310). Below level 5's 5.10 and the 5-7 target.

## Open for the owner
- Allow a third round for 5 and 6, or change targets. Level 7 (mean 3.92) is not above the planned level 5 or 6.

## Round 3 (owner allowed one more round for 5 and 6)
- 5.1 middle block 130 -> 122: mean 4.41, median 3, give-ups 0 / 0 / 0.3%. Meets the three lock rules; median target 4-6 missed.
- 6.2 left block 164 -> 158: mean 5.27, median 5, no give-ups. Passes everything. Narrow margin: 154-157 sends bot deaths far higher, so playtest it.
- 6.3 unchanged: every option tried failed the test 115 tracker.
- Verify 51906409899: 3, 4, 6, 7 pass; 5 fails on median only; level 7 (3.92) is now easier than level 6 (monotonic check).
- Proposed, not applied: level 5 median target 3-5. Owner decides.
