// Round 2: where does the tracker stop, and how does the bot do on the whole level?
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level33.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const names = ['SHRINK_INTRO', 'DOZE', 'MIRROR_BITER', 'THREE_BITERS'];
const out = names.map((n) => {
  const g = runGame(level({ id: 33, title: n }, [withExit(D[n], 825)]), tracker(), { maxSeconds: 90 });
  return `${n}: ${g.mode} deaths=${g.deaths} x=${Math.round(g.walker.x)}`;
});
const whole = level({ id: 33, title: 'all' }, [D.SHRINK_INTRO, D.DOZE, D.MIRROR_BITER, withExit(D.THREE_BITERS, 825)]);
const at = {};
let wins = 0;
for (let s = 1; s <= 20; s++) {
  const r = playBot(whole, createHuman(33000 + s));
  if (r.won) wins++;
  else at[r.screen ?? '?'] = (at[r.screen ?? '?'] || 0) + 1;
}
out.push(`whole: ${wins}/20 lost on ${JSON.stringify(at)}`);
console.log(`::notice title=round 2::${out.join('%0A')}`);
