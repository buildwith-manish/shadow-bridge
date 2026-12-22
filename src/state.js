import { CONFIG } from './config.js';

/* =====================================================================
 * GAME STATE
 * ===================================================================== */
// Character states: 'INTRO' | 'READY' | 'WALKING' | 'FALLING' | 'VICTORY'
export const state = {
  levelIndex: 0,
  lastArrowAt: 0,
  levelTime: 0,
  globalTime: 0,
  moves: 0,
  undoStack: [],

  light: { x: 200, y: 120 },
  draggingLight: false,
  activePointerId: null,
  dragOffset: { x: 0, y: 0 },
  dragStartLight: { x: 0, y: 0 },

  char: {
    x: 72,
    y: CONFIG.BRIDGE_Y,
    vy: 0,
    rot: 0,
    walkCycle: 0,
    mode: 'INTRO',
    alertTimer: 0,
    alertSymbol: ''
  },

  liveBlocks: [],
  shadowData: [],         // Array of { corePoly, innerPenPoly, outerPenPoly, block }
  gaps: [],               // Uncovered [x0, x1] parts of the gap
  treadSegments: [],      // Supported horizontal intervals along BRIDGE_Y
  bridgeConnected: false,
  ahaTimer: 0,            // Countdown for the "aha" connection sweep animation
  hasMovedLightOnce: false,

  particles: [],
  footPuffs: []
};

// Pre-generate subtle background architectural columns & stars (zero runtime cost)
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
