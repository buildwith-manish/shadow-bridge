// Run in Actions (probe.yml, mode "rates", levels="42.4,E42a"). Plays ONE screen alone with all three bots, 300 runs each
// (seeds of verify's 300-run reruns), and prints mean deaths and give-ups. Deaths add up over a level's screens, so levels
// are composed from these numbers. An item is "level.screen" or a candidate in tools/screen-cands.js; candidates are also
// checked for solvability with 10 units of finger slack and for their safe timing window. Changes nothing.
import { LEVELS } from '../src/data/levels.js';
import { validateLevel } from '../src/core/compile.js';
import { playBot } from './bots/play.js';
import { makeCiBot, ciSeed, REACTS } from './bots/ci-bots.js';
import { solveScreen } from './bots/solver.js';
import { measureWindow, measureTrapWindow } from './bots/window.js';
import { CANDS } from './screen-cands.js';
import { runGame } from '../src/core/run.js';
import { tracker, staticSolutionExists } from '../tests/helpers.js';
import { gameAtScreen } from '../src/core/game.js';
import { goClocks } from './bots/solver.js';
import { extras, replayScreen } from './bots/route.js';
import { searchScreen, SLICE_TICKS } from './bots/solver.js';

const name = process.argv[2];
const say = (title, text) => console.log(`::notice title=${title}::${text}`);
// "agree:47.5" or "agree:<candidate>": solver's "needs movement" against the one-light brute force of tests/bots.test.js
if (name.startsWith('agree:')) {
  const key = name.slice(6);
  const [l, k] = key.split('.').map(Number);
  const lv = CANDS[key] ? { id: CANDS[key].level, title: 'alone', screens: [{ ...CANDS[key].screen, exitX: CANDS[key].screen.exitX ?? 825 }] } : LEVELS.find((x) => x.id === l);
  const i = CANDS[key] ? 0 : k - 1;
  const res = solveScreen(lv, i, { quick: true, slackSteps: [] });
  const brute = goClocks(gameAtScreen(lv, i).level.screens[i]).some((t) => staticSolutionExists(lv, i, 4, t) !== null);
  say(`rates ${name}`, res.needsMovement === !brute ? `AGREE ${res.needsMovement}` : `DIFFER solver ${res.needsMovement} brute ${!brute}`);
  process.exit(0);
}
// "twin411": the screen of the second test in tests/twin-window.test.js, tried with the test's own one-light brute force
if (name === 'twin411') {
  const lv = { id: 910, title: 'twin still test', screens: [{ gap: { x0: 240, x1: 700 }, light: { x: 330, y: 100 },
    twinLight: { x: 660, y: 320 }, exitX: 825, blocks: [{ x: 280, y: 240, w: 130, h: 26 }, { x: 530, y: 240, w: 130, h: 26 }] }] };
  const zoned = { ...lv, screens: [{ ...lv.screens[0], zone: { x: 130, y: 26, w: 700, h: 130 } }] };
  const res = solveScreen(zoned, 0, { quick: true, slackSteps: [0] });
  say(`rates ${name}z`, `with the first test's zone: solved ${res.solved} needsMovement ${res.needsMovement}, one still light ${JSON.stringify(staticSolutionExists(zoned, 0))}`);
  say(`rates ${name}`, `one still light crosses at ${JSON.stringify(staticSolutionExists(lv, 0))}; errors ${JSON.stringify(validateLevel(lv))}`);
  process.exit(0);
}
// "twin410orig": the assertion of that test before 665817f (no shift): is there any route at all from the start spot?
if (name === 'twin410orig') {
  const biter = (block, bx, at) => ({ kind: 'biter', block, bx, bw: 60, at, warn: 0.6, shut: 0.6, period: 2.4 });
  const lv = { id: 909, title: 'twin window test', screens: [{ gap: { x0: 240, x1: 700 }, light: { x: 330, y: 100 },
    twinLight: { x: 660, y: 90 }, zone: { x: 130, y: 26, w: 700, h: 130 }, exitX: 825,
    blocks: [{ x: 280, y: 240, w: 130, h: 26 }, { x: 530, y: 240, w: 130, h: 26 }], traps: [biter(0, 0, 250), biter(1, 70, 420)] }] };
  const res = searchScreen(gameAtScreen(lv, 0), 0, 1, { speedFrac: 0.85 });
  const route = res.found ? { screen: 0, goClock: 1, slice: SLICE_TICKS, path: res.path, ...extras(res) } : null;
  const ok = route ? [-9, -4, -2, -1, 0, 1, 2, 4, 9].map((d) => `${d}:${replayScreen(lv, 0, route, { shift: d }).ok}`).join(' ') : '';
  say(`rates ${name}`, `found ${res.found} swaps ${JSON.stringify(res.swaps || [])} replay through step() ${ok}`);
  process.exit(0);
}
// "twin410": is the route that tests/twin-window.test.js says cannot exist a real one? Replayed through step().
if (name === 'twin410') {
  const biter = (block, bx, at) => ({ kind: 'biter', block, bx, bw: 60, at, warn: 0.6, shut: 0.6, period: 2.4 });
  const lv = { id: 909, title: 'twin window test', screens: [{ gap: { x0: 240, x1: 700 }, light: { x: 330, y: 100 },
    twinLight: { x: 660, y: 90 }, zone: { x: 130, y: 26, w: 700, h: 130 }, exitX: 825,
    blocks: [{ x: 280, y: 240, w: 130, h: 26 }, { x: 530, y: 240, w: 130, h: 26 }], traps: [biter(0, 0, 250), biter(1, 70, 420)] }] };
  const res = searchScreen(gameAtScreen(lv, 0), 0, 1, { speedFrac: 0.85, shift: 9 });
  const route = { screen: 0, goClock: 1, slice: SLICE_TICKS, path: res.path, ...extras(res) };
  const reps = res.found ? [-9, -4, 0, 4, 9].map((d) => `${d}:${replayScreen(lv, 0, route, { shift: d }).ok}`).join(' ') : '';
  say(`rates ${name}w`, `window ${JSON.stringify(measureTrapWindow(lv, 0))}`);
  say(`rates ${name}`, `found ${res.found} swaps ${JSON.stringify(res.swaps || [])} replay ${reps}`);
  process.exit(0);
}
// "T48": does the tracker of tests/core.test.js win level 48, and if not on which screen does it stop?
if (/^T\d+$/.test(name)) {
  const g = runGame(LEVELS.find((l) => l.id === Number(name.slice(1))), tracker(), { maxSeconds: 90 });
  console.log(`::notice title=rates ${name}::tracker ${g.mode === 'VICTORY' ? 'wins' : `FAILS on screen ${g.screen + 1} (${g.mode}, ${g.deaths} deaths)`}`);
  process.exit(0);
}
const cand = CANDS[name];
;
// "route:46.4": prove one screen of a level and print its saved-route row (for assembling tests/routes).
if (name.startsWith('route:')) {
  const [l, k] = name.slice(6).split('.').map(Number);
  const r = solveScreen(LEVELS.find((x) => x.id === l), k - 1);
  const { route, ...rest } = r;
  const row = { screen: rest.screen, id: rest.id, solved: rest.solved, slack: rest.slack, needsMovement: rest.needsMovement,
    ...(route ? { goClock: route.goClock, slice: route.slice, path: route.path, ...extras(route) } : {}) };
  console.log(`::notice title=rates ${name}::${JSON.stringify(row)}`);
  process.exit(0);
}
// "t:46.4" or "t:n1": the same tracker on one screen alone
if (name.startsWith('t:')) {
  const out = name.slice(2).split('+').map((n) => {
    const c = CANDS[n];
    const [l, k] = c ? [c.level, 1] : n.split('.').map(Number);
    const sc = c ? c.screen : LEVELS.find((x) => x.id === l).screens[k - 1];
    const g = runGame({ id: l, title: 'alone', screens: [{ ...sc, exitX: sc.exitX ?? 825 }] }, tracker(), { maxSeconds: 30 });
    return `${n}:${g.mode === 'VICTORY' ? `ok(${g.deaths})` : 'FAIL'}`;
  });
  console.log(`::notice title=rates ${name.slice(0, 20)}::${out.join(' ')}`);
  process.exit(0);
}
const whole = /^L\d+$/.test(name) || !!cand?.screens; // "L48": the whole level as shipped; a candidate may be a whole level
const [lid, sn] = cand ? [cand.level, 1] : whole ? [Number(name.slice(1)), 1] : name.split('.').map(Number);
const raw = cand ? cand.screen || cand.screens[0] : LEVELS.find((l) => l.id === lid).screens[sn - 1];
const one = cand?.screens ? { id: lid, title: 'variant', screens: cand.screens } : whole ? LEVELS.find((l) => l.id === lid) : { id: lid, title: 'alone', screens: [{ ...raw, exitX: raw.exitX ?? (raw.doorBehind ? 150 : 825) }] };
const errs = validateLevel(one);
if (errs.length) { say(`rates ${name}`, `INVALID ${errs.join('; ')}`); process.exit(0); }

// twin lamps: tests/bots.test.js wants the solver's "needs movement" to equal its one-light brute force
if (one.screens.length === 1 && one.screens[0].twinLight) {
  const res = solveScreen(one, 0, { quick: true, slackSteps: [10] });
  const brute = goClocks(gameAtScreen(one, 0).level.screens[0]).some((t) => staticSolutionExists(one, 0, 4, t) !== null);
  say(`twin ${name}`, `solved ${res.solved} needsMovement ${res.needsMovement} brute ${!brute} ${res.needsMovement === !brute ? 'AGREE' : 'DIFFER'}`);
}

const N = cand?.quick && !cand.screens ? 20 : 100; // per seed range; three ranges
const out = REACTS.map((r) => {
  const d = [];
  let gave = 0;
  for (const seed of [200000, 300000, 400000]) {
    for (let i = 0; i < N; i++) {
      const res = playBot(one, makeCiBot(r, ciSeed(lid, seed + (sn - 1) * 7919, i)));
      d.push(res.deaths);
      if (!res.won) gave++;
    }
  }
  d.sort((a, b) => a - b);
  return `${r}:mean ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2)} med ${d[Math.floor(d.length / 2)]} gave ${gave}`;
});
say(`rates ${name}`, out.join(' | '));

if (cand && !cand.quick && !cand.screens) {
  const res = solveScreen(one, 0, { quick: true, slackSteps: [10] });
  const t0 = Date.now();
  const win = res.solved ? measureWindow(one, 0) : { timed: false };
  say(`check ${name}`, `slack10 ${res.solved ? 'ok' : 'NO'} window ${win.timed ? (win.unbounded ? 'unbounded' : win.widthMs) : 'none'} (${Math.round((Date.now() - t0) / 1000)} s)`);
}
