import { LEVELS as BASE } from './levels.js';
import { DEV_LEVELS } from './dev-levels.js';

/* Everything the game can load. ?dev=1 adds the dev levels at the end. */
export const DEV = typeof location !== 'undefined' && /[?&]dev=1/.test(location.search);
export const ALL_LEVELS = DEV ? [...BASE, ...DEV_LEVELS] : BASE;
