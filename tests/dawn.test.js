import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createGame, dawnEdge, dawnTell, drainEvents, gameAtScreen, probeBlocks, snapshot, step, supportedWith, DAWN_WARN } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';

/* Chapter 9: the dawn wall. A pure function of the respawn clock and the walker's x, never random. */
// spawn 100, ledge to 280. The wall starts 250 behind the spawn and moves at 50 after 1 s: it is at the spawn at 6 s.
const WALL = { from: -150, speed: 50, delay: 1 };
const BLOCK = { x: 350, y: 250, w: 260, h: 28 };
const def = (dawn, blocks = [BLOCK]) => ({
  id: 903, title: 'dawn test',
  screens: [{ gap: { x0: 280, x1: 680 }, spawnX: 100, light: { x: 215, y: 112 }, blocks, exitX: 825, ...(dawn ? { dawn } : {}) }]
});
const run = (g, seconds, input = {}) => { for (let i = 0; i < Math.round(seconds / CONFIG.DT); i++) step(g, input); };
const wallOf = (d) => createGame(def(d)).level.screens[0].dawn[0];
const edge = (w, clock, walkerX = 100) => dawnEdge(w, 100, clock, walkerX);

test('the edge waits out the delay, then moves at its speed, the same at any clock', () => {
  const w = wallOf([WALL]);
  assert.equal(edge(w, 0), -150);
  assert.equal(edge(w, 1), -150);
  assert.ok(Math.abs(edge(w, 3) - -50) < 1e-9);
});

test('moves pause, retreat and lunge; stop is never passed', () => {
  const w = wallOf([{ ...WALL, moves: [{ at: 2, speed: 0 }, { at: 3, speed: -20 }, { at: 4, speed: 300 }], stop: 120 }]);
  assert.ok(Math.abs(edge(w, 2.5) - -100) < 1e-9, 'paused');
  assert.ok(Math.abs(edge(w, 4) - -120) < 1e-9, 'retreated');
  assert.ok(Math.abs(edge(w, 4.5) - 30) < 1e-9, 'lunged');
  assert.equal(edge(w, 20), 120, 'stopped');
});

test('the sky brightens DAWN_WARN before the wall starts or speeds up, not before it slows', () => {
  const s = createGame(def([{ ...WALL, moves: [{ at: 2, speed: 0 }, { at: 4, speed: 200 }] }])).level.screens[0];
  assert.equal(dawnTell(s, 1 - DAWN_WARN + 0.01)[0].coming, 50);
  assert.equal(dawnTell(s, 2 - DAWN_WARN + 0.01)[0].coming, null);
  assert.equal(dawnTell(s, 4 - DAWN_WARN + 0.01)[0].coming, 200);
});

test('a walker who waits too long is taken from the ledge, and the wall restarts behind the checkpoint', () => {
  const g = createGame(def([WALL]));
  run(g, 5.9);
  assert.equal(g.mode, 'READY');
  run(g, 0.2);
  assert.equal(g.mode, 'FALLING');
  assert.equal(g.deaths, 1);
  assert.ok(drainEvents(g).some((e) => e.type === 'trap' && e.kind === 'dawn'));
  run(g, CONFIG.FALL_TIME + 0.1);
  assert.equal(g.mode, 'READY');
  assert.ok(g.blocks.dawn[0].x < g.walker.x - 200, 'a fair distance behind again');
});

test('halt: a walker who keeps waiting stops the wall for good; one who goes early does not', () => {
  const g = createGame(def([{ ...WALL, halt: 4 }]));
  run(g, 10);
  assert.equal(g.mode, 'READY');
  assert.equal(g.deaths, 0);
  const w = wallOf([{ ...WALL, halt: 4 }]);
  assert.equal(edge(w, 10, 100), edge(w, 4, 100));
  // GO at clock 1: at clock 10 the walker has walked 9 s
  assert.ok(Math.abs(edge(w, 10, 100 + 9 * CONFIG.WALK_SPEED) - 300) < 1e-9);
});

test('a block the wall has overtaken casts no shadow; with eats false it still does', () => {
  const low = { x: 350, y: 250, w: 100, h: 28 };
  const shadows = (extra) => {
    const g = createGame(def([{ from: -150, speed: 400, delay: 0.6, kill: false, ...extra }], [low]));
    run(g, 0.1);
    const before = g.shadows.length;
    run(g, 3); // the edge is far past the block
    return [before, g.shadows.length];
  };
  assert.deepEqual(shadows({}), [1, 0]);
  assert.deepEqual(shadows({ eats: false }), [1, 1]);
});

test('a tall block shelters the walker on its far side', () => {
  const tall = { x: 350, y: 150, w: 60, h: 120, shade: 80 };
  const g = gameAtScreen(def([{ from: -150, speed: 400, delay: 0.6, stop: 600 }], [tall]), 0);
  const at = (x) => {
    const blocks = probeBlocks(g, 0, 10, 100);
    return supportedWith(g, 0, blocks, 215, 112, x);
  };
  assert.equal(probeBlocks(g, 0, 10, 100).dawn[0].x, 600);
  assert.equal(at(200), false, 'on the ledge, behind the edge, not sheltered');
  assert.equal(probeBlocks(g, 0, 10, 100)[0].dawnOut, false, 'the shelter is never eaten');
  assert.equal(at(700), true, 'ahead of the wall');
});

test('the shade ends where the data says', () => {
  const tall = { x: 150, y: 150, w: 60, h: 120, shade: 40 };
  const g = gameAtScreen(def([{ from: -150, speed: 400, delay: 0.6, stop: 270 }], [tall]), 0);
  const at = (x) => supportedWith(g, 0, probeBlocks(g, 0, 10, 100), 215, 112, x);
  assert.equal(at(160), true);
  assert.equal(at(250), true);
  assert.equal(at(251), false);
});

test('a front wall takes what is beyond its edge; a painted wall takes nothing', () => {
  const g = gameAtScreen(def([{ dir: -1, from: 900, speed: 100, delay: 0.6, stop: 500 }]), 0);
  assert.equal(supportedWith(g, 0, probeBlocks(g, 0, 30, 100), 215, 112, 825), false);
  assert.equal(supportedWith(g, 0, probeBlocks(g, 0, 30, 100), 215, 112, 200), true);
  const p = gameAtScreen(def([{ ...WALL, kill: false, eats: false }]), 0);
  assert.equal(supportedWith(p, 0, probeBlocks(p, 0, 30, 100), 215, 112, 100), true);
});

test('the same inputs give the same world twice (no randomness)', () => {
  const go = () => {
    const g = createGame(def([WALL]));
    for (let i = 0; i < 900; i++) step(g, { target: { x: 480, y: 112 }, go: i === 90 });
    return snapshot(g);
  };
  assert.equal(go(), go());
});

test('the validator rejects unfair walls', () => {
  assert.deepEqual(validateLevel(def([WALL])), []);
  assert.ok(validateLevel(def([{ ...WALL, delay: 0.2 }])).length, 'no warning');
  assert.ok(validateLevel(def([{ ...WALL, from: 50 }])).length, 'too close');
  assert.ok(validateLevel(def([{ ...WALL, from: 200 }])).length, 'ahead of the spawn');
  assert.ok(validateLevel(def([{ ...WALL, moves: [{ at: 1.2, speed: 200 }] }])).length, 'lunge without warning');
});
