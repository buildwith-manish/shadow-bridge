import { CONFIG } from '../config.js';

/* =====================================================================
 * THE ICE LEDGE (chapter 9). Pure functions of the respawn clock and the walker's x. Never random.
 *
 * screen.ice = { slip, speed, to }   (compiled `to` is world x)
 *   slip    the walker cannot stand still: this many seconds after a respawn he slides off without GO
 *           (GO before that still works).
 *   speed   walking speed multiplier while he is left of `to`.
 *   to      where the slide ends and he has his footing again.
 * ===================================================================== */

export const ICE_SLIP_MIN = 1.5; // seconds: the ice is seen, and the light can be placed, before he slides
export const ICE_MAX_SPEED = 2;

/** Speed multiplier at walker x. A screen without ice is always 1. */
export function iceSpeed(screen, x) {
  return screen.ice && x < screen.ice.to ? screen.ice.speed : 1;
}

/** Has a waiting walker started to slide? */
export function iceSlips(screen, clock) {
  return !!screen.ice && clock >= screen.ice.slip - 1e-9;
}

/** What the player can see while waiting: seconds until the walker slides off (null without ice). */
export function iceTell(screen, clock) {
  return screen.ice ? Math.max(0, screen.ice.slip - clock) : null;
}

/** Every mark (screen-local x) where something triggered by the walker's position starts to warn. */
function warnMarks(s) {
  const walk = CONFIG.WALK_SPEED;
  const marks = [];
  const add = (x) => { if (typeof x === 'number') marks.push(x); };
  for (const t of s.traps || []) add(t.at);
  for (const l of s.lamps || []) add(l.at);
  for (const m of s.moths || []) {
    if (m.at != null) add(m.at - CONFIG.MOTH_WARN * walk);
    add(m.leaveAt);
  }
  add(s.runner?.at);
  add(s.mirror?.break?.at);
  add(s.twin?.at);
  add(s.card?.at);
  if (s.flip?.from != null) add(s.flip.from - CONFIG.CUE_WARN * walk);
  for (const w of s.dark || []) add(w.from - (w.warn != null ? w.warn : 0.6) * walk);
  return marks;
}

/** Problems with one screen's ice (screen-local data, spawn x `sp`). */
export function iceProblems(s, sp) {
  const errs = [];
  const i = s.ice;
  if (!(i.slip >= ICE_SLIP_MIN)) errs.push(`ice: he waits at least ${ICE_SLIP_MIN} s before sliding`);
  if (!(i.speed > 1 && i.speed <= ICE_MAX_SPEED)) errs.push(`ice: speed is above 1 and at most ${ICE_MAX_SPEED}`);
  if (!(i.to > sp && i.to <= s.gap.x1)) errs.push('ice: it ends between the spawn and the gap end');
  if (s.wind) errs.push('ice: no wind on an ice screen');
  if ((s.dawn || []).some((w) => w.halt != null)) errs.push('ice: no halting wall (it reads the time walked from x)');
  // a faster walker would cut a position-triggered warning short, so those all start after the ice
  if (warnMarks(s).some((x) => x < i.to)) errs.push('ice: every walker-position trigger must be past the ice');
  return errs;
}
