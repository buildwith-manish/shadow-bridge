// Temporary: where do the CI bots give up? node tools/diag-giveups.js <level> <react> [runs]
import { loadLevels } from './ci/layout.js';
import { playBot } from './bots/play.js';
import { ciSeed, makeCiBot } from './bots/ci-bots.js';

const [id, react] = process.argv.slice(2, 4).map(Number);
const name = process.argv[4] || 'base';
const runs = 300;
const lv = (await loadLevels()).find((l) => l.id === id);
const V = {
  '22a': (s) => { s[3].moths[0].speed = 58; s[3].moths[1].speed = 48; },
  '22b': (s) => { s[3].moths[0].speed = 45; s[3].moths[1].speed = 40; },
  '22c': (s) => { s[3].blocks[0].w = 310; },
  '22d': (s) => { s[3].blocks[0].w = 300; s[3].moths[0].speed = 58; s[3].moths[1].speed = 48; },
  '22e': (s) => { s[3].moths[1].at = 600; s[3].moths[1].speed = 45; },
  '25a': (s) => { s[3].moths[0].speed = 65; s[0].moths.forEach((m) => { m.speed = 32; }); },
  '25b': (s) => { s[3].moths[0].speed = 50; s[0].moths.forEach((m) => { m.wobble.amp = 14; }); },
  '25c': (s) => { s[3].blocks[0].w = 295; s[0].blocks[0].w = 170; },
  '25d': (s) => { s[3].blocks[0].w = 290; s[3].moths[0].speed = 65; s[0].moths.forEach((m) => { m.speed = 32; m.wobble.amp = 18; }); },
  '25e': (s) => { s[3].moths[0].at = 500; s[3].moths[0].speed = 65; s[0].moths.forEach((m, i) => { m.at = 420 + 60 * i; }); }
};
if (V[name]) V[name](lv.def.screens);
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
console.log(`::notice title=L${id} r${react} ${name}::lost ${lost}/${runs} ${JSON.stringify(gave)} median ${deaths[runs >> 1]} mean ${(deaths.reduce((a, b) => a + b, 0) / runs).toFixed(2)} byScreen ${by.map((d) => (d / runs).toFixed(2))} spots ${JSON.stringify(top)}`);
