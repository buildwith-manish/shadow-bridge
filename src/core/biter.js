import { CONFIG } from '../config.js';
import { wet } from './drip.js';
import { buildBlockShadowPolygon, isPointInPolygonWithTolerance } from '../geometry.js';

/* Chapter 7: the Biter. It lives in a section [bx, bx + bw] of a block. The ground shadow of that section is its mouth:
 * while shut it holds nobody, then it opens again. It wakes when the walker passes `at`, shows its eyes for `warn`
 * seconds, snaps shut for `shut` seconds, and repeats every `period` seconds. A pure function of the walker's x. */

export function biterPhase(t, walkerX) {
  const e = (walkerX - t.at) / CONFIG.WALK_SPEED - t.warn;
  if (t.jamX != null && walkerX >= t.jamX) return 'jammed'; // a falling block has landed in its mouth
  if (t.dozing || walkerX < t.at || (t.lull && walkerX >= t.lull.from && walkerX < t.lull.to)) return 'asleep'; // lull: watching a moth
  if (e < 0) return 'warn';
  const k = e % t.period;
  if (k < t.shut) return 'shut';
  return k >= t.period - t.warn ? 'warn' : 'open';
}

/** The walker x at which the Faller `f` has landed: its warning, then the drop from y to its resting height. */
export const landingX = (f, y, rest) => f.at + (f.warn + Math.sqrt((2 * Math.max(0, rest - y)) / CONFIG.GRAVITY)) * CONFIG.WALK_SPEED;

/** The section of block b that is the mouth. */
export const mouthOf = (b) => ({ x: b.x + b.biter.bx, y: b.y, w: b.biter.bw, h: b.h, range: b.range });

/** Is the ground point (x, y) inside a shut mouth, for a light at (lx, ly)? */
export function inMouth(blocks, lx, ly, x, y = CONFIG.BRIDGE_Y) {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (!b.biter || b.biter.yawn || biterPhase(b.biter, x) !== 'shut') continue; // a yawner never bites
    const poly = buildBlockShadowPolygon(lx, ly, mouthOf(b), 0);
    if (poly && isPointInPolygonWithTolerance(x, y, poly, 0)) return true;
  }
  return false;
}

/** A friendly Biter carries the walker: anywhere in its carry stretch the walker is held, whatever the light does. */
export const riding = (blocks, x) => blocks.some((b) => b.biter?.carry && x >= b.biter.carry.from && x <= b.biter.carry.to);

/** Level 35: a tickled Biter sneezes and carries the walker. It holds them in its stretch [from, to] only while the light
 * is within `near` of its block: take the light away and the ride stops. No history, so the game and the bots agree. */
export function sneezeRide(blocks, lx, ly, x) {
  if (blocks[0]?.drips && wet(blocks[0].drips, lx, ly)) return false; // a wet light tickles nobody
  return blocks.some((b) => {
    const s = b.biter?.sneeze;
    if (!s || x < s.from || x > s.to) return false;
    return Math.hypot(Math.max(b.x - lx, 0, lx - b.x - b.w), Math.max(b.y - ly, 0, ly - b.y - b.h)) <= s.near;
  });
}
