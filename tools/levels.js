// Every level the tools know about: the shipped list plus the dev levels.
import { LEVELS } from '../src/data/levels.js';
import { DEV_LEVELS } from '../src/data/dev-levels.js';

export const ALL_LEVELS_FOR_TOOLS = [...LEVELS, ...DEV_LEVELS];
