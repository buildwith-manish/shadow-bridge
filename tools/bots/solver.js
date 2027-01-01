import { CONFIG } from '../../src/config.js';
import { behindPath, bitten, clampLight, clockPeriod, dawnCaught, dawnStates, lungeClock, gameAtScreen, mothLeaves, mothVelocity, probeBlocks, slideStep, slowestSpeed, supportedWith, walkerPath, step } from '../../src/core/game.js';
import { extras, routeController, verifySlack, WIGGLE_STEP } from './route.js';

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
export const MOTH_CALM_S = 2.0;                // a moth that landed this long before GO has been shaken off by the route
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
export const MAX_SWAPS = 2;                   // twin lamps: swaps a route may use after GO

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

/** Candidate GO clocks. A still screen has one. A screen with moving blocks is sampled over its slowest period.
 * A screen with moths keeps only the clocks the solver can model: a moth either lands after GO (the walk is under way
 * when it comes) or landed at least MOTH_CALM before GO (the route shakes it off first); a clock in between has no route. */
export function goClocks(screen, opts = {}) {
  let out = cycleClocks(screen, opts);
  if (screen.dawn) { // chapter 9: the wall runs on the clock, so when to set off matters
    if (out.length === 1) out = out.concat([1.75, 2.5], screen.dawn.filter((w) => w.halt != null).map((w) => w.halt + 0.25));
    out = out.filter((t) => !dawnCaught(dawnStates(screen, t, screen.spawnX), [], screen.spawnX));
  }
  if (screen.ice) out = out.map((t) => Math.min(t, screen.ice.slip)); // he slides off by himself then
  if (screen.dawn || screen.ice) out = [...new Set(out)].sort((a, b) => a - b);
  return out;
}

function cycleClocks(screen, { step: stp = 0.25, start = 1.0 } = {}) {
  const moving = screen.blocks.filter((b) => b.motion);
  const leap = lungeClock(screen); // setting off before the Mimic has left is death
  if (leap) return [leap + 0.5];
  const clocked = clockPeriod(screen); // blinking or swinging lamps, wind: they repeat on the respawn clock
  const acts = (screen.moths || []).filter((m) => m.acts && m.fast == null && m.at == null); // a moth with `at` does not care when GO is
  if (!moving.length && !clocked && !acts.length) return [start];
  const period = !moving.length && !clocked ? 0 : Math.min(24, Math.max(clocked, ...moving.map((b) => (2 * Math.PI) / Math.max(0.05, b.motion.speed))));
  const out = [];
  if (!acts.length) {
    for (let t = start; t < start + period; t += stp) out.push(Math.round(t * 120) / 120);
    return out;
  }
  const lastLand = Math.max(...acts.map((m) => m.land));
  const okMoths = (t) => acts.every((m) => t <= m.land - 0.1 || t >= m.land + MOTH_CALM_S);
  // everything on a 0.25 s grid (a multiple of 0.025 s): the moth's landing falls on a layer boundary. Clock-driven parts repeat on their own.
  for (let t = start; t <= lastLand + MOTH_CALM_S + 1.5 + 1e-9; t += stp) {
    const tt = Math.round(t * 120) / 120;
    if (okMoths(tt)) out.push(tt);
  }
  if (!out.length) out.push(Math.round((lastLand + MOTH_CALM_S) * 120) / 120);
  out.sort((a, b) => a - b);
  // the search is the expensive part: at most 8 of them, evenly spread (the first, which is the soonest, always stays)
  if (out.length <= 8) return out;
  return Array.from({ length: 8 }, (_, i) => out[Math.floor((i * (out.length - 1)) / 7)]);
}

/** The route played through the real step() from a copy of `base`, the finger `shift` ticks early or late. */
function replays(base, screenIndex, route, shift) {
  const g = structuredClone(base);
  const ctl = routeController([route], { shift });
  const last = screenIndex === g.level.screens.length - 1;
  for (let n = 0; n < Math.round(30 / CONFIG.DT) && g.deaths === 0; n++) {
    step(g, ctl(g));
    if (g.deaths === 0 && (last ? g.mode === 'VICTORY' : g.checkpoint > screenIndex)) return true;
  }
  return false;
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
  // a `fast` moth comes when the light is dragged faster than its threshold: a route has to stay well under it
  const fastMoths = s.moths.filter((m) => m.acts && m.fast != null);
  const sf = fastMoths.length ? Math.min(speedFrac, (0.7 * Math.min(...fastMoths.map((m) => m.fast))) / CONFIG.LIGHT_SPEED) : speedFrac;
  const offsets = still ? [[0, 0]] : offsetsFor(sf);
  const walkPerTick = CONFIG.WALK_SPEED * CONFIG.DT;
  let nEnd = Math.ceil((s.gap.x1 - s.spawnX) / (walkPerTick * slowestSpeed(s))) + 2; // wind: the slowest gust sets the length
  if (s.ice) nEnd = walkerPath(s, goClock, nEnd).findIndex((x) => x >= s.gap.x1) + 2; // the slide gets him across sooner
  // door behind the start: there and back again
  const back = g.level.turnX != null && screenIndex === g.level.screens.length - 1 ? behindPath(g.level, s) : null;
  if (back) nEnd = back.x.length;
  const L = Math.ceil(nEnd / SLICE_TICKS) + 1;
  const nTicks = L * SLICE_TICKS;

  // blocks at every tick, shared by all cells
  const blocksAt = new Array(nTicks + shift + 1);
  // with wind the walker's x is not a straight line of time: use the game's own table (same additions as step())
  const wpath = s.wind || s.ice ? walkerPath(s, goClock, nTicks + shift + 2) : null;
  const at = (list) => (n) => list[Math.min(n, list.length - 1)];
  const walkerX = back ? at(back.x) : wpath ? at(wpath) : (n) => s.spawnX + walkPerTick * n;
  const trapX = back ? at(back.far) : walkerX; // what traps go by: it keeps counting up on the way back
  // step() places blocks before it moves the walker, so traps see the previous tick's x
  for (let n = 0; n <= nTicks + shift; n++) blocksAt[n] = probeBlocks(g, screenIndex, goClock + n * CONFIG.DT, trapX(Math.max(0, n - 1)));
  const camX = g.cam.x;
  let nodes = 0;
  const movers = s.blocks.some((b) => b.rail || b.slide || b.shy) || s.moths.some((m) => m.acts && m.fast == null);
  if (s.twinLight) {
    if (movers) throw new Error(`${s.id}: the solver has no search for twin lamps with moving stones or moths`);
    const park = opts.park || [s.twinLight.x, s.twinLight.y];
    const res = searchTwin({ g, screenIndex, goClock, r, shifts, offsets, L, blocksAt, walkerX, camX, still, park, reach: CONFIG.LIGHT_SPEED * CONFIG.DT * SLICE_TICKS * sf });
    // The search checks where the lamps are at shifted times, not what an early or late finger does to a swap (the press
    // can be lost, or the lamp left behind short of its spot). So a route with a timing margin must also replay with it.
    if (res.found && shift > 0 && !shifts.every((d) => replays(base, screenIndex, { screen: screenIndex, goClock, slice: SLICE_TICKS, path: res.path, ...extras(res) }, d))) {
      return { found: false, nodes: res.nodes };
    }
    return res;
  }
  if (movers) {
    return searchRail({ g, screenIndex, goClock, r, shifts, offsets, L, blocksAt, walkerX, camX, still });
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

  // chapter 8: a layer that overlaps a locked blackout window keeps the light where it is
  const locks = (s.dark || []).filter((w) => w.lock);
  const STILL = [[0, 0]];
  const lockedLayer = (k) => locks.length > 0 && locks.some((w) => walkerX((k - 1) * SLICE_TICKS) < w.to && walkerX(k * SLICE_TICKS) >= w.from);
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
      for (const [dx, dy] of lockedLayer(k) ? STILL : offsets) {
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
      for (const [dx, dy] of lockedLayer(k) ? STILL : pull) {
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

/* TWIN LAMPS (level 48). Both lamps cast the same shadows, so a swap only changes which position the hand moves.
 * A node is (swaps used, cell of the held lamp) and carries where the parked lamp stands; the first (nearest) parent
 * wins. Before GO the player may leave the second lamp anywhere: `park` is that spot (solveScreen tries several).
 * That can miss a route, never invent one: every route is replayed through step(). */
function searchTwin({ g, screenIndex, goClock, r, shifts, offsets, L, blocksAt, walkerX, camX, still, park, reach }) {
  const s = g.level.screens[screenIndex];
  const planes = still ? 1 : MAX_SWAPS + 1;
  const size = planes * NC;
  const parent = new Int32Array(L * size).fill(-1);
  const seen = new Uint8Array(L * size);
  const swapped = new Uint8Array(L * size);
  const px = new Float64Array(L * size), py = new Float64Array(L * size); // the parked lamp at each node
  const locks = (s.dark || []).filter((w) => w.lock);
  const lockedLayer = (k) => locks.some((w) => walkerX((k - 1) * SLICE_TICKS) < w.to && walkerX(k * SLICE_TICKS) >= w.from);
  const moves = offsets.slice().sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  let nodes = 0;

  const supported = (n, lx, ly, qx, qy) => shifts.every((d) => {
    const m = Math.max(0, n + d);
    if (bitten(s, goClock, walkerX(m))) return false;
    return supportedWith(g, screenIndex, blocksAt[m], camX + lx, ly, walkerX(m), { x: camX + qx, y: qy });
  });
  // slack: the finger is off by the same amount when it leaves the parked lamp and while it holds the other
  const safe = (n, lx, ly, qx, qy) => {
    if (!supported(n, lx, ly, qx, qy)) return false;
    for (const q of r > 0 ? [r, r / 2] : []) {
      for (const [ux, uy] of RING) if (!supported(n, lx + ux * q, ly + uy * q, qx + ux * q, qy + uy * q)) return false;
    }
    return true;
  };
  const allowed = (n, lx, ly) => {
    const c = clampLight(g, lx, ly, blocksAt[n]);
    return Math.abs(c.x - lx) < 0.5 && Math.abs(c.y - ly) < 0.5;
  };
  // one slice: the held lamp chases cell c from (sx, sy) while the other stays at (qx, qy)
  const edge = (k, sx, sy, c, qx, qy) => {
    nodes++;
    const cx = cellX(c), cy = cellY(c);
    if (!allowed(k * SLICE_TICKS, cx, cy)) return false;
    for (let j = 1; j <= SLICE_TICKS; j++) {
      const [lx, ly] = chase(sx, sy, cx, cy, j);
      if (!safe((k - 1) * SLICE_TICKS + j, lx, ly, qx, qy)) return false;
    }
    return true;
  };

  let frontier = []; // node ids inside one layer: plane * NC + cell
  for (let c = 0; c < NC; c++) {
    if (allowed(0, cellX(c), cellY(c)) && safe(0, cellX(c), cellY(c), park[0], park[1])) {
      seen[c] = 1; px[c] = park[0]; py[c] = park[1]; frontier.push(c);
    }
  }
  for (let k = 1; k < L && frontier.length; k++) {
    const base_ = k * size;
    const prev = (k - 1) * size;
    const next = [];
    const locked = lockedLayer(k);
    const take = (id, from, qx, qy, swap) => {
      const at = base_ + id;
      seen[at] = 1; parent[at] = from; px[at] = qx; py[at] = qy; swapped[at] = swap;
      next.push(id);
    };
    // moves first, smallest first: a route swaps only where it has to
    for (const [dx, dy] of locked ? [[0, 0]] : moves) {
      for (const id of frontier) {
        const p = id % NC;
        const ci = (p % NX) + dx, cj = Math.floor(p / NX) + dy;
        if (ci < 0 || ci >= NX || cj < 0 || cj >= NY) continue;
        const c = cj * NX + ci;
        const to = id - p + c;
        if (seen[base_ + to]) continue;
        const from = prev + id;
        if (edge(k, cellX(p), cellY(p), c, px[from], py[from])) take(to, from, px[from], py[from], 0);
      }
    }
    if (!still && !locked && k >= 2) {
      const span = Math.ceil(reach / GRID) + 1;
      for (const id of frontier) {
        const plane = Math.floor(id / NC);
        if (plane + 1 >= planes) continue;
        const p = id % NC;
        const from = prev + id;
        const hx = px[from], hy = py[from]; // the hand takes the parked lamp ...
        const qx = cellX(p), qy = cellY(p); // ... and leaves the one it held
        const hi = Math.round((hx - X0) / GRID), hj = Math.round((hy - Y0) / GRID);
        for (let cj = Math.max(0, hj - span); cj <= Math.min(NY - 1, hj + span); cj++) {
          for (let ci = Math.max(0, hi - span); ci <= Math.min(NX - 1, hi + span); ci++) {
            const c = cj * NX + ci;
            const to = (plane + 1) * NC + c;
            if (seen[base_ + to] || Math.hypot(cellX(c) - hx, cellY(c) - hy) > reach + 1e-9) continue;
            if (edge(k, hx, hy, c, qx, qy)) take(to, from, qx, qy, 1);
          }
        }
      }
    }
    frontier = next;
  }
  if (!frontier.length) return { found: false, nodes };

  const path = new Array(L);
  const swaps = [];
  let at = (L - 1) * size + frontier[0];
  for (let k = L - 1; k >= 0; k--) {
    const c = (at % size) % NC;
    path[k] = [cellX(c), cellY(c)];
    if (swapped[at]) swaps.unshift(k);
    at = parent[at];
  }
  const moved = park[0] !== s.twinLight.x || park[1] !== s.twinLight.y;
  return { found: true, goClock, path, nodes, ...(moved ? { park } : {}), ...(swaps.length ? { swaps } : {}) };
}

/** Where a route may leave the second lamp before GO: where it starts, then a coarse grid the game lets a lamp reach. */
export function parkSpots(base, screenIndex) {
  const s = base.level.screens[screenIndex];
  const start = [s.twinLight.x, s.twinLight.y];
  const out = [start];
  for (let y = Y0 + 2 * GRID; y <= Y1; y += 6 * GRID) {
    for (let x = X0 + 4 * GRID; x <= X1; x += 8 * GRID) {
      const c = clampLight(base, x, y);
      if (Math.abs(c.x - x) < 0.5 && Math.abs(c.y - y) < 0.5) out.push([x, y]);
    }
  }
  return out;
}

/* A rail screen has more state: how far each moving block (a rail, a slider, shy or bold stones) has moved,
 * which depends on where the light has been. Each reached node carries the offsets of the path that reached it
 * (the nearest parent that works). That can miss a route, never invent one: every route is replayed through step().
 *
 * MOTHS (chapter 5) are handled here too. A moth that lands after GO turns every free light cell of its landing layer into
 * a CARRIED item: from then on the light is not a free choice, it goes where the moth takes it (exactly the game's
 * arithmetic: the pull of the moths present at that tick, then clampLight). A carried item becomes a free node again
 *   - by SHAKING: the route wiggles the finger for SHAKE_LAYERS layers, the light is carried until the shake completes, or
 *   - by itself: every moth that was on it has left (`leaveAt` / `stay`).
 * Letting go is simply an item that is never released. A moth that landed before GO is taken as shaken off before GO
 * (the route controller does that, it needs MOTH_CALM seconds); a GO clock inside that window has no route. */
const MOTH_CALM = MOTH_CALM_S;
const SHAKE_LAYERS = Math.ceil(Math.ceil(CONFIG.SHAKE_NEEDED / WIGGLE_STEP) / SLICE_TICKS);

function searchRail({ g, screenIndex, goClock, r, shifts, offsets, L, blocksAt, walkerX, camX, still = false }) {
  const s = g.level.screens[screenIndex];
  const movers = s.blocks.flatMap((b, i) => (b.rail || b.slide || b.shy ? [i] : []));
  const nm = movers.length;
  let nodes = 0;

  // moths that land after GO, with their landing layer (a GO clock on the 0.025 s grid lands them exactly on a layer boundary)
  const moths = [];
  for (const m of s.moths) {
    if (!m.acts || m.fast != null) continue; // a `fast` moth never comes if the route drags slowly (solveScreen limits the speed)
    if (m.at != null) { // lands when the walker reaches its mark: the same tick whatever the GO clock
      const kL = Math.round((m.at + 0.1 - s.spawnX) / (CONFIG.WALK_SPEED * CONFIG.DT * SLICE_TICKS));
      moths.push({ m, kL, landClock: goClock + kL * SLICE_TICKS * CONFIG.DT });
      continue;
    }
    if (goClock >= m.land + MOTH_CALM - 1e-9) { // shaken off before GO: that is finger movement, so a light that never moves has no route
      if (still) return { found: false, nodes: 0 };
      continue;
    }
    if (goClock >= m.land - 1e-9) return { found: false, nodes: 0 };
    moths.push({ m, kL: Math.ceil((m.land - goClock) / CONFIG.DT / SLICE_TICKS - 1e-9), landClock: m.land });
  }
  moths.sort((a, b) => a.kL - b.kL);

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
  const slide = (n, offs, lx, ly) => (nm ? offs.map((off, v) => at(n, off, (bl) => movers.map((i, m) => slideStep(s, bl[i], s.blocks[i], camX + lx + dxs[v], ly, walkerX(n), off[m])))) : offs);
  // walk one slice from cell p to cell c; returns the offsets at its end, or null if the walker falls
  const edge = (k, p, c, offs) => {
    const px = cellX(p), py = cellY(p), cx = cellX(c), cy = cellY(c);
    for (let j = 1; j <= SLICE_TICKS; j++) {
      const n = (k - 1) * SLICE_TICKS + j;
      const [lx, ly] = chase(px, py, cx, cy, j);
      if (!safe(n, offs, lx, ly)) return null;
      offs = slide(n, offs, lx, ly);
    }
    return allowed(k * SLICE_TICKS, offs, cx, cy) ? offs : null;
  };

  // ----- moths: the moths present on a carried item at tick n, and the pull they exert
  const present = (n, kb) => {
    const clock = goClock + n * CONFIG.DT;
    const out = [];
    for (const q of moths) {
      if (q.kL < kb || n <= q.kL * SLICE_TICKS) continue; // not landed yet (it lands on the tick after its layer boundary)
      if (mothLeaves(q.m, q.landClock, clock, walkerX(Math.max(0, n - 1)), true)) continue;
      out.push(q);
    }
    return out;
  };
  const cellOf = (x, y) => {
    const ci = Math.max(0, Math.min(NX - 1, Math.round((x - X0) / GRID)));
    const cj = Math.max(0, Math.min(NY - 1, Math.round((y - Y0) / GRID)));
    return cj * NX + ci;
  };
  // one layer of carrying: three ticks, the light goes where the moths take it. Returns the next item or null (the walker falls).
  const carry = (k, it) => {
    let { x, y, offs } = it;
    for (let j = 1; j <= SLICE_TICKS; j++) {
      const n = (k - 1) * SLICE_TICKS + j;
      let vx = 0, vy = 0;
      for (const q of present(n, it.kb)) {
        const v = mothVelocity(q.m, goClock + n * CONFIG.DT - q.landClock, x);
        vx += v[0]; vy += v[1];
      }
      const c = clampLight(g, x + vx * CONFIG.DT, y + vy * CONFIG.DT, blocksAt[n]);
      x = c.x; y = c.y;
      if (!safe(n, offs, x, y)) return null;
      offs = slide(n, offs, x, y);
    }
    return { x, y, offs, parent: it, k, kb: it.kb, bornC: -1 };
  };

  const parent = new Int32Array(L * NC).fill(-1);
  const width = nv * nm; // offsets stored per node: one row of nm for each finger variant
  const slid = new Float64Array(L * NC * Math.max(1, width));
  const zero = dxs.map(() => new Array(nm).fill(0));
  const rel = new Map(); // free node (k * NC + c) that is the end of a carry -> { item, shakeAt }
  let frontier = [];
  for (let c = 0; c < NC; c++) {
    if (allowed(0, zero, cellX(c), cellY(c)) && safe(0, zero, cellX(c), cellY(c))) frontier.push(c);
  }
  const reached = new Uint8Array(L * NC);
  for (const c of frontier) reached[c] = 1;
  const pull = offsets.slice().sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  const offsOf = (k, c) => {
    const base0 = (k * NC + c) * width;
    return dxs.map((_, v) => Array.from(slid.subarray(base0 + v * nm, base0 + (v + 1) * nm)));
  };
  const lands = (k) => moths.some((q) => q.kL === k);
  let items = [];
  const convert = (k) => { // a moth lands after this layer: every free node becomes a carried item
    for (const c of frontier) {
      items.push({ x: cellX(c), y: cellY(c), offs: offsOf(k, c), parent: null, k, kb: k, bornC: c });
    }
    frontier = [];
  };
  if (lands(0)) convert(0);
  let lastItems = items;
  for (let k = 1; k < L && (frontier.length || items.length); k++) {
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
          const offs = edge(k, p, c, offsOf(k - 1, p));
          if (offs === null) continue;
          reached[k * NC + c] = 1;
          parent[k * NC + c] = p;
          for (let v = 0; v < nv; v++) slid.set(offs[v], (k * NC + c) * width + v * nm);
          next.push(c);
          break;
        }
      }
    }
    // carried items move on; some end here
    const moved = [];
    for (const it of items) {
      nodes++;
      const nx = carry(k, it);
      if (nx) moved.push(nx);
    }
    items = moved;
    const keep = [];
    for (const it of items) {
      const n = k * SLICE_TICKS;
      const here = present(n, it.kb);
      const free = (shakeAt) => { // the item ends here: a free node at the nearest cell
        const c = cellOf(it.x, it.y);
        if (reached[k * NC + c]) return;
        if (!allowed(n, it.offs, cellX(c), cellY(c)) || !safe(n, it.offs, cellX(c), cellY(c))) return;
        reached[k * NC + c] = 1;
        parent[k * NC + c] = -1;
        rel.set(k * NC + c, { item: it, shakeAt });
        for (let v = 0; v < nv; v++) slid.set(it.offs[v], (k * NC + c) * width + v * nm);
        next.push(c);
      };
      if (!here.length) { free(null); continue; } // every moth on it has gone
      if (!still && k >= it.kb + 1 + SHAKE_LAYERS) free((k - SHAKE_LAYERS) * SLICE_TICKS); // or the finger shook them off (a finger that never moves does not)
      keep.push(it);
    }
    items = keep;
    frontier = next;
    if (lands(k)) convert(k);
    lastItems = items;
  }
  if (!frontier.length && !lastItems.length) return { found: false, nodes };
  const path = new Array(L);
  const shakes = [];
  let k = L - 1;
  let cur = frontier.length ? { c: frontier[0] } : { item: lastItems[0] };
  while (k >= 0) {
    if (cur.item) {
      const it = cur.item;
      path[k] = [Math.round(cellX(cellOf(it.x, it.y))), cellY(cellOf(it.x, it.y))];
      if (it.parent) { cur = { item: it.parent }; k--; } else cur = { c: it.bornC };
    } else {
      const c = cur.c;
      path[k] = [cellX(c), cellY(c)];
      const rr = rel.get(k * NC + c);
      if (rr) { shakes.unshift(rr.shakeAt); cur = { item: rr.item }; } else { cur = { c: parent[k * NC + c] }; k--; }
    }
  }
  return { found: true, goClock, path, nodes, ...(moths.length ? { shakes } : {}) };
}

/** Prove one screen. Returns the verified best route (largest slack), or { solved:false }. */
export function solveScreen(levelDef, screenIndex, { slackSteps = SLACK_STEPS, quick = false, log = null } = {}) {
  const base = gameAtScreen(levelDef, screenIndex);
  const s = base.level.screens[screenIndex];
  const clocks = goClocks(s);
  const out = { screen: screenIndex, id: s.id, solved: false, slack: -1, needsMovement: null, tries: 0, nodes: 0, goClocksTried: clocks.length };

  // Does a light that never moves solve it?
  out.needsMovement = true;
  const parks = s.twinLight ? parkSpots(base, screenIndex) : [undefined];
  const starts = clocks.flatMap((t) => parks.map((park) => ({ t, park })));
  // twin lamps: carrying the second lamp to another spot is moving a light, so only its start spot counts here
  for (const { t, park } of starts.filter((x) => x.park === parks[0])) {
    const res = searchScreen(base, screenIndex, t, { still: true, r: 0, park });
    out.nodes += res.nodes;
    if (res.found) { out.needsMovement = false; out.stillClock = t; break; }
  }

  let alive = starts;
  let best = null;
  for (const r of slackSteps) {
    const winners = [];
    for (const item of alive) {
      const { t, park } = item;
      let verified = null;
      for (const speedFrac of [0.85, 0.6, 0.4]) {
        const res = searchScreen(base, screenIndex, t, { r, speedFrac, park });
        out.nodes += res.nodes;
        out.tries++;
        if (!res.found) { if (speedFrac === 0.85) break; else continue; }
        const route = { screen: screenIndex, goClock: t, slice: SLICE_TICKS, path: res.path, ...extras(res) };
        const rep = verifySlack(levelDef, screenIndex, route, r);
        if (rep.ok) { verified = { route, speedFrac, replay: rep }; break; }
      }
      if (verified) {
        winners.push(item);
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
