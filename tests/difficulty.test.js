import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, bandOf, chapterOf, meanOf } from '../src/data/chapters.js';
import { DEV_LEVELS } from '../src/data/dev-levels.js';
import { botChecks, targetOf } from '../tools/level-rules.js';
import { isBoss, meanTarget, targetBand } from '../src/data/difficulty.js';

const TOL = 1e-9;
// The ladder that tools/harden.js used to hold.
const LADDER = [5.0, 5.35, 5.7, 6.1, 6.5, 6.85, 7.15, 7.45, 7.7, 7.95];
const near = (got, want, what) => assert.ok(Math.abs(got - want) <= TOL, `${what}: got ${got}, want ${want}`);

test('targetBand gives each chapter band at the chapter centre', () => {
  CHAPTERS.forEach((c, i) => {
    const id = 3 + 5 * i;
    const [lo, hi] = targetBand(id);
    near(lo, c.deaths[0], `level ${id} low`);
    near(hi, c.deaths[1], `level ${id} high`);
  });
});

test('meanTarget gives the ladder values for levels 1-10', () => {
  LADDER.forEach((want, i) => near(meanTarget(i + 1), want, `level ${i + 1}`));
});

test('levels 1-200: all targets rise strictly and the mean stays inside the band', () => {
  for (let id = 1; id <= 200; id++) {
    const [lo, hi] = targetBand(id);
    const mean = meanTarget(id);
    assert.ok(lo > 0 && lo < mean && mean < hi, `level ${id}: ${lo} < ${mean} < ${hi}`);
    if (id === 1) continue;
    const [plo, phi] = targetBand(id - 1);
    assert.ok(lo > plo && hi > phi && mean > meanTarget(id - 1), `level ${id} does not rise`);
  }
});

test('isBoss is true for levels 10, 20, 30, 40, 50 and no other level up to 50', () => {
  const bosses = [];
  for (let id = 1; id <= 50; id++) if (isBoss(id)) bosses.push(id);
  assert.deepEqual(bosses, [10, 20, 30, 40, 50]);
});

test('ids that are not levels give null or false', () => {
  for (const id of [0, -10, 2.5, NaN, undefined]) {
    assert.equal(targetBand(id), null);
    assert.equal(meanTarget(id), null);
    assert.equal(isBoss(id), false);
  }
});

test('death rule: table up to level 50, formula to 150, frozen after, only dev levels exempt', () => {
  for (let id = 1; id <= 50; id++) assert.deepEqual(targetOf(id), chapterOf(id).deaths);
  for (const id of [51, 100, 150]) {
    assert.deepEqual(targetOf(id), targetBand(id));
    assert.equal(meanOf(id), meanTarget(id));
  }
  for (const id of [151, 200, 1000]) {
    assert.deepEqual(targetOf(id), targetBand(150));
    assert.equal(meanOf(id), meanTarget(150));
  }
  near(bandOf(151)[0], 113 / 3, 'frozen low');
  near(bandOf(151)[1], 889 / 15, 'frozen high');
  near(meanOf(151), 42.95, 'frozen mean');
  for (const id of [0, 2.5, undefined]) assert.equal(bandOf(id), null);
  for (const d of DEV_LEVELS) assert.equal(targetOf(d.id), null);
  const [lo] = targetBand(51);
  const data = (median) => ({ medianDeaths: { 80: median }, softAny: {} });
  assert.equal(botChecks(51, data(lo - 1)).deaths.status, 'FAIL');
  assert.equal(botChecks(51, data(lo + 1)).deaths.status, 'pass');
});

test('meanOf keeps the ladder values for levels 1-10', () => {
  LADDER.forEach((want, i) => near(meanOf(i + 1), want, `level ${i + 1}`));
});

test('meanOf stays inside the band and under its ceiling for levels 11-50', () => {
  for (let id = 11; id <= 50; id++) {
    const [lo, hi] = bandOf(id);
    assert.ok(meanOf(id) > lo && meanOf(id) < hi, `level ${id}: ${meanOf(id)} in ${lo}-${hi}`);
  }
});

test('meanOf rises from each level to the next across 1-50', () => {
  for (let id = 2; id <= 50; id++) assert.ok(meanOf(id) > meanOf(id - 1), `level ${id} does not rise`);
});
