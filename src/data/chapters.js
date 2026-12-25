/* Chapter table from LEVELS.md ("Difficulty ladder"). Plain data, no logic beyond lookups.
 * deaths: target deaths on a first try, [low, high]. */
import { meanTarget, targetBand } from './difficulty.js';

export const CHAPTERS = [
  { n: 1, name: 'First Steps', deaths: [5, 7], warning: 1.0 },
  { n: 2, name: 'Liars', deaths: [6, 8], warning: 0.9 },
  { n: 3, name: 'The safe plan stops being safe', deaths: [7, 9], warning: 0.8 },
  { n: 4, name: 'Your own fix causes the next problem', deaths: [8, 11], warning: 0.8 },
  { n: 5, name: 'The dodge spot is trapped too', deaths: [9, 12], warning: 0.7 },
  { n: 6, name: 'Your controls cannot be trusted', deaths: [10, 13], warning: 0.7 },
  { n: 7, name: 'Two traps overlap', deaths: [11, 15], warning: 0.6 },
  { n: 8, name: 'You act from memory', deaths: [12, 17], warning: 0.6 },
  { n: 9, name: 'No time to stop and look', deaths: [13, 19], warning: 0.5 },
  { n: 10, name: 'Old lessons are turned against you', deaths: [15, 23], warning: 0.5 }
];

/** Levels 1-5 are chapter 1, 6-10 chapter 2, and so on. Other ids (dev levels) have no chapter. */
export function chapterOf(levelId) {
  if (!Number.isInteger(levelId) || levelId < 1 || levelId > 50) return null;
  return CHAPTERS[Math.ceil(levelId / 5) - 1];
}

/* Three regions, on purpose (a decision of the project owner, not something to simplify into one formula):
 *   levels 1-50    the hand-written CHAPTERS table above, so no verified level's result can move
 *   levels 51-150  the formula in difficulty.js
 *   past 150       frozen at the level-150 values */
export const FREEZE_LEVEL = 150;
const frozen = (levelId) => Math.min(levelId, FREEZE_LEVEL);

/** [low, high] target deaths, or null if levelId is not a level number.
 * Dev levels are exempted first, by the caller (tools/level-rules.js). */
export function bandOf(levelId) {
  const c = chapterOf(levelId);
  return c ? c.deaths : targetBand(frozen(levelId));
}

/* Levels 11-50: each chapter's last level aims END of the way up its band, and the mean climbs in equal steps
 * from the chapter before. END is the average of where chapters 1 and 2 end (0.75 and 0.975), so the mean
 * stays under the band's ceiling by 0.1375 of the band's width. */
const position = (levelId) => (meanTarget(levelId) - bandOf(levelId)[0]) / (bandOf(levelId)[1] - bandOf(levelId)[0]);
const END = (position(5) + position(10)) / 2;

function tableMean(levelId) {
  if (levelId <= 10) return meanTarget(levelId); // the verified ladder
  const before = 5 * Math.floor((levelId - 1) / 5); // last level of the chapter before
  const [lo, hi] = bandOf(levelId);
  const start = tableMean(before);
  return start + ((lo + END * (hi - lo) - start) * (levelId - before)) / 5;
}

/** Mean deaths the level search (tools/harden.js) aims for, or null. Levels 1-50 follow their table band;
 * from 51 the formula, frozen past level 150 like the band. */
export function meanOf(levelId) {
  return chapterOf(levelId) ? tableMean(levelId) : meanTarget(frozen(levelId));
}
