// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { faller } from '../src/data/sections.js';

// insert before the last screen
const before = (scr) => (s) => [...s.slice(0, -1), scr, s[s.length - 1]];
// add a trap to screen i
const trap = (i, t) => (s) => s.map((x, k) => (k === i ? { ...x, traps: [...(x.traps || []), t] } : x));

// round 2 versions of level 30, re-checked against the tracker test. Screen 3 (index 2) is the added one.
const third = (scr) => (s) => s.map((x, j) => (j === 2 ? scr : x));

export const VARIANTS = {
  '30G': { level: 30, screens: third({"id": "bridge", "gap": {"x0": 300, "x1": 680}, "light": {"x": 610, "y": 76}, "zone": {"x": 370, "y": 26, "w": 400, "h": 128}, "blocks": [{"x": 290, "y": 226, "w": 90, "h": 26}, {"x": 460, "y": 190, "w": 210, "h": 26}, {"x": 610, "y": 214, "w": 90, "h": 26}], "hint": "It holds up a mirror. One block is not there to stay.", "traps": [{"kind": "ghost", "block": 1, "at": 310, "warn": 0.7}], "mirror": {"x": 810, "y0": 140, "y1": 280, "helps": true}, "boss": {"x": 860, "y": 90, "kind": "reflection"}}) },
  '30F': { level: 30, screens: third({"id": "bridge", "gap": {"x0": 270, "x1": 690}, "light": {"x": 560, "y": 104}, "zone": {"x": 130, "y": 26, "w": 700, "h": 126}, "blocks": [{"x": 310, "y": 274, "w": 200, "h": 26}, {"x": 590, "y": 252, "w": 220, "h": 26}], "hint": "Once more it walks above you. Keep both in the shadow.", "upper": {"y": 325}, "boss": {"x": 860, "y": 90, "kind": "reflection"}}) }
};
