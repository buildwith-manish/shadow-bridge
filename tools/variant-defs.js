// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { faller } from '../src/data/sections.js';

// insert before the last screen
const before = (scr) => (s) => [...s.slice(0, -1), scr, s[s.length - 1]];
// add a trap to screen i
const trap = (i, t) => (s) => s.map((x, k) => (k === i ? { ...x, traps: [...(x.traps || []), t] } : x));

// round 2: every variant keeps 28A's Faller on the last screen
const fin = trap(4, faller(0, 440, 0.7, 300));

export const VARIANTS = {
  '28F': { level: 28, screens: (s) => trap(1, faller(0, 470, 0.7, 300))(fin(s)) },
  '28G': { level: 28, screens: (s) => fin(s).map((x, j) => (j === 2 ? {"id": "bridge", "gap": {"x0": 300, "x1": 680}, "light": {"x": 610, "y": 76}, "zone": {"x": 370, "y": 26, "w": 400, "h": 128}, "blocks": [{"x": 290, "y": 226, "w": 90, "h": 26}, {"x": 460, "y": 190, "w": 210, "h": 26}, {"x": 610, "y": 214, "w": 90, "h": 26}], "hint": "The reflection helps. Not every block is real.", "ceil": true, "traps": [{"kind": "ghost", "block": 1, "at": 310, "warn": 0.7}], "mirror": {"x": 810, "y0": 140, "y1": 280, "helps": true}} : x)) },
  '28H': { level: 28, screens: (s) => fin(s).map((x, j) => (j === 3 ? {"id": "bridge", "gap": {"x0": 300, "x1": 690}, "light": {"x": 540, "y": 100}, "zone": {"x": 130, "y": 26, "w": 700, "h": 140}, "blocks": [{"x": 260, "y": 274, "w": 180, "h": 26, "shy": {}}, {"x": 490, "y": 260, "w": 110, "h": 26}], "hint": "The stone is shy, and your hand is turned around.", "ceil": true, "flip": {"x": true}} : x)) },
  '28I': { level: 28, screens: (s) => fin(s).map((x, j) => (j === 3 ? {"id": "bridge", "gap": {"x0": 280, "x1": 670}, "light": {"x": 270, "y": 100}, "zone": {"x": 130, "y": 26, "w": 700, "h": 122}, "blocks": [{"x": 250, "y": 280, "w": 180, "h": 26, "shy": {}}, {"x": 520, "y": 250, "w": 120, "h": 26}], "hint": "The stone is shy, and your hand is turned around.", "ceil": true, "flip": {"x": true}} : x)) },
  '28J': { level: 28, screens: (s) => fin(s).map((x, j) => (j === 1 ? {"id": "bridge", "gap": {"x0": 230, "x1": 740}, "light": {"x": 550, "y": 84}, "zone": {"x": 130, "y": 26, "w": 700, "h": 118}, "blocks": [{"x": 270, "y": 224, "w": 170, "h": 26}, {"x": 560, "y": 226, "w": 220, "h": 26}], "hint": "Silver frame and a cracked block.", "ceil": true, "flip": {"x": true}, "traps": [{"kind": "faller", "block": 1, "at": 440, "warn": 0.7, "rest": 330}]} : x)) }
};
