import test from 'node:test';
import assert from 'node:assert/strict';
import { dipMessage, findDips } from '../tools/monotonic-check.js';

/** 300 runs with the given mean: half the runs one death below it, half one above. */
const data = (mean, runs = 300) => ({ deathsList: { 80: Array.from({ length: runs }, (_, i) => mean + (i % 2 ? 1 : -1)) } });

test('rising, flat and slightly falling levels pass', () => {
  const bot = { 1: data(2), 2: data(3), 3: data(3), 4: data(2.6), 5: data(4) };
  assert.deepEqual(findDips({ bot, ids: [1, 2, 3, 4, 5] }), []);
});

test('a deliberate dip is reported with both levels', () => {
  const bot = { 1: data(3), 2: data(4.43), 3: data(3.76) };
  const dips = findDips({ bot, ids: [3, 1, 2] });
  assert.equal(dips.length, 1);
  assert.deepEqual([dips[0].from, dips[0].to], [2, 3]);
  assert.ok(Math.abs(dips[0].drop - 0.67) < 1e-9);
  assert.match(dipMessage(dips[0]), /^level 3: monotonic: .*easier than level 2/);
});

test('small noisy samples widen the allowance', () => {
  const noisy = (mean) => ({ deathsList: { 80: Array.from({ length: 60 }, (_, i) => mean + (i % 2 ? 4 : -4)) } });
  assert.deepEqual(findDips({ bot: { 1: noisy(5), 2: noisy(4) }, ids: [1, 2] }), []);
  assert.equal(findDips({ bot: { 1: data(5), 2: data(4) }, ids: [1, 2] }).length, 1);
});

test('dev levels, gaps and missing data are not compared', () => {
  const bot = { 1: data(5), 3: data(1), 98: data(5), 99: data(0) };
  assert.deepEqual(findDips({ bot, ids: [1, 2, 3, 98, 99], dev: [99] }), []);
});
