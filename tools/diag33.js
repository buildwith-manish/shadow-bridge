// Screen 4 variants (solver vs brute force), then the whole level with each.
import { level, withExit } from '../src/data/sections.js';
import * as D from '../src/data/drafts/level33.js';
import { tracker, staticSolutionExists } from '../tests/helpers.js';
import { runGame } from '../src/core/run.js';
import { gameAtScreen } from '../src/core/game.js';
import { solveScreen, goClocks } from './bots/solver.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';

const bite = (f) => ({ ...D.THREE_BITERS, traps: D.THREE_BITERS.traps.map((t) => ({ ...t, ...f })) });
const V = { '4b': D.THREE_BITERS, '4d': bite({ shut: 0.7, period: 2.2, bw: 60 }), '4e': bite({ shut: 0.5, period: 2.4, bw: 90 }) };
const out = Object.entries(V).map(([n, s4]) => {
  const one = level({ id: 33, title: n }, [withExit(s4, 825)]);
  const clocks = goClocks(gameAtScreen(one, 0).level.screens[0]);
  const brute = clocks.some((t) => staticSolutionExists(one, 0, 4, t) !== null);
  const sol = solveScreen(one, 0);
  const lv = level({ id: 33, title: n }, [D.SHRINK_INTRO, D.DOZE, D.MIRROR_BITER, withExit(s4, 825)]);
  const g = runGame(lv, tracker(), { maxSeconds: 90 });
  let wins = 0; let deaths = 0;
  for (let i = 1; i <= 20; i++) { const r = playBot(lv, createHuman(33000 + i)); if (r.won) wins++; deaths += r.deaths; }
  return `${n}: needsMove ${sol.needsMovement} still-spot ${brute} | tracker ${g.mode} screen ${g.checkpoint + 1} x=${Math.round(g.walker.x)} | bot ${wins}/20 mean ${(deaths / 20).toFixed(1)}`;
});
console.log(`::notice title=screen 4 and whole level::${out.join('%0A')}`);
