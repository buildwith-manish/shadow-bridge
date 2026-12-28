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
const pair = (a, b, bw) => ({ ...D.PLAIN, traps: D.PLAIN.traps.map((t, i) => ({ ...t, plain: false, warn: 0.6, bw, ...(i ? b : a) })) });
const out = [];
for (const [n, bw, sbw, pbw] of [['J 100', 100, 100, 100], ['K 120', 120, 120, 120], ['L 140', 140, 120, 140], ['M 130/150', 130, 120, 150]]) {
  const s1 = pair({ yawn: true }, {}, bw);
  const s2 = pair({ yawn: true, carry: { from: 320, to: 470 } }, {}, bw);
  out.push(run(n, level({ id: 34, title: 'v' }, [s1, s2, w(D.SPIT, sbw), withExit(w(D.PLAIN, pbw), 825)])));
}
console.log(`::notice title=level 34 retune::${out.join('%0A')}`);
