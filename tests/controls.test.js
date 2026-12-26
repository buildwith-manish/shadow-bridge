import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step } from '../src/core/game.js';
import { toFinger } from '../src/core/controls.js';
import { block, level, screen, withExit } from '../src/data/sections.js';

const make = (flip) => level({ id: 99, title: 't' }, [withExit({ ...screen('bridge', {
  gap: [280, 680], light: [300, 100], blocks: [block(350, 250, 260, 28)]
}), ...(flip ? { flip } : {}) }, 825)]);
const drive = (g, input, n = 120) => { for (let i = 0; i < n; i++) step(g, input); return g.light; };

test('a reversed axis moves the light the other way, about its start; the other axis is normal', () => {
  const g = createGame(make({ x: true }));
  const L = drive(g, { finger: { x: 340, y: 120 } });
  assert.equal(Math.round(L.lx), 260);
  assert.equal(Math.round(L.ly), 120);
});

test('both axes reversed, and the arrow keys too', () => {
  const g = createGame(make({ x: true, y: true }));
  const L = drive(g, { finger: { x: 340, y: 120 } });
  assert.deepEqual([Math.round(L.lx), Math.round(L.ly)], [260, 80]);
  const k = createGame(make({ x: true }));
  drive(k, { move: { x: 1, y: 0 } }, 12);
  assert.ok(k.light.lx < 300);
});

test('input.target is a light position and is not reversed', () => {
  const g = createGame(make({ x: true, y: true }));
  assert.equal(Math.round(drive(g, { target: { x: 340, y: 120 } }).lx), 340);
});

test('toFinger gives the finger that puts the light on a point; a screen without flip maps one to one', () => {
  const g = createGame(make({ x: true, y: true }));
  const L = drive(g, { finger: toFinger(g.controls, { x: 350, y: 90 }) });
  assert.deepEqual([Math.round(L.lx), Math.round(L.ly)], [350, 90]);
  const n = createGame(make(null));
  assert.equal(n.controls, null);
  assert.equal(Math.round(drive(n, { finger: { x: 340, y: 120 } }).lx), 340);
});

test('control returns to normal at the mark without the light jumping, and a respawn reverses it again', () => {
  const g = createGame(make({ x: true, until: 480 }));
  const finger = { x: 280, y: 100 };
  drive(g, { finger });
  assert.equal(Math.round(g.light.lx), 320);
  step(g, { finger, go: true });
  for (let i = 0; i < 1200 && g.controls.sx < 0 && g.mode === 'WALKING'; i++) step(g, { finger });
  assert.equal(g.controls.sx, 1);
  assert.equal(Math.round(g.light.lx), 320);
  const at = g.light.lx;
  step(g, { finger: { x: 270, y: 100 } });
  assert.ok(g.light.lx < at, 'now the light follows the finger');
  step(g, { retry: true });
  assert.equal(g.controls.sx, -1);
});
