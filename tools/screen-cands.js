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
export const CANDS = {
  Q3a: c(48, park(3, 200, 140)),
  Q3b: c(48, park(3, 820, 40)),
  Q3c: c(48, park(3, 480, 30)),
  Q3d: c(48, park(3, 800, 150)),
  N48a: c(48, { ...M, traps: [biter(0, 70, 250, { bw: 60, period: 2.4, shut: 0.6 }), biter(1, 80, 400, small)] }),
  N48b: c(48, { ...M, traps: [biter(0, 70, 250, { bw: 80, period: 2.4, shut: 0.6 })] }),
  N48c: c(48, { ...M, traps: [biter(1, 80, 400, { bw: 90, period: 2 })] }),
  N48d: c(48, { ...M, traps: [biter(0, 70, 250, { bw: 70, period: 2 }), biter(1, 80, 400, { bw: 60, period: 2 })] }),
  N47a: c(47, mouths(47, 5, { bw: 110 })),
  N47b: c(47, mouths(47, 5, { bw: 115, shut: 1 })),
  N47c: c(47, mouths(47, 2, { bw: 108 })),
  N47d: c(47, addT(47, 6, [biter(1, 60, 400, { bw: 70, period: 2.2 })])),
  N47e: c(47, mouths(47, 1, { bw: 120 })),
  N47f: c(47, mouths(47, 1, { period: 1.5 })),
  N50a: c(50, addT(50, 3, [biter(0, 30, 250, { bw: 60, period: 2.2 })])),
  N50b: c(50, mouths(50, 3, { bw: 110 })),
  N50c: c(50, mouths(50, 4, { bw: 110 })),
  N50d: c(50, mouths(50, 4, { bw: 90, period: 1.7, shut: 1 })),
  N50e: c(50, addT(50, 1, [biter(0, 70, 250, { bw: 60, period: 2.4, shut: 0.6 })])),
  N50f: c(50, addT(50, 2, [biter(0, 45, 250, { bw: 50, period: 2.4, shut: 0.6 })]))
};
