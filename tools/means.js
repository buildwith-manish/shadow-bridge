// Run in Actions (probe.yml, mode "means"): node tools/means.js 7
// Whole-level mean and median deaths per bot, 300 runs with the same seeds as verify's flagged reruns.
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { makeCiBot, ciSeed, REACTS } from './bots/ci-bots.js';

const id = Number(process.argv[2]);
const lv = (await loadLevels()).find((l) => l.id === id);
const screens = [];
const out = REACTS.map((r) => {
  const d = [];
  const by = lv.def.screens.map(() => []);
  let gave = 0;
  const gaveAt = lv.def.screens.map(() => 0);
  for (const base of [200000, 300000, 400000]) {
    for (let i = 0; i < 100; i++) {
      const res = playBot(lv.def, makeCiBot(r, ciSeed(id, base, i)));
      d.push(res.deaths);
      if (!res.won) {
        gave++;
        const dk = lv.def.screens.map((_, k) => res.deathsByScreen[k] || 0);
        gaveAt[dk.indexOf(Math.max(...dk))]++;
      }
      by.forEach((a, k) => a.push(res.deathsByScreen[k] || 0));
    }
  }
  d.sort((a, b) => a - b);
  // per screen: mean / median / share of runs with at least one death
  screens.push(`${r}ms ` + by.map((a, k) => {
    a.sort((x, y) => x - y);
    return `s${k + 1} ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2)}/${(a[149] + a[150]) / 2}/${Math.round(a.filter(Boolean).length / 3)}%`;
  }).join(' '));
  return `${r}ms mean ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2)} median ${(d[149] + d[150]) / 2} giveup ${(gave / 3).toFixed(1)}% (runs per screen ${gaveAt.join('/')})`;
});
console.log(`::notice title=means L${id}::${out.join(' | ')}`);
console.log(`::notice title=screens L${id}::${screens.join(' | ')}`);
