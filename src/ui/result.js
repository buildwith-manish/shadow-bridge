/* What follows a crossed bridge. The game keeps running underneath, for the burst of sparks. */
import { ALL_LEVELS as LEVELS } from '../data/all.js';
import { loadLevel, play } from '../flow.js';
import { sfxCoin } from '../audio.js';
import { profile } from '../save.js';
import { button, coinChip, el, register, starRow, ui } from './shell.js';

export const REWARDS = { 10: 'the cracked-stone cloak', 20: 'a green lantern', 30: 'a mirrored cloak' };
export const deathWord = (n) => (n === 0 ? 'no deaths' : n === 1 ? '1 death' : `${n} deaths`);
export const coinLine = (gained) => el('div', 'coin-line', el('span', 'coin-gain', gained ? `+${gained}` : 'No new coins'), coinChip());

/** Replay and Levels, under the main button. */
export const resultActions = (idx, main) => el('div', 'result-actions', main,
  button('btn-secondary', '↻ Replay', () => { ui.close(); loadLevel(idx); }),
  button('btn-secondary', '☰ Levels', () => ui.push('map')));

export function showCard(name, params) {
  ui.push(name, params);
  document.querySelector(`.screen-${name} .btn-primary`)?.focus({ preventScroll: true }); // Enter goes on
  if (params.gained) setTimeout(sfxCoin, 700);
}

register('complete', {
  sheet: true,
  live: true,
  back: false,
  build({ idx, stars, deaths, gained }) {
    const lvl = LEVELS[idx];
    const next = idx + 1 < LEVELS.length ? idx + 1 : 0;
    const reward = REWARDS[lvl.id] ? ` Reward: ${REWARDS[lvl.id]}.` : '';
    return el('div', 'modal-card',
      el('div', 'modal-tag', `Level ${lvl.id} Clear`),
      el('h2', 'modal-title', lvl.title),
      starRow(stars, 'modal-stars stars'),
      el('p', 'modal-detail', `Beat level ${lvl.id} with ${deathWord(deaths)}.${stars < 3 ? ' 3★ needs 2 or fewer.' : ' Perfect!'}${reward}`),
      coinLine(gained),
      resultActions(idx, button('btn-primary', `Level ${LEVELS[next].id} ▶︎`, () => play(next))));
  }
});
