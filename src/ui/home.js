import { bestStars, profile } from '../save.js';
import { ALL_LEVELS as LEVELS } from '../data/all.js';
import { play } from '../flow.js';
import { button, coinChip, el, register, ui } from './shell.js';
import { homeScene } from './scene.js';

register('home', {
  back: false,
  build() {
    const next = profile.continueIndex();
    const total = bestStars.reduce((a, b) => a + b, 0);
    const playBtn = button('btn-primary btn-xl', '', () => play(next));
    playBtn.replaceChildren(el('span', '', profile.hasProgress() ? 'Continue ▶︎' : 'Play ▶︎'), el('small', '', `Level ${LEVELS[next].id}`));
    const help = button('btn-secondary round-btn', '?', () => ui.push('howto'));
    help.setAttribute('aria-label', 'How to play');
    return [
      el('header', 'home-top', coinChip(), el('span', 'star-total', `★ ${total}`), help),
      el('div', 'home-main',
        el('div', 'home-art', el('h1', 'game-title', el('span', 'brand-orb big'), 'SHADOW BRIDGE'), homeScene()),
        el('div', 'home-menu', playBtn,
          el('div', 'menu-row',
            button('btn-secondary', '☰ Levels', () => ui.push('map')),
            button('btn-secondary', '✦ Shop', () => ui.push('shop')),
            button('btn-secondary', '⚙︎ Settings', () => ui.push('settings')))))
    ];
  }
});
