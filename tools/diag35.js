// Temporary: are the level 35 draft screens beatable? node tools/diag35.js <name>. Each screen alone.
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level35.js';
import { tracker } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { playBot } from './bots/play.js';
import { ciSeed, makeCiBot } from './bots/ci-bots.js';
import { measureWindow } from './bots/window.js';
import { solveScreen } from './bots/solver.js';

const V = {
  breathe14: D.breathe(14), breathe18: D.breathe(18), breathe24: D.breathe(24),
  teeth60: D.teeth(60), teeth70: D.teeth(70), teeth90: D.teeth(90),
  sneeze70: D.sneezeScreen(70), sneeze50: D.sneezeScreen(50)
};
const name = process.argv[2];
const lv = level({ id: 35, title: 'v' }, [withExit(V[name], 825)]);
const solved = solveScreen(lv, 0).solved;
const w = measureWindow(lv, 0);
const g = runGame(lv, tracker(), { maxSeconds: 90 });
let lost = 0; const d = [];
for (let i = 0; i < 100; i++) { const r = playBot(lv, makeCiBot(80, ciSeed(35, 100000, i))); if (!r.won) lost++; d.push(r.deaths); }
const mean = d.reduce((a, b) => a + b, 0) / 100;
console.log(`::notice title=${name}::solved ${solved} | window ${!w.timed ? 'untimed' : w.unbounded ? 'unbounded' : w.widthMs} | tracker ${g.mode} | medium mean ${mean.toFixed(1)} lost ${lost}/100`);
