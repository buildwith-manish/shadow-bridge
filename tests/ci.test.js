import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/data/levels.js';
import { DEV_LEVELS } from '../src/data/dev-levels.js';
import { level, screen, block, drift, withExit } from '../src/data/sections.js';
import { canonical, layoutHash, loadLevels } from '../tools/ci/layout.js';
import { botChecks, evaluate, needsRerun, targetOf } from '../tools/level-rules.js';
import { hazardsOf, measureWindow } from '../tools/bots/window.js';
import { BOT_NAMES, REACTS, ciSeed, makeCiBot } from '../tools/bots/ci-bots.js';
import { playBot } from '../tools/bots/play.js';

/* These tests check that the CI rules and tools CAN fail. A rule that cannot fail proves nothing. */

/* ---------- layout hash ---------- */

test('layout hash ignores title and hint, and key order, but not geometry', () => {
  const a = LEVELS[0];
  assert.equal(layoutHash(a), layoutHash({ ...a, title: 'other', hint: 'other' }));
  assert.equal(canonical({ b: 1, a: [2, { d: 1, c: 2 }] }), canonical({ a: [2, { c: 2, d: 1 }], b: 1 }));
  const moved = { ...a, screens: a.screens.map((s) => ({ ...s, gap: { ...s.gap, x1: s.gap.x1 + 1 } })) };
  assert.notEqual(layoutHash(a), layoutHash(moved));
});

test('loadLevels returns every shipped and dev level with a different hash each', async () => {
  const all = await loadLevels();
  assert.deepEqual(all.map((l) => l.id), [...LEVELS, ...DEV_LEVELS].map((l) => l.id));
  assert.equal(new Set(all.map((l) => layoutHash(l.def))).size, all.length);
  assert.deepEqual(all.filter((l) => l.dev).map((l) => l.id), DEV_LEVELS.map((l) => l.id));
});

/* ---------- the three bots ---------- */

test('strong / medium / weak are the human-like bot with a fixed 30 / 80 / 250 ms delay', () => {
  assert.deepEqual(REACTS, [30, 80, 250]);
  assert.deepEqual(Object.values(BOT_NAMES), ['strong', 'medium', 'weak']);
  for (const r of REACTS) {
    const bot = makeCiBot(r, ciSeed(1, 100000, 0));
    playBot(LEVELS[0], bot, { maxSeconds: 20 });
    assert.ok(bot.stats.delays.length > 20, 'the bot decided many times');
    for (const d of bot.stats.delays) assert.ok(Math.abs(d - r / 1000) < 1e-9, `delay ${d} is not ${r} ms`);
  }
});

test('seed ranges of different levels and of the 60-run and rerun shards never overlap', () => {
  const seen = new Set();
  for (const base of [100000, 200000, 300000, 400000]) {
    for (const lv of [1, 2, 3, 4, 5, 99]) {
      for (let i = 0; i < 100; i++) {
        const s = ciSeed(lv, base, i);
        assert.ok(!seen.has(s), `seed ${s} used twice`);
        seen.add(s);
      }
    }
  }
});

test('the same seed gives the same run (the CI is repeatable)', () => {
  const a = playBot(LEVELS[0], makeCiBot(80, 1234), { maxSeconds: 60 });
  const b = playBot(LEVELS[0], makeCiBot(80, 1234), { maxSeconds: 60 });
  assert.deepEqual(a, b);
});

/* ---------- PASS RULES can fail ---------- */

const bots = (over = {}) => ({
  medianDeaths: { 30: 3, 80: 3, 250: 3 },
  softAny: { 30: 0, 80: 0, 250: 0 },
  ...over
});

test('death target: the medium bot median must be inside the chapter range (levels 1-5 = 2-4)', () => {
  assert.deepEqual(targetOf(1), [2, 4]);
  assert.equal(targetOf(99), null);
  assert.equal(botChecks(1, bots({ medianDeaths: { 80: 0 } })).deaths.status, 'FAIL');
  assert.equal(botChecks(1, bots({ medianDeaths: { 80: 1.5 } })).deaths.status, 'FAIL');
  assert.equal(botChecks(1, bots({ medianDeaths: { 80: 2 } })).deaths.status, 'pass');
  assert.equal(botChecks(1, bots({ medianDeaths: { 80: 4 } })).deaths.status, 'pass');
  assert.equal(botChecks(1, bots({ medianDeaths: { 80: 4.5 } })).deaths.status, 'FAIL');
  assert.equal(botChecks(99, bots({ medianDeaths: { 80: 0 } })).deaths.status, 'n/a');
  // only the MEDIUM bot counts for the target
  assert.equal(botChecks(1, bots({ medianDeaths: { 30: 0, 80: 3, 250: 40 } })).deaths.status, 'pass');
});

test('soft-lock: one bad run of any bot fails the level, evidence of both run sets counts', () => {
  for (const r of REACTS) {
    const soft = { 30: 0, 80: 0, 250: 0, [r]: 1 };
    assert.equal(botChecks(1, bots({ softAny: soft })).softlock.status, 'FAIL');
  }
  assert.equal(botChecks(1, bots()).softlock.status, 'pass');
  assert.equal(botChecks(1, undefined).softlock.status, 'MISSING');
});

test('rerun picks failing levels and levels within 1 death of a limit', () => {
  assert.equal(needsRerun(1, bots({ medianDeaths: { 80: 0 } })), true);
  assert.equal(needsRerun(1, bots({ medianDeaths: { 80: 2.5 } })), true);
  assert.equal(needsRerun(1, bots({ medianDeaths: { 80: 3 } })), false);
  assert.equal(needsRerun(1, bots({ softAny: { 30: 0, 80: 1, 250: 0 } })), true);
  assert.equal(needsRerun(99, bots({ medianDeaths: { 80: 0 } })), false);
});

test('evaluate: unsolvable, tight window and missing data are failures, never silent passes', () => {
  const ok = { solved: true, screens: [{ screen: 1, solved: true }] };
  const win = { pass: true, screens: [] };
  const good = evaluate({ ids: [1], bot: { 1: bots() }, solve: { 1: ok }, windows: { 1: win } });
  assert.equal(good.failures.length, 0);
  assert.equal(good.rows[0].result, 'PASS');

  const unsolved = evaluate({ ids: [1], bot: { 1: bots() }, solve: { 1: { solved: false, screens: [{ screen: 2, solved: false }] } }, windows: { 1: win } });
  assert.equal(unsolved.rows[0].solvable.status, 'FAIL');

  const tight = evaluate({ ids: [1], bot: { 1: bots() }, solve: { 1: ok }, windows: { 1: { pass: false, screens: [{ screen: 1, pass: false, widthMs: 100, required: 150 }] } } });
  assert.equal(tight.rows[0].window.status, 'FAIL');
  assert.match(tight.failures[0].msg, /window 100 ms, needs 150 ms/);

  const missing = evaluate({ ids: [1], bot: {}, solve: {}, windows: {} });
  assert.equal(missing.failures.length, 4);
  assert.ok(missing.failures.every((f) => f.rule === 'data'));
  assert.equal(missing.rows[0].result, 'FAIL');
});

/* ---------- the window tool can fail ---------- */

test('hazardsOf: a moving block is a timed hazard, a trap this tool cannot measure is reported as unknown', () => {
  assert.deepEqual(hazardsOf({ blocks: [{ x: 1, y: 2, w: 3, h: 4 }] }), { kinds: [], unknown: [] });
  assert.deepEqual(hazardsOf({ blocks: [{ x: 1, y: 2, w: 3, h: 4, motion: drift('x', 10, 1, 0) }] }), { kinds: ['drift'], unknown: [] });
  assert.deepEqual(hazardsOf({ blocks: [], traps: [{ kind: 'portal' }] }).unknown, ['portal']);
  assert.deepEqual(hazardsOf({ blocks: [], traps: [{ kind: 'faller' }] }), { kinds: ['faller'], unknown: [] });
});

const moving = withExit(screen('bridge', {
  gap: [200, 760], light: [225, 118],
  blocks: [block(255, 270, 145, 25), block(412, 208, 136, 25, drift('x', 56, 0.72, 1.9)), block(560, 270, 145, 25)]
}), 848);

test('measureWindow: a still screen has no window to measure', () => {
  assert.equal(measureWindow(level({ id: 900, title: 't' }, [LEVELS[0].screens[0]]), 0).timed, false);
});

test('measureWindow: reports a window of 0 when no GO clock works (needs 400 units of slack: impossible)', () => {
  const lv = level({ id: 901, title: 'moving' }, [moving]);
  const m = measureWindow(lv, 0, { slack: 400, step: 1.0 });
  assert.equal(m.timed, true);
  assert.equal(m.feasible, 0);
  assert.equal(m.unbounded, false);
  assert.equal(m.widthMs, 0);
});

test('measureWindow: a coarse scan of the real drifting level finds working GO clocks', () => {
  const lv = level({ id: 902, title: 'moving' }, [moving]);
  const m = measureWindow(lv, 0, { slack: 30, step: 1.0 });
  assert.equal(m.timed, true);
  assert.ok(m.feasible > 0, 'at least one GO clock works');
  assert.ok(m.unbounded || m.widthMs >= 0);
});
