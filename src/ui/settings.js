import { applyMotion, calm, sfxClick } from '../audio.js';
import { applyHand } from '../dom.js';
import { loadLevel } from '../flow.js';
import { profile } from '../save.js';
import { exportPlayData } from '../telemetry.js';
import { confirm } from './confirm.js';
import { backButton, button, dock, el, register, titleBar, ui } from './shell.js';

function toggle(name, note, on, set, disabled = false) {
  const row = button('btn-secondary setting', '', () => { set(!on); ui.refresh(); sfxClick(); });
  row.replaceChildren(el('span', 'setting-text', el('strong', '', name), note && el('small', '', note)), el('span', `switch${on ? ' on' : ''}`));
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
    exportBtn.replaceChildren(el('span', 'setting-text', el('strong', '', 'Export play data'), el('small', '', 'Levels, deaths and times. No personal data.')), el('span', '', '📤'));
    return [
      titleBar('Settings'),
      el('div', 'screen-body',
        toggle('Sound', 'Clicks and game sounds', s.sound, set('sound')),
        toggle('Music', 'Quiet music in the menus', s.music, set('music')),
        toggle('Vibration', canBuzz ? 'A short buzz on falls and wins' : 'Not available on this phone', canBuzz && s.vibration, set('vibration'), !canBuzz),
        toggle('Reduced motion', s.reducedMotion === null ? 'Following your phone' : 'Less movement in menus and effects', calm.matches,
          (v) => { profile.setSetting('reducedMotion', v); applyMotion(); }),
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
