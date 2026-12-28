import { CONFIG } from '../config.js';

/* Chapter 8: Blackout. Pure functions of the walker's x, the respawn clock and the light, so the game, the solver and the
 * bots agree. No randomness.
 *
 * screen.dark: windows { from, to, lock, blind, fake, silent, warn } in world x, compiled from screen-local x.
 *   real window  the world goes dark while the walker is inside it. The bridge stays: shadows do not change.
 *   lock         the light cannot be moved while the walker is inside the window (it stays where it was).
 *   blind        the light is unseen; the block under it hums (see humAt).
 *   fake         the lights only sputter, nothing goes out (level 39).
 *   silent       no sputter beforehand. Allowed only on a window that changes nothing (no lock, no dark Ghost).
 *   warn         seconds of walking the sputter is seen and heard before the window starts (0.6 in chapter 8).
 * screen.dim: { after, flash: { period, len, delay } } the world goes dark `after` seconds into the screen (before GO); a
 *   lightning flash shows it again for `len` seconds every `period`.
 */

export const DARK_WARN = 0.6;

/** The window the walker's x is inside, or null. */
export function darkAt(s, x) {
  const d = s.dark;
  if (!d) return null;
  for (let i = 0; i < d.length; i++) if (x >= d[i].from && x < d[i].to) return d[i];
  return null;
}

/** Is the light locked at the walker's x? */
export const lockedAt = (s, x) => !!darkAt(s, x)?.lock;

/** The walker's x at which a window's sputter begins. */
export const sputterFrom = (w) => w.from - w.warn * CONFIG.WALK_SPEED;

/** Is the world dark at the walker's x (a real window)? */
export function blackoutAt(s, x) {
  const w = darkAt(s, x);
  return !!(w && !w.fake);
}

/** Are the lights sputtering at the walker's x: the warning before a window, or a fake window itself. */
export function sputterAt(s, x) {
  const d = s.dark;
  if (!d) return false;
  for (let i = 0; i < d.length; i++) {
    const w = d[i];
    if (w.fake) { if (x >= sputterFrom(w) && x < w.to) return true; continue; }
    if (!w.silent && x >= sputterFrom(w) && x < w.from) return true;
  }
  return false;
}

/** Lightning: is a flash showing at this clock? */
export function flashOn(f, clock) {
  if (!f) return false;
  const k = clock - (f.delay || 0);
  return k >= 0 && k % f.period < f.len;
}

/** Has the screen gone dark before the walk (memory screens)? Flashes light it again. */
export function dimmedAt(s, clock) {
  if (!s.dim || clock < s.dim.after) return false;
  return !flashOn(s.dim.flash, clock);
}

/** What the player sees: 0 lit, 1 dark. A sputter flickers in between. Used by the drawing and the tests. */
export function darkness(s, x, clock, walking) {
  if (dimmedAt(s, clock)) return 1;
  return walking && blackoutAt(s, x) ? 1 : 0;
}

/** The hum of the block nearest above the light, for a blind drag: 0 (far) to 1 (right over a block's middle). */
export function humAt(blocks, lx, ly) {
  let best = 0;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (ly > b.y) continue; // the light is above its blocks
    const reach = b.w / 2 + 140;
    const k = Math.max(0, 1 - Math.abs(lx - (b.x + b.w / 2)) / reach);
    if (k > best) best = k;
  }
  return best;
}

/* The Lamp Eater (level 40). eater: [{ x, y, r, mode, period, delay, warn, hold }] in world x. Each period it hunts, then its eyes
 * brighten for `warn` seconds (the warning), then it lunges for `hold` seconds. At the lunge:
 *   avoid  a light within r of (x, y) is eaten (goes out)
 *   lure   a light NOT within r of (x, y) is eaten: stay beside the decoy and it eats the wrong one
 * A pure function of the respawn clock and the light, like the drips. */
export function eaterStates(list, clock) {
  return list.map((e) => {
    const k = clock - e.delay;
    if (k < 0) return { ...e, warning: false, lunge: false };
    const t = k % e.period;
    const lungeAt = e.period - e.hold;
    return { ...e, warning: t >= lungeAt - e.warn && t < lungeAt, lunge: t >= lungeAt };
  });
}

/** Is a light at world (lx, ly) being eaten right now? */
export function eaten(states, lx, ly) {
  for (let i = 0; i < states.length; i++) {
    const s = states[i];
    if (!s.lunge) continue;
    const d = Math.hypot(lx - s.x, ly - s.y);
    if (s.mode === 'lure' ? d > s.r : d <= s.r) return true;
  }
  return false;
}
