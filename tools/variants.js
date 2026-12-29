// Run in Actions (probe.yml, mode "variants", levels="27A,27B"): judges one variant of a level on the WHOLE level.
// Deaths and give-ups use the seeds of verify's 300-run reruns. Changed and new screens are also checked for a still-light
// win, 10 units of finger slack and the safe timing window. Prints annotations only; changes nothing.
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { makeCiBot, ciSeed, REACTS } from './bots/ci-bots.js';
import { validateLevel } from '../src/core/compile.js';
import { runGame } from '../src/core/run.js';
import { holdStill, tracker } from '../tests/helpers.js';
import { solveScreen } from './bots/solver.js';
import { measureWindow } from './bots/window.js';
import { VARIANTS } from './variant-defs.js';

const name = process.argv[2];
const v = VARIANTS[name];
if (!v) throw new Error(`unknown variant ${name}`);
// v.def: a whole level (a draft not registered yet); every screen counts as new
const lv = v.def ? { def: v.def() } : (await loadLevels()).find((l) => l.id === v.level);
const before = v.def ? [] : lv.def.screens.map((s) => JSON.stringify(s));
const def = v.def ? lv.def : { ...lv.def, screens: v.screens(lv.def.screens) };
const say = (text) => console.log(`::notice title=variant ${name}::${text}`);
const errs = validateLevel(def);
if (errs.length) {
  say(`INVALID ${errs.join('; ')}`);
  process.exit(0);
}

// tests/core.test.js: a tracker that drags while walking wins the level (moth levels replay the saved routes instead)
if (!def.screens.some((x) => (x.moths || []).some((m) => !m.harmless))) {
  const g = runGame(def, tracker(), { maxSeconds: 90 });
  say(`tracker ${g.mode === 'VICTORY' ? 'wins' : `FAILS on screen ${g.screen + 1} (${g.mode})`}`);
}

if (v.nocheck) say('checks skipped (nocheck: the eater windows are slow to measure)');
else {
const checks = [];
def.screens.forEach((s, i) => {
  if (before.includes(JSON.stringify(s))) return;
  const one = { id: def.id, title: 'alone', screens: [{ ...s, exitX: s.exitX ?? 825 }] };
  const still = runGame(one, holdStill(), { maxSeconds: 20 }).mode === 'VICTORY';
  const res = solveScreen(def, i, { quick: true, slackSteps: [10] });
  const win = measureWindow(def, i);
  checks.push(`s${i + 1} slack10 ${res.solved ? 'ok' : 'NO'} window ${win.timed ? (win.unbounded ? 'unbounded' : win.widthMs) : 'none'}${still ? ' STILL-WINS' : ''}`);
});
say(`checks ${checks.join(' | ')}`);
}

// v.runs: fewer runs per seed block for very slow screens (a rough look only); each bot is printed as soon as it is done
const RUNS = v.runs || 100;
const out = REACTS.map((r) => {
  const d = [];
  const by = def.screens.map(() => 0);
  let gave = 0;
  for (const seed of [200000, 300000, 400000]) {
    for (let i = 0; i < RUNS; i++) {
      const res = playBot(def, makeCiBot(r, ciSeed(v.level, seed, i)));
      d.push(res.deaths);
      by.forEach((_, k) => { by[k] += res.deathsByScreen[k] || 0; });
      if (!res.won) gave++;
    }
  }
  d.sort((a, b) => a - b);
  const n = d.length;
  const line = `${r}ms median ${(d[(n / 2 - 1) | 0] + d[n >> 1]) / 2} mean ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2)} giveup ${((100 * gave) / n).toFixed(1)}% by screen ${by.map((x) => (x / d.length).toFixed(2)).join('/')}`;
  if (v.runs) say(`${n} runs ${line}`);
  return line;
});
say(out.join(' | '));

