import { clockPeriod, dawnCaught, dawnStates, gameAtScreen, lungeClock } from '../../src/core/game.js';
import { CONFIG } from '../../src/config.js';
import { goClocks, parkSpots, searchScreen, SLICE_TICKS } from './solver.js';
import { extras, replayScreen } from './route.js';

/* Trap screens. Traps fire by position, so the GO clock does not matter; what matters is how
 * early or late the finger may be. A window of W ms means there is a route that still wins when
 * the whole finger motion runs W/2 early or W/2 late (searched, then replayed through step()). */
export const TRAP_WINDOWS = [600, 450, 300, 150];
export const TIMED_TRAPS = ['faller', 'plate', 'ghost', 'lunge', 'biter', 'throw'];
/** A ghost with no mark never changes, so it has no timing. */
export const isTimed = (t) => !(t.kind === 'ghost' && t.at == null && !t.dark);

export function measureTrapWindow(levelDef, screenIndex) {
  const base = gameAtScreen(levelDef, screenIndex);
  const leap = lungeClock(base.level.screens[screenIndex]);
  const mothy = base.level.screens[screenIndex].moths.some((m) => m.acts && m.fast == null);
  const soonest = leap ? leap + 0.5 : mothy ? goClocks(base.level.screens[screenIndex])[0] : WINDOW_START; // a moth screen: the soonest GO clock the solver can model
  const ice = base.level.screens[screenIndex].ice;
  const start = ice ? Math.min(soonest, ice.slip) : soonest;
  // Chapter 3 screens (a lamp or a slider on it): look first for a route that also keeps WINDOW_SLACK units of finger
  // slack, since a route that sits on the edge of what is possible fails the moment the finger is a tick off. The window
  // is still only counted when the route survives the early and the late replay through step(), so nothing is looser.
  const sc = base.level.screens[screenIndex];
  const robust = (sc.lamps && sc.lamps.length) || (sc.mirrors && sc.mirrors.length) || sc.blocks.some((b) => b.slide);
  // A moth lands by the walker's position, but the search's finger-shift test moves the walker and the blocks against a light that
  // keeps its own time, which a carried light cannot follow. So on a moth screen a route is also tried the other way round: found
  // without a shift (with some slack, which also covers a finger that is off), then replayed with the finger early and late.
  const mothRoutes = [];
  if (mothy) {
    for (const r of [WINDOW_SLACK, 20, 10, 0]) {
      const res = searchScreen(base, screenIndex, start, { r, speedFrac: 0.85 });
      if (res.found) mothRoutes.push({ screen: screenIndex, goClock: res.goClock, slice: SLICE_TICKS, path: res.path, ...extras(res) });
    }
  }
  // Twin lamps: the player may leave the second lamp anywhere before GO, as the solver does. Search from the spots that
  // have a route at all (where it starts comes first); every route is still replayed early and late through step().
  let parks = [undefined];
  if (sc.twinLight) {
    const good = [];
    for (const park of parkSpots(base, screenIndex)) {
      if (searchScreen(base, screenIndex, start, { speedFrac: 0.85, park }).found) good.push(park);
      if (good.length >= 6) break;
    }
    if (good.length) parks = good;
  }
  for (const widthMs of TRAP_WINDOWS) {
    const shift = Math.round(widthMs / 2000 / CONFIG.DT);
    for (const route of mothRoutes) {
      if ([-shift, 0, shift].every((d) => replayScreen(levelDef, screenIndex, route, { shift: d }).ok)) return { widthMs };
    }
    for (const [r, park] of (robust ? [WINDOW_SLACK, 0] : [0]).flatMap((x) => parks.map((p) => [x, p]))) {
      const res = searchScreen(base, screenIndex, start, { shift, speedFrac: 0.85, ...(r ? { r } : {}), ...(park ? { park } : {}) });
      if (!res.found) continue;
      const route = { screen: screenIndex, goClock: res.goClock, slice: SLICE_TICKS, path: res.path, ...extras(res) };
      if ([-shift, 0, shift].every((d) => replayScreen(levelDef, screenIndex, route, { shift: d }).ok)) return { widthMs };
    }
  }
  return { widthMs: 0 };
}

/* =====================================================================
 * SAFE TIMING WINDOW
 *
 * A screen has a timed hazard when something on it moves on the clock
 * that restarts at every respawn (today: blocks with `motion`; traps
 * arrive in phase 3). The player chooses WHEN to press GO, so the clock
 * value at GO is the timing decision.
 *
 * The window is the longest run of GO clocks, on a 25 ms grid over one
 * full period of the motion, for which the solver's search still finds a
 * way across the gap with WINDOW_SLACK units of finger error allowed
 * (the same search and the same support test as the solver, so it uses
 * the game's own shadow geometry, light speed cap and light zone).
 * The motion is periodic, so the run may wrap around the end of the period.
 *
 * A run of n feasible samples spans (n - 1) * 25 ms: a lower bound of the
 * true window. If every sample works, the screen has no restricted timing
 * (unbounded).
 * ===================================================================== */

export const WINDOW_STEP = 0.025;   // seconds between GO clocks tried
export const WINDOW_SLACK = 30;     // units of finger error the search must survive (LEVELS.md: loose dragging)
export const WINDOW_START = 1.0;    // first GO clock tried, same as the solver's
export const MAX_PERIOD = 24;       // seconds, same cap as the solver's goClocks()

/** Kinds of timed hazard on a raw screen definition. `unknown` = something this tool cannot measure. */
export function hazardsOf(screenDef) {
  const kinds = new Set();
  const unknown = [];
  if ((screenDef.dawn || []).some((q) => q.kill !== false || q.eats !== false)) kinds.add('dawn'); // chapter 9 (a painted wall is none)
  if (screenDef.ice) kinds.add('ice');
  for (const b of screenDef.blocks || []) if (b.motion) kinds.add('drift');
  for (const b of screenDef.blocks || []) if (b.spin) kinds.add('spin');
  for (const m of screenDef.moths || []) if (!m.harmless) kinds.add('moth'); // chapter 5: a moth that lands (a harmless one is no hazard)
  for (const l of screenDef.lamps || []) { // chapter 3: lamps and wind
    if (l.blink) kinds.add('lamp-blink');
    if (l.sweep) kinds.add('lamp-sweep');
    if (l.follow) kinds.add('lamp-follow');
    if (l.at != null) kinds.add('lamp-switch');
  }
  if (screenDef.mirror && screenDef.mirror.break) kinds.add('mirror-break'); // chapter 6
  if (screenDef.mirror && screenDef.mirror.turn) kinds.add('mirror-turn');
  if (screenDef.twin && screenDef.twin.at != null) kinds.add('twin');
  if (screenDef.wind) kinds.add('wind');
  if (screenDef.drips && screenDef.drips.length) kinds.add('drip'); // level 35
  if (screenDef.eater && screenDef.eater.length) kinds.add('eater'); // level 40
  if (screenDef.traps && screenDef.traps.length) {
    for (const t of screenDef.traps) {
      if (t && TIMED_TRAPS.includes(t.kind)) { if (isTimed(t)) kinds.add(t.kind); }
      else unknown.push(t && t.kind ? String(t.kind) : 'trap');
    }
  }
  return { kinds: [...kinds].sort(), unknown };
}

function periodOf(screen) {
  const moving = screen.blocks.filter((b) => b.motion);
  return Math.min(MAX_PERIOD, Math.max(...moving.map((b) => (2 * Math.PI) / Math.max(0.05, b.motion.speed))));
}

/**
 * Measure one screen.
 * Returns { timed: false } or
 * { timed: true, periodS, samples, feasible, unbounded, widthMs, runs: [{ fromS, widthMs }] }.
 */
export function measureWindow(levelDef, screenIndex, { slack = WINDOW_SLACK, step = WINDOW_STEP } = {}) {
  const base = gameAtScreen(levelDef, screenIndex);
  const screen = base.level.screens[screenIndex];
  const moving = screen.blocks.some((b) => b.motion);
  // position-driven timing: a trap, a switch lamp, a lamp that follows the walker (finger early or late)
  const mothy = screen.moths.some((m) => m.acts); // a moth lands on its own clock: the GO clock is the player's timing decision, like a blink
  const timedOther = screen.traps.some(isTimed) || screen.lamps.some((l) => l.at != null || l.follow) || screen.mirrors.some((m) => m.brk || (m.twin && m.at != null));
  const timedTraps = timedOther || mothy;
  const clocked = clockPeriod(screen) > 0; // blink, sweep, wind: the GO clock is the player's timing decision
  if (screen.ice || (screen.dawn || []).some((w) => w.kill || w.eats)) {
    if (moving && timedOther) return { timed: true, periodS: 0, samples: 0, feasible: 0, unbounded: false, widthMs: 0, runs: [] };
    const go = measureGoWindow(base, screenIndex, { slack, step, shift: timedOther ? Math.round(0.15 / 2 / CONFIG.DT) : 0 });
    if (timedTraps && !moving && !clocked) { // position traps as well: the tighter of the two windows counts
      const t = measureTrapWindow(levelDef, screenIndex);
      if (t.widthMs < go.widthMs) return { ...go, unbounded: false, widthMs: t.widthMs };
    }
    return go;
  }
  if (timedTraps && !moving && !clocked) {
    const t = measureTrapWindow(levelDef, screenIndex);
    return { timed: true, periodS: 0, samples: 0, feasible: 0, unbounded: false, widthMs: t.widthMs, runs: [] };
  }
  if (!moving && !clocked) return { timed: false };
  // moving blocks together with traps or lamps are not measured: fail loudly
  if (moving && (timedOther || clocked)) return { timed: true, periodS: 0, samples: 0, feasible: 0, unbounded: false, widthMs: 0, runs: [] };

  // clock-driven: every GO clock of one common period. With position traps on the screen the route must also
  // survive a finger 150 ms early or late (9 ticks, the same size as the smallest trap window).
  const shift = timedOther ? Math.round(0.15 / 2 / CONFIG.DT) : 0;
  const period = clocked ? Math.min(MAX_PERIOD, clockPeriod(screen)) : periodOf(screen);
  const n = Math.round(period / step);
  const ok = new Array(n);
  let feasible = 0;
  for (let i = 0; i < n; i++) {
    const t = Math.round((WINDOW_START + i * step) * 1000) / 1000;
    ok[i] = !!searchScreen(base, screenIndex, t, { r: slack, speedFrac: 0.85, shift }).found;
    if (ok[i]) feasible++;
  }
  if (feasible === n) return { timed: true, periodS: round3(period), samples: n, feasible, unbounded: true, widthMs: Infinity, runs: [] };

  // runs of consecutive feasible samples, cyclic
  const runs = [];
  const first = ok.indexOf(false); // a sample that is not feasible: start scanning right after it
  let len = 0;
  let from = 0;
  for (let k = 1; k <= n; k++) {
    const i = (first + k) % n;
    if (ok[i]) {
      if (len === 0) from = i;
      len++;
    } else if (len > 0) {
      runs.push({ fromS: round3(WINDOW_START + from * step), widthMs: Math.round((len - 1) * step * 1000) });
      len = 0;
    }
  }
  const widthMs = runs.length ? Math.max(...runs.map((r) => r.widthMs)) : 0;
  return { timed: true, periodS: round3(period), samples: n, feasible, unbounded: false, widthMs, runs };
}

/* Chapter 9: a wall or ice makes the GO clock a one-off choice, not a cycle. Sample from WINDOW_START until the walker
 * would have slid off (ice) or been taken where he stands (wall). Stops once a run is GO_RUN_ENOUGH long, so the width
 * reported is a lower bound. */
export const GO_RUN_ENOUGH = 2; // seconds, far above the 300 ms a first appearance needs

function measureGoWindow(base, screenIndex, { slack, step, shift }) {
  const s = base.level.screens[screenIndex];
  const walls = s.dawn || [];
  const halts = walls.filter((w) => w.halt != null).map((w) => w.halt);
  const end = Math.min(s.ice ? s.ice.slip : WINDOW_START + MAX_PERIOD, halts.length ? Math.max(...halts) + 1 : Infinity);
  let n = 0, feasible = 0, len = 0, from = 0, widthMs = 0, early = false;
  const runs = [];
  for (let i = 0; ; i++) {
    const t = Math.round((WINDOW_START + i * step) * 1000) / 1000;
    if (t > end + 1e-9 || dawnCaught(dawnStates(s, t, s.spawnX), [], s.spawnX)) break;
    n++;
    if (searchScreen(base, screenIndex, t, { r: slack, speedFrac: 0.85, shift }).found) {
      if (!len) from = t;
      len++;
      feasible++;
      if ((len - 1) * step >= GO_RUN_ENOUGH) { early = true; break; }
    } else if (len) {
      runs.push({ fromS: from, widthMs: Math.round((len - 1) * step * 1000) });
      len = 0;
    }
  }
  if (len) runs.push({ fromS: from, widthMs: Math.round((len - 1) * step * 1000) });
  for (const r of runs) widthMs = Math.max(widthMs, r.widthMs);
  // unbounded only if pressing GO at any clock, or never, is fine: the walker slides or the wall stops by itself
  const restless = walls.every((w) => w.halt != null || (!w.kill && !w.eats));
  const unbounded = !early && n > 0 && feasible === n && (walls.length ? restless : !!s.ice);
  return { timed: true, periodS: 0, samples: n, feasible, unbounded, widthMs: unbounded ? Infinity : widthMs, runs: unbounded ? [] : runs };
}

const round3 = (v) => Math.round(v * 1000) / 1000;
