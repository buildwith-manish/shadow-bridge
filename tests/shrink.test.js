import test from 'node:test';
import assert from 'node:assert/strict';
import { lampReach } from '../src/core/shrink.js';

test('reach fades with walking, stops at the minimum, and a lantern restores it', () => {
  const s = { min: 200, over: 400, lanterns: [600] };
  assert.equal(lampReach(s, 620, 0, 0), 620);
  assert.equal(lampReach(s, 620, 0, 200), 410);
  assert.equal(lampReach(s, 620, 0, 599), 200);
  assert.equal(lampReach(s, 620, 0, 600), 620);
});

test('a faded reach stops a far block from casting on the ground', async () => {
  const { buildBlockShadowPolygon } = await import('../src/geometry.js');
  const b = { x: 100, y: 300, w: 80, h: 30 };
  assert.ok(buildBlockShadowPolygon(140, 40, b));
  assert.equal(buildBlockShadowPolygon(140, 40, { ...b, range: 200 }), null);
});
