// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { block, drift, faller, ghost, lamp, moth, screen, stone } from '../src/data/sections.js';
import { build, KNOBS } from '../src/data/drafts/chapter8.js';

// insert before the last screen
const before = (scr) => (s) => [...s.slice(0, -1), scr, s[s.length - 1]];
// add a trap to screen i
const trap = (i, t) => (s) => s.map((x, k) => (k === i ? { ...x, traps: [...(x.traps || []), t] } : x));

// round 2 versions of level 30, re-checked against the tracker test. Screen 3 (index 2) is the added one.
const third = (scr) => (s) => s.map((x, j) => (j === 2 ? scr : x));
// replaces screen 2 (index 1)
const second = (scr) => (s) => s.map((x, j) => (j === 1 ? scr : x));

// level 32 round 2: screen 2's lull window, tested on the WHOLE level (the isolated screen-alone probe missed how
// much harder screen 2 plays once the light arrives from screen 1, not fresh at its own light start).
const l32s2 = (lull) => screen('bridge', {
  gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 },
  blocks: [{ x: 300, y: 240, w: 210, h: 26 }, { x: 500, y: 225, w: 200, h: 26 }],
  traps: [
    { kind: 'biter', block: 0, bx: 70, bw: 100, at: 250, warn: 0.6, shut: 0.9, period: 1.7, lull },
    { kind: 'biter', block: 1, bx: 80, bw: 100, at: 400, warn: 0.6, shut: 0.9, period: 1.7 }
  ]
});

export const VARIANTS = {
  '32B0': { level: 32, screens: second(l32s2({ from: 360, to: 400 })) }, // current (control)
  '32B1': { level: 32, screens: second(l32s2({ from: 300, to: 450 })) },
  '32B2': { level: 32, screens: second(l32s2({ from: 250, to: 500 })) },
  '32B3': { level: 32, screens: second(l32s2({ from: 320, to: 480 })) },
  '30G': { level: 30, screens: third({"id": "bridge", "gap": {"x0": 300, "x1": 680}, "light": {"x": 610, "y": 76}, "zone": {"x": 370, "y": 26, "w": 400, "h": 128}, "blocks": [{"x": 290, "y": 226, "w": 90, "h": 26}, {"x": 460, "y": 190, "w": 210, "h": 26}, {"x": 610, "y": 214, "w": 90, "h": 26}], "hint": "It holds up a mirror. One block is not there to stay.", "traps": [{"kind": "ghost", "block": 1, "at": 310, "warn": 0.7}], "mirror": {"x": 810, "y0": 140, "y1": 280, "helps": true}, "boss": {"x": 860, "y": 90, "kind": "reflection"}}) },
  '30F': { level: 30, screens: third({"id": "bridge", "gap": {"x0": 270, "x1": 690}, "light": {"x": 560, "y": 104}, "zone": {"x": 130, "y": 26, "w": 700, "h": 126}, "blocks": [{"x": 310, "y": 274, "w": 200, "h": 26}, {"x": 590, "y": 252, "w": 220, "h": 26}], "hint": "Once more it walks above you. Keep both in the shadow.", "upper": {"y": 325}, "boss": {"x": 860, "y": 90, "kind": "reflection"}}) }
};

// Chapter 8 (levels 36-40): whole-level drafts, judged by tools/variants.js on the WHOLE level.
// Round 1 (probe 52355735821): 36D, 37G, 39D picked as the base knobs in src/data/drafts/chapter8.js. Round 2 below.
const ch8 = (id, name, over, extra = {}) => { VARIANTS[`${id}${name}`] = { level: id, ...extra, def: () => build(id, { ...KNOBS[id], ...over }) }; };
const MID = { bw: 110, shut: 1.0, period: 1.8 };
ch8(36, 'H', { lockw: 150 });
ch8(36, 'I', { f2: true });
ch8(36, 'J', { lockw: 150, f2: true });
ch8(38, 'E', { ...MID });
ch8(38, 'F', { ...MID, back: 55, lockw: 180 });
ch8(38, 'G', { bw: 105, shut: 0.95, period: 1.8, lockw: 170 });
ch8(38, 'H', { ...MID, s3b: true });
ch8(40, 'A', {}, { nocheck: true });
ch8(40, 'B', { reach: 70, near: 100 }, { nocheck: true });
ch8(40, 'C', { reach: 110, near: 70 }, { nocheck: true });

// round 2 for levels 37 and 39 (probe after 8da4b36)
const SOFT = { bw: 80, shut: 0.7, period: 1.7 };
ch8(37, 'H', { s4b: true, s4k: SOFT });
ch8(37, 'I', { ...MID });
ch8(37, 'J', { ...MID, s4b: true, s4k: SOFT });
ch8(37, 'K', { s4b: true, s4k: { bw: 90, shut: 0.8, period: 1.7 } });
ch8(39, 'G', { bw: 115, shut: 1.05, period: 1.8 });
ch8(39, 'H', { ...MID, s2b: true });
ch8(39, 'I', { bw: 115, shut: 1.05, period: 1.8, s2b: true });

// level 38: screens 2 and 4 could not be solved (solver NOT SOLVED, slack10 NO in every earlier variant): a layout that can
ch8(38, 'L', { long: true });
ch8(38, 'M', { long: true, two: true });
ch8(38, 'N', { bw: 70, back: 40 });
ch8(38, 'O', { long: true, two: true, back: 35 });
ch8(38, 'P', { long: true, two: true, bw: 110, shut: 1.0, period: 1.8 });

// level 38, one more probe on the layout that the solver can solve (two blocks, one Biter per screen)
ch8(38, 'Q', { long: true, bw: 110, shut: 1.0, period: 1.8 });
ch8(38, 'R', { long: true, bw: 120, shut: 1.1, period: 1.8 });
ch8(38, 'S', { long: true, bw: 120, shut: 1.1, period: 1.8, back: 35, lockw: 220 });
ch8(38, 'T', { bw: 80, shut: 0.8, period: 1.7, back: 40 });

// Level 25 (Swarm): too easy (medium median 4, target 6-9) and a monotonic miss against 24 (mean 4.79 vs
// 6.48 needed minus 0.60 tolerance = 5.88). Fixall task, round 1: tighten existing moth geometry (narrower
// blocks, closer moth marks, faster flips/pulls) rather than add new hazard kinds, keeping the level's own
// taught mechanics (small moths, flip, fast-drag moths, the giant moth body).
const l25 = (k) => (s) => [
  { ...s[0], blocks: [block(400, 215, k.w1, 24)], moths: [
    moth({ at: 410, dir: 'up', speed: k.m1speed, size: 'small', wobble: { amp: 25, period: 1.4 } }),
    moth({ at: 410 + k.m1gap, dir: 'up', speed: k.m1speed, size: 'small', wobble: { amp: 25, period: 1.4 } }),
    moth({ at: 410 + 2 * k.m1gap, dir: 'up', speed: k.m1speed, size: 'small', wobble: { amp: 25, period: 1.4 } })
  ] },
  { ...s[1], blocks: [block(380, 250, k.w2, 28)], moths: [
    moth({ at: 410, dir: 'left', speed: k.flipSpeedA, flip: k.flipA, size: 'small' }),
    moth({ at: 500, dir: 'up', speed: k.flipSpeedB, flip: k.flipB, size: 'small' })
  ] },
  { ...s[2], blocks: [block(275, 275, k.w3, 26), block(425, 190, k.w3, 26)] },
  { ...s[3],
    blocks: [{ ...s[3].blocks[0], motion: { ...s[3].blocks[0].motion, amp: k.mbAmp } }],
    moths: k.m4second ? [...s[3].moths, moth({ at: 560, dir: 'left', speed: k.m4speed2, size: 'small' })] : s[3].moths }
];
const l25knobs = (name, k) => { VARIANTS[`25${name}`] = { level: 25, screens: l25(k) }; };
l25knobs('A', { w1: 140, m1gap: 35, m1speed: 45, w2: 160, flipA: 0.8, flipB: 0.6, flipSpeedA: 130, flipSpeedB: 110, w3: 140, mbAmp: 28, m4second: false, m4speed2: 0 });
l25knobs('B', { w1: 125, m1gap: 30, m1speed: 50, w2: 145, flipA: 0.65, flipB: 0.5, flipSpeedA: 140, flipSpeedB: 120, w3: 125, mbAmp: 32, m4second: true, m4speed2: 70 });
l25knobs('C', { w1: 140, m1gap: 35, m1speed: 45, w2: 160, flipA: 0.8, flipB: 0.6, flipSpeedA: 130, flipSpeedB: 110, w3: 140, mbAmp: 28, m4second: true, m4speed2: 60 });
l25knobs('D', { w1: 150, m1gap: 38, m1speed: 42, w2: 170, flipA: 0.85, flipB: 0.65, flipSpeedA: 125, flipSpeedB: 105, w3: 150, mbAmp: 24, m4second: true, m4speed2: 55 });

// Level 25 round 2 (round 1's 25A-25D all overshot wildly: 17-100% give-ups, one unsolvable screen1). The
// carried-light mechanic is far more sensitive than a plain block: screen 2's flip timing/speed change alone
// drove give-ups to 14+ deaths/run on that screen. Round 2 uses much smaller deltas, one or two screens at a
// time, and leaves screen 2's flip timing and speed untouched (only its block width, if touched at all).
const BASE25 = { w1: 164, m1gap: 40, m1speed: 38, w2: 185, flipA: 1.0, flipB: 0.8, flipSpeedA: 120, flipSpeedB: 100, w3: 165, mbAmp: 20, m4second: false, m4speed2: 0 };
l25knobs('E', { ...BASE25, w1: 152, m1gap: 34, m1speed: 40 });
l25knobs('F', { ...BASE25, mbAmp: 23, m4second: true, m4speed2: 50 });
l25knobs('G', { ...BASE25, w1: 152, m1gap: 34, m1speed: 40, mbAmp: 23, m4second: true, m4speed2: 50 });
l25knobs('H', { ...BASE25, w2: 172 });
l25knobs('I', { ...BASE25, w1: 152, m1gap: 34, m1speed: 40, w2: 172, mbAmp: 23, m4second: true, m4speed2: 50 });

// Level 28 (Looking Glass): too easy by one death (medium median 6, target 7-10); not a monotonic miss (27 ->
// 28 is within tolerance already). Lesson from level 25: keep deltas small and test screens mostly in
// isolation before combining. Screen 1 (gravity flip alone, no trap) and screen 3 (helping mirror + Ghost,
// already load-bearing for the "helps" idea) are left untouched; screens 2, 4 and 5 get small, separate nudges.
const l28 = (k) => (s) => [
  s[0],
  { ...s[1], blocks: [block(270, 284, k.s2w1, 26), block(460, 284, k.s2w2, 26)] },
  s[2],
  { ...s[3], blocks: [{ ...s[3].blocks[0], shy: { ...s[3].blocks[0].shy, range: k.s4range, speed: k.s4speed } }, s[3].blocks[1]] },
  { ...s[4], mirror: { ...s[4].mirror, turn: { ...s[4].mirror.turn, amp: k.s5amp, period: k.s5period } } }
];
const BASE28 = { s2w1: 130, s2w2: 140, s4range: 150, s4speed: 120, s5amp: 22, s5period: 6 };
const l28knobs = (name, k) => { VARIANTS[`28${name}`] = { level: 28, screens: l28(k) }; };
l28knobs('A', { ...BASE28, s2w1: 115, s2w2: 125 });
l28knobs('B', { ...BASE28, s4range: 120, s4speed: 140 });
l28knobs('C', { ...BASE28, s5amp: 27, s5period: 4.6 });
l28knobs('D', { ...BASE28, s2w1: 115, s2w2: 125, s5amp: 27, s5period: 4.6 });
l28knobs('E', { ...BASE28, s4range: 120, s4speed: 140, s5amp: 27, s5period: 4.6 });

// Level 28 round 2 (round 1: 28A/28D confirmed screen 2 is a cliff like level 25's screen 2 -- give-up
// 8.7-30.3%, NOT used again. 28B/28C/28E (screens 4 and 5 only) stayed under 1% give-up at every reaction
// speed, so push those two screens harder instead of touching screen 2 or the two teaching/load-bearing
// screens (1 and 3).
const l28b = (k) => (s) => [
  s[0],
  s[1],
  s[2],
  { ...s[3], blocks: [{ ...s[3].blocks[0], w: k.s4w1, shy: { ...s[3].blocks[0].shy, range: k.s4range, speed: k.s4speed } }, { ...s[3].blocks[1], w: k.s4w2 }] },
  { ...s[4], mirror: { ...s[4].mirror, turn: { ...s[4].mirror.turn, amp: k.s5amp, period: k.s5period } } }
];
const BASE28B = { s4w1: 150, s4w2: 100, s4range: 150, s4speed: 120, s5amp: 22, s5period: 6 };
const l28bknobs = (name, k) => { VARIANTS[`28${name}`] = { level: 28, screens: l28b(k) }; };
l28bknobs('F', { ...BASE28B, s5amp: 34, s5period: 3.4 });
l28bknobs('G', { ...BASE28B, s4range: 190, s4speed: 160 });
l28bknobs('H', { ...BASE28B, s4w1: 130, s4w2: 85 });
l28bknobs('I', { ...BASE28B, s4range: 190, s4speed: 160, s5amp: 34, s5period: 3.4 });
l28bknobs('J', { ...BASE28B, s4w1: 130, s4w2: 85, s5amp: 34, s5period: 3.4 });

/* =====================================================================
 * FIXALL round 3 (rules: no more nudging of cliff screens; difficulty comes from ADDED screens built from mechanics the
 * level already taught). `ins(i, j, ...)` puts copies of screens i, j, ... before the last screen (a copy of the last
 * screen loses its door). Names are `<level>x<n>`.
 * ===================================================================== */
const strip = (scr) => { const o = { ...scr }; delete o.exitX; delete o.runner; return o; };
const ins = (...idx) => (s) => [...s.slice(0, -1), ...idx.map((i) => (i === s.length - 1 ? strip(s[i]) : s[i])), s[s.length - 1]];
const fx = (id, name, screens, extra = {}) => { VARIANTS[`${id}x${name}`] = { level: id, screens, ...extra }; };

// 25 Swarm: only the giant-moth screen (4) and a copy of screen 1 are used; screen 2 is the cliff and stays single
const moreMoth = (scr) => ({ ...strip(scr), moths: [...scr.moths, moth({ at: 560, dir: 'left', speed: 50, size: 'small' })] });
fx(25, 1, ins(3));
fx(25, 2, ins(3, 3));
fx(25, 3, ins(0, 3));
fx(25, 4, (s) => [s[0], s[1], s[2], moreMoth(s[3]), s[3]]);

// 26 Backwards: screen 1 keeps its no-trap rule; the hardest teaching screen (4, controls return halfway) is repeated
const until = (scr, u) => ({ ...strip(scr), flip: { ...scr.flip, until: u } });
fx(26, 1, ins(3, 3));
fx(26, 2, ins(3, 3, 3));
fx(26, 3, (s) => [s[0], s[1], s[2], until(s[3], 400), until(s[3], 520), until(s[3], 430), s[3]]);

// 28 Looking Glass: copies of the two safe screens (4: shy stone under reversed controls, 5: turning mirror)
fx(28, 1, ins(3));
fx(28, 2, ins(4));

// 34 Good Dog: the plain-shadow screen (the Biter that bites) and the spit screen are repeated
fx(34, 1, ins(3, 3));
fx(34, 2, ins(3, 3, 3));
fx(34, 3, ins(2, 3, 3));

// 35 The Belly: the mouth screens are repeated
fx(35, 1, ins(2));
fx(35, 2, ins(1, 2));
fx(35, 3, ins(0, 1, 2));

// 36 / 37: copies of their own blackout / lightning screens
fx(36, 1, ins(2));
fx(36, 2, ins(1, 2));
fx(37, 1, ins(1));
fx(37, 2, ins(1, 2));

// 38 Glow: the eye light is a lamp that hangs over the walker (lamp `follow`) and erases shadow around the character.
// Blocks overhead shade it (screen 3 of level 15 uses the same rule), so the walker has to stay under a roof.
const P36 = () => build(36).screens;
const P37 = () => build(37).screens;
const EYE = lamp(0, 200, { aim: 90, spread: 20, follow: { dx: 0 }, at: 330, warn: 0.6 });
const ZONE8 = { x: 130, y: 26, w: 700, h: 130 };
const eyeScreen = (blocks, extra = {}) => screen('bridge', { gap: [240, 700], light: [330, 90], zone: ZONE8, blocks, lamps: [EYE], hint: 'Your eyes glow and wipe out shadow. Stay under a roof.', ...extra });
const EYE1 = () => eyeScreen([block(300, 240, 210, 26), block(500, 225, 200, 26)]);
const EYE4 = () => eyeScreen([stone(300, 240, 210, 26), block(500, 225, 200, 26)]);
fx(38, 1, (s) => [s[0], EYE1(), s[1], P36()[2], s[2], P37()[1], s[3]]);
fx(38, 2, (s) => [s[0], EYE4(), s[1], P36()[1], P36()[2], s[2], P37()[1], s[3]]);
fx(38, 3, (s) => [s[0], EYE1(), EYE4(), s[1], P36()[1], P36()[2], s[2], P37()[1], P37()[2], s[3]]);

// 39.4: the silent blackout also hides the light (the hum of the block under it guides the drag): nothing warns, the bridge stays
fx(39, 1, (s) => s.map((x, i) => (i === 3 ? { ...x, dark: [{ ...x.dark[0], blind: true }] } : x)));

// 40 Lamp Eater: phase 3 with a real drop. The perch (a high block) is the boss body: when the walker passes the third
// support (x 600) it cracks and drops, and the fallen body casts the last bridge. The three lures stay.
const SUP = [330, 480, 630];
const phase3 = (body, at, rest) => withExit8({ ...screen('bridge', { gap: [240, 700], light: [330, 90], zone: ZONE8, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26), body], traps: [faller(2, at, 0.6, rest)] }),
  eater: SUP.map((x, i) => ({ x, y: 100, r: 100, mode: 'lure', period: 2.4, delay: 0.4 + i * 0.8 })), decoys: SUP.map((x) => ({ x, y: 100 })) });
const withExit8 = (scr) => ({ ...scr, exitX: 825 });
fx(40, 1, ins(0, 1), { nocheck: true });
fx(40, 2, (s) => [s[0], s[1], phase3(block(380, 185, 200, 30), 600, 290)]);
fx(40, 3, (s) => [s[0], s[1], s[0], s[1], phase3(block(380, 185, 200, 30), 600, 290)], { nocheck: true });

// 25 Swarm, round 3b: level 25 is pinned at 4 screens (tests/chapter5.test.js) and screens 1 and 2 are cliffs, so only the two
// quiet screens change: 3 (the fast-drag pair gets a third moth / slightly narrower blocks) and 4 (the giant moth gets small moths).
const fast3 = (scr, extra = 1, w = null) => ({
  ...scr,
  blocks: w ? [{ ...scr.blocks[0], w }, { ...scr.blocks[1], w }] : scr.blocks,
  moths: [...scr.moths, ...[moth({ fast: 330, dir: 'up', speed: 70, size: 'small' }), moth({ fast: 330, dir: 'right', speed: 60, size: 'small' })].slice(0, extra)]
});
const giant4 = (scr, n = 1, amp = 20) => ({
  ...scr,
  blocks: [{ ...scr.blocks[0], motion: { ...scr.blocks[0].motion, amp } }],
  moths: [...scr.moths, ...[moth({ at: 560, dir: 'left', speed: 50, size: 'small' }), moth({ at: 500, dir: 'up', speed: 45, size: 'small' })].slice(0, n)]
});
const on25 = (f3, f4) => (s) => [s[0], s[1], f3 ? f3(s[2]) : s[2], f4 ? f4(s[3]) : s[3]];
fx(25, 'a', on25((q) => fast3(q, 1)));
fx(25, 'b', on25((q) => fast3(q, 2, 150)));
fx(25, 'c', on25(null, (q) => giant4(q, 0, 26)));
fx(25, 'd', on25((q) => fast3(q, 1, 155), (q) => giant4(q, 0, 24)));
fx(25, 'e', on25((q) => fast3(q, 2, 150), (q) => giant4(q, 0, 28)));
fx(25, 'f', on25(null, (q) => giant4(q, 0, 32)));

/* ---- round 2 (round 1: probe 52463780917). Added screens go AFTER the original ones (tests pin screen indexes), the door moves
 * to the new last screen. ---- */
const app = (...extra) => (s) => {
  const last = s[s.length - 1];
  const mid = extra.map(strip);
  mid[mid.length - 1] = { ...mid[mid.length - 1], exitX: last.exitX };
  return [...s.slice(0, -1), strip(last), ...mid];
};
// 26: the same "controls return halfway" screen, with the return point moved a little each time
fx(26, 'a', (s) => app(until(s[3], 440), until(s[3], 500), until(s[3], 480))(s));
fx(26, 'b', (s) => app(until(s[3], 450), until(s[3], 490), until(s[3], 470))(s));
// 28: a second turning mirror, a little livelier
const turn28 = (scr, amp, period) => ({ ...scr, mirror: { ...scr.mirror, turn: { ...scr.mirror.turn, amp, period } } });
fx(28, 'a', (s) => app(turn28(s[4], 30, 4.5))(s));
fx(28, 'b', (s) => app(turn28(s[4], 26, 5))(s));
// 37: a softer copy of the lightning screen, so the level lands between 36 and 38
const soft = (scr, bw, shut) => ({ ...scr, traps: scr.traps.map((t) => (t.kind === 'biter' ? { ...t, bw, shut } : t)) });
fx(37, 'a', (s) => app(soft(s[1], 80, 0.7))(s));
fx(37, 'b', (s) => app(soft(s[1], 90, 0.8))(s));
fx(37, 'c', (s) => app(soft(s[2], 90, 0.8))(s));
// 38: the eye screens (alone first), plus blackout screens borrowed from 36 and 37
const EYE5 = () => eyeScreen([block(300, 240, 210, 26, drift('x', 30, 1.0)), block(500, 225, 200, 26)]);
fx(38, 'a', (s) => app(EYE1(), EYE4(), P36()[1], P36()[2], P37()[1])(s));
fx(38, 'b', (s) => app(EYE1(), EYE4(), EYE5(), P36()[1], P36()[2], P37()[1])(s));
fx(38, 'c', (s) => app(EYE1(), EYE5(), P36()[1], P36()[2], P37()[1])(s));
// 40: phase 3 in two screens: the three lures (as before, eased), then the drop (one lure, the perch cracks, its body casts the last bridge)
const lure = (x, near, period, delay) => ({ x, y: 100, r: near, mode: 'lure', period, delay });
const drop40 = () => ({ ...screen('bridge', { gap: [240, 700], light: [330, 90], zone: ZONE8, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26), block(380, 185, 200, 30)], traps: [faller(2, 600, 0.6, 290)] }),
  eater: [lure(480, 100, 2.4, 0.4)], decoys: [{ x: 480, y: 100 }] });
const eased = (near, stagger, per) => () => build(40, { ...KNOBS[40], near, stagger, eperiod: per }).screens[2];
fx(40, 'a', (s) => [s[0], s[1], strip(s[1]), strip(eased(110, 0.9, 2.6)()), { ...drop40(), exitX: 825 }]);
fx(40, 'b', (s) => [s[0], s[1], strip(s[0]), strip(s[1]), strip(eased(110, 0.9, 2.6)()), { ...drop40(), exitX: 825 }]);
fx(40, 'c', (s) => [s[0], s[1], strip(s[1]), strip(eased(120, 1.0, 2.8)()), { ...drop40(), exitX: 825 }]);
fx(40, 'd', (s) => [s[0], s[1], strip(eased(110, 0.9, 2.6)()), { ...drop40(), exitX: 825 }]);

// round 3
const fastv = (scr, f, extra = 0) => ({ ...fast3(scr, extra), moths: [...scr.moths, ...[moth({ fast: f, dir: 'up', speed: 70, size: 'small' })].slice(0, extra)].map((m) => ({ ...m, fast: f })) });
fx(25, 'g', on25((q) => fastv(q, 260, 1)));
fx(25, 'h', on25((q) => fastv(q, 220, 1)));
fx(25, 'i', on25((q) => fastv(q, 260, 1), (q) => giant4(q, 0, 28)));
fx(37, 'd', (s) => app(s[1], s[3])(s));
fx(37, 'e', (s) => app(s[1], soft(s[1], 80, 0.7))(s));
fx(37, 'f', (s) => app(s[2], s[3])(s));
// controls (no change): the means of the neighbours, for the difficulty-order check
fx(27, '0', (s) => s);
fx(29, '0', (s) => s);
fx(30, '0', (s) => s);
fx(24, '0', (s) => s);

// round 4: level 40, a harder drop screen (the lure, the cracking perch and a Biter on the first block: 3 hazards)
const drop40b = () => ({ ...screen('bridge', { gap: [240, 700], light: [330, 90], zone: ZONE8, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26), block(380, 185, 200, 30)],
  traps: [faller(2, 600, 0.6, 290), { kind: 'biter', block: 0, bx: 70, bw: 100, at: 250, warn: 0.6, shut: 0.9, period: 1.7 }] }), eater: [lure(480, 100, 2.4, 0.4)], decoys: [{ x: 480, y: 100 }], exitX: 825 });
fx(40, 'e', (s) => [s[0], s[1], strip(s[1]), strip(s[1]), strip(eased(110, 0.9, 2.6)()), drop40b()]);
fx(40, 'f', (s) => [s[0], s[1], strip(s[1]), strip(s[1]), strip(eased(104, 0.85, 2.5)()), drop40b()]);
fx(40, 'g', (s) => [s[0], s[1], strip(s[0]), strip(s[1]), strip(s[1]), strip(eased(104, 0.85, 2.5)()), drop40b()]);
fx(40, 'h', (s) => [s[0], s[1], strip(s[1]), strip(eased(100, 0.8, 2.4)()), drop40b()]);

// 25 round 5: a Faller (taught since level 1) on the quiet fast-drag screen
const withFaller = (scr, tr) => ({ ...scr, traps: [...(scr.traps || []), tr] });
fx(25, 'j', on25((q) => withFaller(q, faller(1, 400, 0.7, 250))));
fx(25, 'k', on25((q) => withFaller(q, faller(1, 450, 0.7, 235))));
fx(25, 'l', on25((q) => withFaller(q, faller(0, 330, 0.7, 300))));

// round 5: level 40 without the duplicate screens (the drop screen with a Biter is worth about 5 deaths by itself)
fx(40, 'i', (s) => [s[0], s[1], strip(eased(104, 0.85, 2.5)()), drop40b()]);
fx(40, 'j', (s) => [s[0], s[1], strip(eased(110, 0.9, 2.6)()), drop40b()]);
fx(40, 'k', (s) => [s[0], s[1], strip(eased(100, 0.8, 2.4)()), drop40b()]);
fx(40, 'l', (s) => [s[0], s[1], strip(s[0]), strip(eased(104, 0.85, 2.5)()), drop40b()]);

// 25 round 5b: the giant-moth screen's own small moth (none / a stronger pull)
fx(25, 'm', on25(null, (q) => ({ ...q, moths: [] })));
fx(25, 'n', on25(null, (q) => ({ ...q, moths: q.moths.map((m) => ({ ...m, speed: 120 })) })));
fx(25, 'o', on25(null, (q) => ({ ...q, moths: q.moths.map((m) => ({ ...m, at: 400, speed: 100 })) })));

/* =====================================================================
 * FIXALL, round 2 of the replacement pass (every older variant above is obsolete). Names: Q = levels 25-35 (ADDED screens from
 * src/data/fixall.js with knobs), P = chapter 8 (`build` with knobs).
 * ===================================================================== */
import { BASE_SCREENS } from '../src/data/levels.js';
import { ADDED } from '../src/data/fixall.js';

const fa = (name, id, k) => { VARIANTS[name] = { level: id, screens: () => ADDED[id](BASE_SCREENS[id], k) }; };
const base25 = { f3: [[0, 330, 0.7, 300]], amp: 20 };
const F1 = [[0, 330, 0.7, 300]];
fa('Q25e', 25, { f3: F1, w3: 150, amp: 20, m4: { at: 440, speed: 88 } });
fa('Q25f', 25, { f3: F1, w3: 140, amp: 20, m4: { at: 440, speed: 84 } });
fa('Q25g', 25, { f3: F1, amp: 20, m4: { at: 435, speed: 94 } });
fa('Q25h', 25, { f3: [[0, 330, 0.7, 300], [1, 450, 0.7, 250]], w3: 150, amp: 21, m4: { at: 438, speed: 90 } });
fa('Q26d', 26, {});
fa('Q26e', 26, { s5: 'plain', c: [] });
fa('Q26f', 26, { s5: 'plain' });
fa('Q28d', 28, { bold: { range: 175, speed: 150 } });
fa('Q28e', 28, { fall: [450, 290] });
fa('Q28f', 28, { bold: { range: 175, speed: 150 }, fall: [450, 290] });
fa('Q34d', 34, {});
fa('Q34e', 34, { a: { shut: 1.2 }, b: { shut: 1.2 }, c: { shut: 1.2 } });
fa('Q34f', 34, { c2: false });
fa('Q35b', 35, { shut: 1.3, period: 2.2 });
fa('Q35c', 35, { shut: 1.4, period: 2.3, bw: 110 });
ch8(36, 'Q1', { nlock: 180, nblind: 150 });
ch8(36, 'Q2', { nlock: 180, nblind: 120, fw: 0.7 });
ch8(36, 'Q3', { nlock: 200, nblind: 150, shut: 1.0, period: 1.8 });
ch8(37, 'Q1', {});
ch8(37, 'Q2', { fperiod: 3.5, gw: 120 });
ch8(37, 'Q3', { shut: 1.0, period: 1.8 });
fa('Q28g', 28, { second: 'boldramp' });
fa('Q28h', 28, { second: 'valley' });
fa('Q35d', 35, { drip: 480 });
fa('Q35e', 35, { drip: 440, dperiod: 2.6 });
ch8(36, 'R1', { nlock: 180, nblind: 150, mw: 70 });
ch8(36, 'R2', { nlock: 180, nblind: 150, mw: 60, shut: 0.9, period: 1.7, fw: 0.7 });
ch8(36, 'R3', { nlock: 180, nblind: 150, mw: 80, shut: 0.85, period: 1.7 });

/* ===== FIXALL round 3 of the replacement pass: new layouts (34 peak, 35 shelf+slab, 26 fourth screen), 37 mouths, 25 screen 3 ===== */
const F25 = [[0, 330, 0.7, 300]];
const B25 = { f3: F25, w3: 140, amp: 20, m4: { at: 440, speed: 84 } };
fa('Q25i', 25, { ...B25, g3: [0, 300, 0.7] });
fa('Q25j', 25, { ...B25, d3: [1, 25, 1.0] });
fa('Q25k', 25, { ...B25, g3: [0, 300, 0.7], d3: [1, 22, 1.0] });
const FF = [[1, 380, 0.6, 330], [2, 520, 0.6, 320]];
fa('Q26g', 26, { a: FF, b: [[1, 400, 0.6, 330]], c: [[1, 420, 0.6, 330]] });
fa('Q26h', 26, { a: FF, b: [[1, 400, 0.6, 330]], c: [[1, 420, 0.6, 330]], d: [[0, 330, 0.7, 320]] });
fa('Q26i', 26, { d: [[0, 330, 0.7, 320]], ua: 520, ub: 520, uc: 450 });
fa('Q26j', 26, { a: [[1, 380, 0.6, 330]], d: [[0, 330, 0.7, 320], [1, 520, 0.7, 300]], dd: 30, ua: 520, uc: 450 });
fa('Q34g', 34, {});
fa('Q34h', 34, { cw: 90 });
const T34 = { shut: 0.9, period: 1.6 };
fa('Q34i', 34, { a: T34, b: T34, cw: 80 });
fa('Q34j', 34, { a: T34, b: T34, c: T34, cw: 80 });
fa('Q35f', 35, { two: true });
fa('Q35g', 35, { two: true, tw: 110 });
fa('Q35h', 35, { two: true, tw: 100, tshut: 0.9, tperiod: 1.7 });
ch8(37, 'S1', { z0: 40, z1: 45 });
ch8(37, 'S2', { zper: 2.4 });
ch8(37, 'S3', { z0: 40, z1: 45, zper: 2.4, gm: 130 });
ch8(37, 'S4', { z0: 36, z1: 40, zk: { shut: 0.8 }, gm: 120 });
ch8(38, 'X', {});
ch8(38, 'Y', { off: 1.4, off2: 1.2, off3: 1.1 });
ch8(39, 'X', {});
ch8(40, 'X', {}, { nocheck: true });
ch8(40, 'Y', { dropBiter: 100 }, { nocheck: true });
fa('Q25l', 25, { ...B25, l3: [860, 100, { aim: 140, spread: 30, at: 420, warn: 0.6 }] });
fa('Q25m', 25, { ...B25, l3: [860, 120, { aim: 140, spread: 30, blink: { on: 1.2, off: 3.2 } }] });
// 40 phase 3: the drop screen alone, and the same screen WITHOUT the falling perch (must be impossible: the body is the bridge)
import { level } from '../src/data/sections.js';
import { drop40 as drop40Real } from '../src/data/fixall.js';
const only40 = (strip) => () => { const d = drop40Real({ ...KNOBS[40] }); return level({ id: 40, title: 'drop alone' }, [strip ? { ...d, traps: [] } : d]); };
VARIANTS['40D'] = { level: 40, def: only40(false) };
VARIANTS['40Z'] = { level: 40, def: only40(true) };
// round 3b: 26 fourth screen without drift (and a safe faller), 34 peak with legal periods
const FA = [[1, 380, 0.6, 330], [2, 520, 0.6, 320]];
fa('Q26k', 26, { a: FA, d: [[0, 330, 0.7, 300]], dd: 0 });
fa('Q26l', 26, { a: FA, d: [[0, 330, 0.7, 300]], dd: 12 });
fa('Q26m', 26, { a: FA, d: [[0, 330, 0.7, 300], [1, 520, 0.7, 300]], dd: 0, ua: 520, uc: 450 });
const U34 = { shut: 0.9, period: 1.7 };
fa('Q34k', 34, { a: U34, b: U34, cw: 80 });
fa('Q34l', 34, { a: U34, b: U34, c: U34, cw: 80 });
ch8(37, 'S5', { z0: 40, z1: 45, zper: 2.4, gm: 110 });
// round 4
const D25 = (amp, sp) => ({ ...B25, d3: [1, amp, sp] });
fa('Q25n', 25, D25(10, 0.8));
fa('Q25o', 25, D25(14, 0.9));
fa('Q25p', 25, D25(18, 0.9));
fa('Q35i', 35, { two: true });
fa('Q35j', 35, { two: true, tw: 110, tshut: 1.1, tperiod: 2.0 });
fa('Q35k', 35, { two: true, tw: 100, tshut: 0.9, tperiod: 1.7 });
ch8(37, 'S6', { zw: true, z0: 40, z1: 45, zper: 2.4, gm: 110 });
ch8(37, 'S7', { zw: true, z0: 50, z1: 55, gm: 110 });
ch8(37, 'S8', { zw: true, z0: 36, z1: 40, zk: { shut: 0.8 }, gm: 110 });
ch8(40, 'E1', { x40: true, x40f: true }, { nocheck: true });
ch8(40, 'E2', { x40: true, x40f: false, x40bw: 110 }, { nocheck: true });
ch8(38, 'N0', {}, { nocheck: true });
ch8(38, 'N1', { eyeall: true }, { nocheck: true });
ch8(38, 'N2', { eyeall: true, eon: 0.8, eoff: 2.2 }, { nocheck: true });
ch8(38, 'N3', { eyeall: true, es: 26, eoff: 1.4 }, { nocheck: true });
fa('Q34m', 34, {});
fa('Q34n', 34, { a: U34, b: U34, c: U34 });
fa('Q34o', 34, { a: U34, b: U34, c: U34, cw: 90 });
fa('Q34p', 34, { a: { shut: 1.0, period: 1.8 }, b: { shut: 1.0, period: 1.8 }, c: { shut: 1.0, period: 1.8 }, cw: 80 });
// 40 phase 3, a perch that casts NOTHING until it has dropped (it starts above the light zone, so its wedge points up)
const K40H = (o) => ({ ...KNOBS[40], hi: true, ...o });
const solo40 = (k, strip) => () => { const d = drop40Real(k); return level({ id: 40, title: 'drop alone' }, [strip ? { ...d, traps: [] } : d]); };
VARIANTS['40Da'] = { level: 40, def: solo40(K40H({ hat: 250, hrest: 120 }), false) };
VARIANTS['40Db'] = { level: 40, def: solo40(K40H({ hat: 240, hrest: 100 }), false) };
VARIANTS['40Dc'] = { level: 40, def: solo40(K40H({ hat: 260, hrest: 140 }), false) };
VARIANTS['40Za'] = { level: 40, def: solo40(K40H({ hat: 250, hrest: 120 }), true) };
ch8(40, 'H1', { hi: true, hat: 250, hrest: 120 }, { nocheck: true });
ch8(40, 'H2', { hi: true, hat: 240, hrest: 100 }, { nocheck: true });
ch8(37, 'T1', { zw: 'wave', z0: 40, z1: 45, zper: 2.4, gm: 110 });
ch8(37, 'T2', { zw: 'wave', z0: 50, z1: 55, zper: 2.4, gm: 110 });
ch8(37, 'T3', { zw: 'wave', z0: 36, z1: 40, zk: { shut: 0.8 }, gm: 110 });
const X40 = { x40: true, x40bw: 110 };
ch8(40, 'K1', { ...X40, hi: true, hat: 250, hrest: 120 }, { nocheck: true });
ch8(40, 'K2', { ...X40, hi: true, hat: 240, hrest: 100 }, { nocheck: true });
const T34b = { shut: 0.9, period: 1.8 };
fa('Q34q', 34, { a: T34b, b: T34b, c: T34b, cw: 80 });
fa('Q34r', 34, { a: T34b, b: T34b, c: T34b, cw: 90 });
ch8(38, 'M1', { eyeall: true }, { nocheck: true });
ch8(38, 'M2', { eyeall: true, eon: 0.8, eoff: 2.2 }, { nocheck: true });
ch8(38, 'M3', { eyeall: true, es: 26, off: 1.4 }, { nocheck: true });
fa('Q35m', 35, { shut: 1.0, period: 1.7, bw: 110 });
fa('Q35n', 35, { shut: 0.9, period: 1.6, bw: 120 });
fa('Q35o', 35, { shut: 1.0, period: 1.7, bw: 120 });
ch8(37, 'U1', { zw: 'wave', z0: 50, z1: 55, za0: 215, za1: 400, gm: 110 });
ch8(37, 'U2', { zw: 'wave', z0: 50, z1: 55, za0: 290, za1: 480, gm: 110 });
ch8(37, 'U3', { zw: 'wave', z0: 60, z1: 60, zk: { shut: 1.1, period: 2.0 }, gm: 110 });
// force the checks of 26's registered screens (a 1-unit change makes the probe treat them as new)
fa('Q26z', 26, { ua: 471, ub: 451, uc: 401 });
ch8(37, 'W1', { zw: 'wave', zbx0: 95, zbx1: 80, z0: 40, z1: 45, zper: 2.4, gm: 110 });
ch8(37, 'W2', { zw: 'wave', zbx0: 85, zbx1: 70, z0: 55, z1: 60, zk: { shut: 1.1, period: 2.0 }, gm: 110 });
ch8(37, 'W3', { zbx0: 70, zbx1: 55, z0: 40, z1: 45, zper: 2.4, gm: 110 });
ch8(37, 'W4', { zw: 'wave', zbx0: 95, zbx1: 80, z0: 50, z1: 55, za0: 230, za1: 420, gm: 110 });
const FF2 = [[1, 380, 0.6, 330], [2, 520, 0.6, 320]];
fa('Q26s', 26, { a: [[1, 380, 0.6, 330]], s5: 'plain' });
fa('Q26t', 26, { a: [[1, 380, 0.6, 330]], s5: 'plain', c: [[1, 420, 0.6, 330]] });
fa('Q26u', 26, { a: FF2, s5: 'plain' });
VARIANTS['40Dd'] = { level: 40, def: solo40(K40H({ hat: 240, hrest: 120, b0w: 170 }), false) };
VARIANTS['40De'] = { level: 40, def: solo40(K40H({ hat: 240, hrest: 100, b0w: 180 }), false) };
VARIANTS['40Df'] = { level: 40, def: solo40(K40H({ hat: 240, hrest: 140, b0w: 170 }), false) };
VARIANTS['40Zd'] = { level: 40, def: solo40(K40H({ hat: 240, hrest: 120, b0w: 170 }), true) };
ch8(40, 'L1', { ...X40, hi: true, hat: 240, hrest: 120, b0w: 170 }, { nocheck: true });
ch8(40, 'L2', { ...X40, hi: true, hat: 240, hrest: 100, b0w: 180 }, { nocheck: true });
ch8(37, 'X1', { zw: 'flat', z0: 60, z1: 60, zper: 2.4, gm: 110 });
ch8(37, 'X2', { zw: 'flat', z0: 80, z1: 80, zk: { shut: 1.0, period: 1.8 }, gm: 110 });
ch8(37, 'X3', { zw: 'flat', z0: 100, z1: 100, gm: 110 });
ch8(37, 'X4', { zw: 'flat', z0: 60, z1: 60, za0: 230, za1: 400, zper: 2.4, gm: 110 });
fa('Q26v', 26, { a: [[1, 380, 0.7, 255]], s5: 'plain' });
fa('Q26w', 26, { a: [[1, 380, 0.7, 250]], b: [[1, 400, 0.7, 260]] });
fa('Q26x', 26, { a: [[1, 380, 0.7, 270]], b: [[1, 400, 0.7, 270]] });

// 38: each eye screen alone (the whole level is slow to simulate, this shows which screen is the heavy one)
import { n38 } from '../src/data/fixall.js';
[0, 1, 2, 3].forEach((i) => { VARIANTS[`38S${i + 1}`] = { level: 38, nocheck: true, def: () => level({ id: 38, title: 'eye alone' }, [{ ...n38(KNOBS[38])[i], exitX: 825 }]) }; });

/* ===== FIXALL round 8 (safety first): windows >= 150 ms on 26.4/26.5 and 37.5, a drop that is really needed on 40, 25 and 34 ===== */
import { n26, K26, n37, ZIG, ZIGW, WAVE, FLAT2, biter as biter8, ZONE as ZONE8b } from '../src/data/fixall.js';
const lab = (id, scr, extra = {}) => ({ level: id, ...extra, def: () => level({ id, title: 'lab' }, [{ ...scr(), exitX: 825 }]) });
// 26: the controls must be back BEFORE the Faller's mark (the window search moves the finger 75 ms; a flip that ends after the mark makes that impossible)
VARIANTS.L26a = lab(26, () => n26({ ...K26, ua: 360 })[0]);
VARIANTS.L26b = lab(26, () => n26({ ...K26, ub: 380 })[1]);
const FA8 = [[1, 380, 0.6, 330], [2, 520, 0.6, 320]];
fa('R26a', 26, { ua: 360, ub: 380 });
fa('R26b', 26, { ua: 360, ub: 380, d: [[0, 330, 0.7, 300]], dd: 0 });
fa('R26c', 26, { ua: 360, ub: 380, a: FA8, d: [[0, 330, 0.7, 300]], dd: 0 });
// 37.5: wide mouths like 37.2, on layouts that are not 37.2's
const lab37 = (blocks, m0, m1, o = {}) => () => ({
  ...screen('bridge', { gap: [240, 720], light: [330, 90], zone: ZONE8b, blocks, traps: [biter8(...m0, { shut: 0.9, period: 1.7, warn: 0.6, ...o }), biter8(...m1, { shut: 0.9, period: 1.7, warn: 0.6, ...o })] }),
  dim: { after: 0.6, flash: { period: 2.4, len: 0.3, delay: 0.9 } }
});
VARIANTS.L37a = lab(37, lab37(FLAT2(), [0, 70, 100, 250], [1, 60, 100, 440]));
VARIANTS.L37b = lab(37, lab37(WAVE(), [0, 40, 100, 250], [2, 40, 100, 440]));
VARIANTS.L37c = lab(37, lab37(ZIGW(), [0, 25, 100, 250], [2, 20, 100, 440]));
VARIANTS.L37d = lab(37, lab37(ZIG(), [0, 5, 100, 250], [2, 10, 100, 440]));
VARIANTS.L37e = lab(37, lab37(FLAT2(), [0, 80, 80, 270], [1, 70, 80, 450]));
// 40: the real drop, easier than 40De (wider first tread)
VARIANTS['40Dg'] = { level: 40, def: solo40(K40H({ hat: 240, hrest: 100, b0w: 200 }), false) };
VARIANTS['40Dh'] = { level: 40, def: solo40(K40H({ hat: 250, hrest: 100, b0w: 190 }), false) };
VARIANTS['40Di'] = { level: 40, def: solo40(K40H({ hat: 230, hrest: 90, b0w: 200 }), false) };
VARIANTS['40Zg'] = { level: 40, def: solo40(K40H({ hat: 240, hrest: 100, b0w: 200 }), true) };
// 25: a small drift on the second block of the fast-drag screen
const K25b = { f3: [[0, 330, 0.7, 300]], m4: { at: 440, speed: 78 }, amp: 20 };
fa('R25a', 25, { ...K25b, w3: 140, d3: [1, 6, 0.8] });
fa('R25b', 25, { ...K25b, w3: 140, d3: [1, 10, 0.8] });
fa('R25c', 25, { ...K25b, d3: [1, 10, 0.8] });
fa('R25d', 25, { ...K25b, d3: [1, 14, 0.9] });
// level 38 as registered: every screen alone (nocheck: the eye lamp makes the window search slow), to see which screens the bots cannot cross
[0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => { VARIANTS[`A38_${i + 1}`] = { level: 38, nocheck: true, def: () => level({ id: 38, title: 'screen alone' }, [{ ...build(38).screens[i], exitX: 825 }]) }; });

// 25 round 9: no drifting block (R25a-d all measured a 0 ms window on screen 3); width and second faller only
const K25c = { f3: [[0, 330, 0.7, 300]], m4: { at: 440, speed: 78 }, amp: 20 };
fa('W25a', 25, { ...K25c, w3: 140 });
fa('W25b', 25, { ...K25c, w3: 144 });
fa('W25c', 25, { ...K25c, w3: 148 });
fa('W25d', 25, { ...K25c, f3: [[0, 330, 0.7, 300], [1, 450, 0.7, 300]] });
fa('W25e', 25, { ...K25c, m4: { at: 440, speed: 92 }, amp: 26 });
fa('W25f', 25, { ...K25c, m4: { at: 440, speed: 92 }, amp: 20 });
fa('W25g', 25, { ...K25c, m4: { at: 440, speed: 78 }, amp: 26 });
fa('W25h', 25, { ...K25c, m4: { at: 440, speed: 86 }, amp: 23 });
fa('W25i', 25, { ...K25c, m4: { at: 440, speed: 88 }, amp: 24 });
fa('W25j', 25, { ...K25c, m4: { at: 440, speed: 84 }, amp: 26 });

// 25 round 3 (fixall resume): a drift with a trap on the same screen is reported as window 0 (window.js does not measure the pair),
// so screen 3 keeps the drift and loses its Faller.
const K25d = { f3: [], m4: { at: 440, speed: 78 }, amp: 20 };
fa('X25a', 25, { ...K25d, d3: [1, 10, 0.8] });
fa('X25b', 25, { ...K25d, d3: [1, 16, 0.9] });
fa('X25c', 25, { ...K25d, d3: [1, 22, 1.0] });
fa('X25d', 25, { ...K25d, w3: 155, d3: [1, 10, 0.8] });
fa('X25e', 25, { ...K25d, w3: 150, d3: [1, 14, 0.9] });
fa('X25f', 25, { ...K25d, m4: { at: 440, speed: 84 }, d3: [1, 14, 0.9] });

/* ===== fixall resume: parallel probes for 26, 34, 37, 38, 40 ===== */
// 26: a fourth new screen with a drift and NO trap (the pair is what reads as window 0), and fixes for the second new screen
const FA26 = [[1, 380, 0.6, 330], [2, 520, 0.6, 320]];
fa('Y26a', 26, { a: FA26, d: [], dd: 10 });
fa('Y26b', 26, { a: FA26, d: [], dd: 16 });
fa('Y26c', 26, { a: FA26, d: [], dd: 24 });
VARIANTS.L26c = lab(26, () => n26({ ...K26, b: [[0, 330, 0.7, 300]] })[1]);
VARIANTS.L26d = lab(26, () => n26({ ...K26, b: [[1, 460, 0.7, 300]] })[1]);
VARIANTS.L26e = lab(26, () => n26({ ...K26, ub: 360, b: [[1, 470, 0.7, 300]] })[1]);
VARIANTS.L26f = lab(26, () => n26({ ...K26, ub: 400, b: [[1, 500, 0.7, 320]] })[1]);
// 34: between Q34q (median 8, mean 9.9) and Q34r (mean 11, give-up 3.3%); 33x0 is the neighbour's mean for the order check
const T34c = { shut: 0.9, period: 1.8 };
fa('Z34a', 34, { a: T34c, b: T34c, c: T34c, cw: 85 });
fa('Z34b', 34, { a: T34c, b: T34c, c: { shut: 1.0, period: 1.8 }, cw: 95 });
fa('Z34c', 34, { a: T34c, b: { shut: 1.0, period: 1.8 }, c: T34c, cw: 90 });
fx(33, '0', (s) => s);
// 37: screen 5 with the wide mouths that measured a 300 ms window in the lab (L37b, L37c)
const Y37 = { z0: 100, z1: 100, zper: 2.4, za0: 250, za1: 440 };
ch8(37, 'Y1', { ...Y37, zw: 'wave', zbx0: 40, zbx1: 40 });
ch8(37, 'Y2', { ...Y37, zw: true, zbx0: 25, zbx1: 20 });
// 38: the level without screens 6 and 7 (which the bots never finished), and softer versions of those two alone
const k38 = KNOBS[38];
const alone38 = (scr) => ({ level: 38, nocheck: true, runs: 10, def: () => level({ id: 38, title: 'screen alone' }, [{ ...scr(), exitX: 825 }]) });
VARIANTS.B38base = { level: 38, nocheck: true, runs: 20, def: () => level({ id: 38, title: 'Glow' }, build(38).screens.filter((_, i) => i !== 5 && i !== 6)) };
VARIANTS.B38_6a = alone38(() => n38(k38)[1]);
VARIANTS.B38_6b = alone38(() => n38({ ...k38, off2: 2.4 })[1]);
VARIANTS.B38_6c = alone38(() => ({ ...n38({ ...k38, off2: 2.4 })[1], traps: [] }));
VARIANTS.B38_7a = alone38(() => n38(k38)[2]);
VARIANTS.B38_7b = alone38(() => n38({ ...k38, off3: 2.6 })[2]);
VARIANTS.B38_7c = alone38(() => ({ ...n38({ ...k38, off3: 2.6 })[2], dark: [] }));
// 40: the extra screen that measured median 13 (40E2), this time with its checks; and is the drop still needed?
ch8(40, 'M1', { x40: true, x40f: false, x40bw: 110 });
ch8(40, 'M2', { x40: true, x40f: false, x40bw: 100 });

// 25 round 4: drift without a Faller was too mild (screen 3 about 0.8); narrower blocks, a third fast moth, a firmer giant-moth screen
const Z25 = (o) => ({ f3: [], amp: 20, m4: { at: 440, speed: 78 }, d3: [1, 16, 0.9], w3: 140, ...o });
fa('Z25a', 25, Z25({ xm: 70 }));
fa('Z25b', 25, Z25({ w3: 130 }));
fa('Z25c', 25, Z25({ m4: { at: 440, speed: 82 } }));
fa('Z25d', 25, Z25({ w3: 130, d3: [1, 14, 0.9], xm: 70, m4: { at: 440, speed: 82 } }));
fa('Z25e', 25, Z25({ w3: 120, d3: [1, 14, 0.9] }));
fa('Z25f', 25, Z25({ w3: 130, xm: 90, m4: { at: 440, speed: 82 } }));
// 26 round 3: Fallers on the original screens 2 and 3 (screen 1 keeps no trap), and the second new screen with a 150 ms window
const T26 = { a: FA26, b: [[1, 500, 0.7, 320]], ub: 400 };
fa('T26a', 26, { ...T26, o: { 1: [[1, 330, 0.6, 290]], 2: [[2, 480, 0.6, 270]] } });
fa('T26b', 26, { ...T26, o: { 1: [[0, 300, 0.6, 300], [1, 420, 0.6, 290]], 2: [[1, 360, 0.6, 300], [2, 480, 0.6, 270]] } });
fa('T26c', 26, { ...T26, o: { 1: [[0, 300, 0.6, 300], [1, 420, 0.6, 290]], 2: [[2, 480, 0.6, 270]] }, c: [[0, 330, 0.6, 300], [1, 420, 0.7, 300]] });
// 34 round 3: a cracking block on the first screen adds about one death without compounding the give-ups of the Biter screens
const O34 = { 0: [[0, 400, 0.6, 290]] };
fa('Z34d', 34, { a: T34c, b: T34c, c: { shut: 1.0, period: 1.8 }, cw: 95, o: O34 });
fa('Z34e', 34, { a: T34c, b: T34c, c: T34c, cw: 85, o: O34 });
// 40: the drop made really needed (the perch starts above the light zone) with the extra screen
const H40 = { x40: true, x40f: false, x40bw: 110, hi: true, hat: 240, hrest: 100, b0w: 200 };
ch8(40, 'R1', H40);
ch8(40, 'R2', { ...H40, hat: 250, b0w: 190 });
ch8(40, 'R3', { ...H40, x40bw: 100 });
ch8(40, 'Z1', { ...H40, x40: false });
// controls at 300 runs: medians to confirm (27, 29) and neighbours' means for the difficulty order
fx(28, '0', (s) => s);
fx(35, '0', (s) => s);
fx(36, '0', (s) => s);

// 26 round 4, screen by screen: two long drops per new screen (only the first new screen, with two, adds real deaths)
const s26 = (i, o) => lab(26, () => n26({ ...K26, ...o })[i]);
VARIANTS.L26g = s26(1, { ub: 400, b: [[0, 330, 0.6, 330], [1, 500, 0.7, 320]] });
VARIANTS.L26h = s26(1, { ub: 360, b: [[0, 320, 0.6, 310], [1, 460, 0.6, 320]] });
VARIANTS.L26i = s26(2, { uc: 400, c: [[0, 330, 0.6, 320], [1, 440, 0.6, 320]] });
VARIANTS.L26j = s26(2, { uc: 380, c: [[0, 340, 0.6, 310], [1, 480, 0.6, 310]] });
VARIANTS.L26k = s26(3, { dd: 0, d: [[0, 330, 0.6, 320], [1, 520, 0.6, 320]] });
VARIANTS.L26l = s26(3, { dd: 0, d: [[0, 330, 0.6, 330], [1, 480, 0.6, 300]] });

// 25 round 5 (last): screen 3 as Z25 (about 1 death), the giant-moth screen carries the rest
const A25 = (o) => Z25({ w3: 130, xm: 90, m4: { at: 440, speed: 84 }, ...o });
fa('A25a', 25, A25({}));
fa('A25b', 25, A25({ m4: { at: 440, speed: 86 } }));
fa('A25c', 25, A25({ xm: 130, m4: { at: 440, speed: 84 } }));
fa('A25d', 25, A25({ w3: 120, d3: [1, 24, 1.2] }));
fa('A25e', 25, A25({ amp: 23 }));
fa('A25f', 25, A25({ m4: { at: 415, speed: 84 } }));
// 34 round 4: between Q34q and Z34a, and a cracking block on the spit screen or the ride screen
fa('Z34f', 34, { a: T34c, b: T34c, c: T34c, cw: 82 });
fa('Z34g', 34, { a: T34c, b: T34c, c: { shut: 1.0, period: 1.8 }, cw: 85 });
fa('Z34h', 34, { a: T34c, b: { shut: 0.85, period: 1.8 }, c: { shut: 1.0, period: 1.8 }, cw: 95 });
fa('Z34i', 34, { a: T34c, b: T34c, c: { shut: 1.0, period: 1.8 }, cw: 95, o: { 2: [[1, 480, 0.6, 265]] } });
fa('Z34j', 34, { a: T34c, b: T34c, c: { shut: 1.0, period: 1.8 }, cw: 95, o: { 1: [[0, 520, 0.6, 285]] } });
// 38 round: the two screens the bots could not cross keep their layouts; the Biter becomes a Faller, or goes
const f38 = (i, f) => () => ({ ...n38(k38)[i], traps: f ? [f] : [] });
const F6 = faller(0, 330, 0.7, 260);
const F7 = faller(0, 330, 0.7, 275);
const whole38 = (s6, s7) => ({ level: 38, nocheck: true, runs: 30, def: () => { const s = build(38).screens; return level({ id: 38, title: 'Glow' }, s.map((x, i) => (i === 5 ? s6() : i === 6 ? s7() : x))); } });
VARIANTS.C38_6 = alone38(f38(1, F6));
VARIANTS.C38_7 = alone38(f38(2, F7));
VARIANTS.V38a = whole38(f38(1, F6), f38(2, F7));
VARIANTS.V38b = whole38(f38(1), f38(2, F7));
VARIANTS.V38c = whole38(f38(1, F6), f38(2));
VARIANTS.V38d = whole38(f38(1), f38(2));

// 26 round 5 (last), screen by screen: no trap, the point where the controls return is the hazard
VARIANTS.L26m = s26(1, { b: [], ub: 470 });
VARIANTS.L26n = s26(1, { b: [], ub: 510 });
VARIANTS.L26o = s26(2, { c: [], uc: 450 });
VARIANTS.L26p = s26(2, { c: [], uc: 500 });
VARIANTS.L26q = s26(0, { a: [], ua: 500 });
VARIANTS.L26r = s26(0, { a: [], ua: 540 });
VARIANTS.L26s = s26(1, { s5: 'plain', ub: 490 });
VARIANTS.L26t = s26(1, { s5: 'plain', ub: 540 });

// 34 round 5: the peak screen is what drives the give-ups, so push the two mild screens (a, b) instead
const U85 = { shut: 0.85, period: 1.7 };
const M34 = { c: { shut: 1.0, period: 1.8 }, cw: 95 };
fa('Z34k', 34, { ...M34, a: U85, b: U85 });
fa('Z34l', 34, { ...M34, a: T34c, b: T34c, aw: 90 });
fa('Z34m', 34, { ...M34, a: T34c, b: T34c, aw: 100, bw2: 130 });
fa('Z34n', 34, { ...M34, a: U85, b: U85, aw: 85, cw: 90 });
fa('Z34o', 34, { ...M34, a: U85, b: T34c, aw: 100, bw2: 140 });
// 38: windows of the two changed screens (the eyes make this slow: one job each, and it times the check)
VARIANTS.W38_6 = { level: 38, runs: 2, def: () => level({ id: 38, title: 'screen alone' }, [{ ...f38(1, F6)(), exitX: 825 }]) };
VARIANTS.W38_7 = { level: 38, runs: 2, def: () => level({ id: 38, title: 'screen alone' }, [{ ...f38(2, F7)(), exitX: 825 }]) };

/* ===== fixall 12: 26 windows, 35 and 37 for the difficulty order ===== */
const U26 = { a: FA26, b: [[0, 330, 0.6, 330], [1, 500, 0.7, 320]], ub: 400 };
const o26b = { 1: [[0, 300, 0.6, 300], [1, 420, 0.6, 290]], 2: [[2, 480, 0.6, 270]] };
const o26a = { 1: [[1, 330, 0.6, 290]], 2: [[2, 480, 0.6, 270]] };
fa('U26a', 26, { ...U26, o: o26b });
fa('U26b', 26, { ...U26, o: o26b, d: [], dd: 16 });
fa('U26c', 26, { a: FA26, s5: 'plain', o: o26b, d: [], dd: 16 });
fa('U26d', 26, { a: [[1, 380, 0.7, 330], [2, 520, 0.7, 320]], s5: 'plain', o: o26b, d: [], dd: 16 });
fa('U26e', 26, { a: [[1, 380, 0.6, 330]], s5: 'plain', o: o26b, d: [], dd: 16 });
fa('V35a', 35, { two: true });
fa('V35b', 35, { two: true, tw: 80 });
fa('V35c', 35, { two: true, tw: 70 });
fa('V35d', 35, { bw: 110, shut: 1.0, period: 1.8 });
fa('Z34p', 34, { ...M34, a: U85, b: U85, aw: 80, cw: 95 });
fa('Z34q', 34, { ...M34, a: U85, b: U85, aw: 82 });
ch8(37, 'Y3', { ...Y37, zw: true, zbx0: 25, zbx1: 20, z0: 90, z1: 90 });
ch8(37, 'Y4', { ...Y37, zw: true, zbx0: 25, zbx1: 20, z1: 90 });
ch8(37, 'Y5', { ...Y37, zw: true, zbx0: 25, zbx1: 20, zper: 2.7 });

// 26 round 6: whole-level, only the live shape (one Faller per new screen) with other rest heights, and one with the s5 Faller dropped
fa('X26a', 26, { a: [[1, 380, 0.7, 320]], b: [[1, 400, 0.7, 320]], c: [[1, 420, 0.7, 320]] });
fa('X26b', 26, { a: [[1, 380, 0.7, 270]], b: [[1, 400, 0.7, 270]], c: [[1, 420, 0.7, 270]] });
fa('X26c', 26, { a: [[1, 380, 0.7, 320]], s5: 'plain', ub: 470, c: [[1, 420, 0.7, 320]] });
fa('X26d', 26, { a: [[1, 360, 0.7, 330]], b: [[1, 380, 0.7, 330]], c: [[1, 400, 0.7, 330]] });
fa('X26e', 26, { a: [[0, 340, 0.7, 320]], b: [[0, 330, 0.7, 320]], c: [[0, 350, 0.7, 320]] });

/* ===== fixall 13: level 38 as registered, one screen per job WITH the checks (the Verify window job ran out of time at 90 min) ===== */
[0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => { VARIANTS[`W38a${i + 1}`] = { level: 38, runs: 2, def: () => level({ id: 38, title: 'screen alone' }, [{ ...build(38).screens[i], exitX: 825 }]) }; });

/* ===== fixall 13: level 26, the U26c shape (windows 150/300/450/none, give-ups only on the weak bot) with a plain last slab (the tracker failed on the drifting one) ===== */
const B26 = { a: FA26, s5: 'plain', o: o26b, d: [], dd: 0 };
fa('P26a', 26, B26);
fa('P26b', 26, { ...B26, ua: 450 });
fa('P26c', 26, { ...B26, ua: 490 });
fa('P26d', 26, { ...B26, a: [[1, 380, 0.6, 330], [2, 520, 0.6, 335]] });
fa('P26e', 26, { ...B26, a: [[1, 395, 0.6, 330], [2, 520, 0.6, 320]] });
// P26d (second Faller of 26.4 resting at 335) is safe but too easy (mean 3.8); 325/330 sit between it and P26a, and a Faller on the last new slab adds deaths
const B26d = { ...B26, a: [[1, 380, 0.6, 330], [2, 520, 0.6, 335]] };
fa('P26f', 26, { ...B26, a: [[1, 380, 0.6, 330], [2, 520, 0.6, 325]] });
fa('P26g', 26, { ...B26, a: [[1, 380, 0.6, 330], [2, 520, 0.6, 330]] });
fa('P26h', 26, { ...B26d, d: [[0, 330, 0.7, 300]] });
fa('P26i', 26, { ...B26d, d: [[1, 420, 0.7, 300]] });
fa('P26j', 26, { ...B26, a: [[1, 380, 0.6, 330], [2, 520, 0.6, 330]], d: [[0, 330, 0.7, 300]] });
// 34 takes Z34n (mean 12.5 so 33 to 34 stays in order), so 35 must come up from Q35m's 10.3: a little tighter mouths
fa('Z35a', 35, { shut: 0.95, period: 1.65, bw: 110 });
fa('Z35b', 35, { shut: 1.0, period: 1.6, bw: 110 });
fa('Z35c', 35, { shut: 0.9, period: 1.7, bw: 110 });
// the mouth is open for (period - shut) seconds: a longer shut or a shorter period is the tighter one
fa('Z35d', 35, { shut: 1.05, period: 1.7, bw: 110 });
fa('Z35e', 35, { shut: 1.05, period: 1.65, bw: 110 });
fa('Z35f', 35, { shut: 1.1, period: 1.7, bw: 110 });
fa('Z35g', 35, { shut: 1.1, period: 1.75, bw: 105 });
fa('Z35h', 35, { shut: 1.0, period: 1.55, bw: 110 });
// 38 as registered (screens 6 and 7 now warn 0.6, as tests/blackout.test.js requires): whole level, and the two changed screens' windows are W38a6 / W38a7
VARIANTS.V38z = { level: 38, nocheck: true, runs: 30, def: () => level({ id: 38, title: 'Glow' }, build(38).screens) };
fa('Z35i', 35, { shut: 1.1, period: 1.9, bw: 110 });
fa('Z35j', 35, { shut: 1.0, period: 1.9, bw: 110 });
// 35: one drip (a hazard the level already teaches) on the stairs screen adds a little to the mean
fa('Z35k', 35, { drip: 480 });
fa('Z35l', 35, { drip: 480, dperiod: 3.2 });
fa('Z35m', 35, { drip: 440, dperiod: 2.6 });
fa('Z35n', 35, { drip: 560, dperiod: 2.8 });
// 35: a Faller on the wet screen (35.2 only averages 0.6 deaths); the mouths keep Q35m's timing
fa('Z35p', 35, { o: { 1: [[0, 330, 0.6, 300]] } });
fa('Z35q', 35, { o: { 1: [[1, 520, 0.6, 290]] } });
fa('Z35r', 35, { o: { 1: [[0, 330, 0.6, 300], [1, 520, 0.6, 290]] } });
fa('Z35s', 35, { o: { 1: [[0, 330, 0.6, 280]] } });
fa('Z35t', 35, { o: { 1: [[1, 540, 0.6, 270]] } });
// 35 (session 14): a second shelf-and-slab screen with WIDER mouths than V35a-c (which broke the tracker), to lift the mean past 11 so 34 to 35 stays in order
fa('Z35u', 35, { two: true, tw: 130, tshut: 1.0, tperiod: 2.0 });
fa('Z35v', 35, { two: true, tw: 120, tshut: 1.0, tperiod: 1.9 });
fa('Z35w', 35, { two: true, tw: 140, tshut: 1.1, tperiod: 2.0 });
fa('Z35x', 35, { two: true, tw: 150, tshut: 1.0, tperiod: 1.9 });
// 35 (session 14, round 2): ONE mouth (plus an optional Faller) on the shelf-and-slab screen; two mouths there is a cliff
fa('Z35y', 35, { two: true, one: 'slab', tw2: 130, tshut: 1.0, tperiod: 1.9 });
fa('Z35z', 35, { two: true, one: 'shelf', tw: 120, tshut: 1.0, tperiod: 1.8 });
fa('Z35A', 35, { two: true, one: 'slab', tw2: 120, tshut: 1.0, tperiod: 1.8, tf: [[0, 330, 0.6, 300]] });
fa('Z35B', 35, { two: true, one: 'slab', tw2: 110, tshut: 1.0, tperiod: 1.8 });
fa('Z35C', 35, { two: true, one: 'slab', tw2: 140, tshut: 1.0, tperiod: 1.9 });

/* ===== Chapter 9 (levels 41-45): whole-level drafts, same rules as ch8. `over` replaces whole knob entries. ===== */
import { build as build9, KNOBS as KNOBS9 } from '../src/data/drafts/chapter9.js';
const ch9 = (id, name, over = {}, extra = {}) => { VARIANTS[`${id}${name}`] = { level: id, chase: true, ...extra, def: () => build9(id, { ...KNOBS9[id], ...over }) }; };
for (const id of [41, 42, 43, 44, 45]) ch9(id, 'A');
// Round 2 (knobs edited in the draft after round 1, probe 52706098569). B = the new base; C, D = alternatives.
const surge = (v) => ({ back: 160, speed: 40, delay: 1.2, moves: [{ at: 3.0, speed: v }, { at: 3.6, speed: -v }, { at: 4.2, speed: 40 }] });
for (const id of [41, 42, 44]) ch9(id, 'B');
ch9(43, 'B');
ch9(43, 'C', { shelter: surge(1000) });
ch9(43, 'D', { shelter: surge(1200) });
ch9(45, 'B', { mirrorBase: { blocks: [block(380, 190, 190, 26), block(580, 290, 220, 26)] }, longBase: { light: [790, 70] } });
ch9(45, 'C', { mirrorBase: { blocks: [block(370, 190, 210, 26), block(560, 270, 250, 26)] }, longBase: { blocks: [block(300, 262, 140, 24), block(600, 230, 150, 24)] } });
ch9(45, 'D', { mirrorBase: { gap: [240, 700], light: [330, 90], zone: { x: 130, y: 26, w: 700, h: 130 }, blocks: [block(300, 240, 210, 26), block(500, 225, 200, 26)] }, longBase: { light: [200, 60] } });

// Final tuning: levels 41-50 exactly as registered, whole level (probe.yml variants "N41".."N50").
import { LEVELS as SHIPPED } from '../src/data/levels.js';
for (let id = 41; id <= 50; id++) VARIANTS[`N${id}`] = { level: id, nocheck: true, def: () => SHIPPED.find((l) => l.id === id) };

// Level 50 screen 1: the tracker must win. a = no mouth, an extra ghost sprint instead; b-d = other mouths.
import { unit as unit9 } from '../src/data/drafts/chapter9.js';
const l50 = (name, mouth, extra = []) => { VARIANTS[`Y50${name}`] = { level: 50, nocheck: true, def: () => {
  const l = SHIPPED.find((x) => x.id === 50);
  const first = { ...l.screens[0], traps: [...l.screens[0].traps.filter((t) => t.kind !== 'biter'), ...(mouth ? [mouth] : [])] };
  return { ...l, screens: [first, ...extra, ...l.screens.slice(1)] };
} }; };
const m1 = (o) => ({ kind: 'biter', block: 0, bx: 70, bw: 100, at: 250, warn: 0.6, shut: 0.9, period: 1.7, ...o });
l50('a', null, [unit9(41, 4)]);
l50('b', m1({ at: 330 }));
l50('c', m1({ bw: 70, shut: 0.7, period: 2.2 }));
l50('d', m1({ bx: 30, period: 2.4 }));
