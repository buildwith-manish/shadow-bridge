/* The golden screen after the last bridge. */
import { ALL_LEVELS as LEVELS } from '../data/all.js';
import { bestStars } from '../save.js';
import { button, el, register, starRow, ui } from './shell.js';
import { coinLine, deathWord, resultActions } from './result.js';

register('ending', {
  sheet: true,
  live: true,
  back: false,
  build({ idx, stars, deaths, gained }) {
    const total = bestStars.reduce((a, b) => a + b, 0);
    return el('div', 'modal-card',
      el('div', 'modal-tag', 'The True Ending'),
      el('h2', 'modal-title', 'The Bridge Is Yours'),
      starRow(stars, 'modal-stars stars'),
      el('p', 'modal-detail', `The Devil's own shadow carried you across. Cleared with ${deathWord(deaths)}. Total: ${total} / ${LEVELS.length * 3} ★`),
      coinLine(gained),
      resultActions(idx, button('btn-primary', '⌂ Home', () => ui.go('home'))));
  }
});
