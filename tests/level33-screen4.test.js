import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, probeBlocks, supportedWith } from '../src/core/game.js';
import { level, withExit } from '../src/data/sections.js';
import { THREE_BITERS } from '../src/data/drafts/level33.js';

test('screen 4: at every step some light spot holds the walker, whatever the mouths are doing', () => {
  const g = createGame(level({ id: 99, title: 't' }, [withExit(THREE_BITERS, 825)]));
  for (let x = 250; x < 720; x += 5) {
    const blocks = probeBlocks(g, 0, 0, x);
    let ok = false;
    for (let lx = 130; lx <= 830 && !ok; lx += 10) {
      for (let ly = 30; ly <= 150 && !ok; ly += 10) ok = supportedWith(g, 0, blocks, lx, ly, x);
    }
    assert.ok(ok, `no light spot at x=${x}`);
  }
});
