// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { faller } from '../src/data/sections.js';

// insert before the last screen
const before = (scr) => (s) => [...s.slice(0, -1), scr, s[s.length - 1]];
// add a trap to screen i
const trap = (i, t) => (s) => s.map((x, k) => (k === i ? { ...x, traps: [...(x.traps || []), t] } : x));

export const VARIANTS = {
  '27A': { level: 27, screens: before({"id": "bridge", "gap": {"x0": 300, "x1": 680}, "light": {"x": 610, "y": 76}, "zone": {"x": 370, "y": 26, "w": 400, "h": 128}, "blocks": [{"x": 290, "y": 226, "w": 90, "h": 26}, {"x": 460, "y": 190, "w": 210, "h": 26}, {"x": 610, "y": 214, "w": 90, "h": 26}], "hint": "Glass and ghost: one block is not there to stay.", "traps": [{"kind": "ghost", "block": 1, "at": 310, "warn": 0.7}], "mirror": {"x": 810, "y0": 140, "y1": 280, "helps": true}}) },
  '27B': { level: 27, screens: before({"id": "bridge", "gap": {"x0": 250, "x1": 660}, "light": {"x": 490, "y": 76}, "zone": {"x": 370, "y": 26, "w": 410, "h": 120}, "blocks": [{"x": 360, "y": 272, "w": 160, "h": 26}, {"x": 440, "y": 286, "w": 200, "h": 26}, {"x": 620, "y": 196, "w": 60, "h": 26}], "hint": "Glass and ghost: one block is not there to stay.", "traps": [{"kind": "ghost", "block": 1, "at": 335, "warn": 0.7}], "mirror": {"x": 810, "y0": 150, "y1": 310, "helps": true}}) },
  '27C': { level: 27, screens: before({"id": "bridge", "gap": {"x0": 300, "x1": 700}, "light": {"x": 550, "y": 76}, "zone": {"x": 370, "y": 26, "w": 410, "h": 110}, "blocks": [{"x": 380, "y": 276, "w": 220, "h": 26}, {"x": 440, "y": 226, "w": 90, "h": 26}, {"x": 650, "y": 194, "w": 140, "h": 26}], "hint": "Glass and ghost: one block is not there to stay.", "traps": [{"kind": "ghost", "block": 0, "at": 325, "warn": 0.7}], "mirror": {"x": 810, "y0": 170, "y1": 280, "helps": true}}) },
  '27D': { level: 27, screens: trap(1, faller(0, 420, 0.7, 300)) },
  '27E': { level: 27, screens: trap(2, faller(1, 430, 0.7, 320)) }
};
