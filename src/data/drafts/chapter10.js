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
const L46 = level({ id: 46, title: 'Old Friends' }, [
  // 1. two Biters
  bridge({ ...two(250, 700, 320, 110, [360, 255, 140], [520, 180, 200]), traps: pair() }),
  // 2. a Ghost fades while two Biters work
  bridge({ ...lay([230, 720], [350, 80], [block(310, 180, 200, 26), block(560, 230, 150, 26), block(440, 130, 80, 24)]),
    traps: [ghost(2, { at: 340, warn: 0.9 }), ...pair()] }),
  // 3. a blinking second lamp over two Biters
  bridge({ ...LONG, traps: MOUTHS, lamps: [lamp(860, 120, { aim: 140, spread: 30, ...BLINK })] }),
  // 4. and 5. two quick rounds with the Biters, on new ground
  bridge({ ...two(240, 690, 320, 90, [330, 265, 190], [540, 210, 160]), traps: pair({ bw: 70, period: 2.2 }) }),
  bridge({ ...two(230, 690, 340, 100, [255, 275, 180], [455, 230, 190]), traps: [biter(0, 30, 250, { period: 2 }), biter(1, 30, 400, { bw: 60 })] }),
  // a Ghost, a Faller and the blinking lamp in one gap (no moving stone: its timing-window check took 168 minutes)
  withExit(bridge({ gap: LONG.gap, light: LONG.light, zone: ZONE,
    blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26), block(430, 130, 90, 24), block(600, 150, 60, 26)],
    traps: [ghost(2), faller(3, 420, 0.6, 199)],
    lamps: [lamp(860, 120, { aim: 140, spread: 30, ...BLINK })] }), 825)
]);

/* 47 "Bad Company": two traps at once, then three one after another. */
const M3 = two(250, 720, 340, 90, [320, 205, 170], [550, 265, 180]);
const HELP = { zone: { x: 130, y: 26, w: 650, h: 130 }, mirror: { x: 810, y0: 150, y1: 310, helps: true } };
const L47 = level({ id: 47, title: 'Bad Company' }, [
  // 1. Moth and Biter
  bridge({ ...LONG, traps: [biter(0, 70, 250)], moths: [moth({ at: 430, dir: 'up', speed: 100 })] }),
  // 2. Mirror, Shy stone and two mouths
  bridge({ gap: LONG.gap, light: LONG.light, ...HELP,
    blocks: [stone(300, 240, 210, 26, { min: 250, max: 360 }), block(500, 225, 200, 26)], traps: MOUTHS }),
  // 3. a helping Mirror and two Biters on a high and a low block
  bridge({ ...M3, ...HELP, traps: [biter(0, 60, 250, { bw: 90 }), biter(1, 60, 400, { bw: 90 })] }),
  // 4. two mouths with a high block in the way
  bridge({ ...LONG, traps: MOUTHS, blocks: plus(block(430, 140, 90, 26)) }),
  // 5. two mouths, nothing else to hide behind
  bridge({ ...two(220, 680, 300, 100, [270, 225, 170], [475, 180, 190]), traps: pair({ bw: 116, shut: 1 }) }),
  // three traps, one after another: a drop, then a fade, then a mouth
  withExit(bridge({ ...LONG, blocks: plus(block(390, 140, 60, 26), block(430, 100, 90, 24)),
    traps: [faller(2, 330, 0.6, 214), ghost(1, { at: 390, warn: 0.9 }), biter(0, 70, 520)] }), 825)
]);

/* 48 "Everything You Learned Is Wrong": twin lamps on screens 2-6. No single light joins their two slabs, so the second
 * lamp has to be parked right and swapped to, and each lamp answers for its own mouths. */
const TWIN = { twinLight: { x: 660, y: 90 } };
const twins = (gx0, gx1, lx, a, b, m0, m1, extra = TWIN) => bridge({ ...two(gx0, gx1, lx, 100, a, b),
  traps: [biter(0, 0, 250, m0), biter(1, 0, 420, m1)] }, extra);
/** The second lamp starts where leaving it there is no use: it has to be carried over. */
const LAMP_AT = (x, y) => ({ twinLight: { x, y } });
const SHORT = { bw: 60, period: 2.4, shut: 0.6 };
const LONGER = { bw: 70, period: 2.4, shut: 0.9 };
const L48 = level({ id: 48, title: 'Everything You Learned Is Wrong' }, [
  // 1. one lamp first, a moth that lies the other way (it helps, so leave it alone) and one mouth
  bridge({ ...lay([230, 710], [330, 90], [block(295, 245, 150, 26), block(440, 190, 160, 26), block(590, 245, 100, 26)]),
    traps: [biter(0, 50, 250, { bw: 80, period: 2.4, shut: 0.6 })], moths: [moth({ at: 420, dir: 'right', speed: 70, stay: 1.6 })] }),
  twins(240, 720, 330, [290, 262, 110], [520, 205, 150], { ...LONGER, bx: 0 }, { ...LONGER, bx: 80 }, LAMP_AT(180, 60)),
  twins(240, 710, 330, [285, 195, 130], [545, 195, 130], SHORT, { ...SHORT, bx: 70 }, LAMP_AT(830, 150)),
  twins(250, 700, 340, [300, 200, 140], [520, 258, 120], { ...LONGER, bx: 0 }, { ...LONGER, bx: 50 }),
  twins(260, 720, 350, [305, 228, 120], [575, 215, 120], { bw: 70, period: 2.2, shut: 0.8 }, { bw: 70, period: 2.2, shut: 0.8, bx: 50 }),
  // the hardest pair: the mouths stay shut longer
  withExit(twins(240, 700, 330, [280, 240, 130], [530, 240, 130], { bw: 70, period: 2.4, shut: 0.8 }, { bw: 70, period: 2.4, shut: 0.8, bx: 60 }), 825)
]);

/* 49 "Last Breath": two mouths in a quick rhythm, in the dark (crossed from memory) or with a Ghost fading too. */
const DARK = { dark: [{ from: 380, to: 560 }] };
const ghosted = (l, traps) => ({ ...l, blocks: [...l.blocks, block(430, 120, 80, 24)], traps: [ghost(2, { at: 340, warn: 0.9 }), ...traps] });
const L49 = level({ id: 49, title: 'Last Breath' }, [
  bridge({ ...two(250, 710, 350, 90, [330, 180, 180], [540, 255, 170]), traps: pair({ bw: 90, period: 2 }) }, { dark: [{ from: 390, to: 560 }] }),
  // two Moths, a Faller and a mouth
  bridge({ ...LONG, blocks: plus(block(390, 140, 60, 26)), traps: [faller(2, 330, 0.6, 214), biter(0, 70, 250, { bw: 50, period: 2.4, shut: 0.6 })],
    moths: [moth({ at: 420, dir: 'right', speed: 70 }), moth({ at: 560, dir: 'upright', speed: 45 })] }),
  bridge({ ...two(240, 700, 320, 90, [285, 215, 250], [575, 195, 140]), traps: [biter(0, 20, 250), biter(1, 20, 400, { bw: 80 })] }, DARK),
  bridge({ ...two(240, 690, 320, 90, [330, 265, 190], [540, 210, 160]), traps: [biter(0, 30, 250, { bw: 70, period: 2.2 }), biter(1, 30, 400, { bw: 85, period: 2.2 })] }, DARK),
  bridge(ghosted(two(260, 720, 350, 90, [300, 195, 160], [500, 245, 210]), pair({ bw: 82, period: 2 }))),
  withExit(bridge(ghosted(two(230, 690, 340, 100, [255, 275, 180], [455, 230, 190]), pair({ bw: 70, period: 2.2 }))), 825)
]);

/* 50 "The Devil's Shadow": the boss. The figure is in every screen: it throws your blocks, comes through the dark,
 * and its light erases every shadow but its own, which sways as it does. */
const FIG = (x, y, w, h, motion = null) => ({ ...block(x, y, w, h, motion), figure: true });
const ITS_LIGHT = (o = {}) => ({ ...lamp(480, 60, { aim: 90, spread: 60, ...o }), figure: true });
const sway = (amp, speed) => ({ axis: 'x', amp, speed, phase: 0 });
/** The figure's own light is on all the way: only its swaying shadow holds. */
const itsShadow = (blk, gap = [240, 700], light = [330, 90]) => bridge({ gap, light, zone: ZONE, blocks: [blk], lamps: [ITS_LIGHT()] });
const L50 = level({ id: 50, title: 'The Devil\'s Shadow' }, [
  // 1. it throws the blocks you need, then reverses your hand (raised hand, silver glint)
  bridge({ ...LONG, gap: [240, 640], blocks: plus(block(390, 140, 80, 26)), flip: { x: true, from: 520, glint: 1.0 },
    traps: [hurl(1, 230, { x: 820, y: 70 }), hurl(2, 230, { x: 820, y: 70 }), biter(0, 70, 250, { bw: 60, period: 2.4, shut: 0.6 })] }),
  // 2. its light: a low, wide figure sways
  itsShadow(FIG(410, 215, 150, 60, sway(100, 2.2)), [250, 720], [340, 90]),
  // 3. its light comes on while you are on the way
  bridge({ ...two(220, 680, 340, 90, [270, 225, 170], [475, 180, 190]), blocks: [FIG(270, 225, 170, 26), block(475, 180, 190, 26)],
    traps: [biter(1, 30, 420, { bw: 110 })], lamps: [ITS_LIGHT({ spread: 40, at: 360 })] }),
  // 4. the light goes out while the wall comes on; its eyes and the layout you saw are what is left
  bridge({ ...LONG, blocks: plus(FIG(730, 160, 60, 120)), traps: MOUTHS.map((t) => ({ ...t, bw: 90, shut: 1 })) },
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
