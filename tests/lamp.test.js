import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createGame, lampStates, lampLit, lampsAllow, probeBlocks, slideStep, step, supportedWith } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { runGame } from '../src/core/run.js';
import { hazardsOf } from '../tools/bots/window.js';

/* Chapter 3: the second lamp and the slider. Tiny levels, one screen each. */
const SLAB = { x: 350, y: 250, w: 260, h: 28 };
const lvl = (screen, id = 901) => ({ id, title: 'lamp test', screens: [{ gap: { x0: 280, x1: 680 }, light: { x: 215, y: 112 }, blocks: [SLAB], exitX: 825, ...screen }] });
const screenOf = (def) => createGame(def).level.screens[0];
const tick = (g, n) => { for (let i = 0; i < n; i++) step(g, {}); };

test('a lamp straight above a block is shaded where the block shades it, lit beyond', () => {
  const def = lvl({ lamps: [{ x: 480, y: 40 }] });
  const g = createGame(def);
  const [L] = lampStates(g.level.screens[0], 0, g.level.screens[0].spawnX);
  assert.equal(L.on, true);
  assert.equal(lampLit(L, g.blocks, 480), false, 'under the slab');
  assert.equal(lampLit(L, g.blocks, 150), true, 'far left of the slab, inside the beam');
});

test('the support rule: an erasing lamp wins over the player shadow, a helper lamp adds one', () => {
  const def = lvl({ lamps: [{ x: 800, y: 60, aim: 135, spread: 30 }] });
  const g = createGame(def);
  const bl = probeBlocks(g, 0, 1, 0);
  assert.equal(supportedWith(g, 0, bl, 480, 112, 600), false, 'x = 600 is lit by the lamp, the shadow does not count');
  assert.equal(supportedWith(g, 0, bl, 480, 112, 400), true, 'x = 400 is under the slab from the lamp too');
  const help = createGame(lvl({ lamps: [{ x: 800, y: 60, aim: 135, spread: 30, helps: true }] }));
  const bh = probeBlocks(help, 0, 1, 0);
  assert.equal(supportedWith(help, 0, bh, 215, 112, 400), true, 'a helper lamp makes its own shadow a bridge');
  assert.equal(lampsAllow([], bh, 400, false), false);
});

test('blink: on for `on` seconds, off for `off`, flickers before it comes on', () => {
  const s = screenOf(lvl({ lamps: [{ x: 480, y: 40, blink: { on: 1, off: 2 } }] }));
  const at = (t) => lampStates(s, t, s.spawnX)[0];
  assert.equal(at(0.5).on, true);
  assert.equal(at(1.5).on, false);
  assert.equal(at(1.5).warn, false);
  assert.equal(at(2.7).warn, true, '0.3 s before the next beat');
  assert.equal(at(3.2).on, true);
});

test('switch lamp: off, then flickers, then on after the mark plus its warning', () => {
  const s = screenOf(lvl({ lamps: [{ x: 480, y: 40, at: 400, warn: 0.8 }] }));
  const at = (x) => lampStates(s, 0, x)[0];
  assert.equal(at(s.spawnX).on, false);
  assert.equal(at(s.spawnX).warn, false);
  assert.equal(at(400 + 50).warn, true);
  assert.equal(at(400 + 50).on, false);
  assert.equal(at(400 + 0.8 * CONFIG.WALK_SPEED + 1).on, true);
});

test('sweep swings the aim, follow hangs ahead of the walker', () => {
  const s = screenOf(lvl({ lamps: [{ x: 480, y: 40, aim: 90, sweep: { amp: 30, period: 4 } }, { y: 60, follow: { dx: 80 } }] }));
  const a0 = lampStates(s, 0, 500)[0].aim;
  const a1 = lampStates(s, 1, 500)[0].aim; // a quarter period
  assert.ok(Math.abs(a0 - Math.PI / 2) < 1e-9);
  assert.ok(Math.abs(a1 - (Math.PI / 2 + (30 * Math.PI) / 180)) < 1e-9);
  assert.equal(lampStates(s, 0, 500)[1].x, 580);
});

test('a slider moves toward the light only while walking, at SLIDE_SPEED, inside its range', () => {
  const def = lvl({ blocks: [SLAB, { x: 600, y: 180, w: 100, h: 24, slide: { min: 300, max: 760 } }], light: { x: 215, y: 112 } });
  const g = createGame(def);
  tick(g, 120);
  assert.equal(g.blocks[1].off, 0, 'READY: it does not move');
  const sc = g.level.screens[0];
  const src = sc.blocks[1];
  let off = 0;
  for (let i = 0; i < 120; i++) off = slideStep(sc, g.blocks[1], src, 215, 112, 300, off);
  assert.ok(Math.abs(off + CONFIG.SLIDE_SPEED) < 1e-6, 'one second left at 120 units/s');
  for (let i = 0; i < 1200; i++) off = slideStep(sc, g.blocks[1], src, 215, 112, 300, off);
  assert.ok(Math.abs(src.x + off - src.slide.min) < 1e-6, 'stops at its range');
});

test('a lamp that nothing shades kills a walker the shadow alone would carry; without it the walker wins', () => {
  const ctl = () => (g) => (g.mode === 'READY'
    ? { target: { x: 480, y: 112 }, go: Math.abs(g.light.lx - 480) < 1 && Math.abs(g.light.ly - 112) < 1 }
    : { target: { x: 480, y: 112 } });
  const plain = runGame(lvl({}), ctl(), { maxSeconds: 20 });
  assert.equal(plain.mode, 'VICTORY');
  const lit = runGame(lvl({ lamps: [{ x: 800, y: 60, aim: 135, spread: 30 }] }), ctl(), { maxSeconds: 20 });
  assert.notEqual(lit.mode, 'VICTORY');
  assert.ok(lit.deaths >= 1);
});

test('the validator rejects bad lamps and clock mixes with no common period', () => {
  assert.deepEqual(validateLevel(lvl({ lamps: [{ x: 480, y: 40 }] })), []);
  assert.ok(validateLevel(lvl({ lamps: [{ x: 480, y: 40, aim: 200 }] })).length);
  assert.ok(validateLevel(lvl({ lamps: [{ x: 1, y: 40 }, { x: 2, y: 40 }, { x: 3, y: 40 }] })).length);
  assert.ok(validateLevel(lvl({ lamps: [{ x: 480, y: 40, blink: { on: 3, off: 4 } }, { x: 400, y: 40, sweep: { amp: 20, period: 11 } }] })).length, 'lcm 77 s');
  assert.deepEqual(validateLevel(lvl({ lamps: [{ x: 480, y: 40, blink: { on: 2, off: 2 } }, { x: 400, y: 40, blink: { on: 1, off: 1, phase: 1 } }] })), []);
});

test('window tool knows the new hazards', () => {
  const h = hazardsOf({ lamps: [{ blink: { on: 1, off: 1 } }, { sweep: { amp: 1, period: 1 } }, { at: 300 }, { follow: { dx: 1 } }], wind: { period: 4, gusts: [] }, traps: [] });
  assert.deepEqual(h.kinds, ['lamp-blink', 'lamp-follow', 'lamp-sweep', 'lamp-switch', 'wind']);
  assert.deepEqual(h.unknown, []);
});
