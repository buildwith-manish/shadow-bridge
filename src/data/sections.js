/* =====================================================================
 * REUSABLE SCREEN SECTIONS
 *
 * A section is a function: params -> screen. A screen is one "moment":
 * a left ledge (where the walker waits at the checkpoint), a gap, blocks
 * casting the shadows that bridge it, and a right ledge.
 * All numbers are screen-local (0..960 wide, 540 high).
 *
 * Levels (levels.js) are lists of sections, so a layout is written once
 * and reused or tweaked with overrides.
 * ===================================================================== */

export const block = (x, y, w, h, motion = null) => (motion ? { x, y, w, h, motion } : { x, y, w, h });
/** A block on a rail: it slides to x = `to` while the walker stands on its shadow. */
export const rail = (x, y, w, h, to) => ({ x, y, w, h, rail: { to } });
export const faller = (blockIndex, at, warn = 1.0, rest, crack = true) =>
  ({ kind: 'faller', block: blockIndex, at, warn, ...(rest != null ? { rest } : {}), ...(crack ? {} : { crack: false }) });
/** Ghost trap. No options: never casts a shadow. { at, warn }: fades when passed. { at, solid: true }:
 * ghost until passed, then real. { near }: ghost only while the light is closer than that. */
export const ghost = (blockIndex, opts = {}) => ({ kind: 'ghost', block: blockIndex, ...opts });
/** The Mimic's own block: it leaps into the pit at `clock` seconds; set off sooner and it gets you at `at`. */
export const lunge = (blockIndex, clock, at) => ({ kind: 'lunge', block: blockIndex, clock, at });
/** Level 50: the boss throws this block from the hand at `from` when the walker passes `at`; the raised hand warns first. */
export const hurl = (blockIndex, at, from, warn = 0.8, fly = 0.6) => ({ kind: 'throw', block: blockIndex, at, from, warn, fly });
export const runner = (at, to, warn = 0.2) => ({ at, to, warn });
export const plate = (blockIndex, at, rest) => ({ kind: 'plate', block: blockIndex, at, rest });
export const drift = (axis, amp, speed, phase = 0) => ({ axis, amp, speed, phase });

/* Chapter 3. A second lamp: { aim (deg, 90 = down), spread (deg), at (switch mark, local x), warn, blink: {on, off, phase},
 * sweep: {amp, period, phase}, follow: {dx}, helps }. A lamp's light erases shadow; `helps` makes its shadow a bridge. */
export const lamp = (x, y, opts = {}) => ({ x, y, ...opts });
/** A block that slides toward the light's x while the walker walks, between left edges `min` and `max`. */
export const slider = (x, y, w, h, min, max) => ({ x, y, w, h, slide: { min, max } });
/** Wind: gusts repeat every `period` seconds. { from, to, speed }: speed 1.3 = tailwind, 0.75 = headwind. */
export const gust = (from, to, speed) => ({ from, to, speed });
export const wind = (period, ...gusts) => ({ period, gusts });

/* Chapter 4. A shy stone backs away from the light's x while the walker walks, and goes home when the light has left.
 * opts: { range, speed, back, home, min, max (left-edge limits), park: 'min' | 'max' (it stays once it reaches that end) }. */
export const stone = (x, y, w, h, opts = {}) => ({ x, y, w, h, shy: { ...opts } });
/** A bold stone: the opposite of shy. It comes toward the light's x (within range) and stops under the light. */
export const boldStone = (x, y, w, h, opts = {}) => ({ x, y, w, h, shy: { ...opts, bold: true } });
/** The closed eye of a shy stone on an ordinary block: it never moves. Level 19, screen 1. */
export const looksShy = (x, y, w, h) => ({ x, y, w, h, looksShy: true });
/** A shy door (last screen only): it backs away from the light's x while you walk. { range, speed, back, min, max }, local x. */
export const shyDoor = (opts = {}) => ({ ...opts });
/** A block that turns about its centre, one full turn per `period` seconds (default SPIN_PERIOD), clockwise. */
export const spinner = (x, y, w, h, spin = {}) => ({ x, y, w, h, spin: { ...spin } });
/** A stone that casts a shadow like any block and does nothing else, except sneeze when the walker passes `at`
 * (drawing only: a squint, a puff and the word ACHOO). Level 18, last screen. */
export const sneezer = (x, y, w, h, at) => ({ x, y, w, h, sneeze: { at } });

/* Chapter 5. A moth: { land | at, dir, speed, wobble, flip, leaveAt, stay, fast, size, silent, lure, harmless, perch } (see src/core/moth.js).
 * `land` is a clock time (a moth that may land before GO); `at` is a walker mark (it lands when the walker gets there). */
export const moth = (opts = {}) => ({ ...opts });
/** A giant moth hovering: a block (it casts its own shadow, like any block) that is drawn as a moth, and moves like one. */
export const mothBody = (x, y, w, h, motion = null) => ({ x, y, w, h, mothBody: true, ...(motion ? { motion } : {}) });
/** A portal: two rings on the ground, local x `a` and `b`, each taking in `r` either side. A shadow in one comes out of the other. */
export const portal = (a, b, r) => ({ a, b, ...(r != null ? { r } : {}) });

/** Fully general bridge screen. Every other section builds on it. */
function bridge({ id = 'bridge', gap, light, zone = null, blocks, hint = '', spawnX, traps, sign, boss, lamps, wind: gusts, shyDoor: door, moths, portal, flip, mirror, ceil, frame, hollow, twin, upper }) {
  const s = { id, gap: { x0: gap[0], x1: gap[1] }, light: { x: light[0], y: light[1] }, zone, blocks, hint };
  if (spawnX != null) s.spawnX = spawnX;
  if (frame) s.frame = true; // a silver frame with normal controls
  if (hollow) s.hollow = true; // your own shadow is not solid; a helping mirror's is
  if (twin) s.twin = twin; // the boss copies your light left to right: { x (axis), at, warn, spread }
  if (upper) s.upper = upper; // a second walker above: { y }
  if (ceil) s.ceil = true; // gravity flip: the walker crosses on the ceiling
  if (flip) s.flip = flip; // chapter 6: reversed controls { x, y, until }
  if (traps) s.traps = traps;
  if (sign) s.sign = sign;
  if (boss) s.boss = boss;
  if (lamps) s.lamps = lamps;
  if (gusts) s.wind = gusts;
  if (door) s.shyDoor = door;
  if (moths) s.moths = moths;
  if (portal) s.portal = portal;
  if (mirror) s.mirror = mirror; // chapter 6: { x, y0, y1, helps, break: { at, warn } }
  return s;
}

/** One wide slab. The light height sets how wide its shadow is. */
function slab({ gap = [280, 680], light = [215, 112], at = [350, 250, 260, 28], zone = null, hint = '' } = {}) {
  return bridge({ id: 'slab', gap, light, zone, blocks: [block(...at)], hint });
}

/** Two blocks at different heights: their shadows shift at different speeds. */
function pair({ gap = [270, 690], light = [180, 125], low = [275, 275, 165, 26], high = [425, 190, 165, 26], zone = null, hint = '' } = {}) {
  return bridge({ id: 'pair', gap, light, zone, blocks: [block(...low), block(...high)], hint });
}

/** The sliding rail on its own: step on the shadow and watch the block carry it ahead of you. */
function railAlone({ gap = [260, 700], light = [215, 112], hint = 'Stand on its shadow. Watch the block.' } = {}) {
  return bridge({ id: 'railAlone', gap, light, zone: { x: 130, y: 26, w: 700, h: 110 }, blocks: [rail(300, 250, 170, 26, 480)], hint });
}

/** Wind on its own (level 13, screen 1): a gap too wide for a still light, with two gusts. Nothing else happens. */
function windAlone({ gap = [220, 740], light = [700, 80], hint = 'Gusts push you faster or slower. Keep the shadow under your feet.' } = {}) {
  return bridge({
    id: 'windAlone', gap, light, zone: { x: 130, y: 26, w: 700, h: 110 }, hint,
    blocks: [block(390, 262, 180, 24)], wind: wind(4, gust(1.0, 2.0, 1.3), gust(2.6, 3.4, 0.75))
  });
}

/** The spinning block on its own (level 18, screen 1): a gap, one bar that turns, nothing else happens. Its shadow grows
 * and shrinks as it turns, so the light has to follow it, and the start is the player's timing. */
function spinAlone({ gap = [280, 680], light = [215, 100], hint = 'The block turns. Its shadow grows and shrinks. Keep it under your feet.' } = {}) {
  return bridge({
    id: 'spinAlone', gap, light, zone: { x: 130, y: 26, w: 700, h: 90 }, hint,
    blocks: [spinner(370, 238, 220, 24, { period: 8 })]
  });
}

export const SECTIONS = { bridge, slab, pair, railAlone, windAlone, spinAlone };

/** Build a screen from a named section. */
export function screen(name, params) {
  const make = SECTIONS[name];
  if (!make) throw new Error(`unknown section "${name}"`);
  return make(params);
}

/** The last screen of a level needs a door. */
export function withExit(scr, exitX, door = null) {
  return { ...scr, exitX, ...(door ? { runner: door } : {}) };
}

/** Level metadata + screens. */
export function level(meta, screens) {
  return { ...meta, screens };
}
