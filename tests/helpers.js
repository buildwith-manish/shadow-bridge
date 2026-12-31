import { inMouth, sneezeRide } from '../src/core/biter.js';
import { behindPath, progressX, supportedWith as supportedWithLamps, slideStep as slideStepAny, walkerPath as walkerPathAny } from '../src/core/game.js';
import { CONFIG } from '../src/config.js';
import { lampsAllow } from '../src/core/lamp.js';
import { lockedAt } from '../src/core/dark.js';
import { pathClear } from '../tools/bots/chase.js';
import { buildBlockShadowPolygon, isPointInPolygonWithTolerance } from '../src/geometry.js';
import { mothLanded, mothLeaves, mothVelocity } from '../src/core/moth.js';
import { castsShadow, clampLight, createGame, lungeClock, probeBlocks, railStep, step } from '../src/core/game.js';

/* Test helpers. Not a bot: a simple greedy "keep the shadow under my feet"
 * controller used to check the engine works. The real solver is phase 2. */

/* The tracker counts in progress (progressX): equal to the walker's x, except with a door behind the start, where it
 * keeps counting up on the way back. */
const behindHere = (g) => g.level.turnX != null && g.screen === g.level.screens.length - 1;
/** The walker's x at progress p. */
const xAt = (g, p) => (behindHere(g) && p > g.level.turnX ? 2 * g.level.turnX - p : p);

/** Blocks as they will be when the walker has come as far as x (falls, plates and drift included). */
function blocksWhen(g, x) {
  const ahead = Math.max(0, x - progressX(g)) / CONFIG.WALK_SPEED;
  const t = g.mode === 'WALKING' ? ahead : ahead + 0.3;
  return probeBlocks(g, g.screen, g.clock + t, x);
}

function covers(g, blocks, lx, ly, x) {
  // chapter 8, level 38: the companion walks `back` behind and needs shadow too (taught to the test player, owner allowed)
  const comp = g.level.screens[g.screen].companion;
  if (comp && x - comp.back > g.level.screens[g.screen].gap.x0 + CONFIG.EDGE_MARGIN && !coversOne(g, blocks, lx, ly, x - comp.back)) return false;
  return coversOne(g, blocks, lx, ly, x);
}

function coversOne(g, blocks, lx, ly, x) {
  const wx = g.cam.x + lx;
  if (sneezeRide(blocks, wx, ly, x)) return true; // level 35: a sneezing Biter carries the walker (owner approved, 2026-12-28)
  const own = blocks.some((b) => {
    if (!castsShadow(b, wx, ly)) return false;
    const p = buildBlockShadowPolygon(wx, ly, b, 0);
    return p && isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, p, CONFIG.SHADOW_TOLERANCE - 3);
  });
  if (own && inMouth(blocks, wx, ly, x)) return false; // chapter 7: a shut mouth is no ground (owner approved, 2026-12-27)
  // chapter 3: the game's own support rule, an erasing lamp that lights x always wins
  // level 50: as in the game, the figure's own light cannot erase the figure's shadow (taught to the test player)
  const kept = blocks.some((b) => {
    if (!b.figure || !castsShadow(b, wx, ly)) return false;
    const p = buildBlockShadowPolygon(wx, ly, b, 0);
    return p && isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, p, CONFIG.SHADOW_TOLERANCE - 3);
  });
  return blocks.lamps && blocks.lamps.length ? lampsAllow(blocks.lamps, blocks, x, own, kept) : own;
}

/** Chapter 4: where a shy (or bold) stone will be after `dt` seconds of walking if the light stays at world x `wlx`.
 * Closed form of repeated shyStep calls for a light that does not move (the tracker decides again every tick, so
 * this only has to be a good guess): flee or chase at SHY_SPEED, otherwise go home at the slower speed, never into
 * the fear range of a shy stone's light, kept between min and max, a parked stone stays. Returns the new offset. */
function shyAfter(src, wlx, off, dt) {
  const s = src.shy;
  const x0 = src.x + off;
  if (s.park && Math.abs(x0 - s[s.park]) < 1e-6) return off;
  const reach = (from, to, v) => from + Math.sign(to - from) * Math.min(Math.abs(to - from), v * dt);
  const c0 = x0 + src.w / 2;
  const d = wlx - c0;
  let c;
  if (Math.abs(d) < s.range) {
    c = reach(c0, s.bold ? wlx : d > 0 ? wlx - s.range : wlx + s.range, s.speed);
  } else {
    let goal = s.home + src.w / 2;
    if (!s.bold && (goal - c0) * d > 0) goal = d > 0 ? Math.min(goal, wlx - s.range) : Math.max(goal, wlx + s.range);
    c = reach(c0, goal, s.back);
  }
  return Math.max(s.min, Math.min(s.max, c - src.w / 2)) - src.x;
}

/** Chapter 3: where the slider will be when the walker gets to x if the light stays at c (it moves toward the
 * light at SLIDE_SPEED while the walker walks). Chapter 4: the same for shy and bold stones. Other screens: the
 * blocks as they are. */
function withSlider(g, s, blocks, c, x) {
  if (!s.blocks.some((b) => b.slide || b.shy)) return blocks;
  const dt = Math.max(0, x - g.walker.x) / CONFIG.WALK_SPEED;
  const out = blocks.map((b, j) => {
    const src = s.blocks[j];
    if (src.slide) {
      const want = Math.max(src.slide.min, Math.min(src.slide.max, g.cam.x + c.x - src.w / 2));
      const d = want - b.x;
      return { ...b, x: b.x + Math.sign(d) * Math.min(Math.abs(d), CONFIG.SLIDE_SPEED * dt) };
    }
    if (src.shy) {
      const off0 = g.blocksScreen === g.screen && g.blocks[j] ? g.blocks[j].off : 0; // probeBlocks already adds the live offset
      return { ...b, x: b.x - off0 + src.x + shyAfter(src, g.cam.x + c.x, off0, dt) - src.x };
    }
    return b;
  });
  out.lamps = blocks.lamps;
  return out;
}

/** Chapter 3: a blinking or turning lamp. Set off only when no erasing lamp lights any ground of the gap, now or
 * 0.12 s either side of the walker's arrival (the lit ground does not depend on the light). */
function lampsClear(g, s) {
  if (!s.lamps.some((l) => l.blink || l.sweep)) return true;
  for (let x = s.gap.x0 + CONFIG.EDGE_MARGIN; x <= s.gap.x1 - CONFIG.EDGE_MARGIN; x += 6) {
    const t0 = Math.max(0, x - g.walker.x) / CONFIG.WALK_SPEED;
    for (const dt of [-0.12, 0, 0.12]) {
      const blocks = probeBlocks(g, g.screen, g.clock + Math.max(0, t0 + dt), x);
      if (!lampsAllow(blocks.lamps, blocks, x, true)) return false;
    }
  }
  return true;
}

const AHEAD = [0, 12, 24, 36, 48, 60, 80, 100, 125, 150];

/** The legal spot that stays good furthest ahead (nearest one wins a tie). While walking, the light
 * must also keep the feet shaded on the way there, at the game's light speed. */
function bestSpot(g, xs, { travel = false } = {}) {
  const L = g.light;
  const scr = g.level.screens[g.screen];
  const slides = scr.blocks.some((b) => b.slide || b.shy);
  const frames = xs.map((p) => ({ x: xAt(g, p), blocks: blocksWhen(g, p) }));
  const soon = new Map();
  const onTheWay = (c, d) => [1 / 3, 2 / 3].every((f) => {
    const p = Math.round(progressX(g) + CONFIG.WALK_SPEED * (d / CONFIG.LIGHT_SPEED) * f);
    if (!soon.has(p)) soon.set(p, blocksWhen(g, p));
    return covers(g, soon.get(p), L.lx + (c.x - L.lx) * f, L.ly + (c.y - L.ly) * f, xAt(g, p));
  });
  let best = null;
  let bestN = 0;
  let bestD = Infinity;
  for (let ly = 30; ly <= 330; ly += 10) {
    for (let lx = 130; lx <= 870; lx += 10) {
      const c = clampLight(g, lx, ly);
      if (Math.abs(c.x - lx) > 0.5 || Math.abs(c.y - ly) > 0.5) continue; // not allowed there
      let n = 0;
      while (n < frames.length && covers(g, slides ? withSlider(g, scr, frames[n].blocks, c, frames[n].x) : frames[n].blocks, c.x, c.y, frames[n].x)) n++;
      if (!n || n < bestN) continue;
      const d = Math.hypot(c.x - L.lx, c.y - L.ly);
      if (n === bestN && d >= bestD) continue;
      if (travel && !onTheWay(c, d)) continue;
      best = c;
      bestN = n;
      bestD = d;
    }
  }
  return best;
}

/** Greedy tracker: keep the shadow under the feet now and as far ahead as one spot can,
 * with the blocks where they will be by then (a player who has learned the screen). */
export function tracker({ goDelay = 0.3 } = {}) {
  let readySince = null;
  return (g) => {
    const s = g.level.screens[g.screen];
    if (g.mode === 'READY') {
      if (readySince === null) readySince = g.time;
      const xs = [];
      // door behind the start: plan for the way back too
      const end = behindHere(g) ? 2 * g.level.turnX - s.gap.x0 : s.gap.x1;
      for (let x = s.gap.x0 + 6; x <= end - 6; x += 12) xs.push(x);
      const input = { target: bestSpot(g, xs) };
      if (g.time - readySince > goDelay && (!lungeClock(s) || g.clock > lungeClock(s)) && lampsClear(g, s) && pathClear(g.level, g.checkpoint, g.clock)) input.go = true;
      return input;
    }
    readySince = null;
    if (g.mode !== 'WALKING') return {};
    const x = progressX(g);
    if (g.walker.x < s.gap.x0 - 40 || (!behindHere(g) && x > s.gap.x1 + 10)) return {};
    if (lockedAt(s, x)) return {}; // chapter 8: the light cannot move in a locked blackout
    const xs = AHEAD.map((d) => x + d);
    for (const w of s.dark || []) { // plan for the whole locked window once it is near: the light freezes where it is then
      if (w.lock && w.to > x && w.from <= x + 160) for (let q = Math.max(x, w.from); q < w.to; q += 12) xs.push(q);
    }
    xs.sort((a, b) => a - b);
    const spot = bestSpot(g, xs, { travel: true }) || bestSpot(g, xs);
    return spot ? { target: spot } : {};
  };
}

export const holdStill = () => (g) => (g.mode === 'READY' ? { go: true } : {});

/** A still light on a rail screen: the block slides as the walk goes, so simulate it tick by tick. */
function railHolds(g, s, frames, lx, ly) {
  const off = s.blocks.map(() => 0);
  const moves = (b) => b.rail || b.slide || b.shy;
  for (const f of frames) {
    if (f.x >= s.gap.x1 - CONFIG.EDGE_MARGIN) return true;
    const blocks = f.blocks.map((b, i) => (off[i] ? { ...b, x: b.x + off[i] } : b));
    blocks.lamps = f.blocks.lamps;
    // shy stones move from GO on, also while the walker is still on the ledge; rails and sliders from the gap edge
    const onGap = f.x > s.gap.x0 + CONFIG.EDGE_MARGIN;
    if (onGap && !supportedWithLamps(g, g.screen, blocks, g.cam.x + lx, ly, f.x)) return false;
    s.blocks.forEach((b, i) => {
      if (moves(b) && (onGap || b.shy)) off[i] = slideStepAny(s, blocks[i], b, g.cam.x + lx, ly, f.x, off[i]);
    });
  }
  return true;
}


/** Chapter 5: a finger that never moves, on a screen with moths. The light starts at the finger; a moth that lands carries it
 * (a still finger never wiggles, so it never shakes anything off) until it leaves by itself (`leaveAt`, `stay`); then the
 * light chases the finger again at the light's speed, exactly as updateLight does. A `fast` moth never comes (a still finger
 * never drags fast). Same landing rules as updateMoths: a `land` moth by the respawn clock (READY counts), an `at` moth when the
 * walker's x (at the start of the tick) has reached its mark. Frame n is the n-th step after the GO step (the GO step is n = 0). */
function mothHolds(g, screenIndex, s, frames, walk, goClock, acting, px, py) {
  const dt = CONFIG.DT;
  const landAt = acting.map((m) => (m.fast == null && m.at == null ? m.land : null));
  const gone = acting.map(() => false);
  let lx = px;
  let ly = py;
  const tick = (clock, wx, walking, blocks) => {
    let cx = 0;
    let cy = 0;
    let held = false;
    for (let i = 0; i < acting.length; i++) {
      const m = acting[i];
      if (m.at != null && landAt[i] == null && walking && wx >= m.at) landAt[i] = clock - dt;
      if (landAt[i] == null || gone[i] || !mothLanded(landAt[i], clock)) continue;
      if (mothLeaves(m, landAt[i], clock, wx, walking)) { gone[i] = true; continue; }
      const v = mothVelocity(m, clock - landAt[i], lx);
      cx += v[0];
      cy += v[1];
      held = true;
    }
    let nx = lx;
    let ny = ly;
    if (held) { nx += cx * dt; ny += cy * dt; } else {
      const dx = px - nx;
      const dy = py - ny;
      const d = Math.hypot(dx, dy);
      const m = CONFIG.LIGHT_SPEED * dt;
      if (d > m) { nx += (dx / d) * m; ny += (dy / d) * m; } else { nx = px; ny = py; }
    }
    const c = clampLight(g, nx, ny, blocks);
    lx = c.x;
    ly = c.y;
  };
  // READY, before GO: only from the first landing on (before that the light has long since reached the finger)
  const first = Math.min(...landAt.filter((t) => t != null), Infinity);
  if (first < goClock + dt) {
    for (let c = Math.floor(first / dt) * dt; c <= goClock + 1e-9; c += dt) tick(c + dt, s.spawnX, false, frames[0].blocks);
  }
  // moving blocks (rails, sliders, shy and bold stones) follow the carried light while the walker walks, as in railHolds
  const off = s.blocks.map(() => 0);
  for (let n = 0; n < frames.length; n++) {
    const f = frames[n];
    const blocks = f.blocks.map((b, i) => (off[i] ? { ...b, x: b.x + off[i] } : b));
    blocks.lamps = f.blocks.lamps;
    tick(goClock + (n + 1) * dt, f.x, true, blocks);
    if (walk.has(f) && !supportedWithLamps(g, screenIndex, blocks, g.cam.x + lx, ly, f.x)) return false;
    const onGap = f.x > s.gap.x0 + CONFIG.EDGE_MARGIN;
    s.blocks.forEach((b, i) => {
      if (b.shy || (onGap && (b.rail || b.slide))) off[i] = slideStepAny(s, blocks[i], b, g.cam.x + lx, ly, f.x, off[i]);
    });
  }
  return true;
}

/** Brute force: is there ANY single light position that carries the walker over screen i without
 * moving? Every tick of the walk is checked with the blocks as they are on that tick, so traps,
 * plates and drifting blocks count. */
export function staticSolutionExists(levelDef, screenIndex = 0, gridStep = 4, goClock = 1.0) {
  const g = createGame(levelDef);
  g.checkpoint = screenIndex;
  step(g, { retry: true });
  const s = g.level.screens[screenIndex];
  // on a Mimic screen nobody crosses before it has leapt, so the still light is tried after that
  if (lungeClock(s)) goClock = Math.max(goClock, lungeClock(s) + 0.5);
  const perTick = CONFIG.WALK_SPEED * CONFIG.DT;
  const frames = [];
  const slowest = s.wind ? Math.min(1, ...s.wind.gusts.map((q) => q.speed)) : 1;
  const ticks = Math.ceil((s.gap.x1 - s.spawnX) / (perTick * slowest)) + 2;
  const wp = s.wind || s.ice ? walkerPathAny(s, goClock, ticks) : null; // with wind or ice the walker is not on a straight line of time
  const back = g.level.turnX != null && screenIndex === g.level.screens.length - 1 ? behindPath(g.level, s) : null;
  for (let n = 0; back && n < back.x.length; n++) {
    frames.push({ x: back.x[n], blocks: probeBlocks(g, screenIndex, goClock + n * CONFIG.DT, back.far[Math.max(0, n - 1)]) });
  }
  for (let n = 0; !back && n <= ticks; n++) {
    const x = wp ? wp[n] : s.spawnX + perTick * n;
    // step() places the blocks before it moves the walker, so traps see the previous tick's x
    const before = wp ? wp[Math.max(0, n - 1)] : Math.max(s.spawnX, x - perTick);
    frames.push({ x, blocks: probeBlocks(g, screenIndex, goClock + n * CONFIG.DT, before) });
  }
  const walk = frames.filter((f) => f.x > s.gap.x0 + CONFIG.EDGE_MARGIN && f.x < s.gap.x1 - CONFIG.EDGE_MARGIN);
  const acting = s.moths.filter((m) => m.acts);
  const walkSet = new Set(walk);
  const stays = (lx, ly, blocks) => {
    const c = clampLight(g, lx, ly, blocks);
    return Math.abs(c.x - lx) <= 0.01 && Math.abs(c.y - ly) <= 0.01;
  };
  const gs = acting.length ? gridStep * 2 : gridStep; // a moth screen is simulated tick by tick per spot: a coarser grid
  for (let ly = 26; ly <= CONFIG.BRIDGE_Y - 58; ly += gs) {
    for (let lx = 130; lx <= 870; lx += gs) {
      if (!stays(lx, ly, frames[0].blocks)) continue;
      if (acting.length) {
        if (mothHolds(g, screenIndex, s, frames, walkSet, goClock, acting, lx, ly)) return { x: lx, y: ly };
        continue;
      }
      if (s.blocks.some((b) => b.rail || b.slide || b.shy)) {
        if (railHolds(g, s, frames, lx, ly)) return { x: lx, y: ly };
        continue;
      }
      const ok = walk.every((f) => supportedWithLamps(g, screenIndex, f.blocks, g.cam.x + lx, ly, f.x));
      if (ok && frames.every((f) => stays(lx, ly, f.blocks))) return { x: lx, y: ly };
    }
  }
  return null;
}
