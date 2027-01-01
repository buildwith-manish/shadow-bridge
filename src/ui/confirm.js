import { button, el, register, ui } from './shell.js';

/** `danger`: the safe answer is the bright button and the other one is plain red. */
register('confirm', {
  sheet: true,
  build({ tag = 'Are you sure?', title, text, yes, no = 'Cancel', danger = false, onYes }) {
    return el('div', 'modal-card',
      el('div', 'modal-tag', tag),
      el('h2', 'modal-title', title),
      el('p', 'modal-detail', text),
      el('div', 'modal-actions',
        button(danger ? 'btn-primary' : 'btn-secondary', no, () => ui.back()),
        button(danger ? 'btn-secondary btn-danger' : 'btn-primary', yes, () => { ui.back(); onYes(); })));
  }
});

export const confirm = (params) => ui.push('confirm', params);
