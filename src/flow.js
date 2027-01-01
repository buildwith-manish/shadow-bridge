import { deathCountLabel, levelNameLabel, levelHintBar, levelPillsEl, parHintLabel, retryBtn, goBtn, victoryModal, modalTag, modalTitle, modalStars, modalDetail, modalNextBtn, canvas, swapBtn } from './dom.js';
import { sfxClick } from './audio.js';
import { bestStars, profile } from './save.js';
import { ui } from './ui/shell.js';
import { state } from './state.js';
import { createGame } from './core/game.js';
import { starsForDeaths } from './core/rules.js';
import { ALL_LEVELS as LEVELS } from './data/all.js';

/* =====================================================================
 * LEVEL MANAGEMENT & UI FLOW
 * ===================================================================== */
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
    btn.innerHTML = `<span>${lvl.id}</span><span class="pill-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`;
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

const cache = { key: '', deaths: -1, retryDisabled: null, goDisabled: null, goGlow: null, status: '' };

/** Cheap: only touches the DOM when something changed. Call every frame. */
export function syncControlsUI() {
  const g = state.game;
  const lvl = LEVELS[state.levelIndex];
  const n = g.level.screens.length;
  if (swapBtn.hidden !== !g.second) {
    swapBtn.hidden = !g.second;
    swapBtn.parentElement.classList.toggle('has-swap', !!g.second);
  }
  const key = `${state.levelIndex}:${g.screen}`;
  if (cache.key !== key) {
    cache.key = key;
    levelNameLabel.textContent = `Level ${lvl.id} · ${lvl.title}` + (n > 1 ? ` · ${g.screen + 1}/${n}` : '');
    parHintLabel.textContent = '★★★ ≤2';
  }
  if (cache.deaths !== g.deaths) {
    cache.deaths = g.deaths;
    deathCountLabel.textContent = String(g.deaths);
  }

  const screenHint = g.level.screens[g.checkpoint].hint || g.level.hint;
  const status = g.mode === 'WALKING' ? 'Keep dragging: the shadow must stay under your feet!'
    : g.mode === 'FALLING' ? 'Back to the checkpoint…'
    : g.mode === 'VICTORY' ? 'You made it!'
    : state.bridge.connected ? 'Bridge connected. Press GO, then keep the light moving.'
    : screenHint || 'Drag the light to cast a shadow across the gap, then press GO.';
  if (cache.status !== status) {
    cache.status = status;
    levelHintBar.textContent = status;
  }

  const goDisabled = g.mode !== 'READY';
  const retryDisabled = g.mode === 'VICTORY';
  const goGlow = g.mode === 'READY' && state.bridge.connected;
  if (cache.goDisabled !== goDisabled) { cache.goDisabled = goDisabled; goBtn.disabled = goDisabled; }
  if (cache.retryDisabled !== retryDisabled) { cache.retryDisabled = retryDisabled; retryBtn.disabled = retryDisabled; }
  if (cache.goGlow !== goGlow) { cache.goGlow = goGlow; goBtn.classList.toggle('ready-glow', goGlow); }
}

export function loadLevel(idx) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
  state.game = createGame(LEVELS[state.levelIndex]);
  victoryModal.classList.remove('visible');
  closeLevelSelect();
  state.pointer.active = false;
  state.pointer.id = null;
  state.pointer.target = null;
  state.goQueued = false;
  state.retryQueued = false;
  state.swapQueued = false;
  state.bridge = { connected: false, gaps: [], segments: [] };
  state.ahaTimer = 0;
  state.alert.symbol = '';
  state.alert.t = 0;
  state.particles.length = 0;
  state.footPuffs.length = 0;
  canvas.classList.remove('dragging');
  cache.key = '';
  cache.deaths = -1;
  renderLevelPills();
  syncControlsUI();
}

/** Leave the menus and play this level. */
export function play(idx) {
  ui.close();
  loadLevel(idx);
  profile.setLast(state.levelIndex);
}

export function handleGoPressed() {
  if (state.game.mode === 'READY') state.goQueued = true;
}

/** Back to the checkpoint right now. Not a death. */
export function handleRetryPressed() {
  sfxClick();
  if (state.game.mode !== 'VICTORY') state.retryQueued = true;
}

export function handleRestartPressed() {
  sfxClick();
  loadLevel(state.levelIndex);
}

export function showVictoryModal() {
  const idx = state.levelIndex;
  const lvl = LEVELS[idx];
  const deaths = state.game.deaths;
  const earned = starsForDeaths(deaths);
  profile.recordClear(idx, earned);
  renderLevelPills();

  const isLast = idx === LEVELS.length - 1;
  modalTag.textContent = isLast ? `All ${LEVELS.length} Bridges Crossed` : `Level ${lvl.id} Clear`;
  modalTitle.textContent = isLast ? 'Master of Shadows!' : lvl.title;

  let starsHtml = '';
  for (let s = 1; s <= 3; s++) starsHtml += `<span class="${s <= earned ? 'star-on' : 'star-off'}">★</span>`;
  modalStars.innerHTML = starsHtml;

  const deathWord = deaths === 0 ? 'no deaths' : deaths === 1 ? '1 death' : `${deaths} deaths`;
  modalDetail.textContent = isLast
    ? `Beat level ${lvl.id} with ${deathWord}. Total: ${totalStars()} / ${LEVELS.length * 3} ★`
    : `Beat level ${lvl.id} with ${deathWord}.` + (earned < 3 ? ' 3★ needs 2 or fewer.' : ' Perfect!');
  if (lvl.id === 10) modalDetail.textContent += ' Reward: the cracked-stone cloak.';
  if (lvl.id === 20) modalDetail.textContent += ' Reward: a green lantern.';
  modalNextBtn.textContent = isLast ? 'Play Again ↻' : `Level ${LEVELS[idx + 1].id} →`;
  const trueEnding = lvl.id === 50; // the last boss: golden light and the true ending
  victoryModal.classList.toggle('golden', trueEnding);
  if (trueEnding) {
    modalTag.textContent = 'The True Ending';
    modalTitle.textContent = 'The Bridge Is Yours';
    modalDetail.textContent = `The Devil's own shadow carried you across. Cleared with ${deathWord}. Total: ${totalStars()} / ${LEVELS.length * 3} ★`;
  }
  victoryModal.classList.add('visible');
}
