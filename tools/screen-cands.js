// Candidate screens for tools/screen-rates.js: { name: { level, screen, quick? } }. Diagnostics only, nothing ships from here.
// (The candidates of final tuning and of the chapter 10 de-duplication are in git history.)
import { LEVELS } from '../src/data/levels.js';

const L50 = LEVELS.find((l) => l.id === 50);
/** A figure screen of level 50 with its figure changed: width, sway size, sway speed. The centre stays. */
const fig = (k, { w, amp, speed } = {}) => {
  const s = L50.screens[k - 1];
  const b = s.blocks[0];
  const nw = w ?? b.w;
  return { level: 50, screen: { ...s, blocks: [{ ...b, x: b.x - (nw - b.w) / 2, w: nw,
    motion: { ...b.motion, amp: amp ?? b.motion.amp, speed: speed ?? b.motion.speed } }] } };
};

// tuning round 1 of the resume session: only 50.5 and 50.6, where the weak bot gets stuck
export const CANDS = {
  f5_0: fig(5), f5_amp: fig(5, { amp: 85 }), f5_spd: fig(5, { speed: 1.9 }), f5_w: fig(5, { w: 100 }), f5_ws: fig(5, { w: 100, speed: 1.95 }),
  f6_0: fig(6), f6_amp: fig(6, { amp: 100 }), f6_spd: fig(6, { speed: 1.8 }), f6_w: fig(6, { w: 140 }), f6_ws: fig(6, { w: 140, speed: 1.85 })
};
