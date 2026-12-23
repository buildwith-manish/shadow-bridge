import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel } from '../src/core/compile.js';
import { createGame, step } from '../src/core/game.js';
import { level, screen, withExit, rail } from '../src/data/sections.js';

const def = () => level({ id: 96, title: 'rail test' }, [withExit(screen('railAlone'), 800)]);

test('a rail block slides only while the walker stands on its shadow, and goes back on retry', () => {
  const g = createGame(def());
  const x0 = g.blocks[0].x;
  for (let i = 0; i < 120; i++) step(g, { target: { x: 420, y: 110 } });
  assert.equal(g.blocks[0].x, x0, 'it waits while nobody stands on the shadow');
  step(g, { go: true, target: { x: 420, y: 110 } });
  for (let i = 0; i < 300 && g.mode === 'WALKING'; i++) step(g, { target: { x: 420, y: 110 } });
  assert.ok(g.blocks[0].x > x0);
  step(g, { retry: true });
  assert.equal(g.blocks[0].x, x0);
});

test('rail data is checked', () => {
  assert.deepEqual(validateLevel(def()), []);
  const two = def();
  two.screens[0].blocks = [rail(100, 100, 50, 20, 300), rail(400, 100, 50, 20, 500)];
  assert.ok(validateLevel(two).length);
});
