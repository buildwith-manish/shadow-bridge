import { applyMotion, calm, sfxClick } from '../audio.js';
import { applyHand } from '../dom.js';
import { loadLevel } from '../flow.js';
import { profile } from '../save.js';
import { exportPlayData } from '../telemetry.js';
import { confirm } from './confirm.js';
import { backButton, button, dock, el, register, titleBar, ui } from './shell.js';

/* Drawn like the padlock on the level map, so that it takes the colours of the game and not those of an emoji. */
const SHARE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 14v4.5A1.5 1.5 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V14"/></svg>';

/** The row changes in place, so that the knob slides. `noteAfter`: the note once the player has chosen. */
function toggle(name, note, on, set, disabled = false, noteAfter = note) {
  const small = el('small', '', note);
  const knob = el('span', `switch${on ? ' on' : ''}`);
  const row = button('btn-secondary setting', '', () => {
    on = !on;
    set(on);
    knob.classList.toggle('on', on);
    row.setAttribute('aria-checked', String(on));
    small.textContent = noteAfter;
    sfxClick();
  });
  row.replaceChildren(el('span', 'setting-text', el('strong', '', name), small), knob);
  row.setAttribute('role', 'switch');
  row.setAttribute('aria-checked', String(on));
  row.disabled = disabled;
  return row;
}

register('settings', {
  sheet: false,
  build() {
    const s = profile.settings;
    const set = (key) => (v) => profile.setSetting(key, v);
    const canBuzz = typeof navigator.vibrate === 'function';
    const exportBtn = button('btn-secondary setting', '', async () => {
      if (await exportPlayData()) exportBtn.querySelector('small').textContent = 'Done ✓';
    });
    const share = el('span', 'setting-icon');
    share.innerHTML = SHARE;
    exportBtn.replaceChildren(el('span', 'setting-text', el('strong', '', 'Export play data'), el('small', '', 'Levels, deaths and times. No personal data.')), share);
    return [
      titleBar('Settings'),
      el('div', 'screen-body',
        toggle('Sound', 'Clicks and game sounds', s.sound, set('sound')),
        toggle('Music', 'Quiet music in the menus', s.music, set('music')),
        toggle('Vibration', canBuzz ? 'A short buzz on falls and wins' : 'Not available on this phone', canBuzz && s.vibration, set('vibration'), !canBuzz),
        toggle('Reduced motion', s.reducedMotion === null ? 'Following your phone' : 'Less movement in menus and effects', calm.matches,
          (v) => { profile.setSetting('reducedMotion', v); applyMotion(); }, false, 'Less movement in menus and effects'),
        toggle('Left-handed', 'GO on the left when the phone is sideways', s.leftHanded,
          (v) => { profile.setSetting('leftHanded', v); applyHand(v); }),
        exportBtn,
        button('btn-secondary setting danger', 'Reset progress', () => confirm({
          title: 'Reset all progress?',
          text: 'This erases your stars, coins and shop items on this device. It cannot be undone.',
          yes: 'Reset',
          no: 'Keep it',
          danger: true,
          onYes: () => { profile.reset(); loadLevel(0); ui.go('home'); }
        }))),
      dock(backButton())
    ];
  }
});
