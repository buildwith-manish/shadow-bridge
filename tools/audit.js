// Run in Actions (probe.yml, mode "audit"): node tools/audit.js 7
// Read-only facts per screen: can a still light win, does doing nothing win after any wait, which blocks
// are needed, does each ghost or faller change the answer, and how often the bots give up on the screen.
import { LEVELS } from '../src/data/levels.js';
import { runGame } from '../src/core/run.js';
import { level, withExit } from '../src/data/sections.js';
import { staticSolutionExists } from '../tests/helpers.js';
import { solveScreen } from './bots/solver.js';
import { playBot } from './bots/play.js';
import { makeCiBot, REACTS } from './bots/ci-bots.js';

const lid = Number(process.argv[2]);
const lv = LEVELS.find((l) => l.id === lid);
const wrap = (s) => level({ id: lid, title: 'audit' }, [s.exitX != null ? s : withExit(s, 825)]);
const solvable = (s) => solveScreen(wrap(s), 0, { slackSteps: [30], quick: false }).solved;
const still = (s) => staticSolutionExists(wrap(s), 0, 8) || staticSolutionExists(wrap(s), 0, 4);

lv.screens.forEach((s, i) => {
  const def = wrap(s);
  const idle = [];
  for (const wait of [0, 1, 2, 3.2, 4, 6, 9]) {
    const hold = (g) => (g.mode === 'READY' && g.clock >= wait ? { go: true } : {});
    if (runGame(def, hold, { maxSeconds: 30 }).mode === 'VICTORY') idle.push(wait);
  }
  const traps = s.traps || [];
  // finger slack and moving-light need, solved fresh on the real screen of the real level
  const real = solveScreen(lv, i);
  const needed = s.blocks.map((_, b) => !solvable({ ...s, traps: [...traps, { kind: 'ghost', block: b }] }));
  const tricks = traps.map((t, k) => {
    const without = { ...s, traps: traps.filter((_, j) => j !== k) };
    return `${t.kind}@block${t.block + 1}: still light without it=${!!still(without)}`;
  });
  const stuck = REACTS.map((r) => {
    let n = 0;
    let deaths = 0;
    for (let k = 0; k < 300; k++) {
      const res = playBot(def, makeCiBot(r, 500000 + lid * 1000 + k));
      if (res.stuck) n++;
      deaths += res.deaths;
    }
    return `${r}ms stuck ${n}/300 mean ${(deaths / 300).toFixed(2)}`;
  });
  console.log(`::notice title=${lid}.${i + 1}::solved=${real.solved} slack=${real.slack} needsMovement=${real.needsMovement} still=${!!still(s)} idleWinsAfter=[${idle}] needed=[${needed}] ${tricks.join('; ')} | ${stuck.join('; ')}`);
});
