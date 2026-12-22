import LEVELS from './data/levels.json';

// Stars are saved by level id, so reordering levels keeps progress.
const KEY = 'shadowBridgeStarsV2';
const clamp = (v) => Math.max(0, Math.min(3, Number(v) || 0));

export const bestStars = LEVELS.map(() => 0);
try {
  let saved = JSON.parse(localStorage.getItem(KEY));
  if (!saved) {
    // Carry over progress from the prototype's five-level save
    const old = JSON.parse(localStorage.getItem('shadowBridgeStarsV1'));
    if (Array.isArray(old)) saved = Object.fromEntries(old.map((s, i) => [i + 1, s]));
  }
  if (saved) LEVELS.forEach((l, i) => { bestStars[i] = clamp(saved[l.id]); });
} catch (_) {}

export function saveStars() {
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(LEVELS.map((l, i) => [l.id, bestStars[i]]))));
  } catch (_) {}
}
