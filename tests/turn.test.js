import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { clockPeriod, createGame, mirrorHit, mirrorStates, probeBlocks, reflections, step } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';

const lvl = (turn, zoneW = 620) => ({
  id: 903, title: 'turning mirror test',
  screens: [{ gap: { x0: 270, x1: 700 }, light: { x: 500, y: 100 }, zone: { x: 130, y: 26, w: zoneW, h: 120 }, exitX: 825,
    blocks: [{ x: 330, y: 250, w: 250, h: 28 }], mirror: { x: 810, y0: 160, y1: 300, turn } }]
});
const TURN = { amp: 20, period: 4 };

test('the lean is a pure function of the clock and repeats every period', () => {
  const s = createGame(lvl(TURN)).level.screens[0];
  assert.equal(clockPeriod(s), 4);
  assert.equal(mirrorStates(s, 0, 0)[0].tilt, 0);
  assert.ok(Math.abs(mirrorStates(s, 0, 1)[0].tilt - (20 * Math.PI) / 180) < 1e-9);
  assert.ok(Math.abs(mirrorStates(s, 0, 5)[0].tilt - mirrorStates(s, 0, 1)[0].tilt) < 1e-9);
});

test('the reflection obeys the leaning glass: equal distance, and the ray meets the glass', () => {
  const s = createGame(lvl(TURN)).level.screens[0];
  const m = mirrorStates(s, 0, 1)[0];
  const [L] = reflections([m], 500, 100);
  const t = Math.tan(m.tilt);
  const mid = (m.y0 + m.y1) / 2;
  const onGlass = { x: m.x + 40 * t, y: mid + 40 };
  assert.ok(Math.abs(Math.hypot(500 - onGlass.x, 100 - onGlass.y) - Math.hypot(L.x - onGlass.x, L.y - onGlass.y)) < 1e-6);
  const x = 600;
  const y = mirrorHit(L, x);
  assert.ok(y !== null && y > L.y && y < CONFIG.BRIDGE_Y);
  const hx = L.x + (x - L.x) * ((y - L.y) / (CONFIG.BRIDGE_Y - L.y));
  assert.ok(Math.abs(hx - (m.x + (y - mid) * t)) < 1e-6);
});

test('the sweep moves the lit ground, and step() and probeBlocks agree', () => {
  const g = createGame(lvl(TURN));
  for (let i = 0; i < 150; i++) step(g, {});
  const b = probeBlocks(g, 0, g.clock, g.walker.x);
  assert.deepEqual(g.blocks.mirrors, b.mirrors);
  assert.notEqual(g.blocks.mirrors[0].tilt, 0);
});

test('the zone must stay in front of the leaning glass', () => {
  assert.deepEqual(validateLevel(lvl(TURN)), []);
  assert.ok(validateLevel(lvl(TURN, 680)).some((e) => e.includes('leaning glass')));
  assert.ok(validateLevel(lvl({ amp: 60, period: 4 })).length);
});
