// Level 34 retune: harder variants, measured against level 33 as the yardstick.
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level34.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const mod = (s, f) => ({ ...s, traps: s.traps.map((t) => ({ ...t, ...f })) });
const run = (n, lv) => {
  const g = runGame(lv, tracker(), { maxSeconds: 120 });
  const d = []; let wins = 0; const at = {};
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(34000 + i), { maxSeconds: 300 }); if (r.won) wins++; else at[r.stuckScreen ?? r.furthest] = (at[r.stuckScreen ?? r.furthest] || 0) + 1; d.push(r.deaths); }
  d.sort((a, b) => a - b);
  return `${n}: tracker ${g.mode} | ${wins}/20 median ${(d[9] + d[10]) / 2} lost@${JSON.stringify(at)}`;
};
const whole = (c, s, p) => level({ id: 34, title: 'v' }, [D.YAWN, c, s, withExit(p, 825)]);
const w = (s, bw) => mod(s, { bw });
const fade = (s, min) => ({ ...s, shrink: { min, over: 220, lanterns: [480] } });
const out = [];
for (const [n, min, bw] of [['360 w150', 360, 150], ['360 w170', 360, 170], ['350 w140', 350, 140], ['350 w160', 350, 160], ['345 w130', 345, 130]]) {
  out.push(run(n, level({ id: 34, title: 'v' }, [fade(D.YAWN, min), fade(D.CARRY, min), w(D.SPIT, Math.min(bw, 120)), withExit(w(D.PLAIN, bw), 825)])));
}
console.log(`::notice title=level 34 retune::${out.join('%0A')}`);
