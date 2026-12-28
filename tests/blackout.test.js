import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { compileLevel, validateLevel } from '../src/core/compile.js';
import { castsShadow, createGame, probeBlocks, step, supportedWith } from '../src/core/game.js';
import { blackoutAt, darkAt, darkness, dimmedAt, eaten, eaterStates, flashOn, humAt, lockedAt, sputterAt, sputterFrom } from '../src/core/dark.js';
import { build, DRAFT_LEVELS, KNOBS } from '../src/data/drafts/chapter8.js';

const lvl = (id) => DRAFT_LEVELS.find((l) => l.id === id);
const comp = (id) => compileLevel(lvl(id));

test('chapter 8 drafts are well formed, with a 0.6 s warning before every hazard', () => {
  for (const l of DRAFT_LEVELS) {
    assert.deepEqual(validateLevel(l), [], `level ${l.id}`);
    for (const s of compileLevel(l).screens) {
      for (const t of s.traps) {
        if (t.kind === 'faller' || t.kind === 'plate' || t.kind === 'biter' || (t.kind === 'ghost' && t.at != null)) assert.ok(t.warn >= 0.6 - 1e-9 && t.warn <= 0.6 + 1e-9, `level ${l.id}: warn ${t.warn}`);
      }
      for (const w of s.dark || []) if (!w.silent) assert.ok((w.from - sputterFrom(w)) / CONFIG.WALK_SPEED >= 0.6 - 1e-9);
      for (const e of s.eater || []) assert.ok(e.warn >= 0.6 - 1e-9);
      assert.ok(s.traps.length + (s.lamps || []).length + (s.eater || []).length <= 3, `level ${l.id}: hazards on a screen`);
    }
  }
});

test('a blackout window: dark inside, sputter before it, lock only when asked', () => {
  const s = comp(36).screens[1]; // locked window
  const w = s.dark[0];
  assert.ok(w.lock);
  assert.equal(darkAt(s, w.from - 1), null);
  assert.equal(darkAt(s, w.from), w);
  assert.equal(darkAt(s, w.to), null);
  assert.ok(lockedAt(s, (w.from + w.to) / 2) && !lockedAt(s, w.to + 5));
  assert.ok(sputterAt(s, w.from - 50) && !sputterAt(s, w.from - 200) && !sputterAt(s, w.from + 5));
  assert.ok(blackoutAt(s, w.from + 5));
  assert.equal(darkness(s, w.from + 5, 0, true), 1);
  assert.equal(darkness(s, w.from + 5, 0, false), 0);
  const free = comp(36).screens[0].dark[0];
  assert.ok(!free.lock && !lockedAt(comp(36).screens[0], free.from + 5));
});

test('a fake window sputters through but never goes dark; a silent one has no sputter', () => {
  const s3 = comp(39).screens[2].dark[0];
  const scr3 = comp(39).screens[2];
  assert.ok(s3.fake && !blackoutAt(scr3, (s3.from + s3.to) / 2) && sputterAt(scr3, (s3.from + s3.to) / 2));
  const scr4 = comp(39).screens[3];
  const s4 = scr4.dark[0];
  assert.ok(s4.silent && blackoutAt(scr4, s4.from + 5) && !sputterAt(scr4, s4.from - 50));
});

test('a locked light does not move while the walker is in the window, and moves freely outside it', () => {
  const g = createGame(lvl(36));
  step(g, { retry: true });
  g.checkpoint = 1;
  step(g, { retry: true });
  const w = g.level.screens[1].dark[0];
  g.mode = 'WALKING';
  g.walker.x = w.from + 10;
  const { lx, ly } = g.light;
  step(g, { target: { x: lx + 200, y: ly + 20 } });
  assert.equal(g.light.lx, lx);
  assert.equal(g.light.ly, ly);
  const g2 = createGame(lvl(36));
  g2.checkpoint = 1;
  step(g2, { retry: true });
  g2.mode = 'WALKING';
  g2.walker.x = w.from - 60;
  const x0 = g2.light.lx;
  step(g2, { target: { x: x0 + 200, y: g2.light.ly } });
  assert.ok(g2.light.lx > x0, 'free before the window');
});

test('lightning flashes and the dim before GO are pure functions of the clock', () => {
  const f = { period: 2.6, len: 0.3, delay: 0.9 };
  assert.ok(!flashOn(f, 0.5) && flashOn(f, 1.0) && !flashOn(f, 1.3) && flashOn(f, 3.6) && !flashOn(null, 1));
  const s = comp(37).screens[1];
  assert.ok(!dimmedAt(s, 0.3) && dimmedAt(s, 0.7) && !dimmedAt(s, 1.0) && dimmedAt(s, 2.0));
  const s1 = comp(37).screens[0];
  assert.ok(!dimmedAt(s1, 1) && dimmedAt(s1, 3));
});

test('level 37: one block moves between the flashes (a plate trap with a warning)', () => {
  const s = comp(37).screens[2];
  const t = s.traps.find((x) => x.kind === 'plate');
  assert.ok(t && t.warn === 0.6);
  const g = createGame(lvl(37));
  const early = probeBlocks(g, 2, 0, t.at - 5)[t.block].y;
  const late = probeBlocks(g, 2, 0, t.at + 400)[t.block].y;
  assert.ok(late > early + 20, `block moved from ${early} to ${late}`);
});

test('a Ghost that is a ghost only in the dark', () => {
  const g = createGame(lvl(37));
  const s = g.level.screens[3];
  const w = s.dark[0];
  const t = s.traps.find((x) => x.dark);
  const ghostAt = (x) => probeBlocks(g, 3, 0, x)[t.block].ghost;
  assert.ok(!ghostAt(w.from - 20) && ghostAt(w.from + 20) && !ghostAt(w.to + 20));
  const inDark = probeBlocks(g, 3, 0, w.from + 20)[t.block];
  assert.ok(!castsShadow(inDark, 500, 90));
  assert.ok(t.at != null && (w.from - t.at) / CONFIG.WALK_SPEED >= 0.6 - 1e-9, 'its mark is a warning before the dark');
});

test('blind drag: the hum rises as the light comes over a block and is silent when the light is below it', () => {
  const blocks = [{ x: 300, y: 240, w: 200, h: 26 }];
  assert.ok(humAt(blocks, 400, 90) > humAt(blocks, 560, 90));
  assert.ok(humAt(blocks, 560, 90) > humAt(blocks, 800, 90));
  assert.equal(humAt(blocks, 400, 300), 0);
  assert.equal(humAt(blocks, 400, 90), 1);
});

test('companion: shadow is needed `back` behind the walker too', () => {
  // Scans lights and walker positions on the real screen 2 of level 38, so it does not depend on where its blocks sit.
  const withC = createGame(lvl(38));
  const s = withC.level.screens[1];
  assert.ok(s.companion && s.companion.back > 0);
  const noC = createGame({ ...lvl(38), screens: lvl(38).screens.map((x, i) => (i === 1 ? { ...x, companion: undefined } : x)) });
  assert.ok(!noC.level.screens[1].companion);
  const o = CONFIG.SCREEN_W;
  let held = 0; // walker alone on shadow, companion in the gap: refused
  let both = 0; // walker and companion both on shadow: allowed
  for (let x = s.gap.x0 + 20; x < s.gap.x1 - 20; x += 5) {
    const bc = probeBlocks(withC, 1, 0, x);
    const bn = probeBlocks(noC, 1, 0, x);
    for (let lx = o + 80; lx <= o + 880; lx += 10) {
      const a = supportedWith(withC, 1, bc, lx, 90, x);
      const b = supportedWith(noC, 1, bn, lx, 90, x);
      assert.ok(!a || b, `the companion never makes it easier (light ${lx}, walker ${x})`);
      if (b && !a) held++;
      if (a) both++;
    }
  }
  assert.ok(held > 0, 'somewhere the walker is on shadow but the companion stands in the gap');
  assert.ok(both > 0, 'both can stand on shadow');
});

test('the Lamp Eater: eyes brighten for 0.6 s, then the light is eaten in its reach (avoid) or away from the decoy (lure)', () => {
  const list = [{ x: 330, y: 95, r: 90, mode: 'avoid', period: 3.6, delay: 0.5, warn: 0.6, hold: 0.3 }];
  assert.ok(!eaterStates(list, 3.0)[0].warning && eaterStates(list, 3.5)[0].warning && !eaterStates(list, 3.5)[0].lunge);
  const at = eaterStates(list, 3.9);
  assert.ok(at[0].lunge);
  assert.ok(eaten(at, 330, 95) && !eaten(at, 600, 95));
  assert.ok(!eaten(eaterStates(list, 2.0), 330, 95), 'harmless while it chews');
  const lure = eaterStates([{ ...list[0], mode: 'lure', x: 560, y: 100, r: 80 }], 3.9);
  assert.ok(!eaten(lure, 560, 100) && !eaten(lure, 600, 110) && eaten(lure, 330, 90));
  // through the game: a block casts no shadow for an eaten light
  const g = createGame(lvl(40));
  const e0 = g.level.screens[0].eater[0]; // the moment of its lunge follows the level's own period, not a fixed second
  const b = probeBlocks(g, 0, e0.delay + e0.period - e0.hold / 2, -Infinity)[0];
  assert.ok(!castsShadow(b, 330, 95) && castsShadow(b, 700, 95));
});

test('validation: a short sputter, a silent lock and a short eater warning are refused', () => {
  const base = lvl(36);
  const bad = (screens) => validateLevel({ ...base, screens });
  const s2 = base.screens[1];
  assert.ok(bad(base.screens.map((s, i) => (i === 1 ? { ...s2, dark: [{ from: 430, to: 560, lock: true, warn: 0.3 }] } : s))).length > 0);
  assert.ok(bad(base.screens.map((s, i) => (i === 1 ? { ...s2, dark: [{ from: 430, to: 560, lock: true, silent: true }] } : s))).length > 0);
  assert.ok(bad(base.screens.map((s, i) => (i === 1 ? { ...s2, eater: [{ x: 400, y: 100, r: 50, period: 3, warn: 0.3 }] } : s))).length > 0);
  assert.deepEqual(validateLevel(build(36, { ...KNOBS[36], short: 90 })), []);
});
