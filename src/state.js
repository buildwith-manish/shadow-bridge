import { CONFIG } from './config.js';

/* =====================================================================
 * UI STATE (not the simulation). The simulation lives in core/game.js and
 * is held in state.game. Everything here is input, effects and view.
 * ===================================================================== */
export const state = {
  levelIndex: 0,
  game: null,
  globalTime: 0,

  // Light dragging (pointer) and keyboard
  pointer: { active: false, id: null, offX: 0, offY: 0, target: null },
  keys: { left: false, right: false, up: false, down: false, fine: false },
  goQueued: false,
  retryQueued: false,
  swapQueued: false,
  hasMovedLightOnce: false,

  // Bridge analysis for the current screen (drawn as guides)
  bridge: { connected: false, gaps: [], segments: [] },
  ahaTimer: 0,
  alert: { symbol: '', t: 0 },
  puffAccum: 0,

  particles: [],
  footPuffs: []
};

// Pre-generate subtle background stars (zero runtime cost)
export const bgStars = [];
for (let i = 0; i < 38; i++) {
  bgStars.push({
    x: (i * 173 + 41) % CONFIG.WORLD_W,
    y: (i * 97 + 23) % 330,
    r: (i % 3 === 0) ? 1.5 : 0.95,
    phase: i * 0.8
  });
}

export const bgPillars = [
  { x: 95,  w: 44, topY: 120 },
  { x: 265, w: 38, topY: 155 },
  { x: 462, w: 46, topY: 135 },
  { x: 660, w: 38, topY: 160 },
  { x: 825, w: 44, topY: 118 }
];
