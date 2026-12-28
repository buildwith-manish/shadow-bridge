// Every level the tools know about: the shipped list plus the dev levels.
// CH8_DRAFTS=1 (Routes workflow) also lists the chapter 8 drafts that are not registered yet, so their routes can be saved first.
import { LEVELS } from '../src/data/levels.js';
import { DEV_LEVELS } from '../src/data/dev-levels.js';
import { DRAFT_LEVELS } from '../src/data/drafts/chapter8.js';

const drafts = process.env.CH8_DRAFTS ? DRAFT_LEVELS.filter((d) => !LEVELS.some((l) => l.id === d.id)) : [];
export const ALL_LEVELS_FOR_TOOLS = [...LEVELS, ...drafts, ...DEV_LEVELS];
