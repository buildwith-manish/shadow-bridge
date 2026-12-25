/* Difficulty targets for any level number. Pure functions, used by the CI rules and tools/harden.js.
 * The numbers come from chapters.js (CHAPTERS) and the old ladder of levels 1-10; tests/difficulty.test.js checks them. */

// Deaths band of each chapter, placed at its centre level: 3, 8, ..., 48.
const LO = [5, 6, 7, 8, 9, 10, 11, 12, 13, 15];
const HI = [7, 8, 9, 11, 12, 13, 15, 17, 19, 23];
const FIRST = 3;
const SPAN = 5;
const LAST = FIRST + SPAN * (LO.length - 1);

// Mean medium-bot deaths of levels 1-10. No data exists past level 10.
const MEANS = [5.0, 5.35, 5.7, 6.1, 6.5, 6.85, 7.15, 7.45, 7.7, 7.95];

const isLevel = (id) => Number.isInteger(id) && id >= 1;

/** Straight lines between the chapter centres. Below level 3 the first segment carries on.
 * Past level 48 the line rises at the table's average slope: the last segment alone is so steep
 * that meanTarget would drop out of the band. */
function along(points, id) {
  const end = points.length - 1;
  if (id > LAST) return points[end] + ((points[end] - points[0]) / (LAST - FIRST)) * (id - LAST);
  const i = Math.max(0, Math.min(end - 1, Math.floor((id - FIRST) / SPAN)));
  return points[i] + ((points[i + 1] - points[i]) * (id - (FIRST + SPAN * i))) / SPAN;
}

/** [low, high] target deaths on a first try, or null if levelId is not a whole number from 1 up. */
export function targetBand(levelId) {
  return isLevel(levelId) ? [along(LO, levelId), along(HI, levelId)] : null;
}

/** Mean deaths the level search aims for, or null. Levels 1-10 are the ladder itself;
 * after that each level adds the ladder's last step. */
export function meanTarget(levelId) {
  if (!isLevel(levelId)) return null;
  const n = MEANS.length;
  if (levelId <= n) return MEANS[levelId - 1];
  return MEANS[n - 1] + (MEANS[n - 1] - MEANS[n - 2]) * (levelId - n);
}

/** Every tenth level is a boss (LEVELS.md: 10, 20, 30, 40, 50). */
export function isBoss(levelId) {
  return isLevel(levelId) && levelId % 10 === 0;
}
