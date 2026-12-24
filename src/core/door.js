import { CONFIG } from '../config.js';

/* =====================================================================
 * THE SHY DOOR (level 19, last screen). Pure functions, no DOM, no clock, no randomness.
 * Game, renderer and bots all use these, so the door is the same everywhere.
 *
 * The door reacts to the light's x the way a shy stone does: while the walker walks, a light closer than `range`
 * to the door makes it back away (away from the light, at `speed`); a light farther than that lets it drift back
 * home (at `back`). Like a stone it never moves while the walker waits, so every try starts from the same place.
 * It is kept between `min` and `max`. The next place depends only on where the door is and where the light is.
 * It cannot cost a life (the ledge is solid): it costs the walker time and makes the player look at the light.
 *
 * Compiled data (world x): { home, range, speed, back, min, max }.
 * ===================================================================== */

/** Defaults filled in for a screen's `shyDoor` field. Screen-local numbers in, screen-local numbers out. */
export function shyDoorOf(s) {
  const d = s.shyDoor;
  return {
    range: d.range != null ? d.range : CONFIG.SHY_DOOR_RANGE,
    speed: d.speed != null ? d.speed : CONFIG.SHY_DOOR_SPEED,
    back: d.back != null ? d.back : CONFIG.SHY_DOOR_BACK,
    min: d.min != null ? d.min : s.gap.x1 + 30,
    max: d.max != null ? d.max : CONFIG.VIEW_X1 - 24
  };
}

/** New offset of the door (from its home) after one tick, for a light at world x `wlx`. */
export function shyDoorStep(sd, wlx, off) {
  const x = sd.home + off;
  const d = wlx - x; // > 0: the light is to the right of the door
  const dist = Math.abs(d);
  let nx;
  if (dist < sd.range) {
    nx = x + (d > 0 ? -1 : 1) * Math.min(sd.range - dist, sd.speed * CONFIG.DT); // never past the edge of its fear
  } else {
    const home = sd.home - x;
    let go = Math.min(Math.abs(home), sd.back * CONFIG.DT);
    if (home * d > 0) go = Math.min(go, dist - sd.range); // home is past the light: wait at the edge of its fear
    nx = x + Math.sign(home) * go;
  }
  return Math.max(sd.min, Math.min(sd.max, nx)) - sd.home;
}
