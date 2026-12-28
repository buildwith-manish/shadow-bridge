// Level 34 retune: harder variants, measured against level 33 as the yardstick.
import { level, withExit } from '../src/data/sections.js';
import { LEVELS } from '../src/data/levels.js';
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
const long = { shut: 1.4, period: 2.3 };
const bite = mod(D.CARRY, { yawn: false });
const out = [run('level 33', LEVELS.find((l) => l.id === 33))];
for (const [n, c, s, p] of [
  ['A long', D.CARRY, mod(D.SPIT, long), mod(D.PLAIN, long)],
  ['B wide', D.CARRY, mod(D.SPIT, { bw: 140 }), mod(D.PLAIN, { bw: 140 })],
  ['C carry bites', bite, mod(D.SPIT, long), mod(D.PLAIN, long)],
  ['D all', bite, mod(D.SPIT, { ...long, bw: 130 }), mod(D.PLAIN, { ...long, bw: 130 })]
]) out.push(run(n, whole(c, s, p)));
console.log(`::notice title=level 34 retune::${out.join('%0A')}`);
