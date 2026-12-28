/* Level 35 "The Belly": the mechanics on their own, before any screen is in the game. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { blockPosition, gameAtScreen, supportedWith, probeBlocks } from '../src/core/game.js';
import { biterPhase, sneezeRide } from '../src/core/biter.js';
import { validateLevel } from '../src/core/compile.js';
import { level, screen, block, drift, withExit } from '../src/data/sections.js';

const lv = (blocks, traps) => level({ id: 935, title: 'belly' }, [
  withExit(screen('bridge', { gap: [240, 720], light: [330, 90], blocks, traps }), 825)
]);
const sneeze = (near = 60) => lv([block(330, 240, 120, 28)],
  [{ kind: 'biter', block: 0, bx: 10, bw: 90, at: 260, warn: 0.6, shut: 1, period: 2, yawn: true, sneeze: { near, from: 340, to: 690 } }]);

test('breathing bridge: blocks with the same drift rise and fall together', () => {
  const a = { x: 300, y: 230, motion: drift('y', 20, 1.5) };
  const b = { x: 500, y: 250, motion: drift('y', 20, 1.5) };
  for (const t of [0, 0.5, 1.3, 2.9]) {
    assert.ok(Math.abs((blockPosition(a, t).y - 230) - (blockPosition(b, t).y - 250)) < 1e-9);
  }
  assert.notEqual(blockPosition(a, 1).y, 230);
});

test('teeth close left to right: mouths with later marks snap shut later', () => {
  const firstShut = [300, 390, 480].map((at) => {
    const t = { at, warn: 0.6, shut: 1, period: 3 };
    let x = 0;
    while (biterPhase(t, x) !== 'shut') x++;
    return x;
  });
  assert.ok(firstShut[0] < firstShut[1] && firstShut[1] < firstShut[2], `${firstShut}`);
});

test('sneeze ride: a light close to the Biter carries the walker, a light far from it does not', () => {
  const g = gameAtScreen(sneeze(), 0);
  const blocks = probeBlocks(g, 0, 0, 500);
  assert.ok(sneezeRide(blocks, 390, 190, 500), 'close');
  assert.ok(!sneezeRide(blocks, 390, 40, 500), 'far');
  assert.ok(!sneezeRide(blocks, 390, 190, 700), 'past the stretch');
  assert.ok(supportedWith(g, 0, blocks, 390, 190, 680), 'held where no shadow reaches');
  assert.ok(!supportedWith(g, 0, blocks, 390, 40, 680), 'dropped without the tickle');
});

test('sneeze ride: the validator wants a distance the light can reach', () => {
  assert.deepEqual(validateLevel(sneeze()), []);
  assert.match(validateLevel(sneeze(CONFIG.LIGHT_RADIUS))[0], /sneeze needs a reachable distance/);
});
