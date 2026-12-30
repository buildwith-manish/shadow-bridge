import { CONFIG } from '../config.js';

/* =====================================================================
 * THE DAWN WALL (chapter 9). Pure functions of the respawn clock and the walker's x. Never random.
 *
 * screen.dawn: a list of walls (compiled, world x). A wall is the leading edge of a sheet of light.
 *   dir     1 comes from behind (lights everything left of the edge), -1 comes from the front (right of it).
 *   from    where the edge is at clock 0. It restarts there at every respawn.
 *   delay   seconds the sky only brightens before the edge moves.
 *   speed   units/s after `delay`.
 *   moves   [{ at, speed }] later speed changes (clock seconds): 0 pauses, negative retreats, faster lunges.
 *   stop    the edge never goes past this x.
 *   halt    a walker still waiting at this clock second stops the wall for good.
 *   kill    false: it never takes the walker (a painted or passing wall). Default true.
 *   eats    false: it leaves block shadows alone. Default true.
 * A block wholly behind the edge casts no shadow. A block with `shade` (a tall block) shelters a walker for
 * `shade` units on its far side from the wall, and is never eaten.
 * ===================================================================== */

export const DAWN_WARN = 0.6;   // seconds the sky brightens before a wall starts, or speeds up
export const DAWN_GRACE = 3;    // a waiting walker always has at least this long on the ledge

const NONE = Object.freeze([]);

/** Seconds the walker has spent walking, from his x (dawn screens have no wind, so x says it). */
const walkedFor = (spawnX, walkerX) => (Number.isFinite(walkerX) ? Math.max(0, walkerX - spawnX) / CONFIG.WALK_SPEED : 0);

/** How far the edge has travelled toward its direction at wall time t (never counting `stop`). */
function travelled(w, t) {
  let d = 0;
  let from = w.delay;
  let speed = w.speed;
  for (let i = 0; i < w.moves.length; i++) {
    const m = w.moves[i];
    if (t <= m.at) break;
    d += speed * (m.at - from);
    from = m.at;
    speed = m.speed;
  }
  if (t > from) d += speed * (t - from);
  return d;
}

/** Where a wall's edge is. */
export function dawnEdge(w, spawnX, clock, walkerX) {
  let t = clock;
  if (w.halt != null) { // the clock at GO is the clock now less the time walked
    const go = clock - walkedFor(spawnX, walkerX);
    if (go >= w.halt - 1e-9) t = Math.min(clock, w.halt);
  }
  const x = w.from + w.dir * travelled(w, t);
  if (w.stop == null) return x;
  return w.dir > 0 ? Math.min(x, w.stop) : Math.max(x, w.stop);
}

/** Every wall of a compiled screen, with its edge now. A screen without walls returns the shared empty list. */
export function dawnStates(screen, clock, walkerX) {
  if (!screen.dawn) return NONE;
  return screen.dawn.map((w) => ({ x: dawnEdge(w, screen.spawnX, clock, walkerX), dir: w.dir, kill: w.kill, eats: w.eats }));
}

/** Marks the blocks each wall has overtaken (b.dawnOut: no shadow). */
export function dawnEat(walls, blocks) {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    let out = false;
    for (let j = 0; j < walls.length && !out; j++) {
      const w = walls[j];
      if (w.eats && !b.shade) out = w.dir > 0 ? b.x + b.w <= w.x : b.x >= w.x;
    }
    b.dawnOut = out;
  }
}

/** Is a walker at x standing in the shade that a tall block throws away from a wall of this direction? */
function sheltered(blocks, dir, x) {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (!b.shade || b.gone) continue;
    if (dir > 0 ? x >= b.x && x <= b.x + b.w + b.shade : x >= b.x - b.shade && x <= b.x + b.w) return true;
  }
  return false;
}

/** Has a wall of light taken the walker at x? */
export function dawnCaught(walls, blocks, x) {
  if (!walls) return false;
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    if (w.kill && (w.dir > 0 ? x <= w.x : x >= w.x) && !sheltered(blocks, w.dir, x)) return true;
  }
  return false;
}

/** What the player can see: for each wall, whether it is about to start or speed up (the sky brightens). */
export function dawnTell(screen, clock) {
  if (!screen.dawn) return NONE;
  return screen.dawn.map((w) => {
    const changes = [{ at: w.delay, speed: w.speed }, ...w.moves];
    let last = 0;
    for (const c of changes) {
      if (c.speed > last && clock >= c.at - DAWN_WARN && clock < c.at) return { coming: c.speed, in: c.at - clock };
      last = c.speed;
    }
    return { coming: null, in: 0 };
  });
}

/** Compiles one screen's walls from screen-local x. */
export function compileDawn(list, o) {
  return list.map((w) => ({
    dir: w.dir || 1, from: o + w.from, delay: w.delay != null ? w.delay : DAWN_WARN, speed: w.speed,
    moves: (w.moves || []).map((m) => ({ at: m.at, speed: m.speed })),
    stop: w.stop != null ? o + w.stop : null, halt: w.halt != null ? w.halt : null,
    kill: w.kill !== false, eats: w.eats !== false
  }));
}

/** Problems with one screen's walls (screen-local data, spawn x `sp`). */
export function dawnProblems(screen, sp) {
  const errs = [];
  if (screen.wind) errs.push('a dawn screen has no wind');
  if (!Array.isArray(screen.dawn) || !screen.dawn.length) return [...errs, 'dawn needs a list of walls'];
  screen.dawn.forEach((raw, i) => {
    const bad = (m) => errs.push(`wall ${i + 1}: ${m}`);
    if (![undefined, 1, -1].includes(raw.dir)) bad('dir is 1 or -1');
    if (!Number.isFinite(raw.from) || !(raw.speed >= 0)) { bad('needs a from x and a speed'); return; }
    const w = compileDawn([raw], 0)[0];
    if (!(w.delay >= DAWN_WARN)) bad(`the sky must brighten at least ${DAWN_WARN} s first`);
    let at = w.delay;
    for (const m of w.moves) {
      if (!Number.isFinite(m.speed) || !(m.at >= at + DAWN_WARN)) bad(`speed changes must be at least ${DAWN_WARN} s apart`);
      at = m.at;
    }
    if (!w.kill) return;
    if (w.dir * (sp - w.from) <= 0) bad('it must start on the far side of the spawn');
    else {
      for (let t = 0; t <= DAWN_GRACE; t += CONFIG.DT) {
        const e = dawnEdge(w, sp, t, sp);
        if (w.dir > 0 ? sp <= e : sp >= e) { bad(`it reaches a waiting walker in under ${DAWN_GRACE} s`); break; }
      }
    }
  });
  return errs;
}
