import { ALL_LEVELS as LEVELS } from '../data/all.js';
import { state } from '../state.js';
import { loadLevel, midLevel } from '../flow.js';
import { confirm } from './confirm.js';
import { button, el, register, ui } from './shell.js';

/** Do it now, or ask first when it would throw away a half-done level. */
function leave(title, yes, onYes) {
  if (midLevel()) confirm({ title, text: 'Your place in this level will be lost.', yes, no: 'Stay', onYes });
  else onYes();
}

register('pause', {
  sheet: true,
  build() {
    return el('div', 'modal-card',
      el('div', 'modal-tag', 'Paused'),
      el('h2', 'modal-title', `Level ${LEVELS[state.levelIndex].id}`),
      el('div', 'pause-grid',
        button('btn-primary', 'Resume ▶', () => ui.back()),
        button('btn-secondary', '↻ Restart level', () => leave('Restart this level?', 'Restart', () => { ui.close(); loadLevel(state.levelIndex); })),
        button('btn-secondary', '☰ Levels', () => ui.push('map')),
        button('btn-secondary', '⚙ Settings', () => ui.push('settings')),
        button('btn-secondary', '? How to play', () => ui.push('howto')),
        button('btn-secondary', '⌂ Home', () => leave('Leave this level?', 'Leave', () => ui.go('home')))));
  }
});
