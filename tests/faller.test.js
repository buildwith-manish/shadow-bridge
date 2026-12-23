import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { validateLevel } from '../src/core/compile.js';
import { createGame, probeBlocks, step } from '../src/core/game.js';
import { faller, level, screen, withExit } from '../src/data/sections.js';

const def = (traps) => level({ id: 98, title: 'faller test' }, [withExit(screen('bridge', {
  gap: [500, 502], spawnX: 230, light: [215, 112], blocks: [{ x: 350, y: 250, w: 260, h: 28 }], traps
}), 800)]);

test('faller drops only after the mark plus warning, and resets on retry', () => {
  const g = createGame(def([faller(0, 300, 0.2)]));
  step(g, { go: true });
  while (g.mode === 'WALKING' && g.walker.x < 300 + CONFIG.WALK_SPEED * 0.2) step(g);
  assert.equal(g.blocks[0].y, 250);
  for (let i = 0; i < 20 && g.mode === 'WALKING'; i++) step(g);
  assert.ok(g.blocks[0].y > 250);
  step(g, { retry: true });
  assert.equal(g.blocks[0].y, 250);
});

test('probeBlocks matches step() on every tick of a walk', () => {
  const g = createGame(def([faller(0, 290, 0.1)]));
  step(g, { go: true });
  while (g.mode === 'WALKING') {
    const before = g.walker.x;
    step(g);
    if (g.mode === 'VICTORY') break;
    assert.equal(g.blocks[0].y, probeBlocks(g, 0, g.clock, before)[0].y);
  }
});

test('bad faller data is rejected', () => {
  assert.deepEqual(validateLevel(def([faller(0, 300)])), []);
  assert.ok(validateLevel(def([faller(5, 300)])).length);
  assert.ok(validateLevel(def([faller(0, 10)])).length);
  assert.ok(validateLevel(def([faller(0, 300, 0)])).length);
});
