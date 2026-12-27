// Variants judged by tools/variants.js. Each takes the level's screens and returns the new list.
import { faller } from '../src/data/sections.js';

// insert before the last screen
const before = (scr) => (s) => [...s.slice(0, -1), scr, s[s.length - 1]];
// add a trap to screen i
const trap = (i, t) => (s) => s.map((x, k) => (k === i ? { ...x, traps: [...(x.traps || []), t] } : x));

export const VARIANTS = {
  '28A': { level: 28, screens: trap(4, faller(0, 440, 0.7, 300)) },
  '28B': { level: 28, screens: trap(4, faller(1, 480, 0.7, 280)) },
  '28C': { level: 28, screens: trap(3, faller(1, 470, 0.7, 290)) },
  '28D': { level: 28, screens: trap(2, faller(2, 460, 0.7, 290)) },
  '28E': { level: 28, screens: (s) => trap(4, faller(0, 520, 0.7, 290))(s) }
};
