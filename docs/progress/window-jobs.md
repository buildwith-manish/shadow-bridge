# Window check: one job per screen

BASE_SHA: 15c0ec6
Changed levels: none

- [x] 1. --screen and --list in tools/windows.js, window-screen action, windows0..2 batches, report merge, rule in CLAUDE.md
- [x] 2. Verify scope=38 (run 52588800205): all 8 screens match run 52560306409 (2950, unbounded, 3025, unbounded, 1025, 475, 1075, unbounded); slowest screen 8, 64.6 min
- [x] 3. Verify scope=all, max_reruns=40 (run 52683506305): all 173 screen jobs pass, none UNVERIFIED, window cells of all 41 levels same as run 52560306409. Run is red only on bot rules (level 26 deaths; monotonic 24, 26, 38), same as before this task. Check and Deploy run on this commit.
