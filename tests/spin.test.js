import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { blockCorners, buildBlockShadowPolygon, isPointInPolygonWithTolerance } from '../src/geometry.js';
import { validateLevel } from '../src/core/compile.js';
import { blockPosition, clampLight, clockPeriod, createGame, drainEvents, gameAtScreen, probeBlocks, step } from '../src/core/game.js';
import { solveScreen } from '../tools/bots/solver.js';
import { routeController } from '../tools/bots/route.js';
import { createHuman } from '../tools/bots/human.js';
import { groundSpan } from '../tools/bots/mind.js';
import { hazardsOf } from '../tools/bots/window.js';

/* Spinning block: throwaway screens, not part of the game's levels. */

const flat = { x: 400, y: 220, w: 160, h: 26 };
const spinner = (extra = {}, spin = {}) => ({ ...flat, ...extra, spin });
const lvl = (blocks, extra = {}) => ({
  id: 903,
  title: 'spin test',
  screens: [{
    gap: { x0: 330, x1: 630 }, light: { x: 215, y: 100 }, zone: { x: 130, y: 26, w: 700, h: 100 },
    blocks, exitX: 825, ...extra
  }]
});

/** Ground points covered by the block's shadow (no tolerance), every 2 px. */
function covered(lx, ly, block) {
  const poly = buildBlockShadowPolygon(lx, ly, block, 0);
  const out = [];
  for (let x = 0; x <= CONFIG.SCREEN_W; x += 2) if (isPointInPolygonWithTolerance(x, CONFIG.BRIDGE_Y, poly, 0)) out.push(x);
  return out;
}

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test('corners turn about the centre of the block', () => {
  const b = { x: 0, y: 0, w: 100, h: 20 };
  assert.deepEqual(blockCorners(b), blockCorners({ ...b, angle: 0 }));
  const turned = blockCorners({ ...b, angle: Math.PI / 2 });
  near(Math.min(...turned.map((c) => c.x)), 40);
  near(Math.max(...turned.map((c) => c.x)), 60);
  near(Math.min(...turned.map((c) => c.y)), -40);
  near(Math.max(...turned.map((c) => c.y)), 60);
});

test('a quarter turn casts the same shadow as the upright block of that shape, and half a turn changes nothing', () => {
  const upright = { x: flat.x + 67, y: flat.y - 67, w: flat.h, h: flat.w };
  for (const lx of [200, 480, 700]) {
    assert.deepEqual(covered(lx, 60, { ...flat, angle: Math.PI / 2 }), covered(lx, 60, upright));
    assert.deepEqual(covered(lx, 60, { ...flat, angle: Math.PI }), covered(lx, 60, flat));
  }
});

test('the shadow shrinks and grows as the block turns, and the bot judges the same span by eye', () => {
  const width = (angle) => covered(480, 60, { ...flat, angle }).length;
  assert.ok(width(Math.PI / 2) < width(Math.PI / 4));
  assert.ok(width(Math.PI / 4) < width(0));
  for (const angle of [0.3, 1.2, 2.5]) {
    const xs = covered(380, 60, { ...flat, angle });
    const [a, c] = groundSpan(380, 60, { ...flat, angle });
    assert.ok(Math.abs(a - xs[0]) < 6 && Math.abs(c - xs[xs.length - 1]) < 6, `angle ${angle}`);
  }
});

test('the angle is a pure function of the clock, and blocks without spin have none', () => {
  near(blockPosition({ ...flat, spin: { period: 6, phase: 0 } }, 1.5).angle, Math.PI / 2);
  near(blockPosition({ ...flat, spin: { period: 6, phase: 1.5 } }, 0).angle, Math.PI / 2);
  assert.equal(blockPosition(flat, 1.5).angle, undefined);
  const reused = blockPosition({ ...flat, spin: { period: 6, phase: 0 } }, 1, {});
  assert.equal(blockPosition(flat, 1, reused).angle, undefined);
});

test('the game and the probes agree on the angle, while waiting too', () => {
  const g = createGame(lvl([spinner()]));
  for (let i = 0; i < 200; i++) step(g);
  assert.equal(g.mode, 'READY');
  near(g.blocks[0].angle, probeBlocks(g, 0, g.clock)[0].angle);
  near(g.blocks[0].angle, (2 * Math.PI * g.clock) / CONFIG.SPIN_PERIOD);
});

test('the light stays out of the whole circle the block sweeps, at any angle', () => {
  const g = createGame(lvl([spinner()]));
  const r = Math.hypot(flat.w, flat.h) / 2;
  const cx = flat.x + flat.w / 2;
  const cy = flat.y + flat.h / 2;
  const clamp = (angle) => clampLight(g, cx, cy - 40, [{ ...flat, angle }]);
  const first = clamp(0);
  assert.ok(Math.hypot(first.x - cx, first.y - cy) >= r);
  for (const angle of [0.4, Math.PI / 2, 3]) assert.deepEqual(clamp(angle), first);
});

test('spin is clock-driven: it sets the period and counts as a timed hazard', () => {
  const s = lvl([spinner()]).screens[0];
  assert.equal(clockPeriod(s), CONFIG.SPIN_PERIOD / 2);
  assert.deepEqual(hazardsOf(s).kinds, ['spin']);
});

test('spin data is checked', () => {
  assert.deepEqual(validateLevel(lvl([spinner()])), []);
  const bad = [
    lvl([spinner({}, { period: 0 })]),
    lvl([spinner({ motion: { axis: 'x', amp: 20, speed: 1 } })]),
    lvl([spinner({ y: 300 })]), // the turning circle reaches the ground
    lvl([spinner()], { light: { x: 480, y: 160 } }), // light starts inside the circle
    lvl([spinner()], { traps: [{ kind: 'faller', block: 0, at: 400, warn: 1 }] })
  ];
  for (const def of bad) assert.ok(validateLevel(def).length, JSON.stringify(def.screens[0]));
});

test('the solver crosses a screen with a spinning block, and the route replays through step()', () => {
  const def = lvl([spinner()]);
  const res = solveScreen(def, 0, { quick: true, slackSteps: [0] });
  assert.ok(res.solved, 'the solver finds a route');
  const g = gameAtScreen(def, 0);
  const ctl = routeController([res.route]);
  const angles = [];
  while (g.tick < 3600 && g.mode !== 'VICTORY') {
    step(g, ctl(g));
    if (g.mode === 'WALKING') angles.push(g.blocks[0].angle);
  }
  assert.equal(g.mode, 'VICTORY');
  assert.equal(g.deaths, 0);
  assert.ok(Math.max(...angles) - Math.min(...angles) > 1, 'the block turned during the walk');
});

test('the human-like bot plays a screen with a spinning block without breaking', () => {
  const g = createGame(lvl([spinner()]));
  const bot = createHuman(1);
  for (let i = 0; i < 2400; i++) {
    step(g, bot.act(g));
    bot.onEvents(drainEvents(g), g);
  }
  assert.ok(Number.isFinite(g.walker.x) && Number.isFinite(g.light.lx));
});
