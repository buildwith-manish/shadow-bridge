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
const DARK9 = () => ({ dark: [{ from: 380, to: 560 }] });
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

// ---- wave 2
const sw = (b, amp, speed, phase = 0) => ({ ...b, motion: sway(amp, speed, phase) });
// twin lamps with shadows that move: both lamps have to be worked during the walk
add('U1', 48, twin({ blocks: [sw(PAIR[0], 50, 1.5), sw(PAIR[1], 50, 1.5, 3.14)] }));
add('U2', 48, twin({ blocks: [sw(PAIR[0], 80, 1.6), sw(PAIR[1], 80, 1.6, 1.6)] }));
add('U3', 48, twin({ blocks: [sw(PAIR[0], 60, 2.2), PAIR[1]] }));
add('U4', 48, twin({ blocks: [sw(PAIR[0], 110, 1.6), sw(PAIR[1], 110, 1.6, 3.14)] }));
add('U5', 48, twin({ blocks: [block(280, 240, 100, 26), block(550, 240, 100, 26)], traps: [biter(0, 0, 250), biter(1, 0, 420)] }));
add('U6', 48, twin({ blocks: [sw(PAIR[0], 60, 1.8), sw(PAIR[1], 60, 1.8, 3.14)] }, wall(60, 2.5)));
add('U7', 48, twin({ blocks: [sw(PAIR[0], 60, 1.8), sw(PAIR[1], 60, 1.8, 3.14)] }, { dark: [{ from: 380, to: 540 }] }));
add('U8', 48, twin({ blocks: [...PAIR, block(420, 160, 80, 24)], traps: [faller(0, 260, 0.6, 300), faller(1, 400, 0.6, 300)] }));
// the figure swaying under its own light
const fig = (x, y, w, h, amp, speed, more = {}, extra = {}) => br({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [FIG(x, y, w, h, sway(amp, speed))], lamps: [flamp()], ...more }, extra);
add('G1', 50, fig(420, 190, 110, 100, 60, 2));
add('G2', 50, fig(420, 190, 110, 100, 90, 1.5));
add('G3', 50, fig(420, 190, 110, 100, 75, 1.8));
add('G4', 50, fig(420, 190, 100, 90, 90, 2));
add('G5', 50, fig(420, 180, 130, 100, 110, 2));
add('G6', 50, fig(420, 200, 120, 90, 80, 2.4));
add('G7', 50, fig(420, 190, 110, 100, 90, 2, { lamps: [flamp({ at: 360 })], blocks: [FIG(420, 190, 110, 100, sway(90, 2)), block(270, 250, 120, 26)] }));
add('G8', 50, fig(420, 190, 110, 100, 90, 2, { gap: [260, 620] }));
// new layouts, two mouths each (none of them matches an older screen's blocks)
const lay = (gap, light, blocks) => ({ gap, light, zone: ZONE, blocks });
const M2 = lay([230, 710], [300, 80], [block(285, 262, 180, 26), block(455, 185, 170, 26)]);
const M3 = lay([250, 720], [340, 90], [block(320, 205, 170, 26), block(550, 265, 180, 26)]);
const M4 = lay([240, 720], [320, 90], [block(255, 250, 150, 26), block(420, 190, 140, 26), block(585, 245, 140, 26)]);
const M5 = lay([240, 700], [320, 90], [block(285, 215, 250, 26), block(575, 195, 140, 26)]);
const m2 = [biter(0, 60, 250), biter(1, 60, 400)];
for (const [n, l] of [['2', M2], ['3', M3], ['4', M4], ['5', M5]]) {
  add(`M${n}`, 47, br({ ...l, traps: m2 }));
  add(`M${n}w`, 47, br({ ...l, traps: m2 }, wall()));
  add(`M${n}b`, 46, br({ ...l, traps: m2, lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })] }));
  add(`M${n}d`, 49, br({ ...l, traps: m2 }, { dark: [{ from: 380, to: 560 }] }));
}

// ---- wave 3
// twin lamps on slabs no single lamp can join, with traps that each make you plan the pair again
const HI = block(420, 165, 80, 24);
add('V1', 48, twin({ blocks: [...PAIR, HI], traps: [faller(1, 330, 0.8, 300), biter(0, 0, 250, { bw: 70, period: 2.4 })] }));
add('V2', 48, twin({ blocks: [...PAIR, HI], traps: [biter(0, 0, 250, { bw: 60, period: 2.4, shut: 0.6 }), biter(1, 60, 420, { bw: 60, period: 2.4, shut: 0.6 })] }));
add('V3', 48, twin({ blocks: [...PAIR, HI], traps: [faller(0, 280, 0.7, 300), ghost(1, { at: 420, warn: 0.8 })] }));
add('V4', 48, twin({ blocks: [...PAIR, HI], traps: [ghost(0, { at: 330, warn: 0.8 }), faller(1, 420, 0.7, 300), biter(2, 0, 250, { bw: 80 })] }));
add('V5', 48, twin({ traps: [biter(0, 0, 250, { bw: 60, period: 2.4, shut: 0.6 }), biter(1, 70, 420, { bw: 60, period: 2.4, shut: 0.6 })] }));
add('V6', 48, twin({ blocks: [sw(PAIR[0], 30, 1.5), sw(PAIR[1], 30, 1.5, 3.14)], traps: [biter(0, 0, 250, { bw: 70 })] }));
add('V7', 48, twin({ blocks: [sw(PAIR[0], 50, 1.5), sw(PAIR[1], 50, 1.5, 3.14)] }));
add('V8', 48, twin({ blocks: [sw(PAIR[0], 70, 1.4), PAIR[1]] }));
add('V9', 48, twin({ blocks: [...PAIR, HI], traps: [faller(2, 300, 0.6, 300), faller(0, 340, 0.6, 300), faller(1, 460, 0.6, 300)] }));
add('W1', 48, twin({ blocks: [block(285, 215, 130, 26), block(520, 258, 140, 26), block(440, 150, 70, 24)], traps: [faller(0, 300, 0.7, 300), biter(1, 0, 400, { bw: 70 })] }));
add('W2', 48, twin({ blocks: [block(260, 255, 120, 26), block(520, 215, 120, 26)], traps: [biter(0, 0, 260, { bw: 70 }), ghost(1, { at: 450, warn: 0.9 })] }));
// more new layouts
const Q4 = lay([240, 720], [320, 90], [block(255, 250, 150, 26), block(420, 190, 140, 26), block(585, 245, 140, 26)]);
const Q5 = lay([240, 700], [320, 90], [block(285, 215, 250, 26), block(575, 195, 140, 26)]);
const M6 = lay([220, 700], [300, 90], [block(255, 190, 190, 26), block(470, 255, 190, 26)]);
const M7 = lay([250, 690], [360, 100], [block(345, 270, 150, 26), block(530, 205, 190, 26)]);
const mm = (w0, w1) => [biter(0, 20, 250, { bw: w0 }), biter(1, 20, 400, { bw: w1 })];
add('N4', 47, br({ ...Q4, traps: [biter(0, 20, 250), biter(2, 20, 430)] }));
add('N4f', 46, br({ ...Q4, traps: [biter(0, 20, 250), faller(1, 330, 0.7, 300), biter(2, 20, 430)] }));
add('N4g', 46, br({ ...Q4, traps: [biter(0, 20, 250), ghost(1, { at: 330, warn: 0.8 }), biter(2, 20, 430)] }));
add('N5', 47, br({ ...Q5, traps: mm(100, 80) }));
add('N5b', 49, br({ ...Q5, traps: mm(100, 80) }, { dark: [{ from: 380, to: 560 }] }));
add('N6', 47, br({ ...M6, traps: mm(100, 100) }));
add('N6w', 49, br({ ...M6, traps: mm(100, 100) }, wall(80, 1)));
add('N6l', 46, br({ ...M6, traps: mm(100, 100), lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })] }));
add('N7', 47, br({ ...M7, traps: mm(100, 100) }));
add('N7l', 46, br({ ...M7, traps: mm(100, 100), lamps: [lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })] }));
add('N3g', 46, br({ ...M3, blocks: [...M3.blocks, block(470, 130, 80, 24)], traps: [...m2, ghost(2)] }));
add('N3s', 46, br({ ...M3, blocks: [stone(320, 205, 170, 26, { min: 270, max: 380 }), M3.blocks[1]], traps: m2 }));
add('N3m', 47, br({ ...M3, traps: m2, moths: [moth({ at: 430, dir: 'up', speed: 100 })] }));
add('N3r', 47, br({ ...M3, zone: { x: 130, y: 26, w: 650, h: 130 }, mirror: { x: 810, y0: 150, y1: 310, helps: true }, traps: m2 }));
add('N3h', 49, br({ ...M3, traps: [biter(0, 60, 250, { period: 1.5 }), biter(1, 60, 400, { period: 1.5 })] }));
add('N5m', 49, br({ ...Q5, traps: mm(100, 80), moths: [moth({ at: 420, dir: 'right', speed: 70 })] }));
// figure screens with traps of its own
const F = (blocks, traps, more = {}, extra = {}) => br({ gap: [250, 720], light: [340, 90], zone: ZONE, blocks, traps, ...more }, extra);
add('H1', 50, F([block(320, 205, 170, 26), block(550, 265, 180, 26), FIG(470, 120, 80, 50)], [hurl(0, 250, { x: 820, y: 70 }), hurl(1, 340, { x: 820, y: 70 }), biter(2, 0, 250, { bw: 80 })]));
add('H2', 50, F([block(320, 205, 170, 26), block(550, 265, 180, 26), FIG(750, 150, 60, 130)], m2, {}, { dark: [{ from: 390, to: 570 }] }));
add('H3', 50, F([block(320, 205, 170, 26), block(550, 265, 180, 26), FIG(750, 150, 60, 130)], [biter(0, 60, 250, { period: 2 }), biter(1, 60, 400, { period: 2 })], { lamps: [flamp({ x: 860, y: 120, aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } })] }));
add('H4', 50, F([FIG(300, 240, 210, 26), block(500, 225, 200, 26)], [...MOUTHS], { lamps: [flamp({ spread: 40, at: 330 })] }));
add('H5', 50, F([block(320, 205, 170, 26), FIG(530, 250, 180, 40, sway(40, 1.5))], [], { lamps: [flamp()] }));
add('H6', 50, br({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [FIG(420, 190, 110, 100, sway(75, 1.8))], lamps: [flamp()] }));
add('H7', 50, br({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [FIG(420, 190, 110, 100, sway(90, 2))], lamps: [flamp()] }));

// ---- wave 4: separate layouts, two mouths each
const two = (gx0, gx1, lx, ly, a, b) => lay([gx0, gx1], [lx, ly], [block(a[0], a[1], a[2], 26), block(b[0], b[1], b[2], 26)]);
const LAYS = {
  r1: two(240, 690, 320, 90, [330, 265, 190], [540, 210, 160]), r2: two(260, 720, 350, 90, [300, 195, 160], [500, 245, 210]),
  r3: two(220, 680, 300, 100, [270, 225, 170], [475, 180, 190]), r4: two(250, 730, 330, 80, [350, 235, 240], [610, 190, 120]),
  r5: two(230, 690, 340, 100, [255, 275, 180], [455, 230, 190]), r6: two(270, 710, 360, 90, [340, 200, 200], [560, 275, 160]),
  r7: two(240, 720, 300, 90, [280, 210, 150], [480, 270, 230]), r8: two(200, 690, 290, 90, [230, 255, 220], [500, 215, 170]),
  r9: two(250, 700, 320, 110, [360, 255, 140], [520, 180, 200]), r10: two(230, 720, 350, 80, [310, 180, 200], [560, 230, 150])
};
for (const [n, l] of Object.entries(LAYS)) add(n, 47, br({ ...l, traps: [biter(0, 30, 250), biter(1, 30, 400)] }));
// twin lamps: two narrow mouths, open long, on separate slab pairs
const tw = (gx0, gx1, lx, a, b, o0 = {}, o1 = {}, more = []) => br({ gap: [gx0, gx1], light: [lx, 100], zone: ZONE, blocks: [block(a[0], a[1], a[2], 26), block(b[0], b[1], b[2], 26), ...more.map((m) => block(...m))],
  traps: [biter(0, o0.bx ?? 0, o0.at ?? 250, { bw: 60, period: 2.4, shut: 0.6, ...o0 }), biter(1, o1.bx ?? 70, o1.at ?? 420, { bw: 60, period: 2.4, shut: 0.6, ...o1 })] }, TW);
add('X1', 48, tw(240, 700, 330, [280, 240, 130], [530, 240, 130], { bw: 70, shut: 0.8 }, { bw: 70, shut: 0.8, bx: 60 }));
add('X2', 48, tw(240, 700, 330, [280, 240, 130], [530, 240, 130], { bx: 70 }, { bx: 0 }));
add('X3', 48, tw(230, 710, 320, [260, 215, 150], [540, 260, 120], {}, { bx: 60 }));
add('X4', 48, tw(240, 720, 330, [290, 262, 110], [520, 205, 150], { bx: 0 }, { bx: 80 }));
add('X5', 48, tw(250, 700, 340, [300, 200, 140], [520, 258, 120], { bx: 0, period: 1.9 }, { bx: 60, period: 1.9 }));
add('X6', 48, tw(220, 690, 310, [250, 255, 130], [480, 200, 150], {}, { bx: 80 }));
add('X7', 48, tw(240, 700, 330, [270, 228, 120], [545, 248, 125], { at: 280, shut: 0.9 }, { at: 440, shut: 0.9, bx: 60 }));
// the figure
const fg = (w, h, amp, speed, gap = [240, 700], light = [330, 90], y = 190, x = 420) => br({ gap, light, zone: ZONE, blocks: [FIG(x, y, w, h, sway(amp, speed))], lamps: [flamp()] });
add('J1', 50, fg(130, 100, 110, 2)); add('J2', 50, fg(120, 90, 80, 2.4)); add('J3', 50, fg(100, 90, 90, 2));
add('J4', 50, fg(150, 60, 100, 2.2, [250, 720], [340, 90], 215, 410)); add('J5', 50, fg(90, 130, 95, 2.1, [230, 690], [320, 90], 165, 430));
const on = (blocks, at, more = [], gap = [250, 720]) => br({ gap, light: [340, 90], zone: ZONE, blocks, traps: more, lamps: [flamp({ spread: 40, at })] });
add('K1', 50, on([FIG(320, 205, 170, 26), block(550, 265, 180, 26)], 330));
add('K2', 50, on([FIG(345, 270, 150, 26), block(530, 205, 190, 26)], 330, [biter(1, 30, 400)], [250, 690]));
add('K3', 50, on([block(280, 255, 190, 26), FIG(480, 200, 190, 26)], 300, [biter(0, 30, 250)], [230, 710]));
add('K4', 50, on([FIG(270, 225, 170, 26), block(475, 180, 190, 26)], 360, [biter(1, 30, 420)], [220, 680]));
add('K5', 50, br({ gap: [230, 720], light: [350, 80], zone: ZONE, blocks: [block(310, 180, 200, 26), block(560, 230, 150, 26), FIG(750, 150, 60, 130)], traps: [biter(0, 30, 250), biter(1, 30, 400)] }, { dark: [{ from: 370, to: 560 }] }));
add('K6', 50, br({ gap: [240, 690], light: [320, 90], zone: ZONE, blocks: [block(330, 265, 190, 26), block(540, 210, 160, 26), FIG(430, 130, 80, 50)], traps: [hurl(0, 250, { x: 820, y: 70 }), hurl(1, 340, { x: 820, y: 70 }), biter(2, 0, 330, { bw: 80 })] }));
C.V5s = { level: 48, screen: C.V5.screen };

// ---- wave 5
const mild = (n, at0 = 250, at1 = 400, o = {}) => [biter(0, 30, at0, { bw: 70, period: 2.2, ...o }), biter(1, 30, at1, { bw: 70, period: 2.2, ...o })];
const nine = (name, l, traps, extra = {}) => add(name, 49, br({ ...l, traps }, extra));
nine('m1', LAYS.r1, mild()); nine('m2', LAYS.r2, mild()); nine('m5', LAYS.r5, mild()); nine('m7', LAYS.r7, mild()); nine('m8', LAYS.r8, mild());
nine('m1b', LAYS.r1, [biter(0, 30, 250, { bw: 85 }), biter(1, 30, 400, { bw: 85 })], { dark: [{ from: 380, to: 560 }] });
nine('m5b', LAYS.r5, [biter(0, 30, 250, { period: 2 }), biter(1, 30, 400, { bw: 60 })]);
nine('m8b', LAYS.r8, [biter(0, 30, 250, { bw: 80 }), biter(1, 30, 400, { bw: 60 })]);
nine('m2b', M2, mild(250, 400, { bw: 80, period: 2 }), { dark: [{ from: 380, to: 560 }] });
nine('m3b', M3, [biter(0, 60, 250, { period: 2.2 }), biter(1, 60, 400, { period: 2.2 })], { dark: [{ from: 380, to: 560 }] });
add('P9g', 46, br({ ...LAYS.r9, blocks: [...LAYS.r9.blocks, block(440, 130, 80, 24)], traps: [ghost(2, { at: 340, warn: 0.9 }), biter(0, 30, 250), biter(1, 30, 400)] }));
add('P10g', 46, br({ ...LAYS.r10, blocks: [...LAYS.r10.blocks, block(440, 130, 80, 24)], traps: [ghost(2, { at: 340, warn: 0.9 }), biter(0, 30, 250), biter(1, 30, 400)] }));
// non-quick: the same screens again with the solve and timing window checks
for (const n of ['r9', 'r10', 'N7l', 'A5', 'N3r', 'A1', 'N5', 'X1', 'X2', 'X4', 'X5', 'X6', 'J1', 'J4', 'J5', 'H4', 'F8', 'F10', 'V5']) C[`${n}s`] = { level: C[n].level, screen: C[n].screen };

// ---- wave 6
const slow = (o = {}) => ({ period: 2.4, shut: 0.9, bw: 70, ...o });
add('Y3', 48, tw(230, 710, 320, [260, 215, 150], [540, 260, 120], slow(), slow({ bx: 50 })));
add('Y4', 48, tw(240, 720, 330, [290, 262, 110], [520, 205, 150], slow({ bx: 0 }), slow({ bx: 80 })));
add('Y5', 48, tw(250, 700, 340, [300, 200, 140], [520, 258, 120], slow({ bx: 0 }), slow({ bx: 50 })));
add('Y6', 48, tw(220, 690, 310, [250, 255, 130], [480, 200, 150], slow(), slow({ bx: 75 })));
add('Y8', 48, tw(260, 720, 350, [305, 228, 120], [575, 215, 120], slow(), slow({ bx: 50 })));
add('Y9', 48, tw(210, 690, 300, [240, 205, 150], [500, 240, 140], slow(), slow({ bx: 70 })));
const three = [biter(0, 20, 250, { bw: 70, period: 2.2 }), biter(1, 20, 370, { bw: 60, period: 2.2 }), biter(2, 20, 500, { bw: 70, period: 2.2 })];
add('Z1', 49, br({ ...M4, traps: three }));
add('Z2', 49, br({ ...lay([230, 720], [320, 90], [block(270, 215, 140, 26), block(430, 265, 150, 26), block(600, 215, 120, 26)]), traps: three }));
add('Z3', 49, br({ ...lay([250, 710], [350, 90], [block(330, 180, 180, 26), block(540, 255, 170, 26)]), traps: mild() }, { dark: [{ from: 390, to: 560 }] }));
add('Z4', 49, br({ ...lay([220, 700], [310, 90], [block(270, 245, 240, 26), block(530, 185, 150, 26)]), traps: mild() }));
add('Z5', 49, br({ ...lay([240, 690], [330, 100], [block(280, 190, 140, 26), block(450, 235, 220, 26)]), traps: mild(250, 390, { bw: 85 }) }));
add('Z6', 49, br({ ...LAYS.r1, traps: [biter(0, 30, 250, { bw: 80, period: 2 }), biter(1, 30, 400, { bw: 75, period: 2 })] }, { dark: [{ from: 380, to: 560 }] }));
add('Z7', 49, br({ ...LAYS.r8, traps: mild(250, 400, { bw: 75 }) }, { dark: [{ from: 360, to: 520 }] }));
add('H8', 50, on([FIG(320, 205, 170, 26), block(550, 265, 180, 26)], 280, [biter(1, 30, 400)]));
add('H9', 50, on([block(300, 190, 190, 26), FIG(470, 255, 190, 26)], 330, [biter(0, 30, 250)], [240, 710]));
add('H10', 50, br({ ...LONG, blocks: [...LONG.blocks, FIG(430, 150, 90, 60)], lamps: [flamp({ at: 300, spread: 40 })] }));

// ---- wave 7: longer-shut twin mouths on separate slab pairs, and checks of the chosen screens
const s8 = (o = {}) => ({ period: 2.2, shut: 0.8, bw: 70, ...o });
add('W4', 48, tw(240, 720, 330, [290, 262, 110], [520, 205, 150], s8({ bx: 0 }), s8({ bx: 60 })));
add('W5', 48, tw(250, 700, 340, [300, 200, 140], [520, 258, 120], s8({ bx: 0 }), s8({ bx: 50 })));
add('W6', 48, tw(220, 690, 310, [250, 255, 130], [480, 200, 150], s8(), s8({ bx: 60 })));
add('W8', 48, tw(260, 720, 350, [305, 228, 120], [575, 215, 120], s8(), s8({ bx: 50 })));
add('W9', 48, tw(230, 710, 320, [260, 215, 150], [540, 260, 120], s8(), s8({ bx: 40 })));
for (const n of ['Z6', 'm2', 'Z4', 'Z3', 'm8b', 'Y8', 'Y4', 'Y5', 'X6']) C[`${n}k`] = { level: C[n].level, screen: C[n].screen };

// ---- wave 8 (with solve and window checks)
const full = (name, level, s) => { C[name] = { level, screen: s }; };
full('F10e', 50, br({ gap: [240, 700], light: [330, 90], zone: ZONE, blocks: [...LONG.blocks, FIG(430, 140, 80, 50)], traps: [hurl(0, 230, { x: 820, y: 70 }), hurl(1, 230, { x: 820, y: 70 })] }));
const v5 = { period: 2.4, shut: 0.6, bw: 60 };
full('v1', 48, tw(240, 710, 330, [285, 195, 130], [545, 195, 130], v5, { ...v5, bx: 70 }));
full('v2', 48, tw(230, 700, 320, [265, 265, 110], [510, 265, 110], { ...v5, bx: 0 }, { ...v5, bx: 50 }));
full('v3', 48, tw(240, 700, 330, [280, 240, 130], [530, 190, 180], v5, { ...v5, bx: 90 }));
full('v4', 48, tw(250, 720, 340, [300, 270, 120], [540, 200, 130], v5, { ...v5, bx: 70 }));
full('v5', 48, tw(210, 700, 300, [235, 225, 180], [520, 240, 130], { ...v5, bx: 50 }, { ...v5, bx: 70 }));
const q = (name, gx0, gx1, lx, ly, a, b) => full(name, 49, br({ ...two(gx0, gx1, lx, ly, a, b), traps: mild(250, 400) }));
q('q1', 230, 690, 320, 90, [265, 240, 220], [520, 200, 140]); q('q2', 250, 710, 350, 90, [310, 215, 130], [480, 255, 210]);
q('q3', 220, 700, 310, 100, [250, 205, 210], [520, 240, 150]); q('q4', 260, 700, 340, 80, [330, 250, 150], [530, 165, 160]);
full('N7s', 46, C.N7.screen); full('N5bs', 49, C.N5b.screen); full('r3s', 47, C.r3.screen);
full('M3s', 47, br({ ...M3, zone: { x: 130, y: 26, w: 650, h: 130 }, mirror: { x: 810, y0: 150, y1: 310, helps: true }, traps: [biter(0, 60, 250, { bw: 90 }), biter(1, 60, 400, { bw: 90 })] }));

// ---- wave 9: level 49, second round
const g49 = (name, l, traps, extra = {}, more = []) => full(name, 49, br({ ...l, blocks: [...l.blocks, ...more], traps }, extra));
const P = (w0, w1, period) => [biter(0, 30, 250, { bw: w0, period }), biter(1, 30, 400, { bw: w1, period })];
g49('n1', LAYS.r5, P(80, 80, 2.2));
g49('n2', LAYS.r2, P(85, 80, 2.2));
g49('n3', LAYS.r8, P(75, 85, 2.2));
g49('n4', LAYS.r1, P(70, 85, 2.2), DARK9());
g49('n5', LAYS.r2, [ghost(2, { at: 340, warn: 0.9 }), ...P(70, 70, 2.2)], {}, [block(430, 120, 80, 24)]);
g49('n6', LAYS.r5, [ghost(2, { at: 340, warn: 0.9 }), ...P(70, 70, 2.2)], {}, [block(430, 120, 80, 24)]);
g49('n7', lay([230, 700], [330, 90], [block(350, 215, 170, 26), block(500, 265, 200, 26)]), P(90, 90, 2));
g49('n8', lay([250, 720], [330, 90], [block(265, 225, 230, 26), block(580, 225, 150, 26)]), P(90, 90, 2));

// ---- wave 10: a moth screen of its own for level 48 (the solver cannot plan twin lamps with a moth, so one lamp)
const helper = () => moth({ at: 420, dir: 'right', speed: 70, stay: 1.6 });
full('mo1', 48, br({ ...LONG, moths: [helper()] }));
full('mo2', 48, br({ ...two(260, 700, 340, 90, [330, 250, 150], [530, 165, 160]), traps: [biter(0, 30, 250, { bw: 70, period: 2.2 })], moths: [helper()] }));
full('mo3', 48, br({ ...two(250, 710, 350, 90, [330, 180, 180], [540, 255, 170]), traps: [biter(1, 30, 400, { bw: 80, period: 2.2 })], moths: [helper()] }));
full('mo4', 48, br({ ...LONG, traps: [biter(1, 80, 400)], moths: [helper()] }));

const shifted = lay([240, 700], [330, 90], [block(300, 240, 210, 26), block(500, 180, 200, 26)]);
full('mo5', 48, br({ ...shifted, traps: [biter(1, 80, 400)], moths: [helper()] }));
full('mo6', 48, br({ ...lay([240, 700], [330, 90], [block(300, 285, 210, 26), block(500, 225, 200, 26)]), traps: [biter(1, 80, 400)], moths: [helper()] }));

const gh = (l) => br({ ...l, blocks: [...l.blocks, block(430, 120, 80, 24)], traps: [ghost(2, { at: 340, warn: 0.9 }), ...mild()] });
full('s0', 46, C.m1.screen); full('s1', 46, C.m5b.screen); full('s2', 49, C.n7.screen);
full('s3', 49, gh(LAYS.r1)); full('s4', 49, gh(LAYS.r9)); full('s5', 49, gh(LAYS.r10));

export const CANDS = C;
