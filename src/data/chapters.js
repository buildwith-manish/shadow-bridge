/* Chapter table from LEVELS.md ("Difficulty ladder"). Plain data, no logic beyond lookups.
 * deaths: target deaths on a first try, [low, high]. */
import { targetBand } from './difficulty.js';

export const CHAPTERS = [
  { n: 1, name: 'First Steps', deaths: [2, 4], warning: 1.0 },
  { n: 2, name: 'Liars', deaths: [3, 5], warning: 0.9 },
  { n: 3, name: 'The safe plan stops being safe', deaths: [4, 6], warning: 0.8 },
  { n: 4, name: 'Your own fix causes the next problem', deaths: [5, 8], warning: 0.8 },
  { n: 5, name: 'The dodge spot is trapped too', deaths: [6, 9], warning: 0.7 },
  { n: 6, name: 'Your controls cannot be trusted', deaths: [7, 10], warning: 0.7 },
  { n: 7, name: 'Two traps overlap', deaths: [8, 12], warning: 0.6 },
  { n: 8, name: 'You act from memory', deaths: [9, 14], warning: 0.6 },
  { n: 9, name: 'No time to stop and look', deaths: [10, 16], warning: 0.5 },
  { n: 10, name: 'Old lessons are turned against you', deaths: [12, 20], warning: 0.5 }
];

/** Levels 1-5 are chapter 1, 6-10 chapter 2, and so on. Other ids (dev levels) have no chapter. */
export function chapterOf(levelId) {
  if (!Number.isInteger(levelId) || levelId < 1 || levelId > 50) return null;
  return CHAPTERS[Math.ceil(levelId / 5) - 1];
}

/** [low, high] target deaths of any level: the chapter table where it has an entry, the formula past it.
 * null only if levelId is not a level number. Dev levels are exempted by the caller (tools/level-rules.js). */
export function bandOf(levelId) {
  const c = chapterOf(levelId);
  return c ? c.deaths : targetBand(levelId);
}
