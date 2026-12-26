import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, drainEvents, probeBlocks, reflections, step, supportedWith } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { groundSpan, windowScore } from '../tools/bots/mind.js';

const SLAB = { x: 420, y: 220, w: 120, h: 28 };
const lvl = (extra = {}) => ({
  id: 905, title: 'boss mechanics test',
  screens: [{ gap: { x0: 280, x1: 680 }, light: { x: 450, y: 100 }, zone: { x: 130, y: 26, w: 700, h: 110 }, blocks: [SLAB], exitX: 825, ...extra }]
});

test('the twin copies the light left to right, only after its silver flash', () => {
  const def = lvl({ blocks: [{ x: 330, y: 220, w: 260, h: 28 }], twin: { x: 480, at: 330, warn: 0.7, spread: 40 } });
  assert.deepEqual(validateLevel(def), []);
  const g = createGame(def);
  assert.equal(g.blocks.reflections.length, 0, 'dark at the start');
  const [L] = reflections(probeBlocks(g, 0, 1, 600).mirrors, 400, 90);
  assert.deepEqual([L.x, L.y, L.helps], [560, 90, false]);
  let flashed = false;
  step(g, { go: true });
  for (let i = 0; i < 400 && g.mode === 'WALKING' && !flashed; i++) {
    step(g, {});
    flashed = drainEvents(g).some((e) => e.kind === 'twin');
  }
  assert.ok(flashed, 'the flash is announced');
  assert.equal(g.blocks.reflections.length, 0, 'the warning comes before the light');
});

test('a walker above needs the same shadow under its feet', () => {
  const one = createGame(lvl());
  const two = createGame(lvl({ upper: { y: 300 } }));
  assert.deepEqual(validateLevel(lvl({ upper: { y: 300 } })), []);
  assert.ok(validateLevel(lvl({ upper: { y: 240 } })).length, 'blocks must hang above it');
  const b1 = probeBlocks(one, 0, 1, 0);
  const b2 = probeBlocks(two, 0, 1, 0);
  let lost = 0;
  for (let x = 290; x < 680; x += 5) {
    const a = supportedWith(one, 0, b1, 450, 100, x);
    const b = supportedWith(two, 0, b2, 450, 100, x);
    assert.ok(a || !b);
    if (a && !b) lost++;
  }
  assert.ok(lost > 0, 'some ground spots do not hold both');
  assert.ok(groundSpan(450, 100, SLAB, 300)[1] < groundSpan(450, 100, SLAB)[1]);
  assert.ok(windowScore(450, 100, [SLAB], [640], null, null, null, false, { y: 300 }) < windowScore(450, 100, [SLAB], [640]));
});
