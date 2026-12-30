/* Chapter 9 harder pass: named additions to one draft screen (more hazards, or a sharper wall). The levels use the ones
 * listed in PICKS (chapter9.js); tools/screen-probe.js measures the others. Pure data: no randomness. */
import { CONFIG } from '../../config.js';
import { faller, ghost, moth } from '../sections.js';

/** A biter on block j of screen s, its mouth fitted to the block; on ice every trigger is past the ice. */
const mouth = (s, j, at, o = {}) => {
  const w = s.blocks[j].w;
  const bw = Math.min(o.bw ?? 100, w - 50);
  if (o.ats) at = o.ats[j === 0 ? 0 : 1] + s.gap.x0 - 240;
  const bx = Math.min(j === 0 ? 70 : 80, w - bw - 10);
  const min = s.ice ? s.ice.to + (j === 0 ? 10 : 80) : s.gap.x0 + 10;
  return { kind: 'biter', block: j, bx: Math.max(10, bx), bw, at: Math.min(Math.max(min, at), s.gap.x1 - 100), warn: 0.6, shut: o.shut ?? 0.9, period: o.period ?? 1.7 };
};
const solid = (s) => s.blocks.map((b, i) => i).filter((i) => !s.blocks[i].shade && s.blocks[i].w >= 90);
const add = (s, extra) => ({ ...s, traps: [...(s.traps || []), ...extra] });
const mouths = (s, n, o) => {
  const have = new Set((s.traps || []).filter((t) => t.kind === 'biter').map((t) => t.block));
  return solid(s).filter((i) => !have.has(i)).slice(0, n).map((j, k) => mouth(s, j, 250 + 150 * k, o));
};
const withMoth = (s) => ({ ...s, moths: [...(s.moths || []), moth({ at: Math.max(430, s.ice ? s.ice.to + CONFIG.MOTH_WARN * CONFIG.WALK_SPEED + 10 : 0), dir: 'up', speed: 100 })] });
const past = (s, x) => Math.max(x, s.ice ? s.ice.to + 20 : s.gap.x0 + 10);
const withFaller = (s) => add({ ...s, blocks: [...s.blocks, { x: 390, y: 140, w: 60, h: 26 }] }, [faller(s.blocks.length, past(s, 420), 0.6, 214)]);
/** A ghost on the second block once passed, with a spare block above to take its place. */
const withGhost = (s) => add({ ...s, blocks: [...s.blocks, { x: 430, y: 140, w: 90, h: 26 }] }, [ghost(1, { at: past(s, 330), warn: 0.9 })]);
const SMALL = { shut: 0.7, period: 2.2, bw: 60 };
const noIce = ({ ice, ...s }) => s;
/** 42.4: the lunge after the halt point is fast enough that a middling start is caught. */
const lunge = (v) => (s) => ({ ...s, dawn: [{ ...s.dawn[0], moves: [{ at: s.dawn[0].moves[0].at, speed: v }] }] });
/** 43.2: the front wall reaches the next checkpoint just as a walker who set off at `d` seconds does. */
const front = (speed, d) => (s) => ({ ...noIce(s), dawn: [{ dir: -1, from: 1188 + speed * (d + 4.5), speed, delay: 1 }] });
/** 43.3: the wall flashes across the whole screen and back. Only the tall block's shade is safe while it does. */
const flash = (at, shade, slip = 3) => (s) => ({
  ...s,
  ice: { ...s.ice, slip },
  blocks: s.blocks.map((b) => (b.shade ? { ...b, shade } : b)),
  dawn: [{ ...s.dawn[0], eats: false, moves: [{ at, speed: 1500 }, { at: at + 0.6, speed: -1500 }, { at: at + 1.2, speed: 40 }] }]
});
const HARD = { shut: 1.0, period: 1.7, bw: 120 };

export const RECIPES = {
  base: (s) => s,
  b1: (s) => add(s, mouths(s, 1)),
  b2: (s) => add(s, mouths(s, 2)),
  b2h: (s) => add(s, mouths(s, 2, HARD)),
  b3: (s) => add(s, mouths(s, 3)),
  b2m: (s) => withMoth(add(s, mouths(s, 2))),
  b1m: (s) => withMoth(add(s, mouths(s, 1))),
  m: withMoth,
  b2f: (s) => add({ ...s, blocks: [...s.blocks, { x: 390, y: 140, w: 60, h: 26 }] }, [...mouths(s, 2), faller(s.blocks.length, Math.max(420, s.ice ? s.ice.to + 20 : 0), 0.6, 214)])
};
Object.assign(RECIPES, {
  b1s: (s) => add(s, mouths(s, 1, SMALL)),
  b2s: (s) => add(s, mouths(s, 2, SMALL)),
  f: withFaller,
  g: withGhost,
  fb1: (s) => withFaller(add(s, mouths(s, 1))),
  gb1: (s) => { const t = withGhost(s); return add(t, [mouth(t, 0, 250)]); },
  l260: lunge(260), l300: lunge(300), l350: lunge(350),
  l300b2: (s) => RECIPES.b2(lunge(300)(s)), l260b2: (s) => RECIPES.b2(lunge(260)(s)),
  fr25: front(100, 2.5), fr35: front(100, 3.5), fr25b2: (s) => RECIPES.b2(front(100, 2.5)(s)),
  fr35b2: (s) => RECIPES.b2(front(100, 3.5)(s)), fr25b2h: (s) => RECIPES.b2h(front(100, 2.5)(s)),
  fl: flash(3.5, 140), flw: flash(3.5, 180), flb1: (s) => RECIPES.b1s(flash(3.5, 160)(s)), fl4: flash(4, 160)
});

Object.assign(RECIPES, {
  b2x: (s) => add(s, mouths(s, 2, { shut: 1.1, period: 2.0, bw: 140 })),
  b2y: (s) => add(s, mouths(s, 2, { ...HARD, ats: [280, 420] })),
  b2a: (s) => add(s, mouths(s, 2, { ...HARD, ats: [300, 450] })),
  b2b: (s) => add(s, mouths(s, 2, { ...HARD, ats: [250, 340] })),
  b2w: (s) => add(s, mouths(s, 2, { shut: 1.1, period: 2.2, bw: 120 })),
  b2c: (s) => add(s, mouths(s, 2, { shut: 1.0, period: 1.5, bw: 110 })),
  b1t: (s) => add(s, mouths(s, 1, { shut: 0.6, period: 2.4, bw: 40 }))
});
