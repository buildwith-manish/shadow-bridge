import { CONFIG } from '../../src/config.js';
import { bitten, clampLight, clockPeriod, lungeClock, gameAtScreen, probeBlocks, slideStep, slowestSpeed, supportedWith, walkerPath, step } from '../../src/core/game.js';
import { routeController, verifySlack } from './route.js';

/* =====================================================================
 * SOLVER BOT
 *
 * Proves a screen can be beaten, with the light speed cap of the real game.
 *
 * Search: the walker's position at every tick after GO is fixed
 * (x = spawn + WALK_SPEED * t), and block motion only depends on the clock.
 * So the only free thing is where the light is. The search works on layers
 * of SLICE_TICKS ticks. A layer holds the set of light cells (a grid over the
 * screen) the light can be in while the walker is still supported. A cell at
 * the next layer is reachable if some cell of this layer is within light
 * reach, and the walker is supported at every tick of the slice while the
 * light chases the new cell exactly like step() makes it chase a target.
 *
 * All support and clamp checks call the game's own functions
 * (supportedWith, clampLight, probeBlocks). A screen only counts as SOLVED
 * after the route has been replayed through the real step() with 0 deaths.
 *
 * Slack: the largest radius r such that a route still exists when every
 * sampled light position within r of the route must be supported too.
 * It measures how much dragging error a player can make.
 * ===================================================================== */

export const SLICE_TICKS = 3;                 // 1/40 s per layer
export const GRID = 10;                       // light cell size, units
const X0 = CONFIG.VIEW_X0 + 20;
const X1 = CONFIG.VIEW_X1 - 20;
const Y0 = 26;
const Y1 = CONFIG.BRIDGE_Y - 58;
const NX = Math.floor((X1 - X0) / GRID) + 1;
const NY = Math.floor((Y1 - Y0) / GRID) + 1;
const NC = NX * NY;
const cellX = (c) => X0 + (c % NX) * GRID;
const cellY = (c) => Y0 + Math.floor(c / NX) * GRID;

export const SLACK_STEPS = [0, 10, 20, 30, 40, 50, 60];

function offsetsFor(speedFrac) {
  const reach = CONFIG.LIGHT_SPEED * CONFIG.DT * SLICE_TICKS * speedFrac;
  const k = Math.floor(reach / GRID);
  const out = [];
  for (let dy = -k; dy <= k; dy++) {
    for (let dx = -k; dx <= k; dx++) {
      if (Math.hypot(dx, dy) * GRID <= reach + 1e-9) out.push([dx, dy]);
    }
  }
  return out;
}

function chase(px, py, cx, cy, j) {
  const d = Math.hypot(cx - px, cy - py);
  const m = CONFIG.LIGHT_SPEED * CONFIG.DT * j;
  if (d <= m) return [cx, cy];
  return [px + ((cx - px) * m) / d, py + ((cy - py) * m) / d];
}

const RING = [];
for (let i = 0; i < 8; i++) RING.push([Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);

/** Grid cells within radius r (units) of a cell. The search needs all of them supported. */
function discOffsets(r) {
  const k = Math.floor(r / GRID);
  const out = [];
  for (let dy = -k; dy <= k; dy++) {
    for (let dx = -k; dx <= k; dx++) {
      if ((dx || dy) && Math.hypot(dx, dy) * GRID <= r + 1e-9) out.push([dx, dy]);
    }
  }
  return out;
}

/** Candidate GO clocks. A still screen has one. A screen with moving blocks is sampled over its slowest period. */
export function goClocks(screen, { step: stp = 0.25, start = 1.0 } = {}) {
  const moving = screen.blocks.filter((b) => b.motion);
  const leap = lungeClock(screen); // setting off before the Mimic has left is death
  if (leap) return [leap + 0.5];
  const clocked = clockPeriod(screen); // blinking or swinging lamps, wind: they repeat on the respawn clock
  if (!moving.length && !clocked) return [start];
  const period = Math.min(24, Math.max(clocked, ...moving.map((b) => (2 * Math.PI) / Math.max(0.05, b.motion.speed))));
  const out = [];
  for (let t = start; t < start + period; t += stp) out.push(Math.round(t * 120) / 120);
  return out;
}

/**
 * One search for one GO clock. Returns { path, goClock, nodes } or null.
 * opts: { r, speedFrac, offsets ('all' | 'still') }
 */
export function searchScreen(base, screenIndex, goClock, opts = {}) {
  const { r = 0, speedFrac = 0.85, still = false, shift = 0 } = opts;
  // shift > 0: the route must also hold if the finger runs `shift` ticks early or late
  const shifts = shift > 0 ? [0, -shift, shift, -Math.round(shift / 2), Math.round(shift / 2)] : [0];
  const g = base;
  const s = g.level.screens[screenIndex];
  const offsets = still ? [[0, 0]] : offsetsFor(speedFrac);
  const walkPerTick = CONFIG.WALK_SPEED * CONFIG.DT;
  const nEnd = Math.ceil((s.gap.x1 - s.spawnX) / (walkPerTick * slowestSpeed(s))) + 2; // wind: the slowest gust sets the length
  const L = Math.ceil(nEnd / SLICE_TICKS) + 1;
  const nTicks = L * SLICE_TICKS;

  // blocks at every tick, shared by all cells
  const blocksAt = new Array(nTicks + shift + 1);
  // with wind the walker's x is not a straight line of time: use the game's own table (same additions as step())
  const wpath = s.wind ? walkerPath(s, goClock, nTicks + shift + 2) : null;
  const walkerX = wpath ? (n) => wpath[Math.min(n, wpath.length - 1)] : (n) => s.spawnX + walkPerTick * n;
  // step() places blocks before it moves the walker, so traps see the previous tick's x
  for (let n = 0; n <= nTicks + shift; n++) blocksAt[n] = probeBlocks(g, screenIndex, goClock + n * CONFIG.DT, walkerX(Math.max(0, n - 1)));
  const camX = g.cam.x;
  let nodes = 0;
  if (s.blocks.some((b) => b.rail || b.slide || b.shy)) {
    return searchRail({ g, screenIndex, goClock, r, shifts, offsets, L, blocksAt, walkerX, camX });
  }

  const supportedAt = (n, lx, ly) => shifts.every((d) => {
    const m = Math.max(0, n + d);
    if (bitten(s, goClock, walkerX(m))) return false;
    return supportedWith(g, screenIndex, blocksAt[m], camX + lx, ly, walkerX(m));
  });
  // support of grid cell (i, j) at layer k, each computed once
  const memo = new Int8Array(L * NC);
  // a point within r of a cell centre is within 0.71 * GRID of some grid cell: sample that wider disc (stricter, never looser)
  const disc = r > 0 ? discOffsets(r + GRID * 0.71) : [];
  const cellSupported = (k, i, j) => {
    if (i < 0 || i >= NX || j < 0 || j >= NY) return supportedAt(k * SLICE_TICKS, X0 + i * GRID, Y0 + j * GRID);
    const idx = k * NC + j * NX + i;
    let m = memo[idx];
    if (!m) { m = supportedAt(k * SLICE_TICKS, X0 + i * GRID, Y0 + j * GRID) ? 1 : 2; memo[idx] = m; }
    return m === 1;
  };
  const nodeSupported = (k, c) => {
    const i = c % NX, j = Math.floor(c / NX);
    if (!cellSupported(k, i, j)) return false;
    for (const [dx, dy] of disc) if (!cellSupported(k, i + dx, j + dy)) return false;
    return true;
  };
  // inside a slice the light is between cells: exact centre, plus 8 points on the slack ring
  const supportedDisc = (n, lx, ly) => {
    if (!supportedAt(n, lx, ly)) return false;
    if (r <= 0) return true;
    for (let i = 0; i < 8; i++) {
      if (!supportedAt(n, lx + RING[i][0] * r, ly + RING[i][1] * r)) return false;
    }
    return true;
  };
  const allowedAt = (n, lx, ly) => {
    const c = clampLight(g, lx, ly, blocksAt[n]);
    return Math.abs(c.x - lx) < 0.5 && Math.abs(c.y - ly) < 0.5;
  };
  const nodeOk = (k, c) => {
    const n = k * SLICE_TICKS;
    const lx = cellX(c);
    const ly = cellY(c);
    nodes++;
    return allowedAt(n, lx, ly) && nodeSupported(k, c);
  };
  // the ticks inside a slice while the light chases cell c from cell p
  const edgeOk = (k, p, c) => {
    const px = cellX(p), py = cellY(p), cx = cellX(c), cy = cellY(c);
    if (p === c) return true; // standing still, node check covered it (same position, but blocks move)
    for (let j = 1; j < SLICE_TICKS; j++) {
      const n = (k - 1) * SLICE_TICKS + j;
      const [lx, ly] = chase(px, py, cx, cy, j);
      if (!supportedDisc(n, lx, ly)) return false;
    }
    return true;
  };
  const edgeOkStill = (k, c) => {
    const lx = cellX(c), ly = cellY(c);
    for (let j = 1; j < SLICE_TICKS; j++) {
      if (!supportedDisc((k - 1) * SLICE_TICKS + j, lx, ly)) return false;
    }
    return true;
  };

  const state = new Uint8Array(L * NC);     // 0 new, 1 reached, 2 dead, 3 node ok / edge pending
  const parent = new Int32Array(L * NC).fill(-1);
  let frontier = [];
  for (let c = 0; c < NC; c++) {
    if (nodeOk(0, c)) { state[c] = 1; frontier.push(c); } else state[c] = 2;
  }
  // Pull style: every candidate cell takes the NEAREST reached cell of the layer before as its parent.
  // That favours standing still and small moves, so routes are smooth and survive a shaky finger.
  const pull = offsets.slice().sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  for (let k = 1; k < L && frontier.length; k++) {
    const base_ = k * NC;
    const prev = (k - 1) * NC;
    const cand = [];
    for (const p of frontier) {
      const pi = p % NX, pj = Math.floor(p / NX);
      for (const [dx, dy] of offsets) {
        const ci = pi + dx, cj = pj + dy;
        if (ci < 0 || ci >= NX || cj < 0 || cj >= NY) continue;
        const c = cj * NX + ci;
        if (state[base_ + c] === 0) { state[base_ + c] = 3; cand.push(c); }
      }
    }
    const next = [];
    for (const c of cand) {
      if (!nodeOk(k, c)) { state[base_ + c] = 2; continue; }
      const ci = c % NX, cj = Math.floor(c / NX);
      let done = false;
      for (const [dx, dy] of pull) {
        const pi = ci - dx, pj = cj - dy;
        if (pi < 0 || pi >= NX || pj < 0 || pj >= NY) continue;
        const p = pj * NX + pi;
        if (state[prev + p] !== 1) continue;
        if (p === c ? edgeOkStill(k, c) : edgeOk(k, p, c)) {
          state[base_ + c] = 1;
          parent[base_ + c] = p;
          next.push(c);
          done = true;
          break;
        }
      }
      if (!done) state[base_ + c] = 2;
    }
    frontier = next;
  }
  if (!frontier.length) return { found: false, nodes };

  // walk back from any cell of the last layer
  const path = new Array(L);
  let c = frontier[0];
  for (let k = L - 1; k >= 0; k--) {
    path[k] = [cellX(c), cellY(c)];
    c = parent[k * NC + c];
  }
  return { found: true, goClock, path, nodes };
}

/* A rail screen has more state: how far each moving block (a rail, a slider, shy or bold stones) has moved,
 * which depends on where the light has been. Each reached node carries the offsets of the path that reached it
 * (the nearest parent that works). That can miss a route, never invent one: every route is replayed through step(). */
function searchRail({ g, screenIndex, goClock, r, shifts, offsets, L, blocksAt, walkerX, camX }) {
  const s = g.level.screens[screenIndex];
  const movers = s.blocks.flatMap((b, i) => (b.rail || b.slide || b.shy ? [i] : []));
  const nm = movers.length;
  let nodes = 0;
  // run fn with every moving block shifted by its offset (off[m] belongs to block movers[m])
  const at = (n, off, fn) => {
    const bl = blocksAt[n];
    const xs = movers.map((i) => bl[i].x);
    for (let m = 0; m < nm; m++) bl[movers[m]].x = xs[m] + off[m];
    const out = fn(bl);
    for (let m = 0; m < nm; m++) bl[movers[m]].x = xs[m];
    return out;
  };
  // A slider moves toward the light, so a finger that is r off drags it somewhere else. Monotone in the light's x,
  // so tracking the slider under a light r left and r right bounds every finger error up to r (chapter 3).
  // A shy stone is not monotone, so there the three tracks are only a sample; verifySlack's replays are the proof.
  // A rail (and r = 0) keeps one offset and the exact old arithmetic.
  const robust = r > 0 && movers.some((i) => s.blocks[i].slide || s.blocks[i].shy);
  const dxs = robust ? [-r, 0, r] : [0];
  const nv = dxs.length;
  const mid = nv >> 1;
  const supported1 = (n, off, lx, ly) => shifts.every((d) => {
    const m = Math.max(0, n + d);
    return at(m, off, (bl) => supportedWith(g, screenIndex, bl, camX + lx, ly, walkerX(m)));
  });
  const safe1 = (n, off, lx, ly) => {
    if (!supported1(n, off, lx, ly)) return false;
    for (const q of r > 0 ? [r, r / 2] : []) {
      for (let i = 0; i < 8; i++) if (!supported1(n, off, lx + RING[i][0] * q, ly + RING[i][1] * q)) return false;
    }
    return true;
  };
  const safe = (n, offs, lx, ly) => offs.every((off) => safe1(n, off, lx, ly));
  const allowed = (n, offs, lx, ly) => at(n, offs[mid], (bl) => {
    const c = clampLight(g, lx, ly, bl);
    return Math.abs(c.x - lx) < 0.5 && Math.abs(c.y - ly) < 0.5;
  });
  // walk one slice from cell p to cell c; returns the offsets at its end, or null if the walker falls
  const edge = (k, p, c, offs) => {
    const px = cellX(p), py = cellY(p), cx = cellX(c), cy = cellY(c);
    for (let j = 1; j <= SLICE_TICKS; j++) {
      const n = (k - 1) * SLICE_TICKS + j;
      const [lx, ly] = chase(px, py, cx, cy, j);
      if (!safe(n, offs, lx, ly)) return null;
      offs = offs.map((off, v) => at(n, off, (bl) => movers.map((i, m) => slideStep(s, bl[i], s.blocks[i], camX + lx + dxs[v], ly, walkerX(n), off[m]))));
    }
    return allowed(k * SLICE_TICKS, offs, cx, cy) ? offs : null;
  };
  const parent = new Int32Array(L * NC).fill(-1);
  const width = nv * nm; // offsets stored per node: one row of nm for each finger variant
  const slid = new Float64Array(L * NC * width);
  const zero = dxs.map(() => new Array(nm).fill(0));
  let frontier = [];
  for (let c = 0; c < NC; c++) {
    if (allowed(0, zero, cellX(c), cellY(c)) && safe(0, zero, cellX(c), cellY(c))) frontier.push(c);
  }
  const reached = new Uint8Array(L * NC);
  for (const c of frontier) reached[c] = 1;
  const pull = offsets.slice().sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  for (let k = 1; k < L && frontier.length; k++) {
    const tried = new Uint8Array(NC);
    const next = [];
    for (const f of frontier) {
      for (const [ox, oy] of offsets) {
        const ci = (f % NX) + ox, cj = Math.floor(f / NX) + oy;
        if (ci < 0 || ci >= NX || cj < 0 || cj >= NY) continue;
        const c = cj * NX + ci;
        if (tried[c]) continue;
        tried[c] = 1;
        nodes++;
        for (const [dx, dy] of pull) {
          const pi = ci - dx, pj = cj - dy;
          if (pi < 0 || pi >= NX || pj < 0 || pj >= NY) continue;
          const p = pj * NX + pi;
          if (!reached[(k - 1) * NC + p]) continue;
          const base0 = ((k - 1) * NC + p) * width;
          const offs = edge(k, p, c, dxs.map((_, v) => Array.from(slid.subarray(base0 + v * nm, base0 + (v + 1) * nm))));
          if (offs === null) continue;
          reached[k * NC + c] = 1;
          parent[k * NC + c] = p;
          for (let v = 0; v < nv; v++) slid.set(offs[v], (k * NC + c) * width + v * nm);
          next.push(c);
          break;
        }
      }
    }
    frontier = next;
  }
  if (!frontier.length) return { found: false, nodes };
  const path = new Array(L);
  let c = frontier[0];
  for (let k = L - 1; k >= 0; k--) {
    path[k] = [cellX(c), cellY(c)];
    c = parent[k * NC + c];
  }
  return { found: true, goClock, path, nodes };
}

/** Prove one screen. Returns the verified best route (largest slack), or { solved:false }. */
export function solveScreen(levelDef, screenIndex, { slackSteps = SLACK_STEPS, quick = false, log = null } = {}) {
  const base = gameAtScreen(levelDef, screenIndex);
  const s = base.level.screens[screenIndex];
  const clocks = goClocks(s);
  const out = { screen: screenIndex, id: s.id, solved: false, slack: -1, needsMovement: null, tries: 0, nodes: 0, goClocksTried: clocks.length };

  // Does a light that never moves solve it?
  out.needsMovement = true;
  for (const t of clocks) {
    const res = searchScreen(base, screenIndex, t, { still: true, r: 0 });
    out.nodes += res.nodes;
    if (res.found) { out.needsMovement = false; out.stillClock = t; break; }
  }

  let alive = clocks;
  let best = null;
  for (const r of slackSteps) {
    const winners = [];
    for (const t of alive) {
      let verified = null;
      for (const speedFrac of [0.85, 0.6, 0.4]) {
        const res = searchScreen(base, screenIndex, t, { r, speedFrac });
        out.nodes += res.nodes;
        out.tries++;
        if (!res.found) { if (speedFrac === 0.85) break; else continue; }
        const route = { screen: screenIndex, goClock: t, slice: SLICE_TICKS, path: res.path };
        const rep = verifySlack(levelDef, screenIndex, route, r);
        if (rep.ok) { verified = { route, speedFrac, replay: rep }; break; }
      }
      if (verified) {
        winners.push(t);
        if (!best || r > best.r) best = { r, ...verified };
        if (quick) break;
      }
    }
    if (log) log(`    screen ${screenIndex + 1} r=${r}: ${winners.length}/${alive.length} go-clocks verified`);
    if (!winners.length) break;
    alive = winners;
    // the ladder is the expensive part: from r=0 on, test a spread of at most 8 of the go-clocks that worked
    if (alive.length > 8) alive = Array.from({ length: 8 }, (_, i) => winners[Math.floor((i * winners.length) / 8)]);
    out.goClocksOk = out.goClocksOk || winners.length;
    if (quick) break;
  }
  if (best) {
    out.solved = true;
    out.slack = best.r;
    out.route = best.route;
  }
  return out;
}

/** Prove a whole level, one screen at a time. */
export function solveLevel(levelDef, opts = {}) {
  const screens = [];
  for (let i = 0; i < levelDef.screens.length; i++) screens.push(solveScreen(levelDef, i, opts));
  return { levelId: levelDef.id, solved: screens.every((s) => s.solved), screens };
}

export { routeController, step };
