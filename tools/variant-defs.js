// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { faller } from '../src/data/sections.js';

// insert before the last screen
const before = (scr) => (s) => [...s.slice(0, -1), scr, s[s.length - 1]];
// add a trap to screen i
const trap = (i, t) => (s) => s.map((x, k) => (k === i ? { ...x, traps: [...(x.traps || []), t] } : x));

// diagnosis of the failing tracker test: the current level 28, and 28G of round 2
const noSecond = (s) => s.map((x, j) => (j === 1 ? { ...x, traps: x.traps.slice(0, 1), hint: 'Silver frame and a cracked block.' } : x));

export const VARIANTS = {
  '28F': { level: 28, screens: (s) => s },
  '28G': { level: 28, screens: (s) => noSecond(s).map((x, j) => (j === 2 ? {"id": "bridge", "gap": {"x0": 300, "x1": 680}, "light": {"x": 610, "y": 76}, "zone": {"x": 370, "y": 26, "w": 400, "h": 128}, "blocks": [{"x": 290, "y": 226, "w": 90, "h": 26}, {"x": 460, "y": 190, "w": 210, "h": 26}, {"x": 610, "y": 214, "w": 90, "h": 26}], "hint": "The reflection helps. Not every block is real.", "ceil": true, "traps": [{"kind": "ghost", "block": 1, "at": 310, "warn": 0.7}], "mirror": {"x": 810, "y0": 140, "y1": 280, "helps": true}} : x)) }
};
