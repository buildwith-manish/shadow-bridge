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
