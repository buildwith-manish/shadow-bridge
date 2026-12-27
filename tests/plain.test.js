import test from 'node:test';
import assert from 'node:assert/strict';
import { drawBiter } from '../src/render-biter.js';

test('a plain Biter draws nothing until it warns, then shows before it bites', () => {
  let fills = 0;
  const ctx = new Proxy({}, { get: (o, k) => () => { if (k === 'fill') fills++; }, set: () => true });
  const t = { bx: 0, bw: 100, plain: true };
  const block = { x: 300, y: 250, w: 100, h: 28 };
  drawBiter(ctx, t, block, 'open', 400, 60);
  assert.equal(fills, 0);
  drawBiter(ctx, t, block, 'warn', 400, 60);
  assert.ok(fills > 2);
});
