import { screen, withExit, level, block, faller, plate, runner, ghost, lunge, lamp, slider, wind, gust, stone, boldStone, looksShy, shyDoor, spinner, sneezer, moth, mothBody, portal } from './sections.js';
import { SHRINK_INTRO, DOZE, MIRROR_BITER, THREE_BITERS } from './drafts/level33.js';
import { YAWN, CARRY, SPIT, PLAIN } from './drafts/level34.js';
import { BREATHE, MOUTH_WET, TEETH, SNEEZE_RIDE } from './drafts/level35.js';
import { HARDENED } from './hardened.js';
import { DRAFT_LEVELS } from './drafts/chapter8.js';
import { DRAFT_LEVELS as CHAPTER9 } from './drafts/chapter9.js';
import { DRAFT_LEVELS as CHAPTER10 } from './drafts/chapter10.js';
import { ADDED } from './fixall.js';

/* =====================================================================
 * LEVELS (data). Each level is a list of screens built from sections.
 * Chapter 1 of LEVELS.md: "First Steps (Fallers)". Chapter 2: "Liars (Ghosts)".
 *
 * After writing or editing a screen, run this before any GitHub Actions workflow:
 *   node tools/lint-level.js --level <id>
 * ===================================================================== */

const BASE_LEVELS = [
  level({
    id: 1, title: 'First Cast',
    hint: 'Drag anywhere to move the light, then press GO.'
  }, [
    screen('slab', { gap: [280, 680], light: [215, 112], at: [350, 250, 260, 28], hint: 'Cast one shadow across the gap, then press GO.' }),
    withExit(screen('bridge', {
      gap: [200, 760], light: [700, 80], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(398, 262, 164, 24)], hint: 'Too wide for a still light. Keep moving it as you walk.'
    }), 825)
  ]),

  level({
    id: 2, title: 'Loose Stone',
    hint: 'Cracked corners are worth watching.'
  }, [
    screen('bridge', {
      gap: [280, 680], light: [215, 112], blocks: [{ ...block(350, 250, 260, 28), cracked: true }]
    }),
    withExit(screen('bridge', {
      gap: [240, 680], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 126 },
      blocks: [block(300, 230, 110, 26), block(480, 250, 160, 26)],
      traps: [faller(0, 450, 1.0, 320)]
    }), 825)
  ]),

  level({
    id: 3, title: 'Domino',
    hint: 'Stones fall. Plates move things.'
  }, [
    screen('bridge', {
      gap: [300, 680], spawnX: 200, light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(370, 180, 200, 28)], traps: [plate(0, 215, 270)], hint: 'Step on the plate and watch the block.'
    }),
    screen('bridge', {
      gap: [280, 670], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 104 },
      blocks: [block(352, 206, 136, 26)],
      traps: [faller(0, 320, 1.0, 266)], hint: ''
    }),
    screen('bridge', {
      gap: [230, 680], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 122 },
      blocks: [block(310, 236, 120, 26), block(420, 220, 120, 26), block(590, 246, 100, 26)],
      traps: [faller(0, 260, 1.0, 300), faller(1, 385, 1.0, 290)]
    }),
    withExit(screen('bridge', {
      gap: [260, 700], light: [215, 112],
      blocks: [block(330, 250, 290, 28), block(160, 180, 70, 24)], traps: [faller(1, 340)]
    }), 820)
  ]),

  level({
    id: 4, title: 'Trust Issues',
    hint: 'Not every crack means what it says.'
  }, [
    screen('bridge', {
      gap: [280, 680], light: [215, 112], blocks: [{ ...block(350, 250, 260, 28), cracked: true }]
    }),
    screen('bridge', {
      gap: [240, 740], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 98 },
      blocks: [block(440, 220, 170, 26), block(410, 242, 120, 26)],
      traps: [faller(0, 270, 1.0, 350, false)], hint: ''
    }),
    withExit(screen('bridge', {
      gap: [280, 690], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 96 },
      blocks: [block(426, 234, 78, 26), block(476, 218, 78, 26)],
      traps: [faller(1, 560, 1.0, 298)]
    }), 830)
  ]),

  level({
    id: 5, title: 'Rockfall Hall',
    hint: 'Everything here is loose.'
  }, [
    screen('bridge', {
      gap: [230, 730], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 94 },
      blocks: [block(280, 242, 130, 26), block(430, 242, 130, 26), block(580, 242, 130, 26)],
      traps: [faller(0, 225), faller(1, 335), faller(2, 445)]
    }),
    screen('bridge', {
      gap: [260, 730], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 128 },
      blocks: [block(280, 238, 180, 26), block(430, 204, 100, 26)],
      traps: [faller(1, 325, 1.0, 334)], hint: ''
    }),
    withExit(screen('bridge', {
      gap: [220, 760], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 108 },
      blocks: [block(270, 246, 140, 26), block(420, 246, 140, 26), block(570, 246, 140, 26)],
      traps: [faller(0, 210), faller(1, 320), faller(2, 430)]
    }), 800, runner(720, 860))
  ]),

  level({
    id: 6, title: 'See-Through',
    hint: 'No shadow, no bridge.'
  }, [
    screen('bridge', {
      gap: [300, 660], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(150, 215, 150, 26), block(365, 250, 230, 28)],
      traps: [ghost(0)], hint: 'One of these throws no shadow.'
    }),
    screen('bridge', {
      gap: [240, 650], light: [540, 78], zone: { x: 370, y: 26, w: 400, h: 116 },
      blocks: [block(300, 282, 210, 26), block(420, 238, 90, 26), block(580, 224, 210, 26)],
      traps: [ghost(1)]
    }),
    withExit(screen('bridge', {
      gap: [230, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(270, 250, 160, 26), block(420, 215, 120, 26), block(540, 195, 150, 26)],
      traps: [ghost(1)]
    }), 830)
  ]),

  level({
    id: 7, title: 'Late Liar',
    hint: 'It was solid a moment ago.'
  }, [
    screen('bridge', {
      gap: [260, 690], light: [215, 112], blocks: [block(340, 240, 240, 26)]
    }),
    screen('bridge', {
      gap: [230, 760], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(340, 224, 280, 26), block(510, 188, 80, 26)],
      traps: [ghost(0, { at: 270 })]
    }),
    withExit(screen('bridge', {
      gap: [250, 760], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 90 },
      blocks: [block(380, 237, 200, 26), block(582, 230, 76, 26)],
      traps: [ghost(0, { at: 290 }), ghost(1, { at: 260, solid: true })]
    }), 830)
  ]),

  level({
    id: 8, title: 'Crack and Fade',
    hint: 'Some fall. Some fade. One slides.'
  }, [
    screen('railAlone'),
    screen('bridge', {
      gap: [270, 650], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 134 },
      blocks: [block(280, 282, 70, 26), block(370, 236, 40, 26), block(440, 219, 80, 26)],
      traps: [faller(0, 405, 0.9, 308), ghost(1)]
    }),
    screen('bridge', {
      gap: [250, 580], light: [510, 88], zone: { x: 360, y: 26, w: 380, h: 120 },
      blocks: [block(260, 264, 50, 26), block(430, 246, 170, 26), block(480, 208, 90, 26)],
      traps: [faller(0, 355, 0.9, 308), ghost(1)]
    }),
    withExit(screen('bridge', {
      gap: [250, 710], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 102 },
      blocks: [block(250, 253, 150, 26), block(410, 207, 130, 26), block(630, 205, 110, 26)],
      traps: [ghost(0, { at: 285 }), faller(1, 355, 0.9, 284), ghost(2, { at: 480 })]
    }), 830)
  ]),

  level({
    id: 9, title: 'Honest Ghost',
    hint: 'Do not believe everything you see. Or read.'
  }, [
    screen('bridge', {
      gap: [280, 690], light: [215, 112], blocks: [{ ...block(340, 250, 240, 28), flicker: true }]
    }),
    screen('bridge', {
      gap: [280, 690], light: [480, 150], zone: { x: 130, y: 26, w: 700, h: 150 },
      blocks: [block(340, 250, 270, 28)], traps: [ghost(0, { near: 150 })]
    }),
    withExit(screen('bridge', {
      gap: [270, 700], light: [215, 112], sign: { x: 195, text: 'LEFT ONE IS FAKE' },
      blocks: [block(330, 245, 240, 28), block(600, 200, 150, 26)], traps: [ghost(1)]
    }), 830)
  ]),

  level({
    id: 10, title: 'The Mimic',
    hint: 'A copy has no shadow.'
  }, [
    // phase 1: two blocks drop, one of them a copy
    screen('bridge', {
      gap: [260, 690], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 }, boss: { x: 480, y: 70 },
      blocks: [block(350, 150, 200, 26), block(580, 150, 130, 26)],
      traps: [faller(0, 270, 0.9, 250, false), faller(1, 270, 0.9, 250, false), ghost(1)]
    }),
    // phase 2: three blocks, each cracked, fall after their marks
    screen('bridge', {
      gap: [220, 750], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 108 }, boss: { x: 480, y: 70 },
      blocks: [block(270, 246, 140, 26), block(420, 246, 140, 26), block(570, 246, 140, 26)],
      traps: [faller(0, 220, 0.9), faller(1, 320, 0.9), faller(2, 430, 0.9)]
    }),
    // phase 3: the Mimic hides as a fourth block; wait for it to lunge
    withExit(screen('bridge', {
      gap: [210, 700], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 102 },
      blocks: [block(270, 236, 150, 26), block(445, 222, 60, 26), block(550, 179, 170, 26), block(110, 192, 70, 26)],
      traps: [lunge(1, 3.0, 450)]
    }), 830)
  ]),

  /* =====================================================================
   * Chapter 3: Two Suns (the second lamp, wind). Layouts are first drafts: geometry was worked by hand
   * (shadow = light + (corner - light) * (385 - ly) / (corner y - ly)) and is checked in the final step.
   * ===================================================================== */
  level({
    id: 11, title: 'Company',
    hint: 'A second lamp erases shadow where its light lands.'
  }, [
    // 1. the lamp is on and visible; the slab above the bridge keeps its light off it (teaching screen)
    screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(350, 250, 260, 28)], lamps: [lamp(480, 44, { spread: 75 })],
      hint: 'The lamp is on. Its light erases shadow, but the slab shades the bridge.'
    }),
    // 2. the lamp wakes halfway; the purple slider follows your light and has to shade the far end
    screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 710, h: 110 },
      blocks: [block(330, 240, 360, 26), slider(700, 190, 150, 24, 600, 750)],
      lamps: [lamp(860, 50, { aim: 135, spread: 40, at: 420 })],
      hint: 'The lamp wakes halfway. The purple block follows your light.'
    }),
    // 3. the lamp is on the other side and already on: the slider starts shading, so your light must stay near it
    withExit(screen('bridge', {
      gap: [260, 700], light: [420, 100], zone: { x: 130, y: 26, w: 710, h: 110 },
      blocks: [block(270, 240, 360, 26), slider(150, 190, 104, 24, 105, 260)],
      lamps: [lamp(135, 50, { aim: 45, spread: 40 })],
      hint: 'Lamp on the left. The purple block follows your light.'
    }), 825)
  ]),

  level({
    id: 12, title: 'Blink',
    hint: 'The lamp blinks. A ring shows what is left of the beat.'
  }, [
    // 1. cross while it is off
    screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(350, 250, 260, 28)],
      lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })],
      hint: 'Wait for the lamp to go dark, then cross.'
    }),
    // 2. a wide gap: the light must keep moving while you also keep to the dark beat
    screen('bridge', {
      gap: [200, 760], light: [700, 80], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(398, 262, 164, 24)],
      lamps: [lamp(860, 100, { aim: 135, spread: 35, blink: { on: 1.7, off: 2.5 } })],
      hint: 'No pausing on the way: time your start, and keep the light moving.'
    }),
    // 3. two lamps blink in turn
    withExit(screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(350, 250, 260, 28)],
      lamps: [
        lamp(135, 120, { aim: 50, spread: 12, blink: { on: 1.5, off: 2.5, phase: 0 } }),
        lamp(850, 120, { aim: 133, spread: 11, blink: { on: 1.5, off: 2.5, phase: 2 } })
      ],
      hint: 'Two lamps, one after the other.'
    }), 825)
  ]),

  level({
    id: 13, title: 'Umbrella',
    hint: 'Wind changes your pace. Gusts are announced.'
  }, [
    // 1. wind alone
    screen('windAlone'),
    // 2. a Faller lands in front of the lamp and shades the last of the bridge
    screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(350, 250, 260, 28), block(700, 150, 100, 24)],
      traps: [faller(1, 300, 0.8, 190)],
      lamps: [lamp(860, 100, { aim: 140, spread: 30 })],
      wind: wind(4, gust(1.5, 2.5, 1.4)),
      hint: 'The cracked block will fall. Watch where.'
    }),
    // 3. a Ghost looks like it can shade the lamp; the low block does the work
    screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(350, 250, 260, 28), block(560, 150, 120, 24), block(700, 190, 100, 24)],
      traps: [ghost(1)],
      lamps: [lamp(860, 100, { aim: 140, spread: 30 })],
      wind: wind(4, gust(0.8, 1.8, 0.65)),
      hint: 'One block only looks solid.'
    }),
    // 4. one block shades the lamp (the purple one follows your light), another carries the bridge
    withExit(screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 710, h: 110 },
      blocks: [block(330, 240, 360, 26), slider(700, 190, 150, 24, 600, 750)],
      lamps: [lamp(860, 50, { aim: 135, spread: 40 })],
      hint: 'Shade the lamp with the purple block. Bridge with the other.'
    }), 825)
  ]),

  level({
    id: 14, title: 'Friendly Fire',
    hint: 'Look where the lamp points.'
  }, [
    // 1. the lamp comes on and nothing happens: it points away
    screen('bridge', {
      gap: [200, 760], light: [700, 80], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(398, 262, 164, 24)],
      lamps: [lamp(560, 60, { aim: 20, spread: 30, at: 380 })],
      hint: 'The lamp wakes up. Nothing happens. It points away.'
    }),
    // 2. the lamp turns slowly toward the bridge and away again
    screen('bridge', {
      gap: [200, 760], light: [700, 80], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(398, 262, 164, 24)],
      lamps: [lamp(720, 70, { aim: 70, spread: 24, sweep: { amp: 70, period: 6 } })],
      hint: 'The lamp turns toward the bridge, then away.'
    }),
    // 3. this lamp helps: its shadow is a bridge, and the light zone cannot reach the far end alone
    withExit(screen('bridge', {
      gap: [260, 700], light: [400, 100], zone: { x: 300, y: 26, w: 200, h: 110 },
      blocks: [block(300, 250, 164, 26), block(560, 180, 104, 24)],
      lamps: [lamp(620, 60, { aim: 90, spread: 70, helps: true })],
      hint: 'The teal lamp helps. Its shadow is a bridge too.'
    }), 825)
  ]),

  level({
    id: 15, title: 'Noon',
    hint: 'Two suns, one path.'
  }, [
    // 1. a blinking lamp and a Ghost
    screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(350, 250, 260, 28), block(330, 190, 100, 24)],
      traps: [ghost(1)],
      lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.5, off: 3.0 } })],
      hint: 'A blinking lamp, and a block that only looks solid.'
    }),
    // 2. a turning lamp and a Faller that carries the end of the bridge
    screen('bridge', {
      gap: [270, 700], light: [400, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(300, 250, 160, 26), block(455, 240, 160, 26)],
      traps: [faller(1, 400, 0.8, 300)],
      lamps: [lamp(760, 70, { aim: 75, spread: 12, sweep: { amp: 65, period: 6 } })],
      hint: 'The lamp turns. The second block drops.'
    }),
    // 3. two lamps: the slab shades one for good, the purple block has to shade the other
    screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 710, h: 110 },
      blocks: [block(330, 240, 360, 26), slider(700, 190, 150, 24, 600, 750)],
      lamps: [lamp(500, 44, { spread: 60 }), lamp(860, 50, { aim: 135, spread: 40, at: 380 })],
      hint: 'Two lamps. One is already shaded. Shade the other.'
    }),
    // 4. a lamp that hangs over the walker; the purple block has to stay between it and the path
    withExit(screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 710, h: 110 },
      blocks: [block(270, 240, 190, 26), block(540, 240, 180, 26), slider(380, 180, 240, 24, 150, 640)],
      lamps: [lamp(0, 60, { aim: 90, spread: 60, follow: { dx: 40 } })],
      hint: 'The lamp follows you. The slabs shade it, except in the middle: the purple block must be there.'
    }), 825)
  ]),

  /* =====================================================================
   * Chapter 4: Shy Stones (levels 16-20). First drafts: geometry was worked by hand (a stone backs away until the light is
   * SHY_RANGE = 150 from its centre; a shadow lands at light + (corner - light) * (385 - ly) / (corner y - ly)) and is checked
   * in the final step.
   * ===================================================================== */
  level({
    id: 16, title: "Don't Look",
    hint: 'Shy stones back away from the light, but only while you walk.'
  }, [
    // 1. teaching: the stone starts a little left of where it has to be; the light drives it into place
    screen('bridge', {
      gap: [280, 680], light: [215, 112],
      blocks: [stone(185, 250, 230, 26)],
      hint: 'The stone with the closed eye is shy. It backs away from the light once you walk.'
    }),
    // 2. a wide gap: the light has to stay far enough from the stone, or the bridge runs away
    screen('bridge', {
      gap: [200, 760], light: [215, 100], zone: { x: 130, y: 26, w: 740, h: 110 },
      blocks: [block(205, 282, 150, 24), stone(380, 250, 260, 26)],
      hint: 'Steer the stone from far enough away to keep the bridge.'
    }),
    // 3. two shy stones at different heights: move one at a time
    withExit(screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 740, h: 110 },
      blocks: [stone(230, 272, 170, 26), stone(440, 200, 170, 26)],
      hint: 'Two shy stones. Move the light to one, then the other.'
    }), 825)
  ]),

  level({
    id: 17, title: 'Herding',
    hint: 'A shy stone goes home when the light leaves.'
  }, [
    // 1. push the stone to the end of its rail (the dashed line); it stays there for good
    screen('bridge', {
      gap: [260, 700], light: [700, 90], zone: { x: 130, y: 26, w: 710, h: 110 },
      blocks: [stone(470, 244, 240, 26, { park: 'min', min: 250, max: 470 }), block(600, 206, 130, 24)],
      hint: 'Herd the stone onto the dashed rail end. It stays there.'
    }),
    // 2. nothing is parked: the stone comes back when the light leaves, so keep the light at the edge of its fear
    screen('bridge', {
      gap: [240, 720], light: [215, 100], zone: { x: 130, y: 26, w: 740, h: 110 },
      blocks: [stone(330, 248, 220, 26, { max: 500 })],
      hint: 'It comes back when you leave. Stay at the edge of its fear.'
    }),
    // 3. a second stone sits right under a fixed block, so their shadows merge
    withExit(screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 740, h: 110 },
      blocks: [block(330, 226, 230, 26), stone(400, 254, 130, 24)],
      hint: 'A shy stone hides behind a fixed block. Draw it out.'
    }), 825)
  ]),

  level({
    id: 18, title: 'Nervous Bridge',
    hint: 'Turning blocks change their shadow all the time.'
  }, [
    // 1. NEW: the spinning block alone. Nothing else happens.
    screen('spinAlone'),
    // 2. the mix: a turning block carries the middle of the bridge, a cracked block drops at the end (spin + Faller, no stone:
    //    the timing-window search of the final step stays affordable)
    screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 730, h: 110 },
      blocks: [block(300, 246, 170, 26), spinner(480, 232, 150, 22, { period: 6 }), block(620, 206, 130, 24)],
      traps: [faller(2, 400, 0.8, 300)],
      hint: 'The middle block keeps turning. The last one will drop.'
    }),
    // 3. a shy stone and a Faller
    screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 730, h: 110 },
      blocks: [stone(250, 262, 200, 26), block(520, 222, 170, 24)],
      traps: [faller(1, 400, 0.8, 300)],
      hint: 'The stone backs away, the cracked block drops.'
    }),
    // 4. a lamp that erases shadow: a shy stone has to stay between it and the path (the shape of 13.4, with a stone for the purple block)
    screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 710, h: 110 },
      blocks: [block(330, 240, 360, 26), stone(700, 190, 150, 24, { min: 600, max: 750 })],
      lamps: [lamp(860, 50, { aim: 135, spread: 40 })],
      hint: 'The lamp erases shadow. The stone shades it, if you keep the light away.'
    }),
    // 5. three stones with different fears: pull the light down and they spread
    screen('bridge', {
      gap: [220, 740], light: [480, 60], zone: { x: 130, y: 26, w: 740, h: 150 },
      blocks: [
        stone(385, 268, 110, 24, { range: 90 }),
        stone(455, 232, 130, 24, { range: 190 }),
        stone(525, 196, 130, 24, { range: 260 })
      ],
      hint: 'Three stones, three kinds of shy. Pull the light down and they spread.'
    }),
    // 6. relief: a plain bridge, and a stone on the ledge with a cold (harmless)
    withExit(screen('bridge', {
      gap: [280, 680], light: [215, 112],
      blocks: [block(350, 250, 260, 28), sneezer(700, 330, 70, 36, 540)],
      hint: 'The stone on the ledge has a cold. It is harmless.'
    }), 825)
  ]),

  level({
    id: 19, title: 'Bold One',
    hint: 'An open eye is a bold stone. A closed eye is not always a shy one.'
  }, [
    // 1. the closed eye lies: this stone stands still, and the light has to come close to it
    screen('bridge', {
      gap: [280, 680], light: [215, 112],
      blocks: [looksShy(350, 250, 260, 28)],
      hint: 'It looks shy. Is it?'
    }),
    // 2. the open eye is honest: this stone follows the light, and its shadow ends up right under it
    screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [boldStone(200, 250, 240, 26)],
      hint: 'The open eye: this stone follows the light.'
    }),
    // 3. one bold stone (open eye) and one shy stone (closed eye) side by side
    screen('bridge', {
      gap: [250, 710], light: [215, 100], zone: { x: 130, y: 26, w: 740, h: 110 },
      blocks: [boldStone(250, 262, 150, 24), stone(420, 236, 150, 24)],
      hint: 'One follows the light, one runs from it. Lead them together.'
    }),
    // 4. the door is shy too: keep the light far from it, or it runs away from you
    withExit(screen('bridge', {
      gap: [280, 680], light: [215, 112],
      blocks: [block(430, 250, 260, 28)],
      shyDoor: shyDoor({ min: 730, max: 866 }),
      hint: 'The door is shy. The bridge needs the light on the right, near the door. Lead it away afterwards.'
    }), 780)
  ]),

  /* Level 20, the boss. Three phases, one screen each, a checkpoint after each. No combat: light and shadow only. Every attack is
   * shown before it lands: the Shepherd's crook glows (and a dashed line points at the stone) for the 0.8 s before a stone is
   * sent, and a lamp he lights flickers ON SOON for 0.8 s first. */
  level({
    id: 20, title: 'The Shepherd',
    hint: 'His crook glows before he sends a stone. Herd them with the light.'
  }, [
    // phase 1: he sends two shy stones, one after the other (Faller marks); push each one into place with the light
    screen('bridge', {
      gap: [210, 720], light: [215, 100], zone: { x: 130, y: 26, w: 740, h: 110 }, boss: { x: 480, y: 80, kind: 'shepherd' },
      blocks: [stone(250, 212, 170, 26), stone(450, 212, 170, 26)],
      traps: [faller(0, 260, 0.8, 280), faller(1, 380, 0.8, 280)],
      hint: 'The crook glows, then a stone drops. Push it into place with the light.'
    }),
    // phase 2: he lights a second lamp (switch lamp); herd a stone in front of it to shield the bridge
    screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 740, h: 110 }, boss: { x: 800, y: 150, kind: 'shepherd' },
      blocks: [block(330, 244, 250, 26), stone(520, 170, 220, 22, { min: 420, max: 640 })],
      lamps: [lamp(772, 96, { aim: 150, spread: 35, at: 330 })],
      hint: 'He lights a lamp. Herd a stone in front of it.'
    }),
    // phase 3: three stones with different fears go round him; their shadows are the bridge out. No stone is sent here.
    withExit(screen('bridge', {
      gap: [220, 740], light: [480, 60], zone: { x: 130, y: 26, w: 740, h: 150 }, boss: { x: 480, y: 110, kind: 'shepherd' },
      blocks: [
        stone(330, 268, 120, 24, { range: 100 }),
        stone(470, 232, 130, 24, { range: 180 }),
        stone(600, 196, 130, 24, { range: 260 })
      ],
      hint: 'Drive the three stones round him. Their shadows close the cage and make your way out.'
    }), 825)
  ])
  ,

  /* =====================================================================
   * Chapter 5: The Moth (levels 21-25). First drafts: geometry was worked by hand (a shadow lands at
   * light + (corner - light) * (385 - ly) / (corner y - ly); a moth carries the light at its speed, 90 by default,
   * and the finger cannot steer a carried light) and is checked in the final step.
   * ===================================================================== */

  level({
    id: 21, title: 'Visitor',
    hint: 'A moth lands on the light and carries it. Wiggle your finger to shake it off.'
  }, [
    // 1. the moth lands 3.0 s after the screen starts (seen from 2.3 s), before or after GO: shake it off
    screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(365, 250, 230, 28)],
      moths: [moth({ land: 3.0, dir: 'up', speed: 110 })],
      hint: 'A moth lands on the light. Wiggle your finger back and forth to shake it off.'
    }),
    // 2. it lands halfway (when you reach x 410) and pulls upward: the high, narrow block's shadow shrinks as the light rises
    screen('bridge', {
      gap: [290, 670], light: [475, 140], zone: { x: 130, y: 26, w: 740, h: 170 },
      blocks: [block(400, 215, 150, 24)],
      moths: [moth({ at: 410, dir: 'up', speed: 100 })],
      hint: 'It lands halfway and pulls the light up.'
    }),
    // 3. a shy stone and a moth that pulls the light down for 1.6 s: the stone moves as the light does
    screen('bridge', {
      gap: [240, 760], light: [165, 100], zone: { x: 130, y: 26, w: 980, h: 96 },
      blocks: [stone(240, 284, 160, 26, { max: 500 })],
      moths: [moth({ at: 420, dir: 'down', speed: 40, stay: 1.6 })],
      hint: 'This one pulls the light down, over a shy stone.'
    }),
    // 4. toward a corner: up and to the right
    withExit(screen('bridge', {
      gap: [280, 680], light: [490, 112], zone: { x: 130, y: 26, w: 700, h: 150 },
      blocks: [block(350, 250, 270, 28)],
      moths: [moth({ at: 420, dir: 'upright', speed: 80 })],
      hint: 'And this one drags it toward a corner.'
    }), 825)
  ]),

  level({
    id: 22, title: 'Use the Moth',
    hint: 'A moth is not always your enemy.'
  }, [
    // 1. the high narrow block's shadow is wide and fast: carried left at 62 units/s, the light moves the shadow right at walking speed. Let go.
    screen('bridge', {
      gap: [290, 670], light: [530, 100], zone: { x: 130, y: 26, w: 740, h: 110 },
      blocks: [block(470, 150, 40, 20)],
      moths: [moth({ at: 410, dir: 'left', speed: 62 })],
      hint: 'The moth carries the shadow along with you. Let go.'
    }),
    // 2. the same with a slightly harder pull (72 against 62): letting go can still work, shaking it off and steering by hand also does
    screen('bridge', {
      gap: [290, 670], light: [530, 100], zone: { x: 130, y: 26, w: 740, h: 110 },
      blocks: [block(470, 150, 40, 20)],
      moths: [moth({ at: 410, dir: 'left', speed: 72 })],
      hint: 'This one pulls harder. If the shadow runs ahead of you, shake it off.'
    }),
    // 3. a wide shy stone (from 17.2): the moth pulls the light down for 1.1 s, and the stone moves as the light does
    screen('bridge', {
      gap: [240, 720], light: [215, 100], zone: { x: 130, y: 26, w: 740, h: 110 },
      blocks: [stone(330, 248, 280, 26, { max: 500 })],
      moths: [moth({ at: 380, dir: 'down', speed: 45, stay: 1.1 })],
      hint: 'The moth pulls the light down. Watch what the shy stone does.'
    }),
    // 4. two visits in one gap: one pulls right, the second, further on, pulls up and to the right
    withExit(screen('bridge', {
      gap: [280, 680], light: [490, 112], zone: { x: 130, y: 26, w: 700, h: 150 },
      blocks: [block(350, 250, 280, 28)],
      moths: [moth({ at: 420, dir: 'right', speed: 70 }), moth({ at: 600, dir: 'upright', speed: 45 })],
      hint: 'Two visits in one gap.'
    }), 825)
  ])

  ,

  level({
    id: 23, title: 'Flutter',
    hint: 'Rings pass a shadow along. Moths still carry the light.'
  }, [
    // 1. NEW: the Portal alone. Nothing else happens. A hole in the bridge between the blocks lies inside the right ring;
    //    the left ring stands in the first block's shadow.
    screen('bridge', {
      gap: [270, 700], light: [450, 110], zone: { x: 130, y: 26, w: 740, h: 120 },
      blocks: [block(300, 236, 150, 26), block(480, 236, 150, 26)],
      portal: portal(370, 478, 40),
      hint: 'Two rings: a shadow in one comes out of the other. Fill the gap with it.'
    }),
    // 2. Moth plus Faller (the 15.2 blocks at 140, no lamp): the moth lands after the Faller's mark, the second block drops
    screen('bridge', {
      gap: [270, 700], light: [400, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(300, 250, 140, 26), block(455, 240, 140, 26)],
      traps: [faller(1, 400, 0.7, 300)],
      moths: [moth({ at: 440, dir: 'up', speed: 40 })],
      hint: 'A moth, and the second block drops.'
    }),
    // 3. Moth plus Ghost (the 7.2 blocks): the first block turns Ghost when you pass its mark, and the moth lands after that
    screen('bridge', {
      gap: [230, 760], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(340, 224, 280, 26), block(510, 188, 80, 26)],
      traps: [ghost(0, { at: 270, warn: 0.7 })],
      moths: [moth({ at: 440, dir: 'right', speed: 40, stay: 0.6 })],
      hint: 'A moth, and a block that stops being real.'
    }),
    // 4. Moth plus a blinking lamp: cross in the dark beat, and shake the moth off without losing the beat
    screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(350, 250, 260, 28)],
      lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })],
      moths: [moth({ at: 450, dir: 'right', speed: 45 })],
      hint: 'The lamp blinks, the moth lands. Keep the beat.'
    }),
    // 5. a second lamp lures the moth away: it comes on (flickering 0.7 s first) and the moth flies to it. It points away from the bridge.
    withExit(screen('bridge', {
      gap: [270, 700], light: [450, 110], zone: { x: 130, y: 26, w: 740, h: 120 },
      blocks: [block(300, 236, 150, 26), block(480, 236, 150, 26)],
      portal: portal(370, 478, 30),
      lamps: [lamp(860, 60, { aim: 60, spread: 20, at: 398, warn: 0.7 })],
      moths: [moth({ at: 398, dir: 'down', speed: 70, leaveAt: 521, lure: { x: 860, y: 60 } })],
      hint: 'A second lamp wakes up. The moth leaves for it.'
    }), 825)
  ])

  ,

  level({
    id: 24, title: 'Harmless',
    hint: 'Not every wing means trouble. Check what lands.'
  }, [
    // 1. a moth circles the light and never lands (the first block turns Ghost when you pass its mark, as on 23.3)
    screen('bridge', {
      gap: [230, 760], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(340, 224, 250, 26), block(510, 188, 80, 26)],
      traps: [ghost(0, { at: 270, warn: 0.7 })],
      moths: [moth({ harmless: 'circle' })],
      hint: 'The moth circles your light. It never lands.'
    }),
    // 2. a leaf that looks like a moth and does nothing, on the portal screen of 23.1: the right block fades (Ghost, mark 380)
    screen('bridge', {
      gap: [270, 700], light: [450, 110], zone: { x: 130, y: 26, w: 740, h: 120 },
      blocks: [block(300, 236, 150, 26), block(480, 236, 150, 26)],
      portal: portal(370, 478, 40),
      traps: [ghost(1, { at: 380, warn: 0.7 })],
      moths: [moth({ harmless: 'leaf', land: 1.6 })],
      hint: 'That is a leaf. It has no wings to flap. The right block will not last.'
    }),
    // 3. a real moth that sounds like nothing: no wing sound, the picture is the only warning
    screen('bridge', {
      gap: [290, 670], light: [475, 140], zone: { x: 130, y: 26, w: 740, h: 170 },
      blocks: [block(400, 215, 150, 24)],
      moths: [moth({ at: 410, dir: 'up', speed: 100, silent: true })],
      hint: 'This moth makes no sound. Watch for it.'
    }),
    // 4. the moth sits on the block that falls and hides its crack (the 18.3 screen: a shy stone and a Faller)
    withExit(screen('bridge', {
      gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 730, h: 110 },
      blocks: [stone(250, 262, 200, 26), block(520, 222, 170, 24)],
      traps: [faller(1, 400, 0.7, 300)],
      moths: [moth({ harmless: 'perch', perch: 1 })],
      hint: 'The moth sits on the block. What is it hiding?'
    }), 825)
  ]),

  level({
    id: 25, title: 'Swarm',
    hint: 'Many wings. Shake them all at once.'
  }, [
    // 1. three small moths land one after another (the 21.2 high block), each with a wobble; one shake sends them all away
    screen('bridge', {
      gap: [290, 670], light: [475, 140], zone: { x: 130, y: 26, w: 740, h: 170 },
      blocks: [block(400, 215, 164, 24)],
      moths: [
        moth({ at: 410, dir: 'up', speed: 38, size: 'small', wobble: { amp: 25, period: 1.4 } }),
        moth({ at: 450, dir: 'up', speed: 38, size: 'small', wobble: { amp: 25, period: 1.4 } }),
        moth({ at: 490, dir: 'up', speed: 38, size: 'small', wobble: { amp: 25, period: 1.4 } })
      ],
      hint: 'Three small moths, a gentle wobble. One shake clears them all.'
    }),
    // 2. alternating pulls: the first pulls left, then right, then left; the second up, then down
    screen('bridge', {
      gap: [280, 680], light: [490, 112], zone: { x: 130, y: 26, w: 700, h: 150 },
      blocks: [block(380, 250, 185, 28)],
      moths: [
        moth({ at: 410, dir: 'left', speed: 120, flip: 1.0, size: 'small' }),
        moth({ at: 500, dir: 'up', speed: 100, flip: 0.8, size: 'small' })
      ],
      hint: 'The pulls take turns.'
    }),
    // 3. the moths come to a fast drag: they rest in the corner of the light zone until you move quickly (more than about 330 units a second)
    screen('bridge', {
      gap: [270, 690], light: [180, 125], zone: { x: 130, y: 26, w: 700, h: 230 },
      blocks: [block(275, 275, 165, 26), block(425, 190, 165, 26)],
      moths: [
        moth({ fast: 330, dir: 'left', speed: 90, size: 'small' }),
        moth({ fast: 330, dir: 'upleft', speed: 80, size: 'small' })
      ],
      hint: 'The moths come when you drag fast. Move slowly.'
    }),
    // 4. the giant moth: its body is a block that hovers and casts its own shadow, so walk across it. A small moth lands too.
    withExit(screen('bridge', {
      gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [mothBody(343, 236, 272, 34, { axis: 'y', amp: 20, speed: 1.1, phase: 0 })],
      moths: [moth({ at: 440, dir: 'right', speed: 78, size: 'small' })],
      hint: 'The giant moth casts its own shadow. Walk across it.'
    }), 825)
  ]),

  /* =====================================================================
   * CHAPTER 6: MIRROR WORLD
   * ===================================================================== */

  // 26. Backwards: a teaching level. No trap; a silver frame means the controls are reversed.
  level({
    id: 26, title: 'Backwards',
    hint: 'A silver frame turns your hand around.'
  }, [
    // 1. left and right reversed
    screen('bridge', {
      gap: [230, 680], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 122 },
      blocks: [block(310, 236, 120, 26), block(420, 220, 120, 26), block(590, 246, 100, 26)],
      flip: { x: true },
      hint: 'Silver frame: left is right.'
    }),
    // 2. up and down reversed
    screen('bridge', {
      gap: [230, 720], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 110 },
      blocks: [block(270, 250, 160, 26), block(420, 215, 120, 26), block(540, 195, 150, 26)],
      flip: { y: true },
      hint: 'Now up is down.'
    }),
    // 3. both
    screen('bridge', {
      gap: [240, 650], light: [540, 78], zone: { x: 370, y: 26, w: 400, h: 116 },
      blocks: [block(300, 282, 210, 26), block(420, 238, 90, 26), block(580, 224, 210, 26)],
      flip: { x: true, y: true },
      hint: 'Both ways at once.'
    }),
    // 4. controls return to normal halfway: the frame ends where they do
    withExit(screen('bridge', {
      gap: [240, 680], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 126 },
      blocks: [block(300, 230, 110, 26), block(480, 250, 160, 26)],
      flip: { x: true, until: 460 },
      hint: 'Watch where the frame ends.'
    }), 825)
  ]),

  level({
    id: 27, title: 'Bounce',
    hint: 'A mirror on the wall makes a second light.'
  }, [
    // 1. the reflection alone: it starts on the far ledge and only reaches the gap if the light is dragged toward the glass
    screen('bridge', {
      gap: [270, 640], light: [480, 100], zone: { x: 130, y: 26, w: 680, h: 122 },
      blocks: [block(330, 250, 250, 28)],
      mirror: { x: 810, y0: 160, y1: 300 },
      hint: 'The mirror makes a second light. Watch where it falls.'
    }),
    // 2. block the reflection: the high block on the right shades it
    screen('bridge', {
      gap: [260, 740], light: [560, 70], zone: { x: 440, y: 26, w: 340, h: 128 },
      blocks: [block(610, 270, 210, 26), block(610, 190, 80, 26)],
      mirror: { x: 810, y0: 160, y1: 300 },
      hint: 'The reflection erases your bridge. Put a block in its way.'
    }),
    // 3. aim it: the helping glass makes a bridge out of the reflected light
    screen('bridge', {
      gap: [310, 740], light: [560, 70], zone: { x: 500, y: 26, w: 270, h: 110 },
      blocks: [block(390, 190, 140, 26), block(610, 290, 170, 26)],
      mirror: { x: 810, y0: 150, y1: 310, helps: true },
      hint: 'This glass helps. Aim the reflection to make the bridge.'
    }),
    // 4. the glass still helps, but one block is a Ghost
    screen('bridge', {
      gap: [300, 700], light: [550, 76], zone: { x: 370, y: 26, w: 410, h: 110 },
      blocks: [block(380, 276, 220, 26), block(440, 226, 90, 26), block(650, 194, 140, 26)],
      traps: [ghost(0, { at: 325, warn: 0.7 })],
      mirror: { x: 810, y0: 170, y1: 280, helps: true },
      hint: 'Glass and ghost: one block is not there to stay.'
    }),
    // 5. the helping glass cracks and breaks as the walker reaches the middle
    withExit(screen('bridge', {
      gap: [240, 720], light: [560, 70], zone: { x: 360, y: 26, w: 400, h: 120 },
      blocks: [block(630, 190, 250, 26), block(310, 260, 170, 26), block(280, 190, 130, 26)],
      mirror: { x: 810, y0: 150, y1: 310, helps: true, break: { at: 358, warn: 0.7 } },
      hint: 'This glass will not last.'
    }), 825)
  ]),

  level({
    id: 28, title: 'Looking Glass',
    hint: 'The floor is not always below you.'
  }, [
    // 1. the gravity flip alone: cross on the ceiling, no trap
    screen('bridge', {
      gap: [240, 740], light: [290, 112], zone: { x: 130, y: 26, w: 700, h: 118 },
      blocks: [block(340, 212, 90, 26), block(490, 216, 130, 26)],
      ceil: true,
      hint: 'Upside down. The shadow still has to be under your feet.'
    }),
    // 2. reversed controls and a Faller
    screen('bridge', {
      gap: [260, 710], light: [280, 86], zone: { x: 130, y: 26, w: 700, h: 138 },
      blocks: [block(270, 284, 130, 26), block(460, 284, 140, 26)],
      ceil: true, flip: { x: true },
      traps: [faller(1, 395, 0.7, 310)],
      hint: 'Silver frame and a cracked block.'
    }),
    // 3. a helping reflection and a Ghost
    screen('bridge', {
      gap: [300, 730], light: [600, 60], zone: { x: 370, y: 26, w: 400, h: 130 },
      blocks: [block(390, 256, 130, 26), block(550, 208, 180, 26), block(660, 192, 120, 26)],
      ceil: true,
      traps: [ghost(1, { at: 380, warn: 0.7 })],
      mirror: { x: 810, y0: 190, y1: 260, helps: true },
      hint: 'The reflection helps. Not every block is real.'
    }),
    // 4. a shy stone under reversed controls
    screen('bridge', {
      gap: [280, 740], light: [380, 78], zone: { x: 130, y: 26, w: 700, h: 114 },
      blocks: [stone(260, 256, 150, 26), block(540, 202, 100, 26)],
      ceil: true, flip: { x: true },
      hint: 'The stone is shy, and your hand is turned around.'
    }),
    // 5. the turning mirror alone, on the floor again
    withExit(screen('bridge', {
      gap: [310, 670], light: [460, 84], zone: { x: 380, y: 26, w: 340, h: 128 },
      blocks: [block(380, 242, 240, 26), block(610, 182, 160, 26)],
      mirror: { x: 810, y0: 160, y1: 300, turn: { amp: 22, period: 6 } },
      hint: 'The mirror turns. Watch where its light sweeps.'
    }), 825)
  ]),

  level({
    id: 29, title: 'Double Cross',
    hint: 'Do not trust the frame.'
  }, [
    // 1. a silver frame, but the controls are normal
    screen('bridge', {
      gap: [260, 740], light: [380, 84], zone: { x: 130, y: 26, w: 700, h: 138 },
      blocks: [block(290, 262, 100, 26), block(480, 250, 210, 26)],
      frame: true,
      traps: [faller(1, 435, 0.7, 340)],
      hint: 'A silver frame. Is your hand really turned?'
    }),
    // 2. no frame, but the controls reverse after the sound cue
    screen('bridge', {
      gap: [270, 680], light: [240, 92], zone: { x: 130, y: 26, w: 700, h: 130 },
      blocks: [block(310, 226, 120, 26), block(440, 238, 210, 26), block(560, 252, 70, 26)],
      flip: { x: true, from: 345 },
      hint: 'No frame here. Listen.'
    }),
    // 3. your own shadow is hollow; the reflected one holds
    screen('bridge', {
      gap: [330, 650], light: [620, 82], zone: { x: 510, y: 26, w: 260, h: 126 },
      blocks: [block(450, 196, 210, 26), block(600, 260, 170, 26)],
      mirror: { x: 810, y0: 150, y1: 310, helps: true },
      hollow: true,
      hint: 'Your own shadow is hollow. The reflected one holds.'
    }),
    // 4. a moth whose pull turns round inside the mirror zone
    withExit(screen('bridge', {
      gap: [250, 660], light: [220, 80], zone: { x: 130, y: 26, w: 700, h: 140 },
      blocks: [block(350, 248, 130, 26), block(450, 230, 190, 26)],
      moths: [moth({ at: 450, dir: 'left', speed: 90, mirrorAt: 360 })],
      hint: 'Past the silver glass, the moth pulls the other way.'
    }), 825)
  ]),

  level({
    id: 30, title: 'The Reflection',
    hint: 'Your own reflection. Make it build your bridge.'
  }, [
    // 1. the twin copies your light in reverse, after a silver flash
    screen('bridge', {
      gap: [270, 660], light: [470, 88], zone: { x: 130, y: 26, w: 700, h: 118 },
      blocks: [block(280, 250, 210, 26), block(510, 192, 150, 26), block(560, 288, 110, 26)],
      twin: { x: 510, at: 340, warn: 0.7, spread: 40 },
      boss: { x: 860, y: 90, kind: 'reflection' },
      hint: 'After the silver flash it copies your light, backwards.'
    }),
    // 2. it walks above you: both walkers need the shadow
    screen('bridge', {
      gap: [320, 650], light: [440, 80], zone: { x: 130, y: 26, w: 700, h: 102 },
      blocks: [block(300, 212, 100, 26), block(580, 260, 130, 26)],
      upper: { y: 325 },
      boss: { x: 860, y: 90, kind: 'reflection' },
      hint: 'It walks above you. Keep the shadow under both.'
    }),
    // 3. it holds up a mirror, and one of your blocks is a Ghost
    screen('bridge', {
      gap: [300, 680], light: [610, 76], zone: { x: 370, y: 26, w: 400, h: 128 },
      blocks: [block(290, 226, 90, 26), block(460, 190, 210, 26), block(610, 214, 90, 26)],
      traps: [ghost(1, { at: 310, warn: 0.7 })],
      mirror: { x: 810, y0: 140, y1: 280, helps: true },
      boss: { x: 860, y: 90, kind: 'reflection' },
      hint: 'It holds up a mirror. One block is not there to stay.'
    }),
    // 4. it attacks your blocks, pointing first; its own body casts a shadow, and its mirror helps
    withExit(screen('bridge', {
      gap: [320, 730], light: [340, 104], zone: { x: 130, y: 26, w: 650, h: 128 },
      blocks: [block(280, 234, 140, 26), block(500, 210, 130, 26), { ...slider(420, 224, 140, 30, 420, 560), twinBody: true }],
      traps: [ghost(0, { at: 323, warn: 0.7 }), faller(1, 480, 0.7, 300)],
      mirror: { x: 810, y0: 160, y1: 300, helps: true },
      boss: { x: 860, y: 90, kind: 'reflection' },
      hint: 'It points before it strikes. Lead it to its mirror and cross its shadow.'
    }), 825)
  ])
,

  /* =====================================================================
   * CHAPTER 7: LIVING DARK
   * ===================================================================== */

  // 31. Teeth: the Biter alone, then stretched away from the feet, then two in turn, then one that wakes late.
  level({
    id: 31, title: 'Teeth',
    hint: 'Two dim eyes. The patch under them bites.'
  }, [
    // 1. one Biter on a slow cycle
    screen('bridge', {
      gap: [280, 680], light: [430, 70],
      blocks: [block(340, 250, 280, 28)],
      traps: [{ kind: 'biter', block: 0, bx: 60, bw: 140, at: 290, warn: 0.6, shut: 1.2, period: 2.4 }]
    }),
    // 2. stretch the patch away from your feet
    screen('bridge', {
      gap: [250, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
      blocks: [block(330, 240, 300, 28)],
      traps: [{ kind: 'biter', block: 0, bx: 60, bw: 100, at: 280, warn: 0.6, shut: 1.0, period: 2.2 }]
    }),
    // 3. two Biters in turn
    screen('bridge', {
      gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
      blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)],
      traps: [
        { kind: 'biter', block: 0, bx: 70, bw: 100, at: 250, warn: 0.6, shut: 0.9, period: 1.7 },
        { kind: 'biter', block: 1, bx: 80, bw: 100, at: 400, warn: 0.6, shut: 0.9, period: 1.7 }
      ]
    }),
    // 4. it wakes only when stepped near
    withExit(screen('bridge', {
      gap: [250, 690], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
      blocks: [block(320, 245, 230, 28), block(580, 230, 110, 26)],
      traps: [{ kind: 'biter', block: 0, bx: 130, bw: 90, at: 390, warn: 0.6, shut: 1.0, period: 1.8 }]
    }), 825)
  ]),

  // 32. Feed It: jam it, distract it, do not trust a Ghost to feed it, choose what to spend.
  level({
    id: 32, title: 'Feed It',
    hint: 'A full mouth cannot bite.'
  }, [
    // 1. a falling stone jams it
    screen('bridge', {
      gap: [280, 680], light: [430, 70],
      blocks: [block(340, 250, 280, 28), block(400, 150, 60, 26)],
      traps: [
        {kind: 'faller', block: 1, at: 520, warn: 0.6, rest: 224},
        {kind: 'biter', block: 0, bx: 60, bw: 140, at: 290, warn: 0.6, shut: 1.2, period: 2.4, jam: 0}
      ]
    }),
    // 2. a moth distracts one
    screen('bridge', {
      gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
      blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)],
      traps: [
        {kind: 'biter', block: 0, bx: 70, bw: 100, at: 250, warn: 0.6, shut: 0.9, period: 1.7, lull: {from: 300, to: 450}},
        {kind: 'biter', block: 1, bx: 80, bw: 100, at: 400, warn: 0.6, shut: 0.9, period: 1.7}
      ]
    }),
    // 3. a Ghost does not feed it
    screen('bridge', {
      gap: [280, 680], light: [430, 70],
      blocks: [block(340, 250, 280, 28), block(400, 150, 60, 26), block(500, 120, 60, 26)],
      traps: [
        {kind: 'faller', block: 1, at: 480, warn: 0.6, rest: 224},
        {kind: 'faller', block: 2, at: 520, warn: 0.6, rest: 224},
        {kind: 'ghost', block: 1},
        {kind: 'biter', block: 0, bx: 60, bw: 140, at: 290, warn: 0.6, shut: 1.2, period: 2.4, jam: 0}
      ]
    }),
    // 4. one stone to spend
    withExit(screen('bridge', {
      gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
      blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26), block(390, 140, 60, 26)],
      traps: [
        {kind: 'faller', block: 2, at: 420, warn: 0.6, rest: 214},
        {kind: 'biter', block: 0, bx: 70, bw: 100, at: 250, warn: 0.6, shut: 0.9, period: 1.7, jam: 0},
        {kind: 'biter', block: 1, bx: 80, bw: 100, at: 400, warn: 0.6, shut: 0.9, period: 1.7}
      ]
    }), 825)
  ]),
  level({
    id: 33, title: 'Night Garden',
    hint: 'Your light tires. Lanterns wake it.'
  }, [SHRINK_INTRO, DOZE, MIRROR_BITER, withExit(THREE_BITERS, 825)]),
  level({
    id: 34, title: 'Good Dog',
    hint: 'Not every mouth means to eat you.'
  }, [YAWN, CARRY, SPIT, withExit(PLAIN, 825)]),
  level({
    id: 35, title: 'The Belly'
  }, [BREATHE, MOUTH_WET, TEETH, withExit(SNEEZE_RIDE, 825)])
];


// Chapter 8 (levels 36-40) is built in drafts/chapter8.js; registered here once its routes were saved.
// Chapter 9 (levels 41-45) likewise, from drafts/chapter9.js.
// Chapter 10 (46-48 so far) likewise, from drafts/chapter10.js.
/** Every level's own screens (hardened ones in place), before any fixall screens are added: the probe variants start from these. */
export const BASE_SCREENS = Object.fromEntries([...BASE_LEVELS, ...DRAFT_LEVELS, ...CHAPTER9, ...CHAPTER10].map((l) => [l.id, l.screens.map((s, i) => HARDENED[`${l.id}.${i + 1}`] ?? s)]));
export const LEVELS = [...BASE_LEVELS, ...DRAFT_LEVELS, ...CHAPTER9, ...CHAPTER10].map((l) => ({
  ...l,
  screens: (ADDED[l.id] || ((x) => x))(BASE_SCREENS[l.id])
}));

export default LEVELS;
