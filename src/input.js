import { CONFIG } from './config.js';
import { toFinger, viewY } from './core/controls.js';
import { canvas, soundToggleBtn, retryBtn, goBtn, restartBtn, victoryModal, modalReplayBtn, modalNextBtn } from './dom.js';
import { ensureAudio, sfxClick, toggleSound } from './audio.js';
import { state } from './state.js';
import { loadLevel, handleGoPressed, handleRetryPressed, handleRestartPressed, closeLevelSelect } from './flow.js';
import { view } from './canvas.js';
import { ALL_LEVELS as LEVELS } from './data/all.js';

/* =====================================================================
 * POINTER / TOUCH / KEYBOARD CONTROLS
 * The light follows the pointer at a capped speed inside the simulation,
 * so a drag works the same while the walker is walking.
 * ===================================================================== */

/** The screen being played (its gravity decides which way up the hand works). */
const hereScreen = () => (state.game ? state.game.level.screens[state.game.checkpoint] : null);

/** Pointer -> screen-local world coordinates (the light is camera-relative). */
export function clientToLocal(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  return {
    x: view.x0 + ((clientX - rect.left) / rect.width) * view.w,
    y: viewY(hereScreen(), ((clientY - rect.top) / rect.height) * CONFIG.WORLD_H)
  };
}

function endDrag() {
  state.pointer.active = false;
  state.pointer.id = null;
  state.pointer.target = null;
  canvas.classList.remove('dragging');
}

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const g = state.game;
  if (g.mode === 'VICTORY' || state.pointer.active) return; // ignore extra fingers
  e.preventDefault();
  const pt = clientToLocal(e.clientX, e.clientY);
  state.pointer.active = true;
  state.pointer.id = e.pointerId;
  // Keep the grab offset so the light does not jump under the finger
  const f = toFinger(g.controls, { x: g.light.lx, y: g.light.ly });
  state.pointer.offX = f.x - pt.x;
  state.pointer.offY = f.y - pt.y;
  state.pointer.target = f;
  state.pointer.pt = pt;
  canvas.classList.add('dragging');
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
});

canvas.addEventListener('pointermove', (e) => {
  if (!state.pointer.active || e.pointerId !== state.pointer.id) return;
  e.preventDefault();
  const pt = clientToLocal(e.clientX, e.clientY);
  const tx = pt.x + state.pointer.offX;
  const ty = pt.y + state.pointer.offY;
  state.pointer.target = { x: tx, y: ty };
  state.pointer.pt = pt;
  const g = state.game;
  const at = toFinger(g.controls, { x: g.light.lx, y: g.light.ly });
  if (Math.hypot(tx - at.x, ty - at.y) > 4) state.hasMovedLightOnce = true;
});

function finishDrag(e) {
  if (!state.pointer.active || (e && e.pointerId !== state.pointer.id)) return;
  try { if (e) canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  endDrag();
}
canvas.addEventListener('pointerup', finishDrag);
canvas.addEventListener('pointercancel', finishDrag);

/** A moth left (shaken off or lured away): the light stays where the moth took it, and the grab offset is redone from
 * the finger's place, so the light does not fly back to the finger. */
export function reanchorDrag() {
  const p = state.pointer;
  const g = state.game;
  if (!p.active || !p.pt) return;
  const f = toFinger(g.controls, { x: g.light.lx, y: g.light.ly });
  p.offX = f.x - p.pt.x;
  p.offY = f.y - p.pt.y;
  p.target = f;
}

/** Called by the main loop when a respawn or checkpoint resets the light. */
export function releaseDrag() { endDrag(); }

goBtn.addEventListener('click', () => { ensureAudio(); handleGoPressed(); });
retryBtn.addEventListener('click', () => { ensureAudio(); handleRetryPressed(); });
restartBtn.addEventListener('click', () => { ensureAudio(); handleRestartPressed(); });
soundToggleBtn.addEventListener('click', () => { soundToggleBtn.textContent = toggleSound() ? '🔊' : '🔇'; });

modalReplayBtn.addEventListener('click', () => { sfxClick(); loadLevel(state.levelIndex); });
modalNextBtn.addEventListener('click', () => {
  sfxClick();
  loadLevel(state.levelIndex < LEVELS.length - 1 ? state.levelIndex + 1 : 0);
});

const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };

/** Arrow keys as a direction for the simulation (held keys, works while walking). */
export function keyboardMove() {
  const k = state.keys;
  const x = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  const y = (k.down ? 1 : 0) - (k.up ? 1 : 0);
  const down = hereScreen() && hereScreen().ceil ? -y : y; // upside down: the up key still moves the light up the display
  return x || y ? { x: x * (k.fine ? 0.25 : 1), y: down * (k.fine ? 0.25 : 1) } : null;
}

window.addEventListener('keydown', (e) => {
  const levelSelect = document.getElementById('levelSelect');
  if (victoryModal.classList.contains('visible')) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); modalNextBtn.click(); }
    return;
  }
  if (levelSelect.classList.contains('visible')) {
    if (e.key === 'Escape') closeLevelSelect();
    return;
  }
  if (KEYMAP[e.key]) {
    e.preventDefault();
    state.keys[KEYMAP[e.key]] = true;
    state.keys.fine = e.shiftKey;
    state.hasMovedLightOnce = true;
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    ensureAudio();
    handleGoPressed();
  } else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
    e.preventDefault();
    handleRetryPressed();
  } else if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    handleRestartPressed();
  } else if (e.key >= '1' && e.key <= '9' && Number(e.key) <= LEVELS.length) {
    loadLevel(Number(e.key) - 1);
  }
});

window.addEventListener('keyup', (e) => {
  if (KEYMAP[e.key]) state.keys[KEYMAP[e.key]] = false;
  state.keys.fine = e.shiftKey;
});
window.addEventListener('blur', () => { Object.keys(state.keys).forEach((k) => { state.keys[k] = false; }); });
