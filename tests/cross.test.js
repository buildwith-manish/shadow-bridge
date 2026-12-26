import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createGame, drainEvents, probeBlocks, step, supportedWith } from '../src/core/game.js';
import { mothVelocity } from '../src/core/moth.js';
import { validateLevel } from '../src/core/compile.js';
import { windowScore } from '../tools/bots/mind.js';

const SLAB = { x: 330, y: 250, w: 260, h: 28 };
const lvl = (extra = {}) => ({
  id: 904, title: 'double cross test',
  screens: [{ gap: { x0: 280, x1: 680 }, light: { x: 300, y: 100 }, zone: { x: 130, y: 26, w: 660, h: 120 }, blocks: [SLAB], exitX: 825, ...extra }]
});

test('an unframed reversal starts at its mark, is heard first, and does not move the light', () => {
  const g = createGame(lvl({ flip: { x: true, from: 420 } }));
  assert.equal(g.controls.sx, 1, 'normal at the start');
  const finger = { x: 450, y: 100 }; // the shadow covers the whole gap from here
  for (let i = 0; i < 60; i++) step(g, { finger });
  step(g, { finger, go: true });
  let cueAt = null;
  let before = { ...g.light };
  for (let i = 0; i < 600 && g.controls.sx > 0 && g.mode === 'WALKING'; i++) {
    before = { lx: g.light.lx, ly: g.light.ly };
    step(g, { finger });
    if (cueAt === null && drainEvents(g).some((e) => e.kind === 'cue')) cueAt = g.walker.x;
  }
  assert.equal(g.controls.sx, -1);
  assert.ok(cueAt !== null && 420 - cueAt > CONFIG.WALK_SPEED * 0.6, `cue at ${cueAt}`);
  assert.ok(Math.hypot(g.light.lx - before.lx, g.light.ly - before.ly) < 0.5);
});

test('a frame flag changes nothing but the picture', () => {
  const g = createGame(lvl({ frame: true }));
  assert.equal(g.controls, null);
  assert.equal(g.level.screens[0].frame, true);
});

test('a hollow shadow holds nobody; the helping mirror shadow still does', () => {
  const plain = createGame(lvl());
  const hollow = createGame(lvl({ hollow: true }));
  const bl = probeBlocks(plain, 0, 1, 0);
  assert.equal(supportedWith(plain, 0, bl, 215, 112, 440), true);
  assert.equal(supportedWith(hollow, 0, probeBlocks(hollow, 0, 1, 0), 215, 112, 440), false);
  assert.ok(windowScore(215, 112, bl, [440], null, null, null, true) < 0);
  const helped = createGame(lvl({ hollow: true, mirror: { x: 810, y0: 150, y1: 310, helps: true } }));
  const hb = probeBlocks(helped, 0, 1, 0);
  let found = false;
  for (let lx = 400; lx <= 780 && !found; lx += 20) {
    for (let x = 290; x < 680 && !found; x += 10) found = supportedWith(helped, 0, hb, lx, 80, x);
  }
  assert.ok(found, 'some light position makes a solid reflected shadow');
});

test('the moth pulls the other way while the light is inside the mirror zone', () => {
  const def = lvl({ moths: [{ at: 430, dir: 'right', speed: 50, mirrorAt: 500 }] });
  assert.deepEqual(validateLevel(def), []);
  const m = createGame(def).level.screens[0].moths[0];
  assert.equal(mothVelocity(m, 0.1, 300)[0], 50);
  assert.equal(mothVelocity(m, 0.1, 600)[0], -50);
});
