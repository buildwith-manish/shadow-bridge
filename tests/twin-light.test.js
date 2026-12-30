import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, snapshot, step, supportedWith, isSupported } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';

const screen = (extra = {}) => ({ gap: { x0: 270, x1: 700 }, light: { x: 300, y: 100 }, exitX: 825,
  blocks: [{ x: 330, y: 250, w: 90, h: 28 }, { x: 520, y: 250, w: 90, h: 28 }], ...extra });
const lvl = (extra) => ({ id: 904, title: 'twin lamp test', screens: [screen(extra)] });
const TWIN = { twinLight: { x: 660, y: 100 } };

test('a second lamp starts parked and both lamps cast shadows', () => {
  const g = createGame(lvl(TWIN));
  assert.deepEqual([g.second.lx, g.second.ly], [660, 100]);
  assert.equal(g.shadows.filter((s) => s.twin).length, 2);
  assert.equal(g.shadows.filter((s) => !s.twin).length, 2);
  assert.equal(createGame(lvl()).second, null);
});

test('swap exchanges the held lamp and the parked one', () => {
  const g = createGame(lvl(TWIN));
  step(g, { swap: true });
  assert.deepEqual([g.light.lx, g.second.lx], [660, 300]);
  assert.ok(g.events.some((e) => e.type === 'swap'));
  step(g, { target: { x: 640, y: 100 } });
  assert.ok(g.light.lx < 660);
  assert.equal(g.second.lx, 300); // the parked lamp does not follow the hand
});

test('retry puts both lamps back', () => {
  const g = createGame(lvl(TWIN));
  step(g, { swap: true });
  step(g, { retry: true });
  assert.deepEqual([g.light.lx, g.second.lx], [300, 660]);
});

test('swap does nothing on a screen with one lamp, and its snapshot is unchanged', () => {
  const a = createGame(lvl());
  const b = createGame(lvl());
  step(a, { swap: true });
  step(b);
  assert.equal(snapshot(a), snapshot(b));
});

test('either lamp can hold the walker, and the game and the probe agree', () => {
  const g = createGame(lvl(TWIN));
  const one = createGame(lvl());
  let onlyParked = 0;
  for (let x = 300; x <= 670; x += 5) {
    const both = isSupported(g, x);
    const held = supportedWith(g, 0, g.blocks, g.light.x, g.light.y, x);
    const parked = supportedWith(g, 0, g.blocks, g.second.x, g.second.y, x);
    assert.equal(held, isSupported(one, x));
    assert.equal(both, held || parked, `x=${x}`);
    assert.equal(both, supportedWith(g, 0, g.blocks, g.light.x, g.light.y, x, g.second), `x=${x}`);
    if (parked && !held) onlyParked++;
  }
  assert.ok(onlyParked > 0);
});

test('the validator accepts a second lamp and rejects one outside the zone', () => {
  const zone = { x: 130, y: 26, w: 400, h: 120 };
  const bad = (d) => JSON.stringify(validateLevel(d)).includes('second lamp');
  assert.ok(!bad(lvl(TWIN)));
  assert.ok(bad(lvl({ ...TWIN, zone })));
});

test('a cracked block that no trap drops stays where it is for the whole screen', () => {
  const g = createGame(lvl({ blocks: [{ x: 330, y: 250, w: 250, h: 28, cracked: true }] }));
  assert.equal(g.level.screens[0].blocks[0].cracked, true);
  step(g, { go: true });
  for (let i = 0; i < 600; i++) {
    step(g);
    assert.equal(g.blocks[0].y, 250);
    assert.equal(g.blocks[0].gone, false);
  }
});
