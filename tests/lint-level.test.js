import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { block, level, screen, withExit } from '../src/data/sections.js';
import { lintLevel } from '../tools/lint-level.js';

const cli = fileURLToPath(new URL('../tools/lint-level.js', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 60000 });
const broken = (opts) => level({ id: 94, title: 'broken' }, [withExit(screen('bridge', { gap: [200, 760], light: [215, 112], ...opts }), 825)]);

test('a known-good level passes from the command line', () => {
  const r = run('--level', '1');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /PASS: level 1/);
});

test('an invalid screen fails and the solver is not run on it', () => {
  const res = lintLevel(broken({ blocks: [] }));
  assert.equal(res.pass, false);
  assert.match(res.screens[0].msg, /needs at least one block.*solver not run/);
});

test('a valid screen that cannot be crossed fails in the solver', () => {
  // one small block, and a light zone too small to move it: the shadow cannot span the gap
  const res = lintLevel(broken({ blocks: [block(470, 250, 40, 24)], zone: { x: 200, y: 100, w: 40, h: 20 } }));
  assert.equal(res.pass, false);
  assert.equal(res.screens[0].msg, 'the solver found no route');
});

test('an unknown level is not a pass', () => {
  assert.equal(run('--level', '12345').status, 2);
});
