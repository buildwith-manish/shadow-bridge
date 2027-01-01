/* After every fifth level. */
import { ALL_LEVELS as LEVELS } from '../data/all.js';
import { play } from '../flow.js';
import { CHAPTER_SIZE, PER_CHAPTER } from '../profile.js';
import { bestStars } from '../save.js';
import { button, el, register, starRow } from './shell.js';
import { REWARDS, coinLine, deathWord, resultActions } from './result.js';

register('chapter', {
  sheet: true,
  live: true,
  back: false,
  build({ idx, stars, deaths, gained }) {
    const chapter = Math.floor(idx / CHAPTER_SIZE);
    const indexes = Array.from({ length: CHAPTER_SIZE }, (_, k) => chapter * CHAPTER_SIZE + k);
    const next = idx + 1 < LEVELS.length ? idx + 1 : 0;
    const reward = REWARDS[LEVELS[idx].id] ? ` Reward: ${REWARDS[LEVELS[idx].id]}.` : '';
    return el('div', 'modal-card',
      el('div', 'modal-tag', `Chapter ${chapter + 1} Complete`),
      el('h2', 'modal-title', 'Five bridges crossed'),
      starRow(stars, 'modal-stars stars'),
      el('div', 'chapter-summary', indexes.map((i) => el('div', 'summary-level', el('strong', '', String(LEVELS[i].id)), starRow(bestStars[i])))),
      el('p', 'modal-detail', `Level ${LEVELS[idx].id} crossed with ${deathWord(deaths)}. A finished chapter is worth ${PER_CHAPTER} coins.${reward}`),
      coinLine(gained),
      resultActions(idx, button('btn-primary', `Chapter ${chapter + 2} ▶︎`, () => play(next))));
  }
});
