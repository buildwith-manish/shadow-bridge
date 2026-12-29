// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { block, faller, ghost, moth, screen } from '../src/data/sections.js';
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
