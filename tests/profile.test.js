import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, SLOTS } from '../src/cosmetics.js';
import { META_KEY, STARS_KEY, createProfile } from '../src/profile.js';
import { LEVELS } from '../src/data/levels.js';

const memory = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const ids = LEVELS.map((l) => l.id);
const make = (storage = memory()) => createProfile({ storage, levelIds: ids });
const clear = (p, n, stars = 3) => { for (let i = 0; i < n; i++) p.recordClear(i, stars); };

test('a new player: no coins, only level 1 open, Play goes to level 1, default items worn', () => {
  const p = make();
  assert.equal(p.coins(), 0);
  assert.equal(p.hasProgress(), false);
  assert.equal(p.isUnlocked(0), true);
  assert.equal(p.isUnlocked(1), false);
  assert.equal(p.continueIndex(), 0);
  assert.deepEqual(SLOTS.map((s) => p.equipped(s.id).id), ['gold', 'blue', 'slate', 'dust']);
});

test('existing stars are read unchanged and pay out at once; loading writes nothing to them', () => {
  const old = JSON.stringify({ 1: 3, 2: 2, 12: 1 });
  const storage = memory({ [STARS_KEY]: old });
  const p = make(storage);
  assert.equal(p.stars[0], 3);
  assert.equal(p.stars[11], 1);
  assert.equal(p.coins(), 3 * 10 + 6 * 5);
  assert.equal(p.isUnlocked(11), true, 'a level already cleared stays open');
  assert.equal(p.isUnlocked(12), true);
  assert.equal(p.isUnlocked(5), false);
  assert.equal(p.continueIndex(), 2);
  p.setSetting('sound', false);
  p.setLast(2);
  assert.equal(storage.getItem(STARS_KEY), old);
});

test('saving keeps better results and ids this build did not load', () => {
  const storage = memory({ [STARS_KEY]: JSON.stringify({ 1: 3, 999: 2 }) });
  const p = make(storage);
  assert.equal(p.recordClear(0, 1), 0);
  assert.equal(p.recordClear(1, 2), 20);
  assert.deepEqual([JSON.parse(storage.getItem(STARS_KEY))[1], JSON.parse(storage.getItem(STARS_KEY))[999]], [3, 2]);
  assert.equal(make(storage).stars[1], 2, 'a reload sees the new level');
});

test('coins: 10 a level, 5 a star, 50 a chapter, 200 for the game; replaying only pays for new stars', () => {
  const p = make();
  assert.equal(p.recordClear(0, 1), 15);
  assert.equal(p.recordClear(0, 1), 0);
  assert.equal(p.recordClear(0, 3), 10);
  clear(p, 4);
  assert.equal(p.recordClear(4, 3), 25 + 50);
  clear(p, ids.length);
  assert.equal(p.earned(), 1950);
});

test('purchases: need the coins, are charged once, persist, and rewards are never sold', () => {
  const storage = memory();
  const p = make(storage);
  assert.equal(p.buy('lamp', 'frost'), false);
  assert.equal(p.equip('lamp', 'frost'), false);
  clear(p, 5); // 175
  assert.equal(p.buy('lamp', 'frost'), true);
  assert.equal(p.coins(), 75);
  assert.equal(p.buy('lamp', 'frost'), false);
  assert.equal(p.coins(), 75);
  assert.equal(p.buy('lamp', 'violet'), false);
  assert.equal(p.buy('lamp', 'green'), false);
  assert.equal(p.buy('lamp', 'nothing'), false);
  assert.equal(p.equip('lamp', 'frost'), true);
  const again = make(storage);
  assert.equal(again.equipped('lamp').id, 'frost');
  assert.equal(again.coins(), 75);
});

test('all shop items can be bought with what the game pays', () => {
  const total = ITEMS.reduce((sum, i) => sum + (i.price || 0), 0);
  assert.equal(total, 1800);
  assert.ok(total <= 1950);
});

test('the old level rewards stay worn until the player chooses something else', () => {
  const p = make();
  clear(p, 20);
  assert.equal(p.equipped('walker').id, 'stone');
  assert.equal(p.equipped('lamp').id, 'green');
  assert.equal(p.equip('walker', 'blue'), true);
  assert.equal(p.equipped('walker').id, 'blue');
  clear(p, 30);
  assert.equal(p.equipped('walker').id, 'blue');
});

test('Play returns to the last unfinished level', () => {
  const p = make(memory({ [STARS_KEY]: JSON.stringify({ 1: 3, 2: 3, 3: 3, 10: 2 }) }));
  assert.equal(p.continueIndex(), 3);
  p.setLast(10); // level 11 is open after 10, and unfinished
  assert.equal(p.continueIndex(), 10);
  p.recordClear(10, 3);
  assert.equal(p.continueIndex(), 3);
});

test('reset erases progress, coins and purchases but keeps settings', () => {
  const storage = memory();
  const p = make(storage);
  clear(p, 10);
  p.buy('lamp', 'frost');
  p.setSetting('music', false);
  p.setLast(3);
  p.reset();
  assert.equal(p.coins(), 0);
  assert.equal(p.owns('lamp', 'frost'), false);
  assert.equal(p.hasProgress(), false);
  assert.equal(storage.getItem(STARS_KEY), null);
  assert.equal(p.settings.music, false);
  clear(p, 5);
  assert.equal(p.coins(), 175, 'nothing is still owed for the erased purchase');
});

test('left-handed is off at first, and is saved with the other settings', () => {
  const storage = memory({ [META_KEY]: JSON.stringify({ settings: { sound: false } }) }); // a save from before the setting
  const p = make(storage);
  assert.equal(p.settings.leftHanded, false);
  p.setSetting('leftHanded', true);
  assert.equal(make(storage).settings.leftHanded, true);
  assert.equal(make(storage).settings.sound, false);
});

test('broken or blocked storage never throws', () => {
  const bad = make(memory({ [STARS_KEY]: '{oops', [META_KEY]: '[1]' }));
  assert.equal(bad.coins(), 0);
  assert.equal(bad.settings.sound, true);
  const fail = () => { throw new Error('blocked'); };
  const p = make({ getItem: fail, setItem: fail, removeItem: fail });
  p.recordClear(0, 3);
  p.reset();
  assert.equal(p.coins(), 0);
});
