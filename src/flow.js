import { CONFIG } from './config.js';
import { canvas, levelNameLabel, levelHintBar, levelPillsEl, moveCountLabel, parHintLabel, undoBtn, goBtn, victoryModal, modalTag, modalTitle, modalStars, modalDetail, modalNextBtn } from './dom.js';
import { sfxGo, sfxClick } from './audio.js';
import { bestStars, saveStars } from './save.js';
import { state } from './state.js';
import { updateBlocksAndShadows } from './world.js';
import LEVELS from './data/levels.json';

/* =====================================================================
 * LEVEL MANAGEMENT & UI FLOW
 * ===================================================================== */
export function computeStarsForMoves(lvl, moves) {
  const usedMoves = Math.max(1, moves);
  if (usedMoves <= lvl.starMaxMoves[0]) return 3;
  if (usedMoves <= lvl.starMaxMoves[1]) return 2;
  return 1;
}

const PAGE_SIZE = 12;
let page = 0;
const levelSelect = document.getElementById('levelSelect');
const totalStars = () => bestStars.reduce((a, b) => a + b, 0);

function makeButton(className, text, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  btn.textContent = text;
  btn.addEventListener('click', () => { sfxClick(); onClick(); });
  return btn;
}

// Header button that opens the level-select screen
export function renderLevelPills() {
  levelPillsEl.replaceChildren(makeButton('lvl-pill', `☰ Levels · ${totalStars()}★`, openLevelSelect));
}

export function openLevelSelect() {
  page = Math.floor(state.levelIndex / PAGE_SIZE);
  renderLevelSelect();
  levelSelect.classList.add('visible');
}

export function closeLevelSelect() {
  levelSelect.classList.remove('visible');
}

function renderLevelSelect() {
  const pages = Math.ceil(LEVELS.length / PAGE_SIZE);
  const grid = document.createElement('div');
  grid.className = 'level-grid';
  LEVELS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).forEach((lvl, i) => {
    const idx = page * PAGE_SIZE + i;
    const stars = bestStars[idx];
    const btn = makeButton('lvl-pill' + (idx === state.levelIndex ? ' active' : ''), '', () => loadLevel(idx));
    btn.title = lvl.title;
    btn.innerHTML = `<span>${idx + 1}</span><span class="pill-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`;
    grid.appendChild(btn);
  });

  const nav = document.createElement('div');
  nav.className = 'level-nav';
  const turn = (d) => () => { page += d; renderLevelSelect(); };
  const prev = makeButton('btn-secondary', '‹', turn(-1));
  const next = makeButton('btn-secondary', '›', turn(1));
  prev.disabled = page === 0;
  next.disabled = page >= pages - 1;
  nav.append(prev, `${page + 1} / ${pages}`, next, makeButton('btn-secondary', 'Close', closeLevelSelect));
  levelSelect.replaceChildren(grid, nav);
}

export const uiCache = {
  levelIndex: -1,
  moves: -1,
  undoDisabled: null,
  goDisabled: null,
  goGlow: null
};

export function syncControlsUI() {
  const lvl = LEVELS[state.levelIndex];
  if (uiCache.levelIndex !== state.levelIndex) {
    uiCache.levelIndex = state.levelIndex;
    levelNameLabel.textContent = `Level ${lvl.id} · ${lvl.title}`;
    parHintLabel.textContent = `★★★ ≤${lvl.starMaxMoves[0]}`;
  }
  const mode = state.char.mode;
  const status = mode === 'WALKING' ? 'Careful now… blocks hold still while you cross.'
    : mode === 'FALLING' ? 'Part of the gap was uncovered. Move the light and try again.'
    : mode === 'VICTORY' ? 'You made it!'
    : state.bridgeConnected ? 'Bridge connected, press GO!'
    : lvl.hint;
  if (levelHintBar.textContent !== status) levelHintBar.textContent = status;
  if (uiCache.moves !== state.moves) {
    uiCache.moves = state.moves;
    moveCountLabel.textContent = String(state.moves);
  }

  const canAct = state.char.mode === 'READY' || state.char.mode === 'INTRO';
  const undoDisabled = ((state.undoStack.length === 0 && (state.char.mode === 'READY' || state.char.mode === 'INTRO')) || state.char.mode === 'VICTORY');
  const goDisabled = !canAct;
  const goGlow = canAct && state.bridgeConnected;

  if (uiCache.undoDisabled !== undoDisabled) {
    uiCache.undoDisabled = undoDisabled;
    undoBtn.disabled = undoDisabled;
  }
  if (uiCache.goDisabled !== goDisabled) {
    uiCache.goDisabled = goDisabled;
    goBtn.disabled = goDisabled;
  }
  if (uiCache.goGlow !== goGlow) {
    uiCache.goGlow = goGlow;
    goBtn.classList.toggle('ready-glow', goGlow);
  }
}

export function resetCharacterToStart(doIntroWalk = true) {
  const lvl = LEVELS[state.levelIndex];
  const stopX = lvl.leftCliffX - 12;
  state.char.y = CONFIG.BRIDGE_Y;
  state.char.vy = 0;
  state.char.rot = 0;
  state.char.walkCycle = 0;
  state.char.alertTimer = 0;
  state.char.alertSymbol = '';

  if (doIntroWalk) {
    state.char.x = Math.max(58, stopX - 115);
    state.char.mode = 'INTRO';
  } else {
    state.char.x = stopX;
    state.char.mode = 'READY';
  }
  syncControlsUI();
}

export function loadLevel(idx) {
  state.lastArrowAt = 0;
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
  const lvl = LEVELS[state.levelIndex];

  victoryModal.classList.remove('visible');
  closeLevelSelect();
  state.levelTime = 0;
  state.moves = 0;
  state.undoStack = [];
  state.draggingLight = false;
  state.activePointerId = null;
  canvas.classList.remove('dragging');

  state.light.x = lvl.lightStart.x;
  state.light.y = lvl.lightStart.y;
  state.bridgeConnected = false;
  state.ahaTimer = 0;
  state.particles.length = 0;
  state.footPuffs.length = 0;

  resetCharacterToStart(true);
  updateBlocksAndShadows(false);
  renderLevelPills();
  syncControlsUI();
}

export function handleGoPressed() {
  state.lastArrowAt = 0;
  if (state.char.mode !== 'READY' && state.char.mode !== 'INTRO') return;
  const lvl = LEVELS[state.levelIndex];
  if (state.char.mode === 'INTRO') {
    state.char.x = lvl.leftCliffX - 12;
  }
  state.draggingLight = false;
  state.activePointerId = null;
  canvas.classList.remove('dragging');

  updateBlocksAndShadows(false); // lock in the exact frame being walked
  state.char.mode = 'WALKING';
  state.char.alertTimer = 0;
  sfxGo();
  syncControlsUI();
}

export function handleUndoPressed() {
  state.lastArrowAt = 0;
  if (state.char.mode === 'VICTORY') return;
  sfxClick();

  // If currently walking or falling, stop and place character back at gap edge first
  if (state.char.mode === 'WALKING' || state.char.mode === 'FALLING') {
    resetCharacterToStart(false);
    updateBlocksAndShadows(false);
    return;
  }

  if (state.undoStack.length > 0) {
    const prev = state.undoStack.pop();
    state.light.x = prev.x;
    state.light.y = prev.y;
    state.moves = Math.max(0, state.moves - 1);
    resetCharacterToStart(false);
    updateBlocksAndShadows(false);
  }
}

export function handleRestartPressed() {
  sfxClick();
  loadLevel(state.levelIndex);
}

export function showVictoryModal() {
  const idx = state.levelIndex;
  const lvl = LEVELS[idx];
  const earned = computeStarsForMoves(lvl, state.moves);
  if (earned > bestStars[idx]) {
    bestStars[idx] = earned;
    saveStars();
  }
  renderLevelPills();

  const isLast = idx === LEVELS.length - 1;
  modalTag.textContent = isLast ? `All ${LEVELS.length} Bridges Crossed` : `Level ${lvl.id} Clear`;
  modalTitle.textContent = isLast ? 'Master of Shadows!' : lvl.title;

  let starsHtml = '';
  for (let s = 1; s <= 3; s++) {
    starsHtml += `<span class="${s <= earned ? 'star-on' : 'star-off'}">★</span>`;
  }
  modalStars.innerHTML = starsHtml;

  const moveWord = state.moves === 1 ? '1 light move' : `${state.moves} light moves`;
  if (isLast) {
    modalDetail.textContent = `Finished in ${moveWord}. Total rating across all ${LEVELS.length} levels: ${totalStars()} / ${LEVELS.length * 3} ★`;
    modalNextBtn.textContent = 'Play Again ↻';
  } else {
    const hintPar = earned < 3 ? ` (3★ par: ≤${lvl.starMaxMoves[0]} move${lvl.starMaxMoves[0] > 1 ? 's' : ''})` : ' — Optimal!';
    modalDetail.textContent = `Crossed safely in ${moveWord}${hintPar}`;
    modalNextBtn.textContent = `Level ${idx + 2} →`;
  }

  victoryModal.classList.add('visible');
  syncControlsUI();
}
