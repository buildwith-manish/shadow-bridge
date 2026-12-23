import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLevel } from '../src/core/compile.js';
import { createGame, doorX, drainEvents, step } from '../src/core/game.js';
import { level, runner, screen, withExit } from '../src/data/sections.js';
import { createHuman } from '../tools/bots/human.js';
import { playBot } from '../tools/bots/play.js';
import { solveScreen } from '../tools/bots/solver.js';

const def = (door) => level({ id: 97, title: 'runner test' }, [withExit(screen('bridge', {
  gap: [500, 502], spawnX: 230, light: [215, 112], blocks: [{ x: 350, y: 250, w: 260, h: 28 }]
}), 720, door)]);

const walk = (g) => {
  step(g, { go: true });
  for (let i = 0; i < 2000 && g.mode === 'WALKING'; i++) step(g);
};

test('the door runs once, the walker still reaches it, and retry puts it back', () => {
  const g = createGame(def(runner(600, 840)));
  assert.equal(doorX(g.level, 0), 720);
  walk(g);
  assert.equal(g.mode, 'VICTORY');
  assert.ok(g.walker.x > 720 && g.walker.x <= 840);
  assert.equal(drainEvents(g).filter((e) => e.kind === 'runner').length, 1);
});

test('solver and human bot beat a runner door screen', () => {
  const lv = def(runner(600, 840));
  assert.ok(solveScreen(lv, 0, { quick: true }).solved);
  assert.ok(playBot(lv, createHuman(1), { maxSeconds: 60 }).won);
});

test('bad runner data is rejected', () => {
  assert.deepEqual(validateLevel(def(runner(600, 840))), []);
  assert.ok(validateLevel(def(runner(600, 700))).length);
  assert.ok(validateLevel(def(runner(600, 900))).length);
  assert.ok(validateLevel(def(runner(800, 840))).length);
});
