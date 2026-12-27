import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, probeBlocks, supportedWith } from '../src/core/game.js';
import { block, level, screen, withExit } from '../src/data/sections.js';

test('a friendly Biter holds the walker across its carry stretch only', () => {
  const g = createGame(level({ id: 99, title: 't' }, [withExit(screen('bridge', {
    gap: [280, 680], light: [480, 60], blocks: [block(300, 250, 100, 28)],
    traps: [{ kind: 'biter', block: 0, bx: 0, bw: 100, at: 290, shut: 0.5, period: 2, yawn: true, carry: { from: 360, to: 600 } }]
  }), 825)]));
  const held = (x) => supportedWith(g, 0, probeBlocks(g, 0, 0, x), 200, 60, x);
  assert.equal(held(500), true);
  assert.equal(held(650), false);
});
