/* The controls and the rules. No level hints. */
import { backButton, dock, el, register, titleBar } from './shell.js';

const STEPS = [
  ['Drag the light', 'Drag anywhere to move the lamp. The stones cast shadows away from it.'],
  ['Make the bridge', 'Shadows can be walked on. Line them up across the gap; red marks show what is still missing.'],
  ['Press GO', 'The walker sets off. Keep dragging so the shadow stays under their feet.'],
  ['Fall and retry', 'A fall sends you back to the checkpoint. Retry does that without counting a death. Restart begins the whole level again.'],
  ['Earn stars', '★★★ for 2 deaths or fewer, ★★ for 6 or fewer, ★ for finishing.'],
  ['Earn coins', 'Clearing levels, stars and chapters pay coins. Spend them in the Shop on looks.'],
  ['Keyboard', 'Arrows move the light (Shift for fine steps). Space: GO. Z: Retry. R: Restart. X: Swap lamps. Esc: Pause.']
];

register('howto', {
  build() {
    return [
      titleBar('How to play'),
      el('div', 'screen-body', el('ol', 'howto', STEPS.map(([name, text]) => el('li', '', el('strong', '', name), el('p', '', text))))),
      dock(backButton())
    ];
  }
});
