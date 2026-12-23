# Needs play-test: harder ladder (current layouts)

Numbers: verify 51388286827, means 51388290910, audit 51388295283. The chapter 1 and 2 sections below describe older layouts.

## Misses (no third search round)
- Level 1: medium median 1 (target 2-4), mean 2.09.
- Mean medium-bot deaths do not rise at level 7 (3.92, level 6 is 4.04) or level 10 (3.76, level 9 is 4.43).
- Mean medium-bot deaths against the harder.md ladder targets (2.0 2.35 2.7 3.1 3.5 3.85 4.15 4.45 4.7 4.95): below target at level 4 (3.07), 5 (3.33), 7 (3.92), 8 (4.19), 9 (4.43) and 10 (3.76). Met at levels 1, 2, 3 and 6.
- Screen 2.2: the strong bot gave up in 1 of 900 runs (seed 202006). The one edit that cured it made the screen far too easy (see harder.md).
- Seven more 2.2 edits were tried; the three that cured the give-up dropped level 2 to median 1, so none was kept (harder.md).

## Check on a phone
- 1.1, 1.2: is level 1 too easy, or right for a first-time player?
- 2.2: can you recover after the block falls? Window 300 ms, the minimum for a first hazard.
- 3.1: the plate now moves the block only 24 units (180 to 204). Is it noticeable?
- 4.3: does the later-screen drop still read as "one step before the door"? (mark 560 to 520)
- 6.1: the ghost block now sits well left of the gap. Is it still obvious that one block is fake?
- Finger slack at the minimum of 30: 1.2, 5.2, 7.1, 8.2, 8.3, 9.1, 9.3.
- 10.3: the wait for the lunge. Level 10 length (bots about 29 s; LEVELS.md asks 1-2 minutes).

## Bot stand-ins for the phone list (run 51394320894, 900 runs per profile)

Diagnostic only; the pass/fail numbers above are unchanged. Profiles in `tools/playtest.js` (`novice` = slow reactions, `shaky` = finger noise 20; neither is calibrated to a real player).

- Level 1: medium median 1, 32% of runs deathless. First try: 1.1 48%, 1.2 64%.
- 2.2: first try 67% (medium); after a death only 25% clear on the next attempt.
- 6 vs 7: medium 3.83 +-0.18 vs 3.92 +-0.14: no real difference. 9 vs 10: 4.27 +-0.23 vs 3.60 +-0.21: 10 is easier. 10.3 is 83% first try.
- Shaky finger, worst screens (mean deaths): 8.3 13.25, 9.3 10.07, 8.2 8.03, 7.1 7.64. Level 8 finished in 687 of 900 runs.
- Level 10 time (medium): median 27.9 s, p90 42.1 s; LEVELS.md asks 1-2 minutes.
- Bots cannot judge: visibility of the 3.1 plate move, how the 4.3 drop reads, or 6.1 (the bot sees a ghost block at once, so it is never fooled).

# Needs play-test: chapter 1

Source: verify run 51316255511 (scope=all, commit 04a1fd4). Table in `bots-results.md`.

## Death target misses (target 2-4 median deaths, medium bot)

Each level has had its one retune. No more bot tuning without a phone play-test.

| Level | Median (strong / medium / weak) | Retune tried | Kept? |
|---|---|---|---|
| 1 First Cast | 0 / 0 / 0 | screen 2 block narrower (200 to 164) | yes |
| 2 Loose Stone | 0 / 0 / 0 | screen 2 blocks narrower | no: finger slack fell to 0 |
| 3 Domino | 0 / 0 / 0 | screen 2 block narrower (160 to 136) | yes |
| 4 Trust Issues | 0 / 0 / 0 | screen 3 blocks narrower (90 to 78) | yes |
| 5 Rockfall Hall | 1 / 1 / 2 | screen 1 blocks narrower | no: finger slack fell to 10 |

## Fixed by bot testing (no phone play-test used)

- Level 3 screen 3 was redesigned (bot-only acceptance session, commit 5ca7cd8): the old layout had a 10-16/300 bot give-up rate (30-death cap) and a 2.4 mean death screen. Replaced with a different `tools/probe.js design` candidate that clears 60 units of slack (was 40) and showed 0/300 give-ups, 100% clear on all three bots, mean deaths down to 0.4. Worth a second look on a real phone anyway, since bots never misunderstand a screen.

## Check on a phone

- Tight timing (exactly the 150 ms minimum): level 3 screens 3 and 4, level 5 screen 2.
- Level 2 screen 2: does lowering the light to stretch the second shadow feel like the answer?
- Level 4 screen 3: does the late drop read as "one step before the door"?
- Level 5 screen 2: does the fallen block feel like your next shadow caster?
- Do the deaths of 2 to 4 per level happen for a real first-time player?
- Cracked corners, crunch sound, pressure plate and runner door: are they visible and audible?

# Needs play-test: chapter 2

Death target 3-5 median deaths (medium bot). Numbers from verify run 51366739941 (scope=all, commit 7ad2ccf).

| Level | Median (strong / medium / weak) | Retune tried | Kept? |
|---|---|---|---|
| 6 See-Through | 0 / 0 / 0 | 6.3 blocks narrower | no: tracker falls |
| 7 Late Liar | 3 / 3 / 2 (meets target) | none (7.2 relaid for bot give-ups, not for deaths) | |
| 8 Crack and Fade | 0 / 0 / 0 | 8.4 right block narrower | yes |
| 9 Honest Ghost | 1 / 1 / 1 | 9.2 block narrower | no: finger slack 20 |
| 10 The Mimic | 0 / 0 / 1 | 10.2 blocks narrower | no: broke the screen |

Also check on a phone: 7.2 (new layout), 8.2 (the falling block is not needed to cross), 8.4 (tightest: slack 30, window 150 ms), 10.3 (the wait for the lunge).

Level 10 length: bots finish in about 21 s; LEVELS.md asks for 1-2 minutes on a successful run. Time yourself.
