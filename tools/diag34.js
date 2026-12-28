// Temporary: level 34 tuning round 1. node tools/diag34.js <variant>. Same bots, seeds and window rule as Verify.
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level34.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { REACTS, ciSeed, makeCiBot } from './bots/ci-bots.js';
import { measureWindow } from './bots/window.js';

// [screen 1 fade min, screen 2 fade min, screen 4 mouth width, screen 4 fade min]; 0 = no fade
const V = {
  A: [0, 360, 130, 0], B: [420, 360, 130, 0], C: [0, 345, 130, 0], D: [0, 360, 145, 0],
  E: [0, 360, 130, 360], F: [0, 345, 145, 0], G: [420, 345, 145, 0], H: [0, 345, 130, 345]
};
const name = process.argv[2];
const [f1, f2, bw, f4] = V[name];
const fade = ({ shrink, ...s }, min) => (min ? { ...s, shrink: { min, over: 220, lanterns: [480] } } : s);
const plain = { ...D.PLAIN, traps: D.PLAIN.traps.map((t) => ({ ...t, bw })) };
const lv = level({ id: 34, title: 'v' }, [fade(D.YAWN, f1), fade(D.CARRY, f2), D.SPIT, withExit(fade(plain, f4), 825)]);

const win = lv.screens.map((_, i) => { const m = measureWindow(lv, i); return !m.timed || m.unbounded ? 'ok' : m.widthMs; });
const bots = REACTS.map((r) => {
  const d = []; let lost = 0; const by = lv.screens.map(() => 0);
  for (let i = 0; i < 300; i++) {
    const res = playBot(lv, makeCiBot(r, ciSeed(34, 100000, i)));
    if (!res.won) lost++;
    d.push(res.deaths);
    res.deathsByScreen.forEach((x, k) => { by[k] += x / 300; });
  }
  d.sort((a, b) => a - b);
  return `${r}ms median ${(d[149] + d[150]) / 2} mean ${(d.reduce((a, b) => a + b, 0) / 300).toFixed(1)} lost ${lost}/300 screens ${by.map((x) => x.toFixed(1)).join('/')}`;
});
const g = runGame(lv, tracker(), { maxSeconds: 120 });
console.log(`::notice title=${name} ${JSON.stringify(V[name])}::windows ${win.join('/')} | tracker ${g.mode} | ${bots.join(' | ')}`);
