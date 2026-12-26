import { CONFIG } from '../config.js';
/* Chapter 6: reversed controls. A screen may carry flip: { x, y, until } (until = the walker x where control returns to
 * normal). The finger is mapped to a light position as sx * finger + cx (same for y). Only `input.finger` and the arrow
 * keys go through this; `input.target` is already a light position. */

/* Gravity flip (level 28). The simulation stays in its own frame (the walker's ground is always "down"), so shadows,
 * bots and the solver are the same as anywhere. Only the picture and the real player's hand are mirrored top to bottom,
 * which puts the walker on the ceiling. viewY is its own inverse: it turns a picture height into a game height and back. */
export const viewY = (screen, y) => (screen && screen.ceil ? CONFIG.WORLD_H - y : y);

/** Which axes are reversed for a walker at x on this compiled screen. */
export function flipAt(screen, walkerX) {
  const f = screen.flip;
  if (!f || (f.until != null && walkerX >= f.until) || (f.from != null && walkerX < f.from)) return { sx: 1, sy: 1 };
  return { sx: f.x ? -1 : 1, sy: f.y ? -1 : 1 };
}

/** Controls at the start of a screen: reversed axes turn about the light's start, so touching the light does not move it. */
export function startControls(screen, walkerX) {
  if (!screen.flip) return null;
  const { sx, sy } = flipAt(screen, walkerX);
  const p = screen.lightStart;
  return { sx, sy, cx: sx < 0 ? 2 * p.x : 0, cy: sy < 0 ? 2 * p.y : 0, finger: null };
}

export const toTarget = (c, f) => (c ? { x: c.sx * f.x + c.cx, y: c.sy * f.y + c.cy } : f);
/** The finger position that puts the light at p. */
export const toFinger = (c, p) => (c ? { x: (p.x - c.cx) * c.sx, y: (p.y - c.cy) * c.sy } : p);

/** Follow a change of direction mid-screen without moving the light: what the last finger meant stays what it meant. */
export function syncControls(c, screen, walkerX, light) {
  const { sx, sy } = flipAt(screen, walkerX);
  if (sx === c.sx && sy === c.sy) return;
  const f = c.finger || toFinger(c, light);
  const held = toTarget(c, f);
  c.cx = held.x - sx * f.x;
  c.cy = held.y - sy * f.y;
  c.sx = sx;
  c.sy = sy;
}
