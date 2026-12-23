// Run in Actions (probe.yml, mode "means"): node tools/means.js 7
// Whole-level mean and median deaths per bot, 300 runs with the same seeds as verify's flagged reruns.
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { makeCiBot, ciSeed, REACTS } from './bots/ci-bots.js';

const id = Number(process.argv[2]);
const lv = (await loadLevels()).find((l) => l.id === id);
const out = REACTS.map((r) => {
  const d = [];
  for (const base of [200000, 300000, 400000]) {
    for (let i = 0; i < 100; i++) d.push(playBot(lv.def, makeCiBot(r, ciSeed(id, base, i))).deaths);
  }
  d.sort((a, b) => a - b);
  return `${r}ms mean ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2)} median ${(d[149] + d[150]) / 2}`;
});
console.log(`::notice title=means L${id}::${out.join(' | ')}`);
