// Tuning round 1 for level 33 screen 1: variants, each alone, 20 seeds.
import { level, withExit } from '../src/data/sections.js';
import { SHRINK_INTRO as S } from '../src/data/drafts/level33.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const plain = { ...S, blocks: S.blocks.map(({ shy, ...b }) => b) };
const V = {
  current: S,
  noShy: plain,
  noShrink: { ...S, shrink: undefined },
  min340: { ...S, shrink: { ...S.shrink, min: 340 } },
  noShyMin340: { ...plain, shrink: { ...S.shrink, min: 340 } }
};
const out = Object.entries(V).map(([n, scr]) => {
  const lv = level({ id: 33, title: n }, [withExit(scr, 825)]);
  let wins = 0;
  for (let s = 1; s <= 20; s++) if (playBot(lv, createHuman(33000 + s)).won) wins++;
  return `${n}: ${wins}/20`;
});
console.log(`::notice title=screen 1 variants::${out.join('%0A')}`);
