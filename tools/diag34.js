// Spit screen: where should the light start?
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level34.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const run = (n, screens) => {
  const lv = level({ id: 34, title: n }, screens);
  const g = runGame(lv, tracker(), { maxSeconds: 90 });
  let wins = 0; let deaths = 0;
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(34000 + i), { maxSeconds: 300 }); if (r.won) wins++; deaths += r.deaths; }
  return `${n}: tracker ${g.mode} | bot ${wins}/20 mean ${(deaths / 20).toFixed(1)}`;
};
const out = [];
for (const [x, y] of [[180, 60], [480, 60], [640, 60], [800, 120]]) {
  const spit = { ...D.SPIT, light: { x, y } };
  const n = `light ${x},${y}`;
  out.push(run(`${n} alone`, [withExit(spit, 825)]), run(`${n} whole`, [D.YAWN, D.CARRY, spit, withExit(D.PLAIN, 825)]));
}
console.log(`::notice title=spit light start::${out.join('%0A')}`);
