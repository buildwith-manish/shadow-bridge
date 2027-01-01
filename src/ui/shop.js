/* Cosmetics only, bought with coins earned by playing. */
import { drawBloom, drawOrbCore, drawPuff, drawStoneTexture, drawWalker } from '../art.js';
import { ITEMS, SLOTS } from '../cosmetics.js';
import { profile } from '../save.js';
import { sfxCoin } from '../audio.js';
import { confirm } from './confirm.js';
import { backButton, button, dock, el, register, titleBar, ui } from './shell.js';

let tab = 'lamp';
let changed = false; // another tab was just opened

/** The item as it looks in the game. */
function preview(item) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 112;
  canvas.setAttribute('aria-hidden', 'true');
  const c = canvas.getContext('2d');
  c.scale(2, 2);
  c.fillStyle = '#090d18';
  c.fillRect(0, 0, 80, 56);
  if (item.slot === 'lamp') {
    drawBloom(c, item, 40, 28);
    drawOrbCore(c, item, 40, 28, 11);
  } else if (item.slot === 'stones') {
    const b = { x: 10, y: 16, w: 60, h: 24 };
    c.fillStyle = '#1b2438';
    c.fillRect(b.x, b.y, b.w, b.h);
    drawStoneTexture(c, b, item.id);
    c.strokeStyle = 'rgba(148, 163, 184, 0.5)';
    c.lineWidth = 1.5;
    c.strokeRect(b.x, b.y, b.w, b.h);
  } else {
    const trail = item.slot === 'trail';
    c.fillStyle = '#27344d';
    c.fillRect(0, 46, 80, 3);
    if (trail) for (let i = 0; i < 4; i++) drawPuff(c, item, { x: 12 + i * 10, y: 40 - (i % 2) * 5, r: 3.6 }, 0.14 + i * 0.09, i);
    c.translate(trail ? 58 : 42, 46);
    if (!trail) c.scale(1.25, 1.25);
    drawWalker(c, trail ? profile.equipped('walker') : item);
  }
  return canvas;
}

function card(item) {
  const owned = profile.owns(item.slot, item.id);
  const worn = profile.equipped(item.slot).id === item.id;
  const wear = () => { profile.equip(item.slot, item.id); ui.refresh(); };
  let action;
  if (worn) action = button('btn-secondary', 'Equipped ✓', () => {});
  else if (owned) action = button('btn-secondary', 'Equip', wear);
  else if (item.level) action = button('btn-secondary', `Clear level ${item.level}`, () => {});
  else {
    action = button('btn-primary', [el('i', 'coin'), String(item.price)], () => confirm({
      tag: 'Shop',
      title: `Buy ${item.name}?`,
      text: `It costs ${item.price} coins. You have ${profile.coins()}.`,
      yes: 'Buy',
      onYes: () => { if (profile.buy(item.slot, item.id)) { sfxCoin(); wear(); } }
    }));
    action.setAttribute('aria-label', `Buy ${item.name} for ${item.price} coins`);
  }
  action.disabled = worn || (!owned && (!!item.level || profile.coins() < item.price));
  return el('div', `shop-item${worn ? ' worn' : ''}`, preview(item), el('strong', '', item.name), item.level && el('small', '', 'Reward'), action);
}

register('shop', {
  build() {
    const tabs = SLOTS.map((s) => {
      const b = button(`btn-secondary tab${s.id === tab ? ' active' : ''}`, s.name, () => {
        if (tab === s.id) return;
        tab = s.id;
        changed = true;
        ui.refresh();
        changed = false;
        const list = document.querySelector('.screen-shop:not(.leaving) .screen-body');
        if (list) list.scrollTop = 0; // a new tab starts at its first row
      });
      b.setAttribute('aria-pressed', String(s.id === tab));
      return b;
    });
    return [
      titleBar('Shop'),
      el('nav', 'shop-tabs', tabs),
      el('div', 'screen-body', el('div', `shop-grid${changed ? ' changed' : ''}`, ITEMS.filter((i) => i.slot === tab).map(card)),
        el('p', 'shop-note', 'Looks only. Coins come from clearing levels and earning stars.')),
      dock(backButton())
    ];
  }
});
