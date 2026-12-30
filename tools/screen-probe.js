// Actions only (probe.yml, mode "screens", levels="41.1,41.2"): every recipe of tools/ch9-screens.js on ONE screen, few runs.
// Prints one line per recipe: medium-bot deaths on the screen, give-ups, solver, window, tracker, still light. Changes nothing.
import { playBot } from './bots/play.js';
import { makeCiBot, ciSeed } from './bots/ci-bots.js';
import { validateLevel } from '../src/core/compile.js';
import { runGame } from '../src/core/run.js';
import { holdStill, tracker } from '../tests/helpers.js';
import { solveScreen } from './bots/solver.js';
import { measureWindow } from './bots/window.js';
import { listFor, variant } from './ch9-screens.js';

const [screenName, list = ''] = process.argv[2].split(':');
const [id, n] = screenName.split('.').map(Number);
const names = list ? list.split('+') : listFor(screenName);
for (const name of names) {
  const out = (t) => console.log(`::notice title=screen ${screenName}::${name}: ${t}`); // one each, so a cancelled job keeps them
  try {
    const def = variant(id, n, name);
    const errs = validateLevel(def);
    if (errs.length) { out(`INVALID ${errs[0]}`); continue; }
    let deaths = 0;
    let gave = 0;
    for (let i = 0; i < 20; i++) {
      let here = 0;
      const res = playBot(def, makeCiBot(80, ciSeed(id, 700000, i)), { maxSeconds: 400 });
      here = res.deathsByScreen[0] || 0;
      deaths += here;
      if (!res.won && res.stuckScreen === 0) gave++;
    }
    const alone = { id, title: 'alone', screens: [{ ...def.screens[0], exitX: def.screens[0].exitX ?? 825 }] };
    const still = runGame(alone, holdStill(), { maxSeconds: 20 }).mode === 'VICTORY';
    let track = 'moth';
    if (!(def.screens[0].moths || []).length) {
      const g = runGame(def, tracker(), { maxSeconds: 60, stopAt: (x) => x.checkpoint > 0 });
      track = (g.checkpoint > 0 || g.mode === 'VICTORY') && !g.deathsByScreen[0] ? 'ok' : 'NO';
    }
    const res = solveScreen(def, 0, { quick: true, slackSteps: [10] });
    // the window is the slow part: only for variants hard enough to be picked
    const win = res.solved && deaths / 20 >= 1 && gave < 5 ? measureWindow(def, 0) : null;
    out(`deaths ${(deaths / 20).toFixed(2)} gave ${gave} solve ${res.solved ? 'ok' : 'NO'} window ${win ? (win.timed ? (win.unbounded ? 'unbounded' : win.widthMs) : 'none') : '-'} tracker ${track}${still ? ' STILL-WINS' : ''}`);
  } catch (e) {
    out(`ERROR ${e.message.slice(0, 80)}`);
  }
}
