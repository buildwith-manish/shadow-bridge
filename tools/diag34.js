// Round 1: two-Biter versions of screens 3 and 4, alone and in the whole level.
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level34.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const run = (n, screens) => {
  const lv = level({ id: 34, title: n }, screens);
  const g = runGame(lv, tracker(), { maxSeconds: 90 });
  let wins = 0; let deaths = 0; const lost = [];
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(34000 + i)); if (r.won) wins++; else lost.push(`${r.stuck ? 'stuck' : r.softlock ? 'idle' : 'timeout'}@${r.stuckScreen ?? r.furthest}`); deaths += r.deaths; }
  return `${n}: tracker ${g.mode} screen ${g.checkpoint + 1} | bot ${wins}/20 mean ${(deaths / 20).toFixed(1)} lost ${lost.join(' ')}`;
};
const out = [run('spit', [withExit(D.SPIT, 825)]), run('plain', [withExit(D.PLAIN, 825)]),
  run('whole', [D.YAWN, D.CARRY, D.SPIT, withExit(D.PLAIN, 825)])];
console.log(`::notice title=level 34 round 2::${out.join('%0A')}`);
