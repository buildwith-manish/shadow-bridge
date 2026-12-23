import { gameAtScreen } from '../../src/core/game.js';
import { searchScreen } from './solver.js';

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
  for (const b of screenDef.blocks || []) if (b.motion) kinds.add('drift');
  if (screenDef.traps && screenDef.traps.length) {
    for (const t of screenDef.traps) unknown.push(t && t.kind ? String(t.kind) : 'trap');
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
  if (!screen.blocks.some((b) => b.motion)) return { timed: false };

  const period = periodOf(screen);
  const n = Math.round(period / step);
  const ok = new Array(n);
  let feasible = 0;
  for (let i = 0; i < n; i++) {
    const t = Math.round((WINDOW_START + i * step) * 1000) / 1000;
    ok[i] = !!searchScreen(base, screenIndex, t, { r: slack, speedFrac: 0.85 }).found;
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

const round3 = (v) => Math.round(v * 1000) / 1000;
