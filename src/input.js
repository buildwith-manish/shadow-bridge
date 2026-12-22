import { CONFIG } from './config.js';
import { canvas, soundToggleBtn, undoBtn, goBtn, restartBtn, victoryModal, modalReplayBtn, modalNextBtn } from './dom.js';
import { ensureAudio, sfxClick, toggleSound } from './audio.js';
import { state } from './state.js';
import { clampLightPosition, updateBlocksAndShadows } from './world.js';
import { syncControlsUI, loadLevel, handleGoPressed, handleUndoPressed, handleRestartPressed } from './flow.js';
import { closeLevelSelect } from './flow.js';
import { view } from './canvas.js';
import LEVELS from './data/levels.json';

/* =====================================================================
 * POINTER / TOUCH CONTROLS FOR DRAGGING THE LIGHT ORB
 * ===================================================================== */
export function clientToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0, cssWidth: CONFIG.WORLD_W };
  return {
    x: view.x0 + ((clientX - rect.left) / rect.width) * view.w,
    y: ((clientY - rect.top) / rect.height) * CONFIG.WORLD_H,
    cssWidth: rect.width
  };
}

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  state.lastArrowAt = 0;
  if (state.char.mode !== 'READY' && state.char.mode !== 'INTRO') return;

  const pt = clientToWorld(e.clientX, e.clientY);
  if (state.draggingLight) return; // ignore extra fingers
  e.preventDefault();
  state.draggingLight = true;
  state.activePointerId = e.pointerId;
  state.dragOffset.x = state.light.x - pt.x;
  state.dragOffset.y = state.light.y - pt.y;
  state.dragStartLight.x = state.light.x;
  state.dragStartLight.y = state.light.y;
  canvas.classList.add('dragging');

  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (_) {}
});

canvas.addEventListener('pointermove', (e) => {
  if (!state.draggingLight || e.pointerId !== state.activePointerId) return;
  e.preventDefault();
  const lvl = LEVELS[state.levelIndex];
  const pt = clientToWorld(e.clientX, e.clientY);
  const clamped = clampLightPosition(pt.x + state.dragOffset.x, pt.y + state.dragOffset.y, lvl);
  state.light.x = clamped.x;
  state.light.y = clamped.y;

  if (Math.hypot(clamped.x - state.dragStartLight.x, clamped.y - state.dragStartLight.y) > 4) {
    state.hasMovedLightOnce = true;
  }
});

export function finishLightDrag(e) {
  if (!state.draggingLight || (e && e.pointerId !== state.activePointerId)) return;
  state.draggingLight = false;
  state.activePointerId = null;
  canvas.classList.remove('dragging');

  try {
    if (e) canvas.releasePointerCapture(e.pointerId);
  } catch (_) {}

  const movedDist = Math.hypot(
    state.light.x - state.dragStartLight.x,
    state.light.y - state.dragStartLight.y
  );
  if (movedDist > 3) {
    state.undoStack.push({ x: state.dragStartLight.x, y: state.dragStartLight.y });
    state.moves += 1;
    syncControlsUI();
  }
}

canvas.addEventListener('pointerup', finishLightDrag);
canvas.addEventListener('pointercancel', finishLightDrag);

// UI Buttons & Keyboard Shortcuts
goBtn.addEventListener('click', () => {
  ensureAudio();
  handleGoPressed();
});

undoBtn.addEventListener('click', () => {
  ensureAudio();
  handleUndoPressed();
});

restartBtn.addEventListener('click', () => {
  ensureAudio();
  handleRestartPressed();
});

soundToggleBtn.addEventListener('click', () => {
  soundToggleBtn.textContent = toggleSound() ? '🔊' : '🔇';
});

modalReplayBtn.addEventListener('click', () => {
  sfxClick();
  loadLevel(state.levelIndex);
});

modalNextBtn.addEventListener('click', () => {
  sfxClick();
  if (state.levelIndex < LEVELS.length - 1) {
    loadLevel(state.levelIndex + 1);
  } else {
    loadLevel(0);
  }
});

export const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export function nudgeLight(dx, dy, fine) {
  if (state.draggingLight || (state.char.mode !== 'READY' && state.char.mode !== 'INTRO')) return;
  const step = fine ? 2 : 8;
  const from = { x: state.light.x, y: state.light.y };
  const to = clampLightPosition(from.x + dx * step, from.y + dy * step, LEVELS[state.levelIndex]);
  if (Math.hypot(to.x - from.x, to.y - from.y) < 0.5) return;
  const now = performance.now();
  if (!state.lastArrowAt || now - state.lastArrowAt > 800) {
    state.undoStack.push(from);
    state.moves += 1;
  }
  state.lastArrowAt = now;
  state.light.x = to.x;
  state.light.y = to.y;
  state.hasMovedLightOnce = true;
  updateBlocksAndShadows(true);
}

window.addEventListener('keydown', (e) => {
  if (victoryModal.classList.contains('visible')) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      modalNextBtn.click();
    }
    return;
  }
  const levelSelect = document.getElementById('levelSelect');
  if (levelSelect.classList.contains('visible')) {
    if (e.key === 'Escape') closeLevelSelect();
    return;
  }
  if (ARROWS[e.key]) {
    e.preventDefault();
    nudgeLight(...ARROWS[e.key], e.shiftKey);
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    handleGoPressed();
  } else if (e.key === 'z' || e.key === 'Z') {
    e.preventDefault();
    handleUndoPressed();
  } else if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    handleRestartPressed();
  } else if (e.key >= '1' && e.key <= '9' && Number(e.key) <= LEVELS.length) {
    loadLevel(Number(e.key) - 1);
  }
});
