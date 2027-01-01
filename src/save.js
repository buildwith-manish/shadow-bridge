import { ALL_LEVELS, DEV } from './data/all.js';
import { LEVELS } from './data/levels.js';
import { createProfile } from './profile.js';

let storage = null;
try { storage = window.localStorage; } catch (_) {}

export const profile = createProfile({
  storage,
  levelIds: ALL_LEVELS.map((l) => l.id),
  mainCount: LEVELS.length,
  unlockAll: DEV
});
export const bestStars = profile.stars;
