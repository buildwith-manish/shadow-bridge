// Temporary: level 35. node tools/diag35.js <name> <bot runs>. Same bots, seeds and window rule as Verify.
import { level, withExit } from '../src/data/sections.js';
import { validateLevel } from '../src/core/compile.js';
import * as D from '../src/data/drafts/level35.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { REACTS, ciSeed, makeCiBot } from './bots/ci-bots.js';
import { measureWindow } from './bots/window.js';
import { solveScreen } from './bots/solver.js';

// Round 2 (the last): [screen 2 drip spots, period, screen 3 mouth width, screen 4 drip spots, period, tickle distance]
const two = [420, 540], three = [360, 480, 580];
const V = {
  v1: [two, 2.6, 115, [340], 3, 100], v2: [two, 2.6, 130, [340], 3, 100], v3: [three, 2.6, 115, [340], 3, 100], v4: [three, 2.6, 130, [340], 3, 100],
  v5: [two, 2.6, 115, [340], 2.6, 100], v6: [two, 2.6, 130, [340], 2.6, 100], v7: [two, 2.6, 115, [340, 400], 3, 100], v8: [two, 2.6, 130, [340, 400], 3, 100],
  v9: [three, 2.4, 130, [340, 400], 2.6, 100], v10: [two, 2.6, 115, [340], 3, 115], v11: [two, 2.6, 130, [340], 3, 115], v12: [three, 2.4, 130, [340], 2.6, 115],
  v13: [two, 2.6, 130, [340, 400], 2.6, 115], v14: [three, 2.4, 115, [340, 400], 3, 115], v15: [[300, 420, 540], 2.4, 130, [340, 400], 2.6, 110], v16: [two, 2.6, 130, [340], 3, 120]
};
const [name, runs = '30'] = process.argv.slice(2);
const N = Number(runs);
const [p2, t2, bw, p4, t4, near] = V[name];
const last = D.sneeze(p4, t4, near);
const make = (s4) => level({ id: 35, title: 'v' }, [D.BREATHE, D.wetScreen(p2, t2), D.teeth(bw), withExit(s4, 825)]);
const lv = make(last);
const bad = validateLevel(lv);
if (bad.length) throw new Error(bad.join('; '));
const solved = lv.screens.map((_, i) => solveScreen(lv, i, { quick: true }).solved);
const noRide = solveScreen(make({ ...last, traps: [] }), 3, { quick: true }).solved;
const win = lv.screens.map((_, i) => { const m = measureWindow(lv, i); return !m.timed || m.unbounded ? 'ok' : m.widthMs; });
const g = runGame(lv, tracker(), { maxSeconds: 90 });
const bots = REACTS.map((r) => {
  const d = []; let lost = 0; const by = lv.screens.map(() => 0);
  for (let i = 0; i < N; i++) {
    const res = playBot(lv, makeCiBot(r, ciSeed(35, 100000, i)));
    if (!res.won) lost++;
    d.push(res.deaths);
    res.deathsByScreen.forEach((x, k) => { by[k] += x / N; });
  }
  d.sort((a, b) => a - b);
  return `${r}ms median ${(d[Math.floor((N - 1) / 2)] + d[Math.ceil((N - 1) / 2)]) / 2} mean ${(d.reduce((a, b) => a + b, 0) / N).toFixed(1)} lost ${lost}/${N} screens ${by.map((x) => x.toFixed(1)).join('/')}`;
});
console.log(`::notice title=${name} ${JSON.stringify(V[name])}::solved ${solved.join('/')} crossable-without-ride ${noRide} | windows ${win.join('/')} | tracker ${g.mode} screen ${g.checkpoint + 1} | ${bots.join(' | ')}`);
