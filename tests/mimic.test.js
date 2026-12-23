import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel } from '../src/core/compile.js';
import { createGame, step } from '../src/core/game.js';
import { block, level, lunge, screen, withExit } from '../src/data/sections.js';

const def = () => level({ id: 95, title: 'mimic test' }, [withExit(screen('bridge', {
  gap: [300, 460], spawnX: 230, light: [215, 112], blocks: [block(600, 250, 80, 26), block(250, 250, 120, 28)], traps: [lunge(0, 3, 400)]
}), 800)]);
const run = (waitS) => {
  const g = createGame(def());
  for (let i = 0; i < waitS * 120; i++) step(g);
  step(g, { go: true });
  for (let i = 0; i < 1200 && g.mode === 'WALKING' && g.walker.x < 450; i++) step(g);
  return g;
};

test('setting off before the Mimic leaps is death; waiting is safe', () => {
  assert.equal(run(0).deaths, 1);
  assert.equal(run(3.2).deaths, 0);
});

test('lunge data is checked', () => {
  assert.deepEqual(validateLevel(def()), []);
});
