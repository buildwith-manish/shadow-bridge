
/* =====================================================================
 * DOM ELEMENTS & CANVAS SETUP
 * ===================================================================== */
export const canvas = document.getElementById('gameCanvas');
export const ctx = canvas.getContext('2d', { alpha: false });
export const canvasFrame = document.getElementById('canvasFrame');

export const levelNameLabel = document.getElementById('levelNameLabel');
export const levelHintBar = document.getElementById('levelHintBar');
export const levelPillsEl = document.getElementById('levelPills');
export const deathCountLabel = document.getElementById('deathCountLabel');
export const parHintLabel = document.getElementById('parHintLabel');
export const soundToggleBtn = document.getElementById('soundToggleBtn');
export const swapBtn = document.getElementById('swapBtn');
export const retryBtn = document.getElementById('retryBtn');
export const goBtn = document.getElementById('goBtn');
export const restartBtn = document.getElementById('restartBtn');

export const victoryModal = document.getElementById('victoryModal');
export const modalTag = document.getElementById('modalTag');
export const modalTitle = document.getElementById('modalTitle');
export const modalStars = document.getElementById('modalStars');
export const modalDetail = document.getElementById('modalDetail');
export const modalReplayBtn = document.getElementById('modalReplayBtn');
export const modalNextBtn = document.getElementById('modalNextBtn');
