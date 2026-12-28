// Temporary: where do the CI bots give up? node tools/diag-giveups.js <level> <react> [runs]
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { ciSeed, makeCiBot } from './bots/ci-bots.js';

const [id, react, runs = 300] = process.argv.slice(2).map(Number);
const lv = (await loadLevels()).find((l) => l.id === id);
const gave = {}; const spots = {}; const deaths = []; const by = lv.def.screens.map(() => 0);
let lost = 0;
for (let i = 0; i < runs; i++) {
  const bot = makeCiBot(react, ciSeed(id, 100000, i));
  const inner = bot.onEvents; const falls = [];
  bot.onEvents = (evs, g) => { inner(evs, g); for (const e of evs) if (e.type === 'fall') falls.push(e); };
  const r = playBot(lv.def, bot);
  deaths.push(r.deaths);
  r.deathsByScreen.forEach((d, k) => { by[k] += d; });
  if (r.won) continue;
  lost++;
  const s = r.deathsByScreen.indexOf(Math.max(...r.deathsByScreen));
  const key = `${r.stuck ? 'stuck' : r.softlock ? 'softlock' : 'timeout'} s${s + 1}`;
  gave[key] = (gave[key] || 0) + 1;
  for (const e of falls.filter((f) => f.screen === s)) { const x = `s${s + 1} x${Math.round((e.x - s * 960) / 20) * 20}`; spots[x] = (spots[x] || 0) + 1; }
}
deaths.sort((a, b) => a - b);
const top = Object.entries(spots).sort((a, b) => b[1] - a[1]).slice(0, 5);
console.log(`::notice title=L${id} r${react}::lost ${lost}/${runs} ${JSON.stringify(gave)} median ${deaths[runs >> 1]} mean ${(deaths.reduce((a, b) => a + b, 0) / runs).toFixed(2)} byScreen ${by.map((d) => (d / runs).toFixed(2))} spots ${JSON.stringify(top)}`);
