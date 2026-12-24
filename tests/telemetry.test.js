import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, drainEvents, step } from '../src/core/game.js';
import { LEVELS } from '../src/data/levels.js';
import { DATA_KEY, IDLE_MS, MAX_STORED, createTelemetry } from '../src/telemetry.js';

const memory = () => {
  const m = new Map();
  return { writes: 0, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem(k, v) { this.writes++; m.set(k, String(v)); } };
};
const stored = (s) => JSON.parse(s.getItem(DATA_KEY)).events;
const types = (list) => list.map((e) => e.type);
const fake = (over) => ({ level: { id: 7 }, time: 0, deaths: 0, checkpoint: 0, deathsByScreen: [0, 0], ...over });

test('events wait in the queue until a flush, then the queue is empty', () => {
  const s = memory();
  const t = createTelemetry({ storage: s, now: () => 1000 });
  assert.deepEqual(types(stored(s)), ['session_start']);
  const writes = s.writes;
  const g = fake({ time: 3, deaths: 1, deathsByScreen: [1, 0] });
  t.handle({ type: 'go' }, g);
  t.handle({ type: 'fall', screen: 0 }, g);
  assert.equal(s.writes, writes, 'no write per event');
  t.flush();
  assert.deepEqual(stored(s)[1], { type: 'screen_death', levelId: 7, screen: 1, deaths_so_far_this_screen: 1, secondsOnScreen: 3 });
  t.flush();
  assert.equal(stored(s).length, 2, 'a second flush adds nothing');
});

test('screen clears and level completion', () => {
  const s = memory();
  const t = createTelemetry({ storage: s });
  const g = fake({ time: 10, deaths: 2, deathsByScreen: [2, 0] });
  t.handle({ type: 'go' }, g);
  g.checkpoint = 1;
  t.handle({ type: 'checkpoint', index: 1 }, g);
  g.time = 14;
  t.handle({ type: 'win' }, g);
  t.flush();
  assert.deepEqual(stored(s).slice(1), [
    { type: 'screen_clear', levelId: 7, screen: 1, deaths_on_this_screen: 2, seconds: 10 },
    { type: 'screen_clear', levelId: 7, screen: 2, deaths_on_this_screen: 0, seconds: 4 },
    { type: 'level_complete', levelId: 7, totalDeaths: 2, seconds: 14 }
  ]);
});

test('abandoned: idle, leaving the level, and a closed page', () => {
  let clock = 0;
  const s = memory();
  const t = createTelemetry({ storage: s, now: () => clock });
  const count = () => types(stored(s)).filter((x) => x === 'level_abandoned').length;
  t.handle({ type: 'go' }, fake());
  clock = IDLE_MS - 1; t.tick();
  assert.equal(count(), 0);
  clock = IDLE_MS; t.tick();
  assert.equal(count(), 1);
  t.handle({ type: 'go' }, fake());
  t.watch(fake({ level: { id: 8 } }));
  t.flush();
  assert.equal(count(), 2);
  t.handle({ type: 'go' }, fake({ level: { id: 9 } }));
  t.flush(); // the page closes here
  createTelemetry({ storage: s, now: () => clock });
  assert.equal(count(), 3);
  assert.deepEqual(types(stored(s)).slice(-2), ['level_abandoned', 'session_start']);
});

test('a real fall in the real game is recorded', () => {
  const s = memory();
  const t = createTelemetry({ storage: s });
  const g = createGame(LEVELS[0]);
  step(g, { go: true });
  for (let i = 0; i < 3000 && !g.deaths; i++) step(g);
  for (const ev of drainEvents(g)) t.handle(ev, g);
  t.flush();
  const death = stored(s).find((e) => e.type === 'screen_death');
  assert.equal(death.levelId, 1);
  assert.equal(death.screen, 1);
  assert.equal(death.deaths_so_far_this_screen, 1);
});

test('missing or broken storage never throws, and the export still has the events', () => {
  const boom = () => { throw new Error('denied'); };
  for (const storage of [null, undefined, { getItem: boom, setItem: boom }, { getItem: () => 'not json', setItem: boom }]) {
    const t = createTelemetry({ storage });
    const g = fake();
    t.handle({ type: 'go' }, g);
    t.handle({ type: 'win' }, g);
    t.tick();
    t.watch(fake());
    assert.deepEqual(types(JSON.parse(t.exportText()).events), ['session_start', 'screen_clear', 'level_complete']);
  }
});

test('stored events are capped', () => {
  const s = memory();
  const t = createTelemetry({ storage: s });
  const g = fake();
  for (let i = 0; i < MAX_STORED + 10; i++) t.handle({ type: 'fall', screen: 0 }, g);
  t.flush();
  assert.equal(stored(s).length, MAX_STORED);
});
