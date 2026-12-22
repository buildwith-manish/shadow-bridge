import { CONFIG } from './config.js';
import { calm, sfxAha } from './audio.js';
import { state } from './state.js';
import { buildBlockShadowPolygon, isFeetOnAnyShadow } from './geometry.js';
import { spawnBridgeAhaParticles } from './particles.js';
import { syncControlsUI } from './flow.js';
import LEVELS from './data/levels.json';

/* =====================================================================
 * LIVE WORLD UPDATE: MOVING BLOCKS, SHADOWS & BRIDGE CONTINUITY
 * ===================================================================== */
export function clampLightPosition(lx, ly, lvl) {
  const pad = 26;
  // Same limits on every screen, so solutions match in all layouts
  let x = Math.max(CONFIG.VIEW_X0 + 20, Math.min(CONFIG.VIEW_X1 - 20, lx));
  let y = Math.max(pad, Math.min(CONFIG.BRIDGE_Y - 58, ly));

  if (lvl.lightZone) {
    const z = lvl.lightZone;
    const zPad = 14;
    x = Math.max(z.x + zPad, Math.min(z.x + z.w - zPad, x));
    y = Math.max(z.y + zPad, Math.min(z.y + z.h - zPad, y));
  }

  // Keep light orb outside floating blocks so projection is always crisp
  const clearance = CONFIG.LIGHT_RADIUS + 4;
  for (let i = 0; i < state.liveBlocks.length; i++) {
    const b = state.liveBlocks[i];
    const minX = b.x - clearance;
    const maxX = b.x + b.w + clearance;
    const minY = b.y - clearance;
    const maxY = b.y + b.h + clearance;
    if (x > minX && x < maxX && y > minY && y < maxY) {
      const dLeft = x - minX;
      const dRight = maxX - x;
      const dTop = y - minY;
      const dBottom = maxY - y;
      const m = Math.min(dLeft, dRight, dTop, dBottom);
      if (m === dTop) y = minY;
      else if (m === dBottom) y = maxY;
      else if (m === dLeft) x = minX;
      else x = maxX;
    }
  }

  // Re-clamp to zone if pushed
  if (lvl.lightZone) {
    const z = lvl.lightZone;
    const zPad = 14;
    x = Math.max(z.x + zPad, Math.min(z.x + z.w - zPad, x));
    y = Math.max(z.y + zPad, Math.min(z.y + z.h - zPad, y));
  }

  return { x, y };
}

export function updateBlocksAndShadows(triggerAhaIfNew = true, buildVisualPenumbra = true) {
  const lvl = LEVELS[state.levelIndex];

  // 1. Update block positions (reuse objects to avoid GC churn on mobile)
  if (state.liveBlocks.length !== lvl.blocks.length) {
    state.liveBlocks = lvl.blocks.map((b) => ({
      x: b.x, y: b.y, w: b.w, h: b.h,
      baseX: b.x, baseY: b.y, motion: b.motion || null
    }));
  }
  for (let i = 0; i < lvl.blocks.length; i++) {
    const src = lvl.blocks[i];
    const dst = state.liveBlocks[i];
    let bx = src.x;
    let by = src.y;
    if (src.motion) {
      const m = src.motion;
      const offset = Math.sin(state.levelTime * m.speed + (m.phase || 0)) * m.amp;
      if (m.axis === 'x') bx += offset;
      else by += offset;
    }
    dst.x = bx;
    dst.y = by;
    dst.w = src.w;
    dst.h = src.h;
    dst.baseX = src.x;
    dst.baseY = src.y;
    dst.motion = src.motion || null;
  }

  // Ensure light doesn't get overlapped by a moving block
  const clamped = clampLightPosition(state.light.x, state.light.y, lvl);
  state.light.x = clamped.x;
  state.light.y = clamped.y;

  // 2. Build shadow polygons (+ soft penumbra layers on final frame pass)
  const shadows = [];
  for (let i = 0; i < state.liveBlocks.length; i++) {
    const blk = state.liveBlocks[i];
    const corePoly = buildBlockShadowPolygon(state.light.x, state.light.y, blk, 0);
    if (corePoly) {
      const innerPenPoly = buildVisualPenumbra
        ? buildBlockShadowPolygon(state.light.x, state.light.y, blk, CONFIG.PENUMBRA_INNER)
        : null;
      const outerPenPoly = buildVisualPenumbra
        ? buildBlockShadowPolygon(state.light.x, state.light.y, blk, CONFIG.PENUMBRA_OUTER)
        : null;
      shadows.push({ corePoly, innerPenPoly, outerPenPoly, block: blk });
    }
  }
  state.shadowData = shadows;

  if (!buildVisualPenumbra) return;

  // 3. Evaluate continuous shadow path across the gap at BRIDGE_Y
  const startX = lvl.leftCliffX + 2;
  const endX = lvl.rightCliffX - 2;
  const step = CONFIG.BRIDGE_SAMPLE_STEP;

  const segments = [];
  const gaps = [];
  let prev = null;
  for (let sx = startX; ; sx = Math.min(endX, sx + step)) {
    const ok = isFeetOnAnyShadow(sx, CONFIG.BRIDGE_Y, shadows, CONFIG.SHADOW_TOLERANCE);
    const list = ok ? segments : gaps;
    if (ok !== prev) list.push({ x0: sx, x1: sx });
    else list[list.length - 1].x1 = sx;
    prev = ok;
    if (sx >= endX) break;
  }
  const allConnected = gaps.length === 0;
  state.gaps = gaps;
  state.treadSegments = segments;

  const wasConnected = state.bridgeConnected;
  state.bridgeConnected = allConnected;

  // Trigger the "Aha!" celebration pulse when shadows form a continuous bridge
  if (allConnected && !wasConnected && triggerAhaIfNew && state.char.mode !== 'VICTORY') {
    if (!calm.matches) {
      state.ahaTimer = 0.72;
      spawnBridgeAhaParticles(lvl.leftCliffX, lvl.rightCliffX);
    }
    sfxAha();
  }

  syncControlsUI();
}
