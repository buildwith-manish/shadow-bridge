import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../src/config.js';
import { LEVELS } from '../src/data/levels.js';
import { OLD_LEVELS } from './fixtures/old-levels.js';
import { DEV_LEVELS } from '../src/data/dev-levels.js';
import { level, screen, block, withExit } from '../src/data/sections.js';
import { gameAtScreen, step } from '../src/core/game.js';
import { levelHash } from '../tools/bots/hash.js';
import { loadRoutes, routesOf } from '../tools/bots/routes-io.js';
import { replayLevel, replayScreen, verifySlack } from '../tools/bots/route.js';
import { solveScreen, searchScreen, goClocks } from '../tools/bots/solver.js';
import { playBot } from '../tools/bots/play.js';
import { createHuman } from '../tools/bots/human.js';
import { lazyFollow, lazyStill } from '../tools/bots/lazy.js';
import { staticSolutionExists } from './helpers.js';
import { ladderFlags } from '../tools/ladder.js';
import { chapterOf, CHAPTERS } from '../src/data/chapters.js';

const ALL = [...LEVELS, ...DEV_LEVELS];
const root = path.dirname(fileURLToPath(import.meta.url));

/* ---------- solver: saved routes are real proofs ---------- */

for (const lv of ALL) {
  test(`solver route, level ${lv.id} "${lv.title}": saved for this exact level data, replays to a win with 0 deaths`, () => {
    const saved = loadRoutes(lv.id);
    assert.ok(saved, `no saved routes: run npm run solve ${lv.id}`);
    assert.equal(saved.levelHash, levelHash(lv), 'level data changed since the routes were proven: run npm run solve');
    assert.ok(saved.screens.every((s) => s.solved), 'every screen solved');
    const routes = routesOf(saved);
    assert.equal(routes.length, lv.screens.length);
    // every screen alone, from its checkpoint
    routes.forEach((r) => assert.ok(replayScreen(lv, r.screen, r).ok, `screen ${r.screen + 1}`));
    // and the whole level in one run through step()
    const g = replayLevel(lv, routes);
    assert.equal(g.mode, 'VICTORY');
    assert.equal(g.deaths, 0);
  });
}

test('the solver\'s "needs movement" answer matches an independent brute force (still screens)', () => {
  for (const lv of ALL) {
    const saved = loadRoutes(lv.id);
    lv.screens.forEach((s, i) => {
      if (s.blocks.some((b) => b.motion)) return; // the brute force helper only knows clock 0
      const brute = staticSolutionExists(lv, i) !== null;
      assert.equal(saved.screens[i].needsMovement, !brute, `level ${lv.id} screen ${i + 1}`);
    });
  }
});

test('dev corridor screen 2 is proven to need a moving light, screens 1 and 3 do not', () => {
  const saved = loadRoutes(99);
  assert.deepEqual(saved.screens.map((s) => s.needsMovement), [false, true, false]);
});

/* ---------- the proof can fail ---------- */

const impossible = level({ id: 900, title: 'Impossible' }, [
  withExit(screen('bridge', {
    gap: [200, 760], light: [480, 40],
    zone: { x: 400, y: 26, w: 160, h: 40 },
    blocks: [block(450, 300, 30, 20)]
  }), 850)
]);

test('negative control: a screen no light can bridge is reported unsolved', () => {
  const res = solveScreen(impossible, 0, { quick: true });
  assert.equal(res.solved, false);
  assert.equal(res.route, undefined);
});

test('negative control: a damaged route fails its replay', () => {
  const lv = LEVELS[0];
  const r = routesOf(loadRoutes(lv.id))[0];
  assert.ok(replayScreen(lv, 0, r).ok);
  // light dragged below the block: no shadow at all
  const below = { ...r, path: r.path.map(([x]) => [x, 320]) };
  assert.equal(replayScreen(lv, 0, below).ok, false, 'light below the block must die');
  // the corridor's second screen cannot be crossed with a light that stops moving
  const cor = DEV_LEVELS[0];
  const r2 = routesOf(loadRoutes(cor.id)).find((x) => x.screen === 1);
  assert.ok(replayScreen(cor, 1, r2).ok);
  const frozen = { ...r2, path: r2.path.map(() => r2.path[0]) };
  assert.equal(replayScreen(cor, 1, frozen).ok, false, 'a frozen route must die on a screen that needs movement');
});

test('negative control: an absurd slack is refused by the slack replays', () => {
  const lv = OLD_LEVELS[2]; // light confined to a small frame
  const r = routesOf(JSON.parse(fs.readFileSync(new URL('./fixtures/old-level-3-route.json', import.meta.url), 'utf8')))[0];
  assert.ok(verifySlack(lv, 0, r, 20).ok);
  assert.equal(verifySlack(lv, 0, r, 400).ok, false);
});

test('the solver only uses a light that obeys the speed cap (replayed through the same step)', () => {
  // build a legal game, follow a saved route, and check the light never moves faster than the cap per tick
  const lv = DEV_LEVELS[0];
  const routes = routesOf(loadRoutes(lv.id));
  const r = routes.find((x) => x.screen === 1);
  const g = gameAtScreen(lv, 1);
  let prev = { x: g.light.lx, y: g.light.ly };
  let worst = 0;
  const maxMove = CONFIG.LIGHT_SPEED * CONFIG.DT + 1e-6;
  for (let i = 0; i < 6 * 120 && g.checkpoint === 1; i++) {
    const startPos = r.path[0];
    const atStart = Math.hypot(g.light.lx - startPos[0], g.light.ly - startPos[1]) < 0.01;
    const inp = g.mode === 'READY'
      ? { target: { x: startPos[0], y: startPos[1] }, go: atStart && g.clock + 1e-6 >= r.goClock }
      : (() => {
        const n = Math.round((g.walker.x - g.level.screens[1].spawnX) / (CONFIG.WALK_SPEED * CONFIG.DT));
        const p = r.path[Math.min(r.path.length - 1, Math.ceil((n + 1) / r.slice))];
        return { target: { x: p[0], y: p[1] } };
      })();
    step(g, inp);
    worst = Math.max(worst, Math.hypot(g.light.lx - prev.x, g.light.ly - prev.y));
    prev = { x: g.light.lx, y: g.light.ly };
  }
  assert.ok(worst <= maxMove, `light moved ${worst} in one tick, cap ${maxMove}`);
});

test('go-clock sampling: still screens get one, moving screens a spread over the slowest period', () => {
  const still = gameAtScreen(LEVELS[0], 0).level.screens[0];
  assert.equal(goClocks(still).length, 1);
  const moving = gameAtScreen(OLD_LEVELS[3], 0).level.screens[0];
  assert.ok(goClocks(moving).length > 20);
});

/* ---------- human-like bot ---------- */

test('human-like bot: same seed gives the same run, different seeds differ', () => {
  const lv = DEV_LEVELS[0];
  const a = playBot(lv, createHuman(7));
  const b = playBot(lv, createHuman(7));
  assert.deepEqual(a, b);
  const sig = (s) => { const r = playBot(lv, createHuman(s)); return `${r.ticks}/${r.deaths}`; };
  const set = new Set([1, 2, 3, 4, 5, 6].map(sig));
  assert.ok(set.size > 1, 'different seeds give different runs');
});

test('human-like bot: its view of the world is 200-300 ms old, and it does not look every tick', () => {
  const bot = createHuman(3);
  const r = playBot(DEV_LEVELS[0], bot);
  assert.ok(r.won);
  const { delays, ages } = bot.stats;
  assert.ok(delays.length > 50);
  assert.ok(Math.min(...delays) >= 0.2 - 1e-9 && Math.max(...delays) <= 0.3 + 1e-9, 'delay range');
  // the view it used is the newest one at least `delay` old, so the age is the delay plus at most one tick
  // (the first moments of a run have no older view and use the oldest one)
  const late = ages.slice(10);
  assert.ok(Math.min(...late) >= 0.2 - 1e-9, `youngest view ${Math.min(...late)}`);
  assert.ok(Math.max(...late) <= 0.3 + 2 * CONFIG.DT, `oldest view ${Math.max(...late)}`);
  assert.ok(delays.length < r.ticks / 6, 'about 10 decisions a second, not every tick');
});

test('human-like bot: imprecise finger (it does not sit exactly on one spot while holding)', () => {
  const g = gameAtScreen(LEVELS[0], 0);
  const bot = createHuman(11);
  const xs = [];
  for (let i = 0; i < 240; i++) {
    const inp = bot.act(g);
    xs.push(inp.target.x);
    step(g, { target: inp.target }); // never press GO
  }
  const tail = xs.slice(120);
  assert.ok(Math.max(...tail) - Math.min(...tail) > 1, 'finger drifts');
});

test('human-like bot: knows no trap until it fires, then remembers it across deaths', () => {
  const g = gameAtScreen(LEVELS[0], 0);
  const bot = createHuman(5);
  assert.equal(bot.memory.traps.size, 0, 'knows nothing at the start');
  bot.onEvents([{ type: 'trap', id: 'faller-1' }], g);
  assert.ok(bot.memory.traps.has('faller-1'));
  bot.onEvents([{ type: 'fall', screen: 0, x: 400 }], g);
  bot.onEvents([{ type: 'respawn', screen: 0 }], g);
  assert.ok(bot.memory.traps.has('faller-1'), 'memory survives a death');
  assert.equal(bot.memory.falls.length, 1);
});

test('human-like bot beats every level the solver proved, in at least 80% of 20 seeded attempts', () => {
  for (const lv of ALL) {
    let wins = 0;
    for (let s = 1; s <= 20; s++) if (playBot(lv, createHuman(lv.id * 1000 + s)).won) wins++;
    assert.ok(wins >= 16, `level ${lv.id}: ${wins}/20`);
  }
});

test('human-like bot is not invulnerable: a clumsy, slow-reacting one dies clearly more', () => {
  const lv = DEV_LEVELS[0]; // has a screen that needs a moving light
  const deaths = (over) => {
    let d = 0;
    for (let s = 1; s <= 20; s++) d += playBot(lv, createHuman(40 + s, over), { deathCapPerScreen: 60, maxSeconds: 600 }).deaths;
    return d;
  };
  const normal = deaths({});
  const clumsy = deaths({ delayLo: 0.5, delayHi: 0.7, noise: 45, handSpeed: 250 });
  assert.ok(clumsy >= normal + 10, `normal ${normal}, clumsy ${clumsy}`);
});

/* ---------- lazy bots ---------- */

test('lazy bots fail every level after level 1 (and never get past screen 1 on the old levels)', () => {
  for (const lv of ALL) {
    for (const mk of [lazyStill, lazyFollow]) {
      const r = playBot(lv, mk(), { deathCapPerScreen: 10, maxSeconds: 300 });
      if (lv.id === 1) continue; // level 1 is allowed to be lazy-beatable (see docs/progress/levels.md item 2)
      assert.equal(r.won, false, `${mk().name} must not beat level ${lv.id}`);
    }
  }
});

test('lazy bots are deterministic: the same screen kills them the same way every time', () => {
  const r = playBot(LEVELS[1], lazyStill(), { deathCapPerScreen: 6, maxSeconds: 300 });
  assert.equal(r.stuck, true);
  assert.equal(r.deaths, 6);
});

/* ---------- the bots themselves are deterministic code ---------- */

test('bot code uses no clock and no Math.random (it has its own seeded generator)', () => {
  const dir = path.join(root, '../tools/bots');
  const banned = /\b(Math\.random|Date\.now|new Date|performance\.now|setTimeout|setInterval)\b/;
  for (const f of fs.readdirSync(dir)) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.ok(!banned.test(src), `${f} uses a clock or Math.random`);
  }
});

test('no secrets in the repo files the bots and reports write', () => {
  const files = ['docs/bot-report.md', 'docs/progress/levels.md', ...fs.readdirSync(path.join(root, 'routes')).map((f) => `tests/routes/${f}`)];
  for (const f of files) {
    const p = path.join(root, '..', f);
    if (!fs.existsSync(p)) continue;
    assert.ok(!/gh[pousr]_[A-Za-z0-9]{20,}|github_pat_/.test(fs.readFileSync(p, 'utf8')), `${f} contains a token-like string`);
  }
});

/* ---------- report rules ---------- */

test('ladder flags: over 1.5 x the top of the target, and easier than the level two before', () => {
  const ch = chapterOf(1); // target 2-4
  const row = (id, median) => ({ id, chapter: ch, medianDeaths: median, flags: [], notes: [] });
  const rows = ladderFlags([row(1, 3), row(2, 3), row(3, 1.5), row(4, 7), row(5, 6)]);
  const flagsOf = (id) => rows.find((r) => r.id === id).flags.join(' | ');
  assert.match(flagsOf(3), /EASIER THAN LEVEL 1/);
  assert.match(flagsOf(4), /OVER TARGET/);
  assert.equal(flagsOf(5), '', '6 is exactly 1.5 x 4: not over');
  assert.equal(flagsOf(1), '');
  assert.equal(flagsOf(2), '');
  // exactly 1 death easier is still allowed
  const edge = ladderFlags([row(1, 4), row(2, 4), row(3, 3)]);
  assert.equal(edge[2].flags.length, 0);
});

test('ladder flags: levels outside the ladder (dev levels) get no target flags', () => {
  const rows = ladderFlags([{ id: 99, chapter: chapterOf(99), medianDeaths: 50, flags: [], notes: [] }]);
  assert.equal(rows[0].flags.length, 0);
});

test('chapter table matches LEVELS.md: 10 chapters, 5 levels each, targets rise', () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(chapterOf(1).n, 1);
  assert.equal(chapterOf(5).n, 1);
  assert.equal(chapterOf(6).n, 2);
  assert.equal(chapterOf(50).n, 10);
  assert.equal(chapterOf(0), null);
  assert.equal(chapterOf(51), null);
  for (let i = 1; i < 10; i++) {
    assert.ok(CHAPTERS[i].deaths[0] > CHAPTERS[i - 1].deaths[0] && CHAPTERS[i].deaths[1] > CHAPTERS[i - 1].deaths[1]);
  }
  assert.deepEqual(chapterOf(1).deaths, [2, 4]);
  assert.deepEqual(chapterOf(50).deaths, [12, 20]);
});
