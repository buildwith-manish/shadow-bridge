import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from '../src/config.js';
import { createGame, step, snapshot, clampLight, drainEvents } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { runGame, stepFor } from '../src/core/run.js';
import { starsForDeaths } from '../src/core/rules.js';
import { LEVELS } from '../src/data/levels.js';
import { DEV_LEVELS } from '../src/data/dev-levels.js';
import { tracker, holdStill, staticSolutionExists } from './helpers.js';
import { loadRoutes, routesOf } from '../tools/bots/routes-io.js';
import { replayLevel } from '../tools/bots/route.js';

const ALL = [...LEVELS, ...DEV_LEVELS];
const corridor = DEV_LEVELS[0];
const root = path.dirname(fileURLToPath(import.meta.url));

/* ---------- the core really is headless ---------- */

test('core, config and geometry use no DOM, clock or randomness', () => {
  const files = ['config.js', 'geometry.js', ...fs.readdirSync(path.join(root, '../src/core')).map((f) => `core/${f}`)];
  const banned = /\b(document|window|localStorage|requestAnimationFrame|performance\.now|Date\.now|new Date|Math\.random)\b/;
  for (const f of files) {
    const src = fs.readFileSync(path.join(root, '../src', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(src, banned, `${f} must stay headless`);
    assert.doesNotMatch(src, /from '\.\.?\/(dom|audio|canvas|render|flow|input|state)\.js'/, `${f} must not import UI modules`);
  }
});

test('step() takes no time argument: the step is fixed', () => {
  assert.ok(step.length <= 2);
  const g = createGame(LEVELS[0]);
  stepFor(g, 1, {});
  assert.equal(g.tick, Math.round(1 / CONFIG.DT));
  assert.ok(Math.abs(g.time - 1) < 1e-6);
});

/* ---------- level data ---------- */

test('all level data is well formed, ids unique', () => {
  const ids = new Set();
  for (const lv of ALL) {
    assert.deepEqual(validateLevel(lv), [], `level ${lv.id}`);
    assert.ok(!ids.has(lv.id), `duplicate id ${lv.id}`);
    ids.add(lv.id);
  }
});

test('every screen starts with the light in a legal spot, at its checkpoint', () => {
  for (const lv of ALL) {
    const g = createGame(lv);
    lv.screens.forEach((s, i) => {
      g.checkpoint = i;
      step(g, { retry: true });
      const c = clampLight(g, g.light.lx, g.light.ly);
      assert.ok(Math.hypot(c.x - g.light.lx, c.y - g.light.ly) < 0.01, `level ${lv.id} screen ${i + 1} light start`);
      assert.equal(g.mode, 'READY');
      assert.equal(g.walker.x, g.level.screens[i].spawnX);
    });
  }
});

test('bad data is caught by the validator', () => {
  const bad = { id: 1, title: 'x', screens: [{ gap: { x0: 300, x1: 200 }, light: { x: 1, y: 1 }, blocks: [] }] };
  assert.ok(validateLevel(bad).length > 0);
  const noExit = { id: 2, title: 'x', screens: [{ gap: { x0: 300, x1: 600 }, light: { x: 200, y: 100 }, blocks: [{ x: 300, y: 250, w: 100, h: 20 }] }] };
  assert.ok(validateLevel(noExit).some((e) => /exit/.test(e)));
});

/* ---------- determinism ---------- */

test('same inputs give the same game, tick for tick', () => {
  const a = runGame(corridor, tracker(), { maxSeconds: 60 });
  const b = runGame(corridor, tracker(), { maxSeconds: 60 });
  assert.equal(snapshot(a), snapshot(b));
  assert.equal(a.mode, 'VICTORY');
});

/* ---------- drag while walking ---------- */

test('corridor screen 2 has no static solution, so the light must move while walking', () => {
  assert.equal(staticSolutionExists(corridor, 1), null);
  assert.ok(staticSolutionExists(corridor, 0), 'screen 1 is the easy one');
});

test('moving the light while walking beats a gap a still light cannot', () => {
  const walkAndDrag = runGame(corridor, tracker(), { maxSeconds: 60 });
  assert.equal(walkAndDrag.mode, 'VICTORY');
  assert.equal(walkAndDrag.deaths, 0);

  // Same, but the light is parked on the best static spot of screen 2 and never moves
  const parked = tracker();
  const g = createGame(corridor);
  let guard = 0;
  while (g.checkpoint < 1 && guard++ < 60 * 120) step(g, parked(g));
  assert.equal(g.checkpoint, 1, 'reached screen 2');
  g.deaths = 0;
  let sawFall = false;
  stepFor(g, 1, { target: { x: g.light.lx, y: g.light.ly } });
  step(g, { go: true });
  for (let i = 0; i < 8 * 120 && !sawFall; i++) {
    step(g, { target: { x: g.light.lx, y: g.light.ly } });
    if (g.mode === 'FALLING') sawFall = true;
  }
  assert.ok(sawFall, 'a still light must fall in screen 2');
});

test('the light moves while WALKING (pointer target)', () => {
  const g = createGame(LEVELS[0]);
  step(g, { go: true });
  assert.equal(g.mode, 'WALKING');
  const x0 = g.light.lx;
  stepFor(g, 0.2, { target: { x: x0 + 300, y: g.light.ly } });
  assert.ok(g.light.lx > x0 + 50);
});

test('light speed is capped, keyboard moves the light too', () => {
  const g = createGame(LEVELS[0]);
  const x0 = g.light.lx;
  stepFor(g, 0.5, { target: { x: 880, y: g.light.ly } });
  assert.ok(g.light.lx - x0 <= CONFIG.LIGHT_SPEED * 0.5 + 1, 'speed cap');
  const g2 = createGame(LEVELS[0]);
  const y0 = g2.light.ly;
  stepFor(g2, 0.3, { move: { x: 0, y: 1 } });
  assert.ok(g2.light.ly > y0 + 20, 'arrow keys move the light');
});

/* ---------- death, retry, checkpoints, camera ---------- */

test('a still light dies, and is back at the checkpoint in under 1 second', () => {
  const g = createGame(LEVELS[0]);
  step(g, { go: true });
  let fallTick = null;
  let backTick = null;
  for (let i = 0; i < 30 * 120 && backTick === null; i++) {
    step(g, {});
    for (const ev of drainEvents(g)) {
      if (ev.type === 'fall' && fallTick === null) fallTick = ev.tick;
      if (ev.type === 'respawn' && backTick === null) backTick = ev.tick;
    }
  }
  assert.ok(fallTick !== null && backTick !== null);
  assert.ok((backTick - fallTick) * CONFIG.DT < 1, 'instant retry');
  assert.equal(g.mode, 'READY');
  assert.equal(g.deaths, 1);
  assert.equal(g.walker.x, g.level.screens[0].spawnX);
});

test('retry button goes back without counting a death, and resets the light', () => {
  const g = createGame(LEVELS[0]);
  const lx0 = g.light.lx;
  step(g, { go: true });
  stepFor(g, 0.05, { target: { x: 700, y: 60 } }); // still on the ledge, light already moved
  assert.equal(g.mode, 'WALKING');
  assert.notEqual(g.light.lx, lx0);
  step(g, { retry: true });
  assert.equal(g.mode, 'READY');
  assert.equal(g.deaths, 0);
  assert.equal(g.light.lx, lx0);
  assert.equal(g.walker.x, g.level.screens[0].spawnX);
});

test('checkpoints: crossing saves it, dying later respawns there, not at the start', () => {
  const g = createGame(corridor);
  const ctl = tracker();
  let guard = 0;
  while (g.checkpoint < 1 && guard++ < 60 * 120) step(g, ctl(g));
  assert.equal(g.checkpoint, 1);
  assert.equal(g.mode, 'READY');
  assert.equal(g.deaths, 0);
  // the camera is on screen 2 and the light is back at screen 2's start spot
  assert.equal(g.cam.x, CONFIG.SCREEN_W);
  assert.equal(g.light.lx, corridor.screens[1].light.x);
  // now die on screen 2 with a still light
  step(g, { go: true });
  const hold = { target: { x: g.light.lx, y: g.light.ly } };
  guard = 0;
  while (g.deaths === 0 && guard++ < 20 * 120) step(g, hold);
  assert.equal(g.deaths, 1);
  stepFor(g, 1, hold);
  assert.equal(g.mode, 'READY');
  assert.equal(g.checkpoint, 1);
  assert.equal(g.walker.x, g.level.screens[1].spawnX);
  assert.deepEqual(g.deathsByScreen, [0, 1, 0]);
});

test('the camera scrolls to the next screen and lands exactly on it', () => {
  const g = createGame(corridor);
  const ctl = tracker();
  let prev = 0;
  let guard = 0;
  while (g.checkpoint < 1 && guard++ < 60 * 120) {
    step(g, ctl(g));
    assert.ok(g.cam.x >= prev - 1e-9, 'camera never goes backwards while walking forward');
    prev = g.cam.x;
  }
  assert.equal(g.cam.x, CONFIG.SCREEN_W);
});

test('instant retry works mid-fall too', () => {
  const g = createGame(LEVELS[0]);
  step(g, { go: true });
  for (let i = 0; i < 30 * 120 && g.mode !== 'FALLING'; i++) step(g, {});
  assert.equal(g.mode, 'FALLING');
  step(g, { retry: true });
  assert.equal(g.mode, 'READY');
});

/* ---------- the current 5 levels + dev corridor are playable ---------- */

// Chapter 5: the greedy tracker keeps the shadow under the feet but has no model of a moth that carries the light away
// (it cannot decide between a shake and letting go). On a level with a real moth the player that drags while walking is the
// solver's saved route (it wiggles to shake a moth off, or lets go on purpose), played through step(): the same bar, 0 deaths.
const hasMoth = (lv) => lv.screens.some((s) => (s.moths || []).some((m) => !m.harmless));
for (const lv of ALL) {
  test(`level ${lv.id} "${lv.title}": a tracker that drags while walking wins`, () => {
    if (hasMoth(lv)) {
      const saved = loadRoutes(lv.id);
      assert.ok(saved, `no saved routes: run npm run solve ${lv.id}`);
      const g = replayLevel(lv, routesOf(saved));
      assert.equal(g.mode, 'VICTORY');
      assert.equal(g.deaths, 0);
      return;
    }
    const g = runGame(lv, tracker(), { maxSeconds: 90 });
    assert.equal(g.mode, 'VICTORY');
  });
}

test('holding still never wins any level', () => {
  for (const lv of ALL) {
    const g = runGame(lv, holdStill(), { maxSeconds: 40 });
    assert.notEqual(g.mode, 'VICTORY', `level ${lv.id}`);
    assert.ok(g.deaths > 0, `level ${lv.id}`);
  }
});

test('stars come from deaths: 0-2 three, 3-6 two, then one', () => {
  assert.deepEqual([0, 2, 3, 6, 7, 40].map(starsForDeaths), [3, 3, 2, 2, 1, 1]);
});
