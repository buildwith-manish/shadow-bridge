# Chapter 7: Living Dark (levels 31-35)

BASE_SHA: a1b1f9d
Changed levels: 31

Owner: build level 31 only, then stop for play-test. Levels 1-30 and existing tests unchanged; two tuning rounds per level, record misses. Hints are added by the owner later. Level 28 miss is treated as accepted unless the owner says otherwise.

| Step | Status |
|---|---|
| 1 Biter in the core, tools, bot + unit test | done |
| 2 Biter drawing | done (src/render-biter.js) |
| 3 Level 31 (4 screens) | BLOCKED: needs the owner's ok (below); layouts kept at aaa8383 |
| 4 Routes, verify, Check, Deploy | pending |

Design: trap { kind: biter, block, bx, bw, at, warn, shut, period }. The patch is the ground shadow of the block section [bx, bx+bw]; while shut it holds nobody. Shut state is a pure function of the walker x.

## Blocked: the test player cannot see a mouth
`covers()` in tests/helpers.js has its own support rule (block shadow and lamps only), so the tracker walks into shut mouths.
Proposed one-line change, NOT made (owner's ok needed): in covers(), also require `!inMouth(blocks, wx, ly, x)`
(import from src/core/biter.js). No assertion or threshold changes.
Level 31 is not in the game until then: the four screens are in `git show aaa8383:src/data/levels.js`.

## Tuning round 1 (probe 52081112457, screens alone, medium bot mean deaths)
31.1 v4 3.62, no give-ups. 31.2 v0 1.98. 31.3 v1 3.33. 31.4 v3 1.00.  (variant numbers are in the order of the probe's list, v0 = first layout)
