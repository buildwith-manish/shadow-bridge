# Shadow Bridge: 50-level plan

A troll puzzle-platformer: **you trust the shadow, and the shadow lies.**
Everything here is a design starting point. Sizes and timings need play-testing.

## Core rules

- The player drags the light **while the character walks**. GO starts the walk from the last checkpoint.
- A **screen** holds one "moment": a gap, one surprise, then a safe ledge with a checkpoint.
- Death restarts at the last checkpoint in under 1 second, with all traps reset.
- Traps are triggered by position, never by chance, so they can be learned.
- A death counter replaces move-based stars. Stars: 3 for 0–2 deaths, 2 for 3–6, 1 for finishing.
- Every screen must be beatable with loose, comfortable dragging on a phone.

## Boss rules

- Bosses are levels 10, 20, 30, 40 and 50.
- No combat or health bars: light and shadow only.
- Three phases with a checkpoint after each.
- Every attack is shown before it lands.
- Aim for 1-2 minutes on a successful run.

## Difficulty ladder

Each level has a target score from 1 to 100 that rises every level. These are goals to check in play-testing.
Shadow forgiveness stays the same all game: levels get trickier, not fussier.

| Chapter | Traps per screen | Warning before a trap | Screens per checkpoint | New kind of trick | Target deaths, first try |
|---|---|---|---|---|---|
| 1 | 1 | 1.0 s | 1 | The obvious thing fails | 2-4 |
| 2 | 1 | 0.9 s | 1 | What you see is false | 3-5 |
| 3 | 1-2 | 0.8 s | 1 | The safe plan stops being safe | 4-6 |
| 4 | 2 | 0.8 s | 1 | Your own fix causes the next problem | 5-8 |
| 5 | 2 | 0.7 s | 1 | The dodge spot is trapped too | 6-9 |
| 6 | 2 | 0.7 s | 1 | Your controls cannot be trusted | 7-10 |
| 7 | 2-3 | 0.6 s | 1-2 | Two traps overlap | 8-12 |
| 8 | 2-3 | 0.6 s | 1-2 | You act from memory | 9-14 |
| 9 | 3 | 0.5 s | 2 | No time to stop and look | 10-16 |
| 10 | 3-4 | 0.5 s | 2 | Old lessons are turned against you | 12-20 |

Ways to make any screen trickier:

- **Double bluff:** the trap looks ready, waits, then fires on the second approach.
- **Trap behind the trap:** the natural escape spot holds the next one.
- **False relief:** a surprise just before the door or checkpoint.
- **Habit breaker:** repeat a layout three times, then change one thing.

## Something new every few levels

Each chapter opens with a new trap. Its third level adds a new world feature, which can return in later levels.

| Level | New feature |
|---|---|
| 3 | Pressure plate |
| 8 | Sliding rail |
| 13 | Wind |
| 18 | Spinning block |
| 23 | Portals |
| 28 | Gravity flip |
| 33 | Shrinking lamp |
| 38 | Companion |
| 43 | Ice ledge |
| 48 | Twin lights |

## Traps

| Trap | What it does | Tell (visible on a second try) |
|---|---|---|
| Faller | Block drops when the walker passes a mark | Cracked corner |
| Ghost | Block casts no shadow | Faint flicker |
| Second lamp | Its light erases shadow where it reaches | Unlit lamp on the wall |
| Shy stone | Block slides away when the light comes near | Tiny closed eye |
| Moth | Lands on the light and drags it; shake to remove | Wing sound |
| Mirror | Reverses drag direction, or reflects light | Silver frame |
| Biter | A patch of shadow snaps shut, then reopens | Two dim eyes |
| Blackout | Light goes out briefly; bridge stays for a moment | Lamp sputters |
| Dawn wall | Wall of light advances from behind | Sky brightens |
| Runner door | Exit moves away once | Door has small feet |

## Level rhythm in each chapter

1 Meet it, 2 Twist it, 3 Combine it, 4 Betray it, 5 Finale (a boss in every even chapter).
In the lists below, each numbered line is one screen.

---

## Chapter 1: First Steps (Fallers)

### 1. First Cast (2 screens)
*Difficulty 1/100*
1. Drag to make one shadow bridge. No trap.
2. A gap too wide for one shadow: move the light as you walk to keep it under your feet.

### 2. Loose Stone (2 screens)
*Difficulty 3/100*
1. Easy bridge, cracked block in view but it holds.
2. The cracked block falls at mid-gap. Lower the light to stretch the second block's shadow.

### 3. Domino (3 screens)
*Difficulty 6/100*
**New:** Pressure plate: stepping on it raises or drops a block. Show it alone first, then mix it with this level's traps.
1. One Faller, slow.
2. Two blocks fall one after another; shift the shadow left to right.
3. A block falls **behind** you, harmless, to build nerves.

### 4. Trust Issues (3 screens)
*Difficulty 8/100*
1. Cracked block that never falls.
2. Clean-looking block that does fall.
3. Door appears reachable; the last block drops one step before it, onto a lower spot that casts a longer shadow.

### 5. Rockfall Hall (3 screens)
*Difficulty 10/100*
1. Three Fallers in sequence.
2. A fallen block stays low and becomes your next shadow caster.
3. Long gap where every block falls in turn; end with Runner door moving a few steps.

## Chapter 2: Liars (Ghosts)

### 6. See-Through (3 screens)
*Difficulty 11/100*
1. Two blocks, one is a Ghost. Its missing shadow is obvious before GO.
2. Ghost in the middle; cover the hole with the outer blocks.
3. Three blocks, one Ghost.

### 7. Late Liar (3 screens)
*Difficulty 13/100*
1. A normal bridge.
2. A block turns Ghost when you are halfway.
3. Two blocks swap which one is solid.

### 8. Crack and Fade (3 screens)
*Difficulty 16/100*
**New:** Sliding rail: a block you move by touching its shadow with your feet. Show it alone first, then mix it with this level's traps.
1. Ghost beside a Faller.
2. Faller drops, and the obvious backup is a Ghost; use the third block.
3. Alternate: fade, fall, fade.

### 9. Honest Ghost (3 screens)
*Difficulty 18/100*
1. A flickering block that is completely real.
2. The Ghost becomes solid only when the light is far from it.
3. The hint text says the left block is fake. It is the right one.

### 10. BOSS: The Mimic (3 phases)
*Difficulty 20/100*
**Win:** find its fake copies and lure it into the pit. A giant block with a face.
1. It drops two blocks, one real and one a copy. The copy casts no shadow; bridge with the real one. Its mouth opens before each drop.
2. It drops three blocks, and real ones start to fall after you pass the mark. Each shows a cracked corner first.
3. It disguises itself as the fourth block. Find it by its missing shadow, step back, and let it lunge into the pit.
**Reward:** Cracked-stone cloak.

## Chapter 3: Two Suns (Second lamp)

### 11. Company (3 screens)
*Difficulty 21/100*
1. A second lamp is visible and already on; plan around it.
2. It switches on when you reach mid-gap. Move your light so a block shields the bridge.
3. The lamp is on the other side.

### 12. Blink (3 screens)
*Difficulty 23/100*
1. Lamp blinks on a steady beat; cross during the off part.
2. No pausing: move the light so both beats stay covered.
3. Two lamps blinking in turn.

### 13. Umbrella (3 screens)
*Difficulty 26/100*
**New:** Wind: gusts speed up or slow the walker. Show it alone first, then mix it with this level's traps.
1. A Faller lands in front of the lamp and blocks it. Helpful trap.
2. A Ghost looks like it can shield the lamp but cannot.
3. Shield the lamp with one block while bridging with another.

### 14. Friendly Fire (3 screens)
*Difficulty 28/100*
1. Lamp switches on and nothing happens, because it points away.
2. Lamp turns slowly toward the bridge.
3. The lamp **helps**: only its light creates the shadow you need.

### 15. Noon (4 screens)
*Difficulty 30/100*
1. Blinking lamp with a Ghost.
2. Turning lamp with a Faller.
3. Two lamps, shield both.
4. A lamp follows the walker overhead; keep a block between it and the path.

## Chapter 4: Shy Stones

### 16. Don't Look (3 screens)
*Difficulty 31/100*
1. Shy stone backs away as the light approaches; drive it into place.
2. Steer it with the light from far enough to keep the bridge.
3. Two Shy stones, move one at a time.

### 17. Herding (3 screens)
*Difficulty 33/100*
1. Push a Shy stone onto a rail end where it stays.
2. It returns when the light leaves; keep it at the edge of its fear range.
3. A Shy stone hiding behind a fixed block.

### 18. Nervous Bridge (4 screens)
*Difficulty 36/100*
**New:** Spinning block: its shadow grows and shrinks as it turns. Show it alone first, then mix it with this level's traps.
1. Shy stone plus Faller.
2. Use a Shy stone to shield a second lamp.
3. Three stones spread as you pull the light down.
4. Ledge with a harmless stone that sneezes, to break tension.

### 19. Bold One (4 screens)
*Difficulty 38/100*
1. A stone that looks shy but stands still.
2. A stone that chases the light.
3. One shy, one bold, side by side.
4. The door itself is shy: approach it with the light kept far away.

### 20. BOSS: The Shepherd (3 phases)
*Difficulty 40/100*
**Win:** herd his stones back so their shadows trap him.
1. He sends Shy stones at the path one by one. Push each aside with the light. His crook glows before he sends one.
2. He lights a second lamp. Herd a stone in front of it to shield the bridge.
3. Drive three stones around him with the light. Their shadows close into a cage and become your bridge out.
**Reward:** Lantern colour: green.

## Chapter 5: The Moth

### 21. Visitor (4 screens)
*Difficulty 41/100*
1. Moth lands before GO; learn to shake it off.
2. It lands mid-walk and pulls upward.
3. It pulls downward.
4. It pulls toward a corner.

### 22. Use the Moth (4 screens)
*Difficulty 43/100*
1. Moth carries the light exactly where you need it: let go.
2. It overshoots; shake at the right place.
3. Moth near a Shy stone, so it pushes the stone for you.
4. Two visits in one gap.

### 23. Flutter (4 screens)
*Difficulty 46/100*
**New:** Portals: a shadow entering one ring comes out of the other. Show it alone first, then mix it with this level's traps.
1. Moth plus Faller.
2. Moth plus Ghost.
3. Moth plus blinking lamp; follow the beat while correcting.
4. A second lamp lures the Moth away.

### 24. Harmless (4 screens)
*Difficulty 48/100*
1. Moth circles but never lands.
2. A leaf that looks like a moth and does nothing.
3. A real moth that sounds like nothing.
4. The Moth sits on a block, hiding a crack. It falls.

### 25. Swarm (4 screens)
*Difficulty 50/100*
1. Three small moths, a gentle wobble.
2. Alternating pulls.
3. Moths follow the faster you drag, so move slowly.
4. Giant moth casts its **own** shadow: walk across it.

## Chapter 6: Mirror World

### 26. Backwards (4 screens)
*Difficulty 51/100*
1. Left-right reversed, shown by the frame. No trap.
2. Up-down reversed.
3. Both reversed.
4. Controls return to normal halfway, without warning.

### 27. Bounce (4 screens)
*Difficulty 53/100*
1. A wall mirror creates a reflected second light.
2. Block the reflection with a block.
3. Aim the reflection to make the bridge.
4. Mirror breaks when you are halfway.

### 28. Looking Glass (4 screens)
*Difficulty 56/100*
**New:** Gravity flip: the walker crosses upside down on the ceiling. Show it alone first, then mix it with this level's traps.
1. Reversed controls with a Faller.
2. Reflection with a Ghost.
3. Shy stone under reversed controls.
4. A turning mirror sweeps light across the path.

### 29. Double Cross (4 screens)
*Difficulty 58/100*
1. Silver frame, but controls are normal.
2. No frame, but controls are reversed, after a clear sound cue.
3. The reflection is solid and the real shadow is not.
4. A moth reverses its pull inside the mirror zone.

### 30. BOSS: The Reflection (3 phases)
*Difficulty 60/100*
**Win:** make its own movements build your bridge. It is your evil twin in a mirror.
1. It copies your light in reverse. Move so both lamps together leave the path dark. A silver flash shows when it starts.
2. It walks above you and copies your steps. Keep the shadow under both walkers; if it falls, both restart.
3. It stops copying and attacks your blocks, pointing first. Lead it to stand in its own mirror, then cross its shadow.
**Reward:** Mirrored cloak.

## Chapter 7: Living Dark (Biters)

### 31. Teeth (4 screens)
*Difficulty 61/100*
1. One Biter on a slow cycle.
2. Move the light so the Biter's block stretches the patch away from your feet.
3. Two Biters in turn.
4. Biter wakes only when stepped near.

### 32. Feed It (4 screens)
*Difficulty 63/100*
1. A Faller lands in the Biter and jams it.
2. A moth distracts it.
3. A Ghost does not feed it.
4. Choose which block to sacrifice.

### 33. Night Garden (4 screens)
*Difficulty 66/100*
**New:** Shrinking lamp: your light's reach fades until you pass a lantern. Show it alone first, then mix it with this level's traps.
1. Biter plus Shy stone.
2. Biter plus second lamp; brief light makes it sleep.
3. Biters under a turning mirror.
4. Three staggered Biters with one safe rhythm.

### 34. Good Dog (4 screens)
*Difficulty 68/100*
1. A Biter that only yawns.
2. A friendly Biter carries the walker across.
3. It spits the walker back one ledge, without a death.
4. The safe-looking plain shadow has teeth.

### 35. The Belly (4 screens)
*Difficulty 70/100*
1. The whole bridge breathes; keep it long.
2. Inside the mouth, the light is the only dry thing.
3. Teeth close left to right: stay ahead.
4. Make the Biter sneeze by shining the light close, and ride across.

## Chapter 8: Blackout

### 36. Lights Out (4 screens)
*Difficulty 71/100*
1. Short blackout; the bridge stays.
2. Longer blackout with light movement locked.
3. Drag blind, using the sound of the block above you.
4. A blackout that hides a Faller.

### 37. Memory (4 screens)
*Difficulty 73/100*
1. See the layout, then it goes dark before GO.
2. Lightning shows it in flashes.
3. One block moves between flashes.
4. A Ghost is only visible in the dark.

### 38. Glow (4 screens)
*Difficulty 76/100*
**New:** Companion: a small creature follows, and both need shadow underfoot. Show it alone first, then mix it with this level's traps.
1. The character's eyes give a little light, erasing shadow near them.
2. Glowing Moth is your only guide.
3. Second lamp switches on during the blackout.
4. Biter eyes mark where not to step.

### 39. False Night (5 screens)
*Difficulty 78/100*
1. Screen goes dark but the game is unchanged.
2. A fake "level complete" card appears over a live gap, with a clear close button.
3. Lights sputter and do not go out.
4. Silent blackout with no sputter, after three that warned.
5. The floor you thought was ledge is shadow.

### 40. BOSS: The Lamp Eater (3 phases)
*Difficulty 80/100*
**Win:** feed it false lights until it bites through its own perch. You mostly see its eyes.
1. It hunts your light in the dark. Its eyes brighten before a lunge; drag away, then cross while it chews.
2. Loose lamps appear. Leave your light beside one so it eats the wrong one, and cross during the short blackout.
3. Lure it to the three supports of its perch in turn. When it drops, its body casts the last bridge.
**Reward:** Glowing-eyes hood.

## Chapter 9: The Chase (Dawn wall)

Each screen keeps its checkpoint; the wall restarts a fair distance behind.

### 41. Sunrise (4 screens)
*Difficulty 81/100*
1. Slow wall, plain bridges.
2. Faller ahead.
3. Ghost ahead.
4. Sprint to the door.

### 42. No Rest (6 screens)
*Final tuning added 2 screens (measured chase and trap screens) before the last one; see docs/progress/final-tuning.md.*
*Difficulty 83/100*
1. The wall erases blocks' shadows from behind.
2. Shy stone under pressure.
3. Moth while running.
4. The ledge is safe, and waiting on it is rewarded: the wall stops.

### 43. Overtaken (6 screens)
*Final tuning added 2 screens (measured chase and trap screens) before the last one; see docs/progress/final-tuning.md.*
*Difficulty 86/100*
**New:** Ice ledge: the walker slides and cannot stop for a moment. Show it alone first, then mix it with this level's traps.
1. The wall passes you and becomes the second lamp.
2. Now it comes from the front.
3. A tall block makes a moving shelter.
4. Two walls close in; only the centre stays dark.

### 44. Snooze (5 screens)
*Difficulty 88/100*
1. Wall pauses, then lunges.
2. Wall retreats, tempting you to wait.
3. A door halfway is a fake and bites.
4. The wall is a painted backdrop; the Faller is the danger.
5. Real chase to a Runner door.

### 45. High Noon (5 screens)
*Difficulty 90/100*
1. Chase with mirrors.
2. Chase with Biters.
3. Chase through a blackout, wall visible as a glow.
4. Two Moths.
5. The longest sprint: every block falls behind you.

## Chapter 10: Devil's Bridge (all traps)

### 46. Old Friends (8 screens)
*Final tuning added 3 screens (measured chase and trap screens) before the last one; see docs/progress/final-tuning.md.*
*Difficulty 91/100*
1. Faller. 2. Ghost. 3. Second lamp. 4. Shy stone. 5. All four in one gap.

### 47. Bad Company (8 screens)
*Final tuning added 3 screens (measured chase and trap screens) before the last one; see docs/progress/final-tuning.md.*
*Difficulty 93/100*
1. Moth and Biter.
2. Mirror and Shy stone.
3. Blackout and second lamp.
4. Dawn wall and Ghost.
5. Three traps triggered one after another.

### 48. Everything You Learned Is Wrong (10 screens)
*Final tuning added 5 screens (measured chase and trap screens) before the last one; see docs/progress/final-tuning.md.*
*Difficulty 96/100*
**New:** Twin lights: you switch between two lamps to build one bridge. Show it alone first, then mix it with this level's traps.
1. The level 1 layout; the plain block falls.
2. The cracked block holds.
3. The Moth helps.
4. The Biter is safe, the ledge is not.
5. Door is behind the start.

### 49. Last Breath (8 screens)
*Final tuning added 2 screens (measured chase and trap screens) before the last one; see docs/progress/final-tuning.md.*
*Difficulty 98/100*
1. Precise rhythm with Biters, wide tolerances.
2. Herding under a blinking lamp.
3. Mirrored chase.
4. Blackout memory crossing.
5. Swarm with Fallers.
6. Quiet, empty, easy bridge. Nothing happens.

### 50. BOSS: The Devil's Shadow (3 phases)
*Final tuning: 8 screens, the three phases with chase screens between them; see docs/progress/final-tuning.md.*
*Difficulty 100/100*
**Win:** turn its own shadow into the last bridge. A giant figure that is also the lamp.
1. It throws blocks and reverses your controls. A raised hand warns of a throw, a silver glint warns of the reversal. Use its blocks as casters.
2. It puts out the light while a Dawn wall advances. Use its glowing eyes and the remembered layout to cross.
3. Drag your light behind the figure so its own shadow stretches across the final gap.
**Reward:** Golden light and the true ending.

---

## Build order

1. Scrolling camera, checkpoints, drag while walking, instant restart.
2. Faller and Runner door, then levels 1–5.
3. After levels 1-9 work, build the Mimic (level 10) to test whether bosses are fun.
4. Test on a phone and get others to play. Note where they die or quit.
5. Fix chapter 1 before adding one new trap and one chapter at a time.

## Making it better

| Addition | What to do |
|---|---|
| Funny deaths | A different short reaction for each trap. |
| Instant retry | No popup after a fall; straight back to the checkpoint. |
| Juice | Screen shake, a crunch for falling blocks, a chime when the bridge connects. |
| Character personality | Nervous looks before a gap, a shrug after a fake trap. |
| Skip option | After many deaths, offer a skip for a rewarded ad. |
| Secrets | One hidden collectible per chapter that unlocks a cloak. |
| First 10 seconds | Open straight into level 1; first surprise within 30 seconds. |
| Death count | Show it in a shareable line, such as "Beat level 20 with 14 deaths". |

### First playable version

1. Drag the light while the character walks.
2. Scrolling camera and checkpoints.
3. Levels 1-5 with instant retry and sounds.
4. Watch five people play without helping. Keep what makes them laugh; fix where they get confused or quit.
