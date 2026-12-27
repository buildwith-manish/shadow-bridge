# Chapter 7: Living Dark (levels 31-35)

BASE_SHA: a1b1f9d
Changed levels: 31

Owner: build level 31 only, then stop for play-test. Levels 1-30 and existing tests unchanged; two tuning rounds per level, record misses. Hints are added by the owner later. Level 28 miss is treated as accepted unless the owner says otherwise.

| Step | Status |
|---|---|
| 1 Biter in the core, tools, bot + unit test | done |
| 2 Biter drawing | done (src/render-biter.js) |
| 3 Level 31 (4 screens) | in tuning |
| 4 Routes, verify, Check, Deploy | pending |

Design: trap { kind: biter, block, bx, bw, at, warn, shut, period }. The patch is the ground shadow of the block section [bx, bx+bw]; while shut it holds nobody. Shut state is a pure function of the walker x.
