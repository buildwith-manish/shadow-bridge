// Candidate screens for tools/screen-rates.js: { name: { level, screen } }. Diagnostics only, nothing ships from here.
import { LEVELS } from '../src/data/levels.js';
import { block, faller, ghost } from '../src/data/sections.js';

export const CANDS = {};
const src = (id, n) => LEVELS.find((l) => l.id === id).screens[n - 1];
const add = (name, level, screen) => { CANDS[name] = { level, screen }; };
const M = { N: { shut: 0.9, period: 1.7, bw: 100 }, H: { shut: 1.0, period: 1.7, bw: 120 }, W: { shut: 1.1, period: 2.2, bw: 120 } };
const bite = (s, j, at, o = M.N) => {
  const w = s.blocks[j].w;
  const bw = Math.min(o.bw, w - 30);
  return { kind: 'biter', block: j, bx: Math.max(10, Math.min(j === 0 ? 70 : 80, w - bw - 10)), bw, at, warn: 0.6, shut: o.shut, period: o.period };
};
/** Replace all Biters of a screen with mouths on the listed blocks. */
const mouths = (s, list, o = M.N) => ({ ...s, traps: [...(s.traps || []).filter((t) => t.kind !== 'biter'),
  ...list.map((j, k) => bite(s, j, s.gap.x0 + 10 + 150 * k, o))] });
const tune = (s, patch) => ({ ...s, traps: s.traps.map((t) => (t.kind === 'biter' ? { ...t, ...patch } : t)) });

/* step 1 */
const a = src(42, 1);
add('E42a', 42, { ...a, dawn: [{ ...a.dawn[0], speed: 130 }] });
add('E42b', 42, tune(a, { shut: 0.7, period: 2.0 }));
add('E42c', 42, tune(a, { bw: 70 }));
add('E42d', 42, { ...tune(a, { shut: 0.7, period: 2.2, bw: 80 }), dawn: [{ ...a.dawn[0], speed: 130 }] });
const f = src(43, 2);
const later = { ...f, dawn: [{ ...f.dawn[0], from: f.dawn[0].from + 100 }] };
add('F43a', 43, mouths(f, [0, 1]));
add('F43b', 43, later);
add('F43c', 43, mouths(later, [0, 1]));
add('F43d', 43, mouths(f, [0], M.H));
add('F43e', 43, tune(later, { shut: 0.9, bw: 110 }));
