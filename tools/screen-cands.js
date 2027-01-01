// Candidate screens for tools/screen-rates.js: { name: { level, screen, quick? } }. Diagnostics only, nothing ships from here.
// (The candidates of final tuning and of the chapter 10 de-duplication are in git history.)
import { block, faller, ghost, lamp, moth, screen } from '../src/data/sections.js';
import { LEVELS } from '../src/data/levels.js';

const ZONE = { x: 130, y: 26, w: 700, h: 130 };
const shipped = (l, k) => LEVELS.find((x) => x.id === l).screens[k - 1];
const biter = (b, bx, at, o = {}) => ({ kind: 'biter', block: b, bx, bw: 100, at, warn: 0.6, shut: 0.9, period: 1.7, ...o });
const pair = (o = {}) => [biter(0, 30, 250, o), biter(1, 30, 400, o)];
const two = (gx0, gx1, lx, ly, a, b) => ({ gap: [gx0, gx1], light: [lx, ly], zone: ZONE, blocks: [block(a[0], a[1], a[2], 26), block(b[0], b[1], b[2], 26)] });
const br = (p, extra = {}) => ({ ...screen('bridge', p), ...extra });
const over = (l, k, o) => ({ ...shipped(l, k), ...o });
const mouths = (l, k, o) => over(l, k, { traps: shipped(l, k).traps.map((t) => (t.kind === 'biter' ? { ...t, ...o } : t)) });
const park = (k, x, y) => over(48, k, { twinLight: { x, y } });
const c = (level, sc) => ({ level, screen: sc, quick: true });
const lampB = lamp(860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } });
const all4 = (extra = []) => br({ gap: [240, 700], light: [330, 90], zone: ZONE,
  blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26), block(430, 130, 90, 24), block(600, 150, 60, 26)],
  traps: [ghost(2), faller(3, 420, 0.6, 199), ...extra], lamps: [lampB] });
const M = shipped(48, 1);

const addT = (l, k, t) => over(l, k, { traps: [...(shipped(l, k).traps || []), ...t] });
const small = { bw: 60, period: 2.4, shut: 0.6 };
const lay3 = (gap, a, b) => over(48, 3, { gap: { x0: gap[0], x1: gap[1] }, blocks: [block(a[0], a[1], a[2], 26), block(b[0], b[1], b[2], 26)] });
const rawLay = (gap, a, b, m0, m1, x = 660, y = 90) => br({ ...two(gap[0], gap[1], 330, 100, a, b), traps: [biter(0, 0, 250, m0), biter(1, 0, 420, m1)] }, { twinLight: { x, y } });
const S = { bw: 60, period: 2.4, shut: 0.6 };
export const CANDS = {
  R3a: c(48, park(3, 130, 150)),
  R3b: c(48, park(3, 830, 150)),
  R3c: c(48, park(3, 830, 26)),
  R3d: c(48, park(3, 360, 150)),
  R3e: c(48, rawLay([240, 720], [285, 195, 130], [565, 195, 130], S, { ...S, bx: 60 })),
  R3f: c(48, rawLay([230, 710], [275, 190, 115], [550, 190, 120], S, { ...S, bx: 55 })),
  R3g: c(48, rawLay([240, 720], [285, 200, 120], [560, 215, 125], S, { ...S, bx: 60 }, 180, 60)),
  R3h: c(48, rawLay([230, 720], [280, 255, 120], [560, 180, 140], S, { ...S, bx: 70 })),
  N48e: c(48, { ...M, traps: [biter(0, 70, 250, { bw: 95, period: 2.4, shut: 0.7 })] }),
  N48f: c(48, { ...M, traps: [biter(1, 80, 400, { bw: 100, period: 1.7, shut: 0.9 })] }),
  WIN46: { level: 46, screen: all4() },
  L46a: { level: 46, screen: all4(), quick: true }
};
