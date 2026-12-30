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
 *   figure      true: the boss's own light (level 50). It cannot erase the shadow the figure itself casts.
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
  return { i, x: l.follow ? walkerX + l.follow.dx : l.x, y: l.y, aim: aim * DEG, spread: l.spread * DEG, on, warn, helps: !!l.helps, ...(l.figure ? { figure: true } : {}) };
}

/** States of every lamp of a compiled screen. A screen without lamps returns the shared empty list. */
export function lampStates(screen, clock, walkerX) {
  const ls = screen.lamps;
  if (!ls || !ls.length) return NO_LAMPS;
  const wx = Number.isFinite(walkerX) ? walkerX : screen.spawnX;
  return ls.map((l, i) => lampState(l, clock, wx, i));
}

/* THE WALL MIRROR (chapter 6). A right-hand wall mirror from y0 to y1 makes a second light: the player's light
 * mirrored across it. That reflection is a lamp like any other (erasing, or `helps`), except that its beam is
 * whatever passes through the glass. Blocks shade it from the mirrored position. A mirror may break once:
 * it cracks when the walker passes `brk.at` and goes out `brk.warn` seconds of walking later. */
export const NO_MIRRORS = Object.freeze([]);

/** Mirrors of a compiled screen for a walker at walkerX. */
export function mirrorStates(screen, walkerX, clock = 0) {
  const ms = screen.mirrors;
  if (!ms || !ms.length) return NO_MIRRORS;
  const wx = Number.isFinite(walkerX) ? walkerX : screen.spawnX;
  return ms.map((m) => {
    if (m.twin) { // the boss's copy of your light (level 30): dark until a silver flash after its mark
      const on = m.at == null || (wx - m.at) / CONFIG.WALK_SPEED - m.warn > 0;
      return { x: m.x, twin: true, spread: m.spread, helps: false, broken: false, on, warn: !on && wx > m.at };
    }
    const broken = !!m.brk && (wx - m.brk.at) / CONFIG.WALK_SPEED - m.brk.warn > 0;
    const state = { x: m.x, y0: m.y0, y1: m.y1, helps: m.helps, broken, warn: !!m.brk && !broken && wx > m.brk.at };
    if (!m.turn) return state;
    // a turning mirror leans to and fro about its middle: tilt > 0 puts its foot further right than its head
    const tilt = tiltAt(m.turn, clock);
    const mid = (m.y0 + m.y1) / 2;
    const half = ((m.y1 - m.y0) / 2) * Math.cos(tilt);
    return { ...state, tilt, y0: mid - half, y1: mid + half };
  });
}

/** The lean of a turning mirror at a clock time, radians. */
export const tiltAt = (turn, clock) => turn.amp * DEG * Math.sin((2 * Math.PI * (clock + (turn.phase || 0))) / turn.period);

/** The reflected lights for a player light at world (lx, ly). A light behind a mirror, or a broken mirror, gives none. */
export function reflections(mirrors, lx, ly) {
  if (!mirrors || !mirrors.length) return NO_LAMPS;
  const out = [];
  for (const m of mirrors) {
    if (m.broken) continue;
    if (m.twin) { // your light copied left to right about m.x: an ordinary erasing light, no glass
      if (m.on) out.push({ x: 2 * m.x - lx, y: ly, aim: Math.PI / 2, spread: m.spread * DEG, on: true, warn: false, helps: false, twin: true });
      continue;
    }
    if (!m.tilt) {
      if (lx >= m.x) continue;
      out.push({ x: 2 * m.x - lx, y: ly, on: true, warn: false, helps: m.helps, mirror: m });
      continue;
    }
    // reflected across the leaning line x = m.x + (y - mid) * t
    const t = Math.tan(m.tilt);
    const e = lx - m.x - t * (ly - (m.y0 + m.y1) / 2);
    if (e >= 0) continue;
    const k = (2 * e) / (1 + t * t);
    out.push({ x: lx - k, y: ly + k * t, on: true, warn: false, helps: m.helps, mirror: m });
  }
  return out;
}

/** The height at which the ray from reflection L to ground point x crosses its mirror, or null (x is behind the mirror). */
export function mirrorHit(L, x) {
  const m = L.mirror;
  if (!m.tilt) {
    if (x >= m.x) return null;
    return L.y + (CONFIG.BRIDGE_Y - L.y) * ((m.x - L.x) / (x - L.x));
  }
  const t = Math.tan(m.tilt);
  const mid = (m.y0 + m.y1) / 2;
  if (x >= m.x + (CONFIG.BRIDGE_Y - mid) * t) return null; // the ground point is behind the glass
  const dy = CONFIG.BRIDGE_Y - L.y;
  const p = (m.x + (L.y - mid) * t - L.x) / (x - L.x - dy * t);
  return p > 0 && p < 1 ? L.y + dy * p : null;
}

/** Is the ground point x inside the lamp's beam (direction and range only, blocks not considered)? */
export function lampReaches(L, x) {
  const dx = x - L.x;
  const dy = CONFIG.BRIDGE_Y - L.y;
  if (dx * dx + dy * dy > CONFIG.LIGHT_RANGE * CONFIG.LIGHT_RANGE) return false;
  if (L.mirror) {
    const y = mirrorHit(L, x);
    return y !== null && y >= L.mirror.y0 && y <= L.mirror.y1;
  }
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
export function lampsAllow(lamps, blocks, x, own, kept = false) { // kept: x is in the figure's own shadow
  for (let i = 0; i < lamps.length; i++) {
    const L = lamps[i];
    if (!L.helps && !(kept && L.figure) && lampLit(L, blocks, x)) return false;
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
  for (const d of s.drips || []) ms.push(Math.round(d.period * 1000)); // level 35
  for (const e of s.eater || []) ms.push(Math.round(e.period * 1000)); // level 40
  for (const m of s.mirrors || (s.mirror ? [s.mirror] : [])) if (m.turn) ms.push(Math.round(m.turn.period * 1000));
  for (const b of s.blocks || []) { // a turning rectangle looks the same again after half a turn
    if (b.spin) ms.push(Math.round((b.spin.period || CONFIG.SPIN_PERIOD) * 500));
  }
  if (!ms.length) return 0;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  return ms.reduce((a, b) => (a / gcd(a, b)) * b) / 1000;
}
