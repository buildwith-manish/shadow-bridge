// Candidate screens for tools/screen-rates.js: { name: { level, screen, quick? } }. Diagnostics only, nothing ships from here.
// (The candidates of final tuning and of the chapter 10 de-duplication are in git history.)
import { block } from '../src/data/sections.js';
import { LEVELS } from '../src/data/levels.js';

const pairAt = (bw, shut) => {
  const s = LEVELS.find((x) => x.id === 47).screens[4];
  return { level: 47, quick: true, screen: { ...s, traps: s.traps.map((t) => ({ ...t, bw, shut })) } };
};
export const CANDS = { F1: pairAt(112, 1), F2: pairAt(115, 0.95), F3: pairAt(118, 1), F4: pairAt(110, 1), F5: pairAt(115, 0.9), F6: pairAt(115, 1.05) };
