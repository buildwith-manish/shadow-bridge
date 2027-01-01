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

export const CANDS = {
  A46a: c(46, all4()),
  A46b: c(46, all4([biter(0, 70, 250)])),
  A46c: c(46, all4([biter(0, 70, 250), biter(1, 80, 400)])),
  P2a: c(48, park(2, 660, 320)),
  P2b: c(48, park(2, 840, 60)),
  P2c: c(48, park(2, 180, 60)),
  P3a: c(48, park(3, 660, 320)),
  P3b: c(48, park(3, 840, 60)),
  P3c: c(48, park(3, 180, 60)),
  M48a: c(48, { ...M, traps: [biter(0, 70, 250, { bw: 50, period: 2.4, shut: 0.6 })] }),
  M48b: c(48, { ...M, traps: [biter(1, 80, 400, { bw: 60, period: 2.4, shut: 0.6 })] }),
  M48c: c(48, { ...M, traps: [biter(0, 60, 250, { bw: 80 }), biter(1, 80, 400, { bw: 80 })] }),
  W47a: c(47, mouths(47, 4, { bw: 120 })),
  W47b: c(47, mouths(47, 4, { period: 1.5, shut: 0.9 })),
  W47c: c(47, mouths(47, 5, { bw: 85, period: 2 })),
  W47d: c(47, mouths(47, 5, { period: 1.5 })),
  W47e: c(47, mouths(47, 3, { bw: 110 })),
  W47f: c(47, mouths(47, 2, { bw: 120 })),
  D49a: c(49, mouths(49, 1, { bw: 90, period: 2 })),
  D49b: c(49, mouths(49, 3, { bw: 100, period: 1.7 })),
  D49c: c(49, mouths(49, 4, { bw: 95, period: 2 })),
  D49d: c(49, mouths(49, 5, { bw: 90, period: 2 })),
  D49e: c(49, mouths(49, 6, { bw: 90, period: 2 })),
  D49f: c(49, over(49, 2, { traps: [...shipped(49, 2).traps, biter(0, 70, 250, { bw: 70, period: 2.2 })] }))
};
