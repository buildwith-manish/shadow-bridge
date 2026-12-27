import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, probeBlocks, supportedWith } from '../src/core/game.js';
import { level, withExit } from '../src/data/sections.js';
import { DOZE, MIRROR_BITER } from '../src/data/drafts/level33.js';

for (const [name, scr] of [['second lamp', DOZE], ['turning mirror', MIRROR_BITER]]) {
  test(`${name}: at every step there is a light spot at some moment`, () => {
    const g = createGame(level({ id: 99, title: 't' }, [withExit(scr, 825)]));
    const z = scr.zone || { x: 100, y: 30, w: 760, h: 170 };
    for (let x = scr.gap.x0 + 10; x < scr.gap.x1; x += 10) {
      let ok = false;
      for (let c = 0; c < 6 && !ok; c += 0.5) {
        const blocks = probeBlocks(g, 0, c, x);
        for (let lx = z.x; lx <= z.x + z.w && !ok; lx += 10) {
          for (let ly = z.y; ly <= z.y + z.h && !ok; ly += 10) ok = supportedWith(g, 0, blocks, lx, ly, x);
        }
      }
      assert.ok(ok, `no light spot at x=${x}`);
    }
  });
}
