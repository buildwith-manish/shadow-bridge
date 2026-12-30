import test from 'node:test';
import assert from 'node:assert/strict';
import { gameAtScreen } from '../src/core/game.js';
import { parkSpots, searchScreen, solveScreen } from '../tools/bots/solver.js';
import { replayScreen } from '../tools/bots/route.js';

// one stone, a short gap: a lamp at (345, 100) throws a shadow over the whole gap, one at x 600 throws none on it
const SCREEN = { gap: { x0: 270, x1: 420 }, light: { x: 600, y: 100 }, twinLight: { x: 660, y: 100 }, exitX: 825,
  blocks: [{ x: 300, y: 250, w: 90, h: 28 }] };
const lvl = { id: 905, title: 'twin solver test', screens: [SCREEN] };
const route = (extra, path) => ({ screen: 0, goClock: 1, slice: 3, path: Array.from({ length: 60 }, (_, k) => path(k)), park: [345, 100], ...extra });

test('a route parks the second lamp before GO and that lamp holds the walker', () => {
  assert.equal(replayScreen(lvl, 0, route({}, () => [600, 100])).ok, true);
});

test('a route swap happens: the hand takes the parked lamp and keeps it on the bridge', () => {
  const path = (k) => (k < 5 ? [600, 100] : [345, 100]);
  assert.equal(replayScreen(lvl, 0, route({ swaps: [5] }, path)).ok, true);
  // without the swap the parked lamp alone still holds him; with the swap and the hand moving away, nothing does
  assert.equal(replayScreen(lvl, 0, route({ swaps: [5] }, () => [600, 100])).ok, false);
});

test('the still search counts the parked lamp', () => {
  const g = gameAtScreen(lvl, 0);
  assert.equal(searchScreen(g, 0, 1, { still: true, park: [345, 100] }).found, true);
  assert.equal(searchScreen(g, 0, 1, { still: true, park: [660, 100] }).found, true); // the held lamp can sit over the stone
});

test('the solver solves a twin screen and the route replays', () => {
  const g = gameAtScreen(lvl, 0);
  assert.deepEqual(parkSpots(g, 0)[0], [660, 100]);
  const res = solveScreen(lvl, 0, { quick: true, slackSteps: [0] });
  assert.equal(res.solved, true);
  assert.equal(replayScreen(lvl, 0, res.route).ok, true);
});
