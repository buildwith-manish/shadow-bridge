// Diagnostics for level work, run in Actions (.github/workflows/probe.yml). Prints one annotation per level.
//   node tools/probe.js track 2,3,5    where the greedy tracker of tests/helpers.js falls
import { LEVELS } from '../src/data/levels.js';
import { createGame, drainEvents, step } from '../src/core/game.js';
import { CONFIG } from '../src/config.js';
import { tracker } from '../tests/helpers.js';

const [mode = 'track', list = '1,2,3,4,5'] = process.argv.slice(2);
const ids = list.split(',').map(Number);
const say = (title, lines) => console.log(`::notice title=${title}::${lines.join('%0A')}`);
const n = (v) => Math.round(v);

if (mode === 'track') {
  for (const lv of LEVELS.filter((l) => ids.includes(l.id))) {
    const g = createGame(lv);
    const ctl = tracker();
    const out = [];
    let hist = [];
    for (let i = 0; i < 40 * 120 && g.mode !== 'VICTORY' && g.deaths < 2; i++) {
      const inp = ctl(g);
      step(g, inp);
      if (g.mode === 'WALKING' && g.tick % 8 === 0) {
        const t = inp.target;
        hist.push(`x${n(g.walker.x - g.screen * CONFIG.SCREEN_W)} L${n(g.light.lx)},${n(g.light.ly)}>${t ? `${n(t.x)},${n(t.y)}` : 'none'}`);
        hist = hist.slice(-10);
      }
      for (const e of drainEvents(g)) {
        if (e.type === 'fall') { out.push(`FALL screen ${e.screen + 1} x=${n(e.x - e.screen * CONFIG.SCREEN_W)} :: ${hist.join(' | ')}`); hist = []; }
        if (e.type === 'checkpoint') hist = [];
      }
    }
    out.push(`end mode=${g.mode} checkpoint=${g.checkpoint + 1} deaths=${g.deaths}`);
    say(`track L${lv.id}`, out);
  }
}
