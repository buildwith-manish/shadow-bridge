/* Chapter 9 single-screen variants (tools/screen-probe.js). Each recipe adds hazards to one screen of the draft. */
import { build } from '../src/data/drafts/chapter9.js';
import { faller, moth } from '../src/data/sections.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
/** A biter on block j of screen s, its mouth fitted to the block; on ice every trigger is past the ice. */
const mouth = (s, j, at, o = {}) => {
  const w = s.blocks[j].w;
  const bw = Math.min(o.bw ?? 100, w - 50);
  const bx = Math.min(j === 0 ? 70 : 80, w - bw - 10);
  const min = s.ice ? s.ice.to + (j === 0 ? 10 : 80) : 0;
  return { kind: 'biter', block: j, bx: Math.max(10, bx), bw, at: Math.max(min, at), warn: 0.6, shut: o.shut ?? 0.9, period: o.period ?? 1.7 };
};
const solid = (s) => s.blocks.map((b, i) => i).filter((i) => !s.blocks[i].shade && s.blocks[i].w >= 90);
const add = (s, extra) => ({ ...s, traps: [...(s.traps || []), ...extra] });
const mouths = (s, n, o) => {
  const have = new Set((s.traps || []).filter((t) => t.kind === 'biter').map((t) => t.block));
  return solid(s).filter((i) => !have.has(i)).slice(0, n).map((j, k) => mouth(s, j, 250 + 150 * k, o));
};
const withMoth = (s) => ({ ...s, moths: [...(s.moths || []), moth({ at: Math.max(430, s.ice ? s.ice.to + 80 : 0), dir: 'up', speed: 100 })] });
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
export const ROUND1 = ['base', 'b1', 'b2', 'b2h', 'b3', 'b2m', 'b1m', 'm', 'b2f'];

/** Screen `n` (1-based) of level `id` with `recipe`, plus the draft screen after it so the walk ends where it really does. */
export function variant(id, n, recipe) {
  const def = build(id);
  const s = RECIPES[recipe](clone(def.screens[n - 1]));
  const next = def.screens[n];
  return { id, title: 'alone', screens: next ? [s, next] : [s] };
}
