// Candidate screens for tools/screen-rates.js: { name: { level, screen, quick? } }. Diagnostics only, nothing ships from here.
// (The candidates of final tuning and of the chapter 10 de-duplication are in git history.)
import { block } from '../src/data/sections.js';
import { LEVELS } from '../src/data/levels.js';

const pairAt = (bw, shut, period) => {
  const s = LEVELS.find((x) => x.id === 47).screens[4];
  return { level: 47, quick: true, screen: { ...s, traps: s.traps.map((t) => ({ ...t, bw, shut, ...(period ? { period } : {}) })) } };
};
export const CANDS = { G1: pairAt(116, 1), G2: pairAt(115, 1, 1.8), G3: pairAt(112, 0.9), G4: pairAt(117, 0.85), G5: pairAt(114, 1.05), G6: pairAt(108, 1.05) };
