import test from 'node:test';
import assert from 'node:assert/strict';
import { inMouth } from '../src/core/biter.js';
import { CONFIG } from '../src/config.js';

test('a yawning Biter shuts like any other but its patch still holds', () => {
  const t = { at: 300, warn: 0.6, shut: 0.5, period: 2 };
  const x = t.at + 0.8 * CONFIG.WALK_SPEED; // shut
  const blocks = (biter) => [{ x: 300, y: 250, w: 360, h: 28, biter: { ...biter, bx: 0, bw: 360 } }];
  assert.equal(inMouth(blocks(t), 480, 60, x), true);
  assert.equal(inMouth(blocks({ ...t, yawn: true }), 480, 60, x), false);
});
