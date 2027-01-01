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
const lv = (l) => LEVELS.find((x) => x.id === l).screens;
const swap = (screens, k, sc) => screens.map((s, i) => (i === k - 1 ? { ...sc, exitX: s.exitX } : s));
const whole = (level, ...changes) => ({ level, quick: true, screens: changes.reduce((a, [k, sc]) => swap(a, k, sc), lv(level)) });
const v3 = br({ gap: [230, 710], light: [330, 90], zone: ZONE, blocks: [block(295, 245, 150, 26), block(440, 190, 160, 26), block(590, 245, 100, 26)],
  traps: [biter(0, 50, 250, { bw: 80, period: 2.4, shut: 0.6 })], moths: [moth({ at: 420, dir: 'right', speed: 70, stay: 1.6 })] });
const v4 = br({ gap: [240, 690], light: [330, 90], zone: ZONE, blocks: [block(300, 190, 180, 26), block(470, 250, 220, 26)],
  traps: [biter(1, 70, 420, { bw: 80, period: 2.4, shut: 0.6 })], moths: [moth({ at: 420, dir: 'right', speed: 70, stay: 1.6 })] });
const old492 = over(49, 2, { traps: shipped(49, 2).traps.filter((t) => t.kind !== 'biter') });
const m495 = (bw, period) => mouths(49, 5, { bw, period });
const fig = (o) => over(50, 6, { blocks: [{ ...shipped(50, 6).blocks[0], ...o }] });
export const CANDS = {
  W48v4: whole(48, [1, v4]),
  W48v3: whole(48, [1, v3]),
  W49a: whole(49, [2, old492], [5, m495(90, 2)]),
  W49b: whole(49, [2, old492], [5, m495(82, 2)]),
  W49c: whole(49, [2, old492], [5, m495(90, 2.15)]),
  W49d: whole(49, [2, over(49, 2, { traps: shipped(49, 2).traps.map((t) => (t.kind === 'biter' ? { ...t, bw: 50, period: 2.4, shut: 0.6 } : t)) })], [5, m495(82, 2)]),
  W50a: whole(50, [6, fig({ motion: { axis: 'x', amp: 104, speed: 2, phase: 0 } })]),
  W50b: whole(50, [6, fig({ motion: { axis: 'x', amp: 110, speed: 1.9, phase: 0 } })]),
  W50c: whole(50, [6, fig({ x: 415, w: 140 })])
};
