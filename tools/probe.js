// Diagnostics for level work, run in Actions (.github/workflows/probe.yml). Prints one annotation per level.
//   node tools/probe.js track 2,3,5    where the greedy tracker of tests/helpers.js falls
//   node tools/probe.js giveup 2       which verify 300-run seeds give up, and on which screen
//   node tools/probe.js design L2s2    seeded search for a layout that needs a moving light and is
//                                      solvable with 30 units of finger slack, well formed, and won by
//                                      the human-like bot in at least 18 of 20 seeded attempts, and (trap
//                                      screens) has the safe timing window verify asks for. It never looks
//                                      at death counts.
import { LEVELS } from '../src/data/levels.js';
import { clampLight, createGame, drainEvents, step } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { playBot } from './bots/play.js';
import { createHuman } from './bots/human.js';
import { ciSeed, makeCiBot, REACTS } from './bots/ci-bots.js';
import { CONFIG } from '../src/config.js';
import { tracker, staticSolutionExists } from '../tests/helpers.js';
import { solveScreen } from './bots/solver.js';
import { makeRng } from './bots/rng.js';
import { measureTrapWindow } from './bots/window.js';
import { runGame } from '../src/core/run.js';
import { block, faller, level, runner, screen, withExit } from '../src/data/sections.js';

const [mode = 'track', list = '1,2,3,4,5'] = process.argv.slice(2);
if (mode === 'c6') { // chapter 6 layout search for levels 28-30
  await import('./c6search.js');
  process.exit(0);
}

const ids = list.split(',').map(Number);
const MAX_CANDIDATES = 1500;
const BUDGET_MS = 12 * 60 * 1000;
const say = (title, lines) => console.log(`::notice title=${title}::${lines.join('%0A')}`);
const n = (v) => Math.round(v);

if (mode === 'windows') {
  // Chapter 3 diagnostic: the safe timing window of single screens, one annotation each. List entries are
  // "13" (every screen of level 13) or "13.2" (screen 2 only). Same tool and rules as tools/windows.js.
  const { measureWindow, hazardsOf } = await import('./bots/window.js');
  // PATCH = [{ "name": "B", field: value }] (the workflow's seed input): measure each candidate, which replaces those
  // top-level fields of the listed screen ("50.1"). Nothing in src/ changes. Empty = measure the screens as they are.
  const cands = process.env.PATCH?.startsWith('[') ? JSON.parse(process.env.PATCH) : [{}];
  for (const item of list.split(',')) for (const { name = '', ...fields } of cands) {
    const [lid, sn] = item.split('.').map(Number);
    const found = LEVELS.find((l) => l.id === lid);
    const lv = { ...found, screens: found.screens.map((s, k) => (k === sn - 1 ? { ...s, ...fields } : s)) };
    if (Object.keys(fields).length) {
      const bad = validateLevel(lv);
      if (Array.isArray(bad) && bad.length) { say(`windows ${lid}.${sn} ${name}`, ['invalid', ...bad.map(String)]); continue; }
    }
    for (let i = 0; i < lv.screens.length; i++) {
      const sc = lv.screens[i];
      if (sn && sn !== i + 1) continue;
      const t0 = Date.now();
      const m = measureWindow(lv, i);
      const h = hazardsOf(sc).kinds.join('+') || 'none';
      const w = !m.timed ? 'no timed hazard' : m.unbounded ? 'unbounded' : `${m.widthMs} ms (${m.feasible}/${m.samples} GO clocks work, period ${m.periodS} s, runs ${JSON.stringify(m.runs)})`;
      const diag = [];
      if (m.timed && !m.unbounded && m.widthMs === 0) { // why: for each finger shift, did the search fail or the replay?
        const { searchScreen, SLICE_TICKS } = await import('./bots/solver.js');
        const { extras, replayScreen } = await import('./bots/route.js');
        const { gameAtScreen } = await import('../src/core/game.js');
        const base = gameAtScreen(lv, i);
        for (const ms of [0, 20, 60, 150, 300]) {
          const shift = Math.round(ms / 2000 / CONFIG.DT);
          const res = searchScreen(base, i, 1.0, { shift, speedFrac: 0.85 });
          if (!res.found) { diag.push(`${ms} ms: search found nothing`); continue; }
          const route = { screen: i, goClock: res.goClock, slice: SLICE_TICKS, path: res.path, ...extras(res) };
          const reps = [-shift, 0, shift].map((d) => { const r = replayScreen(lv, i, route, { shift: d }); return `${d}:${r.ok ? 'ok' : r.reason + '@' + Math.round(r.x || 0)}`; });
          diag.push(`${ms} ms: route found, replays ${reps.join(' ')}`);
        }
      }
      say(`windows ${lid}.${i + 1} ${name}`, [`hazards ${h}`, `window ${w}`, `took ${Math.round((Date.now() - t0) / 1000)} s`, ...diag]);
    }
  }
  process.exit(0);
}

if (mode === 'mothwin') {
  // Chapter 5 diagnostic: why a moth screen's safe timing window is short. Items are "21.1" (screen 1 of level 21). For the first
  // GO clocks the solver models and for each finger slack the window tool tries, the route's first cell, its shakes, and the
  // replay through step() with the finger 0, 9 and 18 ticks (0.075 s / 0.15 s) early (+) and late (-): ok, or what killed it and where.
  const { searchScreen, goClocks, SLICE_TICKS } = await import('./bots/solver.js');
  const { extras, replayScreen } = await import('./bots/route.js');
  const { gameAtScreen } = await import('../src/core/game.js');
  const { WINDOW_SLACK } = await import('./bots/window.js');
  for (const item of list.split(',')) {
    const [lid, sn] = item.split('.').map(Number);
    const lv = LEVELS.find((l) => l.id === lid);
    const i = sn - 1;
    const base = gameAtScreen(lv, i);
    const clocks = goClocks(base.level.screens[i]);
    const lines = [`go clocks ${clocks.join(' ')}`];
    for (const start of clocks.slice(0, 3)) {
      for (const r of [WINDOW_SLACK, 20, 10, 0]) {
        const res = searchScreen(base, i, start, { r, speedFrac: 0.85 });
        if (!res.found) { lines.push(`clock ${start} r${r}: no route`); continue; }
        const route = { screen: i, goClock: res.goClock, slice: SLICE_TICKS, path: res.path, ...extras(res) };
        const out = [-18, -9, 0, 9, 18].map((d) => { const q = replayScreen(lv, i, route, { shift: d }); return `${d}:${q.ok ? 'ok' : `${q.reason}@${Math.round(q.x || 0)}`}`; });
        lines.push(`clock ${start} r${r}: go ${res.goClock} shakes ${JSON.stringify(res.shakes)} first ${JSON.stringify(res.path[0])} last ${JSON.stringify(res.path[res.path.length - 1])} | ${out.join(' ')}`);
      }
    }
    say(`mothwin ${item}`, lines);
  }
}

if (mode === 'mothtrace') {
  // Chapter 5 diagnostic: what kills the medium bot on one screen. Items are "22.3". Variants: the bot as it is, one that
  // always shakes, one that always lets go, and the screen without its moths. Each life is classed by what the moth was
  // doing when the walker fell. Changes nothing in src/.
  const { gameAtScreen } = await import('../src/core/game.js');
  const RUNS = 40;
  for (const item of list.split(',')) {
    const [lid, sn] = item.split('.').map(Number);
    const lv = LEVELS.find((l) => l.id === lid);
    const i = sn - 1;
    const bare = { ...lv, screens: lv.screens.map((s, j) => (j === i ? { ...s, moths: [] } : s)) };
    const lines = [];
    for (const [name, def, forced] of [['bot', lv, null], ['always shake', lv, 'letgo'], ['always let go', lv, 'shake'], ['no moth', bare, null]]) {
      let cleared = 0;
      let deaths = 0;
      const why = {};
      for (let k = 0; k < RUNS; k++) {
        const bot = makeCiBot(80, ciSeed(lid, 0, k));
        if (forced) bot.memory.mothFail.get = () => forced; // the bot does the other thing from what "failed"
        const g = gameAtScreen(def, i);
        let seen = false;
        let came = false;
        let d = 0;
        for (let t = 0; t < 120 * 600 && g.checkpoint === i && g.mode !== 'VICTORY' && d < 30; t++) {
          const held = g.mothHeld;
          step(g, bot.act(g));
          seen = seen || g.moths.some((m) => m.warned);
          came = came || g.mothHeld;
          const evs = drainEvents(g);
          if (evs.length) bot.onEvents(evs, g);
          for (const e of evs) {
            if (e.type !== 'fall') continue;
            d++;
            const when = held ? 'moth on light' : came ? 'after moth left' : seen ? 'moth flying in' : 'before moth';
            const key = `${when} x${Math.round((e.x - i * CONFIG.SCREEN_W) / 40) * 40}`;
            why[key] = (why[key] || 0) + 1;
            seen = false;
            came = false;
          }
        }
        if (g.checkpoint > i || g.mode === 'VICTORY') cleared++;
        deaths += d;
      }
      const top = Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}: ${v}`).join(', ');
      lines.push(`${name}: cleared ${cleared}/${RUNS}, mean deaths ${(deaths / RUNS).toFixed(1)} | ${top}`);
    }
    say(`mothtrace ${item}`, lines);
  }
  process.exit(0);
}

if (mode === 'mothtune') {
  // Chapter 5 diagnostic: score candidate versions of one screen before a tuning round. LEVELS = "21.1"; PATCH =
  // {"21.1": [ {field: value, ...}, ... ]} (each candidate replaces those top-level fields of the raw screen; candidate 0 is
  // the screen as it is). Reports the medium bot's deaths on the screen alone and every screen rule. Changes nothing.
  const { gameAtScreen } = await import('../src/core/game.js');
  const { measureWindow } = await import('./bots/window.js');
  const { runGame } = await import('../src/core/run.js');
  const { tracker } = await import('../tests/helpers.js');
  const patch = JSON.parse(process.env.PATCH?.startsWith('{') ? process.env.PATCH : '{}');
  for (const item of list.split(',')) {
    const [lid, sn] = item.split('.').map(Number);
    const lv = LEVELS.find((l) => l.id === lid);
    const i = sn - 1;
    const variants = [{}, ...(patch[item] || [])];
    for (let v = 0; v < variants.length; v++) {
      const def = { ...lv, screens: lv.screens.map((s, j) => (j === i ? { ...s, ...variants[v] } : s)) };
      const bad = validateLevel(def);
      if (bad.length) { say(`tune ${item} v${v}`, [`invalid: ${bad.join('; ')}`]); continue; }
      const parts = [`tracker(test 115) ${runGame(def, tracker(), { maxSeconds: 90 }).mode}`];
      const alone = def.screens[i].exitX != null ? def.screens[i] : withExit(def.screens[i], 825);
      parts.push(`tracker-alone ${runGame(level({ id: lid, title: 'alone' }, [alone]), tracker(), { maxSeconds: 30 }).mode}`);
      for (const [react, runs] of [[30, 200], [80, 200], [250, 200]]) {
        const d = [];
        let cleared = 0;
        for (let k = 0; k < runs; k++) {
          const bot = makeCiBot(react, ciSeed(lid, 0, k));
          const g = gameAtScreen(def, i);
          const d0 = g.deaths;
          for (let t = 0; t < 120 * 600 && g.checkpoint === i && g.mode !== 'VICTORY' && g.deaths - d0 < 30; t++) {
            step(g, bot.act(g));
            const evs = drainEvents(g);
            if (evs.length) bot.onEvents(evs, g);
          }
          if (g.checkpoint > i || g.mode === 'VICTORY') cleared++;
          d.push(g.deaths - d0);
        }
        d.sort((a, b) => a - b);
        parts.push(`${react}ms mean ${(d.reduce((a, b) => a + b, 0) / runs).toFixed(2)} median ${d[Math.floor(runs / 2)]} clear ${Math.round((100 * cleared) / runs)}%`);
      }
      let human = 0; // the test-38 bot (200-300 ms) on this screen alone, same death cap as playBot
      for (let k = 1; k <= 20; k++) {
        const bot = createHuman(lid * 1000 + k);
        const g = gameAtScreen(def, i);
        const d0 = g.deaths;
        for (let t = 0; t < 120 * 600 && g.checkpoint === i && g.mode !== 'VICTORY' && g.deaths - d0 < 30; t++) {
          step(g, bot.act(g));
          const evs = drainEvents(g);
          if (evs.length && bot.onEvents) bot.onEvents(evs, g);
        }
        if (g.checkpoint > i || g.mode === 'VICTORY') human++;
      }
      parts.push(`human ${human}/20`);
      const res = solveScreen(def, i, { slackSteps: [0, 10, 20, 30], quick: true });
      const still = staticSolutionExists(def, i, 4) !== null;
      const w = res.solved ? measureWindow(def, i) : null;
      parts.push(`solved ${res.solved} slack ${res.slack} needsMove ${res.needsMovement} stillWins ${still}`);
      parts.push(`window ${!w || !w.timed ? 'n/a' : w.unbounded ? 'unbounded' : w.widthMs}`);
      say(`tune ${item} v${v}`, [`${JSON.stringify(variants[v])}`, ...parts]);
    }
  }
  process.exit(0);
}

if (mode === 'mothlevel') {
  // Chapter 5 diagnostic: a whole level with candidate screens, against every rule the final run and the tests apply.
  // LEVELS = "21,22"; PATCH = {"21": {"3": {field: value}}} (screen number -> replaced top-level fields).
  const { gameAtScreen } = await import('../src/core/game.js');
  const { measureWindow } = await import('./bots/window.js');
  const { lazyFollow, lazyStill } = await import('./bots/lazy.js');
  const { goClocks } = await import('./bots/solver.js');
  const { runGame } = await import('../src/core/run.js');
  const { tracker } = await import('../tests/helpers.js');
  const patch = JSON.parse(process.env.PATCH?.startsWith('{') ? process.env.PATCH : '{}');
  for (const id of ids) {
    const lv = LEVELS.find((l) => l.id === id);
    const def = { ...lv, screens: lv.screens.map((s, i) => ({ ...s, ...(patch[id]?.[i + 1] || {}) })) };
    const bad = validateLevel(def);
    if (bad.length) { say(`level ${id}`, [`invalid: ${bad.join('; ')}`]); continue; }
    const lines = [];
    for (const [react, runs] of [[30, 300], [80, 300], [250, 300]]) {
      const d = [];
      let won = 0;
      const by = def.screens.map(() => 0);
      for (let k = 0; k < runs; k++) {
        const res = playBot(def, makeCiBot(react, ciSeed(id, 200000, k)));
        d.push(res.deaths);
        won += res.won ? 1 : 0;
        res.deathsByScreen.forEach((v, i) => { by[i] += v || 0; });
      }
      d.sort((a, b) => a - b);
      lines.push(`${react}ms mean ${(d.reduce((a, b) => a + b, 0) / runs).toFixed(2)} median ${d[Math.floor(runs / 2)]} giveup ${(100 - (100 * won) / runs).toFixed(2)}% by screen ${by.map((v) => (v / runs).toFixed(2)).join(' ')}`);
    }
    const t = runGame(def, tracker(), { maxSeconds: 90 });
    lines.push(`tracker(test 115) ${t.mode} at screen ${t.checkpoint + 1}`);
    let wins = 0;
    for (let k = 1; k <= 20; k++) if (playBot(def, createHuman(id * 1000 + k)).won) wins++;
    lines.push(`test-38 ${wins}/20`);
    lines.push(`lazy wins ${[lazyStill, lazyFollow].filter((mk) => playBot(def, mk(), { deathCapPerScreen: 10, maxSeconds: 300 }).won).length}`);
    say(`level ${id} bots`, lines);
    const rules = [];
    for (let i = 0; i < def.screens.length; i++) {
      const res = solveScreen(def, i);
      const brute = goClocks(gameAtScreen(def, i).level.screens[i]).some((t) => staticSolutionExists(def, i, 4, t) !== null);
      const w = measureWindow(def, i);
      rules.push(`s${i + 1} solved ${res.solved} slack ${res.slack} needsMove ${res.needsMovement} brute ${brute}${res.needsMovement === brute ? ' MISMATCH' : ''} window ${!w.timed ? 'n/a' : w.unbounded ? 'unbounded' : w.widthMs}`);
      say(`level ${id} s${i + 1}`, [rules[rules.length - 1]]);
    }
  }
  process.exit(0);
}

if (mode === 'diag') {
  // Chapter 3 diagnostic: "13.2:150" = screen 2 of level 13 at a 150 ms finger shift. Prints the route (light every
  // 0.25 s), then replays it at -shift, 0, +shift and says what is under the walker when it falls.
  const { searchScreen, SLICE_TICKS } = await import('./bots/solver.js');
  const { extras, routeController } = await import('./bots/route.js');
  const { gameAtScreen } = await import('../src/core/game.js');
  const { lampLit } = await import('../src/core/lamp.js');
  for (const item of list.split(',')) {
    const [sc, ms = '150'] = item.split(':');
    const [lid, sn] = sc.split('.').map(Number);
    const lv = LEVELS.find((l) => l.id === lid);
    const i = sn - 1;
    const shift = Math.round(Number(ms) / 2000 / CONFIG.DT);
    const base = gameAtScreen(lv, i);
    const res = searchScreen(base, i, 1.0, { shift, speedFrac: 0.85 });
    const lines = [`search at ${ms} ms (shift ${shift} ticks): ${res.found ? 'found' : 'NOT found'}`];
    if (!res.found) { say(`diag ${item}`, lines); continue; }
    const route = { screen: i, goClock: res.goClock, slice: SLICE_TICKS, path: res.path, ...extras(res) };
    lines.push('path every 0.25 s: ' + res.path.filter((_, k) => k % 10 === 0).map((p) => `${n(p[0])},${n(p[1])}`).join(' '));
    for (const d of [-shift, 0, shift]) {
      const g = gameAtScreen(lv, i);
      const ctl = routeController([route], { shift: d });
      let out = 'ok';
      for (let t = 0; t < 120 * 30; t++) {
        step(g, ctl(g));
        if (g.mode === 'FALLING') {
          const x = g.walker.x;
          const sl = g.blocks.map((b, j) => (b.off ? `b${j}off${n(b.off)}` : '')).filter(Boolean).join(',');
          const lamps = (g.blocks.lamps || []).map((L) => `L${L.i}${L.on ? 'on' : 'off'}${lampLit(L, g.blocks, x) ? ' LIT' : ''}@${n(L.x)}`).join(' ');
          out = `died tick ${t} walker ${n(x - i * 960)} light ${n(g.light.lx)},${n(g.light.ly)} ${sl} ${lamps}`;
          break;
        }
        if (g.checkpoint > i || g.mode === 'VICTORY') break;
      }
      lines.push(`replay shift ${d}: ${out}`);
    }
    say(`diag ${item}`, lines);
  }
  process.exit(0);
}

if (mode === 'giveup') {
  // Optional PATCH='{"1.blocks.1.y":242}' tries one hand edit (screen index first) without changing src/.
  const patch = Object.entries(JSON.parse(process.env.PATCH?.startsWith('{') ? process.env.PATCH : '{}'));
  for (const lv of LEVELS.filter((l) => ids.includes(l.id))) {
    for (const [path, v] of patch) {
      const keys = path.split('.');
      const last = keys.pop();
      const obj = keys.reduce((o, k) => o[k], lv.screens);
      if (!(last in obj)) throw new Error(`no such field ${path}`);
      obj[last] = v;
    }
    const lines = [];
    for (const r of REACTS) {
      for (const base of [200000, 300000, 400000]) {
        for (let i = 0; i < 100; i++) {
          const seed = ciSeed(lv.id, base, i);
          const bot = makeCiBot(r, seed);
          const inner = bot.onEvents;
          const falls = [];
          bot.onEvents = (evs, g) => {
            inner(evs, g);
            for (const e of evs) {
              if (e.type === 'fall') falls.push(`${e.screen + 1}:${n(e.x - e.screen * 960)}@L${n(g.light.lx - e.screen * 960)},${n(g.light.ly)}`);
            }
          };
          const res = playBot(lv, bot);
          if (res.stuck) lines.push(`${r}ms seed ${seed} stuck on screen ${res.stuckScreen + 1}, deaths by screen ${res.deathsByScreen.join('/')}, falls ${falls.join(' ')}`);
        }
      }
    }
    say(`giveup L${lv.id}`, [`${lines.length} give-ups in ${REACTS.length * 300} runs, patch ${JSON.stringify(patch)}`, ...lines]);
  }
}

if (mode === 'track') {
  for (const lv of LEVELS.filter((l) => ids.includes(l.id))) {
    const g = createGame(lv);
    const ctl = tracker();
    const out = [];
    let hist = [];
    for (let i = 0; i < 40 * 120 && g.mode !== 'VICTORY' && g.deaths < 2; i++) {
      const inp = ctl(g);
      step(g, inp);
      if (g.mode === 'WALKING' && g.tick % 8 === 0) {
        const t = inp.target;
        hist.push(`x${n(g.walker.x - g.screen * CONFIG.SCREEN_W)} L${n(g.light.lx)},${n(g.light.ly)}>${t ? `${n(t.x)},${n(t.y)}` : 'none'}`);
        hist = hist.slice(-10);
      }
      for (const e of drainEvents(g)) {
        if (e.type === 'fall') { out.push(`FALL screen ${e.screen + 1} x=${n(e.x - e.screen * CONFIG.SCREEN_W)} :: ${hist.join(' | ')}`); hist = []; }
        if (e.type === 'checkpoint') hist = [];
      }
    }
    out.push(`end mode=${g.mode} checkpoint=${g.checkpoint + 1} deaths=${g.deaths}`);
    say(`track L${lv.id}`, out);
  }
}

if (mode === 'mirrorsearch') {
  // Chapter 6 diagnostic: seeded search for a level 27 screen. LEVELS = "2:7" (screen 2, seed 7). A hit is well formed, won
  // by the tracker of tests/helpers.js, uses the mirror the way the screen is meant to, costs the medium bot deaths in range
  // with no give-up, is won by the human-like bot, and is solvable with slack. Prints hits only; changes nothing.
  const { gameAtScreen, lampReaches, lampShaded } = await import('../src/core/game.js');
  const [sn, seed] = list.split(':').map(Number);
  const rng = makeRng(sn * 100003 + seed);
  const r = (a, b, step = 10) => a + step * Math.floor(rng.range(0, (b - a) / step + 0.999));
  const lv = LEVELS.find((l) => l.id === 27);
  const raw = lv.screens[sn - 1];
  const [lo, hi] = { 2: [1.6, 4.5], 3: [0.3, 3.5], 4: [1.6, 4.5] }[sn];
  const why = {};
  const no = (k) => { why[k] = (why[k] || 0) + 1; };
  const t0 = Date.now();
  let hits = 0;
  let tried = 0;
  while (hits < 8 && Date.now() - t0 < 20 * 60 * 1000) {
    tried++;
    const zx = r(130, 520);
    const blocks = [];
    for (let k = rng.range(0, 1) < 0.2 ? 3 : 2; k > 0; k--) blocks.push(block(r(270, 690), r(190, 310), r(50, 260), 26));
    const patch = { gap: { x0: r(220, 320), x1: r(640, 740) }, zone: { x: zx, y: 26, w: r(760, 800) - zx, h: r(90, 140, 2) }, blocks };
    const cand = { ...raw, ...patch };
    const def = { ...lv, screens: lv.screens.map((s, j) => (j === sn - 1 ? cand : s)) };
    if (validateLevel(def).length) { no('invalid'); continue; }
    const one = level({ id: 27, title: 'alone' }, [withExit(cand, 825)]);
    const g = createGame(one);
    const ctl = tracker();
    let used = 0;
    for (let t = 0; t < 120 * 30 && g.mode !== 'VICTORY' && g.deaths === 0; t++) {
      step(g, ctl(g));
      if (g.mode !== 'WALKING') continue;
      const x = g.walker.x;
      if ((g.blocks.reflections || []).some((L) => lampReaches(L, x) && lampShaded(L, g.blocks, x))) used++;
    }
    if (g.mode !== 'VICTORY' || g.deaths) { no('tracker'); continue; }
    if (used < 15) { no('mirror unused'); continue; }
    let total = 0;
    let gave = 0;
    for (let k = 0; k < 30 && !gave; k++) {
      const bot = makeCiBot(80, ciSeed(27, 0, k));
      const b = gameAtScreen(def, sn - 1);
      const d0 = b.deaths;
      for (let t = 0; t < 120 * 600 && b.checkpoint === sn - 1 && b.mode !== 'VICTORY' && b.deaths - d0 < 25; t++) {
        step(b, bot.act(b));
        const evs = drainEvents(b);
        if (evs.length) bot.onEvents(evs, b);
      }
      if (!(b.checkpoint > sn - 1 || b.mode === 'VICTORY')) gave++;
      total += b.deaths - d0;
    }
    const mean = total / 30;
    if (gave) { no('give-up'); continue; }
    if (mean < lo) { no('too easy'); continue; }
    if (mean > hi) { no('too hard'); continue; }
    let human = 0;
    for (let k = 1; k <= 20; k++) if (playBot(one, createHuman(27000 + k)).won) human++;
    if (human < 19) { no('human'); continue; }
    // screen 3: the bridge needs the glass
    if (sn === 3 && solveScreen({ ...def, screens: def.screens.map((s, j) => (j === sn - 1 ? { ...s, mirror: undefined } : s)) }, sn - 1, { quick: true, slackSteps: [0] }).solved) { no('solvable without mirror'); continue; }
    const res = solveScreen(def, sn - 1, { quick: true, slackSteps: [10] }); // quick stops after one step, so ask for 10 directly
    if (!res.solved || res.slack < 10) { no('no slack'); continue; }
    hits++;
    say(`hit ${sn}:${seed} #${hits}`, [JSON.stringify(patch), `medium mean ${mean.toFixed(2)} human ${human}/20 slack ${res.slack} mirrorTicks ${used}`]);
  }
  say(`search ${sn}:${seed}`, [`${tried} tried, ${hits} hits, rejected ${JSON.stringify(why)}`]);
  process.exit(0);
}

// ---- design search ----
function families(rng) {
  const r = (a, b, step = 10) => a + step * Math.floor(rng.range(0, (b - a) / step + 1));
  const three = (exit, door) => () => {
    const gap = [r(210, 260), r(720, 760)];
    const y = r(236, 250, 2);
    const w = r(90, 140);
    const x = r(250, 300);
    const d = r(130, 180);
    const h = r(84, 114, 2);
    const m = r(200, 260, 5);
    const dm = r(110, 160, 5);
    const traps = [faller(0, m), faller(1, m + dm)];
    if (door !== 'two') traps.push(faller(2, m + 2 * dm));
    const p = { gap, light: [240, 100], zone: { x: 130, y: 26, w: 700, h }, blocks: [block(x, y, w, 26), block(x + d, y, w, 26), block(x + 2 * d, y, w, 26)], traps };
    const s = screen('bridge', p);
    return exit ? withExit(s, 800, door === 'run' ? runner(720, 860) : null) : s;
  };
  // one or two blocks, the last one falls a short or long way
  const one = (crack, late, exit) => () => {
    const gap = [r(220, 290), r(670, 750)];
    const y = r(170, 244, 2);
    const blocks = [block(r(250, 450), y, r(90, 220), 26)];
    if (rng.range(0, 1) < 0.6) blocks.push(block(r(400, 600), r(180, 250, 2), r(80, 200), 26));
    const i = Math.floor(rng.range(0, blocks.length));
    const rest = Math.min(350, blocks[i].y + r(30, 130));
    const m = late ? r(400, 560, 5) : r(gap[0] - 20, 420, 5);
    const s = screen('bridge', { gap, light: [240, 100], zone: { x: 130, y: 26, w: 700, h: r(96, 130, 2) }, blocks, traps: [faller(i, m, 1.0, rest, crack)], hint: '' });
    return exit ? withExit(s, 830) : s;
  };
  return {
    L3s2: one(true, false, false),
    L4s2: one(false, false, false),
    L4s3: one(true, true, true),
    L5s2: one(true, false, false),
    L2s2: () => {
      const s = screen('bridge', {
        gap: [r(240, 290), r(660, 740)], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: r(100, 150, 2) },
        blocks: [block(r(290, 390), r(190, 250), r(80, 180), 26), block(r(420, 540), r(180, 250), r(110, 220), 26)],
        traps: [faller(0, r(290, 460, 5), 1.0, r(260, 340))]
      });
      return withExit(s, 825);
    },
    L3s3: () => {
      const x0 = r(210, 290);
      const w = () => r(90, 180);
      const x = r(250, 320);
      const d1 = r(110, 190);
      const m = r(x0, 330, 5);
      return screen('bridge', {
        gap: [x0, r(670, 750)], light: [240, 100], zone: { x: 130, y: 26, w: 700, h: r(100, 140, 2) },
        blocks: [block(x, r(220, 250, 2), w(), 26), block(x + d1, r(220, 250, 2), w(), 26), block(x + d1 + r(110, 190), r(220, 250, 2), w(), 26)],
        traps: [faller(0, m, 1.0, r(280, 340)), faller(1, m + r(80, 190, 5), 1.0, r(280, 340))]
      });
    },
    L5s1: three(false, 'three'),
    L5s3: three(true, 'run')
  };
}

if (mode === 'design') {
  const [family, seed = '0'] = list.split(':');
  const rng = makeRng(20261223 + Number(seed));
  const make = families(rng)[family];
  const t0 = Date.now();
  const found = [];
  const count = { tried: 0, invalid: 0, still: 0, window: 0, unsolved: 0, tracker: 0, bot: 0 };
  // verify asks for 300 ms where a hazard first appears (the first faller is on level 2 screen 2), else 150 ms
  const need = family === 'L2s2' ? 300 : 150;
  for (let i = 0; i < MAX_CANDIDATES && found.length < 3 && Date.now() - t0 < BUDGET_MS; i++) {
    const s = make();
    const def = level({ id: 90, title: 'candidate' }, [s.exitX != null ? s : withExit(s, 825)]);
    count.tried++;
    const g0 = createGame(def);
    const c0 = clampLight(g0, g0.light.lx, g0.light.ly);
    if (validateLevel(def).length || Math.hypot(c0.x - g0.light.lx, c0.y - g0.light.ly) >= 0.01) { count.invalid++; continue; }
    if (staticSolutionExists(def, 0, 8) || staticSolutionExists(def, 0, 4)) { count.still++; continue; }
    if (s.traps && s.traps.length && measureTrapWindow(def, 0).widthMs < need) { count.window++; continue; }
    const res = solveScreen(def, 0, { slackSteps: [30], quick: true });
    if (!res.solved || !res.needsMovement) { count.unsolved++; continue; }
    if (runGame(def, tracker(), { maxSeconds: 30 }).mode !== 'VICTORY') { count.tracker++; continue; }
    let wins = 0;
    for (let k = 1; k <= 20; k++) if (playBot(def, createHuman(90000 + k)).won) wins++;
    if (wins < 18) { count.bot++; continue; }
    found.push(JSON.stringify(s));
    console.log(`::notice title=${list} candidate ${found.length}::${found[found.length - 1]}`);
  }
  say(`${list} summary`, [JSON.stringify(count), `found ${found.length}`]);
}
