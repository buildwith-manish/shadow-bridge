// Which level 33 draft screen beats the bot? Each screen alone, 20 seeds.
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level33.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const out = ['SHRINK_INTRO', 'DOZE', 'MIRROR_BITER', 'THREE_BITERS'].map((n) => {
  const lv = level({ id: 33, title: n }, [withExit(D[n], 825)]);
  let wins = 0;
  for (let s = 1; s <= 20; s++) if (playBot(lv, createHuman(33000 + s)).won) wins++;
  return `${n}: ${wins}/20`;
});
console.log(`::notice title=level 33 screens::${out.join('%0A')}`);
