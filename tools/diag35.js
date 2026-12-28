// Temporary: are the level 35 draft screens beatable? node tools/diag35.js <name>. Each screen alone.
import { block, drift, level, screen, withExit } from '../src/data/sections.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { ciSeed, makeCiBot } from './bots/ci-bots.js';
import { measureWindow } from './bots/window.js';
import { solveScreen } from './bots/solver.js';

// Round 1: screens 1 and 3. breath(amp, speed, w1, w2); bite(shut, period, mouth width, mark spacing, mouths).
const breath = (amp, sp, a, b) => screen('bridge', { gap: [270, 690], light: [330, 90], blocks: [block(330, 236, a, 26, drift('y', amp, sp)), block(500, 228, b, 26, drift('y', amp, sp))] });
const bite = (shut, period, bw, step, n = 3) => screen('bridge', {
  gap: [240, 720], light: [330, 90], blocks: [block(290, 240, 140, 26), block(440, 228, 140, 26), block(590, 240, 110, 26)],
  traps: [0, 1, 2].slice(0, n).map((k) => ({ kind: 'biter', block: k, bx: 30, bw, at: 250 + step * k, warn: 0.6, shut, period }))
});
const V = {
  b1: breath(24, 1.8, 110, 100), b2: breath(32, 1.8, 110, 100), b3: breath(24, 1.8, 90, 90), b4: breath(32, 1.4, 90, 90),
  t1: bite(0.6, 2.6, 70, 110), t2: bite(0.6, 3, 70, 110), t3: bite(0.9, 3, 70, 110), t4: bite(0.6, 2.6, 60, 90),
  t5: bite(0.6, 2.6, 70, 130), t6: bite(0.9, 2.2, 70, 110, 2)
};
const name = process.argv[2];
const lv = level({ id: 35, title: 'v' }, [withExit(V[name], 825)]);
const solved = solveScreen(lv, 0).solved;
const w = measureWindow(lv, 0);
const g = runGame(lv, tracker(), { maxSeconds: 90 });
let lost = 0; const d = [];
for (let i = 0; i < 100; i++) { const r = playBot(lv, makeCiBot(80, ciSeed(35, 100000, i))); if (!r.won) lost++; d.push(r.deaths); }
const mean = d.reduce((a, b) => a + b, 0) / 100;
console.log(`::notice title=${name}::solved ${solved} | window ${!w.timed ? 'untimed' : w.unbounded ? 'unbounded' : w.widthMs} | tracker ${g.mode} | medium mean ${mean.toFixed(1)} lost ${lost}/100`);
