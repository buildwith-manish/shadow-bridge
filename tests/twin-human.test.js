import test from 'node:test';
import assert from 'node:assert/strict';
import { windowScore } from '../tools/bots/mind.js';
import { createHuman } from '../tools/bots/human.js';
import { playBot } from '../tools/bots/play.js';

// the screen of twin-solver.test.js: a lamp at (345, 100) covers the gap, one at x 600 does not
const TWIN = { id: 905, title: 'twin human test', screens: [{ gap: { x0: 270, x1: 420 }, light: { x: 600, y: 100 },
  twinLight: { x: 660, y: 100 }, exitX: 825, blocks: [{ x: 300, y: 250, w: 90, h: 28 }] }] };
// the screen of door-behind.test.js: only the walking is tested
const BEHIND = { id: 906, title: 'door behind human test', screens: [{ gap: { x0: 400, x1: 420 }, spawnX: 340,
  light: { x: 500, y: 100 }, exitX: 250, doorBehind: true, blocks: [{ x: 330, y: 200, w: 200, h: 28 }] }] };

test('the human-like bot counts the shadow of the parked lamp', () => {
  const blocks = TWIN.screens[0].blocks;
  const args = [600, 100, blocks, [345]];
  assert.ok(windowScore(...args) < 0);
  assert.ok(windowScore(...args, null, null, null, false, null, { x: 345, y: 100 }) > 0);
});

test('the human-like bot crosses a twin lamp screen', () => {
  for (const seed of [1, 2, 3]) assert.equal(playBot(TWIN, createHuman(seed)).won, true, `seed ${seed}`);
});

test('the human-like bot walks to a door behind the start', () => {
  for (const seed of [1, 2, 3]) assert.equal(playBot(BEHIND, createHuman(seed)).won, true, `seed ${seed}`);
});
