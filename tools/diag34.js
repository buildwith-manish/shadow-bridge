// Round 1: two-Biter versions of screens 3 and 4, alone and in the whole level.
import { level, withExit, block, screen } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level34.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const two = (f, shut, period) => screen('bridge', {
  gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
  blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)],
  traps: [[0, 70, 250], [1, 80, 400]].map(([b, bx, at]) => ({ kind: 'biter', block: b, bx, bw: 100, at, warn: 0.6, shut, period, ...f }))
});
const run = (n, screens) => {
  const lv = level({ id: 34, title: n }, screens);
  const g = runGame(lv, tracker(), { maxSeconds: 90 });
  let wins = 0; let deaths = 0;
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(34000 + i)); if (r.won) wins++; deaths += r.deaths; }
  return `${n}: tracker ${g.mode} screen ${g.checkpoint + 1} | bot ${wins}/20 mean ${(deaths / 20).toFixed(1)}`;
};
const out = [];
for (const [n, shut, period] of [['A', 0.9, 1.7], ['B', 1.1, 2.0]]) {
  const s3 = two({ spit: true }, shut, period);
  const s4 = two({ plain: true, warn: 0.8 }, shut, period);
  out.push(run(`${n} spit`, [withExit(s3, 825)]), run(`${n} plain`, [withExit(s4, 825)]));
  out.push(run(`${n} whole`, [D.YAWN, D.CARRY, s3, withExit(s4, 825)]));
}
console.log(`::notice title=level 34 round 1::${out.join('%0A')}`);
