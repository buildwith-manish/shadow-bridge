import { button, el, register, ui } from './shell.js';

register('confirm', {
  sheet: true,
  build({ tag = 'Are you sure?', title, text, yes, no = 'Cancel', onYes }) {
    return el('div', 'modal-card',
      el('div', 'modal-tag', tag),
      el('h2', 'modal-title', title),
      el('p', 'modal-detail', text),
      el('div', 'modal-actions',
        button('btn-secondary', no, () => ui.back()),
        button('btn-primary', yes, () => { ui.back(); onYes(); })));
  }
});

export const confirm = (params) => ui.push('confirm', params);
