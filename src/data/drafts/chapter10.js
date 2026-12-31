/* Chapter 10, Devil's Bridge: levels 46-50 (registered in levels.js, routes saved).
 * No hints on purpose: the project owner writes them. No screen is copied from another level, at most six screens a
 * level, and each level's own trick is what makes it hard (docs/progress/chapter10-dedupe.md). */
import { CONFIG } from '../../config.js';
import { block, faller, ghost, hurl, lamp, level, moth, screen, stone, withExit } from '../sections.js';

const ZONE = { x: 130, y: 26, w: 700, h: 130 };
const LONG = { gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)] };
const bridge = (params, extra = {}) => ({ ...screen('bridge', params), ...extra });
const lay = (gap, light, blocks) => ({ gap, light, zone: ZONE, blocks });
const two = (gx0, gx1, lx, ly, a, b) => lay([gx0, gx1], [lx, ly], [block(a[0], a[1], a[2], 26), block(b[0], b[1], b[2], 26)]);
const plus = (...more) => [...LONG.blocks, ...more];
const biter = (b, bx, at, o = {}) => ({ kind: 'biter', block: b, bx, bw: 100, at, warn: 0.6, shut: 0.9, period: 1.7, ...o });
/** The usual pair of mouths on the two long blocks. */
const MOUTHS = [biter(0, 70, 250), biter(1, 80, 400)];
/** Two mouths at the same place on each block. */
const pair = (o = {}) => [biter(0, 30, 250, o), biter(1, 30, 400, o)];
const BLINK = { blink: { on: 1.2, off: 3.2 } };

/* 46 "Old Friends": the old traps come back together. */
const R9 = two(250, 700, 320, 110, [360, 255, 140], [520, 180, 200]);
const R10 = two(230, 720, 350, 80, [310, 180, 200], [560, 230, 150]);
const L46 = level({ id: 46, title: 'Old Friends' }, [
  // 1. two Biters
  bridge({ ...R9, traps: pair() }),
  // 2. a Ghost fades while two Biters work
  bridge({ ...R10, blocks: [...R10.blocks, block(440, 130, 80, 24)], traps: [ghost(2, { at: 340, warn: 0.9 }), ...pair()] }),
  // 3. a blinking second lamp over two Biters
  bridge({ ...two(250, 690, 360, 100, [345, 270, 150], [530, 205, 190]), traps: [biter(0, 0, 250), biter(1, 0, 400)],
    lamps: [lamp(860, 120, { aim: 140, spread: 30, ...BLINK })] }),
  // 4. the other Ghost, on the other bridge
  bridge({ ...R9, blocks: [...R9.blocks, block(440, 130, 80, 24)], traps: [ghost(2, { at: 340, warn: 0.9 }), ...pair()] }),
  // 5. a quick pair of mouths, one narrow
  bridge({ ...two(230, 690, 340, 100, [255, 275, 180], [455, 230, 190]), traps: [biter(0, 30, 250, { period: 2 }), biter(1, 30, 400, { bw: 60 })] }),
  // all four in one gap
  withExit(bridge({ gap: LONG.gap, light: LONG.light, zone: ZONE,
    blocks: [stone(300, 240, 210, 26, { min: 250, max: 360 }), block(500, 225, 200, 26), block(430, 130, 90, 24), block(600, 150, 60, 26)],
    traps: [ghost(2), faller(3, 420, 0.6, 199)],
    lamps: [lamp(860, 120, { aim: 140, spread: 30, ...BLINK })] }), 825)
]);

/* 47 "Bad Company": two traps at once, then three one after another. */
const M3 = two(250, 720, 340, 90, [320, 205, 170], [550, 265, 180]);
const L47 = level({ id: 47, title: 'Bad Company' }, [
  // 1. Moth and Biter
  bridge({ ...LONG, traps: [biter(0, 70, 250)], moths: [moth({ at: 430, dir: 'up', speed: 100 })] }),
  // 2. Mirror, Shy stone and two mouths
  bridge({ gap: LONG.gap, light: LONG.light, zone: { x: 130, y: 26, w: 650, h: 130 },
    blocks: [stone(300, 240, 210, 26, { min: 250, max: 360 }), block(500, 225, 200, 26)],
    mirror: { x: 810, y0: 150, y1: 310, helps: true }, traps: MOUTHS }),
  // 3. a helping Mirror and two Biters on a low and a high block
  bridge({ ...M3, zone: { x: 130, y: 26, w: 650, h: 130 }, mirror: { x: 810, y0: 150, y1: 310, helps: true },
    traps: [biter(0, 60, 250), biter(1, 60, 400)] }),
  // 4. two mouths with a high block in the way
  bridge({ ...LONG, traps: MOUTHS, blocks: plus(block(430, 140, 90, 26)) }),
  // 5. a wide block and a short one
  bridge({ ...lay([240, 700], [320, 90], [block(285, 215, 250, 26), block(575, 195, 140, 26)]), traps: [biter(0, 20, 250), biter(1, 20, 400, { bw: 80 })] }),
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

/* 50 "The Devil's Shadow": the boss. The figure is in every screen: it throws your blocks, comes through the dark,
 * and its light erases every shadow but its own, which sways as it does. */
const FIG = (x, y, w, h, motion = null) => ({ ...block(x, y, w, h, motion), figure: true });
const ITS_LIGHT = (o = {}) => ({ ...lamp(480, 60, { aim: 90, spread: 60, ...o }), figure: true });
const sway = (amp, speed) => ({ axis: 'x', amp, speed, phase: 0 });
/** The figure's own light is on all the way: only its swaying shadow holds. */
const itsShadow = (blk, gap = [240, 700], light = [330, 90]) => bridge({ gap, light, zone: ZONE, blocks: [blk], lamps: [ITS_LIGHT()] });
const L50 = level({ id: 50, title: 'The Devil\'s Shadow' }, [
  // 1. it throws the blocks you need
  bridge({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [...LONG.blocks, FIG(430, 140, 80, 50)],
    traps: [hurl(0, 250, { x: 820, y: 70 }), hurl(1, 330, { x: 820, y: 70 })] }),
  // 2. its light: a low, wide figure sways
  itsShadow(FIG(410, 215, 150, 60, sway(100, 2.2)), [250, 720], [340, 90]),
  // 3. its light comes on while you are on the way
  bridge({ ...two(220, 680, 340, 90, [270, 225, 170], [475, 180, 190]), blocks: [FIG(270, 225, 170, 26), block(475, 180, 190, 26)],
    traps: [biter(1, 30, 420)], lamps: [ITS_LIGHT({ spread: 40, at: 360 })] }),
  // 4. the light goes out while the wall comes on; its eyes and the layout you saw are what is left
  bridge({ ...LONG, blocks: plus(FIG(730, 160, 60, 120)), traps: MOUTHS },
    { dark: [{ from: 380, to: 560 }], dawn: [{ from: 240 - CONFIG.SPAWN_MARGIN - 140, speed: 70, delay: 1.5 }] }),
  // 5. it stands tall and sways
  itsShadow(FIG(430, 165, 90, 130, sway(95, 2.1)), [230, 690], [320, 90]),
  // the last one: big, and it never stands still
  withExit(itsShadow(FIG(420, 190, 130, 100, sway(110, 2))), 825)
]);

/* levels.js registers these. Declared here, after every level in the list. */
export const DRAFT_LEVELS = [L46, L47, L48, L49, L50];

/* Kept apart from DRAFT_LEVELS, which levels.js registers. */
export const LATER_LEVELS = [];
