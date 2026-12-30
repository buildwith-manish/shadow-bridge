/* Chapter 9 single-screen variants (tools/screen-probe.js). Each recipe adds hazards to one screen of the draft. */
import { CONFIG } from '../src/config.js';
import { build } from '../src/data/drafts/chapter9.js';
import { faller, ghost, moth } from '../src/data/sections.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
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
  b2a: (s) => add(s, mouths(s, 2, { ...HARD, ats: [300, 450] })),
  b2b: (s) => add(s, mouths(s, 2, { ...HARD, ats: [250, 340] })),
  b2w: (s) => add(s, mouths(s, 2, { shut: 1.1, period: 2.2, bw: 120 })),
  b2c: (s) => add(s, mouths(s, 2, { shut: 1.0, period: 1.5, bw: 110 })),
  b1t: (s) => add(s, mouths(s, 1, { shut: 0.6, period: 2.4, bw: 40 }))
});

const GENERIC = ['base', 'b1', 'b2', 'b2h', 'b2m', 'b1m', 'fb1', 'gb1', 'f'];
const SPRINTS = ['base', 'b1s', 'b2s', 'f', 'g'];
const SPECIAL = {
  '41.4': SPRINTS, '44.5': SPRINTS, '45.5': SPRINTS,
  '42.4': ['l260', 'l300', 'l350', 'l260b2', 'l300b2'],
  '43.2': ['fr25', 'fr35', 'fr25b2', 'fr35b2', 'fr25b2h'],
  '43.3': ['fl', 'flw', 'flb1', 'fl4']
};
export const listFor = (screenName) => SPECIAL[screenName] || GENERIC;

/** Screen `n` (1-based) of level `id` with `recipe`, plus the draft screen after it so the walk ends where it really does. */
export function variant(id, n, recipe) {
  const def = build(id);
  const s = RECIPES[recipe](clone(def.screens[n - 1]));
  const next = def.screens[n];
  return { id, title: 'alone', screens: next ? [s, { ...next, exitX: next.exitX ?? 825 }] : [s] };
}
