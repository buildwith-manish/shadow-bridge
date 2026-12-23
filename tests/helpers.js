import { CONFIG } from '../src/config.js';
import { buildBlockShadowPolygon, isPointInPolygonWithTolerance } from '../src/geometry.js';
import { clampLight, createGame, step } from '../src/core/game.js';

/* Test helpers. Not a bot: a simple greedy "keep the shadow under my feet"
 * controller used to check the engine works. The real solver is phase 2. */

function covers(g, lx, ly, x) {
  const wx = g.cam.x + lx;
  for (const b of g.blocks) {
    const p = buildBlockShadowPolygon(wx, ly, b, 0);
    if (p && isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, p, CONFIG.SHADOW_TOLERANCE - 3)) return true;
  }
  return false;
}

function bestSpot(g, xs) {
  const L = g.light;
  let best = null;
  let bestD = Infinity;
  for (let ly = 30; ly <= 330; ly += 10) {
    for (let lx = 130; lx <= 870; lx += 10) {
      const c = clampLight(g, lx, ly);
      if (Math.abs(c.x - lx) > 0.5 || Math.abs(c.y - ly) > 0.5) continue; // not allowed there
      if (!xs.every((x) => covers(g, c.x, c.y, x))) continue;
      const d = Math.hypot(c.x - L.lx, c.y - L.ly);
      if (d < bestD) { bestD = d; best = c; }
    }
  }
  return best;
}

/** Greedy tracker: move the light to the nearest spot that shades the feet now and just ahead. */
export function tracker({ look = [0, 30, 60], goDelay = 0.3 } = {}) {
  let readySince = null;
  return (g) => {
    const s = g.level.screens[g.screen];
    if (g.mode === 'READY') {
      if (readySince === null) readySince = g.time;
      const xs = [];
      for (let x = s.gap.x0 + 6; x <= s.gap.x1 - 6; x += 12) xs.push(x);
      const spot = bestSpot(g, xs);
      const input = { target: spot };
      if (g.time - readySince > goDelay) input.go = true;
      return input;
    }
    readySince = null;
    if (g.mode !== 'WALKING') return {};
    const x = g.walker.x;
    if (x < s.gap.x0 - 40 || x > s.gap.x1 + 10) return {};
    const spot = bestSpot(g, look.map((d) => x + d)) || bestSpot(g, [x]);
    return spot ? { target: spot } : {};
  };
}

export const holdStill = () => (g) => (g.mode === 'READY' ? { go: true } : {});

/** Brute force: is there ANY single light position (at clock 0) that covers the whole gap of screen i? */
export function staticSolutionExists(levelDef, screenIndex = 0, gridStep = 4) {
  const g = createGame(levelDef);
  g.checkpoint = screenIndex;
  step(g, { retry: true });
  const s = g.level.screens[screenIndex];
  const xs = [];
  for (let x = s.gap.x0 + CONFIG.EDGE_MARGIN; x <= s.gap.x1 - CONFIG.EDGE_MARGIN; x += 2) xs.push(x);
  for (let ly = 26; ly <= CONFIG.BRIDGE_Y - 58; ly += gridStep) {
    for (let lx = 130; lx <= 870; lx += gridStep) {
      const c = clampLight(g, lx, ly);
      if (Math.abs(c.x - lx) > 0.01 || Math.abs(c.y - ly) > 0.01) continue;
      const polys = g.blocks.map((b) => buildBlockShadowPolygon(g.cam.x + c.x, c.y, b, 0)).filter(Boolean);
      if (xs.every((x) => polys.some((p) => isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, p, CONFIG.SHADOW_TOLERANCE)))) {
        return { x: c.x, y: c.y };
      }
    }
  }
  return null;
}
