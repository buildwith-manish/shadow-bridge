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
for (const [n, min, sbw, pbw] of [['S 310', 310, 100, 100], ['T 300', 300, 100, 100], ['U 300 w120', 300, 120, 120], ['V 290 w120', 290, 120, 120], ['W 290 w140', 290, 120, 140]]) {
  out.push(run(n, level({ id: 34, title: 'v' }, [fade(D.YAWN, min), fade(D.CARRY, min), w(D.SPIT, sbw), withExit(w(D.PLAIN, pbw), 825)])));
}
console.log(`::notice title=level 34 retune::${out.join('%0A')}`);
