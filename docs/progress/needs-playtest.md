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

Death target 3-5 median deaths (medium bot). Numbers from run 51358542259, before the 8.4 retune.

| Level | Median | Retune | Kept? |
|---|---|---|---|
| 6 See-Through | 0 | 6.3 blocks narrower | no: tracker falls |
| 8 Crack and Fade | 0 | 8.4 right block narrower | yes |
| 9 Honest Ghost | 1 | 9.2 block narrower | no: finger slack 20 |
| 10 The Mimic | 0 | 10.2 blocks narrower | no: broke the screen |

Also check on a phone: level 7 screen 2 (bots sometimes give up), 8.4 (tightest: slack 30, window 150 ms).
