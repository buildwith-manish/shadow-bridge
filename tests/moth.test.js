import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/config.js';
import { createGame, drainEvents, gameAtScreen, step } from '../src/core/game.js';
import { validateLevel } from '../src/core/compile.js';
import { dirOf, mothVelocity } from '../src/core/moth.js';
import { goClocks, solveScreen } from '../tools/bots/solver.js';
import { replayScreen, routeController, WIGGLE_STEP } from '../tools/bots/route.js';
import { playBot } from '../tools/bots/play.js';
import { createHuman } from '../tools/bots/human.js';
import { hazardsOf } from '../tools/bots/window.js';

/* Chapter 5: the Moth. Tiny levels, one screen each. Written in a build step, first run in the final step. */
const SLAB = { x: 350, y: 250, w: 260, h: 28 };
const lvl = (screen, id = 902) => ({ id, title: 'moth test', screens: [{ gap: { x0: 280, x1: 680 }, light: { x: 215, y: 112 }, blocks: [SLAB], exitX: 825, ...screen }] });
const WIDE = { x: 100, y: 250, w: 800, h: 28 }; // a shadow under the whole gap for any light above it, so the walker survives while the test looks at the moth
const screenOf = (def) => createGame(def).level.screens[0];
const run = (g, n, input = {}) => { for (let i = 0; i < n; i++) step(g, typeof input === 'function' ? input(i, g) : input); };
const WARN_TICKS = Math.round(CONFIG.MOTH_WARN / CONFIG.DT);

test('moth data: defaults, the landing clock on the 0.025 s grid, direction names', () => {
  const m = screenOf(lvl({ moths: [{ land: 1.51, dir: 'up' }] })).moths[0];
  assert.equal(m.acts, true);
  assert.equal(m.speed, CONFIG.MOTH_PULL);
  assert.equal(Math.round(m.land * 1000) % 25, 0, 'a whole number of 3-tick slices');
  assert.deepEqual([m.dir.x, m.dir.y], [0, -1]);
  assert.deepEqual(dirOf('downright').map((v) => Math.round(v * 1000)), [707, 707]);
  assert.deepEqual(dirOf([3, 4]), [0.6, 0.8]);
  assert.equal(dirOf('sideways'), null);
  assert.equal(screenOf(lvl({ moths: [{ harmless: 'circle' }] })).moths[0].acts, false);
});

test('moth data is validated: late enough to be warned, a real direction, a perch needs a Faller', () => {
  const bad = (moths, extra = {}) => validateLevel(lvl({ moths, ...extra })).join(' | ');
  assert.equal(validateLevel(lvl({ moths: [{ land: 2, dir: 'up' }] })).length, 0);
  assert.match(bad([{ land: 0.5, dir: 'up' }]), /warning is on screen first/);
  assert.match(bad([{ land: 2, dir: 'sideways' }]), /dir/);
  assert.match(bad([{ land: 2 }]), /needs a dir/);
  assert.match(bad([{ land: 2, dir: 'up', leaveAt: 100 }]), /leaveAt/);
  assert.match(bad([{ land: 2, dir: 'up', speed: 500 }]), /speed/);
  assert.match(bad([{ harmless: 'perch', perch: 0 }]), /Faller/);
  assert.match(bad(Array.from({ length: 5 }, () => ({ land: 2, dir: 'up' }))), /at most four/);
  assert.equal(validateLevel(lvl({ moths: [{ harmless: 'perch', perch: 0 }], traps: [{ kind: 'faller', block: 0, at: 400, warn: 0.8 }] })).length, 0);
});

test('the pull: wobble is sideways, flip turns it around', () => {
  const [m] = screenOf(lvl({ moths: [{ land: 2, dir: 'up', wobble: { amp: 40, period: 2 }, flip: 1 }] })).moths;
  const [vx0, vy0] = mothVelocity(m, 0);
  assert.ok(Math.abs(vx0) < 1e-9 && Math.abs(vy0 + 90) < 1e-9, 'straight up at t = 0');
  const [vx1] = mothVelocity(m, 0.5);
  assert.ok(Math.abs(vx1) > 30, 'a sideways wobble at a quarter period');
  assert.ok(mothVelocity(m, 1.2)[1] > 0, 'flipped: pulls down after 1 s');
});

test('warning, landing, carrying: the light is its own until the moth lands, then it goes where the moth goes', () => {
  const g = createGame(lvl({ moths: [{ land: 1.5, dir: 'right' }] }));
  const target = { target: { x: 215, y: 112 } };
  run(g, Math.round(0.79 / CONFIG.DT), target); // clock 0.79: the warning starts at 0.8
  assert.equal(drainEvents(g).filter((e) => e.kind === 'moth').length, 0, 'not warned yet');
  run(g, 3, target);
  const ev = drainEvents(g).filter((e) => e.kind === 'moth');
  assert.equal(ev.length, 1, 'the warning event');
  assert.equal(ev[0].silent, false);
  assert.ok(Math.abs(g.clock - (1.5 - CONFIG.MOTH_WARN)) < 0.05, 'MOTH_WARN before it lands');
  assert.equal(g.carry, null, 'still flying in');
  run(g, WARN_TICKS + 2, target);
  assert.ok(g.carry && g.carry.x > 0, 'landed and pulling right');
  const x0 = g.light.lx;
  run(g, 60, { target: { x: 215, y: 112 } }); // the finger stays put, the light goes
  assert.ok(Math.abs(g.light.lx - x0 - 45) < 3, `carried 90 units/s for 0.5 s, got ${g.light.lx - x0}`);
  assert.ok(g.mothHeld);
});

test('a silent moth still has the visible warning event', () => {
  const g = createGame(lvl({ moths: [{ land: 1.5, dir: 'up', silent: true }] }));
  run(g, 120);
  const ev = drainEvents(g).filter((e) => e.kind === 'moth');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].silent, true);
});

test('shake: a wiggle frees the light, a straight drag, a jitter and doing nothing do not', () => {
  const def = lvl({ moths: [{ land: 1.0, dir: 'up' }] });
  const landed = () => { const g = createGame(def); run(g, 125); assert.ok(g.mothHeld); return g; };
  const wiggle = (i, g) => ({ target: { x: g.pointer ? g.pointer.x + (i % 2 ? WIGGLE_STEP : -WIGGLE_STEP) : 215, y: 112 } });
  let g = landed();
  run(g, 400, (i) => ({ target: { x: 200 + i * 1.2, y: 112 } })); // a long straight drag
  assert.ok(g.mothHeld, 'a straight drag never shakes');
  g = landed();
  run(g, 400, (i) => ({ target: { x: 215 + ((i * 7) % 5) * 0.4, y: 112 } })); // jitter well under 3 units a tick
  assert.ok(g.mothHeld, 'jitter counts for nothing');
  g = landed();
  run(g, 400, {});
  assert.ok(g.mothHeld, 'no finger at all: it stays');
  g = landed();
  const ep = g.mothEp;
  let freed = -1;
  for (let i = 0; i < 100 && freed < 0; i++) { step(g, wiggle(i, g)); if (!g.mothHeld) freed = i; }
  assert.ok(freed >= Math.ceil(CONFIG.SHAKE_NEEDED / WIGGLE_STEP) - 3 && freed <= Math.ceil(CONFIG.SHAKE_NEEDED / WIGGLE_STEP) + 3, `shaken off after ${freed} ticks of wiggling`);
  assert.equal(g.mothEp, ep + 1);
  assert.ok(drainEvents(g).some((e) => e.type === 'moth-off' && e.shaken));
  run(g, 200, wiggle);
  assert.equal(g.carry, null, 'a moth that left does not come back');
});

test('arrow keys shake too: every change of direction counts', () => {
  const g = createGame(lvl({ moths: [{ land: 1.0, dir: 'up' }] }));
  run(g, 125);
  assert.ok(g.mothHeld);
  run(g, 40, (i) => ({ move: { x: Math.floor(i / 2) % 2 ? 1 : -1, y: 0 } }));
  assert.ok(!g.mothHeld, 'ten turn-arounds shake it off');
});

test('a lured or timed moth leaves by itself', () => {
  const g = createGame(lvl({ blocks: [WIDE], moths: [{ land: 1.0, dir: 'up', leaveAt: 400 }] }));
  const s = g.level.screens[0];
  run(g, 125);
  assert.ok(g.mothHeld);
  run(g, 1, { go: true });
  while (g.mode === 'WALKING' && g.walker.x < s.moths[0].leaveAt - 2) step(g, { target: { x: 215, y: 112 } });
  assert.ok(g.mothHeld, 'before the mark it is still there');
  run(g, 4, { target: { x: 215, y: 112 } });
  assert.ok(!g.mothHeld, 'the walker passed the mark');
  const t = createGame(lvl({ blocks: [WIDE], moths: [{ land: 1.0, dir: 'up', stay: 0.5 }] }));
  run(t, 125);
  assert.ok(t.mothHeld);
  run(t, 60);
  assert.ok(!t.mothHeld, 'its time is up');
});

test('a harmless moth, a leaf and a perched moth never carry the light', () => {
  const def = lvl({ moths: [{ harmless: 'circle' }, { harmless: 'leaf', land: 1.5 }, { harmless: 'perch', perch: 0 }], traps: [{ kind: 'faller', block: 0, at: 450, warn: 0.8 }] });
  const g = createGame(def);
  run(g, 400, { target: { x: 215, y: 112 } });
  assert.equal(g.carry, null);
  assert.equal(g.mothHeld, false);
  assert.ok(!drainEvents(g).some((e) => e.kind === 'moth'), 'no warning for what is harmless');
});

test('a fast moth comes only to a fast drag, and only while walking', () => {
  const def = lvl({ blocks: [WIDE], moths: [{ fast: 300, dir: 'down' }] });
  const slow = createGame(def);
  run(slow, 1, { go: true });
  run(slow, 200, (i) => ({ target: { x: 215 + i * 1.5, y: 112 } })); // 180 units/s
  assert.equal(slow.moths[0].landAt, null, 'a slow drag does not call it');
  const quick = createGame(def);
  run(quick, 1, { go: true });
  run(quick, 60, (i) => ({ target: { x: i % 40 < 20 ? 420 : 215, y: 112 } }));
  assert.notEqual(quick.moths[0].landAt, null, 'a fast drag calls it');
  assert.ok(drainEvents(quick).some((e) => e.kind === 'moth' && e.fast));
  const idle = createGame(def);
  run(idle, 60, (i) => ({ target: { x: i % 40 < 20 ? 420 : 215, y: 112 } }));
  assert.equal(idle.moths[0].landAt, null, 'before GO it sleeps');
});

test('respawn resets the moths and the shake', () => {
  const g = createGame(lvl({ moths: [{ land: 1.0, dir: 'up' }] }));
  run(g, 125);
  assert.ok(g.mothHeld);
  step(g, { retry: true });
  assert.equal(g.mothHeld, false);
  assert.equal(g.moths[0].gone, false);
  assert.equal(g.moths[0].landAt, g.level.screens[0].moths[0].land);
  assert.equal(g.shake.n, 0);
});

test('hazardsOf: a moth that lands is a hazard, a harmless one is not', () => {
  assert.deepEqual(hazardsOf({ blocks: [], moths: [{ land: 2, dir: 'up' }] }).kinds, ['moth']);
  assert.deepEqual(hazardsOf({ blocks: [], moths: [{ harmless: 'circle' }] }).kinds, []);
});

test('go clocks of a moth screen: before the landing (after the warning began) or 2 s after it, on the 0.025 s grid, at most 8', () => {
  const s = screenOf(lvl({ moths: [{ land: 3.0, dir: 'up' }] }));
  const cl = goClocks(s);
  assert.ok(cl.length >= 2 && cl.length <= 8);
  for (const t of cl) {
    assert.ok(t <= 3.0 - 0.1 || t >= 3.0 + 2.0, `clock ${t}`);
    const k = (3.0 - t) / 0.025;
    assert.ok(Math.abs(k - Math.round(k)) < 1e-6, `clock ${t} is on the grid`);
  }
  assert.equal(goClocks(screenOf(lvl({}))).length, 1, 'a screen without moths is unchanged');
});

test('solver: a screen with a moth that lands mid-walk has a route, and the route replays with 0 deaths', () => {
  const def = lvl({ moths: [{ land: 2.4, dir: 'right', stay: 3 }] });
  const res = solveScreen(def, 0, { quick: true });
  assert.ok(res.solved, 'solved');
  const rep = replayScreen(def, 0, res.route);
  assert.ok(rep.ok, `replay ${JSON.stringify(rep)}`);
});

test('solver: a moth that landed before GO is shaken off by the route first', () => {
  const def = lvl({ moths: [{ land: 1.0, dir: 'up' }] });
  const res = solveScreen(def, 0, { quick: true });
  assert.ok(res.solved, 'solved');
  assert.ok(res.route.goClock >= 3.0 - 1e-9, 'GO comes after the shake');
  const g = gameAtScreen(def, 0);
  const ctl = routeController([res.route]);
  let shook = false;
  for (let i = 0; i < 600 && g.mode === 'READY'; i++) { step(g, ctl(g)); if (g.mothEp > 0) shook = true; }
  assert.ok(shook, 'the controller shook the moth off in READY');
});

test('human-like bot: it learns the moth, and beats a screen with one in most tries', () => {
  const def = lvl({ moths: [{ land: 1.0, dir: 'up' }] });
  let won = 0;
  for (let seed = 1; seed <= 6; seed++) if (playBot(def, createHuman(seed)).won) won++;
  assert.ok(won >= 4, `won ${won} of 6`);
});

test('a moth with `at` lands when the walker reaches its mark, whatever time GO was pressed', () => {
  const def = lvl({ blocks: [WIDE], moths: [{ at: 440, dir: 'right', speed: 60 }] }); // WIDE: the walker is never without a shadow, so it reaches the mark
  const m = screenOf(def).moths[0];
  assert.equal(m.land, null);
  assert.ok(m.at > 438 && m.at < 442, 'moved a hair under a whole number of 3-tick slices');
  assert.equal(validateLevel(def).length, 0);
  assert.match(validateLevel(lvl({ moths: [{ at: 300, dir: 'right' }] })).join(' '), /at is at least/);
  assert.match(validateLevel(lvl({ moths: [{ at: 440, land: 2, dir: 'right' }] })).join(' '), /not both/);
  const landTick = (goAfter) => {
    const g = createGame(def);
    run(g, goAfter, { target: { x: 215, y: 112 } });
    step(g, { go: true, target: { x: 215, y: 112 } });
    const t0 = g.tick;
    let warned = -1;
    while (!g.carry && g.tick - t0 < 600) {
      step(g, { target: { x: 215, y: 112 } });
      if (warned < 0 && drainEvents(g).some((e) => e.kind === 'moth')) warned = g.walker.x;
    }
    return { ticks: g.tick - t0, x: g.walker.x, warned };
  };
  const a = landTick(10);
  const b = landTick(300);
  assert.equal(a.ticks, b.ticks, 'same number of ticks after GO');
  // the solver's own landing layer (tools/bots/solver.js kL): the walk is 3-tick slices, the moth lands on slice kL, the pull starts on tick 3 * kL after the GO tick
  const kL = Math.round((m.at + 0.1 - screenOf(def).spawnX) / (CONFIG.WALK_SPEED * CONFIG.DT * 3));
  assert.equal(a.ticks, kL * 3, 'the first carried tick falls exactly on the solver\'s layer boundary');
  assert.ok(Math.abs(a.warned - (m.at - CONFIG.WALK_SPEED * CONFIG.MOTH_WARN)) < 3, `seen ${CONFIG.MOTH_WARN} s of walking before it lands`);
});
