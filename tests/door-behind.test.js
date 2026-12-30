import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, progressX, step } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { faller } from '../src/data/sections.js';

// The whole gap is a ledge for this test: a narrow gap whose edges cover it, so only the walking is tested.
const screen = (extra = {}) => ({ gap: { x0: 400, x1: 420 }, spawnX: 340, light: { x: 500, y: 100 }, exitX: 250, doorBehind: true,
  blocks: [{ x: 330, y: 200, w: 200, h: 28 }], ...extra });
const lvl = (extra) => ({ id: 905, title: 'door behind test', screens: [screen(extra)] });

const walk = (g, seen) => {
  step(g, { go: true });
  for (let i = 0; i < 2000 && g.mode === 'WALKING'; i++) { step(g); seen?.(g); }
  return g;
};

test('the walker crosses, turns on the far ledge and wins at the door behind the start', () => {
  const g = createGame(lvl());
  let far = 0;
  walk(g, () => { far = Math.max(far, g.walker.x); });
  assert.equal(g.mode, 'VICTORY');
  assert.equal(far, g.level.turnX);
  assert.equal(g.walker.x, g.level.exitX);
  assert.ok(g.events.some((e) => e.type === 'turn'));
});

test('progress only counts up, so a fallen block does not rise again on the way back', () => {
  // the first block holds the walker; the second one, out of the way, is the one that falls
  const g = createGame(lvl({ blocks: [{ x: 330, y: 200, w: 200, h: 28 }, { x: 700, y: 120, w: 40, h: 28 }], traps: [faller(1, 350, 0.3)] }));
  let p = 0;
  let y = 0;
  walk(g, () => {
    assert.ok(progressX(g) >= p);
    assert.ok(g.blocks[1].y >= y);
    p = progressX(g);
    y = g.blocks[1].y;
  });
  assert.equal(g.mode, 'VICTORY');
  assert.ok(y > 120);
});

test('retry turns the walker the right way round again', () => {
  const g = createGame(lvl());
  step(g, { go: true });
  for (let i = 0; i < 2000 && !g.turned; i++) step(g);
  assert.equal(g.turned, true);
  step(g, { retry: true });
  assert.equal(g.turned, false);
});

test('the validator wants the door left of the spawn and nothing untried on the screen', () => {
  const errs = (e) => validateLevel(lvl(e)).join(' | ');
  assert.equal(errs(), '');
  assert.match(errs({ exitX: 390 }), /left of the spawn/);
  assert.match(errs({ wind: { period: 4 } }), /cannot be combined with wind/);
  assert.match(errs({ doorBehind: false }), /exit must be past the gap/);
});
