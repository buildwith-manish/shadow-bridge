/* The menu screens: a stack over the game. An empty stack means the game is being played. */
import { ensureAudio, sfxClick, vibrate } from '../audio.js';
import { profile } from '../save.js';

const defs = {};
const stack = [];
const listeners = [];
const root = document.createElement('div');
root.id = 'ui';
document.body.appendChild(root);

/** def: { build(params) -> nodes, sheet: drawn over what is behind, live: the game keeps running, back: false = no Escape } */
export function register(name, def) {
  defs[name] = def;
}

function changed() {
  stack.forEach((e, i) => {
    const above = stack.slice(i + 1);
    e.el.classList.toggle('under', above.some((q) => !q.def.sheet));
    e.el.inert = above.length > 0;
  });
  const shell = document.querySelector('.app-shell');
  if (shell) shell.inert = stack.length > 0;
  document.activeElement?.blur?.(); // so that Space keeps meaning GO
  for (const fn of listeners) fn();
}

function fill(entry) {
  entry.el.replaceChildren(...[entry.def.build(entry.params)].flat().filter(Boolean));
}

function add(name, params = {}) {
  const def = defs[name];
  if (!def) return false;
  const el = document.createElement('section');
  el.className = `screen screen-${name}${def.sheet ? ' sheet' : ''}`;
  el.setAttribute('role', 'dialog');
  const entry = { name, def, params, el };
  fill(entry);
  root.appendChild(el);
  void el.offsetWidth; // start the fade from its first frame
  el.classList.add('visible');
  stack.push(entry);
  return true;
}

function remove(entry) {
  entry.el.classList.remove('visible');
  entry.el.inert = true;
  entry.el.classList.add('leaving');
  setTimeout(() => entry.el.remove(), 260);
}

export const ui = {
  push(name, params) { if (add(name, params)) changed(); },
  /** Replace everything with one screen. */
  go(name, params) { if (!defs[name]) return; stack.splice(0).forEach(remove); add(name, params); changed(); },
  /** Replace the top screen. */
  swap(name, params) { if (!defs[name]) return; const top = stack.pop(); if (top) remove(top); add(name, params); changed(); },
  back() {
    const top = stack[stack.length - 1];
    if (!top || top.def.back === false) return;
    stack.pop();
    remove(top);
    const below = stack[stack.length - 1];
    if (below) fill(below); // coins or settings may have changed
    changed();
  },
  /** Back to the game. */
  close() { if (!stack.length) return; stack.splice(0).forEach(remove); changed(); },
  refresh() {
    const top = stack[stack.length - 1];
    if (!top) return;
    const scroll = top.el.querySelector('.screen-body')?.scrollTop;
    fill(top);
    const body = top.el.querySelector('.screen-body');
    if (body && scroll) body.scrollTop = scroll;
  },
  playing: () => stack.length === 0,
  live: () => stack.every((e) => e.def.live),
  covered: () => stack.some((e) => !e.def.sheet),
  has: (name) => stack.some((e) => e.name === name),
  onChange(fn) { listeners.push(fn); }
};

/* ---------- building blocks ---------- */

export function el(tag, className = '', ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

/** Every menu button: press feedback (CSS), the click sound and a tiny buzz. */
export function button(className, label, onClick) {
  const b = el('button', className, ...[label].flat());
  b.type = 'button';
  b.addEventListener('click', () => { ensureAudio(); sfxClick(); vibrate(8); onClick(); });
  return b;
}

export const coinChip = (n = profile.coins()) => {
  const chip = el('span', 'coin-chip', el('i', 'coin'), String(n));
  chip.setAttribute('aria-label', `${n} coins`);
  return chip;
};

/** Title bar with the coin count. */
export const titleBar = (title, ...right) => el('header', 'screen-bar', el('h2', '', title), el('div', 'bar-right', coinChip(), ...right));

/** Bottom dock: Back on the left, the main action on the right. */
export const dock = (...children) => el('footer', 'dock', ...children);
export const backButton = (label = '‹ Back') => button('btn-secondary back-btn', label, () => ui.back());

export function starRow(n, className = 'stars') {
  return el('span', className, [1, 2, 3].map((s) => el('span', s <= n ? 'star-on' : 'star-off', '★')));
}
