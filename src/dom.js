
/* =====================================================================
 * DOM ELEMENTS & CANVAS SETUP
 * ===================================================================== */
export const canvas = document.getElementById('gameCanvas');
export const ctx = canvas.getContext('2d', { alpha: false });
export const canvasFrame = document.getElementById('canvasFrame');

export const levelNameLabel = document.getElementById('levelNameLabel');
export const levelHintBar = document.getElementById('levelHintBar');
export const levelSubLabel = document.getElementById('levelSubLabel');
export const pauseBtn = document.getElementById('pauseBtn');
export const deathCountLabel = document.getElementById('deathCountLabel');
export const parHintLabel = document.getElementById('parHintLabel');
export const swapBtn = document.getElementById('swapBtn');
export const retryBtn = document.getElementById('retryBtn');
export const goBtn = document.getElementById('goBtn');
export const restartBtn = document.getElementById('restartBtn');

/** Left-handed: the landscape layout is mirrored (src/style.css). */
export const applyHand = (left) => document.documentElement.classList.toggle('left-handed', !!left);
