import test from 'node:test';
import assert from 'node:assert/strict';
import { botStats, compare, parseLogs, realStats, renderReport } from '../tools/compare-real.js';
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
  assert.match(renderReport(rows, { players: 12 }), /\| 1\.2 \| HARDER \|/);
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
