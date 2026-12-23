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
