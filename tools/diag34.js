// Level 34 retune: harder variants, measured against level 33 as the yardstick.
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level34.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const mod = (s, f) => ({ ...s, traps: s.traps.map((t) => ({ ...t, ...f })) });
const run = (n, lv) => {
  const g = runGame(lv, tracker(), { maxSeconds: 120 });
  const d = []; let wins = 0;
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(34000 + i), { maxSeconds: 300 }); if (r.won) wins++; d.push(r.deaths); }
  d.sort((a, b) => a - b);
  return `${n}: tracker ${g.mode} | ${wins}/20 median ${(d[9] + d[10]) / 2}`;
};
const whole = (c, s, p) => level({ id: 34, title: 'v' }, [D.YAWN, c, s, withExit(p, 825)]);
const w = (s, bw) => mod(s, { bw });
const fade = (s, min) => ({ ...s, shrink: { min, over: 220, lanterns: [480] } });
const out = [];
for (const [n, min, a, b, c, d] of [
  ['N fade plain', 310, 0, 0, 0, 1], ['O fade spit+plain', 310, 0, 0, 1, 1], ['P fade all 310', 310, 1, 1, 1, 1],
  ['Q fade all 290', 290, 1, 1, 1, 1], ['R fade all 270', 270, 1, 1, 1, 1]
]) {
  const f = (on, s) => (on ? fade(s, min) : s);
  out.push(run(n, level({ id: 34, title: 'v' }, [f(a, D.YAWN), f(b, D.CARRY), f(c, D.SPIT), withExit(f(d, D.PLAIN), 825)])));
}
console.log(`::notice title=level 34 retune::${out.join('%0A')}`);
