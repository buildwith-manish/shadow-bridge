import { deathCountLabel, levelNameLabel, levelHintBar, levelSubLabel, parHintLabel, retryBtn, goBtn, canvas, swapBtn } from './dom.js';
import { sfxClick } from './audio.js';
import { profile } from './save.js';
import { showCard } from './ui/result.js';
import { confirm } from './ui/confirm.js';
import { CHAPTER_SIZE } from './profile.js';
import { ui } from './ui/shell.js';
import { state } from './state.js';
import { createGame } from './core/game.js';
import { starsForDeaths } from './core/rules.js';
import { ALL_LEVELS as LEVELS } from './data/all.js';

/* =====================================================================
 * LEVEL MANAGEMENT & UI FLOW
 * ===================================================================== */
/** Is there something in this level that leaving would lose? */
export function midLevel() {
  const g = state.game;
  return !!g && g.mode !== 'VICTORY' && (g.mode !== 'READY' || g.checkpoint > 0 || g.deaths > 0);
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
    levelNameLabel.textContent = `Level ${lvl.id}` + (n > 1 ? ` · ${g.screen + 1}/${n}` : '');
    levelSubLabel.textContent = lvl.title;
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
  const restart = () => loadLevel(state.levelIndex);
  if (!midLevel()) restart();
  else confirm({ title: 'Restart this level?', text: 'Your place in this level will be lost.', yes: 'Restart', no: 'Stay', onYes: restart });
}

export function showResult() {
  const idx = state.levelIndex;
  const deaths = state.game.deaths;
  const stars = starsForDeaths(deaths);
  const gained = profile.recordClear(idx, stars);
  const chapter = Math.floor(idx / CHAPTER_SIZE);
  const chapterEnd = idx % CHAPTER_SIZE === CHAPTER_SIZE - 1 && idx < profile.mainCount && profile.chapterDone(chapter);
  const trueEnding = LEVELS[idx].id === 50; // the last boss: golden light and the true ending
  showCard(trueEnding ? 'ending' : chapterEnd ? 'chapter' : 'complete', { idx, stars, deaths, gained });
  if (trueEnding) document.querySelector('.screen-ending').classList.add('golden');
}
