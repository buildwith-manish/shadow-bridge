import test from 'node:test';
import assert from 'node:assert/strict';
import { gameAtScreen } from '../src/core/game.js';
import { goClocks, solveScreen } from '../tools/bots/solver.js';
import { replayScreen } from '../tools/bots/route.js';
import { hazardsOf, measureWindow } from '../tools/bots/window.js';

/* Chapter 9: the solver, the replay and the window check understand the wall and the ice. */
const def = (extra) => ({
  id: 905, title: 'chase bots',
  screens: [{ gap: { x0: 280, x1: 680 }, light: { x: 215, y: 112 }, blocks: [{ x: 350, y: 250, w: 260, h: 28 }], exitX: 825, ...extra }]
});
const spawn = () => gameAtScreen(def({}), 0).level.screens[0].spawnX;
const ICE = () => ({ ice: { slip: 2, speed: 1.4, to: spawn() + 60 } });
const WALL = { dawn: [{ from: -200, speed: 30, delay: 1 }] };
const screenOf = (extra) => gameAtScreen(def(extra), 0).level.screens[0];

test('GO clocks: never after the slide, never after the wall has arrived', () => {
  assert.ok(goClocks(screenOf(ICE())).every((t) => t <= 2));
  const fast = goClocks(screenOf({ dawn: [{ from: spawn() - 100, speed: 50, delay: 1 }] })); // arrives at 3 s
  assert.ok(fast.length >= 2 && fast.every((t) => t < 3));
});

test('an ice screen is solved and its route replays', () => {
  const d = def(ICE());
  const res = solveScreen(d, 0, { quick: true });
  assert.equal(res.solved, true);
  assert.equal(replayScreen(d, 0, res.route).ok, true);
});

test('a wall screen is solved and its route replays', () => {
  const d = def(WALL);
  const res = solveScreen(d, 0, { quick: true });
  assert.equal(res.solved, true);
  assert.equal(replayScreen(d, 0, res.route).ok, true);
});

test('the window check counts the wall and the ice as hazards; a painted wall is none', () => {
  assert.deepEqual(hazardsOf(def(ICE()).screens[0]).kinds, ['ice']);
  assert.deepEqual(hazardsOf(def(WALL).screens[0]).kinds, ['dawn']);
  assert.deepEqual(hazardsOf(def({ dawn: [{ ...WALL.dawn[0], kill: false, eats: false }] }).screens[0]).kinds, []);
  for (const extra of [ICE(), WALL]) {
    const w = measureWindow(def(extra), 0);
    assert.equal(w.timed, true);
    assert.ok(w.widthMs >= 300, `window ${w.widthMs}`);
  }
});
