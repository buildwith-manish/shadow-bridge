import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel } from '../src/core/compile.js';
import { castsShadow, createGame, probeBlocks, step } from '../src/core/game.js';
import { hazardsOf } from '../tools/bots/window.js';
import { block, ghost, level, screen, withExit } from '../src/data/sections.js';

const def = (traps) => level({ id: 97, title: 'ghost test' }, [withExit(screen('bridge', {
  gap: [500, 502], spawnX: 230, light: [215, 112], blocks: [block(350, 250, 200, 28)], traps
}), 800)]);
const walkTo = (g, x) => {
  step(g, { go: true });
  for (let i = 0; i < 2000 && g.mode === 'WALKING' && g.walker.x < x; i++) step(g);
};

test('a ghost casts no shadow', () => {
  const g = createGame(def([ghost(0)]));
  assert.equal(g.shadows.length, 0);
  assert.equal(createGame(def([])).shadows.length, 1);
});

test('a ghost that fades at a mark is solid before it and gone after the warning', () => {
  const g = createGame(def([ghost(0, { at: 300 })]));
  assert.equal(g.shadows.length, 1);
  walkTo(g, 300 + 175 * 0.9 + 5);
  assert.equal(g.shadows.length, 0);
  step(g, { retry: true });
  assert.equal(g.shadows.length, 1);
});

test('a light-shy ghost is real only for a far light', () => {
  const b = probeBlocks(createGame(def([ghost(0, { near: 150 })])), 0, 1)[0];
  assert.equal(castsShadow(b, 450, 200), false);
  assert.equal(castsShadow(b, 450, 60), true);
});

test('ghost data is checked, and only a ghost that changes is a timed hazard', () => {
  assert.deepEqual(validateLevel(def([ghost(0)])), []);
  assert.ok(validateLevel(def([ghost(3)])).length);
  assert.ok(validateLevel(def([ghost(0, { at: 10 })])).length);
  assert.deepEqual(hazardsOf(def([ghost(0)]).screens[0]), { kinds: [], unknown: [] });
  assert.deepEqual(hazardsOf(def([ghost(0, { at: 300 })]).screens[0]).kinds, ['ghost']);
});
