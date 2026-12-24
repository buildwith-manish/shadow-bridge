import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { compileLevel, validateLevel } from '../src/core/compile.js';
import { shyDoorStep } from '../src/core/door.js';
import { createGame, liveDoorX, step } from '../src/core/game.js';
import { LEVELS } from '../src/data/levels.js';
import { createHuman } from '../tools/bots/human.js';
import { playBot } from '../tools/bots/play.js';

/* Chapter 4 additions: the shy door, the sneezing stone, the boss kind, and the data of levels 16-20.
 * Throwaway screens use raw level data (the format sections.js builds), like tests/shy.test.js. */

const SLAB = { x: 350, y: 250, w: 260, h: 28 };
// a one-screen level whose gap is only 2 wide, so the walker simply walks to the door (as in tests/runner.test.js)
const door = (shyDoor, extra = {}) => ({
  id: 903,
  title: 'shy door test',
  screens: [{ gap: { x0: 500, x1: 502 }, spawnX: 230, light: { x: 215, y: 112 }, blocks: [SLAB], exitX: 780, shyDoor, ...extra }]
});
const sdOf = (shyDoor) => compileLevel(door(shyDoor)).shyDoor;
const run = (sd, lightX, off, ticks) => {
  for (let i = 0; i < ticks; i++) off = shyDoorStep(sd, lightX, off);
  return off;
};
const flee = CONFIG.SHY_DOOR_SPEED * CONFIG.DT;
const back = CONFIG.SHY_DOOR_BACK * CONFIG.DT;

/* ---------- the shy door ---------- */

test('a shy door backs away from the light, stops at the edge of its fear, and does not jitter', () => {
  const sd = sdOf({ min: 730, max: 866 });
  assert.equal(sd.home, 780);
  assert.ok(sd.speed < CONFIG.WALK_SPEED, 'slower than the walker, so it can always be caught');
  assert.ok(Math.abs(shyDoorStep(sd, 700, 0) - flee) < 1e-9, 'light on the left: it goes right');
  assert.ok(Math.abs(shyDoorStep(sd, 860, 0) + flee) < 1e-9, 'light on the right: it goes left');
  const off = run(sd, 700, 0, 600);
  assert.ok(Math.abs(sd.home + off - 700 - sd.range) < 1e-6);
  assert.ok(Math.abs(shyDoorStep(sd, 700, off) - off) < 1e-6, 'no jitter at the edge');
});

test('a shy door stops at its limits and goes home, more slowly, when the light has left', () => {
  const sd = sdOf({ min: 730, max: 866 });
  assert.equal(run(sd, 800, 0, 1200), 730 - 780, 'a light on its right drives it to its left limit');
  assert.equal(run(sd, 790, 0, 1200), 730 - 780);
  assert.equal(run(sd, 760, 0, 1200), 866 - 780, 'a light on its left drives it to its right limit');
  assert.ok(Math.abs(shyDoorStep(sd, 100, 70) - (70 - back)) < 1e-9);
  assert.ok(Math.abs(run(sd, 100, 70, 600)) < 1e-9);
});

test('a returning door does not step back inside the fear range of a light by its home', () => {
  const sd = sdOf({ min: 730, max: 866 });
  assert.ok(Math.abs(shyDoorStep(sd, 700, 70) - 70) < 1e-9, 'home is between it and the light: it waits at the edge');
});

test('in the game the door moves only during the walk, retry puts it back, and the walker still reaches it', () => {
  const g = createGame(door({ min: 730, max: 866 }));
  for (let i = 0; i < 120; i++) step(g, { target: { x: 700, y: 100 } });
  assert.equal(g.doorOff, 0, 'still while the walker waits');
  assert.equal(liveDoorX(g), 780);
  step(g, { go: true, target: { x: 700, y: 100 } });
  for (let i = 0; i < 20; i++) step(g, { target: { x: 700, y: 100 } });
  assert.ok(g.doorOff > 0 && liveDoorX(g) > 780);
  step(g, { retry: true });
  assert.equal(g.doorOff, 0);
  assert.equal(liveDoorX(g), 780);
  // keep the light near the door the whole way: the door runs to its limit, and the walker is slower but gets there
  for (let i = 0; i < 60; i++) step(g, { target: { x: 700, y: 100 } });
  step(g, { go: true, target: { x: 700, y: 100 } });
  for (let i = 0; i < 2400 && g.mode === 'WALKING'; i++) step(g, { target: { x: 700, y: 100 } });
  assert.equal(g.mode, 'VICTORY');
  assert.ok(g.walker.x > 780 && g.walker.x <= 866);
  assert.equal(g.deaths, 0);
});

test('the human-like bot (the same core) beats a screen with a shy door', () => {
  assert.ok(playBot(door({ min: 730, max: 866 }), createHuman(1), { maxSeconds: 60 }).won);
});

test('shy door data is checked', () => {
  assert.deepEqual(validateLevel(door({ min: 730, max: 866 })), []);
  assert.deepEqual(validateLevel(door({})), [], 'the defaults are valid');
  for (const bad of [{ speed: 200 }, { speed: 0 }, { back: 500 }, { range: 0 }, { min: 400 }, { max: 900 }, { min: 800 }, { max: 700 }]) {
    assert.ok(validateLevel(door(bad)).length, JSON.stringify(bad));
  }
  assert.ok(validateLevel(door({}, { runner: { at: 600, to: 840, warn: 0.2 } })).length, 'not a shy door and a runner at once');
  const two = { id: 904, title: 'x', screens: [{ ...door({}).screens[0], exitX: undefined }, door({}).screens[0]] };
  assert.ok(validateLevel(two).length, 'only the last screen has a door');
});

test('levels without a shy door have no door state and the old door', () => {
  const g = createGame({ id: 905, title: 'x', screens: [{ gap: { x0: 500, x1: 502 }, spawnX: 230, light: { x: 215, y: 112 }, blocks: [SLAB], exitX: 780 }] });
  assert.equal(g.level.shyDoor, null);
  assert.equal(liveDoorX(g), 780);
  step(g, { go: true });
  for (let i = 0; i < 200; i++) step(g);
  assert.equal(g.doorOff, 0);
});

/* ---------- the sneezing stone ---------- */

const sneezy = (blocks, extra = {}) => ({
  id: 906,
  title: 'sneeze test',
  screens: [{ gap: { x0: 280, x1: 680 }, light: { x: 215, y: 112 }, blocks, exitX: 825, ...extra }]
});

test('a sneezing stone is plain data, validated, and never moves', () => {
  const blocks = [SLAB, { x: 700, y: 330, w: 70, h: 36, sneeze: { at: 540 } }];
  assert.deepEqual(validateLevel(sneezy(blocks)), []);
  assert.equal(compileLevel(sneezy(blocks)).screens[0].blocks[1].sneeze.at, 540);
  assert.equal(compileLevel(sneezy([SLAB])).screens[0].blocks[0].sneeze, null);
  const g = createGame(sneezy(blocks));
  const x0 = g.blocks[1].x;
  const y0 = g.blocks[1].y;
  step(g, { go: true, target: { x: 420, y: 110 } });
  for (let i = 0; i < 400; i++) step(g, { target: { x: 420, y: 110 } });
  assert.equal(g.blocks[1].x, x0);
  assert.equal(g.blocks[1].y, y0);
});

test('a sneezing stone cannot carry a trap or another motion', () => {
  const mk = (b, traps) => sneezy([SLAB, { x: 700, y: 330, w: 70, h: 36, sneeze: { at: 540 }, ...b }], traps ? { traps } : {});
  assert.ok(validateLevel(mk({}, [{ kind: 'faller', block: 1, at: 500, warn: 1 }])).length);
  assert.ok(validateLevel(mk({ shy: {} })).length);
  assert.ok(validateLevel(mk({ looksShy: true })).length);
  assert.ok(validateLevel(mk({ sneeze: { at: 100 } })).length, 'the mark is past the spawn point');
});

/* ---------- the boss kind ---------- */

test('a boss is the Mimic unless it says otherwise, and unknown kinds are rejected', () => {
  const mk = (boss) => sneezy([SLAB], { boss });
  assert.equal(compileLevel(mk({ x: 480, y: 70 })).screens[0].boss.kind, 'mimic');
  assert.equal(compileLevel(mk({ x: 480, y: 70, kind: 'shepherd' })).screens[0].boss.kind, 'shepherd');
  assert.deepEqual(validateLevel(mk({ x: 480, y: 70, kind: 'shepherd' })), []);
  assert.ok(validateLevel(mk({ x: 480, y: 70, kind: 'dragon' })).length);
  const mimic = LEVELS.find((l) => l.id === 10);
  assert.ok(mimic.screens.some((s) => s.boss), 'level 10 still has its boss');
  assert.ok(mimic.screens.every((s) => !s.boss || s.boss.kind === undefined), 'level 10 data is untouched');
});

/* ---------- the data of levels 16-20 ---------- */

const lv = (id) => LEVELS.find((l) => l.id === id);
const shyBlocks = (s) => s.blocks.filter((b) => b.shy);

test('levels 16-20 exist, are well formed, and are listed once, in order', () => {
  const ids = LEVELS.map((l) => l.id);
  assert.deepEqual(ids.slice(15, 20), [16, 17, 18, 19, 20]);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of [16, 17, 18, 19, 20]) assert.deepEqual(validateLevel(lv(id)), [], `level ${id}`);
  assert.deepEqual([16, 17, 18, 19, 20].map((id) => lv(id).screens.length), [3, 3, 6, 4, 3]);
});

test('levels 16 and 17: shy stones, and the rail-end park on 17.1', () => {
  for (const id of [16, 17]) assert.ok(lv(id).screens.every((s) => shyBlocks(s).length >= 1), `level ${id}: a shy stone on every screen`);
  assert.equal(shyBlocks(lv(16).screens[2]).length, 2, '16.3 has two shy stones');
  const park = shyBlocks(lv(17).screens[0])[0].shy;
  assert.ok(park.park === 'min' || park.park === 'max', '17.1 parks');
  assert.ok(lv(16).screens.every((s) => shyBlocks(s).every((b) => !b.shy.park)), 'level 16 has no park');
});

test('level 18 opens on the spinning block alone, mixes it with a Faller, then the stones, and ends on the harmless stone', () => {
  const [first, second, third, fourth, fifth, last] = lv(18).screens;
  assert.equal(first.id, 'spinAlone');
  assert.equal(first.blocks.length, 1);
  assert.ok(first.blocks[0].spin);
  assert.ok(!first.traps && !first.lamps && !first.wind, 'nothing else happens on the first screen');
  assert.ok(second.blocks.some((b) => b.spin) && second.traps.some((t) => t.kind === 'faller'), '18.2: the spinning block mixed with a Faller');
  assert.equal(shyBlocks(second).length, 0, '18.2 has no stone (spin + stone + Faller is too costly for the timing-window search)');
  assert.ok(shyBlocks(third).length === 1 && third.traps.some((t) => t.kind === 'faller'), '18.3: a shy stone and a Faller');
  assert.ok(fourth.lamps.length === 1 && shyBlocks(fourth).length === 1, '18.4: a shy stone and a lamp');
  assert.equal(shyBlocks(fifth).length, 3, '18.5: three stones');
  assert.equal(new Set(shyBlocks(fifth).map((b) => b.shy.range)).size, 3, 'with different fears, so they spread instead of stacking');
  assert.ok(last.blocks.some((b) => b.sneeze) && !last.traps, 'the last screen is the relief screen');
});

test('level 19: the stone that only looks shy, the bold stone, both together, and the shy door', () => {
  const [a, b, c, d] = lv(19).screens;
  assert.ok(a.blocks[0].looksShy && !a.blocks[0].shy);
  assert.ok(b.blocks[0].shy && b.blocks[0].shy.bold);
  assert.ok(c.blocks.some((x) => x.shy && x.shy.bold) && c.blocks.some((x) => x.shy && !x.shy.bold), '19.3: one bold, one shy');
  assert.ok(d.shyDoor && d.exitX != null);
  assert.ok(compileLevel(lv(19)).shyDoor, 'the compiled level has the door');
  assert.equal(compileLevel(lv(18)).shyDoor, null);
});

test('level 20: three phases, the Shepherd on each, and every attack has a full warning', () => {
  const L = lv(20);
  assert.equal(L.screens.length, 3);
  assert.ok(L.screens.every((s) => s.boss && s.boss.kind === 'shepherd'));
  const warn = CONFIG.LAMP_WARN; // 0.8 s, the chapter 4 warning
  let attacks = 0;
  for (const s of compileLevel(L).screens) {
    for (const t of s.traps) {
      attacks++;
      assert.equal(t.kind, 'faller', 'the only thing he sends is a stone');
      assert.ok(t.warn >= warn, `a stone is announced at least ${warn} s ahead`);
      assert.ok(s.blocks[t.block].shy, 'a sent stone is a shy stone');
    }
    for (const l of s.lamps) {
      attacks++;
      assert.ok(l.at != null && l.warn >= warn, 'a lamp he lights flickers first');
    }
  }
  assert.ok(attacks >= 3, 'two stones are sent in phase 1 and one lamp is lit in phase 2');
  assert.ok(L.screens[1].lamps.length === 1 && shyBlocks(L.screens[1]).length === 1, 'phase 2: a lamp and a stone to put in front of it');
  assert.equal(shyBlocks(L.screens[2]).length, 3, 'phase 3: three stones');
  assert.ok(L.screens[2].exitX != null);
});

test('chapter 4 keeps the chapter warning and at most two traps per screen', () => {
  for (const id of [16, 17, 18, 19, 20]) {
    for (const s of compileLevel(lv(id)).screens) {
      assert.ok(s.traps.length <= 2, `level ${id} screen ${s.index + 1}: ${s.traps.length} traps`);
      for (const t of s.traps) assert.ok(t.warn >= 0.8, `level ${id}: warning ${t.warn}`);
    }
  }
});
