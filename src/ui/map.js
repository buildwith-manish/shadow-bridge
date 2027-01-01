import { bestStars, profile } from '../save.js';
import { ALL_LEVELS as LEVELS } from '../data/all.js';
import { midLevel, play } from '../flow.js';
import { CHAPTER_SIZE } from '../profile.js';
import { confirm } from './confirm.js';
import { backButton, button, dock, el, register, starRow, titleBar, ui } from './shell.js';

const LOCK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4.5" y="11" width="15" height="10" rx="2.5" fill="currentColor"/></svg>';

/** Play a level; leaving one that is half done asks first. */
export function choose(idx) {
  if (ui.has('pause') && midLevel()) {
    confirm({ title: 'Leave this level?', text: 'Your place in this level will be lost.', yes: 'Leave', no: 'Stay', onYes: () => play(idx) });
  } else play(idx);
}

function levelButton(i, current) {
  const open = profile.isUnlocked(i);
  const stars = bestStars[i];
  const b = button(`map-level${stars ? ' done' : ''}${i === current ? ' current' : ''}${open ? '' : ' locked'}`, '', () => choose(i));
  if (open) b.append(el('strong', '', String(LEVELS[i].id)), starRow(stars));
  else b.innerHTML = LOCK;
  b.disabled = !open;
  b.setAttribute('aria-label', open ? `Level ${LEVELS[i].id}, ${stars} stars` : `Level ${LEVELS[i].id}, locked`);
  return b;
}

register('map', {
  build() {
    const current = profile.continueIndex();
    const chapters = [];
    for (let c = 0; c * CHAPTER_SIZE < LEVELS.length; c++) {
      const indexes = LEVELS.map((_, i) => i).slice(c * CHAPTER_SIZE, (c + 1) * CHAPTER_SIZE);
      const got = indexes.reduce((sum, i) => sum + bestStars[i], 0);
      const done = indexes.every((i) => bestStars[i] > 0);
      const here = indexes.includes(current);
      chapters.push(el('div', `chapter${done ? ' done' : ''}${here ? ' current' : ''}`,
        el('div', 'chapter-head', el('span', 'modal-tag', `Chapter ${c + 1}`), el('span', 'chapter-stars', `★ ${got} / ${indexes.length * 3}`)),
        el('div', 'chapter-levels', indexes.map((i) => levelButton(i, current)))));
    }
    const body = el('div', 'screen-body', chapters);
    requestAnimationFrame(() => {
      const card = body.querySelector('.chapter.current');
      if (!card) return;
      const top = (c) => c.getBoundingClientRect().top; // not offsetTop: its parent changes while the screen slides in
      const end = card.getBoundingClientRect().bottom;
      // start at a whole chapter: about the middle one above, as long as the current chapter is in view to its end
      const first = chapters.find((c) => end - top(c) <= Math.max(card.offsetHeight, body.clientHeight * 0.7)) || card;
      body.scrollTop += top(first) - top(body);
    });
    return [titleBar('Levels'), body, dock(backButton(),
      button('btn-primary', `Play Level ${LEVELS[current].id} ▶︎`, () => choose(current)))];
  }
});
