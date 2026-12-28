// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { faller, screen } from '../src/data/sections.js';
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

// Chapter 8 (levels 36-40): whole-level drafts, judged by tools/variants.js on the WHOLE level. Round 1 (design A/B/C was the first probe).
const ch8 = (id, name, over) => { VARIANTS[`${id}${name}`] = { level: id, def: () => build(id, { ...KNOBS[id], ...over }) }; };
const HARD = { bw: 120, shut: 1.1, period: 1.8 };
const MID = { bw: 110, shut: 1.0, period: 1.8 };
ch8(36, 'D', { lockw: 160, b2: {}, fb: 1 });
ch8(36, 'E', { lockw: 140, lb: HARD, b2: {}, fb: 1 });
ch8(36, 'F', { lockw: 150, lb: MID, b2: {}, fb: 1 });
ch8(36, 'G', { lockw: 160, b2: HARD, fb: 1 });
ch8(37, 'D', { gw: 70, s4b: false, plateRest: 270 });
ch8(37, 'E', { gw: 90, plateRest: 270, s3b: true });
ch8(37, 'F', { gw: 60, plateRest: 270, fperiod: 3 });
ch8(37, 'G', { gw: 100, s4b: false, plateRest: 270, fperiod: 3, s3b: true });
ch8(38, 'A', {}); ch8(38, 'B', { bw: 80, shut: 0.7, back: 40 }); ch8(38, 'C', { ...HARD, back: 60 }); ch8(38, 'D', { ...MID, back: 60, lockw: 200 });
ch8(39, 'D', MID);
ch8(39, 'E', { bw: 100, shut: 0.9, period: 1.8, dw: 300 });
ch8(39, 'F', { bw: 105, shut: 0.95, period: 1.8 });
