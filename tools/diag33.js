// Redesign of screens 1, 3, 4: each variant alone, against the tracker and 20 bot seeds.
import { level, withExit, block, screen } from '../src/data/sections.js';
import { SHRINK_INTRO as S1, MIRROR_BITER as S3, THREE_BITERS as S4 } from '../src/data/drafts/level33.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const plain1 = { ...screen('bridge', { gap: [280, 680], light: [430, 70], blocks: [block(340, 250, 280, 28)] }), shrink: { min: 340, over: 220, lanterns: [480] } };
const bite = (s, f) => ({ ...s, traps: s.traps.map((t) => ({ ...t, ...f })) });
const V = {
  '1a': plain1,
  '1b': { ...plain1, shrink: { min: 380, over: 220, lanterns: [480] } },
  '1c': { ...plain1, blocks: [block(320, 250, 220, 28), { ...block(540, 250, 130, 26), shy: {} }] },
  '3a': { ...S3, traps: [] },
  '3b': bite(S3, { shut: 0.6, period: 2.4, bw: 60 }),
  '3c': { ...bite(S3, { shut: 0.6, period: 2.4, bw: 60 }), zone: { x: 300, y: 26, w: 420, h: 128 } },
  '4a': { ...S4, gap: S4.gap, traps: S4.traps.slice(0, 2) },
  '4b': bite(S4, { shut: 0.5, period: 2.4, bw: 50 }),
  '4c': screen('bridge', { gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
    blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)],
    traps: [[0, 70, 250], [1, 80, 400]].map(([b, bx, at]) => ({ kind: 'biter', block: b, bx, bw: 100, at, warn: 0.6, shut: 0.9, period: 1.7 })) })
};
const out = Object.entries(V).map(([n, s]) => {
  const lv = level({ id: 33, title: n }, [withExit(s, 825)]);
  const g = runGame(lv, tracker(), { maxSeconds: 90 });
  let wins = 0; let deaths = 0;
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(33000 + i)); if (r.won) wins++; deaths += r.deaths; }
  return `${n}: tracker ${g.mode} d=${g.deaths} x=${Math.round(g.walker.x)} | bot ${wins}/20 mean ${(deaths / 20).toFixed(1)}`;
});
console.log(`::notice title=variants::${out.join('%0A')}`);
