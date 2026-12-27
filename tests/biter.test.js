import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, probeBlocks, supportedWith } from '../src/core/game.js';
import { biterPhase } from '../src/core/biter.js';
import { validateLevel } from '../src/core/compile.js';
import { groundSpan } from '../tools/bots/mind.js';
import { CONFIG } from '../src/config.js';
import { block, level, screen, withExit } from '../src/data/sections.js';

const T = { at: 300, warn: 0.6, shut: 0.5, period: 2 };
const at = (seconds) => T.at + seconds * CONFIG.WALK_SPEED;

test('a biter sleeps before its mark, warns, snaps shut, reopens and repeats', () => {
  assert.equal(biterPhase(T, 299), 'asleep');
  assert.equal(biterPhase(T, at(0.3)), 'warn');
  assert.equal(biterPhase(T, at(0.8)), 'shut');
  assert.equal(biterPhase(T, at(1.4)), 'open');
  assert.equal(biterPhase(T, at(2.3)), 'warn');
  assert.equal(biterPhase(T, at(2.8)), 'shut');
});

test('only the mouth patch stops holding, only while shut, and moving the light moves the patch', () => {
  const def = level({ id: 99, title: 't' }, [withExit(screen('bridge', {
    gap: [280, 680], light: [480, 60], blocks: [block(300, 250, 360, 28)],
    traps: [{ kind: 'biter', block: 0, bx: 150, bw: 60, ...T }]
  }), 825)]);
  const g = createGame(def);
  const bl = probeBlocks(g, 0, 0);
  const under = (lx, seconds, x) => supportedWith(g, 0, bl, lx, 60, x);
  const x = at(0.8); // shut
  // the mouth is the block from 450 to 510: find the light that centres its shadow on a ground point
  const mouth = { x: 450, y: 250, w: 60, h: 28 };
  const lightFor = (px) => {
    let top = null;
    for (let lx = 100; lx <= 900; lx += 2) {
      const span = groundSpan(lx, 60, mouth);
      const d = span ? Math.abs((span[0] + span[1]) / 2 - px) : Infinity;
      if (!top || d < top.d) top = { lx, d };
    }
    return top.lx;
  };
  assert.equal(under(lightFor(x), 0, x), false);
  assert.equal(under(lightFor(x + 140), 0, x), true);
  assert.equal(under(lightFor(at(1.4)), 0, at(1.4)), true, 'open mouth holds');
});

test('a mouth outside its block, or with no time to warn, is rejected', () => {
  const make = (trap) => withExit(screen('bridge', { gap: [280, 680], light: [300, 100], blocks: [block(350, 250, 200, 28)], traps: [trap] }), 825);
  const bad = (trap) => validateLevel({ id: 99, title: 't', screens: [make(trap)] });
  const good = { kind: 'biter', block: 0, bx: 10, bw: 40, ...T };
  assert.ok(String(bad({ ...good, bx: 180 })).includes('mouth'));
  assert.ok(String(bad({ ...good, period: 0.8 })).includes('warn'));
});
