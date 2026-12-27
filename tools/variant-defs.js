// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { faller } from '../src/data/sections.js';

// insert before the last screen
const before = (scr) => (s) => [...s.slice(0, -1), scr, s[s.length - 1]];
// add a trap to screen i
const trap = (i, t) => (s) => s.map((x, k) => (k === i ? { ...x, traps: [...(x.traps || []), t] } : x));

const both = (...fs) => (s) => fs.reduce((x, f) => f(x), s);

export const VARIANTS = {
  '29A': { level: 29, screens: trap(1, faller(1, 470, 0.7, 300)) },
  '29B': { level: 29, screens: trap(3, faller(1, 480, 0.7, 300)) },
  '29C': { level: 29, screens: trap(0, faller(0, 370, 0.7, 320)) },
  '29D': { level: 29, screens: trap(2, faller(1, 470, 0.7, 300)) },
  '30A': { level: 30, screens: trap(1, faller(1, 470, 0.7, 285)) },
  '30B': { level: 30, screens: trap(0, faller(0, 420, 0.7, 290)) },
  '30C': { level: 30, screens: both(trap(1, faller(1, 470, 0.7, 285)), trap(0, faller(0, 420, 0.7, 290))) },
  '30D': { level: 30, screens: both(trap(1, faller(0, 400, 0.7, 260)), trap(0, faller(1, 440, 0.7, 230))) }
};
