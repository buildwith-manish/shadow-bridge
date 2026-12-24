import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/data/levels.js';
import { validateLevel } from '../src/core/compile.js';
import { createGame } from '../src/core/game.js';
import { CONFIG } from '../src/config.js';
import { hazardsOf } from '../tools/bots/window.js';

/* Chapter 5 level data (21-25). Written in a build step, first run in the final step. */
const lv = (id) => LEVELS.find((l) => l.id === id);
const screensOf = (id) => createGame(lv(id)).level.screens;

test('levels 21-25 exist in order after level 20, and are valid', () => {
  const ids = LEVELS.map((l) => l.id);
  assert.deepEqual(ids.slice(20, 25), [21, 22, 23, 24, 25]);
  for (const id of [21, 22, 23, 24, 25]) assert.deepEqual(validateLevel(lv(id)), [], `level ${id}`);
});

test('screen counts: 4, 4, 5 (the Portal alone first), 4, 4', () => {
  assert.deepEqual([21, 22, 23, 24, 25].map((id) => lv(id).screens.length), [4, 4, 5, 4, 4]);
});

test('every moth is seen before it can hurt: a landing needs 0.7 s of warning on screen first', () => {
  for (const id of [21, 22, 23, 24, 25]) {
    for (const s of screensOf(id)) {
      for (const m of s.moths.filter((q) => q.acts)) {
        if (m.at != null) assert.ok(m.at >= s.spawnX + CONFIG.WALK_SPEED * CONFIG.MOTH_WARN, `level ${id}: moth mark ${m.at}`);
        else if (m.fast == null) assert.ok(m.land >= CONFIG.MOTH_WARN + 0.3, `level ${id}: land ${m.land}`);
      }
    }
  }
});

test('traps carry the chapter 5 warning of 0.7 s (a Faller, a Ghost with a mark, a switch lamp)', () => {
  for (const id of [21, 22, 23, 24, 25]) {
    for (const s of screensOf(id)) {
      for (const t of s.traps) if (t.kind === 'faller' || (t.kind === 'ghost' && t.at != null)) assert.ok(t.warn <= 0.7 + 1e-9, `level ${id} trap warn ${t.warn}`);
      for (const l of s.lamps) if (l.at != null) assert.ok(l.warn <= 0.7 + 1e-9, `level ${id} lamp warn ${l.warn}`);
    }
  }
});

test('at most two hazards per screen (traps, lamps that act, moths that land, a portal does not count)', () => {
  for (const id of [21, 22, 23, 24, 25]) {
    lv(id).screens.forEach((raw, i) => {
      const n = (raw.traps || []).length + (raw.lamps || []).length + (raw.moths || []).filter((m) => !m.harmless).length;
      const swarm = id === 25 && i < 3; // the swarm is one hazard on three screens: several small moths that one shake clears
      assert.ok(n <= 2 || swarm, `level ${id} screen ${i + 1}: ${n}`);
    });
  }
});

test('level 23: the Portal is alone on its first screen, and comes back mixed in on the last', () => {
  const [a, ...rest] = lv(23).screens;
  assert.ok(a.portal && !a.moths && !a.traps && !a.lamps, 'screen 1: the portal and nothing else');
  assert.ok(rest[rest.length - 1].portal, 'the last screen mixes it in');
  assert.ok(rest.slice(0, 3).every((s) => !s.portal), 'screens 2-4 each add one thing at a time');
  assert.ok(lv(23).screens.slice(1).every((s) => (s.moths || []).length > 0), 'every other screen has a moth');
});

test('level 24: the harmless ones are harmless, the silent moth still has a visible warning and the perch hides a Faller', () => {
  const s = lv(24).screens;
  assert.equal(s[0].moths[0].harmless, 'circle');
  assert.equal(s[1].moths[0].harmless, 'leaf');
  assert.equal(s[2].moths[0].silent, true);
  assert.ok(!s[2].moths[0].harmless);
  assert.equal(s[3].moths[0].harmless, 'perch');
  assert.ok(s[3].traps.some((t) => t.kind === 'faller' && t.block === s[3].moths[0].perch));
  assert.deepEqual(hazardsOf(s[0]).kinds.filter((k) => k === 'moth'), [], 'a circling moth is no hazard');
  assert.ok(hazardsOf(s[2]).kinds.includes('moth'));
});

test('level 25: three small moths, alternating pulls, moths that come to a fast drag, the giant moth is a block that casts its own shadow', () => {
  const s = lv(25).screens;
  assert.equal(s[0].moths.length, 3);
  assert.ok(s[0].moths.every((m) => m.size === 'small' && m.wobble));
  assert.ok(s[1].moths.every((m) => m.flip > 0));
  assert.ok(s[2].moths.every((m) => m.fast > 0));
  const giant = s[3].blocks.find((b) => b.mothBody);
  assert.ok(giant && giant.motion, 'a hovering block');
  assert.equal(screensOf(25)[3].blocks.find((b) => b.mothBody).mothBody, true);
});

test('levels 1-20 are not touched by the chapter 5 fields', () => {
  for (const l of LEVELS.slice(0, 20)) for (const s of l.screens) assert.ok(!s.moths && !s.portal, `level ${l.id}`);
});
