import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel } from '../src/core/compile.js';
import { createGame, step } from '../src/core/game.js';
import { level, plate, screen, withExit } from '../src/data/sections.js';
import { createHuman } from '../tools/bots/human.js';
import { playBot } from '../tools/bots/play.js';
import { solveScreen } from '../tools/bots/solver.js';
import { hazardsOf } from '../tools/bots/window.js';

const def = (traps) => level({ id: 96, title: 'plate test' }, [withExit(screen('bridge', {
  gap: [500, 502], spawnX: 230, light: [215, 112], blocks: [{ x: 350, y: 250, w: 260, h: 28 }], traps
}), 800)]);

test('a plate raises or drops its block once stepped on, and retry resets it', () => {
  for (const rest of [150, 320]) {
    const g = createGame(def([plate(0, 300, rest)]));
    step(g, { go: true });
    for (let i = 0; i < 2000 && g.walker.x < 300; i++) step(g);
    assert.equal(g.blocks[0].y, 250);
    for (let i = 0; i < 120 && g.mode === 'WALKING'; i++) step(g);
    assert.equal(g.blocks[0].y, rest);
    step(g, { retry: true });
    assert.equal(g.blocks[0].y, 250);
  }
});

test('solver and human bot beat a plate screen; it is a measured hazard', () => {
  const lv = def([plate(0, 300, 170)]);
  assert.ok(solveScreen(lv, 0, { quick: true }).solved);
  assert.ok(playBot(lv, createHuman(1), { maxSeconds: 60 }).won);
  assert.deepEqual(hazardsOf(lv.screens[0]).kinds, ['plate']);
});

test('bad plate data is rejected', () => {
  assert.deepEqual(validateLevel(def([plate(0, 300, 170)])), []);
  assert.ok(validateLevel(def([plate(0, 300)])).length);
  assert.ok(validateLevel(def([plate(0, 300, 380)])).length);
});
