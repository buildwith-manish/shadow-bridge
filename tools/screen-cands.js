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

// tuning round 1 of the resume session: only 50.5 and 50.6, where the weak bot gets stuck. Whole level, so the seeds
// are the ones verify uses.
const whole = (five, six) => ({ level: 50, screens: L50.screens.map((s, i) => (i === 4 && five ? { ...s, blocks: fig(5, five).screen.blocks }
  : i === 5 && six ? { ...s, blocks: fig(6, six).screen.blocks } : s)) });
export const CANDS = {
  A: whole({ speed: 1.9 }, { amp: 100 }), B: whole({ speed: 1.9 }, { speed: 1.8 }), C: whole({ speed: 2 }, { speed: 1.9 }),
  D: whole({ w: 100 }, { speed: 1.9 }), E: whole({ amp: 85 }, { amp: 100 })
};
