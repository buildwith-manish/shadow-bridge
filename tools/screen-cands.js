// Candidate screens for tools/screen-rates.js: { name: { level, screen, quick? } }. Diagnostics only, nothing ships from here.
// quick: 60 runs per bot and no solve or window check (exploration).
import { block, faller, ghost, hurl, lamp, moth, screen, stone } from '../src/data/sections.js';

const ZONE = { x: 130, y: 26, w: 700, h: 130 };
const LONG = { gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)] };
const br = (p, extra = {}) => ({ ...screen('bridge', p), ...extra });
const biter = (b, bx, at, o = {}) => ({ kind: 'biter', block: b, bx, bw: 100, at, warn: 0.6, shut: 0.9, period: 1.7, ...o });
const MOUTHS = [biter(0, 70, 250), biter(1, 80, 400)];
const wall = (speed = 70, delay = 1.5) => ({ dawn: [{ from: 88, speed, delay }] });
const TW = { twinLight: { x: 660, y: 90 } };
const PAIR = [block(280, 240, 130, 26), block(530, 240, 130, 26)];
const twin = (more = {}, extra = {}) => br({ gap: [240, 700], light: [330, 100], zone: ZONE, blocks: PAIR, ...more }, { ...TW, ...extra });
const FIG = (x, y, w, h, motion) => ({ ...block(x, y, w, h, motion), figure: true });
const flamp = (o = {}) => ({ ...lamp(480, 60, { aim: 90, spread: 60, ...o }), figure: true });
const sway = (amp, speed, phase = 0) => ({ axis: 'x', amp, speed, phase });

const C = {};
const add = (name, level, s) => { C[name] = { level, screen: s, quick: true }; };

// 48: twin lamps (neither lamp alone reaches both slabs)
add('T1', 48, twin());
add('T2', 48, twin({ traps: [biter(0, 15, 250)] }));
add('T3', 48, twin({ traps: [biter(0, 15, 250), biter(1, 15, 400)] }));
add('T4', 48, twin({ traps: [biter(1, 15, 400, { period: 2.4 })] }));
add('T5', 48, twin({ blocks: [...PAIR, block(470, 180, 90, 24)], traps: [faller(1, 330, 1.0, 284)] }));
add('T6', 48, twin({}, wall()));
add('T7', 48, twin({}, { dark: [{ from: 380, to: 540 }] }));
add('T8', 48, twin({ gap: [210, 740], blocks: [block(250, 245, 120, 26), block(560, 235, 120, 26)] }));
add('T9', 48, twin({ blocks: [block(280, 240, 130, 26), block(530, 240, 130, 26, sway(40, 1.5))] }));
add('T10', 48, twin({ traps: [ghost(1, { at: 300, warn: 0.9 })], blocks: [...PAIR, block(600, 150, 70, 24)] }));
add('T11', 48, twin({ blocks: [...PAIR, block(400, 150, 70, 24)], traps: [faller(0, 270, 0.9, 300)] }));
add('T12', 48, twin({ traps: [biter(0, 15, 250), biter(1, 15, 400)] }, wall(60, 3)));

// 50: the figure
add('F1', 50, br({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [FIG(420, 180, 90, 90, sway(110, 1.4))], lamps: [flamp()] }));
add('F2', 50, br({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [FIG(420, 190, 110, 100, sway(90, 2))], lamps: [flamp()] }));
add('F3', 50, br({ ...LONG, blocks: [...LONG.blocks, FIG(730, 160, 60, 120)], lamps: [flamp({ at: 330 })] }));
add('F4', 50, br({ ...LONG, blocks: [...LONG.blocks, FIG(430, 150, 90, 60)], lamps: [flamp({ at: 380 })] }));
add('F5', 50, br({ ...LONG, blocks: [...LONG.blocks, FIG(430, 150, 90, 60)], lamps: [flamp({ blink: { on: 1.2, off: 3.2 } })] }));
add('F6', 50, br({ ...LONG, blocks: [...LONG.blocks, FIG(430, 150, 90, 60, sway(100, 1.5))], lamps: [flamp({ spread: 30, blink: { on: 1.6, off: 2.4 } })] }));
add('F7', 50, br({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [FIG(400, 210, 150, 60, sway(100, 1.3))], lamps: [flamp()], traps: [biter(0, 25, 300)] }));
add('F8', 50, br({ ...LONG, blocks: [...LONG.blocks, FIG(730, 160, 60, 120)], traps: MOUTHS }, { dark: [{ from: 380, to: 560 }], ...wall() }));
add('F9', 50, br({ ...LONG, blocks: [...LONG.blocks, FIG(450, 130, 90, 50)], lamps: [flamp({ spread: 45, sweep: { amp: 30, period: 4, phase: 0 } })] }));
add('F10', 50, br({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [...LONG.blocks, FIG(430, 140, 80, 50)],
  traps: [hurl(0, 250, { x: 820, y: 70 }), hurl(1, 330, { x: 820, y: 70 })] }));
add('F11', 50, br({ ...LONG, gap: [240, 640], blocks: [...LONG.blocks, FIG(390, 140, 80, 26)], flip: { x: true, from: 420, glint: 1.0 },
  traps: [hurl(1, 280, { x: 820, y: 70 }), hurl(2, 280, { x: 820, y: 70 })] }));

// 46-47: old traps together
const plus = (...m) => [...LONG.blocks, ...m];
add('A1', 46, br({ ...LONG, traps: MOUTHS, blocks: plus(block(430, 140, 90, 26)) }, {}));
add('A2', 46, br({ ...LONG, blocks: plus(block(390, 140, 60, 26)), traps: [faller(2, 330, 0.6, 214), ghost(1, { at: 430, warn: 0.9 }), ...MOUTHS] }));
add('A3', 46, br({ ...LONG, blocks: [stone(300, 240, 210, 26, { min: 250, max: 360 }), block(500, 225, 200, 26)], traps: MOUTHS }));
add('A4', 46, br({ ...LONG, traps: MOUTHS }, wall()));
add('A5', 46, br({ ...LONG, traps: MOUTHS, lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })] }));
add('A6', 46, br({ ...LONG, traps: [biter(0, 70, 250, { period: 2.4 }), biter(1, 80, 400, { period: 2.4 })] }, { dark: [{ from: 380, to: 540 }] }));
add('A7', 46, br({ ...LONG, traps: [biter(0, 70, 250)] , blocks: plus(block(430, 140, 90, 26))}, wall()));

export const CANDS = C;
