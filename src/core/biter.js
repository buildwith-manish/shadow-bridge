import { CONFIG } from '../config.js';
import { buildBlockShadowPolygon, isPointInPolygonWithTolerance } from '../geometry.js';

/* Chapter 7: the Biter. It lives in a section [bx, bx + bw] of a block. The ground shadow of that section is its mouth:
 * while shut it holds nobody, then it opens again. It wakes when the walker passes `at`, shows its eyes for `warn`
 * seconds, snaps shut for `shut` seconds, and repeats every `period` seconds. A pure function of the walker's x. */

export function biterPhase(t, walkerX) {
  const e = (walkerX - t.at) / CONFIG.WALK_SPEED - t.warn;
  if (walkerX < t.at) return 'asleep';
  if (e < 0) return 'warn';
  const k = e % t.period;
  if (k < t.shut) return 'shut';
  return k >= t.period - t.warn ? 'warn' : 'open';
}

/** The section of block b that is the mouth. */
export const mouthOf = (b) => ({ x: b.x + b.biter.bx, y: b.y, w: b.biter.bw, h: b.h });

/** Is the ground point (x, y) inside a shut mouth, for a light at (lx, ly)? */
export function inMouth(blocks, lx, ly, x, y = CONFIG.BRIDGE_Y) {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (!b.biter || biterPhase(b.biter, x) !== 'shut') continue;
    const poly = buildBlockShadowPolygon(lx, ly, mouthOf(b), 0);
    if (poly && isPointInPolygonWithTolerance(x, y, poly, 0)) return true;
  }
  return false;
}
