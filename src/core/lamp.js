import { CONFIG } from '../config.js';
import { buildBlockShadowPolygon, isPointInPolygonWithTolerance } from '../geometry.js';

/* =====================================================================
 * THE SECOND LAMP (chapter 3). Pure functions, no DOM, no clock, no randomness.
 *
 * A lamp is a point light with a beam. Its light ERASES shadow: a walker over the gap needs a shadow
 * of the player's light AND no erasing lamp lighting that spot. A block between the lamp and the ground
 * shields the spot (the lamp's shadow of that block, same polygon and same SHADOW_TOLERANCE as the
 * player's light). A lamp with `helps` is the other way round: the shadow its beam makes is a bridge.
 *
 * Lamp data (compiled, world x):
 *   x, y        position          aim     degrees, 90 = straight down, 0 = right, 180 = left
 *   spread      half angle, deg   at/warn switches on after the walker passes `at` (+ warn seconds, flickers before)
 *   blink       { on, off, phase } seconds, on the respawn clock
 *   sweep       { amp, period, phase } the beam swings amp degrees either side of aim
 *   follow      { dx }            the lamp hangs dx ahead of the walker
 *   helps       true: its shadows are bridges, it never erases
 * ===================================================================== */

export const NO_LAMPS = Object.freeze([]);
const DEG = Math.PI / 180;

/** Is the lamp on, and is it about to come on (the flicker tell)? Pure function of the clock and the walker's x. */
export function lampOnAt(l, clock, walkerX) {
  let on = true;
  let warn = false;
  if (l.at != null && (walkerX - l.at) / CONFIG.WALK_SPEED - l.warn <= 0) {
    on = false;
    warn = walkerX > l.at;
  }
  if (on && l.blink) {
    const cyc = l.blink.on + l.blink.off;
    const t = (((clock + l.blink.phase) % cyc) + cyc) % cyc;
    if (t >= l.blink.on) {
      on = false;
      warn = cyc - t <= CONFIG.BLINK_WARN;
    }
  }
  return { on, warn };
}

/** Where a lamp is and where it points right now. aim and spread in radians. */
export function lampState(l, clock, walkerX, i = 0) {
  const { on, warn } = lampOnAt(l, clock, walkerX);
  let aim = l.aim;
  if (l.sweep) aim += l.sweep.amp * Math.sin((2 * Math.PI * (clock + l.sweep.phase)) / l.sweep.period);
  return { i, x: l.follow ? walkerX + l.follow.dx : l.x, y: l.y, aim: aim * DEG, spread: l.spread * DEG, on, warn, helps: !!l.helps };
}

/** States of every lamp of a compiled screen. A screen without lamps returns the shared empty list. */
export function lampStates(screen, clock, walkerX) {
  const ls = screen.lamps;
  if (!ls || !ls.length) return NO_LAMPS;
  const wx = Number.isFinite(walkerX) ? walkerX : screen.spawnX;
  return ls.map((l, i) => lampState(l, clock, wx, i));
}

/** Is the ground point x inside the lamp's beam (direction and range only, blocks not considered)? */
export function lampReaches(L, x) {
  const dx = x - L.x;
  const dy = CONFIG.BRIDGE_Y - L.y;
  if (dx * dx + dy * dy > CONFIG.LIGHT_RANGE * CONFIG.LIGHT_RANGE) return false;
  const d = Math.atan2(dy, dx) - L.aim;
  return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) <= L.spread;
}

/** Does a block between the lamp and the ground at x shade it? Ghosts and gone blocks shade nothing. */
export function lampShaded(L, blocks, x) {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.ghost || b.gone) continue;
    const poly = buildBlockShadowPolygon(L.x, L.y, b, 0);
    if (poly && isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, poly, CONFIG.SHADOW_TOLERANCE)) return true;
  }
  return false;
}

/** The lamp is on, reaches x, and nothing shields it. */
export function lampLit(L, blocks, x) {
  return L.on && lampReaches(L, x) && !lampShaded(L, blocks, x);
}

/** The lamp makes a shadow at x (on, inside the beam, a block shades it). Used by helper lamps. */
export function lampShadows(L, blocks, x) {
  return L.on && lampReaches(L, x) && lampShaded(L, blocks, x);
}

/**
 * The one support rule for a walker over the gap. `own` = standing in a shadow of the player's light.
 * An erasing lamp that lights x always wins. A helper lamp's shadow is a bridge of its own.
 */
export function lampsAllow(lamps, blocks, x, own) {
  for (let i = 0; i < lamps.length; i++) {
    const L = lamps[i];
    if (!L.helps && lampLit(L, blocks, x)) return false;
  }
  if (own) return true;
  for (let i = 0; i < lamps.length; i++) {
    const L = lamps[i];
    if (L.helps && lampShadows(L, blocks, x)) return true;
  }
  return false;
}

/** Greatest common period of the clock-driven parts of a screen (blink, sweep, wind, spinning blocks), seconds. 0 = none.
 * Works on raw and compiled screens. Periods are compared in whole milliseconds. */
export function clockPeriod(s) {
  const ms = [];
  for (const l of s.lamps || []) {
    if (l.blink) ms.push(Math.round((l.blink.on + l.blink.off) * 1000));
    if (l.sweep) ms.push(Math.round(l.sweep.period * 1000));
  }
  if (s.wind) ms.push(Math.round(s.wind.period * 1000));
  for (const b of s.blocks || []) { // a turning rectangle looks the same again after half a turn
    if (b.spin) ms.push(Math.round((b.spin.period || CONFIG.SPIN_PERIOD) * 500));
  }
  if (!ms.length) return 0;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  return ms.reduce((a, b) => (a / gcd(a, b)) * b) / 1000;
}
