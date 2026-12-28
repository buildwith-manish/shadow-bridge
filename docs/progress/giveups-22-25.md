# Levels 22 and 25 give-ups (28 Dec)
- Baseline, 300 runs (diag 52315859169), lost strong/medium/weak: L22 3/3/43 (weak all on screen 4); L25 3/2/38 (screens 4 and 1).
- L22: screen 4 second moth at 540 -> 600, speed 60 -> 45 (22e): lost 1/2/3, median 6/6/7, mean 7.17/7.98/8.88.
- L25: two rounds, no variant met give-ups, median 6-9 and the mean floor together. Kept as it is.
- No solver or bot fault proven. Possible bot limit: it remembers shake / let go per screen, not per moth.
- Verify 52320732871 scope=all: level 22 PASS (median 5.5/7/6.5, clear 98/100/98, 60 runs). 32/36; fails 26, 28, 34, 35 (known). Level 21 weak lost 11/300 in the diagnostic: not changed, reported to owner.
- Levels 21 and 25, round 1 (diag 52340784815) and round 2 (diag 52342433968), 300 runs per bot on the verify seeds and on the old seeds. The per-moth trace (52340279291) did not prove a bot fault: forcing one choice per moth or never flipping made L25 worse (strong lost 12 and 24 of 300, against 1), and the "SLSL" alternation is the bot's rule (after a death it does the other thing). Deaths were while the moth held the light (88-100%).
- L21 (21g): screen 4 block 260 -> 270, screen 3 moth speed 45 -> 40. Weak lost 15 -> 3 of 300 (verify seeds), 11 -> 1 (old seeds). Strong/medium 0/0. Medium median 6 (kept), mean 6.72.
- L25 (25s): screen 1 block 150 -> 164, screen 4 moth speed 90 -> 78. Weak lost 34 -> 3 of 300 (verify seeds), 38 -> 5 (old seeds). Strong/medium 0/0. Medium median 4 (target 6-9: MISS, accepted), mean 4.79.
- Not chosen: 21d (median 5, mean 5.86), 25p (0 lost, but medium mean 4.36). Temporary trace code removed (diag workflow and scripts).
