// Run in Actions (probe.yml, mode "fix"): node tools/screen-fix.js 7.2
// Checks one screen against the chapter rules; if it breaks one, searches nearby variants of the same
// layout until one passes. It never looks at death counts.
import { LEVELS } from '../src/data/levels.js';
import { validateLevel } from '../src/core/compile.js';
import { clampLight, createGame } from '../src/core/game.js';
import { runGame } from '../src/core/run.js';
import { level, withExit } from '../src/data/sections.js';
import { tracker, holdStill, staticSolutionExists } from '../tests/helpers.js';
import { solveScreen } from './bots/solver.js';
import { measureWindow } from './bots/window.js';
import { makeRng } from './bots/rng.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';
import { makeCiBot, REACTS } from './bots/ci-bots.js';

// move: a still light must not win. forced: it is the ghost that forces the move. need: blocks that must matter.
const RULES = {
  '6.2': { need: [0, 2] }, '7.2': { move: true, forced: true, window: 300, nostuck: 600 }, '7.3': { move: true, forced: true },
  '8.2': { move: true }, '8.3': { move: true, need: [2] }, '8.4': { move: true },
  '9.3': { need: [0] }, '10.2': { move: true }, '10.3': { window: 300 }
};
const [key, seed = '0'] = process.argv[2].split(':');
const [lid, sn] = key.split('.').map(Number);
const rule = RULES[key] || {};
const original = LEVELS.find((l) => l.id === lid).screens[sn - 1];
const last = original.exitX != null;
const wrap = (s) => level({ id: lid, title: 'candidate' }, [s.exitX != null ? s : withExit(s, 825)]);
const solve = (def, slackSteps) => solveScreen(def, 0, { slackSteps, quick: false });

/** Why this screen is not good enough, or null. Cheap checks first. */
function problem(s) {
  const def = wrap(s);
  if (validateLevel(def).length) return 'invalid';
  const g = createGame(def);
  const c = clampLight(g, g.light.lx, g.light.ly);
  if (Math.hypot(c.x - g.light.lx, c.y - g.light.ly) >= 0.01) return 'light start not legal';
  if (runGame(def, holdStill(), { maxSeconds: 30 }).mode === 'VICTORY') return 'doing nothing wins';
  const lunge = (s.traps || []).some((t) => t.kind === 'lunge');
  const still = lunge ? null : staticSolutionExists(def, 0, 8) || staticSolutionExists(def, 0, 4);
  if (rule.move && still) return 'a still light wins';
  if (rule.forced) {
    const solid = { ...s, traps: s.traps.filter((t) => t.kind !== 'ghost') };
    if (!staticSolutionExists(wrap(solid), 0, 8)) return 'the ghost is not what forces the move';
  }
  if (runGame(def, tracker(), { maxSeconds: 30 }).mode !== 'VICTORY') return 'tracker falls';
  const w = measureWindow(def, 0);
  if (w.timed && !w.unbounded && w.widthMs < (rule.window || 150)) return `timing window ${w.widthMs} ms`;
  let wins = 0;
  for (let k = 1; k <= 20; k++) if (playBot(def, createHuman(90000 + k)).won) wins++;
  if (wins < 18) return `human bot wins only ${wins}/20`;
  for (const i of rule.need || []) {
    const without = { ...s, traps: [...(s.traps || []), { kind: 'ghost', block: i }] };
    if (solve(wrap(without), [0]).solved) return `block ${i + 1} is not needed`;
  }
  const res = solve(def, [0, 10, 20, 30]);
  if (!res.solved || res.slack < 30) return `slack ${res.slack}`;
  if (!lunge && res.needsMovement !== !still) return 'solver and brute force disagree about moving';
  // no bot may give up (30 deaths) in this many runs at any of the three reaction delays
  for (let k = 0; k < (rule.nostuck || 0); k++) {
    for (const r of REACTS) if (playBot(def, makeCiBot(r, 500000 + lid * 1000 + k)).stuck) return 'bots give up';
  }
  return null;
}

function jitter(rng, wide) {
  const s = structuredClone(original);
  const d = (v, amp, stp) => v + stp * Math.round(rng.range(-amp, amp) * wide / stp);
  s.gap.x0 = d(s.gap.x0, 30, 10);
  s.gap.x1 = d(s.gap.x1, 40, 10);
  if (s.zone) s.zone.h = d(s.zone.h, 16, 2);
  for (const b of s.blocks) {
    b.x = d(b.x, 70, 10);
    b.y = d(b.y, 30, 2);
    b.w = Math.max(40, d(b.w, 60, 10));
    if (b.rail) b.rail.to = d(b.rail.to, 60, 10);
  }
  for (const t of s.traps || []) {
    if (t.at != null) t.at = d(t.at, 60, 5);
    if (t.rest != null) t.rest = d(t.rest, 30, 2);
  }
  return s;
}

/* Seed "dN": lay the screen out from scratch instead of nudging it. The blocks keep their kinds,
 * order and traps; the light zone's width and place vary too, which is what can make a block needed. */
function design(rng) {
  const s = structuredClone(original);
  const pick = (a, b, stp) => a + stp * Math.floor(rng.range(0, (b - a) / stp + 0.999));
  s.gap.x0 = pick(210, 330, 10);
  s.gap.x1 = Math.min(760, s.gap.x0 + pick(300, 500, 10));
  const zw = pick(160, 700, 20);
  const zx = pick(130, 830 - zw, 10);
  s.zone = { x: zx, y: 26, w: zw, h: pick(70, 160, 2) };
  s.light = { x: pick(zx + 20, zx + zw - 20, 10), y: pick(50, 26 + s.zone.h - 20, 2) };
  const span = s.gap.x1 - s.gap.x0;
  const n = s.blocks.length;
  s.blocks.forEach((b, i) => {
    b.w = pick(40, 220, 10);
    b.y = pick(170, 290, 2);
    b.x = Math.round((s.gap.x0 + (span * (i + rng.range(-0.2, 0.8))) / n) / 10) * 10;
    if (b.rail && seed.startsWith('p')) delete b.rail; // "pN": a plain block instead of the rail
    if (b.rail) b.rail.to = b.x + pick(60, 200, 10) * (seed.startsWith('b') && rng.range(0, 1) < 0.5 ? -1 : 1); // "bN": either way
  });
  for (const t of s.traps || []) {
    if (t.at != null) t.at = pick(s.gap.x0, s.gap.x1 - 80, 5);
    if (t.rest != null) t.rest = Math.min(330, s.blocks[t.block].y + pick(20, 90, 2));
  }
  return s;
}

const say = (title, body) => console.log(`::notice title=${title}::${body}`);
const first = problem(original);
if (!first) say(`${key} OK`, 'passes as written');
else {
  const fresh = /^[dbp]/.test(seed);
  const rng = makeRng(20261223 + lid * 10 + sn + Number(seed.replace(/^[dbp]/, '')) * 1000);
  const t0 = Date.now();
  const why = {};
  let found = null;
  let tried = 0;
  while (!found && tried < (fresh ? 200000 : 6000) && Date.now() - t0 < 22 * 60 * 1000) {
    const s = fresh ? design(rng) : jitter(rng, Math.min(1.6, 0.5 + tried / 300));
    tried++;
    const p = problem(s);
    if (!p) found = s;
    else { const k = p.replace(/[0-9]+/g, 'N'); why[k] = (why[k] || 0) + 1; }
  }
  say(`${key} ${found ? 'FIXED' : 'NOT FIXED'}`, `was: ${first}; tried ${tried}; ${JSON.stringify(why)}`);
  if (found) say(`${key} screen`, JSON.stringify(found));
}
