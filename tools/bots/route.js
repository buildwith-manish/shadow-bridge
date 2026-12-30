import { CONFIG } from '../../src/config.js';
import { clampLight, createGame, gameAtScreen, mothLanded, step } from '../../src/core/game.js';

/** The shake a route performs: the pointer alternates by this much every tick, so every tick is a turn-around worth this much
 * (CONFIG.SHAKE_NEEDED / WIGGLE_STEP ticks shake every landed moth off). The solver uses the same number. */
export const WIGGLE_STEP = 8;
const wiggle = (g) => {
  const b = g.pointer || { x: g.light.lx, y: g.light.ly };
  return { target: { x: b.x + (g.tick % 2 ? WIGGLE_STEP : -WIGGLE_STEP), y: b.y } };
};
/** A moth that is on the light, or lands on it on this very tick. */
const mothSitting = (g) => {
  const s = g.level.screens[g.checkpoint];
  return g.moths.some((st, i) => s.moths[i].acts && !st.gone && st.landAt != null && mothLanded(st.landAt, g.clock + CONFIG.DT));
};

/* =====================================================================
 * ROUTES
 *
 * A route is the saved answer for one screen:
 *   { screen, goClock, slice, path: [[x, y], ...], shakes?, park?, swaps? }
 * goClock : clock value when GO is pressed (the light waits at path[0])
 * path[k] : where the light has to be at the end of slice k after GO.
 *           While a slice runs, the pointer sits on path[k].
 * park    : twin lamps: where to leave the second lamp before GO
 * swaps   : twin lamps: the slices whose first tick presses swap
 * Replaying a route through the real step() is the proof.
 * ===================================================================== */

/** The optional fields of a route (or of a search result that becomes one). */
export const extras = (r) => ({ ...(r.shakes ? { shakes: r.shakes } : {}), ...(r.park ? { park: r.park } : {}), ...(r.swaps ? { swaps: r.swaps } : {}) });

/** Controller for one route list (one entry per screen). Same input shape as the game's input. */
export function routeController(routes, { perturb = null, shift = 0 } = {}) {
  const byScreen = new Map(routes.map((r) => [r.screen, r]));
  let readyEp = 0; // moth visits that ended before GO (the route's `shakes` list starts after them)
  return (g) => {
    const r = byScreen.get(g.checkpoint);
    if (!r) return {};
    // perturb(n) -> [dx, dy]: how far the finger is off the route, n = ticks walked
    const off = (n) => (perturb ? perturb(n) : [0, 0]);
    const o0 = off(0);
    const start = [r.path[0][0] + o0[0], r.path[0][1] + o0[1]];
    if (g.mode === 'READY') {
      readyEp = g.mothEp;
      if (mothSitting(g)) return wiggle(g); // a moth landed before GO: shake it off first
      const inp = { target: { x: start[0], y: start[1] } };
      if (r.park && g.second) { // carry the held lamp to the parking spot, swap, then take the other to the start
        const spot = { x: r.park[0] + o0[0], y: r.park[1] + o0[1] };
        const to = clampLight(g, spot.x, spot.y);
        if (Math.hypot(g.second.lx - to.x, g.second.ly - to.y) >= 0.01) {
          return Math.hypot(g.light.lx - to.x, g.light.ly - to.y) < 0.01 ? { swap: true, target: inp.target } : { target: spot };
        }
      }
      // the light can only get as far as the game lets it (zone, view edge)
      const reach = clampLight(g, start[0], start[1]);
      const atStart = Math.hypot(g.light.lx - reach.x, g.light.ly - reach.y) < 0.01;
      if (atStart && g.clock + 1e-6 >= r.goClock) inp.go = true;
      return inp;
    }
    if (g.mode === 'WALKING') {
      const s = g.level.screens[g.checkpoint];
      const perTick = CONFIG.WALK_SPEED * CONFIG.DT;
      // ticks walked so far (with wind the speed varies, so count the ticks since GO instead of dividing the distance)
      // (and on the way back to a door behind the start the distance from the spawn goes down again)
      const behind = g.level.turnX != null && g.checkpoint === g.level.screens.length - 1;
      const n = s.wind || s.ice || behind ? g.tick - g.goTick + 1 : Math.round((g.walker.x - s.spawnX) / perTick);
      const k = Math.min(r.path.length - 1, Math.max(0, Math.ceil((n + 1 + shift) / r.slice)));
      const p = r.path[k];
      const at = r.shakes ? r.shakes[g.mothEp - readyEp] : null; // the wiggle of this moth visit, if the route shakes it off
      if (at != null && n + 1 >= at && mothSitting(g)) return wiggle(g);
      const o = off(n);
      const target = { x: p[0] + o[0], y: p[1] + o[1] };
      const m = n + shift; // m = (k - 1) * slice on the first tick of slice k
      return r.swaps && m % r.slice === 0 && r.swaps.includes(m / r.slice + 1) ? { swap: true, target } : { target };
    }
    return {};
  };
}

/** Replay one screen from its checkpoint through step(). ok = reached the next checkpoint (or won) with 0 deaths. */
export function replayScreen(levelDef, screenIndex, route, { maxSeconds = 30, perturb = null, shift = 0 } = {}) {
  const g = gameAtScreen(levelDef, screenIndex);
  const ctl = routeController([route], { perturb, shift });
  const last = screenIndex === levelDef.screens.length - 1;
  const maxTicks = Math.round(maxSeconds / CONFIG.DT);
  while (g.tick < maxTicks) {
    step(g, ctl(g));
    if (g.deaths > 0) return { ok: false, reason: 'died', ticks: g.tick, x: g.walker.x };
    if (last ? g.mode === 'VICTORY' : g.checkpoint > screenIndex) return { ok: true, ticks: g.tick };
  }
  return { ok: false, reason: 'timeout', ticks: g.tick };
}

/** Replay a whole level in one run. Returns the finished game. */
export function replayLevel(levelDef, routes, { maxSeconds = 300 } = {}) {
  const g = createGame(levelDef);
  const ctl = routeController(routes);
  const maxTicks = Math.round(maxSeconds / CONFIG.DT);
  while (g.tick < maxTicks && g.mode !== 'VICTORY') step(g, ctl(g));
  return g;
}

/**
 * Slack proof by replay: the finger is r units off the route the whole time,
 * in 8 fixed directions and in 8 circling patterns (different speeds and phases).
 * Slack r holds only if every one of these replays beats the screen with 0 deaths.
 */
export function slackReplays(r) {
  const out = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const o = [Math.cos(a) * r, Math.sin(a) * r];
    out.push(() => o);
  }
  for (let i = 0; i < 8; i++) {
    const phase = (i * Math.PI) / 4 + 0.3;
    const omega = (i % 2 ? 1 : -1) * (1.5 + i * 0.7); // rad/s, up to about 6.4
    out.push((n) => {
      const a = phase + omega * n * CONFIG.DT;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
  }
  return out;
}

export function verifySlack(levelDef, screenIndex, route, r) {
  if (r <= 0) return replayScreen(levelDef, screenIndex, route);
  for (const perturb of slackReplays(r)) {
    const rep = replayScreen(levelDef, screenIndex, route, { perturb });
    if (!rep.ok) return rep;
  }
  return { ok: true };
}
