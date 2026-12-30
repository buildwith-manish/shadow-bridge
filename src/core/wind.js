import { CONFIG } from '../config.js';
import { iceSpeed } from './ice.js';

/* =====================================================================
 * WIND (level 13). Pure functions of the clock that restarts at each respawn. Never random.
 *
 * screen.wind = { period, gusts: [{ from, to, speed }] }
 * Cycle time t = clock mod period. Inside a gust [from, to) the walker's speed is WALK_SPEED * speed
 * (1.3 = tailwind, 0.7 = headwind). Outside any gust it is 1.
 * ===================================================================== */

/** Speed multiplier at a clock value. A screen without wind (null) is always 1. */
export function windSpeed(wind, clock) {
  if (!wind) return 1;
  const t = ((clock % wind.period) + wind.period) % wind.period;
  for (let i = 0; i < wind.gusts.length; i++) {
    const g = wind.gusts[i];
    if (t >= g.from && t < g.to) return g.speed;
  }
  return 1;
}

/** What the player can see: the speed now, and the gust that starts within WIND_WARN seconds (or null). */
export function windTell(wind, clock) {
  if (!wind) return { speed: 1, coming: null, in: 0 };
  const t = ((clock % wind.period) + wind.period) % wind.period;
  let coming = null;
  let inS = 0;
  for (let i = 0; i < wind.gusts.length; i++) {
    const g = wind.gusts[i];
    const d = (g.from - t + wind.period) % wind.period;
    if (d > 0 && d <= CONFIG.WIND_WARN && (!coming || d < inS)) { coming = g; inS = d; }
  }
  return { speed: windSpeed(wind, clock), coming, in: inS };
}

/**
 * Where the walker is after each tick since GO: xs[n] for n = 0..ticks. The same additions, in the same
 * order, as step() makes, so the solver, the windows tool and the route replay all see the walker where the
 * game puts it. On the first walking tick the clock is goClock + DT.
 */
export function walkerPath(screen, goClock, ticks) {
  const xs = new Float64Array(ticks + 1);
  xs[0] = screen.spawnX;
  for (let j = 1; j <= ticks; j++) {
    xs[j] = xs[j - 1] + CONFIG.WALK_SPEED * CONFIG.DT * (screen.ice ? iceSpeed(screen, xs[j - 1]) : windSpeed(screen.wind, goClock + j * CONFIG.DT));
  }
  return xs;
}

/** The slowest the walker ever goes on this screen (1 without wind). Sizes the solver's time range. */
export function slowestSpeed(screen) {
  if (!screen.wind) return 1;
  return Math.min(1, ...screen.wind.gusts.map((g) => g.speed));
}
