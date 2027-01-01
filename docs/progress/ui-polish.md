# UI polish

Task: finish the UI/UX in the game's current visual style. Not a redesign.
BASE_SHA: 66ad2c4
Changed levels: none

## Rules for this task
- Level data, src/core, bots, layout hashes and difficulty are not touched.
- No new framework or shipped dependency, no copyrighted art, no level hints.
- One screen per commit in Phase 2.

## Style inventory (reuse, do not invent)
Colours (src/style.css): bg-deep #070a12, page gradient from #11182b; panel rgba(15,21,36,.92); border rgba(148,163,184,.16);
text #f1f5f9, dim #94a3b8, hint #cbd5e1; gold #fbbf24; teal #2dd4bf; cyan #38bdf8; button #1b2438, hover #25314d.
Primary gradient #14b8a6 -> #0ea5e9 (ink #04131d). GO gradient #1e3a5f -> #164e63, ready #14b8a6 -> #38bdf8.
Canvas: sky #090d18, pillars #0e1424, ground #111827 with #27344d lip, block #1b2438 (moving #22314c),
lamp #fbbf24 / core #fffbeb, reward green #34d399, danger #f87171.
Fonts: system stack only. Weights 700/800. Uppercase letter-spaced tags (.modal-tag), GO with .08em.
Shapes: radii 9 (pills), 12 (buttons), 14 (bars, GO), 16 (stage, dock), 20 (modal card). 1px subtle borders. Glow shadows.
Buttons: .ctrl-btn, .go-btn, .btn-primary, .btn-secondary, .lvl-pill, .icon-btn. Press = scale(.96-.97).
Art (all drawn in code): lamp orb with bloom and drag ring, hooded walker with gold scarf, stone blocks, exit arch with
floating diamond, checkpoint flag, twinkling stars, pillars, mist, brand orb, star ratings, bosses.
Animations: goPulse 1.6s; modal fade .24s + card rise .26s cubic-bezier(.22,1,.36,1); lamp pulse; stars twinkle;
scarf wave; walker bob; foot puffs; bridge sweep and sparks; win burst. prefers-reduced-motion removes them.
Sounds: src/audio.js, synthesised tones (sfxClick, sfxCheckpoint, sfxWin ...).
Existing rewards: stone cloak (level 10), green lantern (level 20), mirror cloak (level 30).
Existing save: localStorage shadowBridgeStarsV3 = {levelId: stars}. Telemetry has its own keys.

## Proposed design (waiting for approval)
- Screens: loading, home, level map, game, pause, level / chapter / game complete, shop, settings, confirms, how to play.
- Coins are worked out from progress, not counted separately: 10 per level cleared, 5 per star, 50 per finished chapter,
  200 for the whole game (1950 in all). Balance = earned - price of owned items. Existing players get their coins at once.
  Replaying earns nothing new unless it adds a star.
- The three existing rewards appear in the Shop as earned items (never sold) and stay equipped for players who have them.
- Map locking: a level is open if it, or the one before it, has been cleared (level 1 always). Today every level is open.
- Save: the V3 stars key is kept as it is. New keys hold last level, owned and equipped items, and settings.
- Cosmetics change colour and texture only. Cracks, eyes, dashes, motion edges, shadows and the light pool stay.
  No red or rose lamp (red marks a gap in the bridge).
- Reduced motion: follows the device setting until changed in Settings.

## Screen notes from the preview
- Menu screens: title bar with coin count on top; dock at the bottom with Back (bottom left) and the main action.
- Home: lamp-sway scene from the game renderer; Continue/Play; Levels, Shop, Settings; "?" opens how to play.
- Map: 10 chapter cards of 5 levels (done = gold border, current = teal glow, locked = padlock), "Chapter N" only.
- In game: Pause button + level number on top; Retry, GO, Restart below. Landscape phones: side rails 72px / 80px.
- Pause: Resume, Restart level, Levels, Settings, How to play, Home. Leaving mid-level asks first.
- Sound button moves to Settings; the telemetry export button (added by src/telemetry.js to .stats-group) becomes
  the Settings row "Export play data".
- Level complete adds coins and a Levels button. Chapter complete after every 5th level. Golden game complete.
- Shop tabs Lamp / Walker / Stones / Trails. Prices: lamp 100, 150, 200; walker 120, 180; stones 150, 200, 250;
  trails 100, 150, 200 (1800 in all).
- Every control is at least 48px.

## Open questions for the owner
- Level locking, coin amounts, synthesised ambient music, vibration note on iPhone.

## Steps
Owner replied "continue next" after step 1; taken as approval of the proposed design and its defaults.
1. [done] Inventory, screenshot workflow, preview. (2e36cbf, e31cf19)
2. [done 3c2ebe2] Save, coins and purchases: src/profile.js, src/cosmetics.js, src/save.js, tests/profile.test.js.
3. [done 198c593] UI shell (src/ui/shell.js), loading, home (src/ui/home.js, scene.js), shared art (src/art.js), sounds, music, vibration, reduced motion.
4. [done 0454c2b] Confirm popups (src/ui/confirm.js).
5. [done 6a04241] Level map (src/ui/map.js); old level select removed.
6. [done ccbd9a5] In game (pause button, level number, landscape side rails) + pause (src/ui/pause.js).
7. [done b1b7a42] Level complete (src/ui/result.js).
8. [done 480a573] Chapter complete (src/ui/chapter.js).
9. [done 0f019b4] Golden game complete (src/ui/ending.js).
10. [done c70466c] Settings (src/ui/settings.js); play data export moved there.
11. [done e3a652e] Shop (src/ui/shop.js); stone textures and trails drawn in the game.
12. [done 0dbb9a6] How to play (src/ui/howto.js).
13. [in progress] Verify: tools/ci/screens.js walks every screen in the Screens workflow (+ npm test), then Check and Deploy.
Build commits carry [skip ci] so half-built UI is never deployed.

## Known issues to check in the final step
- tests or tools that look for #soundToggleBtn, #exportDataBtn or .stats-group need checking when the header changes.
- Decision: ambient music plays on menu screens only, so it never covers an audio tell.

# Layout before release (1 Jan)
Request from the owner: portrait and landscape layout, GO under the thumb, left-handed setting, three fixes.
BASE_SHA: 5d66c91
Changed levels: none
Commits 1-9 carry [skip ci]. The owner then approved the release without screenshots.

## Steps
1. [done a991497] Portrait: GO 64px high, widest, in the centre. Swap (twin lamps) floats above the dock.
2. [done 9bbd381] Landscape: GO in the bottom-right corner, at least 72x72.
3. [done 0de754c] Left-handed setting.
4. [done dc0a4d6] Restart: quiet, away from GO, asks first.
5. [done 777a3dc] Rotation, and GO never moves the light.
6. [done e169fe3] Shop in landscape: first row with its buttons in view.
7. [done 2a70865] Reset popup: "Keep it" bright, "Reset" plain red.
8. [done 1a6d6ab] Landscape: "Level 13 · 1/4" on one line.
9. [in progress] FINAL: checks in tools/ci/screens.js, scenes in tools/ci/preview.js; run Screens and Preview; wait for approval.
   Checks and scenes written (1c9ebd3). Screens and Preview have NOT run on this layout: the owner chose to release without screenshots.

## Decisions
- No rotation lock and no "rotate your phone" screen.
- Landscape rails also apply to touch tablets. A desktop window with a mouse keeps the bottom bar.
- Left-handed changes landscape only: in portrait GO is in the centre for both hands.
- Restart asks when the walker is moving, a checkpoint is reached or there is a death (the same rule as the Pause menu). The R key asks too.
- The level, lamp and deaths live in the simulation, in world units, so a rotation never touched them. What could move the light was the canvas shifting under a finger that is dragging, when GO swaps a two-line hint for a one-line one.
- Shop in landscape: the tabs move to the bottom row beside Back, so Back stays bottom left as on every screen.
- The level rail is 88px wide (was 72) to hold the name on one line; the 6px side margins give most of that back to the stage.

## Known issues to check in the final step
- 640x360: is the stage still big enough with the wider rails?

# GO side (1 Jan)
GO bottom-left for everyone was tried (0f95e65) and reverted at the owner's request before any deploy.
Sideways, GO stays bottom-right by default; the Left-handed switch is back.

# Polish pass (1 Jan)
BASE_SHA: 25edc15
Changed levels: none

## Steps
1. [done 89ad70e] Press feedback on touch, long level names, pause and result rows, shop and settings details.
2. [done ec6075b] Spacing, fading list edges, shop cards and tabs, confirm buttons, settings switches, map scroll, text symbols.
3. [in progress] FINAL: Screens and Preview, look at every picture, fix, repeat; then Check and Deploy.

## Notes
- Screens stopped at the Left-handed step in every size: the row has role=switch and the check looked for a button. Only the lookup changed (screens.js, preview.js); no assertion was removed or loosened.
- Visible fixes outside the menus: the wind label ends at its flag (drawing only, src/render-lamps.js).
- Screens got two more checks: the Swap button with twin lamps, and no label touching the edge of its button (found on 568x320: Settings on the home screen).
- cf112ed: 6 of 7 sizes passed; landscape stopped at its first picture with Chromium's "Unable to capture screenshot". Only that error gets one second try; every other error still fails.
- b13d209: Screens (7 sizes) and Preview passed; all pictures looked at. Two things found:
  the wind label (TAILWIND >>) was crossed by the dashed edge of the light zone on level 13, now it ends inside it (drawing only, src/render-lamps.js);
  the loading picture was taken before the page had its phone width (white strips, not in the game), now Screens holds the scripts back as Preview does and also checks that the loading screen fills the display.
