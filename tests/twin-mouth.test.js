import test from 'node:test';
import assert from 'node:assert/strict';
import { windowScore } from '../tools/bots/mind.js';
import { gameAtScreen, probeBlocks, supportedWith } from '../src/core/game.js';

// Twin lamps: each lamp answers for its own mouths. The bot's eye has to agree with step().
const biter = { kind: 'biter', block: 0, bx: 0, bw: 200, at: 100, warn: 0.6, shut: 5, period: 9 };
const LV = { id: 907, title: 'twin mouth test', screens: [{ gap: { x0: 270, x1: 700 }, light: { x: 345, y: 100 },
  twinLight: { x: 700, y: 100 }, exitX: 825, blocks: [{ x: 300, y: 250, w: 200, h: 28 }], traps: [biter] }] };

const X = 400;
const HELD = { x: 345, y: 100 };
const FAR = { x: 900, y: 100 }; // casts nothing on X

function judge(held, parked) {
  const g = gameAtScreen(LV, 0);
  const blocks = probeBlocks(g, 0, 0, X); // the walker is far past the mark: the mouth is shut
  const engine = supportedWith(g, 0, blocks, held.x, held.y, X, parked);
  const bot = windowScore(held.x, held.y, blocks, [X], null, null, null, false, null, parked);
  return { engine, bot };
}

test('a shut mouth of the held lamp does not shut the parked lamp\'s shadow of another part', () => {
  const blocks = [{ x: 300, y: 250, w: 200, h: 28, biter: { ...biter, bw: 60 } }];
  // held lamp: the mouth (block 300-360) covers X; parked lamp: X comes from a part of the block with no mouth
  const held = windowScore(HELD.x, HELD.y, blocks, [X]);
  const parked = windowScore(FAR.x - 420, 100, blocks, [X]);
  const both = windowScore(HELD.x, HELD.y, blocks, [X], null, null, null, false, null, { x: FAR.x - 420, y: 100 });
  assert.equal(both, Math.max(held, parked));
});

test('the parked lamp\'s shadow is bitten by its own mouth', () => {
  const { engine, bot } = judge(FAR, HELD);
  assert.equal(engine, false);
  assert.ok(bot < 0, `bot ${bot}`);
});
