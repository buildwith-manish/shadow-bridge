import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { analyzeBridge, createGame, drainEvents, portalFold, probeBlocks, step, supportedWith } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { windowScore } from '../tools/bots/mind.js';

/* Chapter 5: the Portal. One screen, one small block whose shadow (light straight above it) is about x 285-475. */
const BLOCK = { x: 330, y: 250, w: 100, h: 28 };
const lvl = (screen, id = 903) => ({ id, title: 'portal test', screens: [{ gap: { x0: 250, x1: 710 }, light: { x: 380, y: 100 }, blocks: [BLOCK], exitX: 825, ...screen }] });
const PORTAL = { a: 380, b: 600, r: 40 };

test('portal data: compiled to world x with a default radius, none when absent', () => {
  const g = createGame(lvl({ portal: { a: 380, b: 600 } }));
  assert.deepEqual(g.level.screens[0].portals, [{ a: 380, b: 600, r: CONFIG.PORTAL_R }]);
  assert.deepEqual(createGame(lvl({})).level.screens[0].portals, []);
});

test('portal data is validated: both rings, no overlap, inside the view, over the gap', () => {
  const bad = (portal) => validateLevel(lvl({ portal })).join(' | ');
  assert.equal(validateLevel(lvl({ portal: PORTAL })).length, 0);
  assert.match(bad({ a: 380 }), /needs a and b/);
  assert.match(bad({ a: 380, b: 420, r: 40 }), /overlap/);
  assert.match(bad({ a: 380, b: 600, r: 5 }), /r is 20-90/);
  assert.match(bad({ a: 100, b: 600 }), /portrait view/);
  assert.match(bad({ a: 140, b: 200, r: 20 }), /not over the gap/, 'inside the view, but both rings are left of the gap (x0 = 250)');
  assert.equal(bad({ a: 150, b: 250, r: 20 }), '', 'a ring whose edge reaches the gap is over the gap');
});

test('fold: standing in one ring you may lean on the other ring\'s shadow, at the same offset', () => {
  const s = createGame(lvl({ portal: PORTAL })).level.screens[0];
  assert.deepEqual(portalFold(s, 600), [380]);
  assert.deepEqual(portalFold(s, 570), [350]);
  assert.deepEqual(portalFold(s, 380), [600]);
  assert.deepEqual(portalFold(s, 641), [], 'outside the ring');
  assert.deepEqual(portalFold(s, 500), []);
});

test('a shadow that enters one ring comes out of the other (and only inside the ring)', () => {
  const withPortal = createGame(lvl({ portal: PORTAL }));
  const without = createGame(lvl({}));
  const bl = probeBlocks(withPortal, 0, 1, 0);
  const sup = (g, x) => supportedWith(g, 0, bl, 380, 100, x);
  assert.equal(sup(without, 380), true, 'the shadow of the block is under x = 380');
  assert.equal(sup(without, 600), false, 'nothing under x = 600');
  assert.equal(sup(withPortal, 600), true, 'the ring at 600 shows the shadow of the ring at 380');
  assert.equal(sup(withPortal, 570), true);
  assert.equal(sup(withPortal, 650), false, 'beyond the ring (r = 40)');
  assert.equal(sup(withPortal, 520), false, 'between the rings nothing is carried');
});

test('both directions: a shadow in the far ring appears in the near ring', () => {
  const g = createGame(lvl({ portal: PORTAL, light: { x: 600, y: 100 } }));
  const blocks = [{ x: 550, y: 250, w: 100, h: 28 }];
  assert.equal(supportedWith(g, 0, blocks, 600, 100, 380), true);
  assert.equal(supportedWith(g, 0, blocks, 600, 100, 350), true, 'ring A reaches 40 either side, 350 is 30 left of its centre');
  assert.equal(supportedWith(g, 0, blocks, 600, 100, 330), false, '330 is outside ring A (r = 40)');
});

test('the walker really stands on it: the live game agrees with the probe', () => {
  const g = createGame(lvl({ portal: PORTAL }));
  for (let i = 0; i < 20; i++) step(g, { target: { x: 380, y: 100 } });
  const a = analyzeBridge(g);
  const covered = (x) => a.segments.some((q) => x >= q.x0 && x <= q.x1);
  assert.ok(covered(380), 'under the block');
  assert.ok(covered(600), 'inside the far ring');
  assert.ok(!covered(520), 'between the rings');
});

test('stepping into a ring raises a portal event, once', () => {
  const g = createGame(lvl({ portal: PORTAL, blocks: [{ x: 300, y: 250, w: 420, h: 28 }] }));
  step(g, { go: true, target: { x: 510, y: 100 } });
  let n = 0;
  for (let i = 0; i < 600 && g.mode === 'WALKING'; i++) {
    step(g, { target: { x: 510, y: 100 } });
    n += drainEvents(g).filter((e) => e.type === 'portal').length;
  }
  assert.equal(n, 1);
});

test('the bot\'s eye knows the portal: the same spot scores well through a ring and badly without one', () => {
  const blocks = [{ x: 330, y: 250, w: 100, h: 28 }];
  const ring = [{ a: 380, b: 600, r: 40 }];
  const without = windowScore(380, 100, blocks, [600]);
  const through = windowScore(380, 100, blocks, [600], null, ring);
  assert.ok(without < 0);
  assert.ok(through > 10, `through the ring: ${through}`);
  assert.ok(windowScore(380, 100, blocks, [650], null, ring) < 0, 'outside the ring');
});
