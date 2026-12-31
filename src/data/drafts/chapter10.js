/* Chapter 10, Devil's Bridge: levels 46-50 (registered in levels.js, routes saved).
 * No hints on purpose: the project owner writes them. Screens reuse proven layouts where one exists.
 * 46.5 and 47.1-47.5 are new mixes of proven parts and are untuned guesses until Verify has measured them. */
import { CONFIG } from '../../config.js';
import { block, faller, ghost, hurl, lamp, level, moth, screen, slider, stone, withExit } from '../sections.js';
import { unit } from './chapter9.js';

const ZONE = { x: 130, y: 26, w: 700, h: 130 };
const LONG = { gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)] };
const bridge = (params, extra = {}) => ({ ...screen('bridge', params), ...extra });
const plus = (...more) => [...LONG.blocks, ...more];
const biter = (b, bx, at) => ({ kind: 'biter', block: b, bx, bw: 100, at, warn: 0.6, shut: 0.9, period: 1.7 });
/** The usual pair of mouths on the two long blocks. */
const MOUTHS = [biter(0, 70, 250), biter(1, 80, 400)];

/* 46 "Old Friends": one trap per screen, then all four in one gap. */
const L46 = level({ id: 46, title: 'Old Friends' }, [
  // 1. Faller
  bridge({ gap: [230, 730], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 94 },
    blocks: [block(280, 242, 130, 26), block(430, 242, 130, 26), block(580, 242, 130, 26)],
    traps: [faller(0, 225), faller(1, 335), faller(2, 445)] }),
  // 2. Ghost
  bridge({ gap: [250, 710], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: 102 },
    blocks: [block(250, 253, 150, 26), block(410, 207, 130, 26), block(630, 205, 110, 26)],
    traps: [ghost(0, { at: 285 }), faller(1, 355, 0.9, 284), ghost(2, { at: 480 })] }),
  // 3. Second lamp
  bridge({ gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 710, h: 110 },
    blocks: [block(330, 240, 360, 26), slider(700, 190, 150, 24, 600, 750)],
    lamps: [lamp(500, 44, { spread: 60 }), lamp(860, 50, { aim: 135, spread: 40, at: 380 })] }),
  // 4. Shy stone
  bridge({ gap: [260, 700], light: [215, 112], zone: { x: 130, y: 26, w: 740, h: 110 },
    blocks: [stone(230, 272, 170, 26), stone(440, 200, 170, 26)] }),
  // extra steps before the finale: a halting wall, two Biters in rhythm, a sprint past a Ghost
  unit(42, 4),
  bridge({ ...LONG, traps: [{ ...biter(0, 70, 250), period: 2.4 }, { ...biter(1, 80, 400), period: 2.4 }] }),
  unit(41, 4),
  // all four in one gap
  withExit(bridge({ gap: LONG.gap, light: LONG.light, zone: ZONE,
    blocks: [stone(300, 240, 210, 26, { min: 250, max: 360 }), block(500, 225, 200, 26), block(430, 130, 90, 24), block(600, 150, 60, 26)],
    traps: [ghost(2), faller(3, 420, 0.6, 199)],
    lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })] }), 825)
]);

/* 47 "Bad Company": two traps at once, then three one after another. */
const L47 = level({ id: 47, title: 'Bad Company' }, [
  // 1. Moth and Biter
  bridge({ ...LONG, traps: [biter(0, 70, 250)], moths: [moth({ at: 430, dir: 'up', speed: 100 })] }),
  // 2. Mirror and Shy stone
  bridge({ gap: LONG.gap, light: LONG.light, zone: { x: 130, y: 26, w: 650, h: 130 },
    blocks: [stone(300, 240, 210, 26, { min: 250, max: 360 }), block(500, 225, 200, 26)],
    mirror: { x: 810, y0: 150, y1: 310, helps: true }, traps: [biter(0, 70, 250)] }),
  // 3. Blackout and second lamp
  bridge({ ...LONG, lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })] }, { dark: [{ from: 380, to: 540 }] }),
  // 4. Dawn wall and Ghost
  bridge({ ...LONG, blocks: plus(block(430, 140, 90, 26)), traps: [ghost(1, { at: 330, warn: 0.9 }), ...MOUTHS] },
    { dawn: [{ from: 240 - CONFIG.SPAWN_MARGIN - 140, speed: 70, delay: 1.5 }] }),
  // extra steps: a wall that retreats, a painted wall with a Faller, a wall that pauses
  unit(44, 2),
  unit(44, 4),
  unit(44, 1),
  // three traps, one after another: a drop, then a fade, then a mouth
  withExit(bridge({ ...LONG, blocks: plus(block(390, 140, 60, 26), block(430, 100, 90, 24)),
    traps: [faller(2, 330, 0.6, 214), ghost(1, { at: 390, warn: 0.9 }), biter(0, 70, 520)] }), 825)
]);

/* 48 "Everything You Learned Is Wrong": registered; every number is an untuned guess until Verify has measured it.
 * Twin lamps on screens 1, 2, 4 and 5. Screen 3 has one lamp: the solver cannot plan twin lamps with a moth. */
const TWIN = { twinLight: { x: 660, y: 90 } };
const SLAB = { gap: [280, 680], light: [215, 112], zone: { x: 130, y: 26, w: 700, h: 110 } };
const L48 = level({ id: 48, title: 'Everything You Learned Is Wrong' }, [
  // 1. the level 1 layout, but the plain block falls
  bridge({ ...SLAB, blocks: [block(350, 250, 260, 28), block(520, 180, 110, 24)], traps: [faller(0, 330, 1.0)] }, TWIN),
  // 2. the cracked block holds; the clean one falls
  bridge({ ...LONG, blocks: [{ ...block(300, 240, 210, 26), cracked: true }, block(500, 225, 200, 26)],
    traps: [faller(1, 360, 0.9, undefined, false)] }, TWIN),
  // 3. the moth helps: it carries the light the way it has to go
  bridge({ ...LONG, moths: [moth({ at: 420, dir: 'right', speed: 70, stay: 1.6 })] }),
  // 4. the Biter only yawns; waiting on the ledge is what kills
  bridge({ ...LONG, traps: [{ ...biter(0, 70, 250), yawn: true }] },
    { ...TWIN, dawn: [{ from: 240 - CONFIG.SPAWN_MARGIN - 140, speed: 70, delay: 1.5 }] }),
  // extra steps: everything learned before, one more time
  unit(45, 1),
  unit(45, 2),
  unit(41, 3),
  unit(44, 2),
  unit(41, 4),
  // the door is behind the start
  withExit(bridge({ ...LONG, blocks: plus(block(430, 140, 90, 26)), traps: [faller(2, 330, 1.0, 214)] },
    { ...TWIN, doorBehind: true }), 150)
]);

/* 49 "Last Breath": registered; every number is an untuned guess until Verify has measured it. */
const HERD = { gap: [240, 720], light: [215, 100], zone: { x: 130, y: 26, w: 740, h: 110 }, blocks: [stone(330, 248, 220, 26, { max: 500 })] };
const L49 = level({ id: 49, title: 'Last Breath' }, [
  // 1. a steady rhythm of two Biters, long open time
  bridge({ ...LONG, traps: [{ ...biter(0, 70, 250), period: 2.4 }, { ...biter(1, 80, 400), period: 2.4 }] }),
  // 2. herding a shy stone under a blinking lamp
  bridge({ ...HERD, lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })] }),
  // 3. mirrored chase: a helping mirror ahead, the wall behind
  bridge({ gap: LONG.gap, light: LONG.light, zone: { x: 130, y: 26, w: 650, h: 130 }, blocks: LONG.blocks,
    mirror: { x: 810, y0: 150, y1: 310, helps: true }, traps: MOUTHS }, { dawn: [{ from: 240 - CONFIG.SPAWN_MARGIN - 140, speed: 70, delay: 1.5 }] }),
  // 4. blackout: place the light, then cross from memory
  bridge({ ...LONG, traps: MOUTHS }, { dark: [{ from: 380, to: 560 }] }),
  // 5. two Moths and a Faller
  bridge({ ...LONG, blocks: plus(block(390, 140, 60, 26)), traps: [faller(2, 330, 0.6, 214)],
    moths: [moth({ at: 420, dir: 'right', speed: 70 }), moth({ at: 560, dir: 'upright', speed: 45 })] }),
  // extra steps: a wall from the front, a wall from behind
  unit(43, 2),
  unit(41, 1),
  // quiet: nothing happens
  withExit(bridge({ ...LONG }), 825)
]);

/* 50 "The Devil's Shadow": the boss, three phases with chase screens between them. The hardest level. */
const L50 = level({ id: 50, title: 'The Devil\'s Shadow' }, [
  // 1. it throws the blocks you need, then reverses your hand (raised hand, silver glint)
  bridge({ ...LONG, gap: [240, 640], blocks: plus(block(390, 140, 80, 26)), flip: { x: true, from: 520, glint: 1.0 },
    traps: [hurl(1, 230, { x: 820, y: 70 }), hurl(2, 230, { x: 820, y: 70 }), biter(0, 70, 250)] }),
  unit(41, 1),
  unit(42, 4),
  // 2. the light goes out while the wall comes on; its eyes and the layout you saw are what is left
  bridge({ ...LONG, blocks: plus({ ...block(730, 160, 60, 120), figure: true }), traps: MOUTHS },
    { dark: [{ from: 380, to: 560 }], dawn: [{ from: 240 - CONFIG.SPAWN_MARGIN - 140, speed: 70, delay: 1.5 }] }),
  unit(44, 4),
  unit(41, 3),
  // 3. its light erases every shadow but its own: drag yours behind it
  withExit(bridge({ gap: [270, 500], light: [330, 90], blocks: [{ ...block(560, 150, 90, 200), figure: true }, block(320, 230, 120, 26)],
    lamps: [{ ...lamp(480, 60, { aim: 110, spread: 60 }), figure: true }] }), 825)
]);

/* levels.js registers these. Declared here, after every level in the list. */
export const DRAFT_LEVELS = [L46, L47, L48, L49, L50];

/* Kept apart from DRAFT_LEVELS, which levels.js registers. */
export const LATER_LEVELS = [];
