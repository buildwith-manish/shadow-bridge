// Temporary: level 34 tuning round 2. node tools/diag34.js <variant>. Same bots, seeds and window rule as Verify.
import { level, withExit } from '../src/data/sections.js';
import { LEVELS } from '../src/data/levels.js';
import * as D from '../src/data/drafts/level34.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { REACTS, ciSeed, makeCiBot } from './bots/ci-bots.js';
import { measureWindow } from './bots/window.js';

// Round 2 (the last): [screen 2 fade min, screen 3 mouth width, screen 4 mouth width]. Screen 1 has no fade. L33 is the yardstick.
const V = {
  a: [360, 120, 100], b: [360, 120, 110], c: [360, 120, 120], d: [360, 100, 130], e: [350, 120, 100], f: [350, 120, 110],
  g: [350, 120, 120], h: [350, 100, 130], i: [345, 120, 100], j: [345, 120, 110], k: [345, 100, 100], l: [345, 100, 120],
  m: [355, 100, 120], n: [350, 100, 100], o: [355, 120, 115], L33: null
};
const name = process.argv[2];
const fade = ({ shrink, ...s }, min) => (min ? { ...s, shrink: { min, over: 220, lanterns: [480] } } : s);
const wide = (s, bw) => ({ ...s, traps: s.traps.map((t) => ({ ...t, bw })) });
let lv;
if (name === 'L33') lv = LEVELS.find((l) => l.id === 33);
else {
  const [f2, b3, b4] = V[name];
  lv = level({ id: 34, title: 'v' }, [fade(D.YAWN, 0), fade(D.CARRY, f2), wide(D.SPIT, b3), withExit(wide(D.PLAIN, b4), 825)]);
}
const seedLevel = name === 'L33' ? 33 : 34;
const win = lv.screens.map((_, i) => { const m = measureWindow(lv, i); return !m.timed || m.unbounded ? 'ok' : m.widthMs; });
const bots = REACTS.map((r) => {
  const d = []; let lost = 0; const by = lv.screens.map(() => 0);
  for (let i = 0; i < 300; i++) {
    const res = playBot(lv, makeCiBot(r, ciSeed(seedLevel, 100000, i)));
    if (!res.won) lost++;
    d.push(res.deaths);
    res.deathsByScreen.forEach((x, k) => { by[k] += x / 300; });
  }
  d.sort((a, b) => a - b);
  return `${r}ms median ${(d[149] + d[150]) / 2} mean ${(d.reduce((a, b) => a + b, 0) / 300).toFixed(1)} lost ${lost}/300 screens ${by.map((x) => x.toFixed(1)).join('/')}`;
});
const g = runGame(lv, tracker(), { maxSeconds: 90 });
console.log(`::notice title=${name} ${JSON.stringify(V[name] ?? null)}::windows ${win.join('/')} | tracker ${g.mode} screen ${g.checkpoint + 1} deaths ${g.deathsByScreen.join('/')} | ${bots.join(' | ')}`);
