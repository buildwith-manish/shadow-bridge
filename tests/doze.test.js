import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, probeBlocks } from '../src/core/game.js';
import { biterPhase } from '../src/core/biter.js';
import { block, lamp, level, screen, withExit } from '../src/data/sections.js';
import { CONFIG } from '../src/config.js';

test('a Biter sleeps while its second lamp is briefly lit, and wakes when it goes dark', () => {
  const g = createGame(level({ id: 99, title: 't' }, [withExit(screen('bridge', {
    gap: [280, 680], light: [480, 60], blocks: [block(300, 250, 360, 28)],
    lamps: [lamp(800, 60, { aim: 0, spread: 5, blink: { on: 1, off: 2, phase: 0 } })],
    traps: [{ kind: 'biter', block: 0, bx: 150, bw: 60, at: 300, warn: 0.6, shut: 0.5, period: 2, doze: 0 }]
  }), 825)]));
  const x = 300 + 0.8 * CONFIG.WALK_SPEED; // would be shut
  const phase = (clock) => biterPhase(probeBlocks(g, 0, clock, x)[0].biter, x);
  assert.equal(phase(0.5), 'asleep');
  assert.equal(phase(1.5), 'shut');
});
