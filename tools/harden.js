// Run in Actions (probe.yml, mode "harden"): node tools/harden.js 7.2@0.3:1  (screen @ extra mean deaths : seed)
// 12.1@0.8@level measures the screen inside its real level and counts at most 4 deaths per run, so that the
// search raises the median, not a tail of a few runs that die many times. In that mode only the screens up to
// this one are played, and an uncapped mean above TAIL deaths on the screen counts against the candidate.
// Hill-climbs one screen toward a mean death count (medium bot), so that difficulty rises level by level.
// A candidate is accepted only if it passes the same screen rules as before and keeps the screen's lesson.
import { LEVELS } from '../src/data/levels.js';
import { meanOf } from '../src/data/chapters.js';
import { validateLevel } from '../src/core/compile.js';
import { clampLight, createGame } from '../src/core/game.js';
import { runGame } from '../src/core/run.js';
import { level, withExit } from '../src/data/sections.js';
import { tracker, holdStill, staticSolutionExists } from '../tests/helpers.js';
import { solveScreen } from './bots/solver.js';
import { measureWindow, hazardsOf } from './bots/window.js';
import { makeRng } from './bots/rng.js';
import { playBot } from './bots/play.js';
import { makeCiBot, REACTS } from './bots/ci-bots.js';

const [spec, seed = '0'] = process.argv[2].split(':');
const [key, delta, context, tailSpec] = spec.split('@');
const [lid, sn] = key.split('.').map(Number);
const lv = LEVELS.find((l) => l.id === lid);
const original = lv.screens[sn - 1];
const wrap = (s) => level({ id: lid, title: 'candidate' }, [s.exitX != null ? s : withExit(s, 825)]);
const lunge = (original.traps || []).some((t) => t.kind === 'lunge');
const still = (s) => !lunge && !!(staticSolutionExists(wrap(s), 0, 8) || staticSolutionExists(wrap(s), 0, 4));
const idle = (s) => [0, 1, 2, 3.2, 4, 6, 9].some((wait) =>
  runGame(wrap(s), (g) => (g.mode === 'READY' && g.clock >= wait ? { go: true } : {}), { maxSeconds: 30 }).mode === 'VICTORY');
const needs = (s, i) => !solveScreen(wrap({ ...s, traps: [...(s.traps || []), { kind: 'ghost', block: i }] }), 0, { slackSteps: [0], quick: true }).solved;

const stillBefore = still(original);
const idleBefore = idle(original);
const trackerBefore = runGame(wrap(original), tracker(), { maxSeconds: 30 }).mode === 'VICTORY';
const needed = original.blocks.map((_, i) => i).filter((i) => needs(original, i));
// Window and slack are checked on the screen inside its real level, as verify does.
const inLevel = (s) => ({ ...lv, screens: lv.screens.map((x, i) => (i === sn - 1 ? s : x)) });
const seen = new Set();
let firstAppearance = false;
for (const l of LEVELS) {
  l.screens.forEach((s, i) => {
    for (const k of hazardsOf(s).kinds) {
      if (!seen.has(k) && l.id === lid && i === sn - 1) firstAppearance = true;
      seen.add(k);
    }
  });
}
const windowNeed = firstAppearance ? 300 : 150;

const TAIL = Number(tailSpec || 1.8); // 12.3@1.5@level@4 allows an uncapped mean of 4
const upTo = (s) => {
  const x = inLevel(s);
  const screens = x.screens.slice(0, sn);
  if (screens[sn - 1].exitX == null) screens[sn - 1] = withExit(screens[sn - 1], 825);
  return { ...x, screens };
};
let tail = 0; // how far the last measured candidate's uncapped mean is above TAIL
function deaths(s, runs) {
  const def = context === 'level' ? upTo(s) : wrap(s);
  let n = 0;
  let raw = 0;
  for (let k = 0; k < runs; k++) {
    const res = playBot(def, makeCiBot(80, 700000 + lid * 1000 + k));
    if (res.stuck || res.softlock) return Infinity;
    const here = res.deathsByScreen[sn - 1] || 0;
    n += context === 'level' ? Math.min(here, Math.max(4, TAIL + 2)) : res.deaths;
    raw += here;
  }
  tail = context === 'level' ? Math.max(0, raw / runs - TAIL) : 0;
  return n / runs;
}

/** The trap keeps meaning the same thing: same order of marks, same side of its block, a fall still goes down. */
function sameLesson(s) {
  const marks = (x) => (x.traps || []).map((t, i) => [t.at ?? 0, i]).sort((a, b) => a[0] - b[0]).map((p) => p[1]).join();
  if (marks(s) !== marks(original)) return false;
  return (s.traps || []).every((t, i) => {
    const o = original.traps[i];
    const side = (x, trap) => Math.sign(trap.at - (x.blocks[trap.block].x + x.blocks[trap.block].w / 2));
    if (t.at != null && t.block != null && side(s, t) !== side(original, o)) return false;
    return !(t.kind === 'faller' && t.rest != null && t.rest <= s.blocks[t.block].y);
  });
}

function problem(s) {
  const def = wrap(s);
  if (validateLevel(def).length || !sameLesson(s)) return 'invalid';
  if (!idleBefore && idle(s)) return 'doing nothing wins';
  if (!stillBefore && still(s)) return 'a still light wins';
  if (trackerBefore && runGame(def, tracker(), { maxSeconds: 30 }).mode !== 'VICTORY') return 'tracker falls';
  const w = measureWindow(inLevel(s), sn - 1);
  if (w.timed && !w.unbounded && w.widthMs < windowNeed) return 'timing window';
  if (runGame(def, holdStill(), { maxSeconds: 30 }).mode === 'VICTORY' && !idleBefore) return 'doing nothing wins';
  const res = solveScreen(inLevel(s), sn - 1, { slackSteps: [0, 10, 20, 30], quick: false });
  if (!res.solved || res.slack < 30) return 'slack';
  // the unit test compares the solver's "needs movement" with a 4 px brute force: a candidate must not split them
  if (!lunge && res.needsMovement !== !still(s)) return 'solver and brute force disagree about moving';
  if (needed.some((i) => !needs(s, i))) return 'a block stopped mattering';
  for (let k = 0; k < 300; k++) {
    for (const r of REACTS) if (playBot(def, makeCiBot(r, 500000 + lid * 1000 + k)).stuck) return 'bots give up';
  }
  return null;
}

function legalLight(s) {
  const g = createGame(wrap(s));
  const c = clampLight(g, g.light.lx, g.light.ly);
  return Math.hypot(c.x - g.light.lx, c.y - g.light.ly) < 0.01;
}

function mutate(rng, from) {
  const s = structuredClone(from);
  const step = (amp, unit) => unit * Math.round(rng.range(-amp, amp) / unit);
  const knobs = [
    () => { s.gap.x0 = Math.max(200, s.gap.x0 + step(40, 10)); },
    () => { s.gap.x1 = Math.min(760, s.gap.x1 + step(60, 10)); },
    () => { s.light.x += step(160, 10); },
    () => { s.light.y = Math.max(40, s.light.y + step(40, 2)); }
  ];
  if (s.zone) {
    knobs.push(() => { s.zone.h = Math.max(60, s.zone.h + step(30, 2)); });
    knobs.push(() => { s.zone.w = Math.max(160, s.zone.w + step(160, 20)); s.zone.x = Math.max(130, Math.min(830 - s.zone.w, s.zone.x + step(120, 10))); });
  }
  for (const b of s.blocks) {
    knobs.push(() => { b.w = Math.max(40, b.w + step(50, 2) - 10); }); // leans narrower
    knobs.push(() => { b.w = Math.max(40, b.w + step(50, 2) - 10); });
    knobs.push(() => { b.x += step(60, 10); });
    knobs.push(() => { b.y = Math.max(170, Math.min(290, b.y + step(36, 2))); });
    if (b.rail) knobs.push(() => { b.rail.to += step(60, 10); });
  }
  for (const t of s.traps || []) {
    if (t.at != null) knobs.push(() => { t.at += step(60, 5); });
    if (t.rest != null) knobs.push(() => { t.rest = Math.min(330, t.rest + step(30, 2)); });
  }
  const n = 1 + Math.floor(rng.range(0, 2.999));
  for (let i = 0; i < n; i++) knobs[Math.floor(rng.range(0, knobs.length - 0.001))]();
  return s;
}

const score = (m) => Math.abs(m - goal) + 0.5 * tail;
const rng = makeRng(31000 + lid * 100 + sn + Number(seed) * 7919);
const RUNS = 200;
const startDeaths = deaths(original, RUNS);
const goal = delta != null ? startDeaths + Number(delta) : meanOf(lid) / lv.screens.length;
const startProblem = problem(original);
let best = original;
let bestDeaths = startDeaths;
let bestScore = startProblem ? Infinity : score(startDeaths);
let tried = 0;
let accepted = 0;
const why = {};
const t0 = Date.now();
while (bestScore > 0.1 && Date.now() - t0 < 25 * 60 * 1000) {
  const s = mutate(rng, best);
  tried++;
  if (validateLevel(wrap(s)).length || !legalLight(s)) continue;
  const m = deaths(s, RUNS);
  if (!(score(m) < bestScore - 0.03)) continue;
  const p = problem(s);
  if (p) { why[p] = (why[p] || 0) + 1; continue; }
  best = s;
  bestDeaths = m;
  bestScore = score(m);
  accepted++;
  console.log(`step ${accepted} ${key} ${JSON.stringify({ deaths: m, screen: s })}`);
}
console.log(`::notice title=${key} result::${JSON.stringify({ goal, startProblem, before: startDeaths, after: bestDeaths, tried, accepted, why, screen: best })}`);
