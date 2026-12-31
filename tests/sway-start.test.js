import test from 'node:test';
import assert from 'node:assert/strict';
import { createHuman } from '../tools/bots/human.js';
import { gameAtScreen, step } from '../src/core/game.js';

// Level 50: a swaying figure moves on the respawn clock, so the same GO time after every death meets the same figure.
const LV = { id: 908, title: 'sway start test', screens: [{ gap: { x0: 270, x1: 500 }, light: { x: 345, y: 100 }, exitX: 825,
  blocks: [{ x: 320, y: 230, w: 160, h: 28, figure: true, motion: { axis: 'x', amp: 40, speed: 2, phase: 0 } }] }] };

function goTick(falls) {
  const g = gameAtScreen(LV, 0);
  const bot = createHuman(4);
  for (let i = 0; i < falls; i++) bot.memory.falls.push({ screen: 0, x: 400 });
  for (let t = 0; t < 4000; t++) {
    const input = bot.act(g);
    if (input.go) return t;
    step(g, input);
  }
  return Infinity;
}

test('the human-like bot starts later after each fall on a swaying figure screen', () => {
  assert.ok(goTick(6) > goTick(0), `${goTick(6)} vs ${goTick(0)}`);
});
