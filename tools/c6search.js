// Chapter 6 layout search, run by the Probe workflow: mode=c6, levels="<level>.<screen>:<seed>". Prints hits only; changes nothing.
// A hit is well formed, not beaten by a still finger, won by the tracker of tests/helpers.js (not on moth screens), costs the medium
// bot a mean number of deaths inside the screen's range with no give-up by any bot, is solvable with 10 units of finger slack and
// keeps the safe timing window.
import { createGame, drainEvents, gameAtScreen, lampReaches, lampShaded, step } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { runGame } from '../src/core/run.js';
import { ciSeed, makeCiBot } from './bots/ci-bots.js';
import { holdStill, tracker } from '../tests/helpers.js';
import { solveScreen } from './bots/solver.js';
import { measureWindow } from './bots/window.js';
import { makeRng } from './bots/rng.js';
import { CANDIDATES } from './c6shapes.js';
import { level, withExit } from '../src/data/sections.js';

const [key, seed = '0'] = process.argv[3].split(':');
const shape = CANDIDATES[key];
const rng = makeRng(Number(key.replace('.', '')) * 100003 + Number(seed));
const r = (a, b, s = 10) => a + s * Math.floor(rng.range(0, (b - a) / s + 0.999));
const [lv, sn] = key.split('.').map(Number);
const why = {};
const no = (k) => { why[k] = (why[k] || 0) + 1; };
const say = (title, lines) => console.log(`::notice title=${title}::${lines.join('%0A')}`);

/** Deaths and give-ups of one bot on the screen alone. */
function play(def, react, runs, cap) {
  let total = 0;
  let gave = 0;
  for (let k = 0; k < runs; k++) {
    const bot = makeCiBot(react, ciSeed(lv, 0, k + sn * 1000));
    const g = gameAtScreen(def, 0);
    const moving = () => g.checkpoint === 0 && g.mode !== 'VICTORY';
    for (let t = 0; t < 120 * 400 && moving() && g.deaths < 30; t++) {
      step(g, bot.act(g));
      const evs = drainEvents(g);
      if (evs.length) bot.onEvents(evs, g);
    }
    if (moving()) gave++;
    total += g.deaths;
    if (gave > cap) break;
  }
  return { mean: total / runs, gave };
}

const t0 = Date.now();
let hits = 0;
let tried = 0;
while (hits < 4 && Date.now() - t0 < 18 * 60 * 1000) {
  tried++;
  const cand = shape.make(r, rng);
  const def = level({ id: lv, title: 'alone' }, [withExit(cand, 825)]);
  if (validateLevel(def).length) { no('invalid'); if (why.invalid === 1) say('invalid', validateLevel(def)); continue; }
  const moths = (cand.moths || []).some((m) => !m.harmless);
  if (!moths && !cand.hollow) {
    const g = runGame(def, tracker(), { maxSeconds: 60 });
    if (g.mode !== 'VICTORY') { no('tracker'); continue; }
  }
  if (runGame(def, holdStill(), { maxSeconds: 20 }).mode === 'VICTORY') { no('still wins'); continue; }
  if (cand.mirror) { // the glass must matter: the reflection meets a block's shadow or lights the gap on the way
    const g = createGame(def);
    const ctl = tracker();
    let used = 0;
    for (let t = 0; !cand.hollow && t < 120 * 30 && g.mode !== 'VICTORY'; t++) {
      step(g, ctl(g));
      if (g.mode === 'WALKING' && (g.blocks.reflections || []).some((L) => lampReaches(L, g.walker.x) && (L.helps ? lampShaded(L, g.blocks, g.walker.x) : true))) used++;
    }
    if (!cand.hollow && used < 10) { no('mirror unused'); continue; }
  }
  const m = play(def, 80, 30, 0);
  if (m.gave) { no('give-up'); continue; }
  if (m.mean < shape.lo) { no('too easy'); continue; }
  if (m.mean > shape.hi) { no('too hard'); continue; }
  const s = play(def, 30, 20, 0);
  const w = play(def, 250, 30, 0);
  if (s.gave || w.gave) { no('give-up'); continue; }
  const res = solveScreen(def, 0, { quick: true, slackSteps: [moths ? 0 : 10] });
  if (!res.solved) { no('no slack'); continue; }
  const win = measureWindow(def, 0);
  if (win.timed && !win.unbounded && win.widthMs < (shape.window || 150)) { no('window'); continue; }
  hits++;
  say(`hit ${key}:${seed} #${hits}`, [`means strong ${s.mean.toFixed(2)} medium ${m.mean.toFixed(2)} weak ${w.mean.toFixed(2)} window ${win.timed ? (win.unbounded ? 'unbounded' : win.widthMs) : 'none'}`, JSON.stringify(cand)]);
}
say(`search ${key}:${seed}`, [`${tried} tried, ${hits} hits, rejected ${JSON.stringify(why)}`]);
