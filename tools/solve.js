// Usage: node tools/solve.js [levelId ...] [--quick]
// Proves each screen with the solver bot and saves the winning routes to tests/routes/.
import { ALL_LEVELS_FOR_TOOLS } from './levels.js';
import { solveLevel } from './bots/solver.js';
import { saveRoutes } from './bots/routes-io.js';

const args = process.argv.slice(2);
const quick = args.includes('--quick');
const ids = args.filter((a) => /^\d+$/.test(a)).map(Number);
const levels = ALL_LEVELS_FOR_TOOLS.filter((l) => !ids.length || ids.includes(l.id));

for (const lv of levels) {
  const t0 = Date.now();
  console.log(`level ${lv.id} "${lv.title}" (${lv.screens.length} screens)`);
  const res = solveLevel(lv, { quick, log: (m) => console.log(m) });
  saveRoutes(lv, res);
  const sum = res.screens.map((s) => (s.solved ? `ok(slack ${s.slack}${s.needsMovement ? ', moves' : ''})` : 'NOT SOLVED')).join(' | ');
  console.log(`  -> ${res.solved ? 'SOLVED' : 'UNSOLVED'}: ${sum}  [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
  if (!res.solved) process.exitCode = 1;
}
