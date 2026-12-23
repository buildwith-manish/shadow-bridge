import { ALL_LEVELS } from './data/all.js';

// Stars are saved by level id. V3: stars now come from deaths, not moves.
const KEY = 'shadowBridgeStarsV3';
const clamp = (v) => Math.max(0, Math.min(3, Number(v) || 0));

export const bestStars = ALL_LEVELS.map(() => 0);
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved) ALL_LEVELS.forEach((l, i) => { bestStars[i] = clamp(saved[l.id]); });
} catch (_) {}

export function saveStars() {
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(ALL_LEVELS.map((l, i) => [l.id, bestStars[i]]))));
  } catch (_) {}
}
