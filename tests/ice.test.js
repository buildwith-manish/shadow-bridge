import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createGame, drainEvents, iceSpeed, iceTell, snapshot, step, walkerPath, ICE_SLIP_MIN } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';

/* Chapter 9: the ice ledge. The walker slides off by himself and goes faster while on the ice. */
const ICE = { slip: 2, speed: 1.5, to: 180 };
const def = (ice, extra = {}) => ({
  id: 904, title: 'ice test',
  screens: [{ gap: { x0: 280, x1: 680 }, spawnX: 100, light: { x: 215, y: 112 }, blocks: [{ x: 350, y: 250, w: 260, h: 28 }], exitX: 825, ...(ice ? { ice } : {}), ...extra }]
});
const run = (g, seconds, input = {}) => { for (let i = 0; i < Math.round(seconds / CONFIG.DT); i++) step(g, input); };
const WALK = CONFIG.WALK_SPEED * CONFIG.DT;

test('he stands until the slip time, then slides off without GO', () => {
  const g = createGame(def(ICE));
  run(g, 1.9);
  assert.equal(g.mode, 'READY');
  assert.equal(g.walker.x, 100);
  drainEvents(g);
  run(g, 0.2);
  assert.equal(g.mode, 'WALKING');
  assert.ok(drainEvents(g).some((e) => e.type === 'go' && e.slipped));
  assert.ok(g.walker.x > 100);
});

test('GO before the slip time still works, and a screen without ice waits for ever', () => {
  const g = createGame(def(ICE));
  step(g, { go: true });
  assert.equal(g.mode, 'WALKING');
  assert.ok(!drainEvents(g).some((e) => e.slipped));
  const still = createGame(def(null));
  run(still, 10);
  assert.equal(still.mode, 'READY');
});

test('faster on the ice, normal after it', () => {
  const g = createGame(def(ICE));
  step(g, { go: true });
  assert.ok(Math.abs(g.walker.x - (100 + WALK * 1.5)) < 1e-9);
  run(g, 0.4);
  assert.ok(g.walker.x > ICE.to && g.walker.x < 280);
  const before = g.walker.x;
  step(g, {});
  assert.ok(Math.abs(g.walker.x - before - WALK) < 1e-9);
  assert.equal(iceSpeed(g.level.screens[0], 179), 1.5);
  assert.equal(iceSpeed(g.level.screens[0], 180), 1);
});

test('walkerPath is the walker of step() across the end of the ice', () => {
  const g = createGame(def(ICE));
  const xs = walkerPath(g.level.screens[0], 0, 60);
  step(g, { go: true });
  for (let n = 1; n <= 60; n++) {
    assert.ok(Math.abs(g.walker.x - xs[n]) < 1e-9, `tick ${n}`);
    if (n < 60) step(g, {});
  }
});

test('a respawn puts him back on the ice with the full wait', () => {
  const g = createGame(def(ICE));
  run(g, 2.1);
  step(g, { retry: true });
  assert.equal(g.mode, 'READY');
  assert.equal(iceTell(g.level.screens[0], g.clock), 2);
  run(g, 1.9);
  assert.equal(g.mode, 'READY');
});

test('the same inputs give the same world twice (no randomness)', () => {
  const go = () => {
    const g = createGame(def(ICE));
    for (let i = 0; i < 600; i++) step(g, { target: { x: 480, y: 112 } });
    return snapshot(g);
  };
  assert.equal(go(), go());
});

test('the validator rejects unfair ice', () => {
  assert.deepEqual(validateLevel(def(ICE)), []);
  assert.ok(validateLevel(def({ ...ICE, slip: ICE_SLIP_MIN - 0.1 })).length, 'no time to look');
  assert.ok(validateLevel(def({ ...ICE, speed: 3 })).length, 'too fast');
  assert.ok(validateLevel(def({ ...ICE, to: 90 })).length, 'ends behind the spawn');
  assert.ok(validateLevel(def(ICE, { wind: { period: 4, gusts: [{ from: 1, to: 2, speed: 1.2 }] } })).length, 'wind');
  assert.ok(validateLevel(def(ICE, { dawn: [{ from: -300, speed: 20, halt: 4 }] })).length, 'halting wall');
  const onIce = validateLevel(def({ ...ICE, to: 500 }, { traps: [{ kind: 'faller', block: 0, at: 400 }] }));
  assert.ok(onIce.some((e) => e.includes('past the ice')), 'trigger on the ice');
});
