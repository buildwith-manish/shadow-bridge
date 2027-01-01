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
const m1 = (gap, blocks, mouth) => br({ gap, light: [330, 90], zone: ZONE, blocks, traps: [{ ...biter(mouth[0], mouth[1], mouth[2], { bw: mouth[3], period: 2.4, shut: 0.6 }) }],
  moths: [moth({ at: 420, dir: 'right', speed: 70, stay: 1.6 })] });
export const CANDS = {
  V1: c(48, m1([240, 700], [block(300, 250, 150, 26), block(450, 180, 250, 26)], [0, 40, 250, 80])),
  V2: c(48, m1([240, 700], [block(290, 185, 230, 26), block(505, 248, 195, 26)], [0, 70, 250, 80])),
  V3: c(48, m1([230, 710], [block(295, 245, 150, 26), block(440, 190, 160, 26), block(590, 245, 100, 26)], [0, 50, 250, 80])),
  V4: c(48, m1([240, 690], [block(300, 190, 180, 26), block(470, 250, 220, 26)], [1, 70, 420, 80])),
  V5: c(48, m1([240, 700], [block(300, 185, 210, 26), block(500, 165, 200, 26)], [0, 70, 250, 90])),
  V6: c(48, m1([260, 720], [block(310, 255, 190, 26), block(520, 195, 180, 26)], [0, 60, 280, 95]))
};
