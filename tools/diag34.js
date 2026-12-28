// Level 34 retune: harder variants, measured against level 33 as the yardstick.
import { level, withExit, block } from '../src/data/sections.js';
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
const three = (bw) => ({ ...D.PLAIN, blocks: [...D.PLAIN.blocks, block(600, 240, 100, 26)],
  traps: [...D.PLAIN.traps, { ...D.PLAIN.traps[1], block: 2, bx: 20, bw: 60, at: 500 }].map((t, i) => (i < 2 ? { ...t, bw } : t)) });
const out = [];
for (const [n, s, p] of [
  ['E plain140', D.SPIT, w(D.PLAIN, 140)],
  ['F both120', w(D.SPIT, 120), w(D.PLAIN, 120)],
  ['G spit120 plain150', w(D.SPIT, 120), w(D.PLAIN, 150)],
  ['H three100', D.SPIT, three(100)],
  ['I spit120 three130', w(D.SPIT, 120), three(130)]
]) out.push(run(n, whole(D.CARRY, s, p)));
console.log(`::notice title=level 34 retune::${out.join('%0A')}`);
