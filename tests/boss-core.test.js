import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, glintOn, isSupported, probeBlocks, step, supportedWith } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { hurl } from '../src/data/sections.js';
import { windowScore } from '../tools/bots/mind.js';
import { hazardsOf } from '../tools/bots/window.js';

// the edges cover this narrow gap, so only the walking is tested
const screen = (extra = {}) => ({ gap: { x0: 400, x1: 420 }, spawnX: 200, light: { x: 500, y: 100 }, exitX: 700,
  blocks: [{ x: 500, y: 250, w: 90, h: 28 }], ...extra });
const lvl = (extra) => ({ id: 907, title: 'boss core test', screens: [screen(extra)] });
const THROW = { traps: [hurl(0, 260, { x: 800, y: 80 })] };

test('a thrown block is absent, then flies from the hand, then stays in its place', () => {
  const g = createGame(lvl(THROW));
  const at = (x) => probeBlocks(g, 0, 0, x)[0];
  const start = 260 + 175 * 0.8;
  assert.equal(at(250).gone, true);
  assert.equal(at(start - 1).gone, true);
  const mid = at(start + 175 * 0.3);
  assert.ok(!mid.gone && mid.x > 500 && mid.x < 800);
  const down = at(start + 175 * 2);
  assert.deepEqual([down.x, down.y], [500, 250]);
});

test('the raised hand shows before the throw', () => {
  const g = createGame(lvl(THROW));
  const seen = [];
  step(g, { go: true });
  for (let i = 0; i < 600 && g.mode === 'WALKING'; i++) {
    step(g);
    for (const e of g.events) if ((e.type === 'hand' || e.kind === 'throw') && !seen.some((q) => q.type === e.type)) seen.push({ type: e.type, x: g.walker.x });
  }
  assert.deepEqual(seen.map((e) => e.type), ['hand', 'trap']);
  assert.ok(seen[1].x - seen[0].x >= 175 * 0.6);
});

test('the glint shows before the controls reverse', () => {
  const g = createGame(lvl({ flip: { x: true, from: 380, glint: 0.8 } }));
  const s = g.level.screens[0];
  assert.equal(glintOn(s, 380 - 175 * 0.8 - 1), false);
  assert.equal(glintOn(s, 379), true);
  assert.equal(glintOn(s, 380), false);
});

test('the validator wants a hand, a long enough warning and a mark for the glint', () => {
  const errs = (e) => validateLevel(lvl(e)).join(' | ');
  assert.equal(errs(THROW), '');
  assert.match(errs({ traps: [{ kind: 'throw', block: 0, at: 260 }] }), /hand it is thrown from/);
  assert.match(errs({ traps: [hurl(0, 260, { x: 800, y: 80 }, 0.2)] }), /at least 0.6 s/);
  assert.match(errs({ flip: { x: true, glint: 0.8 } }), /glint shows/);
});

const FIGURE = { x: 560, y: 150, w: 90, h: 200 };
const last = (figureLamp) => ({ id: 908, title: 'figure test', screens: [{ gap: { x0: 270, x1: 500 }, light: { x: 700, y: 60 }, exitX: 825,
  blocks: [{ ...FIGURE, figure: true }],
  ...(figureLamp === undefined ? {} : { lamps: [{ x: 480, y: 60, aim: 110, spread: 60, ...(figureLamp ? { figure: true } : {}) }] }) }] });

test("the figure's own light cannot erase the figure's shadow, any other light can", () => {
  const held = (def) => {
    const g = createGame(def);
    step(g);
    const out = [];
    for (let x = 280; x <= 490; x += 5) {
      const walk = isSupported(g, x);
      assert.equal(supportedWith(g, 0, probeBlocks(g, 0, g.clock, g.walker.x), g.light.x, g.light.y, x), walk, `probe at ${x}`);
      out.push(walk);
    }
    return out;
  };
  const dark = held(last());
  assert.ok(dark.some(Boolean));
  assert.deepEqual(held(last(true)), dark);
  assert.notDeepEqual(held(last(false)), dark);
});

test("the figure's light needs the figure", () => {
  const def = last(true);
  def.screens[0].blocks = [FIGURE];
  assert.match(validateLevel(def).join(' | '), /needs the figure/);
});

test('the bot scorer and the window check know the boss', () => {
  const g = createGame(last(true));
  step(g);
  const blocks = probeBlocks(g, 0, g.clock, g.walker.x);
  const lamps = (figure) => [[{ ...g.level.screens[0].lamps[0], aim: (110 * Math.PI) / 180, spread: (60 * Math.PI) / 180, on: true, helps: false, figure }]];
  const xs = [];
  for (let x = 280; x <= 490; x += 5) xs.push(x);
  const score = (x, l) => windowScore(700, 60, blocks, [x], l);
  assert.ok(xs.some((x) => score(x, null) > 0));
  assert.ok(xs.every((x) => score(x, null) < 0 || score(x, lamps(true)) === score(x, null)));
  assert.ok(xs.some((x) => score(x, null) > 0 && score(x, lamps(false)) < 0));
  assert.deepEqual(hazardsOf(screen(THROW)), { kinds: ['throw'], unknown: [] });
});
