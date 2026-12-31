import { toFinger } from '../../src/core/controls.js';
import { dripStates, wet } from '../../src/core/drip.js';
import { eaterStates, eaten } from '../../src/core/dark.js';
import { CONFIG } from '../../src/config.js';
import { applyTraps, castsShadow, clampLight, clockPeriod, lampLit, lampStates, mirrorStates, windSpeed, dawnCaught, dawnStates, iceSpeed } from '../../src/core/game.js';
import { dawnEat } from '../../src/core/dawn.js';
import { makeRng } from './rng.js';
import { pathClear } from './chase.js';
import { windowScore, MARGIN_CAP } from './mind.js';

/* =====================================================================
 * HUMAN-LIKE BOT
 *
 * What makes it human:
 *  - It reacts to the world as it was 200-300 ms ago (a fresh delay per decision).
 *  - It decides about 10 times a second, not every tick.
 *  - Its finger is slow (a speed limit under the game's light cap) and shaky
 *    (smooth random drift, a different steadiness for each seeded attempt).
 *  - It judges shadows by eye (tools/bots/mind.js), not with the engine's polygons.
 *  - It only looks about half a second ahead, and extrapolates moving blocks linearly.
 *  - It does not know any trap before it triggers it. After dying it remembers.
 *    Today (phase 2) there are no traps, so it only remembers where it fell and
 *    then looks further ahead and steadies its hand around that spot.
 *    The trap hook is `memory.traps`, filled from 'trap' events (phase 4).
 *  - Twin lamps: if one lamp cannot hold the way, it parks one over part of it, swaps, and covers the rest with the
 *    other. It waits until it has seen a swap before it decides anything else. Door behind the start: it sees the walker
 *    turn round and looks the other way.
 *  - It has patience: it presses GO once the shadow near the ledge looks fine,
 *    or when its patience runs out, even if it does not look fine.
 *
 * It is NOT given the solver's route and never reads future block positions.
 * ===================================================================== */

const DECISION_TICKS = 12;          // 0.1 s
const RING = 64;                    // observations kept (0.53 s)
const WINDOW = [0.1, 0.2, 0.35, 0.5]; // seconds ahead it checks under the feet
const MARK_ERROR = 25;              // how roughly it remembers where a trap went off, units
const KEEP_MARGIN = 10;             // it leaves the light alone while the shadow looks this safe
const PARK_TRIES = 6;               // twin lamps: how many parking spots it weighs up
const SWAP_PAUSE = 0.6;             // seconds at least between two swaps while walking

/** A moth is flying in (its warning has begun, it has not landed): the bot sees it, as a player sees the moth and the "!". */
function mothIncoming(g) {
  const s = g.level.screens[g.checkpoint];
  return g.moths.some((st, i) => s.moths[i].acts && !st.gone && st.warned && (st.landAt == null || g.clock - st.landAt <= 1e-6));
}

/** How long the bot wiggles, and how far each way (units). The finger moves at its own hand speed, so a wiggle takes a little time. */
const SHAKE_SWING = 20;
const SHAKE_PERIOD_TICKS = 8;
const CALM_SPEED = 220; // once a moth has come to a fast drag it keeps its finger under this (units/s)

/** Level 35: what a player reads off the screen. The drip rhythm (like a lamp's beat), and the drawn ring in which the light
 * makes the Biter sneeze: ground the sneeze carries them over needs no shadow. Other screens: windowScore, unchanged. */
function mouthScore(s, clock, times, lx, ly, blocks, xs0, ...rest) {
  // level 38: the companion walks behind and needs shadow too; level 40: a light the Lamp Eater has is out
  const xs = s.companion ? xs0.concat(xs0.map((x) => x - s.companion.back).filter((x) => x > s.gap.x0 + 2)) : xs0;
  if (s.eater && times.some((t) => eaten(eaterStates(s.eater, clock + t), lx, ly))) return -40;
  const sn = s.traps.find((t) => t.sneeze);
  if (!sn && !s.drips) return windowScore(lx, ly, blocks, xs, ...rest);
  const b = sn && blocks[sn.block];
  const held = sn && Math.hypot(Math.max(b.x - lx, 0, lx - b.x - b.w), Math.max(b.y - ly, 0, ly - b.y - b.h)) <= sn.sneeze.near - 6;
  const need = held ? xs.filter((x) => x < sn.sneeze.from || x > sn.sneeze.to) : xs;
  const score = need.length ? windowScore(lx, ly, blocks, need, ...rest) : MARGIN_CAP;
  return s.drips && times.some((t) => wet(dripStates(s.drips, clock + t), lx, ly)) ? Math.min(score, -40) : score;
}

export function createHuman(seed, overrides = {}) {
  const rng = makeRng(seed);
  const P = {
    delayLo: 0.2, delayHi: 0.3,
    noise: rng.range(5, 12),           // finger shakiness, units (std dev)
    noiseTau: 0.25,                    // seconds
    handSpeed: rng.range(450, 700),    // finger speed, units/s (game cap is 900)
    think: rng.range(0.5, 1.2),        // seconds before it presses GO at the earliest
    patience: rng.range(1.8, 3.5),     // seconds in READY before it goes anyway
    ...overrides
  };
  const memory = { falls: [], traps: new Set(), marks: new Map(), near: new Set(), mothFail: new Map(), flips: new Set() }; // mothFail: screen -> what it did with the moth when it last died ('shake' | 'letgo')   // persists across deaths
  const stats = { delays: [], ages: [] };           // for tests: how late its view really was
  const ring = [];
  let life = 0;                // counts respawns, so it can tell a new try started
  let finger = null;           // screen-local pointer position
  let intent = null;           // where it wants the light
  let noise = { x: 0, y: 0 };
  let goFlag = false;
  let seenLife = -1;
  let readySince = 0;
  let thinkT = P.think;
  let patienceT = P.patience;
  let mode = 'static';         // READY plan type, informational
  let levelRef = null;
  let shaking = false;         // a moth sits on the light and it has decided to shake it off
  let heldLife = false;        // a moth sat on the light during this life
  let lastAction = 'letgo';
  let calm = false;            // a moth once came to a fast drag: from now on it moves slowly
  let turned = null;           // chapter 6: the direction of the controls it last noticed
  let swapFlag = false;        // twin lamps: press swap on the next tick
  let swapAt = -Infinity;      // when it last pressed it
  let parking = null;          // twin lamps, READY: null = not thought about yet, {x, y} = taking the lamp there, false = done

  /* Progress counts up on the way back from a door behind the start; where that is at progress p. */
  const progressOf = (o) => (o.turned ? 2 * o.turnX - o.wx : o.wx);
  const placeAt = (o, p) => (o.turnX != null && p > o.turnX ? 2 * o.turnX - p : p);
  const parkedOf = (o) => (o.second ? { x: o.camX + o.second.lx, y: o.second.ly } : null);

  const slideOf = (g, i) => g.level.screens[g.screen].blocks[i].slide;

  /* What it expects of the second lamp(s) at a moment `dt` seconds after the observation, when the walker is at x.
   * A beat, a swing or a follower can be read off the lamp; a switch lamp is a surprise until it has gone on once. */
  function lampList(o, s, dt, x) {
    if (!s.lamps.length) return null;
    return lampStates(s, o.clock + dt, x).filter((L) => !(s.lamps[L.i].at != null && !memory.traps.has(`${levelRef.id}:${o.checkpoint}:lamp${L.i}`)));
  }

  /* The mirror it expects at x. A break it has never seen is a surprise: until the crack shows, the glass is whole. */
  function mirrorList(o, s, x, dt = 0) { // a turning mirror can be read ahead, like a swinging lamp
    if (!s.mirrors.length) return null;
    const brk = s.mirrors[0].brk || (s.mirrors[0].twin && s.mirrors[0].at != null ? { at: s.mirrors[0].at } : null); // the twin's waking is a surprise too
    const known = !brk || o.wx > brk.at || memory.traps.has(`${levelRef.id}:${o.checkpoint}:mirror0`);
    return mirrorStates(s, known ? x : Math.min(x, brk.at), o.clock + dt);
  }

  function observe(g) {
    ring.push({
      t: g.time, mode: g.mode, checkpoint: g.checkpoint, screen: g.screen, life,
      wx: g.walker.x, camX: g.cam.x, clock: g.clock,
      turned: g.turned,
      turnX: g.checkpoint === g.level.screens.length - 1 && g.level.turnX != null ? g.level.turnX : null,
      second: g.second ? { lx: g.second.lx, ly: g.second.ly } : null,
      mult: g.level.screens[g.checkpoint].ice ? iceSpeed(g.level.screens[g.checkpoint], g.walker.x)
        : windSpeed(g.level.screens[g.checkpoint].wind, g.clock), // it feels a gust or the ice (1 otherwise)
      lx: g.light.lx, ly: g.light.ly,
      // It sees a moth sitting on the light, and which way it pulls (the arrow), and one flying in.
      held: g.mothHeld, carry: g.carry ? { x: g.carry.x, y: g.carry.y } : null, incoming: mothIncoming(g),
      // It sees whether a block casts a shadow right now. The rule behind a light-shy ghost is
      // only known after it has watched one fade.
      blocks: g.blocks.map((b, i) => {
        const key = `${g.level.id}:${g.screen}:${i}`;
        if (b.near && !castsShadow(b, g.light.x, g.light.y)) memory.near.add(key);
        const known = b.near && memory.near.has(key);
        return {
          x: b.x, y: b.y, w: b.w, h: b.h,
          ...(known ? { near: b.near } : {}),
          ...(b.gone ? { gone: true } : {}),
          ...(b.figure ? { figure: true } : {}), // level 50
          ...(b.dawnOut ? { dawnOut: true } : {}), ...(b.shade ? { shade: b.shade } : {}), // chapter 9
          ...(b.angle !== undefined ? { angle: b.angle } : {}),
          ...(slideOf(g, i) ? { slide: slideOf(g, i) } : {}),
          ...(b.ghost || (b.near && !known && !castsShadow(b, g.light.x, g.light.y)) ? { ghost: true } : {})
        };
      })
    });
    if (ring.length > RING) ring.shift();
  }

  function seenAt(t) {
    for (let i = ring.length - 1; i >= 0; i--) if (ring[i].t <= t) return ring[i];
    return ring[0];
  }

  /** Blocks as the bot expects them T seconds after the observation (linear guess from what it saw). */
  function blocksAhead(o, T) {
    const blocks = recall(o, T, guess(o, T));
    const s = levelRef && o.screen === o.checkpoint ? levelRef.screens[o.checkpoint] : null;
    // chapter 9: the wall is in plain sight, so it sees which blocks are about to be overtaken
    if (s && s.dawn) dawnEat(dawnStates(s, o.clock + T, o.wx).map((w) => ({ ...w, x: w.x - o.camX })), blocks);
    return blocks;
  }

  /* A trap it has seen go off before: it expects it again, from a roughly remembered mark. */
  function recall(o, T, blocks) {
    const si = o.checkpoint;
    if (o.screen !== si || !levelRef) return blocks;
    const traps = levelRef.screens[si].traps
      .map((t, i) => ({ t, off: memory.marks.get(`${levelRef.id}:${si}:${i}`) }))
      .filter((m) => m.off !== undefined)
      .map((m) => ({ ...m.t, at: m.t.at + m.off }));
    if (!traps.length) return blocks;
    const wx = o.mode === 'WALKING' ? progressOf(o) + CONFIG.WALK_SPEED * (T + 0.2) : progressOf(o);
    // level 50: a thrown block is worked out from the hand and from where it comes down, both in screen x here
    const from = blocks.slice();
    const local = traps.map((t) => {
      if (t.kind !== 'throw') return t;
      const src = levelRef.screens[si].blocks[t.block];
      from[t.block] = { ...from[t.block], x: src.x - o.camX, y: src.y, gone: false };
      return { ...t, from: { x: t.from.x - o.camX, y: t.from.y } };
    });
    return applyTraps({ ...levelRef.screens[si], traps: local }, from, wx);
  }

  function guess(o, T) {
    const older = seenAt(o.t - 0.1);
    const same = older && older !== o && older.screen === o.screen && older.life === o.life;
    const span = same ? o.t - older.t : 0;
    return o.blocks.map((b, i) => {
      if (!span) return { ...b, x: b.x - o.camX };
      const ob = older.blocks[i];
      const vx = (b.x - ob.x) / span;
      const vy = (b.y - ob.y) / span;
      const turn = b.angle !== undefined && ob.angle !== undefined ? { angle: b.angle + ((b.angle - ob.angle) / span) * T } : {};
      return { ...b, x: b.x - o.camX + vx * T, y: b.y + vy * T, ...turn };
    });
  }

  function moving(o) {
    const older = seenAt(o.t - 0.1);
    if (!older || older === o || older.screen !== o.screen || older.life !== o.life) return false;
    return o.blocks.some((b, i) => Math.abs(b.x - older.blocks[i].x) + Math.abs(b.y - older.blocks[i].y) > 0.05 ||
      Math.abs((b.angle || 0) - (older.blocks[i].angle || 0)) > 0.001);
  }

  /** Grid search for the light spot with the best worst-case margin over xs (world ground points). */
  function best(g, o, blocks, xs, { around = null, radius = 170, step = 16, lamps = null, mirrors = null, times = [], parked = parkedOf(o) } = {}) {
    const fake = { level: g.level, screen: o.screen, cam: { x: o.camX } };
    const portals = g.level.screens[o.screen].portals;
    const worldBlocks = blocks.map((b) => ({ ...b, x: b.x + o.camX }));
    let top = null;
    const hasSlider = worldBlocks.some((b) => b.slide);
    const slid = (b, lightWx) => {
      const want = Math.max(b.slide.min, Math.min(b.slide.max, lightWx - b.w / 2));
      const reach = CONFIG.SLIDE_SPEED * 0.5;
      return { ...b, x: Math.max(b.x - reach, Math.min(b.x + reach, want)) };
    };
    const x0 = around ? around.x - radius : CONFIG.VIEW_X0 + 20;
    const x1 = around ? around.x + radius : CONFIG.VIEW_X1 - 20;
    const y0 = around ? around.y - radius : 26;
    const y1 = around ? around.y + radius : CONFIG.BRIDGE_Y - 58;
    for (let y = y0; y <= y1; y += step) {
      for (let x = x0; x <= x1; x += step) {
        const c = clampLight(fake, x, y, worldBlocks);
        if (Math.abs(c.x - x) > 0.5 || Math.abs(c.y - y) > 0.5) continue;
        // a slider block drifts toward the light: expect it about half a second closer to where this light would pull it
        const wb = hasSlider ? worldBlocks.map((b) => (b.slide ? slid(b, c.x + o.camX) : b)) : worldBlocks;
        let sc = mouthScore(g.level.screens[o.screen], o.clock, times, c.x + o.camX, c.y, wb, xs, lamps, portals, mirrors, g.level.screens[o.screen].hollow, g.level.screens[o.screen].upper, parked);
        if (around) sc -= 0.012 * Math.hypot(c.x - around.x, c.y - around.y);
        if (!top || sc > top.score) top = { x: c.x, y: c.y, score: sc };
      }
    }
    return top;
  }

  /* Twin lamps: where to leave the lamp in its hand so that the other one can do the rest. It looks at the spots that cover
   * the most of the way by themselves, then imagines the second lamp with each of them. */
  function parkSpot(g, o, blocks, xs) {
    const fake = { level: g.level, screen: o.screen, cam: { x: o.camX } };
    const world = blocks.map((b) => ({ ...b, x: b.x + o.camX }));
    const spots = [];
    for (let y = 26; y <= CONFIG.BRIDGE_Y - 58; y += 32) {
      for (let x = CONFIG.VIEW_X0 + 20; x <= CONFIG.VIEW_X1 - 20; x += 32) {
        const c = clampLight(fake, x, y, world);
        if (Math.abs(c.x - x) > 0.5 || Math.abs(c.y - y) > 0.5) continue;
        const covered = xs.map((px) => windowScore(x + o.camX, y, world, [px]) >= 6);
        const n = covered.filter(Boolean).length;
        if (n) spots.push({ x, y, n, key: covered.join() });
      }
    }
    spots.sort((a, b) => b.n - a.n);
    const seen = new Set();
    let top = null;
    for (const p of spots) {
      if (seen.has(p.key)) continue;
      seen.add(p.key);
      const other = best(g, o, blocks, xs, { parked: { x: p.x + o.camX, y: p.y } });
      if (other && (!top || other.score > top.score)) top = { x: p.x, y: p.y, score: other.score };
      if (seen.size >= PARK_TRIES) break;
    }
    return top;
  }

  function nearMemory(o, ahead) {
    // is the walker close before a place where it fell on this screen?
    const way = o.turned ? -1 : 1;
    return memory.falls.some((f) => f.screen === o.checkpoint && way * (o.wx - f.x) > -120 && way * (o.wx - f.x) < ahead);
  }

  function decide(g) {
    levelRef = g.level;
    if (ring.length < 2 || swapFlag) return;
    const delay = rng.range(P.delayLo, P.delayHi);
    const o = seenAt(g.time - delay);
    if (o.t <= swapAt) return; // it has not seen its own swap yet
    const age = g.time - o.t;
    stats.delays.push(delay);
    stats.ages.push(age);
    const s = g.level.screens[o.mode === 'WALKING' || o.mode === 'READY' ? o.checkpoint : o.screen] || g.level.screens[g.screen];

    if (o.mode === 'READY' && o.held) { shaking = true; return; } // a moth sits on the light: shake it off before going
    if (o.mode === 'WALKING' && o.held) { // it sits on the light mid-walk: let go if the carried light is where it needs it, else shake
      const sp0 = CONFIG.WALK_SPEED * o.mult;
      const xNow0 = o.wx + sp0 * age;
      if (xNow0 > s.gap.x1 + 10) { shaking = false; return; } // across: nothing to save
      const v = o.carry || { x: 0, y: 0 };
      let worst = 99;
      for (const t of [0.1, 0.25, 0.4, 0.6]) {
        const bl0 = blocksAhead(o, age + t);
        const lx0 = Math.max(CONFIG.VIEW_X0 + 20, Math.min(CONFIG.VIEW_X1 - 20, o.lx + v.x * (age + t)));
        const ly0 = Math.max(26, Math.min(CONFIG.BRIDGE_Y - 58, o.ly + v.y * (age + t)));
        const sc = windowScore(lx0 + o.camX, ly0, bl0.map((b) => ({ ...b, x: b.x + o.camX })), [xNow0 + sp0 * t], null, s.portals, null, false, s.upper, parkedOf(o));
        worst = Math.min(worst, sc);
      }
      // it trusts the moth only when the shadow still looks safe where the moth takes it; after a death it does the other thing
      const failed = memory.mothFail.get(o.checkpoint);
      shaking = failed === 'letgo' ? true : failed === 'shake' ? false : worst < 4;
      if (!shaking) intent = { x: o.lx, y: o.ly };
      return;
    }
    if (o.mode === 'READY') {
      // chapter 9: the wall is nearly on it, so it sets off whether the spot looks good or not
      if (s.dawn && dawnCaught(dawnStates(s, o.clock + age + 1.2, s.spawnX), [], s.spawnX)) goFlag = true;
      if (seenLife !== o.life) {
        seenLife = o.life;
        readySince = g.time;
        thinkT = P.think;
        patienceT = P.patience;
        if (clockPeriod(s) > 0) { // a blink or a gust cycle: it may wait one full turn for its chance
          patienceT += clockPeriod(s) + 1;
          // and after a fall it starts a little later each time, so it does not repeat the same wrong start forever
          thinkT += 0.37 * memory.falls.filter((f) => f.screen === o.checkpoint).length;
        }
        // a swaying figure, or swaying blocks under twin lamps, move on the respawn clock too: without a later start it
        // presses GO at the same moment after every death and dies the same death until it gives up
        else if ((s.twinLight || s.blocks.some((b) => b.figure)) && s.blocks.some((b) => b.motion)) {
          thinkT += 0.37 * memory.falls.filter((f) => f.screen === o.checkpoint).length;
        }
      }
      const T = age + 0.4;
      const still = !moving(o);
      const bl = blocksAhead(o, T);
      const gapXs = [];
      for (let x = s.gap.x0 + 4; x <= s.gap.x1 - 4; x += 24) gapXs.push(x);
      const startXs = WINDOW.map((w) => o.wx + CONFIG.WALK_SPEED * w);
      // where each lamp would be when the walker gets to each point, if it set off after T
      // it sets off about now (its finger is already at the spot), not T seconds later: read the lamps from that moment
      const tGo = age + 0.03;
      const gapLamps = s.lamps.length ? gapXs.map((x) => lampList(o, s, tGo + (x - o.wx) / CONFIG.WALK_SPEED, x)) : null;
      const startLamps = s.lamps.length ? startXs.map((x, i) => lampList(o, s, tGo + WINDOW[i], x)) : null;
      const gapMirrors = s.mirrors.length ? gapXs.map((x) => mirrorList(o, s, x, tGo + (x - o.wx) / CONFIG.WALK_SPEED)) : null;
      const startMirrors = s.mirrors.length ? startXs.map((x, i) => mirrorList(o, s, x, tGo + WINDOW[i])) : null;
      // twin lamps: if the lamp in its hand cannot make the way safe with the other one where it is, it parks first
      if (o.second && parking !== false) {
        if (parking === null) {
          const now = best(g, o, bl, gapXs);
          const spot = now && now.score >= 8 ? null : parkSpot(g, o, bl, gapXs);
          parking = spot && (!now || spot.score > now.score) ? { x: spot.x, y: spot.y } : false;
        }
        if (parking) {
          intent = { x: parking.x, y: parking.y };
          if (finger && Math.hypot(finger.x - intent.x, finger.y - intent.y) < 8 && Math.hypot(o.lx - intent.x, o.ly - intent.y) < 20) {
            swapFlag = true;
            parking = false;
          }
          return;
        }
      }
      let plan = null;
      if (still) {
        plan = best(g, o, bl, gapXs, { lamps: gapLamps, mirrors: gapMirrors, times: [age, age + 0.3] });
        mode = 'static';
        if (!plan || plan.score < 8) plan = null;
      }
      if (!plan) { plan = best(g, o, bl, startXs, { lamps: startLamps, mirrors: startMirrors, times: [age, age + 0.3] }); mode = 'dynamic'; }
      // on a screen with a beat to wait for, it only sets off when no lit patch is on its way (it can see the lamp's cycle)
      const worldBl = bl.map((b) => ({ ...b, x: b.x + o.camX }));
      const clocked = clockPeriod(s) > 0;
      // a turning mirror: it watches the sweep and sets off when the spot it chose will hold the whole way
      const turning = s.mirrors.some((m) => m.turn);
      const clear = (!clocked || !gapLamps || gapXs.every((x, i) => !(gapLamps[i] || []).some((L) => !L.helps && lampLit(L, worldBl, x)))) &&
        (!turning || !plan || windowScore(plan.x + o.camX, plan.y, worldBl, gapXs, null, null, gapMirrors, s.hollow, s.upper) >= 0);
      if (plan) intent = { x: plan.x, y: plan.y };
      const near = intent && finger && Math.hypot(finger.x - intent.x, finger.y - intent.y) < 20;
      const waited = g.time - readySince;
      // once a Mimic has caught it, or it has watched one leap, it waits for that block to leave
      const lurking = levelRef.screens[o.checkpoint].traps.some((t, i) => t.kind === 'lunge' &&
        (memory.traps.has(`${levelRef.id}:${o.checkpoint}:${i}`) || memory.traps.has(`${levelRef.id}:${o.checkpoint}:bite`)) &&
        !(o.blocks[t.block] && o.blocks[t.block].gone));
      const hold = (clocked && !clear && waited < patienceT) || (o.incoming && waited < patienceT + 2);
      if (near && !lurking && !hold && waited >= thinkT && ((plan && plan.score >= 6) || waited >= patienceT)) goFlag = true;
      // chapter 9: it reads a halting or surging wall and waits for a moment when the way stays clear
      if (goFlag && !pathClear(levelRef, o.checkpoint, o.clock + age)) goFlag = false;
      return;
    }

    if (o.mode === 'WALKING') {
      const sp = CONFIG.WALK_SPEED * o.mult; // it knows how fast the wind has it going right now
      const pNow = progressOf(o) + sp * age;
      const xNow = placeAt(o, pNow);
      const back = o.turnX != null && pNow > o.turnX;
      if (xNow < s.gap.x0 - 40 || xNow > (back ? o.turnX : s.gap.x1 + 10)) return; // on a ledge: nothing to do
      const look = nearMemory(o, 60) ? 1.4 : 1;
      const xs = WINDOW.map((w) => placeAt(o, pNow + sp * w * look));
      const lampsW = s.lamps.length ? xs.map((x, i) => lampList(o, s, age + WINDOW[i] * look, x)) : null;
      const mirrorsW = s.mirrors.length ? xs.map((x, i) => mirrorList(o, s, x, age + WINDOW[i] * look)) : null;
      const bl = blocksAhead(o, age + 0.15);
      const cur = finger || { x: o.lx, y: o.ly };
      const times = [age, age + 0.15, age + 0.3, age + 0.45];
      const here = mouthScore(s, o.clock, times, cur.x + o.camX, cur.y, bl.map((b) => ({ ...b, x: b.x + o.camX })), xs, lampsW, s.portals, mirrorsW, s.hollow, s.upper, parkedOf(o));
      if (here >= KEEP_MARGIN) { intent = { x: cur.x, y: cur.y }; return; }
      const plan = best(g, o, bl, xs, { around: cur, lamps: lampsW, mirrors: mirrorsW, times });
      if (plan && plan.score > here + 2) intent = { x: plan.x, y: plan.y };
      // twin lamps: this lamp cannot do it, so would the other one, with this one left where it is?
      if (o.second && (!plan || plan.score < 0) && g.time - swapAt > SWAP_PAUSE) {
        const alt = best(g, o, bl, xs, { around: { x: o.second.lx, y: o.second.ly }, lamps: lampsW, mirrors: mirrorsW, times,
          parked: { x: cur.x + o.camX, y: cur.y } });
        if (alt && alt.score > Math.max(plan ? plan.score : -80, 0) + 4) swapFlag = true;
      }
    }
  }

  return {
    params: P,
    memory,
    stats,
    act(g) {
      observe(g);
      if (!finger) { finger = { x: g.light.lx, y: g.light.ly }; intent = { ...finger }; }
      if (g.tick % DECISION_TICKS === 0) decide(g);
      if (!g.mothHeld) shaking = false; // it sees the moth fly off at once, so it stops wiggling at once
      else { // a carried light ignores the finger: the finger rides along
        intent = { x: g.light.lx, y: g.light.ly };
        heldLife = true;
        lastAction = shaking ? 'shake' : 'letgo';
      }
      // the hand: smooth shaky drift, slow movement
      const dt = CONFIG.DT;
      const steady = nearMemory(ring[ring.length - 1], 60) ? 0.75 : 1;
      const k = Math.exp(-dt / P.noiseTau);
      const sd = P.noise * steady * Math.sqrt(1 - k * k);
      noise.x = noise.x * k + sd * rng.gauss();
      noise.y = noise.y * k + sd * rng.gauss();
      const swing = shaking ? (Math.floor(g.tick / SHAKE_PERIOD_TICKS) % 2 ? SHAKE_SWING : -SHAKE_SWING) : 0;
      const tx = intent.x + noise.x + swing;
      const ty = intent.y + noise.y;
      const dx = tx - finger.x;
      const dy = ty - finger.y;
      const d = Math.hypot(dx, dy);
      const m = (calm && !shaking ? Math.min(P.handSpeed, CALM_SPEED) : P.handSpeed) * dt; // a wiggle below SHAKE_MIN_STEP a tick would never count
      if (d > m) { finger.x += (dx / d) * m; finger.y += (dy / d) * m; } else { finger.x = tx; finger.y = ty; }
      let input = { target: { x: finger.x, y: finger.y } };
      const c = g.controls; // chapter 6: it sees the silver frame, but needs a moment to turn its hand round
      if (c) {
        const sig = `${g.level.id}:${g.checkpoint}:${c.sx}:${c.sy}`;
        if (!turned || turned.sig !== sig) {
          const believed = turned && turned.screen === g.checkpoint ? turned : { sx: 1, sy: 1 };
          const unframed = !!(g.level.screens[g.checkpoint].flip && g.level.screens[g.checkpoint].flip.unframed);
          const slip = memory.flips.has(sig) ? 0.15 : unframed ? 0.9 : 0.6; // with no frame it takes longer to see
          turned = { sig, screen: g.checkpoint, sx: c.sx, sy: c.sy, was: { sx: believed.sx, sy: believed.sy }, until: g.time + P.delayHi + slip };
          memory.flips.add(sig);
        }
        const want = { x: finger.x, y: finger.y };
        if (g.time < turned.until) { // still moving the old way: the light goes off mirrored
          if (turned.was.sx !== c.sx) want.x = 2 * g.light.lx - want.x;
          if (turned.was.sy !== c.sy) want.y = 2 * g.light.ly - want.y;
        }
        input = { finger: toFinger(c, want) };
      }
      if (goFlag) { input.go = true; goFlag = false; }
      if (swapFlag) { input.swap = true; swapFlag = false; swapAt = g.time; }
      return input;
    },
    onEvents(evs, g) {
      for (const e of evs) {
        if (e.type === 'swap') { // the other lamp is in its hand now, so the finger starts from where that one is
          finger = { x: g.light.lx, y: g.light.ly };
          intent = { ...finger };
        }
        if (e.type === 'spit' && levelRef) { // spat back: it now expects that mouth, as it would a trap it has seen
          levelRef.screens[e.screen].traps.forEach((t, i) => {
            const key = `${levelRef.id}:${e.screen}:${i}`;
            if (t.spit && !memory.marks.has(key)) memory.marks.set(key, rng.range(-MARK_ERROR, MARK_ERROR));
          });
        }
        if (e.type === 'fall') {
          memory.falls.push({ screen: e.screen, x: e.x });
          if (heldLife) memory.mothFail.set(e.screen, lastAction);
        }
        if (e.type === 'trap' && e.kind === 'moth' && e.fast) calm = true; // a moth came to a fast drag: it learns to move slowly
        if (e.type === 'trap' && e.id != null) { // learned only once it fired
          memory.traps.add(e.id);
          if (!memory.marks.has(e.id)) memory.marks.set(e.id, rng.range(-MARK_ERROR, MARK_ERROR));
        }
        if (e.type === 'respawn' || e.type === 'checkpoint' || e.type === 'retry') {
          life++;
          // the light snaps back to its start spot; the finger goes with it
          finger = { x: g.light.lx, y: g.light.ly };
          intent = { ...finger };
          noise = { x: 0, y: 0 };
          goFlag = false;
          swapFlag = false;
          swapAt = -Infinity;
          parking = null;
          shaking = false;
          heldLife = false;
        }
      }
    },
    get plan() { return mode; }
  };
}

export { MARGIN_CAP };
