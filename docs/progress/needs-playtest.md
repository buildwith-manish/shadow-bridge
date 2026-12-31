# Needs play-test: levels 4, 5, 6, 23, 24 (task "Harden 4-6 23-24", bot-tested only)

Numbers: verify 51842125681 (levels 4,5,6,23,24, 300 runs per bot) and 51843205441 (level 6 again after its last fix). Base 29e4841 (medium-bot median before the task: L4 3, L5 3, L6 3, L23 5.5, L24 4).

| Level | Median deaths (strong / medium / weak) | Target | Result |
|---|---|---|---|
| 4 Trust Issues | 6 / 6 / 5 | 4-6 | passes the rules. Risk: 4.3 gives up at 30 deaths in about 17% of runs (clear 82 / 83 / 84%), mean 11.3 |
| 5 Rockfall Hall | 2 / 2 / 2 | 4-6 | **MISS** (too easy; the base was 3, so the extra small block with its own Faller on 5.1 and 5.3 did not make the level harder for the bots) |
| 6 See-Through | 2 / 2 / 2 | 5-7 | **MISS** (too easy; 6.3 was put back to the base, see below) |
| 23 Flutter | 5 / 5.5 / 16 | 6-9 | **MISS**, same numbers as the base (level 23 is back to 29e4841) |
| 24 Harmless | 5 / 6 / 6 | 6-9 | passes the rules |

No more bot tuning without a phone play-test. Also reported by Verify, not fixed: medium-bot mean of level 5 (2.72) is below level 4 (11.27), and level 24 (6.48) is below level 23 (9.02); both are the same misses seen from the side.

## What was undone and why (all beatable, none was tuned again)
- 23: all four changes undone (23.1 Ghost, 23.2 second Faller, 23.4 easing, 23.5 Ghost and Faller). They broke tests 67 (at most two hazards per screen) and 68 (the Portal is alone on screen 1). Level 23 is the base layout again.
- 24.4: second Faller and real moth undone (3 hazards on one screen, test 67; it only added 0.1 deaths). 24.2 (portal screen, leaf, fading right block) is kept: it is what lifted level 24 from median 4 to 6.
- 6.3: the Faller on the small block undone. Bots gave up at 30 deaths in 25-30% of runs on it and the human-like bot won 15 of 20 (test 38 needs 16). 6.2 keeps its Faller on the left real block.
- Kept as they were: 4.1 (single block drops), 4.3 (second Faller at 470), 5.1 and 5.3 (extra small block with a Faller), 6.2, 24.2. All timing windows are at least 150 ms (several at exactly 150: 4.1, 4.3, 5.2, 24.2, 24.4), all warnings and SHADOW_TOLERANCE unchanged.

## Check on a phone
- 4.3: two small stones drop one after the other (marks 470 and 494, 24 apart). Is it fair or a pure memory test? Bots give up on it in about 1 run in 6.
- 5.1 and 5.3: does the fourth, lower block read as a second step, or is it just ignored? (The bots ignore it.)
- 6.2: a Faller on the left real block next to the ghost. Does it add anything?
- 23: is the level too easy for a person (the whole level is the base again)? 24.2: is the fading right block fair when a leaf lands on the light?

# Needs play-test: chapter 5 (The Moth, levels 21-25) - bot-tested only, not human play-tested

Numbers: verify 51787917340 (scope=all, max_reruns=25, commit bd75bfb). Death target 6-9 median (medium bot); this task aimed at about 6 / 7 / 7 / 8 / 9.

| Level | Median (strong / medium / weak) | Aim | Result |
|---|---|---|---|
| 21 Visitor | 6 / 7 / 9.5 | 6 | passes the rules |
| 22 Use the Moth | 5.5 / 7 / 9 | 7 | on aim |
| 23 Flutter | 5 / 5.5 / 16 | 7 | **MISS** (below 6-9) |
| 24 Harmless | 4 / 4 / 6 | 8 | **MISS** (below 6-9, and easier than 23: mean 4.13 against 9.02) |
| 25 Swarm | 5 / 6 / 12 | 9 | passes the rules, under the aim |

All safe windows pass. No more bot tuning without a phone play-test.

## Why the misses stayed
- The test-38 bot (200-300 ms, 16 of 20 wins per level) and the difficulty aim pull against each other on moth screens. The candidate values failed test 38 on 22, 23 and 24 (14 / 13 / 14 of 20), so three screens were made easier after the second tuning round (one round over the limit): 22.4 (block 280, pulls 70 / 60), 23.2 (blocks 175), 24.3 (block 150, silent pull 100).
- 23.2 (175 blocks) now has almost no medium-bot deaths (probe: 0.15). Level 23 rests on 23.3 and 23.4.
- 24.1 now repeats the 23.3 geometry with a harmless circling moth, and 24.2 / 24.4 have almost no medium-bot deaths. Level 24 probably needs a harder screen design, not another value change.

## Check on a phone
- Is the wiggle to shake off easy to do with a thumb, and does the light stay put when the moth leaves?
- 21.1: press GO at once. The moth now lands at 3.0 s, so it may land while you walk. Is that fair?
- 21.3 and 22.3: shy stone plus downward pull. Can you read why the stone moves?
- 22.1 / 22.2: does "let go" feel like a discovery? Is the 22.2 hint right (letting go also works there)?
- 23.4: the pull is now to the right during the blinking lamp. Is the dark beat still readable?
- 23 and 24: do they feel easy, and does 24 feel easier than 23?
- 24.2 leaf and 24.3 silent moth: is the leaf clearly not a moth, and is the silent warning enough with sound off and on?
- 25.3: can you stay under the fast-drag limit without feeling stuck? 25.4: does the giant moth read as solid?

# Needs play-test: chapter 3 (Two Suns, levels 11-15) - bot-tested only, not human play-tested

Numbers: verify 51419839029 (scope=chapter3), 51424276408 (scope=all). Death target 4-6 median (medium bot). Each level had its one retune.

## Misses (no second retune)
- Level 11: median 2 (300 runs). Every death is on 11.2 (mean 3.9); the bots' slider guess is rough, so many runs have 0-2 deaths and a few have many. 11.1 and 11.3 give 0.
- Level 12: median 2. Windows 1900 / 525 / 525 ms; bots time a beat well, so the screens are easy for a bot.
- Level 13: median 3. All deaths are on 13.4 (slider shield, mean 4); 13.1 to 13.3 give about 0. A bot is never fooled by the ghost, and wind does not change a still-light solution.
- Level 14: median 0 (mean 0.2). 14.1 and 14.3 are solved by a still light; 14.2 has an 1800 ms window.
- Level 15: median 3 at 300 runs, 4 at 60 runs: on the edge of 4-6. Deaths are on 15.3 (mean 4).
- Bots cannot judge the visual tells, the muted-phone twins or whether a slider reads as "it follows my light". These are the real reasons for the phone list.

## Check on a phone (what to play first)
- 11.2 and 15.3: you must park the light on the right before GO, or the purple block drifts to your light and the lamp burns the bridge. Is the chevron and rope tell enough, and does the lamp's "ON SOON!" flicker read?
- 12.1 to 12.3: the ring that shows what is left of the beat, and the OFF/ON words, with the sound off.
- 13.1: wind alone: do the pennant, streaks and "GUST SOON!" tell you before it hits? Under wind a Faller's drop is tied to your x, not to time (slow motion in a headwind): does it look odd?
- 13.4 and 15.3: the first slider screens in the chapter's later half: do you work out "shade the lamp with the purple block" without help?
- 14.1: the lamp comes on and nothing happens (it points away). 14.2: the dashed cone while it turns. 14.3: the teal HELPS lamp, a shadow that is a bridge.
- 15.4: the lamp hangs over you; the slabs shade it except in the middle, the purple block must be there (light about x 460 to 560).
- Finger slack: 40 or more everywhere in chapter 3 (the minimum of 30 is met). Timing windows: 11.2 600, 14.1 600, 15.3 600, 15.4 600, 12.2 and 12.3 525 ms.
- Is the whole chapter too easy for a person (all bots miss the target from below)? Do the two lamps feel like a new idea or a re-skin of the slider?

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

# Needs play-test: hardened levels 1 and 11-15

All numbers are bot numbers (verify 51581977045). Check on a phone:

- Screens the search could barely make harder: 11.1, 13.2 and 15.1 / 15.2. 13.2 has almost no bot deaths.
- Uneven levels: 12.1 (original layout, no bot deaths) and 12.2 are easy next to 12.3, which carries level 12. On 11, screen 1 has almost no deaths and screen 2 has about 4.
- Long death streaks: 11.2 and 13.4 (bots gave up in a few of 300 runs on levels 11 and 13).
- Level 11: the fast bot dies more than the slow one (median 4 vs 3). Does screen 11.2 punish acting early?
  - **Decision (project owner, 2026-12-24): accept, do not retune 11.2.** Why: the strong bot already had a higher MEAN than the weak bot on level 11 before hardening touched it (3.90 vs 3.25, run 51526639965), so hardening did not create the bias. It moved the medians (strong / medium / weak 2 / 2 / 2 to 4 / 4 / 3), which made the existing gap show up as one whole death. A one-death median gap on bot-only data is not grounds for more automated search, in line with this file's rule "No more bot tuning without a phone play-test".
  - **Question for Manish's phone check: does level 11 feel harder when you react fast?**
- Levels 1 and 11-15: does the difficulty feel like it rises, and does each death feel readable?

# Needs play-test: chapter 6 (levels 26-30)

Death target 7-10 median deaths (medium bot). Verify run 52008381902 (scope=all). Misses are recorded, not chased.

| Level | Median (strong / medium / weak) | Tuning rounds |
|---|---|---|
| 26 Backwards | 1.5 / 2 / 2 (miss) | 0 |
| 27 Bounce | 5 / 5 / 4 (miss) | 1 |
| 28 Looking Glass | 6 / 6 / 7 (miss) | 1 |
| 29 Double Cross | 6 / 7 / 7 (meets target) | 0 |
| 30 The Reflection | 6 / 5 / 5 (miss) | 1 |

Check on a phone: the items under "Play-test" in docs/progress/chapter6.md. Does 30 feel at least as hard as 29? Its medium bot mean is 7.69 against 7.90.

## Chapter 6 polish (verify 52075728777)
Medians strong / medium / weak (300 runs): 26 1.5/2/2, 27 7/7/5, 28 6/6/7 (miss), 29 6/7/7, 30 7/7/6.
Check on a phone: 27 screen 4, 30 screen 3, and 30 screen 1 (most bot deaths).

# Needs play-test: level 35 The Belly (chapter 7 boss)

Death target 8-12 median deaths (medium bot). Verify 52309059720 (scope=35, 300-run rerun). A miss is recorded, not chased: the two tuning rounds are used.

| Level | Median (strong / medium / weak) | Target | Result |
|---|---|---|---|
| 35 The Belly | 7 / 7 / 6 | 8-12 | **MISS** (too easy by one death). Medium mean about 8.0; worst screen is 3 (teeth), mean 3.9 |

Everything else passes: solvable, no soft-lock, clear 100 / 100 / 100%, bot give-ups 1 of 300 (strong) and 1 of 300 (weak), windows s3 150 ms (the floor), s4 1575 ms, s1 and s2 unbounded. The hint is empty on purpose (hints come later).

Check on a phone:
- Screen 3 (teeth): the window is exactly 150 ms. Do the left-to-right mouths read clearly before the first one closes? Is the 0.6 s warning enough on a thumb?
- Screen 2: do the three drips read as "the light is the only dry thing" before the first one lands? Can you tell which drip is next?
- Screen 4: is the sneeze ride clear as the only way across (the gap cannot be bridged by shadow)? Is keeping the light within 115 of the mouth natural, or does it feel like guessing? Was the yawn visible before the sneeze?
- Screen 1: the breathing bridge has almost no deaths (about 0.2). Is it a fair opener, or too gentle for a boss?
- Does the level feel like a boss, harder than 34 (Good Dog, median 3 / 3.5 / 5)? A median of 7 is under the chapter target.
- Length: bots finish in about 45 s; LEVELS.md asks 1-2 minutes for a boss run.

## Final tuning (levels 41-50), not seen on a device
- Length: 46-50 now have 8, 8, 10, 8, 8 screens. Is 48 too long? Do the added screens feel like repeats of 41-45?
- 48: screens 5-9 are single-lamp screens between the twin-lamp ones. Is the change of controls (Swap button gone, then back
  on the last screen) confusing?
- 50: does it still feel like a boss fight with chase screens between the three phases? Does it feel hardest?
- 42.1 (slower passing wall) and 43.2 (normal mouths): no longer a wall you get stuck on?
- 44.1 (one mouth), 41.1 and 45.3 (two mouths; 45.3 is in a blackout): is 41.1 fair as the first wall screen of the chapter?
- 42.4 of 6 (two wide mouths): its timing window is 150 ms, the floor. Feels fair on a thumb?
- Hints: the added screens have none. 41.1's hint still speaks only of the light behind you, though it now has mouths.
