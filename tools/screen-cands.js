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

/* steps 2 and 3: harder and new screens */
add('G41', 41, mouths(src(41, 1), [0, 1]));
add('G45', 45, mouths(src(45, 3), [0, 1]));
add('H44a', 44, mouths(src(44, 1), [0]));
add('H44b', 44, mouths(src(44, 3), [0]));
const chase = src(41, 2); // LONG plus a Faller block, wall from behind
const plain = { ...src(44, 1), hint: '' };
const steady = { ...plain, dawn: [{ from: 88, speed: 70, delay: 1.5 }] };
add('X42a', 42, mouths({ ...src(41, 3), hint: '' }, [0, 2], M.H)); // ghost block plus two mouths
add('X42b', 42, mouths(steady, [0, 1], M.W));
const ice = src(43, 4);
add('X43a', 43, { ...mouths(steady, [0, 1], M.H), ice: src(43, 1).ice });
add('X43b', 43, { ...mouths(chase, [0, 1], M.W), ice: src(43, 2).ice || src(43, 1).ice });
add('X43c', 43, mouths(ice, [0, 1], M.H));
add('S46a', 46, mouths({ ...src(46, 2) }, [0, 1], M.W));
add('S46b', 46, mouths(src(46, 4), [0, 1], M.W));
add('S46c', 46, mouths(src(46, 1), [0, 2], M.W));
add('U47a', 47, mouths(src(47, 4), [0, 1], M.H));
add('U47b', 47, mouths(src(47, 3), [0, 1], M.H));
add('U47c', 47, mouths(src(47, 2), [0, 1], M.W));
add('T48a', 48, mouths(src(48, 1), [1, 0], M.W));
add('T48b', 48, mouths(src(48, 2), [0, 1], M.W));
add('T48c', 48, mouths(src(48, 4), [0, 1], M.W));
add('T48d', 48, mouths(src(48, 5), [0, 1], M.W));
add('T48e', 48, mouths(src(48, 3), [0, 1], M.H));
add('V49a', 49, mouths(src(49, 3), [0, 1], M.H));
add('V49b', 49, mouths(src(49, 4), [0, 1], M.H));
add('V49c', 49, mouths(src(49, 5), [0, 1], M.W));
add('V49d', 49, mouths(src(49, 2), [0], M.W));
add('W50a', 50, mouths(src(50, 1), [0, 1], M.H));
add('W50b', 50, mouths(src(50, 2), [0, 1], M.H));
add('W50c', 50, mouths(src(50, 3), [1], M.H));

/* round 2 */
const one = (s, j, o) => mouths(s, [j], o);
const S = { shut: 0.7, period: 2.2, bw: 70 };
const real = (s) => ({ ...s, traps: s.traps.map((t) => ({ ...t, yawn: undefined })) });
add('T48a1', 48, one(src(48, 1), 1, S));
add('T48a2', 48, one(src(48, 1), 0, S));
add('T48b1', 48, one(src(48, 2), 0, S));
add('T48c1', 48, real(src(48, 4)));
add('U47a1', 47, mouths(src(47, 4), [0, 1], M.N));
add('U47a2', 47, one(src(47, 4), 0, M.N));
add('U47c1', 47, one(src(47, 2), 1, S));
add('U47c2', 47, one(src(47, 2), 0, M.N));
add('V49a1', 49, mouths(src(49, 3), [0, 1], M.N));
add('V49b1', 49, mouths(src(49, 4), [0, 1], M.N));
add('W50a1', 50, one(src(50, 1), 0, M.N));
add('W50b1', 50, mouths(src(50, 2), [0, 1], M.N));
add('W50c1', 50, one(src(50, 3), 1, M.W));
