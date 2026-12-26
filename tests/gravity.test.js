import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { viewY } from '../src/core/controls.js';
import { createGame, snapshot, step } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { level, screen, withExit } from '../src/data/sections.js';

const def = (ceil) => level({ id: 902, title: 'gravity test' }, [withExit(screen('bridge', {
  gap: [280, 680], light: [215, 112], blocks: [{ x: 350, y: 250, w: 260, h: 28 }], ...(ceil ? { ceil: true } : {})
}), 825)]);

test('a flipped screen is well formed, and only it carries the flag', () => {
  assert.deepEqual(validateLevel(def(true)), []);
  assert.equal(createGame(def(true)).level.screens[0].ceil, true);
  assert.equal('ceil' in createGame(def(false)).level.screens[0], false);
});

test('viewY mirrors a flipped screen top to bottom, is its own inverse, and leaves other screens alone', () => {
  const up = createGame(def(true)).level.screens[0];
  const plain = createGame(def(false)).level.screens[0];
  assert.equal(viewY(up, CONFIG.BRIDGE_Y), CONFIG.WORLD_H - CONFIG.BRIDGE_Y, 'the ground is drawn as the ceiling');
  assert.equal(viewY(up, viewY(up, 112)), 112);
  assert.equal(viewY(plain, 112), 112);
});

test('gravity flip changes the picture only: the same input gives the same walk', () => {
  const a = createGame(def(true));
  const b = createGame(def(false));
  for (let i = 0; i < 600; i++) {
    const input = { target: { x: 215 + i / 4, y: 100 }, go: i === 20 };
    step(a, input);
    step(b, input);
    assert.equal(snapshot(a), snapshot(b));
  }
});
