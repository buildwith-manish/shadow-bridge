import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { validateLevel } from '../src/core/compile.js';
import { createGame, drainEvents, probeBlocks, step } from '../src/core/game.js';
import { createHuman } from '../tools/bots/human.js';
import { hazardsOf, measureWindow } from '../tools/bots/window.js';
import { faller, level, screen, withExit } from '../src/data/sections.js';

const def = (traps) => level({ id: 98, title: 'faller test' }, [withExit(screen('bridge', {
  gap: [500, 502], spawnX: 230, light: [215, 112], blocks: [{ x: 350, y: 250, w: 260, h: 28 }], traps
}), 800)]);

test('faller drops only after the mark plus warning, and resets on retry', () => {
  const g = createGame(def([faller(0, 300, 0.2)]));
  step(g, { go: true });
  for (let i = 0; i < 2000 && g.mode === 'WALKING' && g.walker.x < 300 + CONFIG.WALK_SPEED * 0.2; i++) step(g);
  assert.equal(g.blocks[0].y, 250);
  for (let i = 0; i < 20 && g.mode === 'WALKING'; i++) step(g);
  assert.ok(g.blocks[0].y > 250);
  step(g, { retry: true });
  assert.equal(g.blocks[0].y, 250);
});

test('probeBlocks matches step() on every tick of a walk', () => {
  const g = createGame(def([faller(0, 290, 0.1)]));
  step(g, { go: true });
  for (let i = 0; i < 2000 && g.mode === 'WALKING'; i++) {
    const before = g.walker.x;
    step(g);
    if (g.mode === 'VICTORY') break;
    assert.equal(g.blocks[0].y, probeBlocks(g, 0, g.clock, before)[0].y);
  }
});

test('bad faller data is rejected', () => {
  assert.deepEqual(validateLevel(def([faller(0, 300)])), []);
  assert.ok(validateLevel(def([faller(5, 300)])).length);
  assert.ok(validateLevel(def([faller(0, 10)])).length);
  assert.ok(validateLevel(def([faller(0, 300, 0)])).length);
});

test('a trap event fires once per try and again after retry', () => {
  const g = createGame(def([faller(0, 300, 0.1)]));
  const fired = () => g.events.filter((e) => e.type === 'trap').length;
  step(g, { go: true });
  for (let i = 0; i < 2000 && g.walker.x < 450; i++) step(g);
  assert.equal(fired(), 1);
  step(g, { retry: true });
  step(g, { go: true });
  for (let i = 0; i < 2000 && g.walker.x < 450; i++) step(g);
  assert.equal(fired(), 2);
});

test('faller blocks are marked cracked unless the data says otherwise', () => {
  assert.equal(createGame(def([faller(0, 300)])).level.screens[0].blocks[0].cracked, true);
  assert.equal(createGame(def([faller(0, 300, 1, undefined, false)])).level.screens[0].blocks[0].cracked, false);
});

test('the human bot remembers a faller after it fired', () => {
  const lv = def([faller(0, 300, 0.1)]);
  const bot = createHuman(1);
  const g = createGame(lv);
  for (let i = 0; i < 3000 && !bot.memory.traps.size; i++) {
    step(g, bot.act(g));
    bot.onEvents(drainEvents(g), g);
  }
  assert.ok(bot.memory.traps.has('98:0:0'));
});

test('a faller screen has a measured timing window', () => {
  assert.deepEqual(hazardsOf(def([faller(0, 300)]).screens[0]), { kinds: ['faller'], unknown: [] });
  assert.equal(measureWindow(def([faller(0, 300)]), 0).widthMs, 600); // no real gap: any timing works
});
