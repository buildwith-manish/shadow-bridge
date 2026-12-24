import test from 'node:test';
import assert from 'node:assert/strict';
import { botStats, compare, MIN_REACHED, parseLogs, quitStats, realStats, renderReport } from '../tools/compare-real.js';
import { loadLevels } from '../tools/ci/layout.js';
import { createTelemetry } from '../src/telemetry.js';

const clear = (screen, deaths, seconds = 5) => ({ type: 'screen_clear', levelId: 1, screen, deaths_on_this_screen: deaths, seconds });
const death = (screen, n) => ({ type: 'screen_death', levelId: 1, screen, deaths_so_far_this_screen: n, secondsOnScreen: 1 });
const line = (anonId, events) => JSON.stringify({ anonId, events });
const bot = (deaths) => ({ deaths, times: deaths.map(() => 5) });

test('a deliberate divergence is flagged and sorted first', () => {
  // screen 2: real players die 6 times where the bot dies about once; screen 3: a smaller gap
  const text = Array.from({ length: 12 }, (_, i) =>
    line(`p${i}`, [{ type: 'session_start', anonId: `p${i}`, ts: i }, clear(1, 1), clear(2, 6, 20), clear(3, 2)])).join('\n');
  const steady = [0, 1, 1, 2];
  const rows = compare(realStats(parseLogs(text).players), new Map([[1, [bot(steady), bot(steady), bot(steady)]]]));
  assert.deepEqual(rows.map((r) => [r.key, r.flagged]), [['1.2', true], ['1.3', false], ['1.1', false]]);
  assert.equal(rows[0].realP50, 20);
  assert.match(renderReport(rows, { players: 12 }), /\| 1\.2 \| too few \(0\/0\) \|  \| HARDER \|/);
});

test('exports that overlap count each event once; bad lines are counted', () => {
  const a = [{ type: 'session_start', anonId: 'p', ts: 1 }, clear(1, 0)];
  const b = [...a, clear(2, 1)];
  for (const order of [[a, b], [b, a], [a, b.slice(1)]]) {
    const { players, badLines } = parseLogs(`${order.map((e) => line('p', e)).join('\n')}\nnot json\n`);
    assert.deepEqual(players, [b]);
    assert.equal(badLines, 1);
  }
});

test('unfinished and restarted screens are counted; an idle break does not split a visit', () => {
  const idle = { type: 'level_abandoned', levelId: 1 };
  const real = realStats([[death(1, 1), death(1, 2), idle, clear(1, 2), death(2, 1), death(2, 2), death(2, 1)]]);
  assert.deepEqual(real.get('1.1'), { deaths: [2], times: [5], unfinished: 0 });
  assert.deepEqual(real.get('1.2'), { deaths: [2, 1], times: [], unfinished: 2 });
});

test('the telemetry export is read as it is', () => {
  const mem = new Map();
  const t = createTelemetry({ storage: { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) } });
  const g = { level: { id: 1 }, time: 4, deaths: 1, deathsByScreen: [1], checkpoint: 0 };
  t.handle({ type: 'fall', screen: 0 }, g);
  t.handle({ type: 'win' }, g);
  assert.deepEqual(realStats(parseLogs(t.exportText()).players).get('1.1'), { deaths: [1], times: [4], unfinished: 0 });
});

test('bot stats give each screen its deaths and clear times', async () => {
  const lv = (await loadLevels()).find((l) => l.id === 1);
  const screens = botStats(lv.def, 3);
  assert.equal(screens.length, lv.def.screens.length);
  for (const s of screens) {
    assert.equal(s.deaths.length, 3);
    assert.ok(s.times.length > 0 && s.times.every((x) => x > 0));
  }
});

const start = { type: 'session_start' };
const quitEvent = { type: 'level_abandoned', levelId: 1 };
/** n sessions that all play the same events. */
const sessions = (n, ...events) => Array.from({ length: n }, () => [start, ...events]).flat();

test('a quit is put on the screen the player was on', () => {
  const q = quitStats([[
    start, clear(1, 0), quitEvent, // cleared screen 1, left on screen 2 without a death
    start, quitEvent, // left before anything happened: screen 1
    start, death(1, 1), quitEvent, clear(1, 1), // idle, came back: not a quit
    start, clear(1, 0), death(2, 1), quitEvent, quitEvent // gave up, restarted, gave up at once: one quit, screen 1
  ]]);
  assert.deepEqual(q.get('1.1'), { reached: 4, quit: 2 });
  assert.deepEqual(q.get('1.2'), { reached: 3, quit: 1 });
});

test('quit-rate outliers rank above a larger deaths gap, with a note for each case', () => {
  // 1.1: deaths far above the bot, nobody quits. 1.2: deaths as the bot, half quit on it
  const events = [
    ...sessions(20, clear(1, 9), clear(2, 1), clear(3, 1)),
    ...sessions(20, clear(1, 9), quitEvent)
  ];
  const usual = bot([1, 1, 1, 1]);
  const rows = compare(realStats([events]), new Map([[1, [usual, usual, usual]]]), quitStats([events]));
  assert.deepEqual(rows.map((r) => [r.key, r.quitOutlier]), [['1.2', true], ['1.1', false], ['1.3', false]]);
  assert.equal(rows[0].quitRate, 0.5);
  assert.match(rows[0].note, /likely confusion/);
  assert.match(rows[1].note, /hard but understood/);
  assert.match(renderReport(rows), /\| 1\.2 \| 50% \(20\/40\) \| high abandonment, normal deaths/);
});

test('no quit rate below the minimum sample size', () => {
  for (const [n, rate] of [[MIN_REACHED - 1, null], [MIN_REACHED, 1]]) {
    const events = sessions(n, quitEvent);
    const [row] = compare(realStats([events]), new Map([[1, [bot([0, 0])]]]), quitStats([events]));
    assert.equal(row.quitRate, rate);
    assert.equal(row.quitOutlier, rate != null);
    assert.equal(row.realMean, null); // only quits: still listed
  }
});
