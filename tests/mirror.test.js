import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createGame, mirrorStates, probeBlocks, reflections, lampLit, lampReaches, step, supportedWith, analyzeBridge } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { windowScore } from '../tools/bots/mind.js';
import { hazardsOf } from '../tools/bots/window.js';

/* Chapter 6: the wall mirror. One screen, one slab. Mirror on the right at x = 810, glass from 160 to 300.
 * For a light at (500, 100) the reflection sits at (1120, 100) and lights the ground from about 576 to 665. */
const SLAB = { x: 330, y: 250, w: 250, h: 28 };
const lvl = (mirror = {}, blocks = [SLAB]) => ({
  id: 901, title: 'mirror test',
  screens: [{ gap: { x0: 270, x1: 700 }, light: { x: 500, y: 100 }, zone: { x: 130, y: 26, w: 680, h: 120 }, blocks, exitX: 825, mirror: { x: 810, y0: 160, y1: 300, ...mirror } }]
});

test('the reflection is the light mirrored across the glass, and lights only what passes through it', () => {
  const g = createGame(lvl());
  const [L] = g.blocks.reflections;
  assert.deepEqual([L.x, L.y], [1120, 100]);
  assert.equal(lampReaches(L, 620), true);
  assert.equal(lampReaches(L, 540), false, 'too far: the light has to travel via the glass');
  assert.equal(lampReaches(L, 690), false, 'that ray passes under the glass');
  assert.equal(reflections(g.blocks.mirrors, 850, 100).length, 0, 'a light behind the mirror has no reflection');
});

test('an erasing reflection removes the bridge it lights, and a block in its way gives it back', () => {
  const open = createGame(lvl({}, [{ x: 330, y: 250, w: 300, h: 28 }]));
  const plain = Object.assign(probeBlocks(open, 0, 1, 0), { mirrors: [] });
  assert.equal(supportedWith(open, 0, plain, 500, 100, 620), true, 'the slab alone holds x = 620');
  assert.equal(supportedWith(open, 0, probeBlocks(open, 0, 1, 0), 500, 100, 620), false, 'the reflection erases it');
  const blocked = createGame(lvl({}, [{ x: 330, y: 250, w: 300, h: 28 }, { x: 700, y: 300, w: 90, h: 26 }]));
  const [L] = blocked.blocks.reflections;
  assert.equal(lampLit(L, blocked.blocks, 620), false, 'the second block shades the reflected light');
  assert.equal(supportedWith(blocked, 0, probeBlocks(blocked, 0, 1, 0), 500, 100, 620), true);
});

test('a helping reflection turns a block shadow into a bridge of its own, for the game and the bot alike', () => {
  const def = lvl({ helps: true }, [{ x: 720, y: 285, w: 70, h: 26 }]);
  const g = createGame(def);
  const bl = probeBlocks(g, 0, 1, 0);
  const [L] = reflections(bl.mirrors, 500, 100);
  let x = 576;
  while (x < 665 && !(lampReaches(L, x) && lampLit(L, [], x) && !lampLit(L, bl, x))) x++;
  assert.ok(x < 665, 'the block shades part of the reflected light');
  assert.equal(supportedWith(g, 0, bl, 500, 100, x + 3), true);
  assert.equal(supportedWith(g, 0, Object.assign(probeBlocks(g, 0, 1, 0), { mirrors: [] }), 500, 100, x + 3), false, 'no mirror, no bridge');
  assert.ok(windowScore(500, 100, bl, [x + 3], null, null, [bl.mirrors]) > windowScore(500, 100, bl, [x + 3]));
});

test('a mirror cracks when the walker passes its mark and goes out after the warning', () => {
  const g = createGame(lvl({ helps: true, break: { at: 400, warn: 0.7 } }));
  const s = g.level.screens[0];
  const at = (x) => mirrorStates(s, x)[0];
  assert.deepEqual([at(399).warn, at(399).broken], [false, false]);
  assert.deepEqual([at(401).warn, at(401).broken], [true, false]);
  assert.deepEqual([at(400 + 0.7 * CONFIG.WALK_SPEED + 1).warn, at(400 + 0.7 * CONFIG.WALK_SPEED + 1).broken], [false, true]);
  assert.equal(reflections([at(600)], 500, 100).length, 0, 'no reflection from a broken mirror');
  assert.deepEqual(hazardsOf(lvl({ break: { at: 400 } }).screens[0]).kinds, ['mirror-break']);
});

test('the walk and the ready check use the same reflection, and it follows the light', () => {
  const g = createGame(lvl({}, [{ x: 330, y: 250, w: 300, h: 28 }]));
  assert.equal(analyzeBridge(g).connected, false, 'part of the gap is lit by the reflection');
  for (let i = 0; i < 120; i++) step(g, { target: { x: 420, y: 100 } });
  assert.equal(g.blocks.reflections[0].x, 1200);
});

test('a mirror needs a place right of the gap and a zone in front of it', () => {
  assert.deepEqual(validateLevel(lvl()), []);
  assert.ok(validateLevel(lvl({ x: 600 })).length > 0);
  assert.ok(validateLevel(lvl({ y1: 370 })).length > 0);
  assert.ok(validateLevel(lvl({ break: { at: 800 } })).length > 0);
});
