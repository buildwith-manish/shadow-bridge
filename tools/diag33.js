// Redesign of screens 1, 3, 4: each variant alone, against the tracker and 20 bot seeds.
import { level, withExit, block, screen } from '../src/data/sections.js';
import { SHRINK_INTRO as S1, MIRROR_BITER as S3, THREE_BITERS as S4 } from '../src/data/drafts/level33.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const plain1 = { ...screen('bridge', { gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28)] }), shrink: { min: 340, over: 220, lanterns: [480] } };
const bite = (s, f) => ({ ...s, traps: s.traps.map((t) => ({ ...t, ...f })) });
const b3 = (f) => bite(S3, { shut: 0.6, period: 2.4, bw: 60, ...f });
const V = {
  '3d': b3({ bx: 150 }),
  '3e': b3({ bx: 10 }),
  '3f': b3({ bx: 180, bw: 50 }),
  '3g': b3({ block: 1, bx: 50, bw: 60 }),
  '3h': b3({ at: 420 }),
  '3i': b3({ bw: 40, shut: 0.4 })
};
const out = Object.entries(V).map(([n, s]) => {
  const lv = level({ id: 33, title: n }, [withExit(s, 825)]);
  const g = runGame(lv, tracker(), { maxSeconds: 90 });
  let wins = 0; let deaths = 0;
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(33000 + i)); if (r.won) wins++; deaths += r.deaths; }
  return `${n}: tracker ${g.mode} d=${g.deaths} x=${Math.round(g.walker.x)} | bot ${wins}/20 mean ${(deaths / 20).toFixed(1)}`;
});
console.log(`::notice title=variants::${out.join('%0A')}`);
