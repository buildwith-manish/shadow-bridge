import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createGame, snapshot, step, walkerPath, windSpeed, windTell } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';

/* Chapter 3: wind. Gusts are timed, never random. */
// gust edges sit off the 1/120 s tick grid, so the accumulated clock and goClock + n * DT can never disagree about a tick
const WIND = { period: 4, gusts: [{ from: 1.003, to: 2.004, speed: 1.4 }, { from: 3.001, to: 3.502, speed: 0.6 }] };
// a long left ledge (spawnX 100), so the walker is still on solid ground while the first ticks are compared
const def = (wind) => ({
  id: 902, title: 'wind test',
  screens: [{ gap: { x0: 280, x1: 680 }, spawnX: 100, light: { x: 215, y: 112 }, blocks: [{ x: 350, y: 250, w: 260, h: 28 }], exitX: 825, ...(wind ? { wind } : {}) }]
});

test('windSpeed follows the cycle and repeats', () => {
  assert.equal(windSpeed(null, 5), 1);
  assert.equal(windSpeed(WIND, 0.5), 1);
  assert.equal(windSpeed(WIND, 1.5), 1.4);
  assert.equal(windSpeed(WIND, 3.2), 0.6);
  assert.equal(windSpeed(WIND, 4 + 1.5), 1.4, 'second cycle');
});

test('a gust is announced WIND_WARN seconds ahead', () => {
  const t = windTell(WIND, 1 - CONFIG.WIND_WARN + 0.1);
  assert.ok(t.coming && t.coming.speed === 1.4);
  assert.equal(windTell(WIND, 0.0).coming, null);
});

test('walkerPath is the walker of step(): same x after every tick since GO', () => {
  const g = createGame(def(WIND));
  const s = g.level.screens[0];
  const goClock = 0.5;
  for (let i = 0; i < Math.round(goClock / CONFIG.DT); i++) step(g, { target: { x: 480, y: 112 } });
  const xs = walkerPath(s, g.clock, 100);
  step(g, { go: true, target: { x: 480, y: 112 } });
  for (let n = 1; n <= 100; n++) {
    assert.ok(Math.abs(g.walker.x - xs[n]) < 1e-9, `tick ${n}`);
    if (n < 100) step(g, { target: { x: 480, y: 112 } });
  }
});

test('the same inputs give the same world twice (no randomness)', () => {
  const run = () => {
    const g = createGame(def(WIND));
    for (let i = 0; i < 600; i++) step(g, { target: { x: 480, y: 112 }, go: i === 90 });
    return snapshot(g);
  };
  assert.equal(run(), run());
});

test('a tailwind gets the walker further than a headwind in the same time', () => {
  const dist = (speed) => { // the table the solver uses, so the walker cannot fall in the way
    const s = createGame(def({ period: 4, gusts: [{ from: 0, to: 4, speed }] })).level.screens[0];
    return walkerPath(s, 0, 240)[240] - s.spawnX;
  };
  assert.ok(dist(1.4) > dist(0.6) + 100);
});

test('screens without wind walk exactly as before', () => {
  const g = createGame(def(null)); // spawnX 100: after 1 s the walker is at 275, still on the ledge
  step(g, { go: true });
  for (let i = 0; i < 119; i++) step(g, {});
  assert.ok(Math.abs(g.walker.x - g.level.screens[0].spawnX - CONFIG.WALK_SPEED * CONFIG.DT * 120) < 1e-9);
});

test('the validator rejects bad wind', () => {
  assert.deepEqual(validateLevel(def(WIND)), []);
  assert.ok(validateLevel(def({ period: 4, gusts: [{ from: 1, to: 3, speed: 1.4 }, { from: 2, to: 3.5, speed: 0.6 }] })).length, 'overlap');
  assert.ok(validateLevel(def({ period: 4, gusts: [{ from: 1, to: 2, speed: 3 }] })).length, 'too fast');
  assert.ok(validateLevel(def({ period: 4, gusts: [{ from: 3, to: 5, speed: 1.2 }] })).length, 'outside the period');
});
