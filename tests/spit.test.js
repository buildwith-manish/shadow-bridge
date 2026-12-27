import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, drainEvents, step } from '../src/core/game.js';
import { block, level, screen, withExit } from '../src/data/sections.js';

test('a spitting Biter puts the walker back on the ledge without a death', () => {
  const g = createGame(level({ id: 99, title: 't' }, [withExit(screen('bridge', {
    gap: [280, 680], light: [480, 60], blocks: [block(300, 250, 360, 28)],
    traps: [{ kind: 'biter', block: 0, bx: 0, bw: 360, at: 300, shut: 1, period: 3, spit: true }]
  }), 825)]));
  let spat = false;
  let types = [];
  step(g, { go: true });
  for (let i = 0; i < 1500 && !spat; i++) {
    step(g);
    types = drainEvents(g).map((e) => e.type);
    spat = types.includes('spit');
  }
  assert.ok(spat);
  assert.ok(types.includes('respawn'));
  assert.equal(g.deaths, 0);
  assert.equal(g.mode, 'READY');
});
