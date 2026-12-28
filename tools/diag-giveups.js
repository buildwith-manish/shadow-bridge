// Temporary: deaths and give-ups of one CI bot on one variant. node tools/diag-giveups.js <level> <react> <variant>
// Sets: verify = the 300-run rerun seeds of verify, old = the seeds of the 28 Dec baseline.
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { ciSeed, makeCiBot } from './bots/ci-bots.js';
import { VARIANTS } from './diag-variants.js';

const [idArg, reactArg, variant = 'base'] = process.argv.slice(2);
const id = Number(idArg); const react = Number(reactArg);
const def = structuredClone((await loadLevels()).find((l) => l.id === id).def);
if (variant !== 'base') VARIANTS[variant](def.screens);
const out = [];
for (const [set, bases] of [['verify', [200000, 300000, 400000]], ['old', [100000]]]) {
  const deaths = []; const by = def.screens.map(() => 0); const lost = def.screens.map(() => 0);
  for (const base of bases) {
    for (let i = 0; i < 300 / bases.length; i++) {
      const r = playBot(def, makeCiBot(react, ciSeed(id, base, i)));
      deaths.push(r.deaths);
      r.deathsByScreen.forEach((d, k) => { by[k] += d; });
      if (!r.won) lost[r.stuckScreen ?? r.deathsByScreen.indexOf(Math.max(...r.deathsByScreen))]++;
    }
  }
  deaths.sort((a, b) => a - b);
  out.push(`${set} lost ${lost.reduce((a, b) => a + b, 0)} (${lost.join('/')}) med ${(deaths[149] + deaths[150]) / 2} mean ${(deaths.reduce((a, b) => a + b, 0) / 300).toFixed(2)} by ${by.map((d) => (d / 300).toFixed(1)).join('/')}`);
}
console.log(`::notice title=M ${id} ${variant} ${react}::${out.join(' | ')}`);
