import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, probeBlocks, supportedWith } from '../src/core/game.js';
import { level, withExit } from '../src/data/sections.js';
import { SHRINK_INTRO } from '../src/data/drafts/level33.js';

test('screen 1: every step has a light spot, but a light left high fails once the reach fades', () => {
  const g = createGame(level({ id: 99, title: 't' }, [withExit(SHRINK_INTRO, 825)]));
  let highFails = false;
  for (let x = 250; x < 720; x += 10) {
    const blocks = probeBlocks(g, 0, 0, x);
    let ok = false;
    for (let lx = 100; lx <= 860 && !ok; lx += 10) {
      for (let ly = 40; ly <= 220 && !ok; ly += 10) ok = supportedWith(g, 0, blocks, lx, ly, x);
    }
    assert.ok(ok, `no light spot at x=${x}`);
    let high = false;
    for (let lx = 100; lx <= 860 && !high; lx += 10) high = supportedWith(g, 0, blocks, lx, 40, x);
    if (!high) highFails = true;
  }
  assert.ok(highFails, 'the fade never matters');
});
