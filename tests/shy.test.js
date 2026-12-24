import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { compileLevel, validateLevel } from '../src/core/compile.js';
import { createGame, drainEvents, gameAtScreen, shyStep, step } from '../src/core/game.js';
import { solveScreen } from '../tools/bots/solver.js';
import { routeController } from '../tools/bots/route.js';
import { createHuman } from '../tools/bots/human.js';

/* Shy and bold stones: throwaway screens, not part of the game's levels. */

const stone = (x, y, w, shy = {}) => ({ x, y, w, h: 26, shy });
const lvl = (blocks, extra = {}) => ({
  id: 902,
  title: 'shy test',
  screens: [{ gap: { x0: 280, x1: 680 }, light: { x: 215, y: 112 }, blocks, exitX: 825, ...extra }]
});
const srcOf = (shy) => compileLevel(lvl([stone(390, 250, 180, shy)])).screens[0].blocks[0];
const centre = (src, off) => src.x + off + src.w / 2;
const run = (src, lightX, off, ticks) => {
  for (let i = 0; i < ticks; i++) off = shyStep(src, lightX, off);
  return off;
};
const flee = CONFIG.SHY_SPEED * CONFIG.DT;
const back = CONFIG.SHY_BACK_SPEED * CONFIG.DT;

test('a shy stone backs away from the light and stops at the edge of its fear range', () => {
  const src = srcOf({});
  assert.ok(Math.abs(shyStep(src, centre(src, 0) - 50, 0) - flee) < 1e-9, 'light on the left: it goes right');
  assert.ok(Math.abs(shyStep(src, centre(src, 0) + 50, 0) + flee) < 1e-9, 'light on the right: it goes left');
  const light = centre(src, 0) - 50;
  const off = run(src, light, 0, 600);
  assert.ok(Math.abs(centre(src, off) - light - CONFIG.SHY_RANGE) < 1e-6);
  assert.ok(Math.abs(shyStep(src, light, off) - off) < 1e-6, 'no jitter at the edge');
});

test('a shy stone goes back home, more slowly, once the light has left', () => {
  const src = srcOf({});
  assert.ok(Math.abs(shyStep(src, 120, 80) - (80 - back)) < 1e-9);
  assert.equal(run(src, 120, 80, 600), 0);
});

test('a returning shy stone does not step back into the range of a light by its home', () => {
  const src = srcOf({});
  const light = centre(src, 0) - 20;
  const off = run(src, light, 200, 1200);
  assert.ok(Math.abs(centre(src, off) - light - CONFIG.SHY_RANGE) < 1e-6);
});

test('a bold stone comes toward the light, stops under it, and goes home when it leaves', () => {
  const src = srcOf({ bold: true });
  const light = centre(src, 0) - 60;
  assert.ok(Math.abs(shyStep(src, light, 0) + flee) < 1e-9);
  const off = run(src, light, 0, 600);
  assert.ok(Math.abs(centre(src, off) - light) < 1e-6);
  assert.equal(run(src, 880, off, 600), 0);
});

test('limits hold, and a parked stone stays at its end', () => {
  const free = srcOf({ max: 430 });
  assert.equal(run(free, centre(free, 0) - 50, 0, 600), 40);
  assert.ok(run(free, 120, 40, 60) < 40, 'without park it goes home again');
  const parked = srcOf({ max: 430, park: 'max' });
  const off = run(parked, centre(parked, 0) - 50, 0, 600);
  assert.equal(off, 40);
  assert.equal(run(parked, 120, off, 600), 40);
  assert.equal(run(parked, 880, off, 600), 40);
});

test('in the game a stone moves only during the walk, and retry puts it back', () => {
  const g = createGame(lvl([stone(390, 250, 180)]));
  const x0 = g.blocks[0].x;
  for (let i = 0; i < 120; i++) step(g, { target: { x: 420, y: 110 } });
  assert.equal(g.blocks[0].x, x0, 'still while the walker waits');
  step(g, { go: true, target: { x: 420, y: 110 } });
  for (let i = 0; i < 20; i++) step(g, { target: { x: 420, y: 110 } });
  assert.notEqual(g.blocks[0].off, 0);
  step(g, { retry: true });
  assert.equal(g.blocks[0].x, x0);
});

test('the next position depends on the current state only, not on how it got there', () => {
  const make = (wander) => {
    const g = createGame(lvl([stone(390, 250, 180)]));
    for (const x of wander) for (let i = 0; i < 40; i++) step(g, { target: { x, y: 100 } });
    step(g, { go: true });
    g.blocks[0].off = 33;
    g.light.lx = 450;
    g.light.ly = 100;
    step(g, { target: { x: 450, y: 100 } });
    return g.blocks[0].off;
  };
  assert.equal(make([]), make([800, 200, 600]));
});

test('a stone that only looks shy never moves', () => {
  const g = createGame(lvl([{ x: 390, y: 250, w: 180, h: 26, looksShy: true }]));
  step(g, { go: true, target: { x: 420, y: 110 } });
  for (let i = 0; i < 60; i++) step(g, { target: { x: 420, y: 110 } });
  assert.equal(g.blocks[0].x, 390);
});

test('shy data is checked', () => {
  assert.deepEqual(validateLevel(lvl([stone(390, 250, 180)])), []);
  for (const shy of [{ back: 500 }, { min: 500 }, { home: 900 }, { park: 'left' }, { range: 0 }]) {
    assert.ok(validateLevel(lvl([stone(390, 250, 180, shy)])).length, JSON.stringify(shy));
  }
});

/** Solve a screen, replay the route, and report how far each block got from where it started. */
function solveAndReplay(def) {
  const res = solveScreen(def, 0, { quick: true, slackSteps: [0] });
  assert.ok(res.solved, 'the solver finds a route');
  const g = gameAtScreen(def, 0);
  const ctl = routeController([res.route]);
  const far = def.screens[0].blocks.map(() => 0);
  while (g.tick < 3600 && g.mode !== 'VICTORY') {
    step(g, ctl(g));
    g.blocks.forEach((b, i) => { far[i] = Math.max(far[i], Math.abs(b.off)); });
  }
  assert.equal(g.mode, 'VICTORY');
  assert.equal(g.deaths, 0);
  return far;
}

// the light cannot leave this zone, so it is always within range of the stone's home: the stone has to move
const NEAR = { zone: { x: 350, y: 26, w: 260, h: 110 }, light: { x: 590, y: 100 } };

test('the solver crosses a screen with a shy stone that has to move', () => {
  const far = solveAndReplay(lvl([stone(390, 250, 180)], NEAR));
  assert.ok(far[0] > 10);
});

test('the solver crosses a screen with a bold stone', () => {
  const far = solveAndReplay(lvl([stone(390, 250, 180, { bold: true })], NEAR));
  assert.ok(far[0] > 10);
});

test('the solver carries two stones at once', () => {
  solveAndReplay(lvl([stone(275, 275, 165), stone(425, 190, 165)], { light: { x: 180, y: 125 } }));
});

test('the human-like bot plays a screen with stones without breaking', () => {
  const g = createGame(lvl([stone(390, 250, 180), stone(560, 180, 120, { bold: true })]));
  const bot = createHuman(1);
  for (let i = 0; i < 2400; i++) {
    step(g, bot.act(g));
    bot.onEvents(drainEvents(g), g);
  }
  assert.ok(Number.isFinite(g.walker.x) && g.blocks.every((b) => Number.isFinite(b.x)));
});
