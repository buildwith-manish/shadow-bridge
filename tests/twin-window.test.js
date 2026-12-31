import test from 'node:test';
import assert from 'node:assert/strict';
import { measureTrapWindow } from '../tools/bots/window.js';
import { gameAtScreen } from '../src/core/game.js';
import { searchScreen, solveScreen } from '../tools/bots/solver.js';

// Two slabs no single light joins: the second lamp has to be parked away from where it starts.
const biter = (block, bx, at) => ({ kind: 'biter', block, bx, bw: 60, at, warn: 0.6, shut: 0.6, period: 2.4 });
const LV = { id: 909, title: 'twin window test', screens: [{ gap: { x0: 240, x1: 700 }, light: { x: 330, y: 100 },
  twinLight: { x: 660, y: 90 }, zone: { x: 130, y: 26, w: 700, h: 130 }, exitX: 825,
  blocks: [{ x: 280, y: 240, w: 130, h: 26 }, { x: 530, y: 240, w: 130, h: 26 }], traps: [biter(0, 0, 250), biter(1, 70, 420)] }] };

test('the timing window of a twin lamp screen is measured with the second lamp parked where it has to be', () => {
  // 9 ticks early or late is the smallest window (150 ms): from the start spot there is no such route
  assert.equal(searchScreen(gameAtScreen(LV, 0), 0, 1, { speedFrac: 0.85, shift: 9 }).found, false);
  assert.ok(measureTrapWindow(LV, 0).widthMs >= 150);
});

test('a twin lamp screen that needs the second lamp carried elsewhere needs a moving light', () => {
  // the second lamp starts below the slabs, where it casts nothing
  const lv = { id: 910, title: 'twin still test', screens: [{ gap: { x0: 240, x1: 700 }, light: { x: 330, y: 100 },
    twinLight: { x: 660, y: 320 }, exitX: 825, blocks: [{ x: 280, y: 240, w: 130, h: 26 }, { x: 530, y: 240, w: 130, h: 26 }] }] };
  assert.equal(solveScreen(lv, 0, { quick: true, slackSteps: [0] }).needsMovement, true);
});
