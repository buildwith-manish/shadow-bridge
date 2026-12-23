// Usage: node tools/solve-check.js --level N [--out DIR]
// Is the level beatable? Writes DIR/solve-N.json and exits 1 when it is not.
//  1. The saved route (tests/routes/level-N.json) is used when it was proven for this exact level data (hash match):
//     every screen and then the whole level are replayed through the real step(), 0 deaths required.
//  2. When there is no route, or the level changed since it was saved, the full solver runs for this level (slow: minutes).
//     Unsolved = fail. Nothing is written to tests/routes here: regenerate and commit routes with `npm run solve`.
// Nothing is loosened: the replay is the same one `npm test` and the report use.
import fs from 'node:fs';
import path from 'node:path';
import { loadLevels } from './ci/layout.js';
import { levelHash } from './bots/hash.js';
import { loadRoutes, routesOf } from './bots/routes-io.js';
import { replayLevel, replayScreen } from './bots/route.js';
import { solveLevel } from './bots/solver.js';

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i < 0 ? d : process.argv[i + 1];
};
const level = Number(arg('--level', 0));
const out = arg('--out', '');
if (!Number.isInteger(level) || level < 1) {
  console.error('usage: node tools/solve-check.js --level N [--out DIR]');
  process.exit(2);
}

const all = await loadLevels();
const lv = all.find((l) => l.id === level);
if (!lv) {
  console.error(`level ${level} not found`);
  process.exit(2);
}
const def = lv.def;
const t0 = Date.now();
const res = { level, dev: lv.dev, title: lv.title, screens: [], solved: false, source: '', routesStale: false, seconds: 0 };

function fromSaved() {
  const saved = loadRoutes(level);
  if (!saved) return { why: 'no saved route' };
  if (saved.levelHash !== levelHash(def)) return { why: 'saved route is for older level data', stale: true };
  if (saved.screens.length !== def.screens.length || !saved.screens.every((s) => s.solved)) return { why: 'saved route does not cover every screen' };
  const routes = routesOf(saved);
  const perScreen = def.screens.map((_, i) => {
    const r = routes.find((x) => x.screen === i);
    const rep = r ? replayScreen(def, i, r) : { ok: false };
    return { screen: i + 1, solved: rep.ok, slack: saved.screens[i].slack, needsMovement: saved.screens[i].needsMovement };
  });
  const whole = replayLevel(def, routes);
  const solved = perScreen.every((s) => s.solved) && whole.mode === 'VICTORY' && whole.deaths === 0;
  return { solved, perScreen, routeSeconds: Math.round(whole.time * 10) / 10 };
}

const saved = fromSaved();
if (saved.perScreen && saved.solved) {
  res.source = 'saved route, replayed through step()';
  res.solved = true;
  res.screens = saved.perScreen;
  res.routeSeconds = saved.routeSeconds;
  console.log(`level ${level} "${lv.title}": SOLVED by replaying the saved route (${saved.routeSeconds} s, 0 deaths, every screen and the whole level)`);
} else {
  res.routesStale = !!saved.stale || (saved.perScreen && !saved.solved);
  console.log(`level ${level} "${lv.title}": ${saved.why || 'saved route failed its replay'}, running the full solver`);
  const sol = solveLevel(def, { log: (m) => console.log(m) });
  res.source = 'full solver';
  res.solved = sol.solved;
  res.screens = sol.screens.map((s) => ({ screen: s.screen + 1, solved: s.solved, slack: s.slack, needsMovement: s.needsMovement }));
  console.log(`level ${level}: ${sol.solved ? 'SOLVED' : 'UNSOLVABLE'} by the full solver${res.routesStale ? ' (the saved route is stale: run npm run solve and commit tests/routes)' : ''}`);
}
for (const s of res.screens) console.log(`  screen ${s.screen}: ${s.solved ? 'ok' : 'NOT SOLVED'}  slack ${s.slack}${s.needsMovement ? '  needs a moving light' : ''}`);
res.seconds = Math.round((Date.now() - t0) / 100) / 10;

if (out) {
  fs.mkdirSync(path.resolve(out), { recursive: true });
  fs.writeFileSync(path.join(path.resolve(out), `solve-${level}.json`), JSON.stringify(res) + '\n');
}
process.exit(res.solved ? 0 : 1);
