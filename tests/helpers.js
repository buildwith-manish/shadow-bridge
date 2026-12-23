import { CONFIG } from '../src/config.js';
import { buildBlockShadowPolygon, isPointInPolygonWithTolerance } from '../src/geometry.js';
import { clampLight, createGame, probeBlocks, step } from '../src/core/game.js';

/* Test helpers. Not a bot: a simple greedy "keep the shadow under my feet"
 * controller used to check the engine works. The real solver is phase 2. */

/** Blocks as they will be when the walker is at x (falls, plates and drift included). */
function blocksWhen(g, x) {
  const t = g.mode === 'WALKING' ? Math.max(0, x - g.walker.x) / CONFIG.WALK_SPEED : Math.max(0, x - g.walker.x) / CONFIG.WALK_SPEED + 0.3;
  return probeBlocks(g, g.screen, g.clock + t, x);
}

function covers(g, blocks, lx, ly, x) {
  const wx = g.cam.x + lx;
  return blocks.some((b) => {
    const p = buildBlockShadowPolygon(wx, ly, b, 0);
    return p && isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, p, CONFIG.SHADOW_TOLERANCE - 3);
  });
}

function bestSpot(g, xs) {
  const L = g.light;
  const frames = xs.map((x) => ({ x, blocks: blocksWhen(g, x) }));
  let best = null;
  let bestD = Infinity;
  for (let ly = 30; ly <= 330; ly += 10) {
    for (let lx = 130; lx <= 870; lx += 10) {
      const c = clampLight(g, lx, ly);
      if (Math.abs(c.x - lx) > 0.5 || Math.abs(c.y - ly) > 0.5) continue; // not allowed there
      const d = Math.hypot(c.x - L.lx, c.y - L.ly);
      if (d >= bestD) continue;
      if (!frames.every((f) => covers(g, f.blocks, c.x, c.y, f.x))) continue;
      bestD = d;
      best = c;
    }
  }
  return best;
}

/** Greedy tracker: move the light to the nearest spot that shades the feet now and just ahead,
 * with the blocks where they will be by then (a player who has learned the screen). */
export function tracker({ look = [0, 30, 60], goDelay = 0.3 } = {}) {
  let readySince = null;
  return (g) => {
    const s = g.level.screens[g.screen];
    if (g.mode === 'READY') {
      if (readySince === null) readySince = g.time;
      const xs = [];
      for (let x = s.gap.x0 + 6; x <= s.gap.x1 - 6; x += 12) xs.push(x);
      // one spot for the whole gap if there is one, else a spot for the first steps
      const spot = bestSpot(g, xs) || bestSpot(g, xs.slice(0, 5)) || bestSpot(g, xs.slice(0, 1));
      const input = { target: spot };
      if (g.time - readySince > goDelay) input.go = true;
      return input;
    }
    readySince = null;
    if (g.mode !== 'WALKING') return {};
    const x = g.walker.x;
    if (x < s.gap.x0 - 40 || x > s.gap.x1 + 10) return {};
    const spot = bestSpot(g, look.map((d) => x + d)) || bestSpot(g, [x, x + 15]) || bestSpot(g, [x]);
    return spot ? { target: spot } : {};
  };
}

export const holdStill = () => (g) => (g.mode === 'READY' ? { go: true } : {});

/** Brute force: is there ANY single light position that carries the walker over screen i without
 * moving? Every tick of the walk is checked with the blocks as they are on that tick, so traps,
 * plates and drifting blocks count. */
export function staticSolutionExists(levelDef, screenIndex = 0, gridStep = 4, goClock = 1.0) {
  const g = createGame(levelDef);
  g.checkpoint = screenIndex;
  step(g, { retry: true });
  const s = g.level.screens[screenIndex];
  const perTick = CONFIG.WALK_SPEED * CONFIG.DT;
  const frames = [];
  const ticks = Math.ceil((s.gap.x1 - s.spawnX) / perTick) + 2;
  for (let n = 0; n <= ticks; n++) {
    const x = s.spawnX + perTick * n;
    // step() places the blocks before it moves the walker, so traps see the previous tick's x
    frames.push({ x, blocks: probeBlocks(g, screenIndex, goClock + n * CONFIG.DT, Math.max(s.spawnX, x - perTick)) });
  }
  const walk = frames.filter((f) => f.x > s.gap.x0 + CONFIG.EDGE_MARGIN && f.x < s.gap.x1 - CONFIG.EDGE_MARGIN);
  const stays = (lx, ly, blocks) => {
    const c = clampLight(g, lx, ly, blocks);
    return Math.abs(c.x - lx) <= 0.01 && Math.abs(c.y - ly) <= 0.01;
  };
  for (let ly = 26; ly <= CONFIG.BRIDGE_Y - 58; ly += gridStep) {
    for (let lx = 130; lx <= 870; lx += gridStep) {
      if (!stays(lx, ly, frames[0].blocks)) continue;
      const ok = walk.every((f) => f.blocks.some((b) => {
        const p = buildBlockShadowPolygon(g.cam.x + lx, ly, b, 0);
        return p && isPointInPolygonWithTolerance(f.x, CONFIG.BRIDGE_Y, p, CONFIG.SHADOW_TOLERANCE);
      }));
      if (ok && frames.every((f) => stays(lx, ly, f.blocks))) return { x: lx, y: ly };
    }
  }
  return null;
}
