import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level34.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const s = [D.YAWN, D.CARRY, D.SPIT, D.PLAIN];
const run = (n, screens) => {
  const lv = level({ id: 34, title: n }, screens);
  const g = runGame(lv, tracker(), { maxSeconds: 90 });
  let wins = 0; let deaths = 0;
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(34000 + i)); if (r.won) wins++; deaths += r.deaths; }
  return `${n}: tracker ${g.mode} d=${g.deaths} screen ${g.checkpoint + 1} | bot ${wins}/20 mean ${(deaths / 20).toFixed(1)}`;
};
const out = ['yawn', 'carry', 'spit', 'plain'].map((n, i) => run(n, [withExit(s[i], 825)]));
out.push(run('whole', [s[0], s[1], s[2], withExit(s[3], 825)]));
console.log(`::notice title=level 34::${out.join('%0A')}`);
