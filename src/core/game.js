import { inMouth } from './biter.js';
import { startControls, syncControls, toTarget } from './controls.js';
import { CONFIG } from '../config.js';
import { buildBlockShadowPolygon, isFeetOnAnyShadow, isPointInPolygonWithTolerance } from '../geometry.js';
import { compileLevel } from './compile.js';
import { lampStates, lampsAllow, mirrorStates, reflections, NO_LAMPS } from './lamp.js';
import { windSpeed } from './wind.js';
import { shyDoorStep } from './door.js';
import { mothLanded, mothLeaves, mothVelocity } from './moth.js';

export { lampStates, lampLit, lampShadows, lampReaches, lampShaded, lampsAllow, lampOnAt, clockPeriod, mirrorStates, reflections, mirrorHit } from './lamp.js';
export { windSpeed, windTell, walkerPath, slowestSpeed } from './wind.js';
export { shyDoorStep } from './door.js';
import { lampReach } from './shrink.js';
import { riding, sneezeRide } from './biter.js';
import { dripStates, wet } from './drip.js';
import { blackoutAt, eaterStates, eaten, lockedAt } from './dark.js';
import { lampOnAt as dozeLamp } from './lamp.js';
import { dawnCaught, dawnEat, dawnStates } from './dawn.js';
import { iceSlips, iceSpeed } from './ice.js';
export { mothVelocity, mothLanded, mothLeaves } from './moth.js';
export { dawnCaught, dawnEdge, dawnStates, dawnTell, DAWN_WARN } from './dawn.js';
export { iceSpeed, iceSlips, iceTell, ICE_SLIP_MIN } from './ice.js';

/* =====================================================================
 * HEADLESS GAME SIMULATION
 *
 * No DOM, no clock, no randomness. The world only moves when step() is
 * called, always by CONFIG.DT. The browser loop and the bots call the
 * very same step().
 *
 * Input for one tick (all fields optional):
 *   target : {x, y}  light chases this point (screen-local), capped speed
 *   move   : {x, y}  light moves in this direction (keyboard)
 *   go     : true    start walking (only in READY)
 *   retry  : true    go back to the checkpoint without counting a death
 *
 * On an ice ledge the walk also starts by itself (see ice.js).
 *
 * Modes: READY -> WALKING -> (FALLING -> READY at checkpoint) | VICTORY
 * ===================================================================== */

export const NO_INPUT = Object.freeze({});
const MAX_EVENTS = 256;

export function createGame(levelDef) {
  const level = compileLevel(levelDef);
  const g = {
    level,
    tick: 0,
    time: 0,
    mode: 'READY',
    checkpoint: 0,          // index of the screen we respawn on
    screen: 0,              // screen the walker is in (camera target)
    deaths: 0,
    deathsByScreen: level.screens.map(() => 0),
    clock: 0,               // seconds since the last respawn (drives block motion)
    doorOff: 0,             // how far a shy door has backed away from its home (0 on every other screen)
    moths: [],              // state of the checkpoint screen's moths: { landAt, gone, warned } (landAt null = a fast moth not called yet)
    mothEp: 0,              // moth visits that have ended since the last respawn (a shake or a leave); the route controller counts them
    mothHeld: false,        // a moth sat on the light on the last tick
    carry: null,            // { x, y } units/s the landed moths carry the light with this tick, or null
    shake: { n: 0, dir: null, rev: null, kdir: null }, // the wiggle detector
    pointer: null,          // last finger target (screen-local), for the wiggle detector
    lightSpeed: 0,          // units/s the light moved over the last 0.15 s (net, so hand jitter does not count)
    trail: [],              // the light's last 19 positions, for lightSpeed
    fallT: 0,
    arriving: false,        // walking to the next checkpoint: light is returning
    walker: { x: 0, y: CONFIG.BRIDGE_Y, vy: 0, rot: 0, walkCycle: 0 },
    cam: { x: 0 },
    // lx, ly: screen-local (relative to the camera). x, y: world.
    light: { lx: 0, ly: 0, x: 0, y: 0 },
    second: null,           // chapter 10, level 48: the parked twin lamp (same shape as light), or null
    turned: false,          // level 48: the walker has turned round and is walking back to a door behind the start
    blocks: [],             // live blocks of the active screen, world coordinates
    blocksScreen: -1,
    shadows: [],            // [{ corePoly, block }]
    events: [],
    fired: new Set(),       // traps that have gone off since the last respawn
    stats: { lightPath: 0 }
  };
  respawn(g);
  g.events.length = 0;
  return g;
}

export function emit(g, type, data) {
  g.events.push({ type, tick: g.tick, ...data });
  if (g.events.length > MAX_EVENTS) g.events.shift();
}

export function drainEvents(g) {
  const out = g.events;
  g.events = [];
  return out;
}

export function screenAt(g, x) {
  const i = Math.floor((x + CONFIG.CAM_LEAD) / CONFIG.SCREEN_W);
  return Math.max(0, Math.min(g.level.screens.length - 1, i));
}

/* ---------- portals (chapter 5) ---------- */

/** Where a walker at ground x may find its support through a portal: standing in one ring, the shadow of the same spot in the other.
 * Returns a list of x (0, 1 or 2 of them). Shadows are the only thing a portal carries; lamps and blocks stay where they are. */
export function portalFold(screen, x) {
  const out = [];
  for (const p of screen.portals) {
    if (Math.abs(x - p.b) <= p.r) out.push(p.a + (x - p.b));
    if (Math.abs(x - p.a) <= p.r) out.push(p.b + (x - p.a));
  }
  return out;
}

/* ---------- ghosts ---------- */

/** Does this block cast a shadow for a light at world (lx, ly)? Ghosts never do. A block with
 * `near` is a ghost only while the light is closer than that to it. */
export function castsShadow(b, lx, ly) {
  if (b.ghost || b.gone) return false;
  if (b.drips && wet(b.drips, lx, ly)) return false; // level 35: a wet light is out
  if (b.dawnOut) return false; // chapter 9: the dawn wall has passed this block
  if (b.eats && eaten(b.eats, lx, ly)) return false; // level 40: the Lamp Eater has the light
  if (b.near) {
    const dx = Math.max(b.x - lx, 0, lx - b.x - b.w);
    const dy = Math.max(b.y - ly, 0, ly - b.y - b.h);
    if (Math.hypot(dx, dy) < b.near) return false;
  }
  return true;
}

/* ---------- the Mimic's lunge ---------- */

/** The clock at which a screen's Mimic leaps away (0 = no Mimic). Waiting for it is the "step back". */
export function lungeClock(screen) {
  const t = screen.traps.find((x) => x.kind === 'lunge');
  return t ? t.clock : 0;
}

/** A walker that set off before the Mimic left is caught when it reaches the Mimic's mark. */
export function bitten(screen, goClock, x) {
  return screen.traps.some((t) => t.kind === 'lunge' && goClock < t.clock && x >= t.at);
}

/* ---------- sliding rail ---------- */

/** New slide offset of a rail block after one tick. It moves only while the walker, over the gap,
 * stands on THIS block's shadow. `live` is the block as it is now, `src` the level data. */
export function railStep(screen, live, src, wlx, wly, x, off) {
  if (x <= screen.gap.x0 + CONFIG.EDGE_MARGIN || x >= screen.gap.x1 - CONFIG.EDGE_MARGIN) return off;
  if (!castsShadow(live, wlx, wly)) return off;
  const poly = buildBlockShadowPolygon(wlx, wly, live, 0);
  if (!poly || !isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, poly, CONFIG.SHADOW_TOLERANCE)) return off;
  const end = src.rail.to - src.x;
  return off + Math.sign(end - off) * Math.min(Math.abs(end - off), CONFIG.RAIL_SPEED * CONFIG.DT);
}

/* ---------- shy and bold stones ---------- */

/** New offset of a shy (or bold) stone after one tick. A pure function of where the stone is now and where
 * the light's x is now: no history. Inside `range` a shy stone backs away from the light and a bold one comes
 * toward it; outside, both head home. `src` is the compiled block. */
export function shyStep(src, wlx, off) {
  const s = src.shy;
  const x = src.x + off; // left edge now
  if (s.park && Math.abs(x - s[s.park]) < 1e-6) return off; // parked at its end for good
  const d = wlx - (x + src.w / 2); // > 0: the light is to the right
  const dist = Math.abs(d);
  let nx;
  if (dist < s.range) {
    const dir = s.bold ? Math.sign(d) : d > 0 ? -1 : 1;
    const room = s.bold ? dist : s.range - dist; // never past the light, never past the edge of its fear
    nx = x + dir * Math.min(room, s.speed * CONFIG.DT);
  } else {
    const home = s.home - x;
    let go = Math.min(Math.abs(home), s.back * CONFIG.DT);
    if (!s.bold && home * d > 0) go = Math.min(go, dist - s.range); // home is past the light: wait at the edge
    nx = x + Math.sign(home) * go;
  }
  return Math.max(s.min, Math.min(s.max, nx)) - src.x;
}

/** One tick of the screen's slid block (a rail OR a slider). A slider moves toward the light's x, so its
 * centre ends up under the light, at SLIDE_SPEED, kept between its min and max. It ignores the walker's place. */
export function slideStep(screen, live, src, wlx, wly, x, off) {
  if (src.rail) return railStep(screen, live, src, wlx, wly, x, off);
  if (src.shy) return shyStep(src, wlx, off);
  const want = Math.max(src.slide.min, Math.min(src.slide.max, wlx - src.w / 2));
  const d = want - (src.x + off);
  return off + Math.sign(d) * Math.min(Math.abs(d), CONFIG.SLIDE_SPEED * CONFIG.DT);
}

/* ---------- respawn / checkpoint ---------- */

function respawn(g) {
  const s = g.level.screens[g.checkpoint];
  const w = g.walker;
  w.x = s.spawnX;
  w.y = CONFIG.BRIDGE_Y;
  w.vy = 0;
  w.rot = 0;
  g.turned = false;
  g.mode = 'READY';
  g.screen = g.checkpoint;
  g.cam.x = g.screen * CONFIG.SCREEN_W;
  g.clock = 0;
  g.fallT = 0;
  g.arriving = false;
  g.fired.clear();
  g.blocksScreen = -1; // fresh blocks: rails slide back
  g.doorOff = 0;       // a shy door is back at its home
  g.moths = s.moths.map((m) => ({ landAt: m.acts && m.fast == null ? m.land : null, gone: false, warned: false }));
  g.mothEp = 0;
  g.mothHeld = false;
  g.carry = null;
  g.shake = { n: 0, dir: null, rev: null, kdir: null };
  g.lightSpeed = 0;
  g.trail = [];
  g.controls = startControls(s, w.x);
  g.light.lx = s.lightStart.x;
  g.light.ly = s.lightStart.y;
  g.light.x = g.cam.x + g.light.lx;
  g.light.y = g.light.ly;
  g.second = s.twinLight ? { lx: s.twinLight.x, ly: s.twinLight.y, x: g.cam.x + s.twinLight.x, y: s.twinLight.y } : null;
  refreshWorld(g);
}

/* ---------- twin lamps (level 48) ----------
 * Two lamps of the player's own light, both shining. The hand holds one (g.light); the other (g.second) stays parked.
 * input.swap on one tick changes which one is held, so a bridge can be built from the shadows of both. */

function swapLamps(g) {
  // not between screens, not while falling or won, and not to get away from a moth or a locked light
  if (!g.second || g.arriving || g.carry || (g.mode !== 'READY' && g.mode !== 'WALKING')) return;
  if (g.mode === 'WALKING' && lockedAt(g.level.screens[g.checkpoint], g.walker.x)) return;
  const { lx, ly } = g.second;
  g.second.lx = g.light.lx;
  g.second.ly = g.light.ly;
  g.light.lx = lx;
  g.light.ly = ly;
  g.trail = []; // the jump is not a movement of the light
  g.lightSpeed = 0;
  emit(g, 'swap', { screen: g.screen });
}

/* ---------- blocks, shadows ---------- */

/** Where a compiled block is at a given clock. Shared by the sim and the renderer. */
export function blockPosition(src, clock, out = {}) {
  let bx = src.x;
  let by = src.y;
  if (src.motion) {
    const m = src.motion;
    const off = Math.sin(clock * m.speed + (m.phase || 0)) * m.amp;
    if (m.axis === 'x') bx += off; else by += off;
  }
  // a spinning block's angle is a pure function of the clock; other blocks have none
  if (src.spin) out.angle = (2 * Math.PI * (clock + src.spin.phase)) / src.spin.period;
  else if (out.angle !== undefined) out.angle = undefined;
  out.x = bx;
  out.y = by;
  return out;
}

/* Fallers: a block drops `warn` seconds after the walker passes `at`. The walk
 * speed is fixed, so the drop is a pure function of the walker's x: the game,
 * the solver and the bots all get the same answer, and a respawn resets it. */
export function trapElapsed(t, walkerX) {
  return (walkerX - t.at) / CONFIG.WALK_SPEED - t.warn;
}

/** How far the walker has come, for everything that fires by position: on the way back (a door behind the start) it
 * keeps counting up, so a fallen block stays down and a falling one goes on falling. Equals walker.x otherwise. */
export const progressX = (g) => (g.turned ? 2 * g.level.turnX - g.walker.x : g.walker.x);

/** Door behind the start, for the bots: the walker's x (`x`) and progressX (`far`) after n ticks of walking, with the
 * same additions as step(). Ends once he is back over the near ledge, where nothing can drop him any more. */
export function behindPath(level, screen) {
  const perTick = CONFIG.WALK_SPEED * CONFIG.DT;
  const x = [screen.spawnX];
  const far = [screen.spawnX];
  let w = screen.spawnX;
  let turned = false;
  while (!turned || w > screen.gap.x0 + CONFIG.EDGE_MARGIN) {
    w += turned ? -perTick : perTick;
    if (!turned && w >= level.turnX) { w = level.turnX; turned = true; }
    x.push(w);
    far.push(turned ? 2 * level.turnX - w : w);
  }
  return { x, far };
}

const THROW_ARC = 60; // how high above the straight line a thrown block flies

/** Level 50: the silver glint that warns of a reversal of the controls is showing for a walker at x. */
export const glintOn = (screen, walkerX) => !!(screen.flip && screen.flip.glint) &&
  walkerX >= screen.flip.from - CONFIG.WALK_SPEED * screen.flip.glint && walkerX < screen.flip.from;

export function applyTraps(screen, blocks, walkerX, clock) {
  if (screen.shrink) { // chapter 7: every block sees the same faded reach
    const x = Math.max(screen.gap.x0, Math.min(screen.gap.x1, walkerX));
    const range = lampReach(screen.shrink, CONFIG.LIGHT_RANGE, screen.gap.x0, x);
    for (const b of blocks) b.range = range;
  }
  if (screen.drips && clock != null) { // level 35: every block carries the drips, like the faded reach
    const drips = dripStates(screen.drips, clock);
    for (const b of blocks) b.drips = drips;
  }
  if (screen.eater && clock != null) { // level 40: every block carries the eater's state, like the drips
    const eats = eaterStates(screen.eater, clock);
    for (const b of blocks) b.eats = eats;
  }
  for (const t of screen.traps) {
    if (t.kind === 'ghost' && t.dark) { // level 37: a Ghost only while the lights are out (a real blackout window)
      blocks[t.block].ghost = blackoutAt(screen, walkerX);
      continue;
    }
    if (t.kind === 'ghost') { // near: depends on the light. at: changes when passed. Neither: always a ghost.
      const b = blocks[t.block];
      if (t.near != null) b.near = t.near;
      else if (t.at == null) b.ghost = true;
      else b.ghost = trapElapsed(t, walkerX) > 0 ? !t.solid : !!t.solid;
      continue;
    }
    if (t.kind === 'biter') { // chapter 7: the block carries its mouth; whether it is shut depends on where the walker is
      // doze: index of a second lamp; the Biter sleeps while that lamp is lit
      blocks[t.block].biter = t.doze != null && clock != null && screen.lamps && dozeLamp(screen.lamps[t.doze], clock, walkerX).on ? { ...t, dozing: true } : t;
      continue;
    }
    if (t.kind === 'lunge') { // the Mimic: casts nothing, and leaps into the pit on its own timer
      const b = blocks[t.block];
      b.ghost = true;
      const d = clock - t.clock;
      if (d > 0) { b.y += 0.5 * CONFIG.GRAVITY * d * d; b.gone = true; }
      continue;
    }
    if (t.kind === 'throw') { // the boss (level 50): the block is not there until thrown, then flies from the hand to its place
      const b = blocks[t.block];
      const flown = trapElapsed(t, walkerX);
      if (flown <= 0) { b.gone = true; continue; }
      const u = Math.min(1, flown / t.fly);
      b.x = t.from.x + (b.x - t.from.x) * u;
      b.y = t.from.y + (b.y - t.from.y) * u - 4 * THROW_ARC * u * (1 - u);
      continue;
    }
    const e = trapElapsed(t, walkerX);
    if (e <= 0) continue;
    const b = blocks[t.block];
    if (t.kind === 'plate') { // slides to its new height, up or down, at a steady speed
      const d = t.rest - b.y;
      b.y += Math.sign(d) * Math.min(Math.abs(d), t.speed * e);
    } else {
      b.y = Math.min(t.rest, b.y + 0.5 * CONFIG.GRAVITY * e * e);
    }
  }
  return blocks;
}

/** Where the door is right now. A shy door is at its home plus the offset it has backed away (the game's state);
 * every other door is the runner (or plain) door, a pure function of the walker's x. */
export function liveDoorX(g, walkerX = g.walker.x) {
  const sd = g.level.shyDoor;
  return sd ? sd.home + g.doorOff : doorX(g.level, walkerX);
}

/** Where the door is. It runs away once, as a pure function of the walker's x. */
export function doorX(level, walkerX) {
  const r = level.runner;
  if (!r) return level.exitX;
  const e = trapElapsed(r, walkerX);
  return e <= 0 ? level.exitX : Math.min(r.to, level.exitX + CONFIG.DOOR_SPEED * e);
}

function refreshBlocks(g) {
  const s = g.level.screens[g.screen];
  if (g.blocksScreen !== g.screen) {
    g.blocks = s.blocks.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h, ...(b.shade ? { shade: b.shade } : {}), ...(b.figure ? { figure: true } : {}), baseX: b.x, baseY: b.y, motion: b.motion, off: 0 }));
    g.blocksScreen = g.screen;
  }
  for (let i = 0; i < s.blocks.length; i++) {
    blockPosition(s.blocks[i], g.clock, g.blocks[i]);
    g.blocks[i].x += g.blocks[i].off;
  }
  for (const b of g.blocks) b.gone = false;
  const far = progressX(g);
  applyTraps(s, g.blocks, far, g.clock);
  // chapter 9: the wall belongs to the checkpoint screen, whose respawn starts its clock
  g.blocks.dawn = dawnStates(g.level.screens[g.checkpoint], g.clock, g.walker.x);
  dawnEat(g.blocks.dawn, g.blocks);
  for (let i = 0; i < s.traps.length; i++) {
    const id = `${g.level.id}:${g.screen}:${i}`;
    const t = s.traps[i];
    const went = t.kind === 'lunge' ? g.clock > t.clock : trapElapsed(t, far) > 0;
    if (t.kind === 'throw' && !g.fired.has(`${id}:hand`) && far >= t.at) { // the raised hand: the warning of a throw
      g.fired.add(`${id}:hand`);
      emit(g, 'hand', { screen: g.screen, index: i });
    }
    if (!g.fired.has(id) && went) {
      g.fired.add(id);
      emit(g, 'trap', { id, kind: s.traps[i].kind, screen: g.screen, index: i });
    }
  }
  g.blocks.lamps = s.lamps.length ? lampStates(s, g.clock, g.walker.x) : NO_LAMPS;
  if (s.flip && s.flip.from != null) { // the sound cue: an unframed reversal is heard CUE_WARN seconds of walking before it starts
    const id = `${g.level.id}:${g.screen}:cue`;
    if (!g.fired.has(id) && g.walker.x >= s.flip.from - CONFIG.WALK_SPEED * CONFIG.CUE_WARN) {
      g.fired.add(id);
      emit(g, 'trap', { id, kind: 'cue', screen: g.screen });
    }
  }
  if (glintOn(s, g.walker.x) && !g.fired.has(`${g.level.id}:${g.screen}:glint`)) {
    g.fired.add(`${g.level.id}:${g.screen}:glint`);
    emit(g, 'glint', { screen: g.screen });
  }
  g.blocks.mirrors = mirrorStates(s, g.walker.x, g.clock);
  g.blocks.mirrors.forEach((m, i) => { // the crack is the warning; the break is when the reflection goes out
    if (m.twin) { // the silver flash
      const id = `${g.level.id}:${g.screen}:mirror${i}`;
      if ((m.warn || (m.on && s.mirrors[i].at != null)) && !g.fired.has(id)) {
        g.fired.add(id);
        emit(g, 'trap', { id, kind: 'twin', screen: g.screen, index: i });
      }
      return;
    }
    for (const [went, kind] of [[m.warn || m.broken, 'mirror'], [m.broken, 'shatter']]) {
      const id = `${g.level.id}:${g.screen}:${kind}${i}`;
      if (went && !g.fired.has(id)) {
        g.fired.add(id);
        emit(g, 'trap', { id, kind, screen: g.screen, index: i });
      }
    }
  });
  for (let i = 0; i < s.lamps.length; i++) { // a switch lamp going on is a trap that has fired (bots remember it)
    const l = s.lamps[i];
    const id = `${g.level.id}:${g.screen}:lamp${i}`;
    if (l.at != null && !g.fired.has(id) && (g.walker.x - l.at) / CONFIG.WALK_SPEED - l.warn > 0) {
      g.fired.add(id);
      emit(g, 'trap', { id, kind: 'lamp', screen: g.screen, index: i });
    }
  }
  chapter8Cues(g, s);
}

/** Chapter 8 cues, once per life, no `id` (the bots ignore them): the sputter before a blackout, a creak from a Faller or a
 * plate hidden in one, the fake card. */
function chapter8Cues(g, s) {
  const once = (key, data) => {
    const id = `${g.level.id}:${g.screen}:${key}`;
    if (g.fired.has(id)) return;
    g.fired.add(id);
    emit(g, 'trap', { kind: data.kind, screen: g.screen, ...data });
  };
  const x = g.walker.x;
  if (s.dark) {
    s.dark.forEach((w, i) => {
      if (!w.silent && x >= w.from - w.warn * CONFIG.WALK_SPEED) once(`sputter${i}`, { kind: 'sputter', fake: w.fake });
    });
    s.traps.forEach((t, i) => {
      if ((t.kind === 'faller' || t.kind === 'plate') && x >= t.at) once(`creak${i}`, { kind: 'creak' });
    });
  }
  if (s.card && x >= s.card.at) once('card', { kind: 'card', text: s.card.text });
}

function shadowsFrom(out, blocks, light, twin) {
  for (let i = 0; i < blocks.length; i++) {
    if (!castsShadow(blocks[i], light.x, light.y)) continue;
    const poly = buildBlockShadowPolygon(light.x, light.y, blocks[i], 0);
    if (poly) out.push(twin ? { corePoly: poly, block: blocks[i], twin: true } : { corePoly: poly, block: blocks[i] });
  }
}

function refreshShadows(g) {
  const out = [];
  shadowsFrom(out, g.blocks, g.light, false);
  if (g.second && g.screen === g.checkpoint) { // the parked lamp belongs to the checkpoint screen
    g.second.x = g.cam.x + g.second.lx;
    g.second.y = g.second.ly;
    shadowsFrom(out, g.blocks, g.second, true);
  }
  g.shadows = out;
  g.blocks.reflections = reflections(g.blocks.mirrors, g.light.x, g.light.y); // the mirrored light moves with the light
}

/** Every light that is not the player's: the screen's lamps and the reflections. */
export function otherLights(lamps, mirrored) {
  if (!mirrored || !mirrored.length) return lamps || NO_LAMPS;
  return lamps && lamps.length ? [...lamps, ...mirrored] : mirrored;
}

function refreshWorld(g) {
  refreshBlocks(g);
  g.light.x = g.cam.x + g.light.lx;
  g.light.y = g.light.ly;
  refreshShadows(g);
}

/* ---------- light ---------- */

/** Clamp a screen-local light position: view limits, zone, and out of blocks. */
export function clampLight(g, lx, ly, blocks = g.blocks) {
  const s = g.level.screens[g.screen];
  const z = s.zone;
  const zPad = 14;
  const clampZone = () => {
    if (!z) return;
    lx = Math.max(z.x + zPad, Math.min(z.x + z.w - zPad, lx));
    ly = Math.max(z.y + zPad, Math.min(z.y + z.h - zPad, ly));
  };
  lx = Math.max(CONFIG.VIEW_X0 + 20, Math.min(CONFIG.VIEW_X1 - 20, lx));
  ly = Math.max(26, Math.min(CONFIG.BRIDGE_Y - 58, ly));
  clampZone();

  const clearance = CONFIG.LIGHT_RADIUS + 4;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.gone) continue;
    const bx = b.x - g.cam.x; // block in screen-local coordinates
    // a spinning block keeps the light out of the whole circle it sweeps, whatever its angle now
    const spins = b.angle !== undefined;
    const reach = spins ? Math.hypot(b.w, b.h) / 2 : 0;
    const minX = (spins ? bx + b.w / 2 - reach : bx) - clearance;
    const maxX = (spins ? bx + b.w / 2 + reach : bx + b.w) + clearance;
    const minY = (spins ? b.y + b.h / 2 - reach : b.y) - clearance;
    const maxY = (spins ? b.y + b.h / 2 + reach : b.y + b.h) + clearance;
    if (lx > minX && lx < maxX && ly > minY && ly < maxY) {
      const m = Math.min(lx - minX, maxX - lx, ly - minY, maxY - ly);
      if (m === ly - minY) ly = minY;
      else if (m === maxY - ly) ly = maxY;
      else if (m === lx - minX) lx = minX;
      else lx = maxX;
    }
  }
  clampZone();
  return { x: lx, y: ly };
}

/* ---------- the moth ---------- */

/** One tick of the moths of the checkpoint screen. Sets g.carry (the pull on the light) or clears it. Runs before the
 * light moves. Pure given the game state and the input: the same wiggle gives the same shake in the game and in the bots. */
function updateMoths(g, input) {
  const t = input.target;
  const mv = input.move;
  let dx = 0;
  let dy = 0;
  if (t && Number.isFinite(t.x) && Number.isFinite(t.y)) {
    if (g.pointer) { dx = t.x - g.pointer.x; dy = t.y - g.pointer.y; }
    g.pointer = { x: t.x, y: t.y };
  } else g.pointer = null;
  g.carry = null;
  const s = g.level.screens[g.checkpoint];
  const live = g.moths;
  if (!live.length || g.arriving || (g.mode !== 'READY' && g.mode !== 'WALKING')) {
    g.shake.n = 0; g.shake.dir = null; g.shake.rev = null; g.shake.kdir = null;
    return;
  }
  const clock = g.clock;
  const walking = g.mode === 'WALKING';
  const wx = g.walker.x;
  let landed = 0;
  for (let i = 0; i < live.length; i++) {
    const m = s.moths[i];
    const st = live[i];
    if (!m.acts || st.gone) continue;
    const warnNow = () => {
      st.warned = true;
      emit(g, 'trap', { id: `${g.level.id}:${g.checkpoint}:moth${i}`, kind: 'moth', screen: g.checkpoint, index: i, silent: m.silent, fast: m.fast != null });
    };
    if (st.landAt == null && m.fast != null && walking && g.lightSpeed >= m.fast) st.landAt = clock + CONFIG.MOTH_WARN; // called by a fast drag
    if (st.landAt == null && m.at != null && walking) { // lands when the walker reaches its mark, is seen MOTH_WARN of walking earlier
      if (!st.warned && wx >= m.at - CONFIG.WALK_SPEED * CONFIG.MOTH_WARN - 1e-6) warnNow();
      if (wx >= m.at) st.landAt = clock - CONFIG.DT; // so the pull starts on this very tick, `t` = one tick
    }
    if (st.landAt == null) continue;
    if (!st.warned && clock + 1e-6 >= st.landAt - CONFIG.MOTH_WARN) warnNow(); // the warning: it is on its way
    if (!mothLanded(st.landAt, clock)) continue;
    if (mothLeaves(m, st.landAt, clock, wx, walking)) { st.gone = true; st.goneAt = clock; emit(g, 'moth-off', { index: i, shaken: false }); continue; }
    landed++;
  }
  if (!landed) {
    if (g.mothHeld) { g.mothHeld = false; g.mothEp++; }
    g.shake.n = 0; g.shake.dir = null; g.shake.rev = null; g.shake.kdir = null;
    return;
  }
  g.mothHeld = true;
  // the wiggle: back-and-forth finger travel. A step counts only shortly after a turn-around, so a straight drag never shakes.
  const sh = g.shake;
  const sz = Math.hypot(dx, dy);
  if (sz >= CONFIG.SHAKE_MIN_STEP) {
    if (sh.dir && dx * sh.dir.x + dy * sh.dir.y < 0) sh.rev = g.tick;
    sh.dir = { x: dx, y: dy };
    if (sh.rev != null && g.tick - sh.rev <= CONFIG.SHAKE_WINDOW) sh.n += Math.min(sz, CONFIG.SHAKE_CAP);
  }
  if (mv && (mv.x || mv.y)) { // arrow keys: every change of direction is a shake
    if (sh.kdir && mv.x * sh.kdir.x + mv.y * sh.kdir.y < 0) sh.n += CONFIG.SHAKE_KEY;
    sh.kdir = { x: mv.x, y: mv.y };
  }
  if (sh.n >= CONFIG.SHAKE_NEEDED) { // off they fly, and the light is free again this very tick
    for (let i = 0; i < live.length; i++) {
      if (live[i].gone || !mothLanded(live[i].landAt, clock) || !s.moths[i].acts) continue;
      live[i].gone = true;
      emit(g, 'moth-off', { index: i, shaken: true });
    }
    g.mothHeld = false;
    g.mothEp++;
    sh.n = 0; sh.dir = null; sh.rev = null; sh.kdir = null;
    return;
  }
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < live.length; i++) {
    if (live[i].gone || !s.moths[i].acts || !mothLanded(live[i].landAt, clock)) continue;
    const v = mothVelocity(s.moths[i], clock - live[i].landAt, g.light.lx);
    cx += v[0];
    cy += v[1];
  }
  g.carry = { x: cx, y: cy };
}

function updateLight(g, input, dt) {
  const L = g.light;
  let nx = L.lx;
  let ny = L.ly;
  if (g.arriving) {
    // On the safe ledge between screens: the light drifts to the next start spot
    const s = g.level.screens[Math.min(g.checkpoint + 1, g.level.screens.length - 1)];
    const k = 1 - Math.exp(-6 * dt);
    nx += (s.lightStart.x - nx) * k;
    ny += (s.lightStart.y - ny) * k;
    L.lx = nx;
    L.ly = ny;
  } else {
    if (g.mode === 'WALKING' && lockedAt(g.level.screens[g.checkpoint], g.walker.x)) { // chapter 8: the light is locked in a blackout
      L.x = g.cam.x + L.lx;
      L.y = L.ly;
      return;
    }
    let t = input.target;
    let mv = input.move;
    const c6 = g.controls; // chapter 6: reversed controls
    if (c6) syncControls(c6, g.level.screens[g.checkpoint], g.walker.x, { x: nx, y: ny });
    if (input.finger) {
      if (c6) c6.finger = { x: input.finger.x, y: input.finger.y };
      t = toTarget(c6, input.finger);
    }
    if (c6 && mv) mv = { x: mv.x * c6.sx, y: mv.y * c6.sy };
    if (g.carry) { // a moth sits on the light: it goes where the moth goes, whatever the finger does
      nx += g.carry.x * dt;
      ny += g.carry.y * dt;
    } else if (t && Number.isFinite(t.x) && Number.isFinite(t.y)) {
      const dx = t.x - nx;
      const dy = t.y - ny;
      const d = Math.hypot(dx, dy);
      const m = CONFIG.LIGHT_SPEED * dt;
      if (d > m) { nx += (dx / d) * m; ny += (dy / d) * m; } else { nx = t.x; ny = t.y; }
    } else if (mv && (mv.x || mv.y)) {
      const n = Math.hypot(mv.x, mv.y) || 1;
      const sp = CONFIG.KEY_LIGHT_SPEED * dt;
      nx += (mv.x / n) * sp;
      ny += (mv.y / n) * sp;
    }
    const c = clampLight(g, nx, ny);
    g.trail.push({ x: c.x, y: c.y });
    if (g.trail.length > 19) g.trail.shift();
    g.lightSpeed = g.trail.length > 18 ? Math.hypot(c.x - g.trail[0].x, c.y - g.trail[0].y) / (18 * dt) : 0;
    g.stats.lightPath += Math.hypot(c.x - L.lx, c.y - L.ly);
    L.lx = c.x;
    L.ly = c.y;
  }
  L.x = g.cam.x + L.lx;
  L.y = L.ly;
}

/* ---------- support under the walker ---------- */

export function isSupported(g, x) {
  const s = g.level.screens[g.screen];
  if (dawnCaught(g.blocks.dawn, g.blocks, x)) return false; // the ledge is no help against the wall
  // level 38: the companion follows `back` behind and needs shadow underfoot too (the ledge is always ground)
  return supportedHere(g, x) && (!s.companion || x - s.companion.back <= s.gap.x0 + CONFIG.EDGE_MARGIN || supportedHere(g, x - s.companion.back));
}

/** Is x held by a shadow of one of the player's lamps? Each lamp answers for itself (a shut mouth depends on the lamp). */
function ownSupport(g, s, x) {
  const from = (shadows, light) => {
    const probe = (px) => isFeetOnAnyShadow(px, CONFIG.BRIDGE_Y, shadows, CONFIG.SHADOW_TOLERANCE);
    let own = probe(x);
    if (!own && s.portals.length) own = portalFold(s, x).some(probe);
    if (s.hollow) own = false;
    if (s.upper && own) own = isFeetOnAnyShadow(x, s.upper.y, shadows, CONFIG.SHADOW_TOLERANCE);
    return own && !inMouth(g.blocks, light.x, light.y, x);
  };
  if (!g.second) return from(g.shadows, g.light);
  return from(g.shadows.filter((sh) => !sh.twin), g.light) || from(g.shadows.filter((sh) => sh.twin), g.second);
}

/** Level 50: is x in the shadow the figure casts from the held light? */
const inFigureShadow = (g, x) => isFeetOnAnyShadow(x, CONFIG.BRIDGE_Y, g.shadows.filter((sh) => sh.block.figure && !sh.twin), CONFIG.SHADOW_TOLERANCE);

function supportedHere(g, x) {
  const s = g.level.screens[g.screen];
  if (x <= s.gap.x0 + CONFIG.EDGE_MARGIN || x >= s.gap.x1 - CONFIG.EDGE_MARGIN) return true;
  const own = ownSupport(g, s, x);
  if (riding(g.blocks, x) || sneezeRide(g.blocks, g.light.x, g.light.y, x)) return true;
  const lamps = otherLights(g.blocks.lamps, g.blocks.reflections);
  return lamps.length ? lampsAllow(lamps, g.blocks, x, own, inFigureShadow(g, x)) : own;
}

/* ---------- probes: "what if" questions for bots and tools ----------
 * They use the same block motion, shadow polygons and tolerance as step(),
 * but never change the game. */

/** Blocks of a screen at a given clock, world coordinates. */
export function probeBlocks(g, screenIndex, clock, walkerX = -Infinity) {
  const s = g.level.screens[screenIndex];
  const out = applyTraps(s, s.blocks.map((b, i) => {
    const p = blockPosition(b, clock, {});
    const off = g.blocksScreen === screenIndex ? g.blocks[i].off : 0; // where a rail has slid to now
    return { x: p.x + off, y: p.y, w: b.w, h: b.h, ...(b.shade ? { shade: b.shade } : {}), ...(b.figure ? { figure: true } : {}), ...(b.spin ? { angle: p.angle } : {}) };
  }), walkerX, clock);
  out.lamps = s.lamps.length ? lampStates(s, clock, walkerX) : NO_LAMPS;
  out.mirrors = mirrorStates(s, walkerX, clock);
  out.dawn = dawnStates(s, clock, walkerX);
  dawnEat(out.dawn, out);
  return out;
}

/** Would a walker at world x be supported, for a light at world (wlx, wly) and these blocks? */
export function supportedWith(g, screenIndex, blocks, wlx, wly, x, parked = null) {
  const s = g.level.screens[screenIndex];
  if (dawnCaught(blocks.dawn, blocks, x)) return false;
  if (s.companion && x - s.companion.back > s.gap.x0 + CONFIG.EDGE_MARGIN && !supportedOne(g, screenIndex, blocks, wlx, wly, x - s.companion.back, parked)) return false;
  return supportedOne(g, screenIndex, blocks, wlx, wly, x, parked);
}

function supportedOne(g, screenIndex, blocks, wlx, wly, x, parked) {
  const s = g.level.screens[screenIndex];
  if (x <= s.gap.x0 + CONFIG.EDGE_MARGIN || x >= s.gap.x1 - CONFIG.EDGE_MARGIN) return true;
  const from = (lx, ly) => {
    const ownAt = (px, py = CONFIG.BRIDGE_Y) => {
      for (let i = 0; i < blocks.length; i++) {
        if (!castsShadow(blocks[i], lx, ly)) continue;
        const poly = buildBlockShadowPolygon(lx, ly, blocks[i], 0);
        if (poly && isPointInPolygonWithTolerance(px, py, poly, CONFIG.SHADOW_TOLERANCE)) return true;
      }
      return false;
    };
    let own = ownAt(x);
    if (!own && s.portals.length) own = portalFold(s, x).some((px) => ownAt(px));
    if (s.hollow) own = false;
    if (s.upper && own) own = ownAt(x, s.upper.y);
    return own && !inMouth(blocks, lx, ly, x);
  };
  const own = from(wlx, wly) || (!!parked && from(parked.x, parked.y));
  if (riding(blocks, x) || sneezeRide(blocks, wlx, wly, x)) return true;
  const lamps = otherLights(blocks.lamps, reflections(blocks.mirrors, wlx, wly));
  const kept = blocks.some((b) => b.figure && castsShadow(b, wlx, wly) &&
    isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, buildBlockShadowPolygon(wlx, wly, b, 0) || [], CONFIG.SHADOW_TOLERANCE));
  return lamps.length ? lampsAllow(lamps, blocks, x, own, kept) : own;
}

/** A game parked at the start of a screen (READY, at its checkpoint). Used as a probe base. */
export function gameAtScreen(levelDef, screenIndex) {
  const g = createGame(levelDef);
  g.checkpoint = screenIndex;
  step(g, { retry: true });
  return g;
}

/** Scans the whole gap of the current screen. For the UI (the walk itself only checks the walker's x). */
export function analyzeBridge(g, stepPx = CONFIG.BRIDGE_SAMPLE_STEP) {
  const s = g.level.screens[g.screen];
  const x0 = s.gap.x0 + CONFIG.EDGE_MARGIN;
  const x1 = s.gap.x1 - CONFIG.EDGE_MARGIN;
  const gaps = [];
  const segments = [];
  let prev = null;
  for (let x = x0; ; x = Math.min(x1, x + stepPx)) {
    const own = ownSupport(g, s, x);
    const lamps = otherLights(g.blocks.lamps, g.blocks.reflections);
    const ok = lamps.length ? lampsAllow(lamps, g.blocks, x, own, inFigureShadow(g, x)) : own;
    const list = ok ? segments : gaps;
    if (ok !== prev) list.push({ x0: x, x1: x });
    else list[list.length - 1].x1 = x;
    prev = ok;
    if (x >= x1) break;
  }
  return { connected: gaps.length === 0, gaps, segments };
}

/* ---------- the step ---------- */

export function step(g, input = NO_INPUT) {
  const dt = CONFIG.DT;
  g.tick++;
  g.time += dt;

  if (g.mode === 'VICTORY') {
    updateCamera(g, dt);
    refreshWorld(g);
    return g;
  }

  if (input.retry) {
    respawn(g); // back to the checkpoint, light and clock reset. Not a death.
    emit(g, 'retry');
    return g;
  }
  const slipped = g.mode === 'READY' && iceSlips(g.level.screens[g.checkpoint], g.clock); // chapter 9: no standing on ice
  if ((input.go && g.mode === 'READY') || slipped) {
    g.mode = 'WALKING';
    g.goClock = g.clock;
    g.goTick = g.tick; // the tick that started the walk (the walker's first step is this tick)
    emit(g, 'go', slipped ? { slipped: true } : undefined);
  }

  g.clock += dt;
  updateCamera(g, dt);
  refreshBlocks(g);
  updateMoths(g, input);
  if (input.swap) swapLamps(g);
  updateLight(g, input, dt);
  refreshShadows(g);

  const w = g.walker;
  if (g.mode === 'WALKING') {
    const here = g.level.screens[g.checkpoint];
    const dir = g.turned ? -1 : 1;
    if (here.wind || here.ice) { // a gust (clock) or ice (walker x) scales the walker's speed
      const m = here.ice ? iceSpeed(here, w.x) : windSpeed(here.wind, g.clock);
      w.x += CONFIG.WALK_SPEED * dt * m;
      w.walkCycle += dt * 13.5 * m;
    } else {
      w.x += CONFIG.WALK_SPEED * dt * dir;
      w.walkCycle += dt * 13.5;
    }
    const prevScreen = g.screen;
    g.screen = screenAt(g, w.x);
    if (g.screen !== prevScreen) {
      g.arriving = true;
      g.second = null; // the parked lamp stays behind
      refreshBlocks(g);
      refreshShadows(g);
    }

    const last = g.level.screens.length - 1;
    if (g.level.shyDoor) g.doorOff = shyDoorStep(g.level.shyDoor, g.light.x, g.doorOff); // moves only while walking
    const door = liveDoorX(g, w.x);
    const id = `${g.level.id}:${last}:door`;
    if (g.level.runner && g.screen === last && !g.fired.has(id) && trapElapsed(g.level.runner, w.x) > 0) {
      g.fired.add(id);
      emit(g, 'trap', { id, kind: 'runner', screen: last });
    }
    const behind = g.level.turnX;
    if (behind != null && g.screen === last && !g.turned && w.x >= behind) {
      w.x = behind;
      g.turned = true;
      emit(g, 'turn', { screen: last });
    }
    if (g.screen === last && door != null && (behind != null ? g.turned && w.x <= door : w.x >= door)) {
      w.x = door;
      g.mode = 'VICTORY';
      emit(g, 'win', { deaths: g.deaths });
      return g;
    }

    const next = g.checkpoint + 1;
    if (next < g.level.screens.length && w.x >= g.level.screens[next].spawnX) {
      g.checkpoint = next;
      respawn(g);
      emit(g, 'checkpoint', { index: next });
      return g;
    }

    for (const p of g.level.screens[g.screen].portals) { // the walker steps into a ring (sound and sparkle only)
      const id = `${g.level.id}:${g.screen}:portal`;
      if (!g.fired.has(id) && (Math.abs(w.x - p.a) <= p.r || Math.abs(w.x - p.b) <= p.r)) { g.fired.add(id); emit(g, 'portal', { id, screen: g.screen }); }
    }
    const caught = bitten(g.level.screens[g.screen], g.goClock, w.x);
    if (caught) emit(g, 'trap', { id: `${g.level.id}:${g.screen}:bite`, kind: 'bite', screen: g.screen });
    const burned = !caught && dawnCaught(g.blocks.dawn, g.blocks, w.x);
    if (burned) emit(g, 'trap', { id: `${g.level.id}:${g.screen}:dawn`, kind: 'dawn', screen: g.screen });
    const held = !caught && isSupported(g, w.x);
    if (!held && !caught && inMouth(g.blocks.filter((b) => b.biter?.spit), g.light.x, g.light.y, w.x)) {
      emit(g, 'spit', { screen: g.checkpoint, x: w.x }); // chapter 7: back to this screen's ledge, not a death
      g.spat = { x: w.x, time: g.time }; // for the drawing only
      respawn(g);
      emit(g, 'respawn', { screen: g.checkpoint }); // bots and UI reset as after any respawn
    } else if (caught || !held) {
      fall(g);
    } else {
      slideRails(g);
    }
  } else if (g.mode === 'READY' && dawnCaught(g.blocks.dawn, g.blocks, w.x)) {
    emit(g, 'trap', { id: `${g.level.id}:${g.screen}:dawn`, kind: 'dawn', screen: g.screen }); // waited too long
    fall(g);
  } else if (g.mode === 'FALLING') {
    w.vy += CONFIG.GRAVITY * dt;
    w.y += w.vy * dt;
    w.x += CONFIG.WALK_SPEED * 0.22 * dt * (g.turned ? -1 : 1);
    w.rot += dt * 4.5;
    g.fallT += dt;
    if (g.fallT >= CONFIG.FALL_TIME) {
      respawn(g);
      emit(g, 'respawn', { screen: g.checkpoint });
    }
  }
  return g;
}

function fall(g) {
  g.mode = 'FALLING';
  g.fallT = 0;
  g.walker.vy = 25;
  g.deaths++;
  g.deathsByScreen[g.checkpoint]++;
  emit(g, 'fall', { screen: g.checkpoint, x: g.walker.x });
}

function slideRails(g) {
  const s = g.level.screens[g.screen];
  for (let i = 0; i < s.blocks.length; i++) {
    const src = s.blocks[i];
    if (!src.rail && !src.slide && !src.shy) continue;
    const off = slideStep(s, g.blocks[i], s.blocks[i], g.light.x, g.light.y, g.walker.x, g.blocks[i].off);
    if (off === g.blocks[i].off) continue;
    g.blocks[i].off = off;
    const kind = src.shy ? 'shy' : 'rail';
    const id = `${g.level.id}:${g.screen}:${kind}${i}`;
    if (!g.fired.has(id)) {
      g.fired.add(id);
      emit(g, kind, { id, screen: g.screen, index: i });
    }
  }
}

function updateCamera(g, dt) {
  const target = g.screen * CONFIG.SCREEN_W;
  const d = target - g.cam.x;
  if (Math.abs(d) < 0.5) g.cam.x = target;
  else g.cam.x += d * (1 - Math.exp(-CONFIG.CAM_RATE * dt));
}

/** Plain numbers only, rounded, for determinism checks. */
export function snapshot(g) {
  const r = (v) => Math.round(v * 1000) / 1000;
  return JSON.stringify([
    g.tick, g.mode, g.checkpoint, g.screen, g.deaths, r(g.clock),
    r(g.walker.x), r(g.walker.y), r(g.cam.x), r(g.light.lx), r(g.light.ly),
    ...(g.second ? [r(g.second.lx), r(g.second.ly)] : []),
    ...(g.turned ? ['back'] : [])
  ]);
}
